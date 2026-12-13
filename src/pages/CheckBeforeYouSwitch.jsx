import { useInteractiveReady } from "../lib/useInteractiveReady.js";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { officialResources } from "../data/officialResources.js";
import {
  messageLimit,
  officialCheckerLinks,
  reviewMessage,
  reviewSender,
  reviewWebsite,
  sourceQuestions,
  sourceTypes,
  websiteLimit,
} from "../lib/checker.js";
import { classifyFinding, coverageTopics, findingLabels, reviewCoverage } from "../lib/phase2Checks.js";

const emptyReview = {
  message: "",
  website: "",
  sourceType: "Not sure",
  companyName: "",
  phone: "",
  ...Object.fromEntries(sourceQuestions.map(({ id }) => [id, "not-sure"])),
};

const fieldStyle =
  "mt-2 w-full rounded-xl border border-[#64748b] bg-white px-4 py-3 text-base text-[#16324f] placeholder:text-[#526b80] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]";
const linkStyle = "font-semibold text-[#1746a2] underline underline-offset-4";
const buttonStyle =
  "inline-flex min-h-12 items-center justify-center rounded-xl border border-[#52748d] bg-white px-5 py-3 text-center font-semibold text-[#16324f] hover:bg-[#eef6fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]";
const primaryButton = "border-[#1746a2] bg-[#1746a2] text-white hover:bg-[#16324f]";
const panelStyle = "rounded-3xl border border-[#cbdce9] bg-white p-5 sm:p-8";
const headingStyle = "text-2xl font-bold tracking-tight text-[#16324f]";

