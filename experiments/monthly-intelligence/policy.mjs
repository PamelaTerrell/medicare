import { homedir } from "node:os";
import { join } from "node:path";
import { assessmentCases } from "../live-intelligence/independent.mjs";
import { providers, webRiskCases } from "../live-intelligence/providers.mjs";

export const monthlyMaximumCents = 0;
// Historical simulation limit only. Never authorizes a payment.
export const pilotMaximumCents = 800;
export const monthApproval = "approved-dedicated-key-no-auto-reload";
export const privatePilotRoot = join(homedir(), ".medicare-monthly-intelligence-v1");

// Full documented model input limits cover hidden framing. Gemini also reserves the full
// documented output limit including possible thinking. Prices use the highest applicable
// context tier for this endpoint. Hosted workflows, paid tools, caching and retries are off.
const reserve = { webrisk: 1, openai: 31, claude: 51, gemini: 49 };
const calibrationIds = ["en-01", "en-05", "en-23", "es-02", "es-17", "pt-07"];
export const calibrationCases = Object.freeze(calibrationIds.map(id => {
  const fixture = assessmentCases.find(sample => sample.id === id);
  if (!fixture) throw new Error("Frozen calibration fixture is missing");
  return fixture;
}));

export const monthlyProviders = Object.freeze(Object.fromEntries(Object.entries(providers).map(([name, provider]) => [
  name, Object.freeze({
    env: provider.env,
    model: provider.model ?? null,
    reserveCents: reserve[name],
    fixtures: name === "webrisk" ? webRiskCases : calibrationCases,
  }),
])));

export function utcMonth(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function getAuthorizedProviders(names, env, month) {
  return names.filter(name => env.MEDICARE_PILOT_UTC_MONTH === month
    && env["MEDICARE_PILOT_APPROVAL_" + name.toUpperCase()] === monthApproval
    && env[monthlyProviders[name].env]?.trim());
}
