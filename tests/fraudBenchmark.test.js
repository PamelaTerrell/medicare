import assert from "node:assert/strict";
import { test } from "node:test";
import { reviewMessage, reviewSender, reviewWebsite } from "../src/lib/checker.js";
import { coverageTopics, reviewCoverage } from "../src/lib/phase2Checks.js";
import { fraudBenchmark } from "./fixtures/fraudBenchmark.js";

function reviewCase({ kind, input }) {
  if (kind === "website") return reviewWebsite(input).findings;
  if (kind === "sender") return reviewSender(input);
  return reviewMessage(input);
}

const allowedSourceDomains = new Set([
  "www.medicare.gov",
  "oig.hhs.gov",
  "www.oig.hhs.gov",
  "consumer.ftc.gov",
  "consumidor.ftc.gov",
  "content.naic.org",
  "smpresource.org",
  "www.shiphelp.org",
]);
const marker = "BENCHMARK-NO-ECHO";

test("fixed labels cover multiple input modes and contain mixed holdout outcomes", () => {
  assert.equal(new Set(fraudBenchmark.map(({ id }) => id)).size, fraudBenchmark.length);
  assert.deepEqual(new Set(fraudBenchmark.map(({ kind }) => kind)), new Set(["message", "website", "sender"]));
  const holdout = fraudBenchmark.filter(({ cohort }) => cohort === "holdout");
  assert.ok(holdout.length >= 20);
  assert.deepEqual(new Set(holdout.map(({ concern }) => concern)), new Set([true, false]));
  for (const { expected } of fraudBenchmark) assert.equal(new Set(expected).size, expected.length);
});

test("expanded benchmark runs locally and never echoes synthetic private material or infers URLs for evidence", (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Analysis attempted to use the network"));
  for (const item of fraudBenchmark) {
    const findings = reviewCase(item);
    assert.ok(!JSON.stringify(findings).includes(marker), item.id);
    for (const { source } of findings) {
      if (!source) continue;
      const url = new URL(source.href);
      assert.equal(url.protocol, "https:", item.id);
      assert.ok(allowedSourceDomains.has(url.hostname), item.id);
      assert.ok(!url.username && !url.password, item.id);
    }
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("new evidence can distinguish warning signs, a marketing claim, and a coverage concern", () => {
  const cases = [
    ["A stranger offered a free genetic testing kit.", "unsolicited-genetic-testing", "warning"],
    ["You did not order this free back brace. We will charge Medicare for it.", "unsolicited-equipment", "warning"],
    ["Our final expense insurance is an official Medicare benefit.", "misleading-life-insurance", "claim"],
    ["Switch away from your retiree health plan. We guarantee you can buy it back.", "retiree-coverage", "coverage"],
  ];
  for (const [text, expectedId, expectedCategory] of cases) {
    const finding = reviewMessage(text).find(({ id }) => id === expectedId);
    assert.ok(finding, text);
    assert.equal(finding.category, expectedCategory, text);
    assert.ok(finding.source?.href, text);
  }
});

test("manual coverage review accepts only known categories and returns no user text", () => {
  const ids = coverageTopics.map(({ id }) => id);
  const findings = reviewCoverage([ids[0], ids[0], marker, ids[2]]);
  assert.deepEqual(findings.map(({ id }) => id), [ids[0], ids[2]]);
  assert.ok(findings.every(({ category, source, question }) => category === "coverage" && source?.href && question));
  assert.ok(!JSON.stringify(findings).includes(marker));
  assert.deepEqual(reviewCoverage([]), []);
});
