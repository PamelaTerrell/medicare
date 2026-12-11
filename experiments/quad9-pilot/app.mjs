import { reviewMessage, reviewWebsite } from "../../src/lib/checker.js";
import { fixtures, lookupFixture } from "./dns.mjs";

const outcomes = {
  blocked: "Quad9 returned a block for this test hostname. Use a contact you find independently. This does not establish fraud.",
  resolved: "Quad9 resolved this test hostname and returned no block for the lookup. This does not establish that the website, any of its pages, or the sender is legitimate.",
  nonexistent: "Quad9 reported that this test hostname does not exist. Check the address with an independent source.",
  "no-address": "Quad9 returned no IPv4 address for this test hostname. This is not a reputation verdict.",
  "resolver-failure": "Quad9 could not resolve or verify this test hostname. Use the private checker and verify independently.",
  timeout: "The Quad9 check took too long. Use the private checker and verify independently.",
  unavailable: "The Quad9 check was unavailable. Use the private checker and verify independently.",
};
const element = id => document.getElementById(id);
const select = element("sample");
const consent = element("consent");
const check = element("check");
const cancel = element("cancel");
const remote = element("remote-result");
const limit = 6;
let attempts = 0;
let running;

for (const [id, { label }] of Object.entries(fixtures)) {
  if (id !== "blocked") select.add(new Option(label, id));
}

function updateButtons() {
  consent.disabled = Boolean(running) || attempts >= limit;
  check.disabled = consent.disabled || !consent.checked;
  cancel.hidden = !running;
}

function cancelPending() {
  running?.abort();
  running = null;
  consent.checked = false;
  updateButtons();
}

function showExample() {
  cancelPending();
  const { host, message } = fixtures[select.value];
  element("name").textContent = host;
  element("sample-message").textContent = message;
  const findings = [...reviewMessage(message), ...reviewWebsite(host).findings];
  const local = element("local-result");
  local.replaceChildren();
  if (!findings.length) local.textContent = "No pattern was identified in the local check. Verify independently before acting.";
  for (const finding of findings) {
    const heading = document.createElement("h3");
    const guidance = document.createElement("p");
    heading.textContent = finding.title;
    guidance.textContent = finding.guidance;
    local.append(heading, guidance);
  }
  remote.textContent = attempts >= limit ? "The demo limit is reached for this tab. The private checker is still available." : "No lookup run for this example.";
}

select.addEventListener("change", showExample);
consent.addEventListener("change", updateButtons);
cancel.addEventListener("click", () => {
  cancelPending();
  remote.textContent = "Check cancelled. The private checker remains available.";
  select.focus();
});
check.addEventListener("click", async () => {
  if (running || !consent.checked || attempts >= limit) return;
  const fixture = select.value;
  const controller = new AbortController();
  running = controller;
  attempts++;
  consent.checked = false;
  updateButtons();
  remote.textContent = "Checking the selected hostname with Quad9.";
  cancel.focus();
  const result = await lookupFixture(fixture, fixtures[fixture].host, fetch,
    AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]));
  if (running !== controller) return;
  const restoreFocus = document.activeElement === cancel;
  running = null;
  updateButtons();
  if (restoreFocus) (consent.disabled ? select : consent).focus();
  remote.textContent = outcomes[result] ?? outcomes.unavailable;
  if (attempts >= limit) remote.append(" The demo limit is reached for this tab.");
});
showExample();
