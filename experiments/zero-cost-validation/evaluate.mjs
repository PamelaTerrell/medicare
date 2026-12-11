import { execFileSync } from "node:child_process";
import { mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";


const root = fileURLToPath(new URL("../../", import.meta.url));
const suites = {
  "zero-cost": { fixture: "./holdout.mjs", refs: { production: "6a9a66d", checkpoint: "d4b8652", candidate: "5d55169" } },
  transformation: { fixture: "../transformation-validation/holdout.mjs",
    refs: { production: "6a9a66d", checkpoint: "31317d2", candidate: "eb3f170" } },
};
const selected = process.argv[2] ?? "zero-cost";
if (!Object.hasOwn(suites, selected)) throw new Error("Choose zero-cost or transformation");
const { fixture, refs } = suites[selected];
const { cases } = await import(fixture);
const checkerFreeze = refs.candidate;
const labels = [
  "personal-information", "card-replacement", "enrollment", "unexpected-charges",
  "government", "suspicious-sign-in", "benefits-claim", "website-structure",
];
const benefits = new Set(["government-money", "eligibility", "premium", "allowance", "giveback", "misleading-life-insurance"]);

function evaluateLabels(checker, { kind, input }) {
  const findings = kind === "website" ? checker.reviewWebsite(input).findings : checker.reviewMessage(input);
  return [...new Set(findings.flatMap(({ id, priority }) => {
    if (benefits.has(id)) return ["benefits-claim"];
    if (id === "website-http" || (id === "website-lookalike" && priority)) return ["website-structure"];
    return labels.includes(id) ? [id] : [];
  }))];
}

function interval(n, denominator) {
  if (!denominator) return null;
  const proportion = n / denominator;
  const z = 1.96;
  const scale = 1 + z ** 2 / denominator;
  const midpoint = (proportion + z ** 2 / (2 * denominator)) / scale;
  const error = z / scale * Math.sqrt(proportion * (1 - proportion) / denominator + z ** 2 / (4 * denominator ** 2));
  return { rate: proportion, wilson95: [Math.max(0, midpoint - error), Math.min(1, midpoint + error)] };
}

function score(rows, predicate) {
  const totals = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const { expected, actual } of rows) {
    const positive = predicate(expected);
    const detected = predicate(actual);
    totals[positive ? (detected ? "tp" : "fn") : (detected ? "fp" : "tn")]++;
  }
  const { tp, fp, fn, tn } = totals;
  return { ...totals, precision: interval(tp, tp + fp), recall: interval(tp, tp + fn),
    falsePositiveRate: interval(fp, fp + tn), falseNegativeRate: interval(fn, fn + tp) };
}

function evaluate(checker) {
  const rows = cases.map(({ id, kind, input, group, language, expected }) =>
    ({ id, group, language, expected, actual: evaluateLabels(checker, { kind, input }) }));
  const hasWarning = (findings) => findings.length > 0;
  const breakdown = (key) => Object.fromEntries([...new Set(rows.map((row) => row[key]))]
    .map(value => [value, score(rows.filter(row => row[key] === value), hasWarning)]));
  return {
    total: score(rows, hasWarning), language: breakdown("language"), groups: breakdown("group"),
    categories: Object.fromEntries(labels.map(label => [label, score(rows, findings => findings.includes(label))])),
    differences: rows.filter(({ expected, actual }) => expected.length !== actual.length || expected.some(id => !actual.includes(id))),
  };
}

const reports = {};
for (const [name, ref] of Object.entries(refs)) {
  const dir = await mkdtemp(join(tmpdir(), "mbys-zero-baseline-"));
  try {
    const archive = execFileSync("git", ["archive", ref, "package.json", "src/lib", "src/data"], { cwd: root });
    execFileSync("tar", ["-x", "-C", dir], { input: archive });
    await symlink(join(root, "node_modules"), join(dir, "node_modules"), "dir");
    const baseline = await import(pathToFileURL(join(dir, "src/lib/checker.js")));
    reports[name] = evaluate(baseline);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
console.log(JSON.stringify({ sampleSize: cases.length, checkerFreeze, ...reports }, null, 2));
