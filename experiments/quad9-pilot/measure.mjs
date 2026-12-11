import assert from "node:assert/strict";
import { connect } from "node:http2";
import { fixtures, lookupFixture, resolver } from "./dns.mjs";

// Fixed fixture-only audit. A normal repository test run has no external calls.
const provider = new URL(resolver);
const connection = connect(provider.origin);
const expected = { blocked: "blocked", ordinary: "resolved", missing: "nonexistent", dnssec: "resolver-failure" };
const results = [];
try {
  const transport = (url, options) => new Promise((resolve, reject) => {
    const target = new URL(url);
    assert.equal(target.origin + target.pathname, resolver);
    const req = connection.request({ ":path": target.pathname + target.search, accept: options.headers.Accept }, { signal: options.signal });
    const chunks = [];
    let status, contentType, count = 0;
    req.once("response", headers => {
      status = headers[":status"];
      contentType = headers["content-type"] ?? "";
    });
    req.on("data", chunk => {
      count += chunk.length;
      if (count > 8192) req.destroy(new Error("Response exceeds audit limit"));
      else chunks.push(chunk);
    });
    req.once("error", reject);
    req.once("end", () => {
      try {
        resolve(new Response(Buffer.concat(chunks), { status, headers: { "content-type": contentType } }));
      } catch (error) {
        reject(error);
      }
    });
    req.end();
  });
  connection.once("error", () => connection.destroy());
  for (let repetition = 1; repetition <= 3; repetition++) {
    for (const [id, { host }] of Object.entries(fixtures)) {
      const start = performance.now();
      const result = await lookupFixture(id, host, transport);
      results.push({ repetition, fixture: id, result, elapsedMs: Math.round(performance.now() - start) });
    }
  }
} finally {
  connection.close();
}
console.log(JSON.stringify(results, null, 2));
assert.ok(results.every(row => row.result === expected[row.fixture]), "At least one live fixture gave an unexpected result");
