import { reviewMessage } from "../../src/lib/checker.js";
import { officialResources } from "../../src/data/officialResources.js";

const makeFinding = (title, guidance, href) => ({ title, guidance, source: { label: "Official guidance", href } });
export const catalog = Object.freeze({
  "card-replacement": makeFinding("Medicare card replacement claim", "If the message was unexpected, stop replying. To get a replacement, use your secure Medicare account or call Medicare yourself.", officialResources.medicareCard),
  "personal-information": makeFinding("Request for private information", "Use an independently verified contact before sharing numbers, codes, or financial information.", officialResources.medicareFraud),
  "enrollment": makeFinding("Possible unexpected plan change", "Call Medicare to confirm enrollment and ask about available correction options.", officialResources.enrollmentExceptions),
  "government": makeFinding("Government identity or endorsement claim", "Verify the sender through a number you found independently. Caller ID and logos can be copied.", officialResources.medicareMarketing),
  "suspicious-sign-in": makeFinding("Unexpected sign-in or verification request", "Leave the link or attachment unopened. Open the organization’s official website independently.", "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams"),
  "payment-pressure": makeFinding("Request for a hard-to-reverse payment", "Pause and verify the request. Contact your payment provider promptly if you already paid.", officialResources.ftcRecovery),
  "unexpected-charges": makeFinding("Possible charge for a service you did not get", "Compare your records with the plan statement. If a charge remains unexplained, contact Medicare or Senior Medicare Patrol.", officialResources.medicareFraud),
  "retiree-coverage": makeFinding("Existing coverage could be affected", "Ask your benefits administrator in writing before changing employer or retiree coverage.", "https://www.medicare.gov/basics/get-started-with-medicare/medicare-basics/working-past-65/retiree-insurance"),
});

const masks = [
  ["web address", /\b(?:https?:\/\/|hxxps?(?::|\[:\])\/\/|www\.)[^\s<>"“”]+|\b(?:[a-z0-9-]+\.)+(?:com|org|net|gov|edu|info|biz|co|io|invalid|test)(?:\/[^\s<>"“”]*)?/giu],
  ["email", /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu],
  ["identifier", /\b\d[A-Z][A-Z0-9]\d\s*-?\s*[A-Z][A-Z0-9]\d\s*-?\s*[A-Z]{2}\d{2}\b/giu],
  ["number", /\b(?:\+?\d[\s()./-]*){5,}\d\b/gu],
  ["address", /\b\d{1,6}\s+(?:[\p{L}-]+\s+){1,5}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|boulevard|blvd)\b\.?/giu],
  ["private detail", /\b(?:password|passcode|security code|verification code|medical record number|routing number|medicare number|ssn)\s*[:=]\s*[^\s,;]+/giu],
];

export const textLimit = 2400;
export function redact(value) {
  let text = value.slice(0, textLimit).normalize("NFKC").replace(/[\p{Cf}\u0000-\u0008\u000B\u000C\u000E-\u001F]/gu, "");
  const changes = {};
  // Remove email first so a domain match cannot leave behind the local part.
  for (const [label, pattern] of [masks[1], masks[0], ...masks.slice(2)]) {
    text = text.replace(pattern, () => {
      changes[label] = (changes[label] ?? 0) + 1;
      return `[removed ${label}]`;
    });
  }
  return { text, changes };
}

export function checkedPayload(text, consent) {
  if (consent !== true || !text.trim() || text.length > textLimit || redact(text).text !== text) return null;
  return Object.freeze({ mode: "redacted-text", text });
}

