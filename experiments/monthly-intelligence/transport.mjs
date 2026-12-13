import { request } from "node:https";

const paths = new Map([
  ["webrisk.googleapis.com", "/v1/uris:search"],
  ["api.anthropic.com", "/v1/messages"],
  ["generativelanguage.googleapis.com", "/v1beta/models/gemini-3.5-flash-lite:generateContent"],
  ["api.openai.com", "/v1/responses"],
]);

export function sendOnce(spec, httpsRequest) {
  if (!httpsRequest || httpsRequest === request) throw new Error("Live research disabled");
  const url = new URL(spec.url);
  if (url.protocol !== "https:" || url.port || url.username || url.password || url.hash
    || paths.get(url.hostname) !== url.pathname || (url.hostname !== "webrisk.googleapis.com" && url.search)) {
    throw new Error("Unexpected provider destination");
  }

  return new Promise(resolve => {
    const started = performance.now();
    const finish = (state, extra = {}) => resolve({ state, ms: Math.round(performance.now() - started), ...extra });
    const req = httpsRequest(url, {
      agent: false,
      method: spec.options.method ?? "GET",
      signal: AbortSignal.timeout(18_000),
      headers: { ...spec.options.headers, connection: "close" },
    }, response => {
      const status = response.statusCode;
      // No redirects, pooling, SDK retries, fallback host, or target-site connections.
      if (status !== 200) {
        response.destroy();
        finish("http-error", { status });
        return;
      }
      const chunks = [];
      let size = 0;
      response.on("error", () => finish("unavailable"));
      response.on("aborted", () => finish("unavailable"));
      response.on("data", chunk => {
        size += chunk.length;
        if (size > 256 * 1024) {
          finish("oversize");
          response.destroy();
        } else {
          chunks.push(chunk);
        }
      });
      response.once("end", () => {
        try {
          finish("reply", { body: JSON.parse(Buffer.concat(chunks).toString("utf8")) });
        } catch {
          finish("unavailable");
        }
      });
    });
    req.once("error", () => finish("unavailable"));
    req.end(spec.options.body);
  });
}
