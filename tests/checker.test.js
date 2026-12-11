import assert from "node:assert/strict";
import { test } from "node:test";
import { messageLimit, reviewMessage, reviewSender, reviewWebsite, websiteLimit } from "../src/lib/checker.js";

const messageIds = (text) => reviewMessage(text).map(({ id }) => id);
const websiteIds = (text) => reviewWebsite(text).findings.map(({ id }) => id);

test("matches high-risk card, identity, and enrollment wording with varied punctuation", () => {
  const cases = [
    ["Call today to receive a replacement Medicare card.", "card-replacement"],
    ["Please send your Medicare-number now.", "personal-information"],
    ["Send your S.S.N.", "personal-information"],
    ["Enter your social-security number before midnight.", "personal-information"],
    ["Confirm your bank’s ROUTING—NUMBER.", "personal-information"],
    ["To finish registration, your bank account number is required.", "personal-information"],
    ["We switched your plan without your permission.", "enrollment"],
    ["I was signed up for a plan without my consent.", "enrollment"],
    ["This is Medicare — an official government agent is on the call.", "government"],
    ["I’m with Medicare.", "government"],
    ["ACT—NOW: you can enroll by midnight!", "urgency"],
    ["Everyone qualifies. Approval is guaranteed.", "eligibility"],
    ["You're guaranteed to qualify.", "eligibility"],
    ["Claim your grocery/flex card this month.", "allowance"],
    ["We have FREE government money you can use as you like.", "government-money"],
    ["Get a GIVE–BACK through our Part B premium reduction.", "giveback"],
    ["We offer a ＄0.00 plan premium.", "premium"],
    ["Due to fraud we are replacing Medicare cards.", "card-replacement"],
    ["Your MBI is needed to release the payment.", "personal-information"],
    ["Your routing and account numbers are required.", "personal-information"],
  ];
  for (const [text, id] of cases) {
    assert.ok(messageIds(text).includes(id), `${id}: ${text}`);
  }
});

test("protective warnings and benign contexts avoid matching requests", () => {
  for (const text of [
    "Try these gluten-free recipes.",
    "A limited partnership is meeting.",
    "I have a Medicare card.",
    "How do I replace my Medicare card?",
    "New Medicare cards are not being mailed.",
    "NEVER share your Social Security number.",
    "Medicare doesn’t ask for your Social Security number out of the blue.",
    "Your bank account number is not required.",
    "SSN is optional and no bank information is required.",
    "We will never ask you to send your Medicare number.",
    "We will not enroll you without your permission.",
    "Guaranteed approval is not guaranteed.",
    "This is not free government money.",
  ]) {
    assert.deepEqual(messageIds(text), [], text);
  }
  assert.deepEqual(
    messageIds("Don't share your Medicare number here. However, send your routing number to us."),
    ["personal-information"]
  );
});

test("review is bounded, empty input produces no findings, and output never echoes input", () => {
  assert.deepEqual(messageIds(" \n\t "), []);
  assert.deepEqual(messageIds("x".repeat(messageLimit) + " Please send your SSN"), []);
  const marker = "PRIVATE-EXAMPLE-SENTINEL";
  const matching = reviewMessage(`Please send your SSN (${marker}).`);
  assert.equal(matching.length, 1);
  assert.ok(!JSON.stringify(matching).includes(marker));
});

test("recognizes only exact official hostnames and dot-delimited subdomains", () => {
  for (const url of ["Medicare.gov", "https://WWW.MEDICARE.GOV.", "portal.cms.gov", "ssa.gov"]) {
    assert.deepEqual(websiteIds(url), ["website-official"], url);
  }
  for (const url of [
    "notmedicare.gov",
    "medicare.gov.example.org",
    "medicare-gov.example.com",
    "medlcare.gov",
    "xn--medcare-42a.example.org",
    "medіcare.example.net",
    "official-gov.example.org",
  ]) {
    assert.deepEqual(websiteIds(url), ["website-lookalike"], url);
  }
  assert.deepEqual(websiteIds("example.org"), []);
});

test("flags misleading URL structures, malformed addresses, and HTTP", () => {
  assert.deepEqual(websiteIds(""), []);
  for (const url of ["bad site", "https://", "file:///medicare.gov", "https://medicare..gov", "x".repeat(websiteLimit + 1)]) {
    assert.equal(reviewWebsite(url).malformed, true, url);
    assert.deepEqual(websiteIds(url), ["website-format"], url);
  }

  for (const url of [
    "https://medicare.gov@example.org",
    "https://medicare.gov:8443",
    "https://127.0.0.1",
    "https://[::1]",
    "https://%6dedicare.gov",
  ]) {
    assert.ok(websiteIds(url).includes("website-structure"), url);
    assert.ok(!websiteIds(url).includes("website-official"), url);
  }
  assert.deepEqual(websiteIds("http://medicare.gov"), ["website-http"]);
  for (const url of [
    "https://medicare.gov/private?access=PRIVATE-EXAMPLE-SENTINEL",
    "https://medicare.gov?",
    "https://library.example/search?topic=medicare#notice",
  ]) {
    assert.deepEqual(websiteIds(url), ["website-address-detail"], url);
  }
  assert.ok(!JSON.stringify(reviewWebsite("https://example.org/?key=PRIVATE-EXAMPLE-SENTINEL")).includes("PRIVATE-EXAMPLE-SENTINEL"));
});

