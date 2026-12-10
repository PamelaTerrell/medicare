import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="editorial-page">
      <header className="editorial-hero">
        <div className="layout-width">
          <h1 className="page-title">Page not found</h1>
          <p>Check the address or choose where you’d like to go.</p>
          <div className="action-row">
            <Link className="action-link action-link--primary" to="/">Return to the homepage</Link>
            <Link className="action-link action-link--secondary" to="/report-an-insurance-concern">Find official help</Link>
          </div>
        </div>
      </header>
    </main>
  );
}
