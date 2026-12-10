import { useInteractiveReady } from "../lib/useInteractiveReady.js";
import { Link } from "react-router-dom";
import { officialResources } from "../data/officialResources.js";

const contactSpaces = ["My trusted person", "My benefits office or SHIP counselor"];

export default function PhoneSafetyCard() {
  const isReady = useInteractiveReady();
  return (
    <main id="main-content" tabIndex={-1} className="phone-safety-page">
      <div className="layout-width phone-card-layout">
        <div className="phone-card-actions print:hidden">
          <button type="button" disabled={!isReady} onClick={() => window.print()} className="action-link action-link--primary">Print this card</button>
          <span>Keep it beside the phone.</span>
          <Link className="text-link" to="/practice-a-suspicious-call">Practice what to say</Link>
        </div>

        <article className="phone-card" aria-labelledby="phone-card-title">
          <header className="phone-card__header">
            <p className="phone-card__purpose">Phone safety card</p>
            <h1 id="phone-card-title">STOP. DO NOT RUSH.</h1>
            <p>You can hang up and verify before making a Medicare or insurance decision.</p>
          </header>

          <div className="phone-card__two-columns phone-card__steps">
            <section>
              <h2>Keep this information private</h2>
              <ul>
                <li>Medicare and Social Security numbers</li>
                <li>Bank or credit card information</li>
                <li>Passwords or verification codes</li>
                <li>Permission to enroll before you verify</li>
              </ul>
            </section>
            <section>
              <h2>What to say</h2>
              <blockquote>“I do not make insurance decisions during incoming calls. I will verify this independently.”</blockquote>
              <p>Hang up. Call a trusted number you find yourself.</p>
            </section>
          </div>

          <section className="phone-card__section">
            <h2>Official numbers</h2>
            <ul className="phone-card__two-columns phone-card__numbers">
              {[officialResources.medicare, officialResources.seniorMedicarePatrol].map(({ label, tel, phone }) => (
                <li key={tel}>
                  <span>{label}</span>
                  <a className="text-link" href={tel}>{phone}</a>
                </li>
              ))}
            </ul>
          </section>

          <section className="phone-card__section">
            <h2>People I trust</h2>
            <div className="phone-card__two-columns phone-card__trusted">
              {contactSpaces.map((label) => (
                <div key={label}>
                  <h3>{label}</h3>
                  <p className="phone-card__write-in">Name</p>
                  <p className="phone-card__write-in">Phone</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="phone-card__credit">MedicareBeforeYouSwitch.com · Independent education by Stabile USA. No government affiliation.</footer>
        </article>
      </div>
    </main>
  );
}
