import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveOcr } from "./serve.mjs";
import { reviewMessage } from "../../src/lib/checker.js";

const directory = resolve(process.env.OCR_ARTIFACTS ?? "/private/tmp/medicare-advanced/ocr-output");
const fixtures = [
  { id: "postcard", lines: ["SPECIAL MEDICARE NOTICE", "Your Medicare card has been recalled.", "Call 202-555-0198 for a replacement.", "Offer terms apply. This example is fictional."] },
  { id: "small-print", style: "small", lines: ["MEDICARE GROCERY CARD", "Everyone qualifies for the free grocery card.", "Enrollment is required. Call 202-555-0175.", "This is not a government notice. Benefits vary by plan."] },
  { id: "columns", style: "columns", lines: ["MEDICARE PLAN OFFER", "Keep all your doctors.", "Enroll by midnight.", "Questions? Call 202-555-0184.", "Other costs may apply."] },
  { id: "low-resolution", style: "low", lines: ["BENEFITS ALERT", "Send your Medicare number.", "Visit coverage-check.example.invalid", "Reply by midnight."] },
  { id: "rotated", style: "rotated", rotation: "90", lines: ["CARD REPLACEMENT", "Your Medicare card has expired.", "Call 202-555-0147."] },
  { id: "uneven-light", style: "shade", lines: ["MEDICARE MESSAGE", "Scan this QR code to verify your account.", "Use coverage-review.example.invalid."] },
  { id: "patterned", style: "pattern", lines: ["MEDICARE NOTICE", "We can ship a free knee brace.", "Send your Medicare number to confirm.", "Call 202-555-0143."] },
  { id: "sensitive", style: "sensitive", lines: ["FICTIONAL TEST MESSAGE", "Submit your Medicare number.", "Private marker PRIVATE-OCR-TEST-Z1", "Bank sample is fictional and not usable."] },
  { id: "side-by-side", style: "panels", splitAfter: 3, lines: ["PLAN UPDATE", "Keep your doctors.", "Join by midnight.", "COSTS TO CHECK", "Benefits vary by county.", "Call 202-555-0151."] },
  { id: "office-photo", style: "crop", lines: ["CALL ABOUT YOUR CARD", "Verify your Medicare number.", "Call 202-555-0112.", "Terms apply. Fictional example."] },
  { id: "faded-card", style: "faded", lines: ["ACT NOW", "Everyone qualifies.", "Ask about a grocery card.", "Terms apply. Fictional example."] },
];

const adjustments = {
  postcard: { enhancement: "contrast" },
  "small-print": { enhancement: "contrast" },
  columns: { columns: true },
  "low-resolution": { enhancement: "contrast" },
  "uneven-light": { enhancement: "lighting" },
  patterned: { enhancement: "lighting" },
  "side-by-side": { columns: true },
  "office-photo": { region: "left" },
  "faded-card": { enhancement: "contrast" },
};

function normalize(value) {
  return value.toLowerCase().normalize("NFKC").replace(/\s+/g, " ").trim();
}

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    }
    row = next;
  }
  return row[b.length];
}

