import { Link } from "react-router-dom";
import { officialResources } from "../data/officialResources.js";

const {
  medicare, medicareContact, medicareMarketing, medicareRights, seniorMedicarePatrol,
  ship, stateInsurance, ftcFraud, ssaImpersonation, hhsOig, identityTheft,
} = officialResources;
const link = "font-semibold text-[#1d4ed8] underline underline-offset-4";

const resourceGroups = [
  {
    title: "Medicare coverage, enrollment, and marketing",
    resources: [
      {
        title: "Medicare for coverage and plan changes",
        text: "Call to verify your current coverage, report an unauthorized plan change, or ask Medicare to review a plan’s sales or enrollment conduct.",
        label: "Contact Medicare",
        href: medicareContact,
        phone: medicare,
      },
      {
        title: "Medicare plan advertising or sales conduct",
        text: "Medicare restricts unsolicited calls and texts, misleading official images, and requests for financial details just to give you a quote. The official rules describe exceptions and ways to report a problem.",
        label: "Read Medicare’s plan marketing rules",
        href: medicareMarketing,
      },
      {
        title: "Unresolved Medicare complaint",
        text: "Call Medicare and ask about help from the Medicare Beneficiary Ombudsman when a Medicare concern remains unresolved.",
        label: "Medicare rights and protections",
        href: medicareRights,
      },
      {
        title: "Local, independent Medicare counseling",
        text: "Ask your State Health Insurance Assistance Program about coverage choices, eligibility for cost assistance, and state-specific Medigap protections.",
        label: "Find your local SHIP",
        href: ship.href,
        phone: ship,
      },
    ],
  },
  {
    title: "Fraud, identity theft, and private insurance",
    resources: [
      {
        title: "Suspicious claims or Medicare-number misuse",
        text: "Senior Medicare Patrol helps beneficiaries and caregivers recognize and report suspected Medicare fraud, errors, and abuse.",
        label: "Senior Medicare Patrol reporting help",
        href: seniorMedicarePatrol.href,
        phone: seniorMedicarePatrol,
      },
      {
        title: "Suspected fraud involving a federal health program",
        text: "The HHS Office of Inspector General takes reports about suspected fraud, waste, and abuse in programs including Medicare and Medicaid.",
        label: "Report suspected fraud to HHS OIG",
        href: hhsOig,
      },
      {
        title: "Scams or government impersonation",
        text: "Send a report about a suspected scam or misleading solicitation to the Federal Trade Commission.",
        label: "Report a scam to the FTC",
        href: ftcFraud,
      },
      {
        title: "Someone pretended to be Social Security",
        text: "Social Security’s Office of the Inspector General has a dedicated page for reporting Social Security-related scams.",
        label: "Report a Social Security scam",
        href: ssaImpersonation,
      },
      {
        title: "Identity theft recovery",
        text: "Use the FTC’s recovery service for steps based on what information someone took or misused.",
        label: "Make a recovery plan at IdentityTheft.gov",
        href: identityTheft,
      },
      {
        title: "Life, auto, or other private insurance concern",
        text: "Find your state insurance department to check a license or report an insurer’s or agent’s conduct.",
        label: "Find your state insurance department",
        href: stateInsurance,
      },
    ],
  },
];

export default function ReportInsuranceConcern() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#f5f9fc] text-[#16324f]">
      <header className="border-y border-[#cfe0ee] bg-[#eef7ff]">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#115e59]">Consumer protection directory</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Where should I report this?</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#35536a]">
            Choose the organization that handles what happened. Use a number you verify independently
            instead of one from an unsolicited caller or advertisement.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-10 sm:px-8 sm:py-14">
        <aside className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-5 leading-relaxed text-[#78350f]">
          Keep a private record of dates, phone numbers, names, and notices. Leave full identity
          and bank numbers out of a complaint description.{" "}
          <Link className={link} to="/already-shared-information">See what to do if you already shared information</Link>.
        </aside>

        {resourceGroups.map(({ title, resources }) => (
          <section key={title}>
            <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {resources.map((resource) => (
                <article key={resource.title} className="flex flex-col rounded-2xl border border-[#d6e3ee] bg-white p-6">
                  <h3 className="text-xl font-bold">{resource.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-[#35536a]">{resource.text}</p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                    <a className={link} href={resource.href}>{resource.label}</a>
                    {resource.phone && <a className={link} href={resource.phone.tel}>Call {resource.phone.phone}</a>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-[#cfe0ee] bg-white p-6">
          <h2 className="text-2xl font-bold">Changes to Medicare plan marketing for 2027</h2>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            CMS applies its updated guidelines to 2027 plan marketing materials beginning October 1, 2026.
            Changes include when an appointment may occur and when a representative must state how many
            organizations and plans they represent. Medicare can help if you believe a plan misled you.
          </p>
          <p className="mt-3">
            <a className={link} href="https://www.cms.gov/files/document/changes-medicare-advantage-organization-medicare-drug-plan-sponsors-marketing-guidelines.pdf">
              Read the CMS summary of the finalized marketing changes (PDF)
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
