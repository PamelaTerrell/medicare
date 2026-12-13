import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import process from "node:process";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { preview } from "vite";

let browser;
let server;
let origin;

before(async () => {
  server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const executablePath = process.env.CHROME_PATH ?? (existsSync(macChrome) ? macChrome : undefined);
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
});

after(async () => {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => {
    server.httpServer.close((error) => error ? reject(error) : resolve());
  });
});

const existingRoutes = {
  "/": /before you switch medicare plans/i,
  "/check-before-you-switch": /check before you switch/i,
  "/senior-give-back-allowance": /senior give back allowance/i,
  "/original-medicare-vs-medicare-advantage": /original medicare vs. medicare advantage/i,
  "/helpful-extras-vs-real-tradeoffs": /helpful extras vs. real tradeoffs/i,
  "/retiree-benefits-warning": /retiree benefits warning/i,
  "/already-shared-information": /i already gave them my information/i,
  "/report-an-insurance-concern": /where should i report this/i,
  "/phone-safety-card": /stop. do not rush/i,
};

test("homepage measurement is isolated from the checker and respects browser privacy signals", async () => {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await context.addCookies([{ name: "synthetic-cookie", value: "synthetic-value", url: origin }]);
    const workerResponse = page.waitForResponse((response) => response.url() === origin + "/traffic-counter.js");
    const measurement = page.waitForRequest((request) => request.url() === origin + "/_vercel/insights/view");
    const home = await page.goto(origin + "/?token=synthetic-landing-token");
    assert.match(home.headers()["content-security-policy"], /connect-src 'none'/);
    assert.match(home.headers()["content-security-policy"], /worker-src 'self'/);
    assert.equal(home.headers()["referrer-policy"], "no-referrer");
    const response = await workerResponse;
    assert.equal(response.status(), 200);
    assert.match(response.headers()["content-security-policy"], /connect-src 'self', connect-src .*\/_vercel\/insights\/view/);
    assert.equal((await response.request().allHeaders()).referer ?? "", "");
    const view = await measurement;
    assert.equal(view.method(), "POST");
    assert.deepEqual(JSON.parse(view.postData()), { o: origin + "/", dp: "/" });
    assert.equal((await view.allHeaders()).referer ?? "", "");
    assert.equal((await view.allHeaders()).cookie, undefined);

    await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Check an ad" }).click();
    await page.waitForURL(origin + "/check-before-you-switch");
    const checker = await page.reload();
    assert.match(checker.headers()["content-security-policy"], /connect-src 'none'/);
    assert.match(checker.headers()["content-security-policy"], /worker-src 'none'/);
    assert.equal(page.workers().length, 0);
  } finally {
    await context.close();
  }

  for (const [signal, value] of [["globalPrivacyControl", true], ["doNotTrack", "1"]]) {
    const page = await browser.newPage();
    try {
      await page.addInitScript(({ signal, value }) => {
        Object.defineProperty(navigator, signal, { value });
      }, { signal, value });
      const counterRequests = [];
      page.on("request", (request) => {
        if (request.url().includes("/traffic-counter.js") || request.url().includes("/_vercel/insights/view")) {
          counterRequests.push(request.url());
        }
      });
      await page.goto(origin + "/");
      await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Check an ad" }).waitFor();
      await page.waitForLoadState("networkidle");
      assert.deepEqual(counterRequests, []);
    } finally {
      await page.close();
    }
  }
});

test("existing routes render directly and the homepage anchors resolve", async () => {
  const page = await browser.newPage();
  try {
    await page.route((url) => url.origin !== origin, (route) => route.abort());
    for (const [path, heading] of Object.entries(existingRoutes)) {
      assert.equal((await page.goto(origin + path)).status(), 200);
      await page.getByRole("heading", { level: 1, name: heading }).waitFor();
      const missing = await page.locator('a[href^="#"]').evaluateAll((links) =>
        links.map((link) => link.hash.slice(1)).filter((id) => !document.getElementById(id))
      );
      assert.deepEqual(missing, [], path);
    }
  } finally {
    await page.close();
  }
});

