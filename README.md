# Medicare Before You Switch

Medicare Before You Switch is an independent education and consumer-protection project published by Stabile USA. It helps people check an insurance solicitation, recover after sharing information, and compare Medicare coverage before changing it.

## Develop and test

Use Node 22.13 or later in an active LTS series and npm. Browser tests use an existing Google Chrome installation. Set `CHROME_PATH` to the executable if Chrome is installed somewhere other than its normal location.

```sh
npm ci
npm run dev
npm run lint
npm run test:unit
npm test
node scripts/evaluate-fraud.mjs
npm audit
npm audit --omit=dev
```

`npm test` builds the site and runs the Node and Chromium tests. The browser suite exercises direct routes, static HTML, crawler files, coverage-year transitions, keyboard focus, responsive layouts, print, local checker behavior, and the practice and checklist journeys. The tests use synthetic data. `npm run build` writes the release to `dist/`, and `npm run preview` serves that build locally with the release security headers.

## How it works

- `src/data/siteRoutes.js` pairs each public route with its page loader, title, and description. `scripts/prerender.js` uses the same React app to generate readable HTML for each route, `404.html`, `robots.txt`, and `sitemap.xml`.
- The client loads the matched page, hydrates the generated HTML, and loads other routes on demand. Static links and safety instructions remain readable if scripts fail or are disabled.
- The Fraud and Benefits Protection Center groups urgent help, recovery, rule-based checks, and coverage preparation. Its fraud examples point to official alerts and reporting channels.
- `src/pages/CheckBeforeYouSwitch.jsx` applies the educational rules in `src/lib/checker.js` and `src/lib/phase2Checks.js` to text, optional sender information, and selected coverage topics in memory. Findings use predefined descriptions, questions, and resource links. Website checks parse address structure locally without visiting the site or querying a database.
- The switching checklist builds a printable discussion guide from optional topics. The practice tool uses three fictional examples and gives feedback for each choice. Results and choices live only in the open page.
- `src/data/officialResources.js` contains reusable official contact details. The recovery guide and official resources directory send visitors directly to the appropriate organization.

## Privacy and security

The checker has no application API or remote lookups. Checker content and URLs stay in React state, and print results contain general findings. The tools create no cookies or browser storage. External resource links are fixed. Stripe opens the existing voluntary support page directly.

Vercel Web Analytics counts direct homepage visits through a dedicated worker with its own connection policy. The worker receives no page content, referrer, or visitor input. It sends a fixed homepage URL and browser connection metadata to the same-origin page-view endpoint. Global Privacy Control and Do Not Track suppress the counter. When changing the integration, verify the hosted POST body and headers in a clean browser and confirm that checker and checklist interactions create no requests.

The checker explains patterns and offers independently verified next steps. It neither confirms an advertisement, sender, address, or plan nor determines eligibility. Link filtering and phrase matching have limits. Keep high-risk rules covered by both positive examples and benign or protective examples.

The [Phase 2 evidence register](docs/phase-2-evidence.md) records source dates and separates regulatory requirements, agency guidance, and educational warnings. The [technology assessment](docs/phase-2-technology.md) records the evaluation of reputation services, domain-registration lookups, OCR, and AI processing.

`vercel.json` defines restrictive security headers, immutable caching for hashed assets, and clean URLs. The existing Vercel domain redirect sends the bare domain to the canonical www hostname. The public site’s checkout and account controls live outside this repository. Keep the retired `GOOGLE_SAFE_BROWSING_API_KEY` while any eligible rollback deployment relies on it. Before removing the configuration or revoking the key, the owner should check for other consumers.

## Design choices for assistance

Deterministic checks are a good fit for sensitive input and time-critical actions. The site can explain why a phrase deserves attention, repeat results in tests, and offer fixed instructions immediately. Curated retrieval is suitable for linking plain-language explanations to specific official references, especially where the question depends on a plan or state. A generative assistant could help visitors rephrase a question, but it would need a separate, source-grounded evaluation for privacy, outdated answers, false reassurance, and unsupported recommendations. This release uses local rules and fixed references.

## Editorial and annual maintenance

`src/data/medicareCosts.js` holds each verified coverage year, start and end dates, monetary amounts, units, limitations, source URLs, and source and verification dates. The homepage and Medicare costs page read the same records. The generated HTML names the published year and effective date. The browser identifies the visitor’s current coverage year and updates it at local midnight.

1. Read the official CMS Parts A and B notice, final Part D rate announcement, and the applicable Medicare Advantage workbook or final bid guidance. Reconcile discrepancies with the final material before adding numbers.
2. Add a verified annual record with explicit dates. Record an unavailable figure as `null` and show pending verification. Leave an unsupported year unverified until the supporting publications are available.
3. Review the relevant editions of Medicare & You, current enrollment and marketing rules, and the official links used in the affected guide. Distinguish federal rules from state rules, plan terms, and individual eligibility.
4. Run the annual-data suite and browser tests around the transition. Check that the homepage and costs page use the same values and that the static pages clearly identify year and effective dates.
5. Update the last-reviewed date for content actually reviewed. Keep the publisher’s statement and citations visible. Use the program’s official destinations for cost, plan, enrollment, reporting, or coverage questions.

## Release and operations

The Vercel build command is `npm run build` and the output directory is `dist`. A preview or production release requires owner authorization. On a permitted preview, check direct navigation, the unknown-route response, the canonical redirect, security headers, mobile navigation, the one-page phone card, and external destinations. Check Google Search Console coverage after publication if a verified property is available. Submit a test payment only under separate authorization. A checkout link check requires only opening the public page.

Prerendered content and local browser checks cover this repository. They cannot establish search indexing, field Core Web Vitals, every assistive-technology combination, or third-party account and log settings. A useful next step is moderated testing with seniors and caregivers. Printable guide distribution through libraries and senior centers could support the mission while keeping access free.
