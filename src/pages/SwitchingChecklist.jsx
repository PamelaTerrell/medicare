import { useInteractiveReady } from "../lib/useInteractiveReady.js";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

const list = [
  {
    id: "care",
    title: "Doctors, hospitals, and care",
    questions: [
      "Are my doctors, specialists, hospitals, and labs covered by this exact plan for the coverage year I am comparing?",
      "Do I need a referral or prior authorization? What happens to care or authorizations already in progress?",
    ],
    source: "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/your-coverage-options/compare-original-medicare-medicare-advantage",
    sourceLabel: "Compare coverage on Medicare.gov",
  },
  {
    id: "medications",
    title: "Prescriptions and pharmacies",
    questions: [
      "Does the drug list include the exact medicine, dose, and form? Is my pharmacy in the network and is it preferred?",
      "What will I pay, and are there limits, prior authorization, or other requirements? Will my existing drug coverage change?",
    ],
    source: "https://www.medicare.gov/plan-compare/",
    sourceLabel: "Review plans and drug coverage",
  },
  {
    id: "cost",
    title: "Total costs and advertised benefits",
    questions: [
      "What would I pay in premiums, deductibles, and copays, including for a hospital stay?",
      "What is the plan’s medical out-of-pocket limit, and what applies separately to covered prescriptions?",
      "Which advertised extras apply to me? Ask about the amount, eligible items, participating providers or stores, and when benefits expire.",
    ],
    route: "/medicare-costs",
    sourceLabel: "Review Medicare costs by year",
  },
  {
    id: "timing",
    title: "Enrollment and effective dates",
    questions: [
      "Which enrollment period applies, and on what date would the new coverage start?",
      "What happens to my current health and drug coverage when the new plan starts? Can the plan or Medicare confirm the dates?",
    ],
    source: "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/joining-a-plan",
    sourceLabel: "Check Medicare enrollment dates",
  },
];

const additionalTopics = [
  {
    id: "retiree",
    option: "I have retiree, employer, union, VA, or military coverage",
    title: "Existing retiree or military benefits",
    questions: [
      "Could changing plans affect my coverage, my spouse, or my dependents? Could I get the old coverage back?",
      "Who pays first for my care and prescriptions? Confirm the effect of a change with the benefits administrator in writing.",
    ],
    route: "/retiree-benefits-warning",
    sourceLabel: "Check retiree and military coverage considerations",
  },
  {
    id: "medigap",
    option: "I have Medigap or might want it later",
    title: "Medigap rights",
    questions: [
      "If I drop my policy or leave Medicare Advantage, do I have a guaranteed issue or trial right? What deadlines and state rules apply?",
      "What paperwork would I need to buy a policy, and when could it start?",
    ],
    source: "https://www.medicare.gov/health-drug-plans/medigap/ready-to-buy/when",
    sourceLabel: "Check federal Medigap protections",
  },
  {
    id: "help",
    option: "I get Medicaid, Extra Help, or help with Medicare premiums",
    title: "Help paying for coverage and prescriptions",
    questions: [
      "How would the plan work with my benefits? Ask my state Medicaid office or SHIP whether the plan has extra eligibility or enrollment requirements.",
    ],
    source: "https://www.medicare.gov/basics/costs/help/medicare-savings-programs",
    sourceLabel: "See Medicare Savings Programs",
  },
  {
    id: "travel",
    option: "I travel or spend time away from home",
    title: "Care away from home",
    questions: [
      "How does the plan cover emergency, urgent, and routine care when I am away? Which out-of-network costs or limits apply?",
    ],
    source: "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/your-coverage-options/compare-original-medicare-medicare-advantage",
    sourceLabel: "Compare provider access and plan rules",
  },
];