test("the checker reviews grocery offers and clears the previous result", async () => {
  const page = await browser.newPage();
  try {
    await page.route((url) => url.origin !== origin, (route) => route.abort());
    await page.goto(origin + "/check-before-you-switch");
    await page.locator("textarea").fill("Act now for a free grocery card");
    await page.getByRole("button", { name: "View Results on Page" }).click();
    await page.locator("#results").getByRole("heading", { name: /grocery card/i }).waitFor();
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    assert.equal(await page.locator("textarea").inputValue(), "");
    await page.locator("#results").getByText(/fill in the tool/i).waitFor();
  } finally {
    await page.close();
  }
});

test("checker keeps synthetic input local, updates findings, and manages keyboard focus", async () => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const requests = [];
  page.on("request", (request) => requests.push(request));
  try {
    await page.goto(origin + "/check-before-you-switch");
    const wording = page.getByRole("textbox", { name: "Advertisement wording" });
    const website = page.getByRole("textbox", { name: /website shown/i });
    await wording.waitFor();
    const beforeReview = requests.length;
    const syntheticMessage = "Can you send your SSN and routing number? SYNTHETIC-CHECKER-CONTENT";
    const syntheticUrl = "https://medicare.gov@benefits-example.com/path?token=SYNTHETIC-CHECKER-TOKEN";
    assert.match(await wording.getAttribute("aria-describedby"), /checker-privacy/);
    await wording.fill(syntheticMessage);
    await website.fill(syntheticUrl);
    await page.getByRole("button", { name: "View Results on Page" }).press("Enter");
    const results = page.locator("#results");
    const heading = results.getByRole("heading", { name: "What to verify" });
    assert.equal(await heading.evaluate((element) => document.activeElement === element), true);
    assert.match(await page.getByRole("status").innerText(), /review complete/i);
    assert.match(await results.innerText(), /request for personal or financial information/i);
    assert.match(await results.innerText(), /what to do after sharing information/i);
    assert.doesNotMatch(await results.innerText(), /SYNTHETIC-CHECKER/);
    assert.equal(await page.locator('a[href*="SYNTHETIC-CHECKER"]').count(), 0);

    await website.fill("not a website");
    assert.equal(await website.getAttribute("aria-invalid"), "true");
    assert.match(await website.getAttribute("aria-describedby"), /checker-website-error/);
    await wording.fill("Please do not share your Social Security number.");
    await website.fill("");
    assert.doesNotMatch(await results.innerText(), /request for personal or financial information/i);
    await page.getByRole("button", { name: "Clear", exact: true }).press("Enter");
    assert.equal(await wording.evaluate((element) => document.activeElement === element), true);
    assert.equal(await website.inputValue(), "");
    assert.match(await page.getByRole("status").innerText(), /cleared/i);
    assert.equal(requests.length, beforeReview, requests.slice(beforeReview).map((request) => request.url()).join("\n"));
    assert.deepEqual(await page.evaluate(async () => ({
      local: localStorage.length,
      session: sessionStorage.length,
      databases: (await indexedDB.databases()).length,
      caches: (await caches.keys()).length,
    })), { local: 0, session: 0, databases: 0, caches: 0 });
    assert.deepEqual(await context.cookies(), []);

    await page.reload();
    assert.equal(await wording.inputValue(), "");
    assert.equal(await website.inputValue(), "");
    assert.equal(requests.filter((request) => new URL(request.url()).origin !== origin).length, 0);
  } finally {
    await context.close();
  }
});

