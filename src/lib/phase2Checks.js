import { officialResources } from "../data/officialResources.js";

const source = (label, href) => ({ label, href });
const coverageGuide = source("Medicare coverage options", "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/your-coverage-options");
const retireeGuide = source("Medicare and retiree coverage", "https://www.medicare.gov/basics/get-started-with-medicare/medicare-basics/working-past-65/retiree-insurance");
const assistanceGuide = source("Medicare help with costs", "https://www.medicare.gov/basics/costs/help");
const drugGuide = source("How Medicare drug coverage works with other coverage", "https://www.medicare.gov/health-drug-plans/part-d/basics/choose-coverage");
const billingGuide = source("Medicare’s fraud and billing guidance", officialResources.medicareFraud);
const ftcGuide = source("FTC guidance on phishing", "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams");
const militaryGuide = source("Medicare’s guide to coordination with other insurance", "https://www.medicare.gov/publications/02179-how-medicare-works-with-other-insurance.pdf");
const medigapGuide = source("Medicare’s Medigap guide", "https://www.medicare.gov/publications/02110-choosing-a-medigap-policy.pdf");
const change = /\b(?:switch(?:ing|ed)?|drop(?:ping)?|cancel(?:ling|ing|ed)?|replac(?:e|ing)|los(?:e|ing)|keep|keep(?:ing)?|chang(?:e|ing)|enroll(?:ing|ment)?|join|sign up|mov(?:e|ing)|won't affect|will not affect|will affect|will stay)\b/;
const comparisonAdvice = /\b(?:confirm|check|ask|compare|call|consult|contact|review|verify)\b.{0,135}\bbefore (?:you |deciding |making |enrolling |switching |changing )/;
const unsolicited = /\b(?:free|no cost|unsolicited|unexpected|did(?:n't| not) (?:order|request)|never (?:ordered|requested)|ship(?:ping|ped)?|deliver(?:ed|y)?|door to door|without (?:an? )?(?:order|prescription)|(?:send|sent|ask(?:ed|ing)? for|need) (?:my|your) medicare)\b/;
const protectiveAdvice = /\b(?:do not|don't|never|avoid)\s+(?:pay|send|give|share|enter|click|scan|accept|order|provide|ask)\b|\bprotect (?:yourself|others) from\b/;
const instructionalContext = /\b(?:training|workshop|webinar|lesson|educational example|article about|news report|case study|sample warning|scam awareness)\b/;

export const coverageTopics = [
  {
    id: "coverage-replacement", label: "Original Medicare, Medicare Advantage, or Medigap",
    title: "Switching could affect your Medicare or Medigap coverage",
    mentions: /\b(?:original medicare|medicare advantage|medigap|medicare supplement(?: insurance)?|(?:part|plan) c)\b/,
    guidance: "Check what coverage the new plan would replace and when it would start. Ask about Medigap protections before dropping a policy. Whether you can buy it back can depend on federal rights, state rules, and timing.",
    question: "If I leave this coverage, what would I need to do to get it back?",
    source: medigapGuide,
  },
  {
    id: "retiree-coverage", label: "Employer, union, or retiree coverage",
    title: "Employer or retiree coverage may change",
    mentions: /\b(?:employer|retiree|union|workplace|job based) (?:sponsored )?(?:health |group |drug )?(?:plan|benefits?|insurance|coverage)\b/,
    guidance: "Ask your benefits administrator before enrolling or dropping coverage. A change can affect employer or retiree benefits and coverage for family members. Ask for the answer in writing.",
    question: "Would this change affect my employer or retiree coverage, my dependents, or my ability to rejoin?",
    source: retireeGuide,
  },
  {
    id: "drug-coverage", label: "Part D or other prescription coverage",
    title: "Prescription coverage and costs may change",
    mentions: /\b(?:part d|(?:drug|prescription) (?:plan|coverage)|creditable coverage|formulary)\b/,
    guidance: "Check each medication, pharmacy, cost, and prior authorization requirement. Ask whether a switch could end current drug coverage or leave a gap.",
    question: "What happens to my prescriptions, pharmacy, and existing drug coverage?",
    source: drugGuide,
  },
  {
    id: "dual-coverage", label: "Medicaid, Extra Help, or a Medicare Savings Program",
    title: "Verify how the change affects help with costs",
    mentions: /\b(?:medicaid|dual eligib(?:le|ility)|extra help|medicare savings programs?|d snp)\b/,
    guidance: "Ask your state Medicaid office, Medicare, or SHIP how the proposed plan works with your current assistance. Programs have different rules, and an advertised benefit does not establish eligibility.",
    question: "How would this plan work with my current assistance and Medicaid coverage?",
    source: assistanceGuide,
  },
  {
    id: "military-coverage", label: "TRICARE or VA health benefits",
    title: "Check how Medicare works with military or veterans’ coverage",
    mentions: /\b(?:tricare(?: for life)?|va (?:health |health care |drug )?(?:benefits?|coverage)|veterans? (?:health |drug )?(?:benefits?|coverage))\b/,
    guidance: "Ask TRICARE or VA how the new coverage would work where you get care and fill prescriptions. Confirm Part A and Part B requirements and the effect on your current benefits.",
    question: "Where can I get care and fill prescriptions under both programs after the change?",
    source: militaryGuide,
  },
];

function coverageFinding({ id, title, guidance, source, question }) {
  return { id, title, guidance, source, question, category: "coverage" };
}

export function reviewCoverage(selected) {
  return coverageTopics.filter(({ id }) => selected.includes(id)).map(coverageFinding);
}

const warningRules = [
  {
    id: "unsolicited-equipment", title: "Unexpected medical equipment offer or delivery",
    matches: (text) => /\b(?:(?:back|knee|ankle|wrist|orthopedic) braces?|(?:free|your) braces?|durable medical equipment|wheelchairs?|catheters?|diabetes supplies|glucose monitors?)\b/.test(text) &&
      unsolicited.test(text) && !/\b(?:ordered|prescribed) by (?:your|my|the) (?:clinician|doctor|provider)\b/.test(text),
    guidance: "Check with the clinician who usually orders your equipment. If something arrived that you did not order, check your Medicare Summary Notice or plan statement and contact Medicare or Senior Medicare Patrol.",
    source: source("HHS-OIG guidance on medical equipment fraud", "https://oig.hhs.gov/reports/featured/dme-feature/"),
  },
  {
    id: "unsolicited-genetic-testing", title: "Unexpected genetic testing offer",
    matches: (text) => /\b(?:genetic(?:s)? (?:tests?|testing|screenings?)|dna (?:tests?|testing|kits?)|(?:cheek|mouth) swab|cancer genetic screening)\b/.test(text) && unsolicited.test(text),
    guidance: "Talk to your usual clinician before accepting a test or giving anyone your Medicare number. Check your Medicare or plan statement for a test you did not receive or request.",
    source: source("HHS-OIG genetic testing fraud alert", "https://www.oig.hhs.gov/fraud/consumer-alerts/fraud-alert-genetic-testing-scam/"),
  },
  {
    id: "payment-pressure", title: "Pressure to pay using a difficult-to-reverse method",
    matches: (text) => /\b(?:gift cards?|wire transfer|wire (?:money|funds)|cryptocurrency|bitcoin|crypto|payment apps?|zelle|venmo)\b/.test(text) &&
      /\b(?:pay|payment|fee|send|purchase|buy|deposit|transfer|wire (?:money|funds))\b/.test(text),
    guidance: "Pause the payment and verify the request through the organization’s independently published contact information. If you already paid, contact the payment provider promptly.",
    source: source("FTC guidance after a scam", officialResources.ftcRecovery),
  },
  {
    id: "suspicious-sign-in", title: "Unexpected link asking you to confirm an account",
    matches: (text) => /\b(?:link|attachment|qr code|scan (?:the|this) code|click (?:here|below))\b/.test(text) &&
      /\b(?:verify|confirm|unlock|log in|sign in|reset|suspended|reactivate)\b/.test(text) &&
      /\b(?:medicare|account|coverage|identity|password|enrollment|benefits?)\b/.test(text),
    guidance: "Leave the link or attachment unopened. Open the organization’s site yourself from a trusted bookmark or independently verified address.",
    source: ftcGuide,
  },
  {
    id: "unexpected-charges", title: "Possible billing for something you did not receive",
    matches: (text) => /\b(?:claims?|billed|billing|charged|medicare (?:summary )?statement|medicare summary notice|explanation of benefits)\b/.test(text) &&
      /\b(?:did not|didn't|never) (?:get|have|order|receive|request|visit|see)|\b(?:unrecognized|unfamiliar|unknown) (?:charge|claim|provider|service)\b/.test(text),
    guidance: "Compare the date, provider, and service with your own records. Ask the provider or plan about an unfamiliar item using an independently verified number. If it remains unexplained, report it to Medicare or Senior Medicare Patrol.",
    source: billingGuide,
  },
];

const marketingRules = [
  {
    id: "misleading-life-insurance", title: "Life insurance described as a Medicare or government benefit",
    matches: (text) => /\b(?:life insurance|final expense|burial insurance|funeral (?:insurance|benefit))\b/.test(text) &&
      /\b(?:state approved|medicare|government|federal|official program)\b/.test(text) &&
      !/\b(?:does not include|not (?:an? )?(?:medicare|government)|separate from|unrelated to|not affiliated with)\b/.test(text),
    guidance: "Ask for the insurer, policy type, premium schedule, and any waiting period in writing. Use your state insurance department to check licensing and ask about the advertising claim.",
    source: source("Find your state insurance department", officialResources.stateInsurance),
  },
];

export const additionalMessageRules = [
  ...warningRules.map((rule) => ({
    ...rule,
    category: "warning",
    priority: true,
    matches: (text) => !protectiveAdvice.test(text) && !instructionalContext.test(text) && rule.matches(text),
  })),
  ...marketingRules.map((rule) => ({ ...rule, category: "claim" })),
  ...coverageTopics.map((topic) => ({
    ...coverageFinding(topic),
    matches: (text) => topic.mentions.test(text) && change.test(text) && !comparisonAdvice.test(text),
  })),
];

export const findingLabels = {
  warning: "Warning sign",
  claim: "Claim to verify",
  coverage: "Coverage to protect",
  information: "Verification context",
  limited: "Check could not be completed",
};

export function classifyFinding(finding) {
  if (finding.category) return finding;
  const category = finding.priority ? "warning"
    : ["website-format", "website-private-host"].includes(finding.id) ? "limited"
      : finding.id.startsWith("website-") || finding.id.startsWith("sender-") ? "information"
        : finding.id === "care-access" ? "coverage" : "claim";
  const evidenceSources = {
    allowance: coverageGuide,
    "government-money": coverageGuide,
    giveback: coverageGuide,
    premium: coverageGuide,
    "care-access": coverageGuide,
    eligibility: coverageGuide,
    "website-structure": ftcGuide,
    "website-lookalike": ftcGuide,
    "website-http": ftcGuide,
    "sender-disclosure": source("Medicare plan marketing rules", officialResources.medicareMarketing),
  };
  return { ...finding, category, source: finding.source ?? evidenceSources[finding.id] };
}
