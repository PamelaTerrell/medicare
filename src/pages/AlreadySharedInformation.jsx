import { Link } from "react-router-dom";
import { officialResources } from "../data/officialResources.js";

const { medicare, medicareCard, enrollmentExceptions, identityTheft, ftcRecovery, ftcFraud } = officialResources;
const link = "font-semibold text-[#1d4ed8] underline underline-offset-4";

const informationSteps = [
  {
    id: "medicare-number",
    title: "Medicare number",
    instructions: (
      <>
        Call Medicare at <a className={link} href={medicare.tel}>{medicare.phone}</a>.
        Explain what happened and ask whether a replacement number or card is appropriate.
        Review your Medicare statements or plan notices for unfamiliar claims and changes.
        {" "}<a className={link} href={medicareCard}>Medicare’s card and number guidance</a>
      </>
    ),
  },
  {
    id: "social-security-number",
    title: "Social Security number",
    instructions: (
      <>
        Visit <a className={link} href={identityTheft}>IdentityTheft.gov</a> for a recovery
        plan. Follow its guidance on reviewing your credit reports, placing a credit
        freeze, and responding to unfamiliar accounts.
      </>
    ),
  },
  {
    id: "bank-details",
    title: "Bank or card information",
    instructions: (
      <>
        Call the bank or card issuer using the number on your card or statement.
        Ask it to secure your account and review recent transactions.
        {" "}<a className={link} href={ftcRecovery}>FTC steps by payment method</a>
      </>
    ),
  },
  {
    id: "account-password",
    title: "Password or verification code",
    instructions: (
      <>
        From a trusted device, open the service’s official website or app and change your
        password. Change reused passwords, review your activity, and turn on multi-factor
        authentication where available.
      </>
    ),
  },
  {
    id: "remote-access",
    title: "Remote access to your device",
    instructions: (
      <>
        End the remote session and get help from a trusted technician. Use another device
        you trust to change important passwords and contact your bank if financial access
        was exposed. <a className={link} href={ftcRecovery}>FTC recovery steps for device access</a>
      </>
    ),
  },
];

export default function AlreadySharedInformation() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#f5f9fc] text-[#1f2937]">
      <header className="border-y border-[#fecdd3] bg-[#fff1f2]">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-[#881337] md:text-5xl">
            I already gave them my information. What should I do?
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#7f1d1d]">
            High-pressure calls and official-looking ads are designed to create urgency.
            End the conversation and contact the organization directly using a number you trust.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a className={link} href="#unauthorized-enrollment">A plan changed without my permission</a>
            <a className={link} href="#money-sent">I sent money</a>
            <a className={link} href="#information-shared">I shared personal information</a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 sm:px-8 sm:py-14">
        <section id="unauthorized-enrollment" className="scroll-mt-6 rounded-2xl border border-[#fecdd3] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#881337]">A Medicare plan changed without your permission</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-6 leading-relaxed text-[#35536a]">
            <li>
              Call Medicare at <a className={link} href={medicare.tel}>{medicare.phone}</a>.
              Ask which plan is active, whether a change is pending, and its effective date.
            </li>
            <li>
              Say if you believe the enrollment was unauthorized or misleading.
              Ask what Medicare can do to correct your coverage and how to get care and refill prescriptions in the meantime.
              A correction or enrollment exception depends on the facts of your case.
            </li>
            <li>
              Save the notices and write down the dates and any reference numbers. Use a number from the plan’s official materials if Medicare asks you to contact the plan.
            </li>
          </ol>
          <p className="mt-4">
            <a className={link} href={enrollmentExceptions}>Medicare’s enrollment exceptions</a>
            {" · "}
            <Link className={link} to="/report-an-insurance-concern">Where to report an insurance concern</Link>
          </p>
        </section>

        <section id="money-sent" className="scroll-mt-6 rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#78350f]">Money was sent</h2>
          <p className="mt-3 leading-relaxed text-[#78350f]">
            Contact the payment provider immediately. Tell them the payment may be connected to a scam
            and ask whether it can be stopped or reversed. Use the{" "}
            <a className={link} href={ftcRecovery}>FTC’s steps for the way you paid</a>. You can also{" "}
            <a className={link} href={ftcFraud}>report the scam to the FTC</a>.
          </p>
        </section>

        <section id="information-shared" className="scroll-mt-6">
          <h2 className="text-3xl font-bold text-[#16324f]">Choose the information you shared</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {informationSteps.map(({ id, title, instructions }) => (
              <article key={id} id={id} className="scroll-mt-6 rounded-2xl border border-[#d6e3ee] bg-white p-6">
                <h3 className="text-xl font-bold text-[#16324f]">{title}</h3>
                <p className="mt-3 leading-relaxed text-[#35536a]">{instructions}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#bfdbfe] bg-[#eef7ff] p-6">
          <h2 className="text-2xl font-bold text-[#16324f]">Keep a record</h2>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            Save the ad, caller’s number, sender name, dates, promises, and confirmation
            numbers. Keep the record private. Leave account numbers, passwords, and full
            Medicare or Social Security numbers out of ordinary emails or complaint descriptions.
          </p>
        </section>
      </div>
    </main>
  );
}