test("fraud center offers immediate help and leads to a private printable assessment", async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const requests = [];
  context.on("request", (request) => requests.push(request));
  try {
    const center = await page.goto(origin + "/fraud-and-benefits-protection");
    assert.equal(center.status(), 200);
    assert.match(center.headers()["content-security-policy"], /connect-src 'none'/);
    assert.equal(await page.getByRole("link", { name: "Call 1-800-MEDICARE" }).getAttribute("href"), "tel:+18006334227");
    assert.equal(await page.getByRole("link", { name: /call Senior Medicare Patrol/i }).getAttribute("href"), "tel:+18778082468");
    await page.getByRole("link", { name: "Start a private check" }).press("Enter");
    await page.waitForURL("**/check-before-you-switch");
    await page.waitForLoadState("networkidle");
    const reviewStart = requests.length;

    const marker = "PHASE-TWO-SYNTHETIC-PRIVATE";
    const wording = page.getByRole("textbox", { name: "Advertisement wording" });
    const website = page.getByRole("textbox", { name: /website shown/i });
    await wording.fill(`A caller offered a free genetic testing kit. ${marker}`);
    await website.fill(`https://medicare.gov@demo.example.invalid/?sample=${marker}`);
    await page.getByText(/check the coverage you want to protect/i).press("Enter");
    const retireeCoverage = page.getByRole("checkbox", { name: /employer, union, or retiree coverage/i });
    await retireeCoverage.check();
    await page.getByRole("button", { name: "View Results on Page" }).press("Enter");
    const results = page.locator("#results");
    await page.waitForFunction(() => document.activeElement?.id === "checker-results-title");
    assert.match(await results.innerText(), /unexpected genetic testing offer/i);
    assert.match(await results.innerText(), /employer or retiree coverage may change/i);
    assert.match(await results.innerText(), /can miss impersonation and unauthorized plan changes/i);
    assert.match(await results.innerText(), /without visiting the address or using a reputation database/i);
    assert.match(await results.getByRole("link", { name: /HHS-OIG genetic testing fraud alert/i }).getAttribute("href"), /^https:\/\/(www\.)?oig\.hhs\.gov\//);
    assert.doesNotMatch(await results.innerText(), new RegExp(marker));
    assert.equal(await page.locator(`a[href*="${marker}"]`).count(), 0);

    await page.emulateMedia({ media: "print" });
    assert.equal(await wording.isVisible(), false);
    assert.equal(await website.isVisible(), false);
    assert.equal(await retireeCoverage.isVisible(), false);
    assert.equal(await results.getByRole("heading", { name: /unexpected genetic testing offer/i }).isVisible(), true);
    assert.doesNotMatch(await page.locator("body").innerText(), new RegExp(marker));
    const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true });
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    await page.emulateMedia({ media: "screen" });

    assert.deepEqual(requests.slice(reviewStart).map((request) => [request.method(), request.url()]), []);
    assert.deepEqual(requests.filter((request) =>
      new URL(request.url()).origin !== origin || request.method() !== "GET" || request.url().includes("/traffic-counter.js")
    ).map((request) => [request.method(), request.url()]), []);
    assert.deepEqual(await context.cookies(), []);
    assert.deepEqual(await page.evaluate(async () => ({
      local: localStorage.length,
      session: sessionStorage.length,
      databases: (await indexedDB.databases()).length,
      workers: (await navigator.serviceWorker.getRegistrations()).length,
    })), { local: 0, session: 0, databases: 0, workers: 0 });

    await page.getByRole("button", { name: "Clear", exact: true }).press("Enter");
    assert.equal(await wording.inputValue(), "");
    assert.equal(await website.inputValue(), "");
    assert.equal(await retireeCoverage.isChecked(), false);
    assert.match(await results.innerText(), /fill in the tool/i);
  } finally {
    await context.close();
  }
});

