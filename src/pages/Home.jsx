import { Link } from "react-router-dom";
import { formatMedicareAmount, medicareCosts } from "../data/medicareCosts.js";
import { useMedicareCoverage } from "../lib/useMedicareCoverage.js";

const safetyOptions = [
  {
    title: "I already shared information",
    description: "Get steps for a Medicare number, Social Security number, bank details, password, or enrollment you did not authorize.",
    to: "/already-shared-information",
    action: "Protect your information",
    urgent: true,
  },
  {
    title: "I want to report a concern",
    description: "Find the right organization for a suspicious call, misleading insurance ad, or possible Medicare fraud.",
    to: "/report-an-insurance-concern",
    action: "Find reporting help",
  },
  {
    title: "I’m helping someone else",
    description: "Print a large-type card with a simple phone script and official numbers to keep nearby.",
    to: "/phone-safety-card",
    action: "Open the phone safety card",
  },
];

const topics = [
  {
    title: "Original Medicare vs. Medicare Advantage",
    description: "Compare provider access, prescriptions, costs, and the way each option covers care.",
    to: "/original-medicare-vs-medicare-advantage",
    action: "Compare coverage options",
  },
  {
    title: "Senior give-back allowances",
    description: "Understand Part B premium reductions and what to confirm with the exact plan.",
    to: "/senior-give-back-allowance",
    action: "Understand give-back offers",
  },
  {
    title: "Grocery cards, dental coverage, and other extras",
    description: "Learn how supplemental benefits work and what tradeoffs matter for your care.",
    to: "/helpful-extras-vs-real-tradeoffs",
    action: "Review extras and tradeoffs",
  },
  {
    title: "Protect retiree and family coverage",
    description: "Ask your benefits administrator what would happen to employer, union, military, spouse, or dependent coverage.",
    to: "/retiree-benefits-warning",
    action: "Check existing benefits",
  },
];

const questions = [
  "Are my doctors, hospitals, pharmacies, and medications covered?",
  "Which services require a referral or prior authorization?",
  "How does coverage work if I travel or need care outside the network?",
  "Could I or a family member lose retiree, union, employer, or military coverage?",
  "What are the medical and prescription drug out-of-pocket limits?",
  "If I return to Original Medicare later, what Medigap rights would I have?",
];

const homeCostRows = [
  { description: "Standard Part B premium per month", field: "partBPremium" },
  { description: "Part B deductible per year", field: "partBDeductible" },
  { description: "Part A hospital deductible per benefit period", field: "hospitalDeductible" },
  { description: "Part A hospital days 61–90, per day", field: "hospitalDays61To90" },
  { description: "Part A lifetime reserve day", field: "hospitalLifetimeReserve" },
  { description: "Part D annual threshold for covered drugs", field: "partDOutOfPocket" },
];

function HomeHero() {
  return (
    <section className="home-hero layout-width" aria-labelledby="home-title">
      <div className="home-hero__text">
        <h1 className="page-title" id="home-title">Before you switch Medicare plans, <em>know what could change.</em></h1>
        <p>Check a suspicious ad, compare coverage and costs, or find help after a call. Start with the decision in front of you.</p>
        <div className="action-row">
          <Link className="action-link action-link--primary" to="/check-before-you-switch">Check an ad or message <span aria-hidden="true">→</span></Link>
          <a className="action-link action-link--secondary" href="#before-switching">Compare before switching</a>
        </div>
        <Link className="hero-help text-link" to="/already-shared-information">Already shared information? Get help now</Link>
      </div>
      <figure className="home-hero__image">
        <picture>
          <source media="(max-width: 42rem)" srcSet="/caregiver-review-small.webp" />
          <img src="/caregiver-review.webp" width="900" height="1125" fetchPriority="high" alt="" />
        </picture>
      </figure>
    </section>
  );
}

