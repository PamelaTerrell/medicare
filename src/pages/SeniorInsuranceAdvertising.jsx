import { Link } from "react-router-dom";

const policyQuestions = [
  "What is the legal name of the insurance company, the agent, and the policy?",
  "What is the monthly premium? Can it increase?",
  "What would my beneficiary receive if I die during the first two years or during any graded benefit period?",
  "What exclusions could reduce or prevent payment, and what happens if I stop paying?",
  "If I keep the policy for 5, 10, or 20 years, how much could I pay in premiums?",
];

export default function SeniorInsuranceAdvertising() {
  return (
    <main id="main-content" tabIndex={-1} className="editorial-page">
      <header className="editorial-hero">
        <div className="layout-width">
          <h1 className="page-title">Understand private insurance ads</h1>
          <p>Recognize when a commercial is offering a private life insurance policy and check the terms before you agree to buy.</p>
        </div>
      </header>
      <div className="layout-width editorial-article">
        <div className="editorial-article__body">
          <section aria-labelledby="identify-offer">
            <h2 className="section-title" id="identify-offer">Identify who is making the offer</h2>
            <p>An official-looking office, a countdown, or a phrase like “state-approved benefit” can suggest a government program. A state’s approval of a private insurance policy for sale does not make the state the source of the benefit. Ask who sells the policy, who pays the benefit, and who answers the advertised phone number.</p>
            <p>A deadline that keeps returning may be a sales tactic. Read the policy documents, and check the company and agent through your state insurance department before you share sensitive information.</p>
          </section>

          <section aria-labelledby="understand-money">
            <h2 className="section-title" id="understand-money">Understand when the policy pays</h2>
            <p>Life insurance is a private contract. A death benefit typically pays the named beneficiary when the insured person dies while the policy is in effect and the claim meets the policy terms. The insured may have paid premiums for years. Some policies reduce the benefit during an initial period, and exclusions may affect payment.</p>
            <p>When a commercial shows a large check or celebrates a quick approval, separate what the ad shows from what the policy promises. Ask about the total cost and the actual benefit for the applicant.</p>
            <figure className="advertising-illustration">
              <img src="/life-insurance-not-a-prize.webp" width="960" height="960" loading="lazy" decoding="async" alt="An exaggerated commercial celebrates a $25,000 life insurance check. The contrasting scene shows a family receiving the benefit after a loss." />
              <figcaption>A death benefit can help a family pay expenses after a loss. The insurance contract sets the terms.</figcaption>
            </figure>
          </section>

          <section aria-labelledby="policy-questions">
            <h2 className="section-title" id="policy-questions">Questions to ask before buying</h2>
            <ul className="editorial-list">
              {policyQuestions.map((question) => <li key={question}>{question}</li>)}
            </ul>
          </section>

          <section aria-labelledby="references">
            <h2 className="section-title" id="references">Where to verify</h2>
            <ul className="editorial-list">
              <li><a className="text-link" href="https://content.naic.org/sites/default/files/publication-lig-lp-consumer-life.pdf">Review the NAIC Life Insurance Buyer’s Guide (PDF)</a></li>
              <li><a className="text-link" href="https://content.naic.org/state-insurance-departments">Find your state insurance department</a></li>
              <li><Link className="text-link" to="/report-an-insurance-concern">Get help reporting a suspicious insurance ad</Link></li>
            </ul>
          </section>
        </div>
        <aside className="editorial-aside">
          <h2>A question you can ask</h2>
          <p>“Who provides this benefit, and are you asking me to buy a private insurance policy?”</p>
          <Link className="text-link" to="/check-before-you-switch">Review the ad wording <span aria-hidden="true">→</span></Link>
        </aside>
      </div>
    </main>
  );
}