const normalize = (text) => text.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "");
const protective = /\b(?:never|do not|don't|did not|no comparta|no envie|nunca|jamais)\b.{0,28}\b(?:send|provide|share|click|pay|give|tell|comparta|envie|de|compartilhe|informe)\b/;
const education = /\b(?:example of a scam|fraud awareness|scam alert|training example|ejemplo de estafa|exemple d.escroquerie|exemplo de golpe)\b/;
const solicitation = /\b(?:send|read|reply|give|provide|tell|text|enter|type|confirm|verify|need|share|envi\w*|dig\w*|diga|informe|mand\w*|proporcione|transmettez|envoyez|communiquez)\b/;
const patterns = {
  "card-replacement": [/\b(?:medicare|red white and blue)\b.{0,46}\b(?:card|identification)\b|\b(?:tarjeta|carte|cartao)\b.{0,32}\bmedicare\b/, /\b(?:recalled|withdrawn|void|deactivated|expires?|expired|no longer (?:valid|works)|new version|substitu\w*|expir\w*|caduc\w*|invalid\w*|desativ\w*|renouvel\w*)\b/],
  "personal-information": [solicitation, /\b(?:digits|characters|letters and numbers|number|numero|numeros|code|codigo|identifi\w*)\b.{0,60}\b(?:card|cartao|carte|tarjeta|beneficiar\w*|medicare|ssa|bank|banco|seguro social)\b|\b(?:one time|verification|security) (?:code|passcode)\b|\b(?:bank|account|routing|medicare) (?:number|digits|code|id)\b/],
  enrollment: [/\b(?:changed|moved|switched|inscri\w*|fili\w*|matricul\w*|cambiar\w*|cambio|cancelled|terminated|new insurance card|new plan card)\b/, /\b(?:never signed|never agreed|did not authorize|without (?:my|your) consent|only asked for|sin (?:mi|su) permiso|sin (?:firmar|autorizacion)|sem (?:permissao|consentimento)|nunca (?:assinei|autorizei))\b/],
  "government": [/\b(?:calling|representing|i work for|on behalf of|ligando|je vous appelle)\b/, /\b(?:medicare department|medicare office|social security office|federal benefits|medicare|seguro social)\b/],
  "suspicious-sign-in": [/\b(?:qr code|scan the code|click here|tap the link|sign in|login|app link|clique|cliquez|enlace)\b/, /\b(?:benefits|beneficios|account|cuenta|conta|compte|medicare|coverage)\b/, /\b(?:reactivat\w*|restore|suspended|unlock|verify|confirm|activar|verific\w*|actualiz\w*|encerr\w*|valid\w*)\b/],
  "payment-pressure": [/\b(?:gift cards?|bitcoin|crypto\w*|wire|pix|tarjetas? de regalo|cartoes? presente)\b/, /\b(?:fee|pay|send|charge|pagar|tarifa|envie|transfira)\b/],
  "unexpected-charges": [/\b(?:statement|summary notice|plan bill|claims?|charges?|billed|invoice|fatura|cobr\w*)\b/, /\b(?:not (?:mine|receive|order|recognize)|never (?:received|ordered|saw|visited)|unfamiliar|unknown|nao (?:recebi|solicitei))\b/],
  "retiree-coverage": [/\b(?:employer|union|retiree|spouse.s|former employer)\b/, /\b(?:switch|drop|replace|change|cancel|move)\w*\b/, /\b(?:automatic|guarantee|keep|lose|affect|carry over|end)\w*\b/],
};

function excerpts(value) {
  return value.split(/(?<=[.!?;\n])\s+|\n|[,—]\s*(?=(?:but|however|pero|mas)\b)/i)
    .map(part => part.trim()).filter(Boolean);
}

function isContextMatch(id, input) {
  const text = normalize(input);
  if (protective.test(text) || education.test(text) ||
    /\b(?:to avoid scams|to report fraud|can i|how (?:do|can) i)\b/.test(text)) return false;
  if (id === "card-replacement" && /\b(?:i (?:requested|ordered|printed)|no (?:ha|se|esta)|not (?:recalled|expired|expiring)|never expires)\b/.test(text)) return false;
  return patterns[id].every(pattern => pattern.test(text));
}

export function contextResponse(value) {
  const chunks = excerpts(value);
  const scopes = [...chunks, ...chunks.slice(0, -1).map((part, i) => {
    const start = value.indexOf(part);
    const end = value.indexOf(chunks[i + 1], start + part.length);
    return start >= 0 && end >= 0 ? value.slice(start, end + chunks[i + 1].length) : "";
  })];
  return { observations: Object.keys(catalog).flatMap(id => {
    const quote = scopes.find(part => part.length >= 12 && part.length <= 420 && isContextMatch(id, part));
    return quote ? [{ id, quote }] : [];
  }).slice(0, 5) };
}

export function guardedObservations(raw, text) {
  if (!raw || Object.keys(raw).length !== 1 || !Array.isArray(raw.observations) || raw.observations.length > 5) return [];
  const matches = new Map();
  for (const item of raw.observations) {
    if (!item || Object.keys(item).length !== 2 || !Object.hasOwn(catalog, item.id) ||
      typeof item.quote !== "string" || item.quote.length < 12 || item.quote.length > 420 ||
      !text.includes(item.quote) || protective.test(normalize(item.quote)) || education.test(normalize(item.quote))) continue;
    matches.set(item.id, { id: item.id, category: "warning", priority: true, ...catalog[item.id] });
  }
  return [...matches.values()];
}

export function reviewContext(value) {
  const content = redact(value).text;
  return [...new Map([
    ...reviewMessage(value),
    ...guardedObservations(contextResponse(content), content),
  ].map(finding => [finding.id, finding])).values()];
}

export const observationSchema = {
  type: "object",
  properties: { observations: { type: "array", maxItems: 5, items: {
    type: "object",
    properties: { id: { type: "string", enum: Object.keys(catalog) }, quote: { type: "string" } },
    required: ["id", "quote"], additionalProperties: false,
  } } },
  required: ["observations"], additionalProperties: false,
};