function HomeSafety() {
  return (
    <section id="safety-help" className="home-section home-safety">
      <div className="layout-width">
        <div className="section-intro">
          <h2 className="section-title">Get help with what happened</h2>
          <p>If a call or ad left you worried, you can take the next step at your own pace.</p>
        </div>
        <div className="safety-grid">
          {safetyOptions.map((option) => (
            <article className={option.urgent ? "feature-card feature-card--urgent" : "feature-card"} key={option.to}>
              <h3>{option.title}</h3>
              <p>{option.description}</p>
              <Link to={option.to} className="text-link">{option.action} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeCosts() {
  const coverage = useMedicareCoverage();
  const { current, upcoming } = coverage ?? {};

  return (
    <div className="home-costs">
      <h3>Medicare costs by coverage year</h3>
      {coverage && !current && <p>Verified amounts for the current coverage year are pending. The table shows the labeled coverage years only.</p>}
      <table className="cost-preview-table">
        <caption className="sr-only">Selected federal Medicare costs for each published coverage year</caption>
        <thead>
          <tr>
            <th scope="col">Federal amount</th>
            {medicareCosts.map(({ year, effectiveDate }) => (
              <th key={year} scope="col">
                {year}
                {current?.year === year && <small>Current</small>}
                {upcoming?.year === year && <small>Starts Jan. 1</small>}
                <time className="sr-only" dateTime={effectiveDate}>Effective {effectiveDate}</time>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {homeCostRows.map(({ description, field }) => (
            <tr key={field}>
              <th scope="row">{description}</th>
              {medicareCosts.map(({ year, amounts }) => <td key={year}>{formatMedicareAmount(amounts[field])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="home-costs__note">For covered inpatient care, hospital days 1–60 have no daily coinsurance after the deductible. You have 60 lifetime reserve days total.</p>
      <Link className="text-link" to="/medicare-costs">See all verified Medicare costs and official sources <span aria-hidden="true">→</span></Link>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="home-page">
      <HomeHero />
      <HomeSafety />

      <section id="before-switching" className="home-section layout-width">
        <div className="section-intro">
          <h2 className="section-title">Look at the whole plan</h2>
          <p>Start with the care you use and the coverage you already have. Then check what the plan would cost when you need care.</p>
        </div>
        <div className="home-decision-grid">
          <div className="question-card" id="questions">
            <h3>Questions to ask before you switch</h3>
            <ul>
              {questions.map((question) => <li key={question}>{question}</li>)}
            </ul>
            <Link to="/switching-checklist" className="action-link action-link--primary">Build my switching checklist <span aria-hidden="true">→</span></Link>
          </div>
          <HomeCosts />
        </div>
      </section>

      <section id="why" className="home-section home-coverage">
        <div className="layout-width">
          <div className="section-intro">
            <h2 className="section-title">Understand your two coverage options</h2>
            <p>Both provide Medicare Part A and Part B benefits. How you access care and pay for it depends on the option and any additional coverage you have.</p>
          </div>
          <div className="coverage-options">
            <article>
              <h3>Original Medicare</h3>
              <p>Use providers who take Medicare. Original Medicare itself has no yearly cap for Part A and Part B spending. You typically pay 20% of the Medicare-approved amount for many Part B services after the deductible. Medigap may help pay some costs. You can add a separate Part D plan for prescriptions.</p>
            </article>
            <article>
              <h3>Medicare Advantage</h3>
              <p>Get coverage through a Medicare-approved private plan. Check the network and approval rules for your care. The plan has a yearly medical limit for covered Part A and Part B services. Part D has a separate limit for covered drugs. A $0 Medicare Advantage plan premium usually leaves the Part B premium and other costs to consider.</p>
            </article>
          </div>
          <a className="text-link" href="https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/your-coverage-options/compare-original-medicare-medicare-advantage">Compare the options on Medicare.gov <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section id="advertising-warnings" className="home-section layout-width">
        <div className="advertising-panel">
          <div>
            <h2 className="section-title">Take a closer look at insurance ads</h2>
            <p>Names like “give-back” or “state-approved benefit” can leave out what is being sold. Find the advertiser and exact policy or plan, then use an independently verified number to check the offer.</p>
          </div>
          <div className="advertising-panel__links">
            <Link className="text-link" to="/check-before-you-switch">Check the wording of an ad <span aria-hidden="true">→</span></Link>
            <Link className="text-link" to="/senior-insurance-advertising">Understand private life insurance ads <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section id="topics" className="home-section home-library">
        <div className="layout-width">
          <div className="section-intro">
            <h2 className="section-title">Explore the guides</h2>
          </div>
          <div className="topics-grid">
            {topics.map(({ title, description, to, action }) => (
              <article key={to} className="feature-card">
                <h3>{title}</h3>
                <p>{description}</p>
                <Link className="text-link" to={to}>{action} <span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section layout-width">
        <div className="publisher-note reading-width">
          <p className="publisher-note__byline">A note from Pamela J. Terrell</p>
          <h2 className="section-title">I built this because seniors deserve better than half the story.</h2>
          <p>After spending around 15 years in the insurance industry, including experience with major insurance companies and selling Medicare Advantage plans during the pandemic, I understand how confusing these decisions can become. This site is here to slow the conversation down and help families ask better questions before a loved one changes coverage.</p>
          <p>Medicare Advantage may work well for some people. I want seniors to understand the full decision, including doctors, hospitals, prescriptions, retiree benefits, networks, authorizations, and out-of-pocket costs, before they switch.</p>
        </div>
      </section>

      <section id="disclaimer" className="home-section home-disclaimer">
        <div className="layout-width reading-copy">
          <h2 className="section-title">About this site</h2>
          <p>Stabile USA publishes Medicare Before You Switch as an independent educational resource. The site is unaffiliated with Medicare, CMS, HHS, and other government agencies. Its information is for general education. For coverage decisions, check Medicare.gov, your official plan documents, your benefits administrator, a SHIP counselor, or an appropriately licensed professional.</p>
          <div className="action-row">
            <a className="text-link" href="https://www.medicare.gov/">Visit Medicare.gov</a>
            <Link className="text-link" to="/privacy-and-editorial">Privacy and editorial standards</Link>
          </div>
        </div>
      </section>

      <section id="support" className="home-section layout-width">
        <div className="support-panel">
          <div>
            <h2 className="section-title">Support this project</h2>
            <p>Optional contributions help fund hosting and maintenance. Every guide and tool is free. Contributions are not tax-deductible charitable donations.</p>
            <p>Keep Medicare numbers, health details, and other sensitive information out of payment notes.</p>
          </div>
          <a className="action-link action-link--secondary" href="https://buy.stripe.com/eVq9AMdR04oG3bX99x2cg08" target="_blank" rel="noreferrer">Contribute through Stripe <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </section>
    </main>
  );
}
