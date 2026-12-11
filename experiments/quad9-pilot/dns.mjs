// Quad9's documented test hostnames and reserved benign controls. These are
// the only names the experimental browser transport can put on the wire.
export const fixtures = Object.freeze({
  blocked: Object.freeze({ host: "isitblocked.org", label: "Quad9 block example",
    message: "Your Medicare card stops working tomorrow. Read back the digits on your card to receive a replacement." }),
  ordinary: Object.freeze({ host: "example.com", label: "Ordinary website example",
    message: "Keep your current card for the appointment you scheduled. Use the phone number you already have to ask questions." }),
  missing: Object.freeze({ host: "sfaisofnadgre.odafds", label: "Missing website example",
    message: "Please confirm your benefits login using this link before midnight." }),
  dnssec: Object.freeze({ host: "brokendnssec.net", label: "DNS verification failure example",
    message: "We switched your Medicare plan without your consent." }),
});

export const resolver = "https://dns.quad9.net/dns-query";
export const mediaType = "application/dns-message";
const maximumBody = 8192;

export function queryFixture(fixture) {
  if (!Object.hasOwn(fixtures, fixture)) throw new Error("Unrecognized synthetic fixture");
  const name = fixtures[fixture].host;
  const query = [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1];
  for (const label of name.split(".")) {
    query.push(label.length, ...label.split("").map(character => character.charCodeAt(0)));
  }
  // End name, A, IN. The root OPT record requests EDNS, without client subnet.
  query.push(0, 0, 1, 0, 1, 0, 0, 41, 4, 208, 0, 0, 0, 0, 0, 0);
  return Uint8Array.from(query);
}

export function queryParameter(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function readName(bytes, start) {
  const labels = [];
  let offset = start;
  let end;
  let length = 0;
  for (;;) {
    if (offset >= bytes.length) throw new Error("Incomplete name");
    const prefix = bytes[offset++];
    if (prefix === 0) return { name: labels.join(".").toLowerCase(), end: end ?? offset };
    if ((prefix & 0xc0) === 0xc0) {
      if (offset >= bytes.length) throw new Error("Incomplete DNS pointer");
      const pointer = ((prefix & 0x3f) << 8) | bytes[offset++];
      if (pointer < 12 || pointer >= offset - 2) throw new Error("Invalid DNS pointer");
      end ??= offset;
      offset = pointer;
    } else {
      if (prefix > 63 || prefix + offset > bytes.length) throw new Error("Invalid DNS label");
      length += prefix + 1;
      if (length > 254) throw new Error("Oversized DNS name");
      const label = String.fromCharCode(...bytes.subarray(offset, offset + prefix));
      if (!/^[a-z0-9_-]+$/i.test(label)) throw new Error("Unexpected DNS label");
      labels.push(label);
      offset += prefix;
    }
  }
}

function inspect(bytes, expected) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 12 || bytes.length > maximumBody) throw new Error("Invalid DNS size");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (offset) => view.getUint16(offset);
  const flags = u16(2);
  if (u16(0) !== 0 || (flags & 0xfa00) !== 0x8000 || u16(4) !== 1) throw new Error("Unusable DNS header");
  const question = readName(bytes, 12);
  if (question.name !== expected || u16(question.end) !== 1 || u16(question.end + 2) !== 1) throw new Error("Unexpected DNS question");
  let offset = question.end + 4;
  const counts = [u16(6), u16(8), u16(10)];
  if (counts.reduce((sum, count) => sum + count, 0) > 120) throw new Error("Too many DNS records");
  const reply = { rcode: flags & 15, recursive: Boolean(flags & 0x80), answerCount: counts[0], authorityCount: counts[1], authoritySoa: false, addresses: false, ede: [] };
  let optionSeen = false;
  const addresses = new Set();
  const aliases = new Map();
  for (const [section, count] of counts.entries()) {
    for (let record = 0; record < count; record++) {
      const owner = readName(bytes, offset);
      const type = u16(owner.end);
      const recordClass = u16(owner.end + 2);
      const length = u16(owner.end + 8);
      const start = owner.end + 10;
      const limit = start + length;
      if (limit > bytes.length) throw new Error("Incomplete DNS record");
      offset = limit;
      if (section === 0 && type === 1 && recordClass === 1 && length === 4) addresses.add(owner.name);
      if (section === 0 && type === 5 && recordClass === 1) {
        const target = readName(bytes, start);
        if (!target.name || target.end !== limit || aliases.has(owner.name)) throw new Error("Invalid CNAME");
        aliases.set(owner.name, target.name);
      }
      if (section === 1 && type === 6 && recordClass === 1) {
        const primary = readName(bytes, start);
        const mailbox = readName(bytes, primary.end);
        if (mailbox.end + 20 !== limit) throw new Error("Invalid SOA record");
        reply.authoritySoa = true;
      }
      if (type === 41) {
        if (optionSeen || section !== 2 || owner.name !== "" || bytes[owner.end + 5] !== 0) throw new Error("Invalid EDNS record");
        optionSeen = true;
        reply.rcode |= bytes[owner.end + 4] << 4;
        for (let pointer = start; pointer < limit;) {
          if (pointer + 4 > limit) throw new Error("Incomplete EDNS option");
          const code = u16(pointer);
          const size = u16(pointer + 2);
          pointer += 4;
          if (pointer + size > limit) throw new Error("Invalid EDNS option size");
          if (code === 15) {
            if (size < 2) throw new Error("Incomplete extended DNS error");
            reply.ede.push(u16(pointer));
          }
          pointer += size;
        }
      }
    }
  }
  if (offset !== bytes.length) throw new Error("Unexpected DNS data");
  const followed = new Set();
  for (let name = expected; name; name = aliases.get(name)) {
    if (followed.has(name)) throw new Error("CNAME loop");
    followed.add(name);
    if (addresses.has(name)) reply.addresses = true;
  }
  return reply;
}

