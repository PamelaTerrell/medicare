const text = new TextEncoder();
const portlessDefault = (url) => !url.port;
const official = ["medicare.gov", "cms.gov", "ssa.gov", "hhs.gov", "medicaid.gov"];
const officialLabels = official.map((domain) => domain.split(".")[0]);
const lookalikes = new Map(Object.entries({
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "ɑ": "a",
  "а": "a", "с": "c", "е": "e", "і": "i", "о": "o", "ѕ": "s",
  "ԁ": "d", "г": "r", "ο": "o", "ι": "i", "α": "a",
}));
const flags = {
  disguised: "Address uses defanged or encoded notation",
  credentials: "Text before an @ sign can hide the destination",
  international: "Address uses international characters",
  impersonation: "Website name resembles a Medicare or government address",
  deceptiveSubdomain: "Government domain appears within a different website name",
  ip: "Address uses an IP number instead of a website name",
  http: "Address uses unencrypted HTTP",
  port: "Address specifies a nonstandard port",
  query: "Address has query parameters that may contain private codes",
};

function domainWithin(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

// Browser URL parsing converts international labels to ASCII. Decode Punycode
// only for the heuristic. The actual feed key always uses the browser's hostname.
function decodeLabel(label) {
  if (!label.startsWith("xn--")) return label;
  const encoded = label.slice(4);
  const delimiter = encoded.lastIndexOf("-");
  const output = delimiter < 0 ? [] : [...encoded.slice(0, delimiter)];
  let cursor = delimiter + 1;
  let point = 128;
  let insert = 0;
  let bias = 72;
  while (cursor < encoded.length) {
    const previous = insert;
    let weight = 1;
    for (let k = 36; ; k += 36) {
      if (cursor >= encoded.length) return label;
      const code = encoded.charCodeAt(cursor++);
      const digit = code >= 97 && code <= 122 ? code - 97 : code >= 48 && code <= 57 ? code - 22 : 36;
      if (digit === 36) return label;
      insert += digit * weight;
      if (!Number.isSafeInteger(insert)) return label;
      const threshold = Math.max(1, Math.min(26, k - bias));
      if (digit < threshold) break;
      weight *= 36 - threshold;
      if (!Number.isSafeInteger(weight)) return label;
    }
    const size = output.length + 1;
    let delta = Math.floor((insert - previous) / (previous === 0 ? 700 : 2));
    delta += Math.floor(delta / size);
    let adjustment = 0;
    while (delta > 455) {
      delta = Math.floor(delta / 35);
      adjustment += 36;
    }
    bias = adjustment + Math.floor((36 * delta) / (delta + 38));
    point += Math.floor(insert / size);
    if (point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) return label;
    insert %= size;
    output.splice(insert++, 0, String.fromCodePoint(point));
  }
  return output.join("");
}

function skeleton(label) {
  return [...decodeLabel(label).normalize("NFKC").toLowerCase()]
    .map((character) => lookalikes.get(character) ?? character)
    .join("")
    .replaceAll("-", "");
}

function isIp(host) {
  return host.startsWith("[") || /^\d+(?:\.\d+){3}$/.test(host);
}

function hasMedicareTypo(label) {
  const target = "medicare";
  if (label.length !== target.length) return false;
  const changes = [...label].flatMap((letter, index) => letter === target[index] ? [] : [index]);
  // Only compare within a narrow brand-like neighborhood. Generic insurance words
  // and unrelated internationalized names are not evidence of impersonation.
  if (!label.startsWith("med") && !label.endsWith("care")) return false;
  return changes.length === 1 || (changes.length === 2 &&
    changes[1] === changes[0] + 1 &&
    label[changes[0]] === target[changes[1]] && label[changes[1]] === target[changes[0]]);
}

export function parseAddress(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  const entry = value.trim();
  if (!entry || /[\\\p{White_Space}\p{Cc}\p{Cf}]/u.test(entry)) return null;
  let input = entry.replace(/^hxxp(s?):\/\//i, "http$1://");
  if (input.startsWith("//") || /^[a-z][a-z\d+.-]*:\/\//i.test(input) && !/^https?:\/\//i.test(input)) return null;
  const withScheme = /^https?:\/\//i.test(input);
  const address = /^(https?:\/\/)?([^/?#]+)(.*)$/i.exec(input);
  if (!address) return null;
  const [, scheme, authority, rest] = address;
  const restoredAuthority = authority.replaceAll("[.]", ".").replaceAll("(.)", ".").replaceAll("{.}", ".");
  input = (scheme ?? "https://") + restoredAuthority + rest;

  let url;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(url.protocol)) return null;
  const host = url.hostname.replace(/\.$/, "");
  const numeric = isIp(host);
  if (!numeric && (!host.includes(".") || host.split(".").some((label) =>
    label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  ))) return null;

  const structures = [];
  if ((withScheme && /^hxxp/i.test(entry)) || restoredAuthority !== authority || /%/.test(authority)) structures.push("disguised");
  const credentials = authority.includes("@") || Boolean(url.username || url.password);
  if (credentials) structures.push("credentials");
  if (url.protocol === "http:") structures.push("http");
  if (!portlessDefault(url)) structures.push("port");
  if (numeric) structures.push("ip");
  if (rest.split("#")[0].includes("?")) structures.push("query");
  const labels = host.split(".");
  if (labels.some((label) => label.startsWith("xn--")) || /[^\x00-\x7f]/u.test(authority)) structures.push("international");
  if (!official.some((domain) => domainWithin(host, domain))) {
    const skeletons = labels.map(skeleton);
    const deceptiveSubdomain = official.some((domain) => host.startsWith(`${domain}.`) || host.includes(`.${domain}.`));
    if (deceptiveSubdomain) structures.push("deceptiveSubdomain");
    if (deceptiveSubdomain || skeletons.some((label) => officialLabels.includes(label) || hasMedicareTypo(label)) ||
      skeletons.some((label) => /medicaregov|medicaidgov|socialsecuritygov/.test(label))) structures.push("impersonation");
  }
  // A missing scheme is interpreted as HTTPS. Equivalence preserves query
  // order, path case, and encoded path separators. Fragments are excluded.
  url.hostname = host;
  url.hash = "";
  return { host, exact: credentials ? null : url.href, structures };
}

function bytesCompare(a, b, width = 32) {
  for (let byte = 0; byte < width; byte++) {
    if (a[byte] !== b[byte]) return a[byte] - b[byte];
  }
  return 0;
}

export async function digest(scope, value) {
  return new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", text.encode(`${scope}\u0000${value}`)));
}

async function pack(scope, values) {
  const rows = await Promise.all(values.map((value) => digest(scope, value)));
  rows.sort(bytesCompare);
  const uniqueRows = rows.filter((row, index) => index === 0 || bytesCompare(row, rows[index - 1]) !== 0);
  const packed = new Uint8Array(uniqueRows.length * 32);
  for (const [index, row] of uniqueRows.entries()) packed.set(row, index * 32);
  return packed;
}

export async function createFeed({ urls, hosts, updatedAt, expiresAt }) {
  const updated = Date.parse(updatedAt);
  const expires = Date.parse(expiresAt);
  if (!Number.isFinite(updated) || !Number.isFinite(expires) || updated >= expires) throw new Error("Invalid feed dates");
  if (!Array.isArray(urls) || !Array.isArray(hosts) || urls.length + hosts.length > 100_000) throw new Error("Invalid feed size");

  const urlRows = urls.map((input) => {
    const address = parseAddress(input);
    if (!address?.exact || !domainWithin(address.host, "invalid")) throw new Error("Only synthetic, credential-free .invalid addresses are accepted");
    return address.exact;
  });
  const hostRows = hosts.map((input) => {
    const address = parseAddress(input);
    if (!address?.exact || !domainWithin(address.host, "invalid") || input !== address.host) throw new Error("Invalid synthetic hostname");
    return address.host;
  });
  const [exact, host] = await Promise.all([pack("url", urlRows), pack("host", hostRows)]);
  return { exact, host, updated, expires };
}

export function containsDigest(packed, value, width = 32) {
  let first = 0;
  let last = packed.length / 32 - 1;
  while (first <= last) {
    const midpoint = (first + last) >>> 1;
    const offset = midpoint * 32;
    const comparison = bytesCompare(packed.subarray(offset, offset + 32), value, width);
    if (comparison === 0) return true;
    if (comparison < 0) first = midpoint + 1;
    else last = midpoint - 1;
  }
  return false;
}

export async function matchAddress(input, feed, now = Date.now()) {
  const address = parseAddress(input);
  if (!address) return { status: "invalid", cautions: [] };
  const cautions = address.structures.map((key) => flags[key]);
  if (!address.exact) return { status: "credentials", cautions };
  if (!feed || now < feed.updated || now >= feed.expires) return { status: "unavailable", cautions };

  const [urlDigest, hostDigest] = await Promise.all([digest("url", address.exact), digest("host", address.host)]);
  if (containsDigest(feed.exact, urlDigest)) return { status: "synthetic-exact", cautions };
  if (containsDigest(feed.host, hostDigest)) return { status: "synthetic-host", cautions };
  if (containsDigest(feed.exact, urlDigest, 4)) return { status: "prefix-only", cautions };
  return { status: "no-synthetic-match", cautions };
}
