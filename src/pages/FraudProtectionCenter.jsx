import { Link } from "react-router-dom";
import { formatFraudAlertDate, fraudAlerts, fraudAlertsReviewedOn } from "../data/fraudAlerts.js";
import { officialResources } from "../data/officialResources.js";

const linkStyle = "font-semibold text-[#1746a2] underline underline-offset-4";
const cardStyle = "rounded-2xl border border-[#cbdce9] bg-white p-5 sm:p-7";

const actions = [
  {
    title: "Check an ad or message",
    text: "Review wording from a call, text, email, or flyer. See the warning signs, claims to verify, and official sources.",
    to: "/check-before-you-switch",
    label: "Start a private check",
  },
  {
    title: "Protect coverage before switching",
    text: "Prepare questions about your doctors, prescriptions, and current benefits. Check with your benefits administrator before changing employer or retiree coverage.",
    to: "/switching-checklist",
    label: "Build a switching checklist",
  },
  {
    title: "I shared information or my plan changed",
    text: "Find steps for an unexpected enrollment, a Medicare number you disclosed, or a payment you made.",
    to: "/already-shared-information",
    label: "Find recovery steps",
  },
  {
    title: "Help someone you care for",
    text: "Practice ending a pressured call together. Keep a printed card nearby with independently verified contacts.",
    to: "/practice-a-suspicious-call",
    label: "Practice a suspicious call",
    printCard: true,
  },
];

const patterns = [
  {
    title: "A caller offers a replacement Medicare card",
    text: "End an unexpected call if someone asks for your Medicare number, bank details, or a fee to replace your card. If a replacement notice arrives by mail and you’re unsure about it, call Medicare yourself.",
    href: officialResources.medicareCard,
    label: "Medicare card help",
  },
  {
    title: "A brace or medical supply you did not order",
    text: "Check with your clinician and read your Medicare Summary Notice or plan statement. If a charge still looks wrong, report it using an independently verified contact.",
    href: "https://oig.hhs.gov/reports/featured/dme-feature/",
    label: "HHS-OIG guidance on medical equipment fraud",
  },
  {
    title: "A free genetic test or cheek swab",
    text: "Speak with your usual clinician before accepting a test. Check for charges for tests you did not get, especially if someone asked for your Medicare number.",
    href: "https://www.oig.hhs.gov/fraud/consumer-alerts/fraud-alert-genetic-testing-scam/",
    label: "HHS-OIG genetic testing fraud alert",
  },
  {
    title: "An ad promises a grocery card or Part B give-back",
    text: "Ask for the exact plan, year, and written criteria. Check which purchases are allowed and what changing plans would mean for your care. A Part B give-back reduces a premium.",
    to: "/helpful-extras-vs-real-tradeoffs#benefit-eligibility",
    label: "Review supplemental benefit tradeoffs",
  },
];

