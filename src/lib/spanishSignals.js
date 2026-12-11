const medicareNumber = /\b(?:numero|identificacion|datos|clave|codigo) (?:(?:de |del )(?:su |tu |la )?(?:tarjeta (?:de )?)?)?(?:medicare|seguro social|cuenta bancaria)\b|\b(?:numero|datos) (?:de su |de tu |de la |de )?(?:cuenta bancaria|tarjeta de credito)\b/;
const request = /\b(?:envi(?:e|a|elo|alo|enos|anos|eme|ame|ar)|compart(?:a|e|ir)|d(?:e|a|eme|enos|ame|anos)|proporcione|proporciona|proporcione(?:nos|me)|indique|facilite|entregue|escriba|ingrese|necesit(?:a|amos|o)|confirme|confirma|verifique|verifica|diga|dicte|pedimos|solicito|solicita(?:mos)?)\b/;
const protective = /\b(?:nunca|jamas|no|evite)\b(?:\s+\w+){0,4}\s*$/;
const card = /\b(?:tarjeta (?:de )?medicare|tarjeta (?:nueva|actualizada|de reemplazo) (?:de )?medicare)\b/;
const cardChange = /\b(?:nuev[ao]|reemplaz\w*|renov\w*|caduc\w*|venc\w*|desactiv\w*|invalid\w*|retir\w*|activ\w*)\b/;
const enrollment = /\b(?:cambi\w* (?:de |su |mi |tu )?(?:plan|cobertura)|(?:plan|cobertura) (?:cambio|fue cambiado)|inscrib\w*|inscrit\w*|inscripcion|afili\w*)\b/;
const unauthorized = /\b(?:sin (?:su |mi |tu )?(?:permiso|consentimiento|autorizacion)|(?:no|nunca|jamas) (?:di|dio|diste|ped[ií]|solicite|acepte|autorice|firme|accedi)|no autorizad[oa])\b/;
const educational = /\b(?:ejemplo de (?:una )?estafa|taller|material educativo|campana de prevencion|puede solicitar|puedes solicitar|como (?:puedo|solicitar)|ya solicite|ya pedi)\b/;
const source = { label: "FTC guidance on Medicare impersonation (Spanish)", href: "https://consumidor.ftc.gov/articulos/como-evitar-una-estafa-de-impostores-del-gobierno" };

export function spanishWarningIds(value) {
  const clauses = value.normalize("NFKD").toLowerCase().replace(/\p{Mark}|\p{Cf}/gu, "")
    .split(/[.!?;\n]+|\b(?:pero|sin embargo)\b/)
    .map((part) => part.replace(/[^a-z0-9\s]/g, " "));
  const ids = new Set();
  for (const [index, clause] of clauses.entries()) {
    if (educational.test(clause)) continue;
    const asked = request.exec(clause);
    const asks = asked && !protective.test(clause.slice(0, asked.index)) &&
      !/\b(?:no (?:es necesario|se requiere)|no debe)\b/.test(clause);
    if (asks && medicareNumber.test(clause)) ids.add("personal-information");
    if (card.test(clause) && cardChange.test(clause) &&
      !/\b(?:no|nunca|jamas) (?:necesita|pida|requiere|debe|esta|se|ha|le|caduco|vence)|\b(?:solicite|pida) (?:una |su |tu )?(?:tarjeta|reemplazo)/.test(clause)) {
      ids.add("card-replacement");
    }
    if (enrollment.test(clause) && unauthorized.test(clause + " " + (clauses[index + 1] ?? "")) &&
      !/\b(?:no|nunca|jamas) (?:vamos a |lo |la |le |te )?(?:inscrib|cambi|afili)/.test(clause) &&
      !/\b(?:si alguien|si lo|si le|si te|en caso de)\b/.test(clause)) {
      ids.add("enrollment");
    }
  }
  return ids;
}

export const spanishWarningSource = source;
