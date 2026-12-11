import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const navigation = [
  { to: "/check-before-you-switch", label: "Check an ad" },
  { to: "/original-medicare-vs-medicare-advantage", label: "Compare coverage" },
  { to: "/medicare-costs", label: "Medicare costs" },
  { to: "/report-an-insurance-concern", label: "Get help" },
];

export function SiteHeader() {
  const { pathname } = useLocation();
  const menu = useRef(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current !== pathname && menu.current) menu.current.open = false;
    previousPath.current = pathname;
  }, [pathname]);

  function closeOnEscape(event) {
    if (event.key === "Escape" && menu.current.open) {
      menu.current.open = false;
      menu.current.querySelector("summary").focus();
    }
  }

  return (
    <header className="site-masthead print:hidden">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="independence-strip">
        Independent education by Stabile USA. No government affiliation.
      </div>
      <div className="site-masthead__inner layout-width">
        <Link className="site-brand" to="/">
          <span className="site-brand__mark" aria-hidden="true" />
          <span>Medicare <span className="site-brand__name-accent">Before You Switch</span></span>
        </Link>
        <nav className="site-desktop-nav" aria-label="Main">
          {navigation.map(({ to, label }) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
        </nav>
        <details className="site-mobile-nav" ref={menu} onKeyDown={closeOnEscape}>
          <summary>Menu</summary>
          <nav aria-label="Main">
            {navigation.map(({ to, label }) => (
              <NavLink key={to} to={to} onClick={() => {
                menu.current.open = false;
                if (pathname === to) menu.current.querySelector("summary").focus();
              }}>{label}</NavLink>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}

export function RouteFocus() {
  const { pathname, hash } = useLocation();
  const previousLocation = useRef({ pathname, hash: "" });

  useEffect(() => {
    const changedPath = previousLocation.current.pathname !== pathname;
    const changedHash = previousLocation.current.hash !== hash;
    previousLocation.current = { pathname, hash };
    if (!changedPath && !changedHash) return;

    const destination = hash && document.getElementById(hash.slice(1));
    if (destination) {
      if (!destination.hasAttribute("tabindex")) destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
      destination.scrollIntoView();
      return;
    }
    if (changedPath) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [hash, pathname]);

  return null;
}

export function SiteFooter() {
  return (
    <footer className="site-footer print:hidden">
      <div className="layout-width site-footer__inner">
        <div>
          <Link className="site-brand site-brand--footer" to="/">
            <span className="site-brand__mark" aria-hidden="true" />
            <span>Medicare Before You Switch</span>
          </Link>
          <p>Free, independent education published by Stabile USA, created by Pamela J. Terrell.</p>
        </div>
        <nav aria-label="About the site" className="site-footer__links">
          <Link to="/#topics">Explore the guides</Link>
          <Link to="/#disclaimer">About this site</Link>
          <Link to="/privacy-and-editorial">Privacy and sources</Link>
          <Link to="/fraud-and-benefits-protection">Fraud and Benefits Protection Center</Link>
          <Link to="/#support">Support this project</Link>
        </nav>
      </div>
    </footer>
  );
}
