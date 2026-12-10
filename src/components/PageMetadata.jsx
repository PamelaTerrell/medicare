import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPageMetadata } from "../data/siteRoutes.js";

export default function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description, canonical } = getPageMetadata(pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonical ?? "");
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", canonical ? "index, follow, max-image-preview:large" : "noindex, follow");

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const link = canonicalLink ?? document.head.appendChild(document.createElement("link"));
      link.rel = "canonical";
      link.href = canonical;
    } else {
      canonicalLink?.remove();
    }
  }, [pathname]);

  return null;
}
