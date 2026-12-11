import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright-core";
import { fixtureFeed, fixtureTime } from "./fixtures.mjs";
import { createFeed } from "./reputation.mjs";

const directory = fileURLToPath(new URL("./", import.meta.url));
const artifactDirectory = resolve(process.env.THREAT_ARTIFACTS ?? "/tmp/medicare-threat-lab");
const mime = new Map([
  ["/index.html", "text/html"],
  ["/style.css", "text/css"],
  ["/app.mjs", "text/javascript"],
  ["/reputation.mjs", "text/javascript"],
  ["/fixtures.mjs", "text/javascript"],
]);
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";
const report = { browser: {}, scale: [] };

for (const size of [1_000, 10_000, 50_000]) {
  const urls = Array.from({ length: size }, (_, index) => `https://campaign-${index}.invalid/offer`);
  const start = performance.now();
  const feed = await createFeed({ ...fixtureFeed, urls, hosts: [] });
  report.scale.push({
    entries: size,
    digestTableBytes: feed.exact.byteLength,
    digestTableGzipBytes: gzipSync(feed.exact).byteLength,
    fourBytePrefixTableBytes: size * 4,
    syntheticRawJsonGzipBytes: gzipSync(JSON.stringify(urls)).byteLength,
    constructionMsNode: Math.round(performance.now() - start),
    expectedPrefixOverlapPerMillionAbsentQueries: Math.round(1_000_000 * (1 - (1 - 2 ** -32) ** size)),
  });
}

await mkdir(artifactDirectory, { recursive: true });
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (!mime.has(path)) {
    res.writeHead(404).end();
    return;
  }
  const data = await readFile(resolve(directory, path.slice(1)));
  res.writeHead(200, { "Content-Type": mime.get(path), "Content-Security-Policy": csp }).end(data);
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const launchSettings = { channel: "chrome", args: ["--disable-extensions"] };
if (process.env.CHROME_PATH) launchSettings.executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch(launchSettings);
try {
  report.browser.version = browser.version();
  const origin = `http://127.0.0.1:${server.address().port}`;
  for (const width of [320, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 850 } });
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate: width === 320 ? 6 : 1 });
    const errors = [];
    const requests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => requests.push(request.url()));
    await page.goto(origin + "/index.html");
    await page.locator("#check:enabled").waitFor();
    const before = requests.length;

    const measurements = await page.evaluate(async ({ expiresAt, updatedAt, now, fixtureURL }) => {
      const engine = await import("./reputation.mjs");
      const urls = Array.from({ length: 1000 }, (_, index) => `https://campaign-${index}.invalid/offer`);
      const start = performance.now();
      const feed = await engine.createFeed({ urls: [...urls, fixtureURL], hosts: [], expiresAt, updatedAt });
      const constructionMs = performance.now() - start;
      const durations = [];
      for (let index = 0; index < 100; index++) {
        const started = performance.now();
        const result = await engine.matchAddress(index % 2 ? fixtureURL : "unlisted-campaign.invalid", feed, now);
        if (result.status !== (index % 2 ? "synthetic-exact" : "no-synthetic-match")) throw new Error("Wrong lookup status");
        durations.push(performance.now() - started);
      }
      durations.sort((first, second) => first - second);
      return { fixtureScope: 1001, constructionMs, sampleSize: durations.length, medianLookupMs: durations[50], p95LookupMs: durations[94] };
    }, { expiresAt: fixtureFeed.expiresAt, updatedAt: fixtureFeed.updatedAt, now: fixtureTime, fixtureURL: fixtureFeed.urls[0] });

    await context.setOffline(true);
    const address = page.getByRole("textbox", { name: "Website address", exact: true });
    await address.fill("https://benefits-center.invalid/claim");
    await address.press("Enter");
    await page.getByText("Exact match in the fictional demonstration feed").waitFor();
    assert.equal(await page.locator("#results").evaluate((element) => element === document.activeElement), true);
    await page.screenshot({ path: resolve(artifactDirectory, `reputation-${width}.png`), fullPage: true });
    await page.getByLabel("Simulate an expired feed").check();
    await page.getByRole("button", { name: "Check address" }).press("Enter");
    await page.getByText("The fictional feed is expired or unavailable").waitFor();
    await page.getByLabel("Simulate an expired feed").uncheck();
    await address.fill("https://medicare.gov@unlisted.invalid/secret?token=synthetic-private-marker");
    await address.press("Enter");
    await page.getByText("Address matching skipped").waitFor();
    assert.doesNotMatch(await page.locator("#findings").innerText(), /synthetic-private-marker/);
    const aria = await page.locator("main").ariaSnapshot();
    assert.match(aria, /button "Check address"/);
    assert.match(aria, /textbox "Website address"/);
    assert.doesNotMatch(await page.locator("#findings").ariaSnapshot(), /synthetic-private-marker/);
    await page.getByRole("button", { name: "Clear" }).click();
    assert.equal(await address.inputValue(), "");
    assert.equal(await address.evaluate((element) => element === document.activeElement), true);
    assert.equal(requests.length, before, JSON.stringify(requests.slice(before)));
    assert.deepEqual(errors, []);
    assert.deepEqual(await context.cookies(), []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const storage = await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
      (await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length,
    ]);
    assert.deepEqual(storage, [0, 0, 0, 0, 0]);
    let axe = null;
    if (process.env.AXE_PATH) {
      await page.evaluate(await readFile(process.env.AXE_PATH, "utf8"));
      axe = await page.evaluate(async () => (await window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })).violations.map(({ id }) => id));
      assert.deepEqual(axe, []);
    }
    report.browser[width] = { ...measurements, cpuThrottle: width === 320 ? 6 : 1, requestsAfterLoad: requests.length - before, axe, storage };
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((close) => server.close(close));
}
await writeFile(resolve(artifactDirectory, "reputation-results.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