export default function SwitchingChecklist() {
  const isReady = useInteractiveReady();
  const [selected, setSelected] = useState([]);
  const [reviewed, setReviewed] = useState([]);
  const [showChecklist, setShowChecklist] = useState(false);
  const checklistRef = useRef(null);
  const topicsRef = useRef(null);
  const topics = list.concat(additionalTopics.filter(({ id }) => selected.includes(id)));
  const count = topics.filter(({ id }) => reviewed.includes(id)).length;

  function clearChecklist() {
    topicsRef.current?.focus();
    setSelected([]);
    setReviewed([]);
    setShowChecklist(false);
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-[#f5f9fc] text-[#16324f] print:bg-white">
      <header className="border-b border-[#d6e3ee] bg-[#eef7ff] print:hidden">
        <div className="layout-width py-12 sm:py-16">
          <h1 className="page-title">Build your Medicare switching checklist</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#35556f]">
            Take a short list of questions to Medicare, SHIP, a plan, or your benefits office. Start with four
            questions everyone can use, then add the topics you want to discuss.
          </p>
        </div>
      </header>

      <section className="layout-width space-y-8 py-10 print:p-0">
        <div className="max-w-4xl rounded-3xl border border-[#d6e3ee] bg-white p-6 sm:p-8 print:hidden">
          <h2 ref={topicsRef} tabIndex={-1} className="section-title">Choose any topics you want to add</h2>
          <p id="checklist-privacy" className="mt-3 leading-7 text-[#35556f]">
            Your choices stay in this tab. Bring the questions to someone you trust to help verify your coverage.
          </p>
          <fieldset disabled={!isReady} className="mt-5 grid gap-3 sm:grid-cols-2" aria-describedby="checklist-privacy">
            <legend className="sr-only">Optional checklist topics</legend>
            {additionalTopics.map(({ id, option }) => (
              <label key={id} className="flex min-h-14 cursor-pointer gap-3 rounded-xl border border-[#c2d6e5] px-4 py-3 leading-7 has-checked:border-[#0f766e] has-checked:bg-[#ecfdf5]">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-[#0f766e]"
                  checked={selected.includes(id)}
                  onChange={(event) => setSelected((previous) => event.target.checked
                    ? [...previous, id]
                    : previous.filter((topic) => topic !== id))}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className="action-link action-link--primary mt-6"
            disabled={!isReady}
            onClick={() => {
              setShowChecklist(true);
              requestAnimationFrame(() => checklistRef.current?.focus());
            }}
          >
            View my checklist
          </button>
        </div>

        {showChecklist && (
          <section aria-labelledby="checklist-title" className="max-w-4xl">
            <p className="hidden text-sm font-semibold print:block">Medicare Before You Switch · An independent educational resource from Stabile USA</p>
            <h2 id="checklist-title" ref={checklistRef} tabIndex={-1} className="section-title print:mt-3">
              My Medicare switching checklist
            </h2>
            <p className="mt-3 text-[#35556f]" role="status">{count} of {topics.length} topics reviewed</p>
            <p className="mt-2 leading-7 text-[#35556f]">
              Mark a topic after you have verified the details. A completed list records what you checked. Your plan,
              Medicare, or benefits administrator can confirm your specific coverage.
            </p>
            <ul className="mt-5 grid gap-4">
              {topics.map(({ id, title, questions, source, route, sourceLabel }) => (
                <li key={id} className="rounded-2xl border border-[#d6e3ee] bg-white px-5 py-4 print:break-inside-avoid print:px-3 print:py-2">
                  <h3 className="text-xl font-bold">{title}</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 leading-7 text-[#35556f] print:leading-snug">
                    {questions.map((question) => <li key={question}>{question}</li>)}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold print:min-h-0">
                      <input
                        type="checkbox"
                        className="size-5 accent-[#0f766e]"
                        checked={reviewed.includes(id)}
                        onChange={(event) => setReviewed((previous) => event.target.checked
                          ? [...previous, id]
                          : previous.filter((topic) => topic !== id))}
                      />
                      {title} reviewed
                    </label>
                    {route
                      ? <Link to={route} className="text-link print:hidden">{sourceLabel}</Link>
                      : <a href={source} rel="noreferrer" className="text-link print:hidden">{sourceLabel}</a>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3 print:hidden">
              <button type="button" onClick={() => window.print()} className="action-link action-link--primary">Print my checklist</button>
              <button type="button" onClick={clearChecklist} className="action-link action-link--secondary">Start over</button>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
