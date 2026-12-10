import { useInteractiveReady } from "../lib/useInteractiveReady.js";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

const scenarios = [
  {
    id: "card",
    label: "A replacement Medicare card",
    quote: "This is the Medicare card office. A new card is ready for you. Read the number off your old card so I can send it today.",
    choices: [
      { text: "Read the card number so the caller can send the replacement.", feedback: "Keep your number private. An unsolicited request for it is a reason to end the call." },
      { text: "End the call and contact Medicare independently.", correct: true, feedback: "Ending the call gives you time to verify the request. Medicare can tell you how to order a replacement card through its official channels." },
    ],
    source: "https://www.medicare.gov/basics/get-started-with-medicare/using-medicare/your-medicare-card",
    sourceLabel: "Official Medicare card guidance",
  },
  {
    id: "benefit",
    label: "A grocery card with a deadline",
    quote: "We can give you a grocery card if you sign up now. The offer ends tonight. We only need your Medicare number to start.",
    choices: [
      { text: "Pause and check the exact plan and benefit independently.", correct: true, feedback: "Good next step. Details can depend on your plan, area, and eligibility. Ask for the exact plan and coverage year, then verify through Medicare or SHIP." },
      { text: "Start the enrollment now so I can keep the offer.", feedback: "You can end the call and take time to verify the plan. Before any enrollment, check your doctors, prescriptions, costs, current benefits, and whether the extra applies to you." },
    ],
    source: "https://www.medicare.gov/health-drug-plans/health-plans/your-coverage-options/plan-marketing-rules",
    sourceLabel: "Official Medicare marketing rules",
  },
  {
    id: "enrollment",
    label: "An enrollment you did not request",
    quote: "Your Medicare plan change is almost done. Read back the verification code we sent, and we can finish the switch.",
    choices: [
      { text: "Give the code to find out which plan it is.", feedback: "Keep the code private. End the call. Medicare can help you check whether an enrollment request was made and what options you have if it was unauthorized." },
      { text: "Keep the code private and call 1-800-MEDICARE from a trusted number.", correct: true, feedback: "Yes. Ask whether a change was submitted, when coverage would start, and how to correct an unauthorized change. Save the call details and any confirmation messages." },
    ],
    source: "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/joining-a-plan/special-enrollment-periods",
    sourceLabel: "Medicare Special Enrollment Periods",
  },
];

export default function SuspiciousCallPractice() {
  const isReady = useInteractiveReady();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [choiceIndex, setChoiceIndex] = useState(null);
  const headingRef = useRef(null);
  const feedbackRef = useRef(null);
  const scenario = scenarios[scenarioIndex];
  const chosen = choiceIndex === null ? null : scenario.choices[choiceIndex];

  function selectScenario(index) {
    setScenarioIndex(index);
    setChoiceIndex(null);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-[#f5f9fc] text-[#16324f]">
      <header className="border-b border-[#d6e3ee] bg-[#eef7ff]">
        <div className="layout-width py-12 sm:py-16">
          <h1 className="page-title">Practice a suspicious Medicare call</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#35556f]">
            Try three short examples. Pick what you would say or do, then see what to check. You can
            practice with a family member or on your own.
          </p>
        </div>
      </header>
      <div className="layout-width py-10">
        <div className="max-w-4xl rounded-3xl border border-[#d6e3ee] bg-white p-6 shadow-sm sm:p-8">
          <nav aria-label="Practice calls" className="mb-7 flex flex-wrap gap-2">
            {scenarios.map(({ id, label }, index) => (
              <button
                key={id}
                type="button"
                disabled={!isReady}
                aria-current={index === scenarioIndex ? "step" : undefined}
                onClick={() => selectScenario(index)}
                className={`action-link ${index === scenarioIndex ? "action-link--primary" : "action-link--secondary"}`}
              >
                {label}
              </button>
            ))}
          </nav>
          <section aria-labelledby="call-title">
            <h2 id="call-title" ref={headingRef} tabIndex={-1} className="section-title">{scenario.label}</h2>
            <blockquote className="mt-4 rounded-2xl border-l-4 border-[#0f766e] bg-[#eff8f5] p-5 text-lg leading-8">
              <p>“{scenario.quote}”</p>
            </blockquote>
            <h3 className="mt-7 text-xl font-bold">What would you do?</h3>
            <ul className="mt-3 grid gap-3">
              {scenario.choices.map((choice, index) => (
                <li key={choice.text}>
                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={() => {
                      setChoiceIndex(index);
                      requestAnimationFrame(() => feedbackRef.current?.focus());
                    }}
                    aria-pressed={index === choiceIndex}
                    className="min-h-12 w-full rounded-xl border border-[#7795aa] p-4 text-left font-semibold text-[#16324f] hover:bg-[#eef7ff] aria-pressed:border-[#0f766e] aria-pressed:bg-[#ecfdf5]"
                  >
                    {choice.text}
                  </button>
                </li>
              ))}
            </ul>
            {chosen && (
              <div className="mt-6 rounded-2xl bg-[#eef7ff] p-5">
                <h3 ref={feedbackRef} tabIndex={-1} className="text-xl font-bold">
                  {chosen.correct ? "A safer next step" : "What you could do instead"}
                </h3>
                <p className="mt-2 leading-7 text-[#35556f]">{chosen.feedback}</p>
                <a className="text-link mt-3 inline-block" href={scenario.source} rel="noreferrer">
                  {scenario.sourceLabel}
                </a>
              </div>
            )}
          </section>
        </div>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link className="action-link action-link--primary" to="/phone-safety-card">Print the Phone Safety Card</Link>
          <Link className="action-link action-link--secondary" to="/already-shared-information">I already shared information</Link>
        </div>
      </div>
    </main>
  );
}
