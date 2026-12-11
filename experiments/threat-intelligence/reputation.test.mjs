import assert from "node:assert/strict";
import { test } from "node:test";
import { containsDigest, createFeed, digest, matchAddress, parseAddress } from "./reputation.mjs";
import { fixtureFeed, fixtureTime } from "./fixtures.mjs";

test("normalizes address structure without following destinations or changing URL scope", () => {
  assert.equal(parseAddress("HXXPS://benefits-center[.]INVALID.:443/claim#example").exact, "https://benefits-center.invalid/claim");
  assert.deepEqual(parseAddress("https://%6dedicare.gov.verify-coverage.invalid/review").structures, ["disguised", "deceptiveSubdomain", "impersonation"]);
  assert.deepEqual(parseAddress("https://www.medicare.gov./plan-compare").structures, []);
  assert.equal(parseAddress("https://medicare.gov@benefits-center.invalid/claim").exact, null);
  assert.equal(parseAddress("benefits-center.invalid/a%2fb?z=1&a=2#name").exact, "https://benefits-center.invalid/a%2fb?z=1&a=2");

  for (const input of ["javascript:alert(1)", "data:text/html,hello", "https://accounts.invalid\\@evil.invalid", "https://a..invalid", "https://a.invalid/b\u0009c", "https://a\u200b.invalid", "//a.invalid", "x".repeat(2049)]) {
    assert.equal(parseAddress(input), null, input);
  }
});

test("exposes related URL checks without calling unfamiliar IDNs suspicious by default", () => {
  assert.deepEqual(parseAddress("bücher.invalid").structures, ["international"]);
  assert.deepEqual(parseAddress("medіcare.invalid").structures, ["international", "impersonation"]);
  const ace = parseAddress("medіcare.invalid").host;
  assert.deepEqual(parseAddress(ace).structures, ["international", "impersonation"]);
  assert.deepEqual(parseAddress("medicaer.invalid").structures, ["impersonation"]);
  assert.deepEqual(parseAddress("http://127.1:7171/?token=PRIVATE").structures, ["http", "port", "ip", "query"]);
});

test("matches exact URL, hostname and freshness independently", async () => {
  const feed = await createFeed(fixtureFeed);
  for (const [input, status] of [
    ["https://benefits-center.invalid/claim", "synthetic-exact"],
    ["https://benefits-center.invalid/about", "no-synthetic-match"],
    ["https://shared-host.invalid/replace-card?campaign=demo", "synthetic-exact"],
    ["https://shared-host.invalid/replace-card", "no-synthetic-match"],
    ["https://shared-host.invalid/replace-card?campaign=different", "no-synthetic-match"],
    ["https://benefits-helpline.invalid/contact", "synthetic-host"],
    ["https://child.benefits-helpline.invalid/contact", "no-synthetic-match"],
    ["https://user:pass@benefits-center.invalid/claim", "credentials"],
  ]) assert.equal((await matchAddress(input, feed, fixtureTime)).status, status, input);
  assert.equal((await matchAddress("benefits-center.invalid/claim", feed, feed.expires)).status, "unavailable");
  assert.equal((await matchAddress("benefits-center.invalid/claim", feed, feed.updated - 1)).status, "unavailable");
  assert.equal((await matchAddress("benefits-center.invalid/claim", null, fixtureTime)).status, "unavailable");
  await assert.rejects(createFeed({ ...fixtureFeed, urls: ["https://example.org/practice"] }), /only synthetic/i);
  await assert.rejects(createFeed({ ...fixtureFeed, updatedAt: "invalid date" }), /invalid feed dates/i);
});

test("a four-byte prefix overlap never becomes a full exact match", async () => {
  const feed = await createFeed(fixtureFeed);
  const original = await digest("url", "https://prefix-check.invalid/");
  const syntheticCollision = original.slice();
  syntheticCollision[31] ^= 0xff;
  assert.equal(containsDigest(syntheticCollision, original, 4), true);
  assert.equal(containsDigest(syntheticCollision, original), false);
  const result = await matchAddress("prefix-check.invalid", { ...feed, exact: syntheticCollision }, fixtureTime);
  assert.equal(result.status, "prefix-only");
});

test("structured output never includes entered addresses, raw hostnames, hashes or private query values", async () => {
  const feed = await createFeed(fixtureFeed);
  const result = await matchAddress("https://sentinel-host.invalid/opaque?token=synthetic-private-marker", feed, fixtureTime);
  assert.equal(result.status, "no-synthetic-match");
  assert.doesNotMatch(JSON.stringify(result), /sentinel-host|opaque|synthetic-private-marker/);
});
