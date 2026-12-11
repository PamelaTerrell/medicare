export const siteOrigin = "https://www.medicarebeforeyouswitch.com";
export const siteName = "Medicare Before You Switch";

export const siteRoutes = {
  "/": {
    load: () => import("../pages/Home.jsx"),
    title: "Medicare Before You Switch | Independent Medicare Education",
    description: "Check a Medicare ad, get help after a suspicious call, or compare coverage and costs before making a decision. Independent education from Stabile USA.",
  },
  "/check-before-you-switch": {
    load: () => import("../pages/CheckBeforeYouSwitch.jsx"),
    title: "Check a Medicare Ad or Message",
    description: "Review Medicare advertisements, Medicare card requests, give-backs, grocery cards, and suspicious website addresses privately in your browser.",
  },
  "/fraud-and-benefits-protection": {
    load: () => import("../pages/FraudProtectionCenter.jsx"),
    title: "Medicare Fraud and Benefits Protection Center",
    description: "Check suspicious Medicare offers, protect existing benefits, and find official help for fraud, unexpected enrollment, or information you already shared.",
  },
  "/senior-give-back-allowance": {
    load: () => import("../pages/SeniorGiveBackAllowance.jsx"),
    title: "Medicare Give-Back Benefits and Part B Premium Reductions",
    description: "Learn what a Medicare give-back means, who should verify eligibility, and what to compare before enrolling for a Part B premium reduction.",
  },
  "/original-medicare-vs-medicare-advantage": {
    load: () => import("../pages/OriginalMedicareVsMedicareAdvantage.jsx"),
    title: "Original Medicare vs. Medicare Advantage",
    description: "Compare provider networks, prior authorization, drug coverage, medical spending limits, and Medigap options before choosing Medicare coverage.",
  },
  "/helpful-extras-vs-real-tradeoffs": {
    load: () => import("../pages/HelpfulExtrasVsRealTradeoffs.jsx"),
    title: "Medicare Advantage Grocery, Flex Card, and Other Extra Benefits",
    description: "Understand common Medicare Advantage extras and plan-specific eligibility, including grocery cards, dental benefits, transportation, and over-the-counter allowances.",
  },
  "/retiree-benefits-warning": {
    load: () => import("../pages/RetireeBenefitsWarning.jsx"),
    title: "Protect Retiree and Dependent Benefits Before Switching Medicare",
    description: "Questions to ask about retiree, union, employer, VA, TRICARE, and dependent benefits before changing Medicare or prescription drug coverage.",
  },
  "/already-shared-information": {
    load: () => import("../pages/AlreadySharedInformation.jsx"),
    title: "What to Do After Sharing a Medicare Number or Personal Information",
    description: "Find practical next steps after a suspicious caller gets your Medicare number, Social Security number, bank information, password, or permission to enroll.",
  },
  "/report-an-insurance-concern": {
    load: () => import("../pages/ReportInsuranceConcern.jsx"),
    title: "Where to Report Medicare Fraud or an Insurance Concern",
    description: "Find the right official contact for Medicare enrollment problems, insurance marketing, identity theft, fraud, and independent Medicare counseling.",
  },
  "/phone-safety-card": {
    load: () => import("../pages/PhoneSafetyCard.jsx"),
    title: "Printable Medicare Phone Safety Card",
    description: "A free, large-print script, official phone numbers, and space for trusted contacts. Keep this one-page Medicare safety card by the phone.",
  },
  "/medicare-costs": {
    load: () => import("../pages/MedicareCosts.jsx"),
    title: "Medicare Costs by Coverage Year",
    description: "Compare official 2026 and 2027 Medicare Part A and B premiums and deductibles, Part D drug limits, and Medicare Advantage medical limits.",
  },
  "/switching-checklist": {
    load: () => import("../pages/SwitchingChecklist.jsx"),
    title: "Build Your Medicare Switching Checklist",
    description: "Create a private, printable list of questions about your doctors, prescriptions, costs, timing, Medigap, and existing benefits before switching Medicare.",
  },
  "/senior-insurance-advertising": {
    load: () => import("../pages/SeniorInsuranceAdvertising.jsx"),
    title: "Recognize Misleading Insurance Advertising",
    description: "Learn how to verify state-approved insurance claims, life insurance promises, official-looking ads, premiums, waiting periods, and limitations.",
  },
  "/privacy-and-editorial": {
    load: () => import("../pages/PrivacyAndEditorial.jsx"),
    title: "Privacy, Publisher, and Editorial Standards",
    description: "Learn how Stabile USA sources, verifies, and updates independent Medicare information and how this website protects the information you enter.",
  },
  "/practice-a-suspicious-call": {
    load: () => import("../pages/SuspiciousCallPractice.jsx"),
    title: "Practice Handling a Suspicious Medicare Call",
    description: "Try short practice calls about replacement Medicare cards, grocery offers, and enrollment pressure. Practice how to pause and verify without sharing information.",
  },
};

export const missingRoute = {
  title: "Page Not Found",
  description: "Find Medicare guides, safety tools, official contacts, and the printable Phone Safety Card.",
};

function routePath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return Object.hasOwn(siteRoutes, path) ? path : null;
}

export const loadNotFound = () => import("../pages/NotFound.jsx");

export async function loadSitePage(pathname) {
  const path = routePath(pathname);
  const { default: Page } = await (path ? siteRoutes[path].load() : loadNotFound());
  return { path, Page };
}

export function getPageMetadata(pathname) {
  const path = routePath(pathname);
  const route = path ? siteRoutes[path] : null;
  const { title, description } = route ?? missingRoute;
  return {
    title: path === "/" ? title : `${title} | ${siteName}`,
    description,
    canonical: route ? `${siteOrigin}${path}` : null,
  };
}
