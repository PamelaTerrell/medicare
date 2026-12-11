import { constants } from "node:fs";
import { lstat, mkdir, open, rename, rmdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { monthlyProviders, pilotMaximumCents, utcMonth } from "./policy.mjs";

function verifyPrivate(info, kind) {
  if (!info[kind]() || info.uid !== process.getuid() || (info.mode & 0o077) !== 0) {
    throw new Error("The pilot journal must be private and owned by the operator");
  }
}

async function durableDirectory(path) {
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

function monthAcceptsRequests(month) {
  // Leave a minute at rollover so an in-flight request cannot enter the next allowance.
  const now = Date.now();
  return utcMonth(new Date(now)) === month && utcMonth(new Date(now + 60_000)) === month;
}

const empty = month => ({ version: 1, month, disabled: false, entries: [] });

function verifiedLedger(ledger, month) {
  if (!ledger || ledger.version !== 1 || ledger.month !== month || typeof ledger.disabled !== "boolean"
    || !Array.isArray(ledger.entries) || ledger.entries.length > 24) throw new Error("Invalid pilot journal");
  const seen = new Set();
  let cents = 0;
  for (const { provider, id, reserved } of ledger.entries) {
    const policy = Object.hasOwn(monthlyProviders, provider) && monthlyProviders[provider];
    const key = provider + ":" + id;
    if (!policy || reserved !== policy.reserveCents || seen.has(key) || !policy.fixtures.some(fixture => fixture.id === id)) {
      throw new Error("Invalid pilot reservation");
    }
    seen.add(key);
    cents += reserved;
  }
  if (cents > pilotMaximumCents) throw new Error("Pilot journal is over its ceiling");
  return cents;
}

async function readLedger(path, month) {
  let handle;
  try {
    handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return empty(month);
  }
  try {
    const info = await handle.stat();
    verifyPrivate(info, "isFile");
    if (info.size > 8192) throw new Error("Pilot journal is oversized");
    return JSON.parse(await handle.readFile("utf8"));
  } finally {
    await handle.close();
  }
}

async function writeLedger(root, path, ledger) {
  const staging = join(root, ".journal-" + randomUUID());
  const handle = await open(staging, "wx", 0o600);
  try {
    await handle.writeFile(JSON.stringify(ledger));
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(staging, path);
  await durableDirectory(root);
}

export async function withMonthlyJournal(root, month, action) {
  if (!/^\d{4}-\d{2}$/.test(month) || utcMonth() !== month) throw new Error("Invalid or expired approval month");
  try {
    await mkdir(root, { mode: 0o700 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  verifyPrivate(await lstat(root), "isDirectory");

  const lock = join(root, "running.lock");
  // Hold the shared lock throughout a pilot invocation. A crash leaves the gate closed.
  await mkdir(lock, { mode: 0o700 });
  try {
    const path = join(root, month + ".json");
    const ledger = await readLedger(path, month);
    let spent = verifiedLedger(ledger, month);
    const reserve = async (provider, id) => {
      const policy = Object.hasOwn(monthlyProviders, provider) && monthlyProviders[provider];
      if (!policy || !policy.fixtures.some(fixture => fixture.id === id)) throw new Error("Unknown pilot case");
      if (ledger.disabled || !monthAcceptsRequests(month)) return "closed";
      if (ledger.entries.some(entry => entry.provider === provider && entry.id === id)) return "already-reserved";
      if (spent + policy.reserveCents > pilotMaximumCents) return "month-cap";
      // No client retries and no release of uncertain attempts, even if the request fails.
      ledger.entries.push({ provider, id, reserved: policy.reserveCents });
      spent += policy.reserveCents;
      await writeLedger(root, path, ledger);
      return monthAcceptsRequests(month) ? "reserved" : "closed";
    };
    const stopAll = async () => {
      ledger.disabled = true;
      await writeLedger(root, path, ledger);
    };
    return await action({ reserve, stopAll, reservedCents: () => spent });
  } finally {
    await rmdir(lock);
  }
}
