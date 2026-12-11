import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const dependencyRoot = process.env.OCR_DEPENDENCIES ?? "/private/tmp/medicare-advanced/ocr-deps/node_modules";
const files = new Map([
  ["/", [new URL("./index.html", import.meta.url), "text/html"]],
  ["/scanner.mjs", [new URL("./scanner.mjs", import.meta.url), "text/javascript"]],
  ["/preprocess.mjs", [new URL("./preprocess.mjs", import.meta.url), "text/javascript"]],
  ["/shared-style.css", [new URL("../threat-intelligence/style.css", import.meta.url), "text/css"]],
  ["/vendor/tesseract.min.js", [join(dependencyRoot, "tesseract.js/dist/tesseract.min.js"), "text/javascript"]],
  ["/vendor/worker.min.js", [join(dependencyRoot, "tesseract.js/dist/worker.min.js"), "text/javascript"]],
  ["/language/eng.traineddata.gz", [join(dependencyRoot, "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz"), "application/gzip"]],
]);
for (const variant of ["lstm", "simd-lstm", "relaxedsimd-lstm"]) {
  const name = `tesseract-core-${variant}.wasm.js`;
  files.set("/core/" + name, [join(dependencyRoot, "tesseract.js-core", name), "text/javascript"]);
}

export const policy = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; style-src 'self'; img-src blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export async function serveOcr(port = 0) {
  const checker = fileURLToPath(new URL("../../src/lib/checker.js", import.meta.url));
  const generated = await build({ configFile: false, logLevel: "silent", build: {
    write: false, lib: { entry: checker, formats: ["es"], fileName: () => "analysis.mjs" },
  } });
  const code = generated[0].output.find(({ type }) => type === "chunk").code;
  const requests = [];
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    requests.push({ method: req.method, path, query: req.url.includes("?") });
    const file = files.get(path);
    if (req.method === "GET" && path === "/analysis.mjs") {
      return res.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff" }).end(code);
    }
    if (req.method !== "GET" || !file) return res.writeHead(404).end();
    try {
      const body = await readFile(file[0]);
      return res.writeHead(200, { "Content-Type": file[1], "Content-Security-Policy": policy, "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" }).end(body);
    } catch {
      return res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { server, origin: "http://127.0.0.1:" + server.address().port, requests };
}

if (process.argv[1]?.endsWith("/serve.mjs")) {
  const { origin } = await serveOcr(4174);
  console.log(origin);
}
