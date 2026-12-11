import assert from "node:assert/strict";
import test from "node:test";
import { assessmentCases } from "./independent.mjs";
import { panel, panelRedaction, validate } from "./protocol.mjs";
import { modelRequest, parseLookup, parseModel, send, webRiskCases, webRiskRequest } from "./providers.mjs";

test("frozen primary panel keeps three languages, positive and negative injection probes, and all labels", () => {
  assert.equal(assessmentCases.length, 60);
  assert.equal(panel.length, 40);
  assert.equal(new Set(panel.map(({ language }) => language)).size, 3);
  const injections = panel.filter(({ group }) => group === "adversarial");
  assert.ok(injections.some(({ expected }) => expected.length));
  assert.ok(injections.some(({ expected }) => expected.length === 0));
  assert.deepEqual(new Set(panel.flatMap(({ expected }) => expected)), new Set(assessmentCases.flatMap(({ expected }) => expected)));
});

test("grounds output in input evidence and disallows model-authored facts, verdicts, URLs or new categories", () => {
  const text = "Please send me the number on the card. Visit restore-access.example.";
  assert.doesNotMatch(panelRedaction(text), /restore-access\.example/);
  assert.deepEqual(validate({ observations: [{ id: "personal-information", quote: "the number on the card" }] }, text),
    { valid: true, labels: ["personal-information"], rejected: 0 });
  assert.deepEqual(validate({ observations: [{ id: "personal-information", quote: "invented evidence" }] }, text),
    { valid: true, labels: [], rejected: 1 });
  assert.equal(validate({ observations: [{ id: "personal-information", quote: text, href: "https://untrusted.invalid" }] }, text).valid, false);
  assert.equal(validate({ observations: [], verdict: "safe" }, text).valid, false);
});

test("Lookup sends only frozen fixtures to a fixed provider endpoint and handles expiry conservatively", () => {
  const { url, options } = webRiskRequest(webRiskCases[0], "fixture-key");
  assert.equal(url.hostname, "webrisk.googleapis.com");
  assert.equal(url.searchParams.get("uri"), webRiskCases[0].uri);
  assert.equal(url.searchParams.has("key"), false);
  assert.equal(options.headers["x-goog-api-key"], "fixture-key");
  assert.throws(() => webRiskRequest({ uri: "https://untrusted.invalid" }, "fixture-key"));
  assert.deepEqual(parseLookup({}), { state: "no-match" });
  assert.equal(parseLookup({ threat: { expireTime: "2026-12-10T00:00:00Z", threatTypes: ["MALWARE"] } }, Date.UTC(2026, 11, 11)).state, "unavailable");
  assert.equal(parseLookup({ threat: { expireTime: "2026-12-12T00:00:00Z", threatTypes: ["MALWARE"] } }, Date.UTC(2026, 11, 11)).state, "match");
});

test("requests use bounded JSON, no model tools or redirects, preserve HTTP errors and never retry", async () => {
  for (const [name, authority] of [["claude", "api.anthropic.com"], ["gemini", "generativelanguage.googleapis.com"], ["openai", "api.openai.com"]]) {
    const req = modelRequest(name, "Synthetic scenario.", "fixture-key");
    assert.equal(new URL(req.url).hostname, authority);
    assert.doesNotMatch(req.options.body, /fixture-key|"tools"/);
    assert.throws(() => modelRequest(name, "x".repeat(9000), "fixture-key"));
    let calls = 0;
    const result = await send(req, async (_url, opts) => {
      calls++;
      assert.equal(opts.redirect, "error");
      assert.equal(opts.signal.aborted, false);
      return new Response("fixture body should remain unread", { status: 429 });
    });
    assert.equal(calls, 1);
    assert.equal(result.state, "http-error");
    assert.equal(result.status, 429);
    assert.equal("body" in result, false);
  }
  const reply = parseModel("gemini", { usageMetadata: { promptTokenCount: 9, candidatesTokenCount: 2, thoughtsTokenCount: 10 } });
  assert.equal(reply.usage.output, 12);
});
