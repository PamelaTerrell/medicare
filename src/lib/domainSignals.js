import punycode from "punycode/punycode.js";

const confusables = {
  а: "a", е: "e", і: "i", о: "o", с: "c", р: "p", у: "y", х: "x", к: "k",
  м: "m", ԁ: "d", г: "r", н: "h", ѕ: "s", ј: "j", ⅼ: "l", ɑ: "a", ɡ: "g",
  α: "a", ε: "e", ι: "i", ο: "o", ρ: "p", κ: "k", χ: "x", ν: "v",
};
const knownTerms = /(?:medic[4a]r[e3]|med1care|medlcare|medicaer|medcar[e3]|medcare|medicare|medicaid|hhs[.-]|cms[.-]|ssa[.-]|social[-.]?security|(?:^|[.-])gov(?:t)?[.-])/;
const commonWords = new Set(["medicate", "medicare", "medicaid"]);

export const concealedAddress = /^hxxps?(?::|\[:\])\/\/|^https?(?:\[:\]\/\/|(?::|%3a)%2f%2f)|(?:\[\.\]|\(\.\)|\[dot\]|\(dot\)|\{dot\})/i;

export function restoreAddress(value) {
  return value.replace(/^hxxp(s?)/i, "http$1")
    .replace(/^https?(?:\s*\[:\]\s*|\s+:\s*)(?=\/\/)/i, (prefix) => prefix.match(/^https?/i)[0] + ":")
    .replace(/^(https?)(?::|%3a)%2f%2f/i, "$1://")
    .replace(/\[\.\]|\(\.\)|\[dot\]|\(dot\)|\{dot\}/gi, ".");
}

function withinOneEdit(word, target) {
  if (Math.abs(word.length - target.length) > 1 || word === target) return false;
  const first = [...word].findIndex((letter, index) => letter !== target[index]);
  if (first === -1) return true;
  if (word.length === target.length) {
    return word.slice(first + 1) === target.slice(first + 1) ||
      (word[first] === target[first + 1] && word[first + 1] === target[first] &&
        word.slice(first + 2) === target.slice(first + 2));
  }
  return word.length > target.length
    ? word.slice(first + 1) === target.slice(first)
    : word.slice(first) === target.slice(first + 1);
}

function skeleton(value) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{Mark}|\p{Cf}/gu, "")
    .replace(/[аеіосрухкмԁгнѕјⅼɑɡαειορκχν]/gu, (letter) => confusables[letter] ?? letter);
}

export function resemblesGovernment(host, authority) {
  // WHATWG URL parsing validates the hostname before any decoding or comparison.
  const forms = [host, skeleton(punycode.toUnicode(host)), skeleton(authority)];
  if (forms.some((value) => knownTerms.test(value))) return true;
  const labels = forms[1].split(".");
  return labels.some((label) => {
    const words = new Set([...label.split("-"), label.replaceAll("-", "")]);
    return [...words].some((word) => /^[a-z0-9]{7,9}$/.test(word) && !commonWords.has(word) &&
      ["medicare", "medicaid"].some((term) => withinOneEdit(word, term)));
  });
}
