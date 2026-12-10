import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import { loadSitePage } from "./data/siteRoutes.js";

export async function renderPage(pathname) {
  const initialRoute = await loadSitePage(pathname);
  return renderToString(
    <StaticRouter location={pathname}>
      <App initialRoute={initialRoute} />
    </StaticRouter>,
  );
}