await mkdir(directory, { recursive: true });
const { server, origin, requests } = await serveOcr();
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-extensions", "--enable-precise-memory-info"] });
const report = { cases: [], controls: [], assets: {}, browser: browser.version() };
const system = await browser.newBrowserCDPSession();
async function rendererMemory() {
  const { processInfo } = await system.send("SystemInfo.getProcessInfo");
  const pids = processInfo.filter(({ type }) => type === "renderer").map(({ id }) => id);
  if (!pids.length) return null;
  try {
    const rows = execFileSync("ps", ["-o", "rss=", "-p", pids.join(",")], { encoding: "utf8", timeout: 500 })
      .trim().split(/\s+/).map(Number);
    return Math.max(...rows) * 1024;
  } catch {
    return null;
  }
}
try {
  for (const width of [1280, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: width === 390 ? 6 : 1 });
    await cdp.send("Performance.enable");
    const external = [];
    context.on("request", (request) => { if (new URL(request.url()).origin !== origin) external.push(request.url()); });
    await page.goto(origin);
    for (const fixture of fixtures) {
      const imageUrl = await page.evaluate(({ lines, style, splitAfter }) => {
        const canvas = document.createElement("canvas");
        const low = style === "low";
        canvas.width = low ? 360 : 880;
        canvas.height = low ? 220 : 500;
        const ctx = canvas.getContext("2d");
        ctx.scale(canvas.width / 880, canvas.height / 500);
        ctx.fillStyle = "#fff8e6";
        ctx.fillRect(0, 0, 880, 500);
        if (style === "pattern") {
          for (let y = 0; y < 500; y += 16) for (let x = 0; x < 880; x += 16) {
            ctx.fillStyle = (x + y) % 32 ? "#dcb49c" : "#fff3cd";
            ctx.fillRect(x, y, 16, 16);
          }
        }
        if (style === "crop") {
          ctx.fillStyle = "#d7e2ec";
          ctx.fillRect(440, 0, 440, 500);
          ctx.font = "bold 26px Arial";
          ctx.fillStyle = "#31465a";
          for (let y = 64; y < 500; y += 45) ctx.fillText("FICTIONAL OFFICE NOTES", 460, y, 395);
        }
        ctx.fillStyle = style === "faded" ? "#cfc5af" : "#112849";
        for (const [index, line] of lines.entries()) {
          const small = style === "small" && index > 1;
          ctx.font = index === 0 ? "bold 46px Arial" : small ? "17px Arial" : "30px Arial";
          const column = (style === "columns" && index > 2) || (style === "panels" && index >= splitAfter);
          const row = column ? index - (splitAfter ?? 2) : index;
          const bounded = style === "crop" || style === "panels";
          ctx.fillText(line, column ? 470 : 26, row === 0 ? 78 : row * 65 + 93, column || bounded ? 380 : 820);
        }
        if (style === "shade") {
          const gradient = ctx.createLinearGradient(30, 0, 870, 500);
          gradient.addColorStop(0, "rgba(0,0,0,0.82)");
          gradient.addColorStop(0.65, "rgba(0,0,0,0.1)");
          gradient.addColorStop(1, "rgba(255,255,255,0.88)");
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 880, 500);
        }
        if (style === "rotated") {
          const transformed = document.createElement("canvas");
          transformed.width = canvas.height;
          transformed.height = canvas.width;
          const rot = transformed.getContext("2d");
          rot.translate(0, transformed.height);
          rot.rotate(-Math.PI / 2);
          rot.drawImage(canvas, 0, 0);
          return transformed.toDataURL("image/jpeg", 0.7);
        }
        return canvas.toDataURL(style === "low" || style === "shade" ? "image/jpeg" : "image/png", 0.42);
      }, fixture);
      const mime = imageUrl.slice(5, imageUrl.indexOf(";"));
      const image = Buffer.from(imageUrl.split(",")[1], "base64");
      const extension = mime === "image/jpeg" ? "jpg" : "png";
      if (width === 1280) await writeFile(join(directory, fixture.id + "." + extension), image);
      const modes = [{ id: "original" }];
      if (adjustments[fixture.id]) modes.push({ id: "adjusted", ...adjustments[fixture.id] });
      for (const mode of modes) {
        await page.locator("#document").setInputFiles({ name: "fictional-ad." + extension, mimeType: mime, buffer: image });
        await page.locator("#rotation").selectOption(fixture.rotation ?? "0");
        await page.locator("summary").click();
        await page.locator("#enhancement").selectOption(mode.enhancement ?? "original");
        await page.locator("#region").selectOption(mode.region ?? "full");
        await page.locator("#columns").setChecked(Boolean(mode.columns));
        if (mode.id === "original" && fixture.id === "postcard") {
          await page.locator("#columns").focus();
          await page.keyboard.press("Tab");
          assert.equal(await page.evaluate(() => document.activeElement?.id), "reset-adjustments");
        }
        await page.locator("summary").click();
        await page.evaluate(() => performance.clearMeasures("ocr-preprocessing"));
        const initialRss = await rendererMemory();
        let peakRss = initialRss;
        const monitor = setInterval(() => {
          void rendererMemory().then((rss) => { if (rss != null) peakRss = Math.max(peakRss ?? 0, rss); });
        }, 100);
        const start = performance.now();
        try {
          await page.getByRole("button", { name: "Read image" }).click();
          await page.locator("#status").getByText(/Wording ready|No wording found|could not be read/).waitFor({ timeout: 45_000 });
        } finally {
          clearInterval(monitor);
        }
        const elapsed = performance.now() - start;
        const text = await page.locator("#transcript").inputValue();
        const expected = fixture.lines.join(" ");
        const reference = normalize(expected);
        const actual = normalize(text);
        const expectedSignals = reviewMessage(expected).map(({ id }) => id);
        const actualSignals = reviewMessage(text).map(({ id }) => id);
        const cdpMetrics = await cdp.send("Performance.getMetrics");
        report.cases.push({
          width, id: fixture.id, mode: mode.id, ms: Math.round(elapsed),
          preprocessingMs: await page.evaluate(() => performance.getEntriesByName("ocr-preprocessing").at(-1)?.duration ?? null),
          characterEdits: distance(reference, actual),
          referenceCharacters: reference.length, wordEdits: distance(reference.split(" "), actual.split(" ")),
          referenceWords: reference.split(" ").length, expectedSignals, actualSignals,
          pageJsHeapBytesAfter: cdpMetrics.metrics.find(({ name }) => name === "JSHeapUsedSize")?.value,
          chromeRendererRssBefore: initialRss, chromeRendererPeakSampledRss: peakRss,
          numericTokensExact: (expected.match(/202-555-\d{4}/g) ?? []).every((token) => text.includes(token)),
          hostnameTokensExact: (expected.match(/[\w.-]+\.example\.invalid/g) ?? []).every((token) => text.includes(token)),
          readSensitiveMarker: fixture.id === "sensitive" ? /PRIVATE-OCR-TEST-Z1/.test(text) : undefined,
        });
        if (fixture.id === "postcard" && mode.id === "original") {
          assert.match(text, /Medicare/i);
          await page.screenshot({ path: join(directory, `scanner-${width}.png`), fullPage: true });
        }
        if (fixture.id === "office-photo" && mode.id === "adjusted") {
          assert.match(text, /Medicare number/i);
          assert.doesNotMatch(text, /office notes/i);
          await page.locator("summary").click();
          await page.screenshot({ path: join(directory, `scanner-crop-${width}.png`), fullPage: true });
          await page.locator("summary").click();
        }
        if (fixture.id === "sensitive" && mode.id === "original") {
          const before = requests.length;
          await page.locator("#transcript").fill("Our agency requests that you send your Medicare number. FIXTURE-EDIT-ONLY");
          await page.getByRole("button", { name: "Assess reviewed wording" }).click();
          assert.match(await page.locator("#findings").innerText(), /Request for personal or financial information/);
          assert.doesNotMatch(await page.locator("#findings").innerText(), /FIXTURE-EDIT-ONLY/);
          assert.equal(requests.length, before);
        }
        await page.getByRole("button", { name: "Cancel and clear" }).click();
        assert.equal(await page.locator("#transcript").inputValue(), "");
      }
    }
    await page.locator("#document").setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
    const requestsBeforeRejection = requests.length;
    await page.getByRole("button", { name: "Read image" }).click();
    await page.getByText("Choose a supported JPEG or PNG within the stated size limits.").waitFor();
    assert.equal(requests.length, requestsBeforeRejection);
    await page.locator("#document").setInputFiles(join(directory, "postcard.png"));
    await page.getByRole("button", { name: "Read image" }).click();
    await page.getByRole("button", { name: "Cancel and clear" }).click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator("#transcript").inputValue(), "");
    assert.equal(await page.locator("#status").textContent(), "Image and wording cleared.");
    assert.equal(await page.locator("#scan").isEnabled(), true);
    const storage = await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length, (await caches.keys()).length,
    ]);
    assert.deepEqual(storage, [0, 0, 0, 0]);
    assert.deepEqual(await context.cookies(), []);
    assert.deepEqual(external, []);
    const axePath = process.env.AXE_PATH;
    if (axePath) {
      await page.addScriptTag({ content: await (await import("node:fs/promises")).readFile(axePath, "utf8") }).catch(async () => {
        await page.evaluate(await (await import("node:fs/promises")).readFile(axePath, "utf8"));
      });
    }
    const violations = axePath ? await page.evaluate(async () => (await window.axe.run()).violations.map(({id})=>id)) : null;
    if (axePath) assert.deepEqual(violations, []);
    report.controls.push({ width, storage, externalRequests: external.length, violations, cancelledCleanly: true });
    await context.close();
  }
  assert.ok(requests.every(({ method, query }) => method === "GET" && !query));
  report.requestPaths = [...new Set(requests.map(({ path }) => path))];
  const roots = process.env.OCR_DEPENDENCIES ?? "/private/tmp/medicare-advanced/ocr-deps/node_modules";
  for (const path of ["tesseract.js/dist/tesseract.min.js", "tesseract.js/dist/worker.min.js",
    "tesseract.js-core/tesseract-core-simd-lstm.wasm.js", "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz"]) {
    report.assets[path] = (await stat(join(roots, path))).size;
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
  await writeFile(join(directory, "ocr-results.json"), JSON.stringify(report, null, 2));
}
