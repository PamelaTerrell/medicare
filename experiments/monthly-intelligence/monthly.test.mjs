import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { withMonthlyJournal } from "./journal.mjs";
import { monthApproval, monthlyProviders, pilotMaximumCents, utcMonth } from "./policy.mjs";
import { sendOnce } from "./transport.mjs";

test("reserves the combined amount before transport, rejects overlap and never refunds an attempt", async () => {
  const root = await mkdtemp(join(tmpdir(), "medicare-monthly-test-"));
  const month = utcMonth();
  try {
    await withMonthlyJournal(root, month, async journal => {
      await assert.rejects(withMonthlyJournal(root, month, () => assert.fail("concurrent runner entered")), /EEXIST/);
      for (const [provider, { fixtures }] of Object.entries(monthlyProviders)) {
        for (const fixture of fixtures) assert.equal(await journal.reserve(provider, fixture.id), "reserved");
      }
      assert.equal(journal.reservedCents(), 792);
      assert.ok(journal.reservedCents() <= pilotMaximumCents);
    });
    await withMonthlyJournal(root, month, async journal => {
      assert.equal(journal.reservedCents(), 792);
      assert.equal(await journal.reserve("webrisk", monthlyProviders.webrisk.fixtures[0].id), "already-reserved");
      await journal.stopAll();
    });
    await withMonthlyJournal(root, month, async journal => {
      assert.equal(await journal.reserve("webrisk", monthlyProviders.webrisk.fixtures[0].id), "closed");
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects a corrupt journal, expired approvals and arbitrary destinations", async () => {
  const root = await mkdtemp(join(tmpdir(), "medicare-monthly-test-"));
  try {
    await assert.rejects(withMonthlyJournal(root, "2000-01", () => assert.fail("expired journal entered")));
    await writeFile(join(root, utcMonth() + ".json"), "{invalid", { mode: 0o600 });
    await assert.rejects(withMonthlyJournal(root, utcMonth(), () => assert.fail("invalid journal entered")));
    assert.throws(() => sendOnce({ url: "https://example.test/", options: {} }, () => assert.fail("unexpected transport")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("preflight reports approved key presence and never sends requests or prints credentials", () => {
  const script = fileURLToPath(new URL("./run.mjs", import.meta.url));
  const env = { ...process.env, OPENAI_API_KEY: "synthetic-api-key", MEDICARE_PILOT_UTC_MONTH: utcMonth(),
    MEDICARE_PILOT_APPROVAL_OPENAI: monthApproval };
  const output = execFileSync(process.execPath, [script, "preflight", "openai"], { env, encoding: "utf8" });
  assert.deepEqual(JSON.parse(output).missing, []);
  assert.equal(JSON.parse(output).externalAttempts, 0);
  assert.doesNotMatch(output, /synthetic-api-key/);
  const expired = execFileSync(process.execPath, [script, "preflight", "openai"],
    { env: { ...env, MEDICARE_PILOT_UTC_MONTH: "2000-01" }, encoding: "utf8" });
  assert.deepEqual(JSON.parse(expired).missing, ["openai"]);
});

test("old approvals cannot authorize live research during the pause", async () => {
  const { monthlyMaximumCents } = await import("./policy.mjs");
  const { send } = await import("../live-intelligence/providers.mjs");
  assert.equal(monthlyMaximumCents, 0);
  await assert.rejects(send({}), /Live research disabled/);
  assert.throws(() => sendOnce({}), /Live research disabled/);
  const script = fileURLToPath(new URL("./run.mjs", import.meta.url));
  const env = { OPENAI_API_KEY: "fixture", MEDICARE_PILOT_UTC_MONTH: utcMonth(),
    MEDICARE_PILOT_APPROVAL_OPENAI: monthApproval };
  assert.throws(() => execFileSync(process.execPath, [script, "live", "openai"],
    { env, stdio: "pipe" }), /Live research disabled/);
});
