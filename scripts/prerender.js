import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { getPageMetadata, siteName, siteOrigin, siteRoutes } from "../src/data/siteRoutes.js";

const dist = new URL("../dist/", import.meta.url);
const template = await readFile(new URL("index.html", dist), "utf8");

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function pageHead(path) {
  const { title, description, canonical } = getPageMetadata(path);
  const escapedTitle = escapeHtml(title);
  const escapedDescription = escapeHtml(description);
  const socialImage = `${siteOrigin}/share-card.png`;

  if (!canonical) {
    return `<title>${escapedTitle}</title>
    <meta name="description" content="${escapedDescription}" />
    <meta name="robots" content="noindex, follow" />`;
  }

  const linkedData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteOrigin}/#publisher`,
        name: "Stabile USA",
        url: "https://stabileusa.com/",
        founder: { "@type": "Person", name: "Pamela J. Terrell" },
      },
      {
        "@type": "WebSite",
        "@id": `${siteOrigin}/#website`,
        name: siteName,
        url: `${siteOrigin}/`,
        inLanguage: "en-US",
        publisher: { "@id": `${siteOrigin}/#publisher` },
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: "en-US",
        isPartOf: { "@id": `${siteOrigin}/#website` },
        publisher: { "@id": `${siteOrigin}/#publisher` },
      },
    ],
  };

  return `<title>${escapedTitle}</title>
    <meta name="description" content="${escapedDescription}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${siteName}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:title" content="${escapedTitle}" />
    <meta property="og:description" content="${escapedDescription}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${socialImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Medicare Before You Switch, independent education from Stabile USA" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapedTitle}" />
    <meta name="twitter:description" content="${escapedDescription}" />
    <meta name="twitter:image" content="${socialImage}" />
    <script type="application/ld+json">${JSON.stringify(linkedData).replaceAll("<", "\\u003c")}</script>`;
}

const server = await createServer({
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});

try {
  const { renderPage } = await server.ssrLoadModule("/src/prerender.jsx");
  const paths = Object.keys(siteRoutes);
  for (const path of [...paths, "/404"]) {
    const content = await renderPage(path);
    if (path !== "/404" && !content.includes("<h1")) {
      throw new Error(`No prerendered heading for ${path}`);
    }
    const page = template.replace("<!-- page-metadata -->", () => pageHead(path))
      .replace("<!-- page-content -->", () => content);
    const filename = path === "/" ? "index.html" : `${path.slice(1)}.html`;
    await writeFile(new URL(filename, dist), page);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${siteOrigin}${path}</loc></url>`).join("\n")}\n</urlset>\n`;
  await writeFile(new URL("sitemap.xml", dist), sitemap);
  await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`);
  console.log(`Prerendered ${paths.length} routes and a 404 page.`);
} finally {
  await server.close();
}
