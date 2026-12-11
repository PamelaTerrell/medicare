import { officialResources } from "../data/officialResources.js";
import { contextualSignalIds, educationalScenario } from "./contextualSignals.js";
import { additionalMessageRules, classifyFinding } from "./phase2Checks.js";
import { concealedAddress, resemblesGovernment, restoreAddress } from "./domainSignals.js";
import { spanishWarningIds, spanishWarningSource } from "./spanishSignals.js";

export const messageLimit = 6000;
export const websiteLimit = 512;

const medicareCard = {
  label: "Medicare’s card replacement instructions",
  href: officialResources.medicareCard,
};
const marketingRules = {
  label: "Medicare plan marketing rules",
  href: officialResources.medicareMarketing,
};
const enrollmentHelp = {
  label: "Medicare enrollment help and special circumstances",
  href: officialResources.enrollmentExceptions,
};

export const officialCheckerLinks = [
  { label: "Check a plan on Medicare.gov", href: "https://www.medicare.gov/plan-compare/" },
  marketingRules,
  { label: "Find free SHIP counseling", href: officialResources.ship.href },
  {
    label: "Report Medicare fraud or abuse",
    href: officialResources.medicareFraud,
  },
];

const personalInformation = {
  id: "personal-information",
  title: "Request for personal or financial information",
  priority: true,
  guidance: "Stop and verify the request independently. Use a number you already trust for Medicare, your plan, or your bank. If you already shared information, take the recovery steps for what you shared.",
  source: marketingRules,
};

