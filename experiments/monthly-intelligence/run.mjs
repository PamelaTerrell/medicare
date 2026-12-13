import { deterministic, panelRedaction, score, validate } from "../live-intelligence/protocol.mjs";
import { modelRequest, parseLookup, parseModel, webRiskRequest } from "../live-intelligence/providers.mjs";
import { withMonthlyJournal } from "./journal.mjs";
import { getAuthorizedProviders, monthlyMaximumCents, monthlyProviders, pilotMaximumCents, privatePilotRoot, utcMonth } from "./policy.mjs";
import { sendOnce } from "./transport.mjs";

const [command = "preflight", ...args] = process.argv.slice(2);
const selected = args.length ? args : Object.keys(monthlyProviders);
if (!["preflight", "live"].includes(command) || new Set(selected).size !== selected.length
  || selected.some(name => !Object.hasOwn(monthlyProviders, name))) {
  throw new Error("Use preflight or live with distinct supported providers");
}
if (command === "live" && monthlyMaximumCents === 0) {
  throw new Error("Live research disabled. New owner approval and code review required.");
}
const month = utcMonth();
const authorized = getAuthorizedProviders(selected, process.env, month);
const missing = selected.filter(name => !authorized.includes(name));
const plannedCents = selected.reduce((sum, name) => {
  const { reserveCents, fixtures } = monthlyProviders[name];
  return sum + reserveCents * fixtures.length;
}, 0);
if ((command === "live" && plannedCents > monthlyMaximumCents) || plannedCents > pilotMaximumCents) throw new Error("Pilot policy exceeds its shared monthly ceiling");

if (command === "preflight" || missing.length) {
  console.log(JSON.stringify({
    month, selected, missing, externalAttempts: 0, monthlyMaximumCents, pilotMaximumCents, plannedCents,
  }));
  if (command === "live") process.exitCode = 2;
} else {
  await withMonthlyJournal(privatePilotRoot, month, async journal => {
    for (const name of selected) {
      const { env, model, reserveCents, fixtures } = monthlyProviders[name];
      const key = process.env[env].trim();
      const rows = [];
      const attempts = [];
      let stop = null;
      for (const fixture of fixtures) {
        const text = name === "webrisk" ? null : panelRedaction(fixture.text);
        const request = text === null ? webRiskRequest(fixture, key) : modelRequest(name, text, key);
        const reservation = await journal.reserve(name, fixture.id);
        if (reservation !== "reserved") {
          if (reservation === "already-reserved") continue;
          stop = reservation;
          break;
        }
        const result = await sendOnce(request);
        const detail = { id: fixture.id, state: result.state, ms: result.ms, status: result.status };
        if (result.state === "reply" && name === "webrisk") {
          Object.assign(detail, parseLookup(result.body));
        } else if (result.state === "reply") {
          const parsed = parseModel(name, result.body ?? {});
          const checked = validate(parsed.raw, text);
          const verifiedModel = parsed.model === model || (name === "gemini" && parsed.model?.startsWith(model + "-"));
          Object.assign(detail, { model: parsed.model, complete: parsed.complete, usage: parsed.usage, ...checked });
          if (!verifiedModel || !parsed.usage) {
            stop = "unverified-model-or-meter";
          } else if (parsed.usage.estimatedUSD * 100 > reserveCents) {
            await journal.stopAll();
            stop = "unexpected-meter";
          } else {
            rows.push({ ...fixture, labels: checked.labels });
          }
        }
        attempts.push(detail);
        if (result.state !== "reply" || detail.state === "unavailable" || stop) {
          stop ??= "provider-unavailable";
          break;
        }
      }

      const combined = (extended) => score(rows.map(row => ({
        ...row, labels: [...new Set([...deterministic(row.text, extended), ...row.labels])],
      })));
      const completePanel = name === "webrisk"
        ? attempts.length === fixtures.length && attempts.every(({ state }) => state === "match" || state === "no-match")
        : rows.length === fixtures.length;
      const times = attempts.map(({ ms }) => ms).sort((a, b) => a - b);
      const report = {
        month, provider: name, attempted: attempts.length, completePanel, stop,
        reservedMonthCents: journal.reservedCents(),
        medianMs: times.length ? (times[Math.floor((times.length - 1) / 2)] + times[Math.floor(times.length / 2)]) / 2 : null,
        p95Ms: times.length ? times[Math.ceil(times.length * 0.95) - 1] : null,
        estimatedInferenceUSD: model ? attempts.reduce((sum, row) => sum + (row.usage?.estimatedUSD ?? 0), 0) : null,
        attempts,
      };
      if (completePanel && model) {
        report.modelOnly = score(rows);
        report.withQuick = combined(false);
        report.withExtended = combined(true);
      }
      console.log(JSON.stringify(report));
      if (stop === "unexpected-meter") break;
    }
  });
}
