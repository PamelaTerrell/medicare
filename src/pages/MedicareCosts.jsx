import { Link } from "react-router-dom";
import {
  formatMedicareAmount,
  medicareCostGroups,
  medicareCosts,
} from "../data/medicareCosts.js";
import { useMedicareCoverage } from "../lib/useMedicareCoverage.js";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
const formatDate = (date) => dateFormat.format(new Date(date));
const resourceLink = "text-[#1d4ed8] underline underline-offset-4";
const years = new Intl.ListFormat("en-US").format(medicareCosts.map(({ year }) => String(year)));

function CostTable({ group, current, upcoming }) {
  return (
    <section id={group.id} className="scroll-mt-6">
      <h2 className="text-2xl font-bold text-[#16324f] sm:text-3xl">{group.title}</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-[#35536a]">{group.introduction}</p>
      <div className="mt-5 rounded-2xl border border-[#cfe0ee] bg-white">
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">{group.title} costs by coverage year</caption>
          <thead className="bg-[#eef7ff] text-[#16324f]">
            <tr>
              <th scope="col" className="w-[46%] p-3 sm:p-5">Cost</th>
              {medicareCosts.map(({ year }) => (
                <th key={year} scope="col" className="p-3 sm:p-5">
                  {year}
                  {current?.year === year && <span className="block text-xs font-medium sm:text-sm">Current</span>}
                  {upcoming?.year === year && <span className="block text-xs font-medium sm:text-sm">Upcoming</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.costs.map(({ key, label, unit, explanation }) => (
              <tr key={key} className="border-t border-[#cfe0ee] align-top">
                <th scope="row" className="p-3 font-semibold leading-snug text-[#16324f] sm:p-5">
                  {label}
                  <span className="mt-1 block text-xs font-normal leading-relaxed text-[#52677a] sm:text-sm">
                    {explanation}
                  </span>
                </th>
                {medicareCosts.map(({ year, amounts }) => (
                  <td key={year} className="p-3 font-bold tabular-nums text-[#16324f] sm:p-5">
                    {formatMedicareAmount(amounts[key])}
                    {Number.isFinite(amounts[key]) && (
                      <span className="mt-1 block text-xs font-normal leading-relaxed text-[#52677a] sm:text-sm">{unit}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function MedicareCosts() {
  const coverage = useMedicareCoverage();
  const { current, upcoming } = coverage ?? {};

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#f5f9fc] text-[#16324f]">
      <header className="border-b border-[#cfe0ee] bg-[#eef7ff]">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#115e59]">Plan comparison</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Medicare costs by year</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#35536a]">
            Compare standard Medicare costs and federal limits for {years}.
            Use your plan’s documents to check what you’ll actually pay.
          </p>
          <div className="mt-6 max-w-3xl rounded-xl border border-[#cfe0ee] bg-white p-5 leading-relaxed">
            {!coverage ? (
              <p>
                Each column applies from January 1 through December 31 of its labeled year.{" "}
                Check <a className={resourceLink} href="https://www.medicare.gov/basics/costs/medicare-costs">Medicare.gov for current costs</a>.
              </p>
            ) : current ? (
              <p>
                <strong>{current.year} is the current coverage year.</strong>{" "}
                These figures apply through <time dateTime={current.endDate}>{formatDate(current.endDate)}</time>.
              </p>
            ) : (
              <p>
                <strong>Current-year figures are pending verification here.</strong>{" "}
                Check <a className={resourceLink} href="https://www.medicare.gov/basics/costs/medicare-costs">Medicare.gov for current costs</a>.
              </p>
            )}
            {upcoming && (
              <p className="mt-2">
                <strong>{upcoming.year} figures take effect</strong>{" "}
                <time dateTime={upcoming.effectiveDate}>{formatDate(upcoming.effectiveDate)}</time>.
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-12 px-5 py-10 sm:px-8 sm:py-14">
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {medicareCostGroups.map(({ id, title }) => (
              <li key={id}><a className={resourceLink} href={`#${id}`}>{title}</a></li>
            ))}
            <li><a className={resourceLink} href="#cost-sources">Official sources</a></li>
          </ul>
        </nav>

        <div className="grid gap-5 sm:grid-cols-2">
          <article className="rounded-2xl border border-[#cfe0ee] bg-white p-5">
            <h2 className="text-xl font-bold">Medical bills</h2>
            <p className="mt-2 leading-relaxed text-[#35536a]">
              Original Medicare has no annual limit of its own for Part A and Part B costs.
              Other coverage, such as Medigap, Medicaid, or employer coverage, may help pay them.
              Medicare Advantage plans have a yearly medical out-of-pocket limit.
            </p>
          </article>
          <article className="rounded-2xl border border-[#cfe0ee] bg-white p-5">
            <h2 className="text-xl font-bold">Prescription bills</h2>
            <p className="mt-2 leading-relaxed text-[#35536a]">
              The Part D limit applies to covered prescriptions under Part D whether your drug coverage
              is a standalone plan or included in Medicare Advantage. Medicare Advantage medical limits
              apply separately to covered Part A and Part B services.
            </p>
          </article>
        </div>

        {medicareCostGroups.map((group) => <CostTable key={group.id} group={group} current={current} upcoming={upcoming} />)}

        <section className="rounded-2xl border border-[#cfe0ee] bg-white p-6">
          <h2 className="text-2xl font-bold">Get help with costs</h2>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            State Medicare Savings Programs may help with Part A or B premiums and, in some cases,
            medical cost sharing. The Qualified Medicare Beneficiary (QMB) program also protects
            eligible people from providers billing them for Medicare-covered deductibles, coinsurance,
            and copays. SLMB and QI help pay Part B premiums. QDWI helps pay Part A premiums for certain
            people with disabilities who return to work.
          </p>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            Extra Help helps pay Part D costs. People with Medicare automatically qualify if they have
            full Medicaid benefits, get state help paying Part B premiums through QMB, SLMB, or QI,
            or receive Supplemental Security Income. Others can apply through Social Security.
            Check the agencies’ current standards. Dollar income limits for 2027 Medicare Savings Programs
            and Extra Help are pending verification here.
          </p>
          <ul className="mt-4 grid gap-3">
            <li><a className={resourceLink} href="https://www.medicare.gov/basics/costs/help/medicare-savings-programs">Medicare Savings Programs</a></li>
            <li><a className={resourceLink} href="https://www.medicare.gov/basics/costs/help/drug-costs">Who qualifies for Extra Help</a></li>
            <li><a className={resourceLink} href="https://www.ssa.gov/medicare/part-d-extra-help">Social Security’s Extra Help information</a></li>
            <li><a className={resourceLink} href="https://www.cms.gov/files/document/cy2027-lis-resource-limits-memo-g-pdf.pdf">CMS’s 2027 Extra Help resources and cost-sharing memo (PDF)</a></li>
            <li><a className={resourceLink} href="https://www.medicare.gov/plan-compare/">Medicare Plan Finder for exact plan costs</a></li>
          </ul>
          <h3 className="mt-7 text-xl font-bold">If you have Medicare and Medicaid</h3>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            Full dual eligibility means you qualify for Medicare and full Medicaid benefits. Partial dual
            eligibility can mean help with Medicare premiums or cost sharing through a Medicare Savings
            Program without full Medicaid. What’s covered depends on your eligibility category and state.
          </p>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            Dual Eligible Special Needs Plans are a type of Medicare Advantage plan. Beginning in 2027,
            certain plans limit new enrollment to people who are enrolled in, or are signing up for,
            an affiliated Medicaid managed care plan. Check your Medicaid eligibility and the plan’s
            exact criteria before changing either coverage.
          </p>
          <p className="mt-3">
            <a className={resourceLink} href="https://www.medicaid.gov/medicaid/eligibility-policy/seniors-medicare-and-medicaid-enrollees">Medicaid help for Medicare enrollees</a>
            {" · "}
            <a className={resourceLink} href="https://www.cms.gov/medicare/medicaid-coordination/about/dsnps">CMS guidance on Dual Eligible Special Needs Plans</a>
          </p>
        </section>

        <section id="cost-sources" className="scroll-mt-6">
          <h2 className="text-2xl font-bold">Official sources</h2>
          <p className="mt-3 leading-relaxed text-[#35536a]">
            Last reviewed <time dateTime="2026-12-10">{formatDate("2026-12-10")}</time>.
            For the highest permitted Medicare Advantage medical limits, see Tables 1 and 3 of the
            MOOP Limits worksheet in each CMS workbook.
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {medicareCosts.map(({ year, sources }) => (
              <div key={year}>
                <h3 className="text-lg font-bold">{year} publications</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5">
                  {sources.map(({ href, label, publishedOn }) => (
                    <li key={label}>
                      <a className={resourceLink} href={href}>{label}</a>{" "}
                      <span className="text-sm text-[#52677a]">
                        (<time dateTime={publishedOn}>{formatDate(publishedOn)}</time>)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <ul className="mt-5 list-disc space-y-2 pl-5">
            <li><a className={resourceLink} href="https://www.medicare.gov/basics/costs/medicare-costs">Medicare.gov costs and coverage explanations</a></li>
            <li><a className={resourceLink} href="https://www.medicare.gov/publications/10050-medicare-and-you.pdf">Medicare &amp; You handbook (PDF)</a></li>
          </ul>
        </section>

        <p className="border-t border-[#cfe0ee] pt-6 text-sm leading-relaxed text-[#52677a]">
          Independent education from Stabile USA. For the practical coverage differences,{" "}
          <Link className={resourceLink} to="/original-medicare-vs-medicare-advantage">compare Original Medicare and Medicare Advantage</Link>.
        </p>
      </div>
    </main>
  );
}
