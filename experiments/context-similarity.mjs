import { reviewMessage as reviewRules } from "../src/lib/checker.js";

const examples = [
  ["card-replacement", "Your Medicare card expires soon. Claim a new Medicare card."],
  ["card-replacement", "Your Medicare card has been recalled. Ask for a replacement Medicare card."],
  ["personal-information", "Please send your Medicare number in a reply to this message."],
  ["personal-information", "We need the bank account number from the bottom of your check."],
  ["suspicious-sign-in", "Click this link to verify your Medicare account."],
  ["suspicious-sign-in", "Scan the QR code to reactivate your suspended Medicare account."],
  ["payment-pressure", "Pay the Medicare activation fee using gift cards."],
  ["enrollment", "Your coverage changed without your permission. We automatically enrolled you."],
  ["unsolicited-equipment", "We offer a free knee brace without a prescription."],
  ["unsolicited-genetic-testing", "We will mail you a free genetic testing kit."],
  ["", "Always call Medicare yourself. Never share your Medicare number with callers."],
  ["", "Medicare.gov lets you print a replacement Medicare card after you sign in."],
  ["", "Review your plan documents and check whether your doctors participate."],
  ["", "Contact your benefits administrator to compare your current health insurance."],
];

const separators = /[.!?;\n]+|\b(?:but|however)\b/i;
const protective = /\b(?:never|do not|don't|will not|won't|avoid|example|practice|workshop|scam alert|scam warning)\b/i;

function features(text) {
  const clean = text.normalize("NFKD").toLowerCase().replace(/\p{Mark}|\p{Cf}/gu, "")
    .replace(/\bhttps?:\/\/\S+/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const grams = new Set();
  for (let i = 0; i + 3 <= clean.length; i++) grams.add(clean.slice(i, i + 3));
  return grams;
}

const index = examples.map(([id, text]) => ({
  finding: id ? reviewRules(text).find((finding) => finding.id === id) : null,
  features: features(text),
}));

function similarity(first, second) {
  const overlap = [...first].filter((part) => second.has(part)).length;
  return overlap / (first.size + second.size - overlap);
}

export function reviewMessage(value) {
  const findings = new Map(reviewRules(value).map((finding) => [finding.id, finding]));
  for (const clause of value.slice(0, 6000).split(separators)) {
    if (protective.test(clause)) continue;
    const grams = features(clause);
    if (grams.size < 14) continue;
    const candidates = index.map((item) => ({ ...item, score: similarity(grams, item.features) }))
      .sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const alternative = candidates.find(({ finding }) => finding?.id !== best.finding?.id);
    if (best.finding && best.score >= 0.36 && best.score - alternative.score >= 0.10 &&
      !findings.has(best.finding.id)) {
      findings.set(best.finding.id, best.finding);
    }
  }
  return [...findings.values()];
}
