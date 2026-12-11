import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as checker from "../src/lib/checker.js";
import { fraudBenchmark } from "../tests/fixtures/fraudBenchmark.js";

const baselineCommit = "6a9a66d11d21ee7499d51d87fcd3ebf3c28507dd";
const legacyRoot = fileURLToPath(new URL("../", import.meta.url));
const officialResources = new URL("../src/data/officialResources.js", import.meta.url).href;
const baselineSource = execFileSync("git", ["show", `${baselineCommit}:src/lib/checker.js`], {
  cwd: legacyRoot,
  encoding: "utf8",
}).replace("../data/officialResources.js", officialResources);
const baseline = await import(`data:text/javascript;base64,${Buffer.from(baselineSource).toString("base64")}`);

const conceptAliases = {
  "retiree-coverage": "existing-coverage",
  "dual-coverage": "assistance",
  "unsolicited-equipment": "equipment",
  "unsolicited-genetic-testing": "genetic-testing",
  "unexpected-charges": "billing-fraud",
  "misleading-life-insurance": "life-insurance",
};
const expectedAliases = { medigap: "coverage-replacement" };
const independentWarningIds = new Set([
  "government-money",
  "eligibility",
  "urgency",
  "website-http",
  "website-structure",
  "website-private-host",
]);

function findingsFor(engine, { kind, input }) {
  if (kind === "website") return engine.reviewWebsite(input).findings;
  if (kind === "sender") return engine.reviewSender(input);
  return engine.reviewMessage(input);
}

function confusionRow() {
  return { tp: 0, fp: 0, fn: 0, tn: 0 };
}

function tally(row, actual, expected) {
  if (actual) row[expected ? "tp" : "fp"]++;
  else row[expected ? "fn" : "tn"]++;
}

function metrics(row) {
  const { tp, fp, fn, tn } = row;
  const fraction = (a, b) => b ? Number((a / b).toFixed(4)) : null;
  return {
    ...row,
    precision: fraction(tp, tp + fp),
    recall: fraction(tp, tp + fn),
    specificity: fraction(tn, tn + fp),
    falsePositiveRate: fraction(fp, fp + tn),
    falseNegativeRate: fraction(fn, fn + tp),
    f1: fraction(2 * tp, 2 * tp + fp + fn),
  };
}

function evaluate(engine) {
  const judgments = fraudBenchmark.map(({ id, cohort, kind, concern, expected, input }) => {
    const findings = findingsFor(engine, { kind, input });
    const predictions = [...new Set(findings.map((finding) => conceptAliases[finding.id] ?? finding.id))];
    const expectedConcepts = [...new Set(expected.map((value) => expectedAliases[value] ?? value))];
    const elevated = findings.some(({ id, category, priority }) =>
      priority || independentWarningIds.has(id) || category === "warning" || category === "coverage" ||
      (id === "care-access" || id === "misleading-life-insurance")
    );
    return { id, cohort, kind, concern, elevated, expected: expectedConcepts, predictions };
  });
  const action = confusionRow();
  const concepts = confusionRow();
  const cohorts = new Map();
  const conceptsByLabel = new Map();
  const allLabels = [...new Set(judgments.flatMap(({ predictions, expected }) => [...predictions, ...expected]))].sort();
  for (const label of allLabels) conceptsByLabel.set(label, confusionRow());
  for (const { cohort, concern, elevated, expected, predictions } of judgments) {
    if (!cohorts.has(cohort)) cohorts.set(cohort, confusionRow());
    tally(cohorts.get(cohort), elevated, concern);
    tally(action, elevated, concern);
    for (const label of allLabels) {
      tally(concepts, predictions.includes(label), expected.includes(label));
      tally(conceptsByLabel.get(label), predictions.includes(label), expected.includes(label));
    }
  }
  return {
    action: metrics(action),
    concepts: metrics(concepts),
    cohorts: Object.fromEntries([...cohorts].map(([name, row]) => [name, metrics(row)])),
    conceptsByLabel: Object.fromEntries([...conceptsByLabel].map(([name, row]) => [name, metrics(row)])),
    falsePositiveCases: judgments.filter(({ concern, elevated }) => !concern && elevated).map(({ id, predictions }) => ({ id, predictions })),
    falseNegativeCases: judgments.filter(({ concern, elevated }) => concern && !elevated).map(({ id, expected, predictions }) => ({ id, expected, predictions })),
    conceptMisses: judgments.flatMap(({ id, expected, predictions }) => {
      const missing = expected.filter((label) => !predictions.includes(label));
      return missing.length ? [{ id, missing }] : [];
    }),
  };
}

const report = {
  baselineCommit,
  sampleSize: fraudBenchmark.length,
  caseTypes: Object.fromEntries(["message", "website", "sender"].map((kind) =>
    [kind, fraudBenchmark.filter((item) => item.kind === kind).length])),
  baseline: evaluate(baseline),
  phase2: evaluate(checker),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Synthetic Medicare checker benchmark (${report.sampleSize} cases)`);
  console.table({
    "Phase 1, elevated warning": report.baseline.action,
    "Phase 2, elevated warning": report.phase2.action,
    "Phase 1, concept matching": report.baseline.concepts,
    "Phase 2, concept matching": report.phase2.concepts,
    "Phase 1, unfamiliar variations": report.baseline.cohorts.variation,
    "Phase 2, unfamiliar variations": report.phase2.cohorts.variation,
    "Phase 1, synthetic holdout": report.baseline.cohorts.holdout,
    "Phase 2, synthetic holdout": report.phase2.cohorts.holdout,
  });
  console.log("Phase 2 false-positive case IDs:", report.phase2.falsePositiveCases.map(({ id }) => id).join(", "));
  console.log("Phase 2 false-negative case IDs:", report.phase2.falseNegativeCases.map(({ id }) => id).join(", "));
  console.log("Use --json to inspect case IDs, missed concepts, and per-cohort results.");
}
