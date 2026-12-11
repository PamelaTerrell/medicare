import { Link } from "react-router-dom";

export default function PrivacyAndEditorial() {
  return (
    <main id="main-content" tabIndex={-1} className="editorial-page">
      <header className="editorial-hero">
        <div className="layout-width">
          <h1 className="page-title">Privacy and editorial standards</h1>
          <p>How Stabile USA handles tool inputs, verifies Medicare information, and supports this independent educational project.</p>
        </div>
      </header>

      <div className="layout-width editorial-article">
        <div className="editorial-article__body">
          <section id="privacy">
            <h2 className="section-title">What stays in your browser</h2>
            <p>The ad checker processes your text and sender details in the open page. The switching checklist uses selections you make in the page. The tools do not send these inputs to a server or save them in site storage. Clear the tool or close the page to discard the entries. Keep Medicare numbers, passwords, private links, and medical or financial details out of the tools.</p>
            <p>The site has no registration or advertising trackers. Hosting infrastructure may process standard connection information needed to serve pages. Your browser may keep history or a copy you choose to print or save.</p>
          </section>

          <section id="traffic-measurement">
            <h2 className="section-title">Aggregate homepage traffic</h2>
            <p>We use Vercel Web Analytics to count visits that start on the homepage. The counter sends a fixed homepage address without query parameters or referrers. The counter runs separately from the tools and does not receive checker entries, submitted websites, results, or checklist answers. It skips counting when your browser signals Global Privacy Control or Do Not Track.</p>
            <p>Vercel uses standard connection and browser information to estimate aggregate traffic, device types, and general location. The counter does not set analytics cookies. <a className="text-link" href="https://vercel.com/docs/analytics/privacy-policy" rel="noreferrer">Read Vercel’s Web Analytics privacy information</a>.</p>
          </section>

          <section id="external-links">
            <h2 className="section-title">External links and optional contributions</h2>
            <p>Official resources and the voluntary contribution option open external services. Those services have their own privacy practices. Stripe handles payment details on its site when you choose to contribute. Educational guides and tools stay free to use.</p>
          </section>

          <section id="editorial">
            <h2 className="section-title">How we verify coverage information</h2>
            <p>We use Medicare.gov, CMS, and other authoritative sources for federal coverage information. We identify the coverage year and effective date for verified annual amounts. Plan rules and state protections vary. Review your plan documents and official program guidance before changing coverage. We correct verified errors in the affected guides and date the review when the underlying information is rechecked.</p>
            <p>Stabile USA created the site for general education and consumer protection. It is independent of government agencies and insurance carriers. Coverage, eligibility, and enrollment decisions rest with the responsible agency, payer, or plan.</p>
            <ul className="editorial-list">
              <li><Link className="text-link" to="/medicare-costs">View annual costs and their official sources</Link></li>
              <li><Link className="text-link" to="/report-an-insurance-concern">Find official Medicare and consumer-protection resources</Link></li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