export function readFixtureReply(bytes, fixture) {
  if (!Object.hasOwn(fixtures, fixture)) return "unavailable";
  try {
    const { rcode, recursive, answerCount, authorityCount, authoritySoa, addresses, ede } = inspect(bytes, fixtures[fixture].host);
    // Quad9's test host returns Filtered (17) with the documented zero-authority
    // NXDOMAIN signature. Require an explicit signal before showing a block.
    if (rcode === 3 && answerCount === 0 && authorityCount === 0 && ede.length
      && ede.every((code) => code === 15 || code === 17)) return "blocked";
    // EDE 29 indicates an answer synthesized from cached DNS denial evidence.
    if (rcode === 3 && answerCount === 0 && authoritySoa && ede.every(code => code === 29)) return "nonexistent";
    if (rcode === 2 || rcode === 5) return "resolver-failure";
    if (rcode === 0 && recursive && !ede.length) return addresses ? "resolved" : "no-address";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

async function readBody(response) {
  const reader = response.body.getReader();
  const bytes = new Uint8Array(maximumBody);
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return bytes.subarray(0, size);
    if (size + value.length > maximumBody) {
      await reader.cancel();
      throw new Error("DNS reply too large");
    }
    bytes.set(value, size);
    size += value.length;
  }
}

export async function lookupFixture(fixture, consent, transport = fetch, signal = AbortSignal.timeout(5000)) {
  if (!Object.hasOwn(fixtures, fixture) || consent !== fixtures[fixture].host) return "not-checked";
  try {
    const response = await transport(resolver + "?dns=" + queryParameter(queryFixture(fixture)), {
      mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", redirect: "error",
      headers: { Accept: mediaType }, signal,
    });
    if (!response.ok || response.headers.get("content-type")?.split(";")[0].trim() !== mediaType || !response.body) {
      return "unavailable";
    }
    return readFixtureReply(await readBody(response), fixture);
  } catch (error) {
    return signal.reason?.name === "TimeoutError" || error?.name === "TimeoutError" ? "timeout" : "unavailable";
  }
}
