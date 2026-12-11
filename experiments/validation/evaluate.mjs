import { execFileSync } from "node:child_process";
import * as candidate from "../../src/lib/checker.js";
import { reviewMessage as similarity } from "../context-similarity.mjs";
import { cases as coldCases } from "./cold-cases.mjs";
import { cases as independentCases } from "../context-holdout/cases.mjs";

const independent = process.argv.includes("--independent");
const cases = independent
  ? independentCases.map(([category, input, action, expected, kind = "message"], index) =>
    ({ id: `I${index + 1}`, kind, category, input, action, expected }))
  : coldCases;

const commit = "946ed5c6f552a1f87533f9cc364b9a3361101224";
const official = new URL("../../src/data/officialResources.js", import.meta.url).href;
const asModule = (text) => "data:text/javascript;base64," + Buffer.from(text).toString("base64");
const fromGit = (file) => execFileSync("git", ["show", `${commit}:src/lib/${file}`], {
  cwd: new URL("../../", import.meta.url),
  encoding: "utf8",
});
const baseline = await import(asModule(fromGit("checker.js").replace("../data/officialResources.js", official)
  .replace("./phase2Checks.js", asModule(fromGit("phase2Checks.js").replace("../data/officialResources.js", official)))));

const escalated = new Set(["government-money", "eligibility", "urgency", "website-http", "website-structure", "website-private-host", "care-access", "misleading-life-insurance"]);
const warning = ({ id, category, priority }) => Boolean(priority || escalated.has(id) || ["warning", "coverage"].includes(category));
const blank = () => ({ tp: 0, fp: 0, fn: 0, tn: 0 });
const tabulate = (count, actual, expected) => count[actual ? (expected ? "tp" : "fp") : (expected ? "fn" : "tn")]++;

function ratio(success, total) {
  if (!total) return null;
  const z = 1.96;
  const rate = success / total;
  const denom = 1 + z ** 2 / total;
  const center = (rate + z ** 2 / (2 * total)) / denom;
  const distance = z / denom * Math.sqrt((rate * (1 - rate) + z ** 2 / (4 * total)) / total);
  return { rate, wilson95: [Math.max(0, center - distance), Math.min(1, center + distance)] };
}

function stats(row) {
  const { tp, fp, fn, tn } = row;
  return { ...row, precision: ratio(tp, tp + fp), recall: ratio(tp, tp + fn), falsePositiveRate: ratio(fp, fp + tn), falseNegativeRate: ratio(fn, fn + tp) };
}

function evaluate(engine) {
  const rows = cases.map(({ id, input, kind, action, category, expected }) => {
    const findings = kind === "message" ? engine.reviewMessage(input) : kind === "sender" ? engine.reviewSender(input) : engine.reviewWebsite(input).findings;
    return { id, kind, category, action, detected: findings.some(warning), expected, actual: [...new Set(findings.map(({ id }) => id))] };
  });
  const total = blank();
  const categories = {};
  const findings = {};
  const labels = new Set(rows.flatMap(({ actual, expected }) => [...actual, ...expected]));
  for (const row of rows) {
    tabulate(total, row.detected, row.action);
    tabulate(categories[row.category] ??= blank(), row.detected, row.action);
    for (const label of labels) tabulate(findings[label] ??= blank(), row.actual.includes(label), row.expected.includes(label));
  }
  return {
    total: stats(total),
    categories: Object.fromEntries(Object.entries(categories).map(([key, value]) => [key, stats(value)])),
    findings: Object.fromEntries(Object.entries(findings).map(([key, value]) => [key, stats(value)])),
    falsePositives: rows.filter(({ action, detected }) => !action && detected),
    falseNegatives: rows.filter(({ action, detected }) => action && !detected),
  };
}

console.log(JSON.stringify({
  dataset: independent ? "independent synthetic holdout" : "same-author cold synthetic cases",
  size: cases.length, baseline: evaluate(baseline), ruleCandidate: evaluate(candidate),
  similarityExperiment: evaluate({ ...candidate, reviewMessage: similarity }),
}, null, 2));
