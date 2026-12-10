import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatMedicareAmount,
  getMedicareCoverage,
  medicareCostGroups,
  medicareCosts,
} from "../src/data/medicareCosts.js";

test("December 31 keeps 2026 current and labels 2027 upcoming", () => {
  const { current, upcoming } = getMedicareCoverage(new Date(2026, 11, 31, 23, 59));
  assert.equal(current.year, 2026);
  assert.equal(formatMedicareAmount(current.amounts.partBPremium), "$202.90");
  assert.equal(upcoming.year, 2027);
  assert.equal(upcoming.effectiveDate, "2027-01-01");
});

test("January 1 switches to the verified 2027 record", () => {
  const { current, upcoming } = getMedicareCoverage(new Date(2027, 0, 1));
  assert.equal(current.year, 2027);
  assert.equal(formatMedicareAmount(current.amounts.partBPremium), "$209.40");
  assert.equal(upcoming, null);
});

test("unsupported coverage leaves current values unavailable", () => {
  assert.deepEqual(getMedicareCoverage(new Date(2028, 0, 1)), { current: null, upcoming: null });
  assert.equal(formatMedicareAmount(undefined), "Pending verification");
  assert.equal(formatMedicareAmount(null), "Pending verification");
});

test("each cost group reads sourced annual values for each comparison row", () => {
  const costKeys = medicareCostGroups.flatMap(({ costs }) => costs.map(({ key }) => key)).sort();
  for (const { year, effectiveDate, endDate, amounts, sources, verifiedOn } of medicareCosts) {
    assert.equal(effectiveDate, `${year}-01-01`);
    assert.equal(endDate, `${year}-12-31`);
    assert.deepEqual(Object.keys(amounts).sort(), costKeys);
    assert.ok(Object.values(amounts).every((amount) => amount === null || (Number.isFinite(amount) && amount >= 0)));
    assert.ok(sources.length >= 3);
    assert.ok(sources.every(({ href, publishedOn }) => href.startsWith("https://www.cms.gov/") && publishedOn <= verifiedOn));
  }
});
