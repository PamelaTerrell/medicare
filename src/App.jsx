import { lazy, Suspense, useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import RouteErrorBoundary from "./components/RouteErrorBoundary.jsx";
import { RouteFocus, SiteFooter, SiteHeader } from "./components/SiteNavigation.jsx";
import { loadNotFound, siteRoutes } from "./data/siteRoutes.js";

const lazyRoutes = Object.entries(siteRoutes).map(([path, { load }]) => [path, lazy(load)]);
const NotFound = lazy(loadNotFound);

export default function App({ initialRoute }) {
  const { pathname } = useLocation();
  const countedVisit = useRef(false);
  const MissingPage = initialRoute.path === null ? initialRoute.Page : NotFound;

  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      initialRoute.path !== "/" ||
      pathname !== "/" ||
      countedVisit.current ||
      navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === "1"
    ) {
      return;
    }
    countedVisit.current = true;

    const counter = document.createElement("iframe");
    counter.hidden = true;
    counter.title = "Aggregate homepage traffic";
    counter.setAttribute("sandbox", "allow-scripts");
    counter.referrerPolicy = "no-referrer";
    counter.src = "/traffic-counter";
    document.body.append(counter);
    return () => counter.remove();
  }, [initialRoute.path, pathname]);

  return (
    <>
      <SiteHeader />
      <Suspense fallback={<main id="main-content" className="layout-width py-12" role="status">Loading page…</main>}>
        <RouteErrorBoundary key={pathname}>
          <Routes>
            {lazyRoutes.map(([path, LazyPage]) => {
              const Page = path === initialRoute.path ? initialRoute.Page : LazyPage;
              return <Route key={path} path={path} caseSensitive element={<Page />} />;
            })}
            <Route path="*" element={<MissingPage />} />
          </Routes>
        </RouteErrorBoundary>
        <RouteFocus />
      </Suspense>
      <SiteFooter />
    </>
  );
}
