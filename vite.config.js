import { readFile } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const configuration = JSON.parse(await readFile(new URL("./vercel.json", import.meta.url), "utf8"));
const securityHeaders = Object.fromEntries(configuration.headers[0].headers.map(({ key, value }) => [key, value]));

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? "mpa" : "spa",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "static-404-preview",
      configurePreviewServer(server) {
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
            for (const [key, value] of Object.entries(securityHeaders)) res.setHeader(key, value);
            res.statusCode = 404;
            res.end(req.method === "HEAD" ? undefined : page);
          });
        };
      },
    },
  ],
  preview: { headers: securityHeaders },
}));
