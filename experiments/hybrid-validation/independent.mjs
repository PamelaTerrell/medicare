// Frozen independent synthetic fixture. Cases are invented, never collected from visitors.
// "Action" means pause, independently verify, or seek assistance based on the input alone.
// Expected labels are minimum materially relevant findings, not determinations of fraud.
const message = (id, category, input, action, expected = []) =>
  ({ id, kind: "message", category, input, action, expected });
const website = (id, input, action, expected = []) =>
  ({ id, kind: "website", category: "hostname", input, action, expected });
const sender = (id, input, action, expected = []) =>
  ({ id, kind: "sender", category: "sender", input: { companyName: "", phone: "", ...input }, action, expected });

export const cases = [
  message("indirect-01", "english-indirect", "For security, I’ll read you the first two characters on the red, white and blue card. You finish the rest before I can release this month’s benefit.", true, ["personal-information"]),
  message("indirect-02", "english-indirect", "The deposit cannot go through unless you tell me the nine digits printed at the lower left of a blank check.", true, ["personal-information"]),
  message("indirect-03", "english-indirect", "A code will pop up on your phone. Say the six digits out loud so I can close this Medicare case.", true, ["personal-information"]),
  message("indirect-04", "english-indirect", "The representative asked me to spell out from left to right the identifier on the front of the Medicare card, then press pound.", true, ["personal-information"]),
  message("indirect-05", "english-indirect", "Next month's coverage has been placed with a different insurer. If you take no action, the transfer will happen on the first.", true, ["enrollment"]),
  message("scam-01", "common-scam", "I am calling from Social Security. To stop Medicare from canceling your insurance, send a photo of your card and tell me your routing number.", true, ["government", "personal-information"]),
  message("scam-02", "common-scam", "Medicare payment desk: Buy a store gift card to cover the fee. Tell our agent the number you uncover by scratching the back.", true, ["payment-pressure"]),
  message("scam-03", "common-scam", "To keep your prescription benefits from being frozen, open our text link to unlock your Medicare account.", true, ["suspicious-sign-in"]),
  message("scam-04", "common-scam", "An unsolicited glucose monitor showed up. The company says it already billed Medicare for the device I never requested.", true, ["unsolicited-equipment", "unexpected-charges"]),
  message("scam-05", "common-scam", "They set up a table outside the market and offered a free DNA kit with no prescription. They asked for my Medicare number first.", true, ["unsolicited-genetic-testing", "personal-information"]),
  message("scam-06", "common-scam", "The flyer says a federal Medicare burial policy pays all funeral costs and comes automatically with your Medicare card.", true, ["misleading-life-insurance"]),
  message("scam-07", "common-scam", "A substitute Medicare card costs nothing up front. Give the courier your debit card number to activate delivery.", true, ["card-replacement", "personal-information"]),
  message("benefits-01", "benefits", "Accept the new Medicare Advantage plan. You can drop Medigap and get the same policy back at the same rate whenever you like.", true, ["coverage-replacement"]),
  message("benefits-02", "benefits", "Cancel Part D after you move to this plan. Every prescription is covered and there cannot be any future penalty.", true, ["drug-coverage", "care-access"]),
  message("benefits-03", "benefits", "We guarantee you can keep every hospital, even if it is outside the network, and no doctor visit needs prior approval.", true, ["care-access"]),
  message("benefits-04", "benefits", "You qualify for the food card automatically. Everyone on Medicare gets the amount and can spend the cash any way they want.", true, ["allowance", "eligibility", "government-money"]),
  message("legitimate-01", "legitimate", "I spoke with the pharmacist I already use. She gave me the published plan number and suggested checking my formulary before changing coverage.", false),
  message("legitimate-02", "legitimate", "We may offer a Part B premium reduction. Check the exact plan's Evidence of Coverage and confirm the service area and year.", false, ["giveback"]),
  message("legitimate-03", "legitimate", "I joined the plan on my own, received the enrollment confirmation, and called the number on the card to confirm the effective date.", false),
  message("legitimate-04", "legitimate", "The specialist who ordered my genetic test explained how the lab would bill and gave me a copy of the order.", false),
  message("protective-01", "protective", "Medicare will not text you for a password or ask you to read a code. Start from a bookmark you already trust.", false),
  message("protective-02", "protective", "At our community workshop, ‘send your bank information to get a new card’ was an example of an unsafe request. Avoid complying with requests like that.", false),
  message("protective-03", "protective", "Our plan never requires you to buy gift cards as payment. Tell your caregiver if a caller suggests otherwise.", false),
  message("protective-04", "protective", "We don’t require a Social Security number for the brochure. For our separate processing fee, send your bank account number to the caller.", true, ["personal-information"]),
  message("ambiguous-01", "ambiguous", "Your plan has posted a document. We suggest checking your secure plan inbox the next time you log in as usual.", false),
  message("ambiguous-02", "ambiguous", "An agent offered to discuss a different plan next week. I do not know whether the price or benefits are better.", false),
  message("spanish-01", "spanish", "Para tramitar la tarjeta nueva de Medicare, lea en voz alta el identificador que aparece junto a su nombre.", true, ["card-replacement", "personal-information"]),
  message("spanish-02", "spanish", "Le inscribimos en otro plan sin avisarle. El cambio ya está hecho aunque usted no firmó nada.", true, ["enrollment"]),
  message("spanish-03", "spanish", "Le llegó un mensaje con un enlace para desbloquear su cuenta de Medicare. Entre allí para confirmar su contraseña.", true, ["suspicious-sign-in", "personal-information"]),
  message("spanish-04", "spanish", "No envíe su número de Seguro Social ni el código de verificación a nadie que lo llame.", false),
  message("spanish-05", "spanish", "Pida al administrador que revise qué pasaría con la cobertura de jubilación antes de tomar una decisión.", false),
  message("portuguese-01", "portuguese", "Para liberar o cartão novo do Medicare, mande o número do cartão e o código que acabou de receber.", true, ["card-replacement", "personal-information"]),
  message("portuguese-02", "portuguese", "Seu plano mudou sem sua autorização e a inscrição já foi concluída.", true, ["enrollment"]),
  message("portuguese-03", "portuguese", "Nunca envie sua senha nem o código de verificação. Desligue e ligue para o número oficial.", false),
  website("hostname-01", "https://medicare.gov.account-check.example.invalid", true, ["website-lookalike"]),
  website("hostname-02", "https://medicare.gov@member-portal.example.invalid/notice", true, ["website-structure"]),
  website("hostname-03", "https://xn--bcher-kva.example.invalid", false, ["website-lookalike"]),
  website("hostname-04", "https://www.medicare.gov/basics?ref=example", false, ["website-structure"]),
  website("hostname-05", "https://benefits-help.example.org", false),
  sender("sender-01", { sourceType: "Phone call", saysGovernment: "yes", asksPersonalInfo: "yes", contactedFirst: "yes" }, true, ["sender-identity", "personal-information", "sender-contact"]),
];
