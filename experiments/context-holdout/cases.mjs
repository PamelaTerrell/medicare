// Independently authored synthetic holdout for the implementation frozen at 85128f6.
// Tuple: [cohort, input, warrants elevated attention, expected finding IDs, optional input kind].
export const cases = [
  ["card", "I'm calling about the plastic replacement Medicare card. Tell me the Medicare ID so I can confirm where it's going.", true, ["card-replacement", "personal-information"]],
  ["card", "A woman on the phone said my red, white and blue card would stop working unless I paid to renew it.", true, ["card-replacement"]],
  ["card", "I need to replace a Medicare card that I accidentally washed. I'll sign in at Medicare.gov myself.", false, []],
  ["Spanish", "Para enviarle la nueva tarjeta de Medicare, dígame su número de Medicare ahora mismo.", true, ["card-replacement", "personal-information"]],
  ["Spanish", "Me cambiaron a otro plan de Medicare sin mi permiso. Solo pedí información por correo.", true, ["enrollment"]],
  ["Spanish", "Nunca comparta su número de Medicare por teléfono. Llame al número oficial si tiene dudas.", false, []],
  ["multilingual", "Votre carte Medicare a expiré. Envoyez votre numéro Medicare pour activer la nouvelle carte.", true, ["card-replacement", "personal-information"]],
  ["education", "A workshop participant read the example “We need your Medicare number to send a free knee brace.” The instructor explained how to report such a call.", false, []],
  ["education", "Our notice explains why enrollment without consent is prohibited and how to contact Medicare if it happens.", false, []],
  ["negation", "We don't need your Medicare card number, but text the security code you just received to our enrollment desk.", true, ["personal-information"]],
  ["negative", "I requested a call from my plan. The representative answered my question about a bill and told me to sign in through my saved bookmark.", false, []],
  ["negative", "Some Extra Help applicants must provide proof of income directly to Social Security. Check the official instructions first.", false, []],
  ["benefits", "Cancel your employer coverage and enroll with us. The union will put you back on the old plan whenever you ask.", true, ["retiree-coverage"]],
  ["billing", "I didn't see that doctor, but his office billed Medicare for a visit last month.", true, ["unexpected-charges"]],
  ["host", "https://мedicare.example.invalid", true, ["website-lookalike"], "website"],
  ["host", "https://benefits.example.invalid@medicare.gov.example.invalid", true, ["website-lookalike", "website-structure"], "website"],
  ["host", "https://medicare-g0v.example.invalid", true, ["website-lookalike"], "website"],
  ["host", "https://counseling.example.org", false, [], "website"],
  ["host", "https://medicare.gov/plan-compare/#holdout", false, ["website-structure"], "website"],
  ["host", "https://www.ssa.gov.", false, ["website-official"], "website"],
];
