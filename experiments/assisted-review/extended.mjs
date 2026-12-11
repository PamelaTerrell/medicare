import { reviewMessage } from "../../src/lib/checker.js";
import { catalog, contextResponse, guardedObservations, redact } from "./review.mjs";

// Evaluate targeted linguistic patterns without any contextual service.
const supported = new Set(["card-replacement", "personal-information", "enrollment"]);
export function reviewExtended(value) {
  const text = redact(value).text;
  const visible = text.split(/[.!?;\n]+/).map(part => part.trim()).filter(Boolean);
  const observations = visible.flatMap(part => contextResponse(part).observations)
    .filter(({ id }) => supported.has(id));
  return [...new Map([
    ...reviewMessage(value),
    ...guardedObservations({ observations: observations.slice(0, 5) }, text),
  ].map(item => [item.id, item])).values()];
}
export { catalog };
