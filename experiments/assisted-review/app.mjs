import { reviewMessage } from "../../src/lib/checker.js";
import { checkedPayload, contextResponse, guardedObservations, redact } from "./review.mjs";

const samples = {
  card: "Your Medicare card expires tonight. Send the code that just arrived on your phone. Call 202-555-0198 or visit https://example.invalid/check?code=fictional.",
  spanish: "Escanee el enlace para activar su cuenta de Medicare. Envíe su número de Medicare a muestra@example.invalid.",
  benefits: "Switch to our Medicare plan today. Your former employer coverage will carry over automatically. Call 202-555-0165.",
};
const get = (id) => document.getElementById(id);
const input = get("message");
const reviewed = get("reviewed");
const consent = get("consent");
const optional = get("optional");
const status = get("review-status");
const assist = get("assist");

function render(target, findings) {
  target.replaceChildren();
  if (!findings.length) {
    target.textContent = "No pattern was identified. Verify the message independently before acting.";
    return;
  }
  for (const finding of findings) {
    const item = document.createElement("article");
    const title = document.createElement("h3");
    const guidance = document.createElement("p");
    title.textContent = finding.title;
    guidance.textContent = finding.guidance;
    item.append(title, guidance);
    if (finding.source) {
      const link = document.createElement("a");
      link.href = finding.source.href;
      link.textContent = finding.source.label;
      item.append(link);
    }
    target.append(item);
  }
}

function revokeConsent() {
  consent.checked = false;
  assist.disabled = true;
  get("assist-results").replaceChildren();
}

function clearReview() {
  reviewed.value = "";
  optional.hidden = true;
  status.textContent = "";
  revokeConsent();
}

function chooseSample() {
  input.value = samples[get("sample").value];
  clearReview();
  get("quick-results").replaceChildren();
}

get("sample").addEventListener("change", chooseSample);
input.addEventListener("input", () => {
  clearReview();
  get("quick-results").replaceChildren();
});
get("quick").addEventListener("click", () => render(get("quick-results"), reviewMessage(input.value)));
get("prepare").addEventListener("click", () => {
  const prepared = redact(input.value);
  reviewed.value = prepared.text;
  revokeConsent();
  optional.hidden = false;
  status.textContent = Object.keys(prepared.changes).length
    ? "Some details were removed. Review the remaining wording."
    : "Review the wording for private details.";
  reviewed.focus();
});
reviewed.addEventListener("input", () => {
  revokeConsent();
  status.textContent = "The wording changed. Review it again before continuing.";
});
consent.addEventListener("change", () => { assist.disabled = !consent.checked; });
assist.addEventListener("click", () => {
  const payload = checkedPayload(reviewed.value, consent.checked);
  revokeConsent();
  if (!payload) {
    status.textContent = "Remove remaining detectable private details and review the text again.";
    return;
  }
  status.textContent = "Simulation complete. These are additional patterns to verify independently.";
  render(get("assist-results"), guardedObservations(contextResponse(payload.text), payload.text));
});
get("cancel").addEventListener("click", () => {
  clearReview();
  get("prepare").focus();
});
chooseSample();