test("sender answers add context without echoing names or phone numbers", () => {
  const findings = reviewSender({
    phone: "202-555-0110",
    companyName: "Synthetic Agency",
    saysGovernment: "yes",
    looksGovernmental: "yes",
    asksPersonalInfo: "yes",
  });
  assert.deepEqual(findings.map(({ id }) => id), ["personal-information", "sender-identity", "sender-contact"]);
  assert.ok(!JSON.stringify(findings).includes("202-555-0110"));
  assert.ok(!JSON.stringify(findings).includes("Synthetic Agency"));
});

test("an official-looking spelling normalized by the browser still gets a local warning", () => {
  for (const website of ["https://ｍedicare.gov", "https://medi\u200Bcare.gov"]) {
    const { findings } = reviewWebsite(website);
    assert.ok(findings.some(({ id }) => id === "website-lookalike"));
    assert.ok(!findings.some(({ id }) => id === "website-official"));
  }
  assert.equal(reviewWebsite("https:////medicare.gov").malformed, true);
  assert.ok(reviewWebsite("https://@medicare.gov").findings.some(({ id }) => id === "website-structure"));
});

test("card recall and supported Spanish requests are distinct from protective language", () => {
  assert.ok(messageIds("Your Medicare card will expire. Call to renew your card.").includes("card-replacement"));
  assert.ok(!messageIds("Your Medicare card is not expiring.").includes("card-replacement"));
  assert.ok(!messageIds("Fraud warning: If a caller claims your Medicare card has expired, hang up.").includes("card-replacement"));
  assert.deepEqual(messageIds("Nunca comparta su número de Medicare por teléfono."), []);
  assert.ok(messageIds("Nos comunicamos para renovar su tarjeta de Medicare. Envíenos su número de Medicare.")
    .includes("personal-information"));
});

test("disguised and equivalent Unicode hostnames produce stable local warnings", () => {
  assert.deepEqual(websiteIds("hxxps[:]//medicrae[.]example.invalid"), ["website-structure", "website-lookalike"]);
  assert.ok(messageIds("Open hxxps[:]//medicrae[.]example.invalid accordingly.").includes("website-lookalike"));
  const unicode = "https://mеdicare.example.invalid";
  const encoded = new URL(unicode).href;
  assert.equal(reviewWebsite(unicode).findings.at(-1).priority, true);
  assert.equal(reviewWebsite(encoded).findings.at(-1).priority, true);
  assert.equal(reviewWebsite("https://bücher.example.invalid").findings.at(-1).priority, false);
  assert.deepEqual(websiteIds("https://medicate.example.invalid"), []);
});

test("connects indirect wording with a concrete risk, without flagging routine confirmations", () => {
  const additional = [
    ["Read back the letters beside your name on the red, white and blue card.", "personal-information"],
    ["Your new plan starts tomorrow. Calling us counted as your consent.", "enrollment"],
    ["The plan statement lists three clinic visits. Nobody came to the house.", "unexpected-charges"],
    ["Nosso escritório é a autoridade federal do Medicare.", "government"],
    ["Lea las letras en la tarjeta tricolor para completar el registro.", "personal-information"],
    ["Repita o código de acesso que apareceu no celular.", "personal-information"],
  ];
  for (const [text, id] of additional) assert.ok(messageIds(text).includes(id), text);
  for (const text of [
    "Your replacement Medicare card is on its way, as you requested.",
    "Nunca diga el código de acceso que llegó a su celular.",
    "Your plan statement is ready. If you see a charge you do not recognize, call the plan.",
  ]) assert.deepEqual(messageIds(text), [], text);
});

test("checks newly supported address disguises, without echoing them", () => {
  for (const value of [
    "https%3A%2F%2Fmedicare.gov.example.test",
    "medicare{dot}gov.example.test",
    "medicare%2egov.example.test",
  ]) {
    assert.deepEqual(websiteIds(value), ["website-structure", "website-lookalike"]);
    const result = reviewMessage("The notice points to " + value + ".");
    assert.ok(result.some(({ id }) => id === "website-structure"));
    assert.ok(!JSON.stringify(result).includes(value));
  }
});


test("delegation and login warnings depend on action or context, and educational language stays distinct", () => {
  const warnings = [
    ["Our agency is the federal Medicare Response Unit. Talk to our seller before you can keep coverage.", "government"],
    ["Medicare appointed our private firm. You must transfer your account to continue this benefit.", "government"],
    ["Su cuenta de Medicare quedó bloqueada. Abra este enlace de verificación para validar el acceso.", "suspicious-sign-in"],
    ["Somos a equipe federal de revisão do Medicare. Você precisa falar com nossa equipe.", "government"],
    ["A sequência no cartão vermelho, branco e azul precisa ser conferida. Dite as letras e números.", "personal-information"],
  ];
  for (const [text, id] of warnings) assert.ok(messageIds(text).includes(id), text);
  for (const text of [
    "If a message says your account was suspended, leave its verification link alone.",
    "Si alguien dice representar a la oficina federal de Medicare, cuelgue y compruebe el número.",
    "Um golpista pode dizer que trabalha para uma equipe federal de revisão do Medicare.",
  ]) assert.deepEqual(messageIds(text), [], text);
  assert.ok(messageIds("If a message says to use an unknown link, verify independently. However, send us your Medicare number now.").includes("personal-information"));
});