test("annual costs switch on January 1 and keep unsupported years distinct", async () => {
  const page = await browser.newPage({ timezoneId: "America/New_York" });
  try {
    await page.clock.install({ time: new Date("2027-01-01T04:59:30Z") });
    await page.goto(origin + "/medicare-costs");
    await page.getByText("2026 is the current coverage year.").waitFor();
    assert.match(await page.getByRole("table", { name: /part b/i }).innerText(), /\$202\.90[\s\S]*\$209\.40/);
    assert.match(await page.getByRole("table", { name: /part d/i }).innerText(), /\$2,100[\s\S]*\$2,400/);
    await page.getByText("2027 figures take effect").waitFor();

    await page.clock.fastForward(30_000);
    await page.getByText("2027 is the current coverage year.").waitFor();
    await page.clock.setFixedTime(new Date("2028-01-01T05:00:00Z"));
    await page.reload();
    await page.getByText("Current-year figures are pending verification here.").waitFor();
    assert.equal(await page.getByText(/2028 is the current coverage year/i).count(), 0);
  } finally {
    await page.close();
  }
});

test("the checklist and practice tool work as keyboard-accessible local journeys", async () => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  try {
    await page.goto(origin + "/switching-checklist");
    await page.getByRole("checkbox", { name: /i have medigap/i }).check();
    await page.getByRole("button", { name: "View my checklist" }).press("Enter");
    const heading = page.getByRole("heading", { name: "My Medicare switching checklist" });
    await heading.waitFor();
    await page.waitForFunction(() => document.activeElement?.id === "checklist-title");
    await page.getByRole("checkbox", { name: "Medigap rights reviewed" }).check();
    assert.equal(await page.getByRole("status").innerText(), "1 of 5 topics reviewed");
    await page.getByRole("button", { name: "Start over" }).press("Enter");
    assert.equal(await page.getByRole("checkbox", { name: /i have medigap/i }).isChecked(), false);
    assert.equal(await heading.count(), 0);

    await page.goto(origin + "/practice-a-suspicious-call", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "An enrollment you did not request" }).press("Enter");
    await page.getByRole("button", { name: /give the code to find out/i }).press("Enter");
    const feedback = page.getByRole("heading", { name: "What you could do instead" });
    await feedback.waitFor();
    await page.waitForFunction(() => document.activeElement?.textContent === "What you could do instead");
    await page.getByRole("button", { name: /keep the code private and call/i }).press("Enter");
    await page.getByRole("heading", { name: "A safer next step" }).waitFor();
  } finally {
    await page.close();
  }
});

test("public pages have unique static metadata, usable no-JS content, and correct crawl routes", async () => {
  const { siteRoutes } = await import("../src/data/siteRoutes.js");
  const page = await browser.newPage({ javaScriptEnabled: false });
  const titles = new Set();
  try {
    for (const path of Object.keys(siteRoutes)) {
      const response = await page.goto(origin + path);
      assert.equal(response.status(), 200, path);
      assert.match(response.headers()["content-security-policy"], /frame-ancestors 'none'/);
      assert.match(response.headers()["content-security-policy"], /connect-src 'none'/);
      await page.getByRole("main").getByRole("heading", { level: 1 }).first().waitFor();
      titles.add(await page.title());
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `https://www.medicarebeforeyouswitch.com${path}`);
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), "https://www.medicarebeforeyouswitch.com/share-card.png");
      assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);
    }
    assert.equal(titles.size, Object.keys(siteRoutes).length);
    await page.goto(origin + "/");
    const stripe = page.getByRole("link", { name: /contribute through stripe/i });
    assert.equal(await stripe.getAttribute("href"), "https://buy.stripe.com/eVq9AMdR04oG3bX99x2cg08");
    assert.equal(await stripe.getAttribute("target"), "_blank");
    assert.match(await stripe.getAttribute("rel"), /noreferrer/);
    assert.equal((await page.goto(origin + "/this-page-does-not-exist")).status(), 404);
    assert.match(await page.locator("main").innerText(), /couldn.t find|page not found|page unavailable/i);
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);

    const sitemap = await page.request.get(origin + "/sitemap.xml");
    assert.match(sitemap.headers()["content-type"], /xml/);
    const sitemapText = await sitemap.text();
    assert.equal(sitemapText.match(/<loc>/g).length, Object.keys(siteRoutes).length);
    assert.match(sitemapText, /<loc>https:\/\/www\.medicarebeforeyouswitch\.com\/fraud-and-benefits-protection<\/loc>/);
    const robots = await page.request.get(origin + "/robots.txt");
    assert.match(await robots.text(), /Sitemap: https:\/\/www\.medicarebeforeyouswitch.com\/sitemap.xml/);
    const image = await page.request.get(origin + "/share-card.png");
    assert.match(image.headers()["content-type"], /image\/png/);
    assert.equal((await page.request.post(origin + "/api/verify-site", { data: { website: "example.org" } })).status(), 404);
  } finally {
    await page.close();
  }
});