export default function CheckBeforeYouSwitch() {
  const isReady = useInteractiveReady();
  const [values, setValues] = useState(emptyReview);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("");
  const [selectedCoverage, setSelectedCoverage] = useState([]);
  const messageRef = useRef(null);
  const resultsHeadingRef = useRef(null);

  const websiteReview = reviewWebsite(values.website);
  const websiteFindings = websiteReview.findings.some(({ id }) => id === "website-private-host")
    ? websiteReview.findings.filter(({ id }) => id !== "website-structure")
    : websiteReview.findings;
  const findingsById = new Map(
    [...reviewMessage(values.message), ...reviewSender(values), ...websiteFindings, ...reviewCoverage(selectedCoverage)].map(
      (finding) => [finding.id, classifyFinding(finding)]
    )
  );
  const findings = [...findingsById.values()].sort((first, second) =>
    Number(Boolean(second.priority)) - Number(Boolean(first.priority))
  );
  const questions = [...new Set(findings.map(({ question }) => question).filter(Boolean))];
  const needsImmediateAction = findings.some(({ priority }) => priority);
  const checkedWebsite = Boolean(values.website.trim());
  const onlyWebsiteFindings = findings.every(({ id }) => id.startsWith("website-"));
  const hasInput = selectedCoverage.length > 0 || Object.entries(values).some(([field, value]) =>
    value.trim() && value !== emptyReview[field]
  );
  const invalidWebsite = submitted && websiteReview.malformed;

  function update(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (submitted) setStatus("Results updated for the current entries.");
  }

  function showResults() {
    setSubmitted(true);
    setStatus(
      websiteReview.malformed
        ? "The website address could not be read. Other checks are shown below."
        : findings.length === 0
          ? "Review complete. Use the independent verification steps before acting."
          : `Review complete. ${findings.length} ${findings.length === 1 ? "finding" : "findings"} to review.`
    );
    resultsHeadingRef.current.focus({ preventScroll: true });
    // Instant scrolling honors the browser’s reduced-motion preference.
    resultsHeadingRef.current.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function clear() {
    setValues(emptyReview);
    setSelectedCoverage([]);
    setSubmitted(false);
    setStatus("Entries and results cleared.");
    messageRef.current.focus({ preventScroll: true });
    messageRef.current.scrollIntoView({ block: "center", behavior: "instant" });
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-[#f5f9fc] text-[#16324f] print:bg-white">
      <section className="bg-[#16324f] text-white print:hidden">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Check Before You Switch</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#e3eef7]">
            Review a suspicious Medicare or insurance ad, call, email, or text. See what to verify
            before sharing information or changing coverage.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a href="#tool" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">Start a private check</a>
            <Link to="/already-shared-information" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">
              I already shared information
            </Link>
            <Link to="/fraud-and-benefits-protection" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">
              Fraud and Benefits Protection Center
            </Link>
          </div>
        </div>
      </section>

      <nav aria-label="On this page" className="guide-nav mx-auto flex max-w-6xl flex-wrap gap-x-6 px-5 py-3 text-sm sm:px-8 print:hidden">
        <a href="#tool" className={linkStyle}>Use the checker</a>
        <a href="#results" className={linkStyle}>Results</a>
        <a href="#public-checks" className={linkStyle}>Official resources</a>
        <a href="#disclaimer" className={linkStyle}>About this tool</a>
      </nav>

      <div className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 print:px-0 print:pb-0">
        <section id="tool" aria-labelledby="tool-heading" className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] print:hidden">
          <aside aria-labelledby="pause-heading" className="rounded-3xl border border-[#b9d8d4] bg-[#eaf7f5] p-5 leading-7">
            <h2 id="pause-heading" className="text-xl font-bold">Pause and verify</h2>
            <p className="mt-3">
              For an unexpected call, hang up and call a trusted number. Use Medicare’s published number
              or the number on insurance documents you already have.
            </p>
            <a href={officialResources.medicare.tel} className={`${linkStyle} mt-3 inline-flex min-h-11 items-center`}>Call 1-800-MEDICARE</a>
            <Link to="/phone-safety-card" className={`${linkStyle} mt-2 block`}>Print a safety card for your phone</Link>
          </aside>

          <div className={panelStyle}>
            <h2 id="tool-heading" className={headingStyle}>Enter what you want to check</h2>
            <div id="checker-privacy" className="mt-5 rounded-2xl border border-[#d6ad55] bg-[#fffaeb] p-4 text-base leading-7 text-[#66420c]">
              <p className="font-bold">Keep personal information out of these fields.</p>
              <p>
                Leave out Medicare numbers, Social Security numbers, bank account details, passwords,
                private medical information, and URLs with access tokens or other private details.
                The checker reads your entries in this tab without sending, logging, or saving them.
              </p>
            </div>
            <label htmlFor="checker-message" className="mt-6 block font-bold">Advertisement wording</label>
            <p id="checker-message-help" className="mt-1 text-sm leading-6 text-[#415a70]">
              Paste or describe only the suspicious wording from a call, ad, email, or text. The checker recognizes warning patterns in English and some Spanish and Portuguese wording. You can enter up to 6,000 characters.
            </p>
            <textarea
              disabled={!isReady}
              id="checker-message"
              ref={messageRef}
              value={values.message}
              onChange={(event) => update("message", event.target.value)}
              aria-describedby="checker-privacy checker-message-help"
              maxLength={messageLimit}
              rows={6}
              className={`min-h-36 resize-y ${fieldStyle}`}
              autoComplete="off"
              spellCheck={false}
              placeholder="Example: Call now to get a replacement Medicare card."
            />

            <label htmlFor="checker-website" className="mt-6 block font-bold">Website shown <span className="font-normal">(optional)</span></label>
            <p id="checker-website-help" className="mt-1 text-sm leading-6 text-[#415a70]">
              Type only the public name, such as example.org. Leave out anything after the hostname.
            </p>
            <input
              disabled={!isReady}
              id="checker-website"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              inputMode="url"
              maxLength={websiteLimit}
              className={fieldStyle}
              aria-describedby={`checker-privacy checker-website-help${invalidWebsite ? " checker-website-error" : ""}`}
              aria-invalid={invalidWebsite || undefined}
              value={values.website}
              onChange={(event) => update("website", event.target.value)}
            />
            {invalidWebsite && (
              <p id="checker-website-error" className="mt-2 font-semibold text-[#891438]">
                Enter a complete public hostname, such as example.org, or leave the field blank.
              </p>
            )}

            <details className="mt-6 rounded-2xl border border-[#cbdce9] p-4">
              <summary className="cursor-pointer rounded font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]">
                Add details about the sender <span className="font-normal">(optional)</span>
              </summary>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <label className="block font-semibold">
                  Where did you see or hear it?
                  <select disabled={!isReady} className={fieldStyle} value={values.sourceType} onChange={(event) => update("sourceType", event.target.value)}>
                    {sourceTypes.map((source) => <option key={source}>{source}</option>)}
                  </select>
                </label>
                <label className="block font-semibold">
                  Company name shown
                  <input
                    disabled={!isReady}
                    value={values.companyName}
                    onChange={(event) => update("companyName", event.target.value)}
                    maxLength={100}
                    autoComplete="off"
                    aria-describedby="checker-privacy"
                    className={fieldStyle}
                  />
                </label>
                <label className="block font-semibold">
                  Public phone number in the ad
                  <input
                    disabled={!isReady}
                    type="tel"
                    value={values.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    maxLength={32}
                    autoComplete="off"
                    aria-describedby="checker-privacy"
                    className={fieldStyle}
                  />
                </label>
                {sourceQuestions.map(({ id, label }) => (
                  <label key={id} className="block font-semibold">
                    {label}
                    <select disabled={!isReady} className={fieldStyle} value={values[id]} onChange={(event) => update(id, event.target.value)}>
                      <option value="not-sure">Not sure</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                ))}
              </div>
            </details>

            <details id="coverage" className="mt-6 scroll-mt-24 rounded-2xl border border-[#cbdce9] p-4">
              <summary className="cursor-pointer rounded font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]">
                Check the coverage you want to protect <span className="font-normal">(optional)</span>
              </summary>
              <fieldset className="mt-4 space-y-2">
                <legend className="mb-2 leading-7 text-[#415a70]">Select any coverage or assistance you want to ask about before switching.</legend>
                {coverageTopics.map(({ id, label }) => (
                  <label key={id} className="flex min-h-11 items-center gap-3">
                    <input
                      type="checkbox"
                      disabled={!isReady}
                      checked={selectedCoverage.includes(id)}
                      className="size-5 shrink-0 accent-[#1746a2]"
                      onChange={({ target }) => {
                        setSelectedCoverage((previous) => target.checked ? [...previous, id] : previous.filter((value) => value !== id));
                        if (submitted) setStatus("Results updated for the current entries.");
                      }}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
            </details>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={`${buttonStyle} ${primaryButton} disabled:opacity-55`} disabled={!isReady || !hasInput} onClick={showResults}>
                View Results on Page
              </button>
              <button type="button" className={buttonStyle} disabled={!isReady} onClick={clear}>Clear</button>
            </div>
            <p role="status" aria-atomic="true" className="sr-only">{status}</p>
          </div>
        </section>

        <section id="results" aria-labelledby="checker-results-title" className={`${panelStyle} mt-8 scroll-mt-24 print:mt-0 print:border-0 print:p-0`}>
          <p className="mb-2 hidden text-sm font-semibold print:block">Medicare Before You Switch · Stabile USA</p>
          <h2
            id="checker-results-title"
            ref={resultsHeadingRef}
            tabIndex={-1}
            className={`${headingStyle} scroll-mt-24 rounded focus:outline-2 focus:outline-offset-4 focus:outline-[#1746a2]`}
          >
            What to verify
          </h2>
          <p className="mt-2 max-w-3xl leading-7 text-[#415a70]">
            This checker can miss impersonation and unauthorized plan changes. It cannot confirm who contacted you, what you qualify for, or whether a website is safe. It checks website structure without visiting the address or using a reputation database.
          </p>
          {!hasInput && (
            <p className="mt-5 rounded-xl bg-[#eef6fc] p-4">Fill in the tool above to begin.</p>
          )}

          {hasInput && (
            <>
              <p className="mt-5 rounded-xl bg-[#eef6fc] p-4 leading-7">
                {needsImmediateAction
                  ? "Pause before responding. Use independently verified contact information."
                  : findings.length === 0
                    ? "The checker found no matching patterns. It can miss scams, including indirect requests for your Medicare number. Verify the source and the offer independently before acting."
                    : checkedWebsite && onlyWebsiteFindings
                      ? "Find the organization’s website or phone number independently before signing in or sharing information."
                      : "Confirm the offer with the exact plan documents or an independent Medicare resource before acting."}
              </p>
              {checkedWebsite && (
                <p className="mt-3 leading-7 text-[#415a70]">
                  Website check: This tool reviewed the address itself. It did not access the site or check a live list of reported threats.
                </p>
              )}
              {needsImmediateAction && (
                <a href={officialResources.medicare.tel} className={`${linkStyle} mt-2 inline-flex min-h-11 items-center`}>
                  Call 1-800-MEDICARE to verify
                </a>
              )}
              {findings.length > 0 && (
                <div className="mt-5 grid gap-4 md:grid-cols-2 print:block">
                  {findings.map((finding) => (
                    <article key={finding.id} className={`rounded-2xl border p-4 print:mb-4 print:break-inside-avoid ${finding.priority ? "border-[#e5afa9] bg-[#fff6f6]" : "border-[#cbdce9] bg-white"}`}>
                      <p className="mb-1 text-sm font-semibold text-[#415a70]">{findingLabels[finding.category]}</p>
                      <h3 className="text-lg font-bold">{finding.title}</h3>
                      <p className="mt-2 leading-7 text-[#415a70]">{finding.guidance}</p>
                      {finding.source && <a href={finding.source.href} className={`${linkStyle} mt-3 inline-block`}>{finding.source.label}</a>}
                      {finding.id === "personal-information" && (
                        <Link to="/already-shared-information" className={`${linkStyle} mt-3 block`}>What to do after sharing information</Link>
                      )}
                      {finding.id === "enrollment" && (
                        <Link to="/already-shared-information#unauthorized-enrollment" className={`${linkStyle} mt-3 block`}>Steps after an unexpected plan change</Link>
                      )}
                    </article>
                  ))}
                </div>
              )}
              {questions.length > 0 && (
                <div className="mt-6 print:break-inside-avoid">
                  <h3 className="text-lg font-bold">Questions to ask before switching</h3>
                  <ul className="mt-2 list-disc space-y-2 pl-6 leading-7 text-[#415a70]">
                    {questions.map((question) => <li key={question}>{question}</li>)}
                  </ul>
                </div>
              )}
              <button type="button" className={`${buttonStyle} mt-6 print:hidden`} onClick={() => window.print()}>
                Print Results
              </button>
            </>
          )}
        </section>

        <section id="public-checks" aria-labelledby="checker-links-title" className={`${panelStyle} mt-8 scroll-mt-24 print:mt-4 print:border-0 print:p-0`}>
          <h2 id="checker-links-title" className={headingStyle}>Verify with an independent source</h2>
          <p className="mt-2 max-w-3xl leading-7 text-[#415a70]">
            These links open the agencies’ public pages. Your entries are not included in any link.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 print:block">
            {officialCheckerLinks.map(({ href, label }) => (
              <li key={href}><a href={href} className={`${linkStyle} inline-flex min-h-11 items-center print:min-h-0`}>{label}</a></li>
            ))}
            <li><Link to="/report-an-insurance-concern" className={`${linkStyle} inline-flex min-h-11 items-center print:min-h-0`}>Find the right reporting contact</Link></li>
          </ul>
        </section>

        <section id="disclaimer" aria-labelledby="checker-disclaimer-title" className="mt-8 scroll-mt-24 rounded-2xl border border-[#cbdce9] bg-[#eef6fc] p-5 print:mt-4 print:border-0 print:bg-white print:p-0">
          <h2 id="checker-disclaimer-title" className="text-xl font-bold">About this tool</h2>
          <p className="mt-2 max-w-3xl leading-7 text-[#415a70]">
            This independent educational tool looks for patterns in wording and website names. It
            does not visit the entered address, inspect its content, or determine whether an
            offer is safe or true. Contact Medicare, your plan, or your benefits administrator
            using a source you trust before changing coverage.
          </p>
        </section>
      </div>
    </main>
  );
}
