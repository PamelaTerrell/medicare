export const medicareCosts = [
  {
    year: 2026,
    effectiveDate: "2026-01-01",
    endDate: "2026-12-31",
    verifiedOn: "2026-12-10",
    amounts: {
      partAPremiumFree: 0,
      partAPremiumReduced: 311,
      partAPremiumFull: 565,
      hospitalDeductible: 1736,
      hospitalDays1To60: 0,
      hospitalDays61To90: 434,
      hospitalLifetimeReserve: 868,
      skilledNursingDays21To100: 217,
      partBPremium: 202.90,
      partBDeductible: 283,
      partDDeductible: 615,
      partDOutOfPocket: 2100,
      advantageInNetwork: 9250,
      advantageCombined: 13900,
    },
    sources: [
      {
        label: "2026 Parts A and B premiums and cost sharing",
        href: "https://www.cms.gov/newsroom/fact-sheets/2026-medicare-parts-b-premiums-deductibles",
        publishedOn: "2025-11-14",
      },
      {
        label: "2026 Part D rate announcement, Table V-6",
        href: "https://www.cms.gov/files/document/2026-announcement.pdf#page=95",
        publishedOn: "2025-04-07",
      },
      {
        label: "2026 Medicare Advantage medical limits workbook (ZIP)",
        href: "https://www.cms.gov/files/zip/cy-2026-moop-and-cost-sharing-limit-calculations.zip",
        publishedOn: "2025-04-16",
      },
    ],
  },
  {
    year: 2027,
    effectiveDate: "2027-01-01",
    endDate: "2027-12-31",
    verifiedOn: "2026-12-10",
    amounts: {
      partAPremiumFree: 0,
      partAPremiumReduced: 328,
      partAPremiumFull: 597,
      hospitalDeductible: 1776,
      hospitalDays1To60: 0,
      hospitalDays61To90: 444,
      hospitalLifetimeReserve: 888,
      skilledNursingDays21To100: 222,
      partBPremium: 209.40,
      partBDeductible: 292,
      partDDeductible: 700,
      partDOutOfPocket: 2400,
      advantageInNetwork: 9850,
      advantageCombined: 14800,
    },
    sources: [
      {
        label: "2027 Parts A and B premiums and cost sharing",
        href: "https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles",
        publishedOn: "2026-11-17",
      },
      {
        label: "2027 Part D rate announcement, Table V-6",
        href: "https://www.cms.gov/files/document/2027-announcement.pdf#page=99",
        publishedOn: "2026-04-06",
      },
      {
        label: "2027 Medicare Advantage medical limits workbook (ZIP)",
        href: "https://www.cms.gov/files/zip/cy-2027-moop-cost-sharing-limit-calculations.zip",
        publishedOn: "2026-04-22",
      },
    ],
  },
];

export const medicareCostGroups = [
  {
    id: "part-a",
    title: "Part A hospital insurance",
    introduction: "The inpatient hospital deductible applies to each benefit period. A period starts with an inpatient hospital or skilled nursing facility admission and ends after 60 days in a row without inpatient hospital care or skilled care in a facility.",
    costs: [
      { key: "partAPremiumFree", label: "Premium-free Part A", unit: "per month", explanation: "Most beneficiaries qualify based on their own or a spouse’s work history." },
      { key: "partAPremiumReduced", label: "Reduced Part A premium", unit: "per month", explanation: "Usually applies when buying Part A with 30–39 quarters of Medicare-covered work." },
      { key: "partAPremiumFull", label: "Full Part A premium", unit: "per month", explanation: "Usually applies when buying Part A with fewer than 30 quarters of Medicare-covered work." },
      { key: "hospitalDeductible", label: "Inpatient hospital deductible", unit: "per benefit period", explanation: "A beneficiary can pay this more than once in a calendar year." },
      { key: "hospitalDays1To60", label: "Hospital days 1–60", unit: "per day", explanation: "After the deductible, for covered inpatient care in the benefit period." },
      { key: "hospitalDays61To90", label: "Hospital days 61–90", unit: "per day", explanation: "For covered inpatient care in the same benefit period." },
      { key: "hospitalLifetimeReserve", label: "Hospital lifetime reserve days", unit: "per day", explanation: "Up to 60 additional days total across a lifetime, available after day 90 in a benefit period." },
      { key: "skilledNursingDays21To100", label: "Covered skilled nursing facility days 21–100", unit: "per day", explanation: "Medicare must cover the stay for these amounts to apply. Long-term custodial care has separate coverage rules." },
    ],
  },
  {
    id: "part-b",
    title: "Part B medical insurance",
    introduction: "People generally continue to pay their Part B premium with either Original Medicare or Medicare Advantage. Some plans help pay all or part of it, and some people qualify for assistance.",
    costs: [
      { key: "partBPremium", label: "Standard Part B premium", unit: "per month", explanation: "Higher income or a late-enrollment penalty can increase this amount." },
      { key: "partBDeductible", label: "Part B deductible", unit: "per year", explanation: "After the deductible, Original Medicare generally charges 20% of the Medicare-approved amount for many covered Part B services." },
    ],
  },
  {
    id: "part-d",
    title: "Part D prescription drug coverage",
    introduction: "These figures apply to covered Part D drugs. Check your plan’s drug list, pharmacy network, premium, and assistance eligibility when estimating your own costs.",
    costs: [
      { key: "partDDeductible", label: "Maximum Part D deductible", unit: "per year", explanation: "Plans may set a lower deductible or waive it. Some drugs have separate protections." },
      { key: "partDOutOfPocket", label: "Part D out-of-pocket threshold", unit: "per year", explanation: "After you reach this threshold, you pay $0 for covered Part D drugs for the rest of that calendar year. Premiums are separate." },
    ],
  },
  {
    id: "advantage-limits",
    title: "Medicare Advantage medical limits",
    introduction: "These are the highest permitted yearly limits for covered Part A and Part B services where each limit applies. A plan may set lower limits. Premiums are separate. Check the plan’s own coverage and out-of-network rules.",
    costs: [
      { key: "advantageInNetwork", label: "In-network medical limit", unit: "per year", explanation: "Applies to covered in-network medical services under the plan." },
      { key: "advantageCombined", label: "Combined medical limit", unit: "per year, where applicable", explanation: "Applies to covered in-network and out-of-network medical services combined. Many plans limit non-emergency out-of-network care." },
    ],
  },
];

export function getMedicareCoverage(date = new Date()) {
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return {
    current: medicareCosts.find(({ effectiveDate, endDate }) =>
      effectiveDate <= localDate && localDate <= endDate
    ) ?? null,
    upcoming: medicareCosts.find(({ effectiveDate }) => localDate < effectiveDate) ?? null,
  };
}

const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const dollarsAndCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatMedicareAmount(value) {
  if (!Number.isFinite(value)) return "Pending verification";
  return (Number.isInteger(value) ? wholeDollars : dollarsAndCents).format(value);
}
