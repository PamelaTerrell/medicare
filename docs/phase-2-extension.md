# Advanced fraud detection research

December 11, 2026

The Phase 2 checkpoint is `946ed5c6f552a1f87533f9cc364b9a3361101224`. The experimental branch builds the same 15 public pages, with the same local checker, immediate assistance, reporting, and printable resources. It leaves production and `main` on the published 2027 release. The website reputation demonstration is an unlisted synthetic lab page built only on the protected experimental preview branch.

## Candidate changes

- The wording checker identifies some recall, expiration, and deactivation claims about a Medicare card. It also recognizes selected Spanish card, private-information, and enrollment warnings. It uses clause-level protection for some common negations and instructional wording, and directs users to fixed official sources. The user interface and broader coverage analysis remain in English.
- The address checker analyzes concealed punctuation and schemes, bounded spelling variants, and selected character lookalikes. WHATWG URL parsing decides the actual hostname before the application uses Punycode.js to interpret compatible encoded labels. A bounded set of comparisons recognizes Medicare and Medicaid lookalikes. It does not implement the full Unicode confusables standard. Internationalized names can be legitimate. Structural findings and recognized government hostnames leave sender identity, page content, and actual intent unresolved.
- The checker stays behind `connect-src 'none'`. It does not resolve, navigate to, or make requests about the submitted location. Rules return fixed findings and fixed source links. Analytics runs in the separate existing homepage worker and receives no checker data.

Sources include [Medicare's card guidance](https://www.medicare.gov/basics/get-started-with-medicare/using-medicare/your-medicare-card), [FTC Spanish-language impersonation guidance](https://consumidor.ftc.gov/articulos/como-evitar-una-estafa-de-impostores-del-gobierno), [Medicare special enrollment guidance](https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/joining-a-plan/special-enrollment-periods), [Unicode Technical Standard #39](https://unicode.org/reports/tr39/), and [Punycode.js under the MIT license](https://github.com/mathiasbynens/punycode.js).

## Contextual similarity experiment

`experiments/context-similarity.mjs` runs the candidate rules first. Its additional scorer compares overlapping character trigrams within a bounded clause to short prewritten examples. It requires both a similarity threshold and separation from the next competing example. It skips some explicitly defensive or instructional language. The score is a string similarity measure. It has no probability interpretation. The only suggestions it can add are existing sourced findings. No model, runtime service, private data, fine-tuning, or external inference is required.

The 146 existing cases are regression fixtures. They informed the extension and cannot provide an independent accuracy estimate. Use the separately authored extension set for a one-pass comparison against the checkpoint, the candidate, and the similarity experiment. Keep that evaluation frozen, and create a new blind set for later tuning. The existing matcher script accepts `--json` for reproducible case-level results.

A multilingual foundation model would need supported hardware, a model download, and checks against independent language and medical data. Browser Prompt API availability sharply limits mobile reach. Retrieval from fixed official references can support interpretation after rule selection, but those references cannot establish whether a new solicitation is genuine. No generative model was included. [Chrome Prompt API requirements](https://developer.chrome.com/docs/ai/prompt-api) · [Phase 2 technology assessment](phase-2-technology.md)

## Consumer flow and decisions

Start with one question about what the visitor has. Pasted wording and an optional public website address use the current assessment. Images, if admitted in a future release, should first become editable text in a separately isolated OCR step. Keep recovery and independently sourced assistance visible before any technology is used. A listed threat, a structural flag, a reported pattern, and insufficient evidence each require different language.

Keep the OCR scanner out of the candidate until test devices confirm accessible keyboard and screen-reader operation, small-print legibility, and acceptable memory and time. Keep external lookups and phone scoring out until there is verifiable coverage, an approved license, and a privacy review. Confirm the retired Google key's authorized consumers before cleanup. A future production release needs owner authorization, usability review with the intended audience, and an updated rollback check.