const requestVerb = /\b(?:send|share|provid(?:e|ing)|giv(?:e|ing)|enter|read|tell|text|email|submit|upload|verify|confirm|need(?:s|ed)?|ask(?:ed|ing|s)? for|required)\b/;
const identifiers = /\b(?:medicare (?:beneficiary identifier|id|(?:card )?(?:numbers?|no))|m\s?b\s?i|s\s?s\s?n|social security (?:numbers?|no)|(?:bank(?:ing)?|checking|savings|routing|account) (?:and (?:bank|routing|account) )?(?:numbers?|no|details|information)|(?:numbers|digits) (?:printed )?(?:across|at|along|on) the bottom of (?:your|a) check|bank account|credit card(?: number)?|debit card(?: number)?|password|verification code|one time (?:code|passcode)|security code)\b/;
const protectivePrefix = /\b(?:do not|don'?t|does not|doesn'?t|did not|didn'?t|must not|never|avoid|no need to|won'?t|will not|wouldn'?t|would not|not required to|not necessary to|doesn'?t need|does not need|would never|should not|shouldn'?t)\b(?:\s+\w+){0,5}\s*$/;
const prohibitedRequest = /\b(?:(?:is|are|was|were) (?:not|never) required|no(?:\s+\w+){1,5}\s+(?:is|are) required)\b/;
const linkWording = /\b(?:(?:https?|hxxps?)(?::|\[:\])\/\/|https?(?::|%3a)%2f%2f)[^\s<>"“”]+|\b[\p{L}\p{N}-]+(?:\[\.\]|\(\.\)|\[dot\]|\(dot\)|\{dot\}|%2e)[^\s<>"“”]+/giu;

function isProtective(context, matchIndex) {
  return protectivePrefix.test(context.slice(Math.max(0, matchIndex - 70), matchIndex));
}

function asksForIdentifiers(context) {
  if (/^do not trust (?:people|callers|messages|emails|texts) who (?:say|claim|tell)\b/.test(context)) return false;
  return [...context.matchAll(new RegExp(identifiers.source, "g"))].some((identifier) => {
    // A request and an identifier should describe the same action.
    const before = context.slice(Math.max(0, identifier.index - 85), identifier.index);
    const after = context.slice(identifier.index + identifier[0].length, identifier.index + identifier[0].length + 30);
    const nearby = before + identifier[0] + after;
    return !/^(?:\s+\w+){0,2}\s+(?:is|are|was|were) (?:not|never) required\b/.test(after) &&
      !prohibitedRequest.test(nearby) &&
      [...nearby.matchAll(new RegExp(requestVerb.source, "g"))].some((match) =>
        !isProtective(nearby, match.index)
      );
  });
}

const messageRules = [
  {
    id: "card-replacement",
    title: "Unexpected Medicare card replacement",
    priority: true,
    matches: (text) => {
      const recall = /\b(?:(?:medicare cards?|red white and blue (?:card|identification)) (?:\w+ ){0,4}(?:recall(?:ed)?|expir(?:e[ds]?|ing|ation)|invalid|deactivat(?:ed|ion)|no longer valid)|recall(?:ed|ing)? (?:\w+ ){0,4}medicare cards?)\b/.exec(text);
      if (recall && !isProtective(text, recall.index) &&
        !/\b(?:not|never|won't) (?:\w+ ){0,4}(?:recall(?:ed)?|expir(?:e[ds]?|ing)|invalid|deactivat(?:ed|ion))\b/.test(text) &&
        !/\b(?:scam (?:alert|warning)|fraud (?:alert|warning)|scammers? (?:may|might|often|falsely)|if (?:someone|a caller) (?:claims|says))\b/.test(text)) return true;
      const offer = /\b(?:(?:new|updated|replacement|renewed|plastic|chip) medicare cards?|medicare cards? (?:replacement|renewal|upgrade)|(?:replac(?:e|ing)|renew(?:ing)?|upgrad(?:e|ing)|activat(?:e|ing)|reissu(?:e|ing))(?:\s+\w+){0,4}\s+medicare cards?)\b/.exec(text);
      return Boolean(offer) && !isProtective(text, offer.index) &&
        !/\b(?:how (?:do|can) i|where (?:do|can) i|i (?:need|want) to|i (?:asked for|requested|ordered)|as (?:you |i )?requested|you (?:already )?(?:asked for|requested|ordered) (?:a |your |the )?(?:new |replacement )?medicare card|(?:is|are) not (?:being )?(?:issued|sent|mailed))\b/.test(text);
    },
    guidance: "If this offer reached you unexpectedly, leave the message or call. To replace a lost or damaged card, use your secure Medicare account or call Medicare directly.",
    source: medicareCard,
  },
  {
    id: "enrollment",
    title: "Possible unauthorized enrollment",
    priority: true,
    matches: (text) =>
      /\b(?:enroll(?:ed|ment)?|switch(?:ed)?|signed (?:(?:you|me) )?up|(?:plan|coverage) (?:just |was )?changed)\b/.test(text) &&
      /\b(?:without (?:your|my) (?:permission|consent|approval|knowledge)|(?:i|you) (?:never|did not|didn'?t) (?:agree|consent|request|authoriz(?:e|ed)|sign up)|unauthori[zs]ed|automatically (?:enroll(?:ed)?|switch(?:ed)?)|already enrolled you|(?:we|they) enrolled you)\b/.test(text) &&
      !/\b(?:will|would|can|could|do) (?:not|never) (?:enroll|switch|sign)\b/.test(text),
    guidance: "If a message says your plan changed without your permission, call 1-800-MEDICARE to confirm your enrollment and ask about correction options. Keep the notice and dates for that call. Medicare can explain which options apply.",
    source: enrollmentHelp,
  },
  {
    ...personalInformation,
    matches: asksForIdentifiers,
  },
  {
    id: "government",
    title: "Government identity or endorsement claim",
    priority: true,
    matches: (text) => {
      const claim = /\b(?:(?:calling|texting|reaching out) (?:from|on behalf of) (?:the )?(?:medicare|social security|federal government)|(?:this is|we are|we're|i am with|i'm with) (?:the )?(?:medicare|social security|federal government)|official (?:medicare|government) (?:agent|representative|office)|medicare department|state approved benefit|government (?:approved|endorsed) plan)\b/.exec(text);
      return Boolean(claim) && !isProtective(text, claim.index) &&
        !/\b(?:returning (?:the|your) call|call(?:back)? you requested)\b/.test(text);
    },
    guidance: "Verify who sent the message before calling back. Get the number independently from Medicare.gov or official plan documents. A seal, logo, or caller ID can be copied.",
    source: marketingRules,
  },
  {
    id: "urgency",
    title: "Pressure to act quickly",
    matches: (text) => {
      const pressure = /\b(?:act now|limited time|deadline today|last chance|(?:call|click) (?:now|immediately)|expires (?:today|tonight)|\d+ hours? left|(?:lose|losing) your (?:benefits|coverage)|(?:enroll|sign up|apply) (?:today|immediately|by midnight)|until midnight to sign|cancel (?:my|your) coverage if)\b/.exec(text);
      return Boolean(pressure) && !isProtective(text, pressure.index);
    },
    guidance: "Check the actual enrollment deadline through Medicare. You can pause to review the plan and ask what would happen to current coverage.",
    question: "Which enrollment period applies to me, and when would coverage begin?",
    source: enrollmentHelp,
  },
  {
    id: "eligibility",
    title: "Guaranteed eligibility claim",
    matches: (text) =>
      /\b(?:everyone (?:qualifies|is eligible|is approved)|(?:guaranteed|automatic) (?:eligibility|approval|acceptance)|guaranteed to (?:qualify|be approved)|pre approved|you (?:automatically|definitely) qualify|no eligibility requirements)\b/.test(text) &&
      !/\b(?:not|never) (?:guaranteed|pre approved|automatic)|(?:isn'?t|is not) guaranteed\b/.test(text),
    guidance: "Ask who qualifies for this exact plan and benefit, in your area and for the plan year shown. Ask for the written criteria and confirm them through an independent source.",
    question: "What are the plan’s written eligibility requirements for this particular benefit?",
  },
  {
    id: "allowance",
    title: "Grocery card, flex card, or other allowance",
    matches: (text) => /\b(?:(?:grocery|food|flex|spending|utility|otc) cards?|(?:grocery|food|utility|otc) allowance|over the counter allowance)\b/.test(text),
    guidance: "Ask for the plan’s written rules. Availability, eligible people, items, retailers, and when funds expire can vary.",
    question: "What exactly can the allowance buy, where can I use it, and when does it expire?",
  },
  {
    id: "government-money",
    title: "Unrestricted or government money claim",
    matches: (text) =>
      /\b(?:free (?:government money|cash|money)|unrestricted (?:cash|money|allowance|benefit)|cash (?:grant|payment) from (?:the )?government|money from (?:the )?government|use (?:the|your) (?:money|cash|allowance) (?:anyway|anywhere|however you want))\b/.test(text) &&
      !/\b(?:no|not) (?:free |unrestricted )?(?:cash|money|government money)\b/.test(text),
    guidance: "Ask for the exact name of the program and check it independently. A plan allowance may have spending restrictions, and a Part B premium reduction changes a premium.",
  },
  {
    id: "giveback",
    title: "Part B premium reduction or give-back",
    matches: (text) => /\b(?:give ?back|part b (?:premium )?(?:reduction|rebate|credit)|(?:reduce|lower) your part b premium|money back on (?:your |medicare )?(?:part b|social security))\b/.test(text),
    guidance: "Some Medicare Advantage plans may pay all or part of the Part B premium. Verify the amount, location, and plan year. Compare providers, prescriptions, and total medical costs before switching.",
    question: "How much would this plan reduce the Part B premium, and what could I pay when I need care?",
  },
  {
    id: "premium",
    title: "Low-premium or no-cost claim",
    matches: (text) => /(?:\$\s*0(?:\.00)?\s*(?:plan\s+)?premiums?\b|\b(?:zero (?:dollar )?premiums?|free (?:plan|coverage|benefits?|grocery card)|no cost (?:plan|coverage|benefits?))\b)/.test(text),
    guidance: "Check what the quoted price covers. A plan may have copayments, coinsurance, deductibles, or a separate drug limit, even if the plan premium is $0.",
    question: "What would my monthly premiums, medical costs, and prescription costs be?",
  },
  {
    id: "care-access",
    title: "Provider or drug coverage promise",
    matches: (text) => /\b(?:keep (?:your|all your) doctors?|any doctor|all doctors|no referrals?|no prior authorization|all (?:your )?(?:prescriptions|medications|drugs) (?:are )?covered)\b/.test(text),
    guidance: "Confirm each provider and medication for the exact plan and year. Check the provider directory, formulary, pharmacy network, and approval rules.",
    question: "Are my doctors, hospitals, prescriptions, and pharmacies covered under this exact plan?",
  },
];

export function reviewMessage(value) {
  const bounded = value.slice(0, messageLimit);
  const urls = [...bounded.matchAll(linkWording)].slice(0, 6);
  const linkedFindings = urls.flatMap(([url]) => {
    const candidate = url.replace(/[.,;!?)\]}]+$/, "");
    const userInfo = /^https?:\/\/[^/?#]*@/i.test(restoreAddress(candidate));
    return reviewWebsite(candidate).findings.filter(({ id }) =>
      id === "website-lookalike" || id === "website-private-host" ||
        ((userInfo || concealedAddress.test(candidate) || /%2e/i.test(candidate)) && id === "website-structure")
    );
  });
  const text = bounded.normalize("NFKC").toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/\bs\.\s*s\.\s*n\.?/g, "ssn")
    .replace(/\bi\.\s*d\.?/g, "id")
    .replace(/\b(?:example of (?:scam wording|a scam)|training example|practice script|educational example)[^.!?\n"“]{0,80}["“][^"”\n]{1,500}["”]/g, " ")
    .replace(linkWording, " link ");
  const contexts = text
    .split(/[!?;\n]+|\.(?!\d)|,\s*(?=please\b)|\b(?:but|however|instead)\b/)
    .map((part) => part.replace(/[^\p{L}\p{N}'$.]+/gu, " ").trim())
    .filter((part) => !educationalScenario.test(part.normalize("NFKD").replace(/\p{Mark}/gu, "")));
  const educationalQuote = /\b(?:training|workshop|(?:sample|practice|educational) (?:script|example)|news report|lesson)\b[^.!?\n]{0,90}[:“"]/.test(text);
  const requestedCard = /\bi (?:ordered|requested|asked for) (?:a |my )?(?:replacement |new )?medicare card\b/.test(text);
  const contextualMatches = (rule) => {
    if (educationalQuote && ["government", "personal-information", "card-replacement"].includes(rule.id)) {
      const outsideExample = text.replace(/["“][^"”\n]*["”]/g, " ");
      if (outsideExample !== text && !contexts.some((context) => outsideExample.includes(context) && rule.matches(context))) return false;
    }
    if (rule.id === "card-replacement" && requestedCard) {
      return contexts.some((context) => requestVerb.test(context) && rule.matches(context));
    }
    if (contexts.some(rule.matches)) return true;
    return contexts.some((context, index) => {
      const pair = `${context} ${contexts[index + 1] ?? ""}`;
      if (rule.id === "enrollment") {
        return /\b(?:new (?:plan|insurance) card (?:just )?arrived|moved me to (?:a )?(?:different|another) (?:carrier|plan))\b/.test(context) &&
          /\b(?:i never (?:signed|agreed)|i only asked for (?:information|a brochure))\b/.test(pair);
      }
      return rule.category === "coverage" &&
        /\b(?:cancel|drop|switch|change) (?:your |my )?(?:part [bd]|medicare coverage)\b/.test(context) &&
        rule.matches(pair);
    });
  };
  const spanish = spanishWarningIds(contexts.join(". "));
  const contextual = contextualSignalIds(text);
  const wordingFindings = [...messageRules, ...additionalMessageRules].flatMap((rule) => {
    const { id, title, guidance, priority, question, source, category } = rule;
    if (contextualMatches(rule) || contextual.has(id)) return [classifyFinding({ id, title, guidance, priority, question, source, category })];
    if (spanish.has(id)) return [classifyFinding({ id, title, guidance, priority, question,
      source: id === "enrollment" ? source : spanishWarningSource, category })];
    return [];
  });
  return [...new Map([...wordingFindings, ...linkedFindings.map(classifyFinding)].map((finding) =>
    [finding.id, finding]
  )).values()];
}

const officialDomains = ["medicare.gov", "cms.gov", "ssa.gov", "hhs.gov", "medicaid.gov"];

function matchesDomain(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

const formatFinding = {
  id: "website-format",
  title: "Website address is incomplete or hard to read",
  guidance: "Enter only the website’s public name, such as example.org. Use an address you independently verified when you visit an official resource.",
};

export function reviewWebsite(value) {
  const original = value.trim();
  if (!original) return { malformed: false, findings: [] };
  if (original.length > websiteLimit || /[\s\\\p{Cc}]/u.test(original)) {
    return { malformed: true, findings: [formatFinding] };
  }
  const concealed = concealedAddress.test(original);
  const input = concealed ? restoreAddress(original) : original;

  const hasScheme = /^https?:\/\//i.test(input);
  const authority = /^(?:https?:\/\/)?([^/?#]*)/i.exec(input)[1];
  if (!authority) return { malformed: true, findings: [formatFinding] };
  let url;
  try {
    url = new URL(hasScheme ? input : `https://${input}`);
  } catch {
    return { malformed: true, findings: [formatFinding] };
  }
  const host = url.hostname.replace(/\.$/, "");
  const privateHost = /^(?:localhost|.+\.localhost|.+\.local|.+\.internal|.+\.home\.arpa)$/.test(host) ||
    /^(?:0|10|127|169\.254|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d/.test(host) ||
    /^\[(?:::1\]|::\]|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/.test(host);
  if (privateHost) {
    return { malformed: false, findings: [classifyFinding({
      id: "website-private-host",
      title: "Address points to a local or private network",
      guidance: "This kind of address is not a public website name. Do not use it to verify a Medicare offer. Open an independently verified public website instead.",
    }), {
      id: "website-structure",
      title: "Address uses a local network name or number",
      guidance: "Enter a public website name if you have one.",
    }] };
  }
  if (!host || (!host.startsWith("[") && (!host.includes(".") || host.split(".").some((label) =>
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  )))) {
    return { malformed: true, findings: [formatFinding] };
  }

  const findings = [];
  const unusualAuthority = concealed || url.port || /[%@]/.test(authority) || host.startsWith("[") || /^[\d.]+$/.test(host);
  const extraAddressDetails = url.pathname !== "/" || /[?#]/.test(input);

  if (unusualAuthority) {
    findings.push({
      id: "website-structure",
      title: concealed ? "Website address uses disguised punctuation or spelling" : "Website contains unusual address details",
      guidance: concealed
        ? "Someone may disguise an address to keep it from opening automatically. A disguised address cannot verify who sent it. Use a trusted public website you found independently."
        : "The address includes disguise or unusual details in the website name or sign-in section. Find the organization’s public website independently before signing in or sharing information.",
    });
  } else if (extraAddressDetails) {
    findings.push({
      id: "website-address-detail",
      title: "Website name includes a page or other details",
      guidance: "Paths and search parameters are common. Check the public website name separately, and leave out any private codes or sign-in details.",
    });
  }

  if (url.protocol === "http:") {
    findings.push({
      id: "website-http",
      title: "Address uses an unencrypted connection",
      guidance: "Avoid entering payment or personal information through this address. Open the organization’s verified website yourself.",
    });
  }

  const official = officialDomains.some((domain) => matchesDomain(host, domain));
  const visuallyUnusual = host.includes("xn--") || /[^\p{ASCII}]/u.test(authority);
  const governmentLike = resemblesGovernment(host, authority);
  if (visuallyUnusual || (!official && governmentLike)) {
    findings.push({
      id: "website-lookalike",
      title: governmentLike ? "Government-like or visually similar website name" : "Website name uses international characters",
      priority: governmentLike,
      guidance: governmentLike
        ? "A public agency’s name can appear inside another organization’s domain. Independently open the official address, such as Medicare.gov or SSA.gov, before sharing information."
        : "Many international domain names are legitimate. Similar-looking characters can still make an address difficult to verify, so use the organization’s independently published website.",
    });
  } else if (official && !unusualAuthority && !extraAddressDetails && url.protocol === "https:") {
    findings.push({
      id: "website-official",
      title: "Hostname is under a recognized government domain",
      guidance: "Open the agency’s website independently. This hostname check cannot tell who sent the message or what signing in or following a redirect would do.",
    });
  }

  return { malformed: false, findings };
}

export const sourceTypes = ["Not sure", "Phone call", "Text message", "Email", "TV or radio", "Mail or flyer", "Website or social media", "In person"];
export const sourceQuestions = [
  { id: "contactedFirst", label: "Did they contact you first?" },
  { id: "asksPersonalInfo", label: "Did they ask for personal information?" },
  { id: "saysGovernment", label: "Did they say they were from Medicare or the government?" },
  { id: "looksGovernmental", label: "Did they use official-looking logos, forms, or surroundings?" },
  { id: "hasDisclaimer", label: "Did they explain who they were and what they represented?" },
];

export function reviewSender(values) {
  const findings = [];
  if (values.asksPersonalInfo === "yes") findings.push(personalInformation);
  if (values.saysGovernment === "yes" || values.looksGovernmental === "yes") {
    findings.push({
      id: "sender-identity",
      title: "Government-like sender or presentation",
      priority: true,
      guidance: "Check who sent the ad. Logos, official-looking offices, and caller ID cannot identify the advertiser. Use a contact from the agency’s official website.",
      source: marketingRules,
    });
  }
  if (values.contactedFirst === "yes" || values.phone.trim() || ["Phone call", "Text message"].includes(values.sourceType)) {
    findings.push({
      id: "sender-contact",
      title: "Verify the contact independently",
      guidance: "If a contact catches you by surprise, pause the conversation. Use the plan’s official materials or call Medicare through its published number. Caller ID can be spoofed.",
      source: marketingRules,
    });
  }
  if (values.hasDisclaimer === "no" || ((values.contactedFirst === "yes" || values.phone.trim()) && !values.companyName.trim())) {
    findings.push({
      id: "sender-disclosure",
      title: "Advertiser identity is unclear",
      guidance: "Ask for the company’s name and the exact plan it represents. Verify both through written, independently obtained sources before trusting the offer.",
    });
  }
  return findings;
}
