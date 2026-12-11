import { createFeed, matchAddress } from "./reputation.mjs";
import { demoCases, fixtureFeed, fixtureTime } from "./fixtures.mjs";

const form = document.querySelector("form");
const address = document.querySelector("#address");
const example = document.querySelector("#example");
const expiry = document.querySelector("#expired");
const findings = document.querySelector("#findings");
const headings = {
  invalid: "The address could not be read",
  credentials: "Address matching skipped",
  unavailable: "The fictional feed is expired or unavailable",
  "synthetic-exact": "Exact match in the fictional demonstration feed",
  "synthetic-host": "Hostname appears in the fictional demonstration feed",
  "prefix-only": "Hash prefix overlaps without a full match",
  "no-synthetic-match": "No match in this fictional demonstration feed",
};
const explanations = {
  invalid: "Enter a full public website name or choose a fictional example.",
  credentials: "There may be sign-in details in the address. Enter only a public website name.",
  unavailable: "An expired or missing feed provides no current evidence.",
  "synthetic-exact": "This result demonstrates an exact address match. The feed contains fictional entries only.",
  "synthetic-host": "A hostname-level entry applies to the name. This example makes no claim about an individual page.",
  "prefix-only": "A short hash match can occur by coincidence. The full address hash did not match.",
  "no-synthetic-match": "A list may miss an address or an individual page. Verify the organization independently.",
};

function paragraph(text) {
  const element = document.createElement("p");
  element.textContent = text;
  return element;
}

function render({ status, cautions }) {
  const title = document.createElement("strong");
  title.textContent = headings[status];
  const list = document.createElement("ul");
  for (const caution of cautions) {
    const item = document.createElement("li");
    item.textContent = caution;
    list.append(item);
  }
  findings.replaceChildren(title, paragraph(explanations[status]));
  if (list.childElementCount) findings.append(list);
}

try {
  const feed = await createFeed(fixtureFeed);
  const expiredTime = Date.parse(fixtureFeed.expiresAt);
  let revision = 0;
  for (const [index, { label }] of demoCases.entries()) example.add(new Option(label, String(index)));
  example.addEventListener("change", () => {
    revision++;
    findings.replaceChildren(paragraph("Choose Check address to review this entry."));
    if (example.value) address.value = demoCases[Number(example.value)].value;
  });
  address.addEventListener("input", () => {
    revision++;
    example.value = "";
    findings.replaceChildren(paragraph("Choose Check address to review this entry."));
  });
  expiry.addEventListener("change", () => {
    revision++;
    findings.replaceChildren(paragraph("Choose Check address to review the feed status."));
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const request = ++revision;
    try {
      const result = await matchAddress(address.value, feed, expiry.checked ? expiredTime : fixtureTime);
      if (request !== revision) return;
      render(result);
      document.querySelector("#results").focus();
    } catch {
      if (request !== revision) return;
      render({ status: "unavailable", cautions: [] });
    }
  });
  document.querySelector("#clear").addEventListener("click", () => {
    revision++;
    form.reset();
    findings.replaceChildren(paragraph("Entries and results cleared."));
    address.focus();
  });
  for (const field of form.querySelectorAll("[disabled]")) field.disabled = false;
} catch {
  document.querySelector("#load-error").hidden = false;
}
