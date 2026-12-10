import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import PageMetadata from "./components/PageMetadata.jsx";
import { loadSitePage } from "./data/siteRoutes.js";

loadSitePage(window.location.pathname).then((initialRoute) => {
  const root = document.getElementById("root");
  const application = (
    <StrictMode>
      <BrowserRouter>
        <PageMetadata />
        <App initialRoute={initialRoute} />
      </BrowserRouter>
    </StrictMode>
  );
  if (root.children.length > 0) {
    hydrateRoot(root, application);
  } else {
    createRoot(root).render(application);
  }
}).catch(() => {
  document.getElementById("interactive-load-error").hidden = false;
});
