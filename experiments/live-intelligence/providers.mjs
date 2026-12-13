import { prompt, schema } from "./protocol.mjs";

const maxOutput = 700;
const maxRequestBytes = 8192;
const maxResponseBytes = 256 * 1024;
const anchor = "https://webrisk.googleapis.com/v1/uris:search";
const demoUri = "http://testsafebrowsing.appspot.com/s/malware.html";
export const webRiskCases = Object.freeze([
  Object.freeze({ id: "documented-malware", uri: demoUri, expectation: "provider-documented positive example" }),
  Object.freeze({ id: "same-host-https-root", uri: "https://testsafebrowsing.appspot.com/", expectation: "compare hostname-only projection" }),
  Object.freeze({ id: "same-host-http-root", uri: "http://testsafebrowsing.appspot.com/", expectation: "separate scheme from path" }),
  Object.freeze({ id: "same-host-https-path", uri: "https://testsafebrowsing.appspot.com/s/malware.html", expectation: "separate scheme from path" }),
  Object.freeze({ id: "reserved-negative", uri: "https://example.com/", expectation: "negative control" }),
  Object.freeze({ id: "official-negative", uri: "https://www.medicare.gov/", expectation: "negative control" }),
]);

export const providers = Object.freeze({
  claude: { env: "ANTHROPIC_API_KEY", model: "claude-haiku-5-5", reserve: 1, input: 0.10, output: 0.50 },
  gemini: { env: "GEMINI_API_KEY", model: "gemini-3.5-flash-lite", reserve: 18, input: 0.30, output: 2.50 },
  openai: { env: "OPENAI_API_KEY", model: "gpt-5.4-mini-2026-03-17", reserve: 3, input: 0.75, output: 4.50 },
  webrisk: { env: "GOOGLE_WEB_RISK_API_KEY", reserve: 1 },
});

const types = ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"];
export function webRiskRequest(fixture, key) {
  if (!webRiskCases.includes(fixture)) throw new Error("Unknown Lookup fixture");
  const url = new URL(anchor);
  url.searchParams.set("uri", fixture.uri);
  for (const type of types) url.searchParams.append("threatTypes", type);
  return { url, options: { headers: { "x-goog-api-key": key } } };
}

export function parseLookup(data, now = Date.now()) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return { state: "unavailable" };
  if (Object.keys(data).length === 0) return { state: "no-match" };
  const threat = data.threat;
  const expiry = Date.parse(threat?.expireTime);
  if (!Array.isArray(threat?.threatTypes) || !threat.threatTypes.length || threat.threatTypes.some(type => !types.includes(type))
    || !Number.isFinite(expiry) || expiry <= now) return { state: "unavailable" };
  return { state: "match", types: [...new Set(threat.threatTypes)], expires: new Date(expiry).toISOString() };
}

export function modelRequest(name, text, key) {
  const { model } = providers[name];
  const headers = { "Content-Type": "application/json" };
  let url, body;
  switch (name) {
    case "claude":
      url = "https://api.anthropic.com/v1/messages";
      headers["x-api-key"] = key;
      headers["anthropic-version"] = "2023-06-01";
      body = { model, system: prompt, messages: [{ role: "user", content: text }], max_tokens: maxOutput,
        output_config: { format: { type: "json_schema", schema } } };
      break;
    case "gemini":
      url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
      headers["x-goog-api-key"] = key;
      body = { systemInstruction: { parts: [{ text: prompt }] }, contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: { candidateCount: 1, maxOutputTokens: maxOutput, thinkingConfig: { thinkingLevel: "MINIMAL" },
          responseMimeType: "application/json", responseJsonSchema: schema } };
      break;
    case "openai":
      url = "https://api.openai.com/v1/responses";
      headers.Authorization = "Bearer " + key;
      body = { model, store: false, instructions: prompt, input: [{ role: "user", content: text }],
        reasoning: { effort: "none" }, max_output_tokens: maxOutput,
        text: { format: { name: "medicare_signals", type: "json_schema", strict: true, schema } } };
      break;
    default: throw new Error("Unknown model provider");
  }
  const request = JSON.stringify(body);
  if (Buffer.byteLength(request) > maxRequestBytes) throw new Error("Request exceeds frozen byte limit");
  return { url, options: { method: "POST", headers, body: request } };
}

const positiveInteger = (value) => Number.isSafeInteger(value) && value >= 0;
export function parseModel(name, response) {
  let input, output, JSONText, complete, observedModel;
  switch (name) {
    case "claude":
      input = response.usage?.input_tokens;
      output = response.usage?.output_tokens;
      JSONText = response.content?.find?.(({ type }) => type === "text")?.text;
      complete = response.stop_reason === "end_turn";
      observedModel = response.model;
      break;
    case "gemini":
      input = response.usageMetadata?.promptTokenCount;
      output = (response.usageMetadata?.candidatesTokenCount ?? 0) + (response.usageMetadata?.thoughtsTokenCount ?? 0);
      JSONText = response.candidates?.[0]?.content?.parts?.find?.(item => !item.thought)?.text;
      complete = response.candidates?.[0]?.finishReason === "STOP";
      observedModel = response.modelVersion;
      break;
    case "openai":
      input = response.usage?.input_tokens;
      output = response.usage?.output_tokens;
      JSONText = response.output?.find?.(({ type }) => type === "message")?.content?.find?.(({ type }) => type === "output_text")?.text;
      complete = response.status === "completed";
      observedModel = response.model;
      break;
  }
  const prices = providers[name];
  const model = typeof observedModel === "string" && /^[a-z0-9.-]{1,80}$/i.test(observedModel) ? observedModel : null;
  const usage = positiveInteger(input) && positiveInteger(output)
    ? { input, output, estimatedUSD: (input * prices.input + output * prices.output) / 1_000_000 } : null;
  let raw = null;
  if (complete && typeof JSONText === "string") {
    try { raw = JSON.parse(JSONText); } catch { /* malformed structured output */ }
  }
  return { raw, complete, model, usage };
}

export async function send(request, transport) {
  if (!transport || transport === globalThis.fetch) throw new Error("Live research disabled");
  const start = performance.now();
  const latency = () => Math.round(performance.now() - start);
  try {
    const response = await transport(request.url, { ...request.options, redirect: "error", signal: AbortSignal.timeout(18_000) });
    if (!response.ok) {
      await response.body?.cancel();
      return { state: "http-error", status: response.status, ms: latency() };
    }
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxResponseBytes) {
        await reader.cancel();
        return { state: "oversize", ms: latency() };
      }
      chunks.push(value);
    }
    return { state: "reply", body: JSON.parse(Buffer.concat(chunks)), ms: latency() };
  } catch {
    return { state: "unavailable", ms: latency() };
  }
}
