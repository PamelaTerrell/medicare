import { readFile } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const configuration = JSON.parse(await readFile(new URL("./vercel.json", import.meta.url), "utf8"));
const headerRules = configuration.headers.map(({ source, headers }) => ({
  path: new RegExp(`^${source}$`),
  headers,
}));

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? "mpa" : "spa",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "static-404-preview",
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const { pathname } = new URL(req.url, "http://localhost");
          for (const rule of headerRules) {
            if (!rule.path.test(pathname)) continue;
            for (const { key, value } of rule.headers) res.setHeader(key, value);
          }
          next();
        });

        return () => {
          server.middlewares.use(async (req, res, next) => {
            if (!["GET", "HEAD"].includes(req.method) || !req.headers.accept?.includes("text/html")) {
              next();
              return;
            }
            const path = new URL(req.url, "http://localhost").pathname;
            // Vite's HTML fallback resolves each generated clean URL before this hook.
            if (path.endsWith(".html")) {
              next();
              return;
            }
            const page = await readFile(new URL("./dist/404.html", import.meta.url));
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.statusCode = 404;
            res.end(req.method === "HEAD" ? undefined : page);
          });
        };
      },
    },
  ],
}));
