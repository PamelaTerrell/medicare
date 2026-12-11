export const fraudAlertsReviewedOn = "2026-12-11";

export const fraudAlerts = [
  {
    title: "Medicare impersonators and high-pressure sales",
    issuer: "Michigan insurance and health departments",
    publishedOn: "2026-10-12",
    action: "The state agencies warned Michigan residents about callers who fake an official number or demand personal information. Hang up and call 1-800-MEDICARE yourself before sharing details or changing plans.",
    href: "https://www.michigan.gov/difs/news-and-outreach/press-releases/2026/10/12/difs-and-mdhhs-share-tips-to-help-older-adults-avoid-scams-during-medicare-open-enrollment-period",
    label: "Read Michigan’s Medicare scam advisory",
  },
  {
    title: "Free heart screening offers that ask for insurance details",
    issuer: "HHS Office of Inspector General",
    publishedOn: "2026-06-24",
    action: "If a company offers a free screening and asks for insurance details, talk to your usual clinician before you agree to testing. Ask who will review the results and how you’ll receive them.",
    href: "https://oig.hhs.gov/fraud/consumer-alerts/consumer-alert-cardiovascular-testing/",
    label: "Read the federal heart screening fraud alert",
  },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function formatFraudAlertDate(date) {
  return dateFormatter.format(new Date(date));
}