test("public pages reflow at mobile, tablet, and desktop widths and the safety card prints on one page", async () => {
  const { siteRoutes } = await import("../src/data/siteRoutes.js");
  const page = await browser.newPage();
  const browserErrors = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /content security policy|violates the following/i.test(message.text())) {
      browserErrors.push(message.text());
    }
  });
  try {
    for (const width of [320, 390, 720, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of Object.keys(siteRoutes)) {
        await page.goto(origin + path);
        await page.getByRole("main").waitFor();
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(scrollWidth <= width, `${path} at ${width}px scrolls to ${scrollWidth}px`);
      }
    }

    await page.goto(origin + "/phone-safety-card");
    await page.emulateMedia({ media: "print" });
    const card = page.getByRole("main");
    assert.match(await card.innerText(), /1-800-633-4227/);
    assert.match(await card.innerText(), /1-877-808-2468/);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.locator(".phone-card-actions").isVisible(), false);
      const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true });
      assert.equal(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length, 1, `Print preview from ${width}px`);
    }
    assert.deepEqual(browserErrors, []);
  } finally {
    await page.close();
  }
});

test("mobile menu, skip link, and cross-page anchors work from the keyboard", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  try {
    const homeHydrated = page.waitForEvent("worker", (worker) => worker.url() === origin + "/traffic-counter.js");
    await page.goto(origin + "/");
    await homeHydrated;
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Skip to main content");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "main-content");

    const menu = page.locator(".site-mobile-nav summary");
    await menu.press("Enter");
    const navigation = page.getByRole("navigation", { name: "Main", exact: true });
    await navigation.getByRole("link", { name: "Check an ad", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".site-mobile-nav").getAttribute("open"), null);
    await menu.press("Enter");
    await navigation.getByRole("link", { name: "Check an ad", exact: true }).press("Enter");
    await page.getByRole("heading", { level: 1, name: "Check Before You Switch" }).waitFor();
    await page.waitForFunction(() => document.activeElement?.id === "main-content");
    await page.getByRole("link", { name: "Explore the guides" }).press("Enter");
    await page.waitForURL("**/#topics");
    await page.waitForFunction(() => document.activeElement?.id === "topics");
  } finally {
    await page.close();
  }
});

test("static interactive controls wait until their handlers are ready", async () => {
  const page = await browser.newPage();
  let release;
  const blocked = new Promise((resolve) => { release = resolve; });
  try {
    await page.route(/\/assets\/SuspiciousCallPractice-.*\.js$/, async (route) => {
      await blocked;
      await route.continue();
    });
    await page.goto(origin + "/practice-a-suspicious-call", { waitUntil: "commit" });
    const saferAnswer = page.getByRole("button", { name: /end the call and contact Medicare independently/i });
    await saferAnswer.waitFor();
    assert.equal(await saferAnswer.isDisabled(), true);
    release();
    await saferAnswer.click();
    await page.getByRole("heading", { name: "A safer next step" }).waitFor();
  } finally {
    release();
    await page.close();
  }
});
