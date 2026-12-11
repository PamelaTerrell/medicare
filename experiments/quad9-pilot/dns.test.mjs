import assert from "node:assert/strict";
import test from "node:test";
import { lookupFixture, mediaType, queryFixture, queryParameter, readFixtureReply, resolver } from "./dns.mjs";

const hex = bytes => Uint8Array.from(Buffer.from(bytes, "hex"));
const recordedBlock = hex("0000810300010000000000010b69736974626c6f636b6564036f7267000001000100002904d0000000000006000f00020011");
const recordedAnswer = hex("000081800001000200000001076578616d706c6503636f6d0000010001c00c00010001000000b400046814179ac00c00010001000000b40004ac4293f30000290200000000000000");
const optOffset = recordedBlock.length - 6;

function responseFor(fixture, flags, answers = [], authority = [], additional = []) {
  const question = queryFixture(fixture).subarray(12, -11);
  const header = Buffer.from([0, 0, ...flags, 0, 1, 0, answers.length, 0, authority.length, 0, additional.length]);
  return Buffer.concat([header, question, ...answers, ...authority, ...additional]);
}

test("distinguishes verified DNS outcomes without labeling other negative replies blocked", () => {
  assert.equal(readFixtureReply(recordedBlock, "blocked"), "blocked");
  assert.equal(readFixtureReply(recordedAnswer, "ordinary"), "resolved");
  const soa = Buffer.from("c00c0006000100000000001600000000000000000000000000000000000000000000", "hex");
  assert.equal(readFixtureReply(responseFor("missing", [0x81, 0x83], [], [soa]), "missing"), "nonexistent");
  const synthesized = Buffer.from("0000290200000000000006000f0002001d", "hex");
  assert.equal(readFixtureReply(responseFor("missing", [0x81, 0x83], [], [soa], [synthesized]), "missing"), "nonexistent");
  assert.equal(readFixtureReply(responseFor("dnssec", [0x81, 0x82]), "dnssec"), "resolver-failure");
  assert.equal(readFixtureReply(responseFor("ordinary", [0x81, 0x80]), "ordinary"), "no-address");
  assert.equal(readFixtureReply(responseFor("blocked", [0x81, 0x83]), "blocked"), "unavailable");
  const censored = recordedBlock.slice();
  censored[censored.length - 1] = 16;
  assert.equal(readFixtureReply(censored, "blocked"), "unavailable");
});

test("rejects truncated packets, unrelated replies, dubious flags and malformed options", () => {
  assert.equal(readFixtureReply(recordedBlock, "ordinary"), "unavailable");
  assert.equal(readFixtureReply(recordedBlock.subarray(0, -1), "blocked"), "unavailable");
  const truncated = recordedBlock.slice();
  truncated[2] |= 2;
  assert.equal(readFixtureReply(truncated, "blocked"), "unavailable");
  const brokenOption = recordedBlock.slice();
  brokenOption[optOffset + 3] = 8;
  assert.equal(readFixtureReply(brokenOption, "blocked"), "unavailable");
  const loop = recordedBlock.slice();
  loop[12] = 192;
  loop[13] = 12;
  assert.equal(readFixtureReply(loop, "blocked"), "unavailable");
});

test("sends one immutable DNS A question after exact consent and omits credentials and referrer", async () => {
  let count = 0;
  const transport = async (url, options) => {
    count++;
    const target = new URL(url);
    assert.equal(target.origin + target.pathname, resolver);
    assert.deepEqual([...target.searchParams.keys()], ["dns"]);
    assert.equal(target.searchParams.get("dns"), queryParameter(queryFixture("blocked")));
    assert.equal(options.credentials, "omit");
    assert.equal(options.referrerPolicy, "no-referrer");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers.Accept, mediaType);
    assert.equal(options.body, undefined);
    return new Response(recordedBlock, { headers: { "Content-Type": mediaType } });
  };
  assert.equal(await lookupFixture("blocked", "", transport), "not-checked");
  assert.equal(await lookupFixture("blocked", "https://isitblocked.org/private?access=value", transport), "not-checked");
  assert.equal(await lookupFixture("constructor", "anything", transport), "not-checked");
  assert.equal(await lookupFixture("blocked", "isitblocked.org", transport), "blocked");
  assert.equal(count, 1);
});

test("transport errors, redirects, timeout and oversized replies fail closed", async () => {
  const go = transport => lookupFixture("blocked", "isitblocked.org", transport);
  assert.equal(await go(async () => { throw new TypeError("no connection"); }), "unavailable");
  assert.equal(await go(async () => { throw new DOMException("test deadline", "TimeoutError"); }), "timeout");
  assert.equal(await go(async () => new Response(null, { status: 302 })), "unavailable");
  assert.equal(await go(async () => new Response(null, { status: 429 })), "unavailable");
  assert.equal(await go(async () => new Response(new Uint8Array(8193), { headers: { "Content-Type": mediaType } })), "unavailable");
});