export default function FraudProtectionCenter() {
  return (
    <main id="main-content" tabIndex={-1} className="bg-[#f5f9fc] text-[#16324f]">
      <header className="bg-[#16324f] text-white">
        <div className="layout-width py-12 sm:py-16">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Fraud and Benefits Protection Center</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#e3eef7]">Check a suspicious Medicare offer, protect benefits you rely on, or get help after sharing information.</p>
          <a href="#get-help" className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Get official help now</a>
        </div>
      </header>
      <div className="layout-width space-y-10 py-9 sm:py-12">
        <section id="get-help" tabIndex={-1} aria-labelledby="help-title" className="scroll-mt-24 rounded-2xl border border-[#d6ad55] bg-[#fffaeb] p-5 sm:p-7">
          <h2 id="help-title" className="text-2xl font-bold">If a call or message is happening now</h2>
          <p className="mt-2 max-w-3xl leading-7">Hang up or stop replying. Keep your Medicare number, bank details, and one-time codes private. Call Medicare using the number below if you shared information or your plan changed without your permission.</p>
          <div className="mt-3 flex flex-wrap gap-x-5">
            <a className={`inline-flex min-h-11 items-center ${linkStyle}`} href={officialResources.medicare.tel}>Call 1-800-MEDICARE</a>
            <a className={`inline-flex min-h-11 items-center ${linkStyle}`} href={officialResources.seniorMedicarePatrol.tel}>Call Senior Medicare Patrol at 1-877-808-2468</a>
            <Link className={`inline-flex min-h-11 items-center ${linkStyle}`} to="/report-an-insurance-concern">Find other reporting contacts</Link>
          </div>
        </section>
        <section aria-labelledby="actions-title">
          <h2 id="actions-title" className="mb-4 text-2xl font-bold">Choose what you need help with</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {actions.map(({ title, text, to, label, printCard }) => (
              <article key={title} className={cardStyle}>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 max-w-prose leading-7 text-[#415a70]">{text}</p>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  <Link className={`inline-flex min-h-11 items-center ${linkStyle}`} to={to}>{label}</Link>
                  {printCard && <Link className={`inline-flex min-h-11 items-center ${linkStyle}`} to="/phone-safety-card">Print the phone safety card</Link>}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section aria-labelledby="alerts-title">
          <h2 id="alerts-title" className="text-2xl font-bold">Fraud alerts from public agencies</h2>
          <p className="mt-2 text-[#415a70]">Last reviewed <time dateTime={fraudAlertsReviewedOn}>{formatFraudAlertDate(fraudAlertsReviewedOn)}</time>.</p>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {fraudAlerts.map(({ title, issuer, publishedOn, action, href, label }) => (
              <li key={href} className={cardStyle}>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1 text-[#415a70]">{issuer} · <time dateTime={publishedOn}>{formatFraudAlertDate(publishedOn)}</time></p>
                <p className="mt-2 max-w-prose leading-7 text-[#415a70]">{action}</p>
                <a className={`mt-2 inline-flex min-h-11 items-center ${linkStyle}`} href={href}>{label}</a>
              </li>
            ))}
          </ul>
          <a className={`mt-3 inline-flex min-h-11 items-center ${linkStyle}`} href="https://oig.hhs.gov/fraud/consumer-alerts/">
            View HHS Office of Inspector General consumer alerts
          </a>
        </section>
        <section aria-labelledby="patterns-title">
          <h2 id="patterns-title" className="text-2xl font-bold">Medicare warnings and benefit claims to check</h2>
          <ul className="mt-4 space-y-4">
            {patterns.map(({ title, text, to, href, label }) => (
              <li key={title} className={cardStyle}>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 max-w-3xl leading-7 text-[#415a70]">{text}</p>
                {to ? <Link className={`inline-flex min-h-11 items-center ${linkStyle}`} to={to}>{label}</Link>
                  : <a className={`inline-flex min-h-11 items-center ${linkStyle}`} href={href}>{label}</a>}
              </li>
            ))}
          </ul>
          <a className={`mt-3 inline-flex min-h-11 items-center ${linkStyle}`} href={officialResources.medicareMarketing}>
            Read Medicare’s rules for plan advertising and sales
          </a>
        </section>
        <section aria-labelledby="decisions-title" className={cardStyle}>
          <h2 id="decisions-title" className="text-2xl font-bold">Before you change plans</h2>
          <p className="mt-2 max-w-3xl leading-7 text-[#415a70]">Write down the exact plan and effective date. Verify the doctors, prescriptions, and costs you depend on. Ask how the change would work with Medigap, employer or retiree insurance, Medicaid, help with Medicare costs, TRICARE, or VA benefits.</p>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <Link className={`inline-flex min-h-11 items-center ${linkStyle}`} to="/check-before-you-switch#coverage">Review the coverage you want to protect</Link>
            <a className={`inline-flex min-h-11 items-center ${linkStyle}`} href={officialResources.ship.href}>Find free SHIP counseling</a>
          </div>
        </section>
      </div>
    </main>
  );
}
