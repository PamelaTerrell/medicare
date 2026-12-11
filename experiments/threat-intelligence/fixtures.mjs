export const fixtureFeed = {
  updatedAt: "2026-12-11T00:00:00Z",
  expiresAt: "2026-12-18T00:00:00Z",
  urls: [
    "https://benefits-center.invalid/claim",
    "https://shared-host.invalid/replace-card?campaign=demo",
    "https://medicare.gov.verify-coverage.invalid/review",
  ],
  hosts: ["benefits-helpline.invalid"],
};

export const fixtureTime = Date.parse("2026-12-11T12:00:00Z");

export const demoCases = [
  { label: "Listed demonstration address", value: "https://benefits-center.invalid/claim" },
  { label: "Different page on the same host", value: "https://benefits-center.invalid/about" },
  { label: "Demo hostname only", value: "benefits-helpline.invalid/contact" },
  { label: "Medicare-looking subdomain", value: "hxxps://medicare[.]gov[.]verify-coverage[.]invalid/review" },
  { label: "Internationalized lookalike", value: "https://medіcare.invalid" },
  { label: "Unlisted internationalized name", value: "https://bücher.invalid" },
];
