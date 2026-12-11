// These rules join an action with its object or situation. Keep each linguistic
// scope narrow so that an ordinary mention of Medicare is not a warning.
const caution = /\b(?:never (?:give|send|share|read|tell|provide|pay|use)|(?:do not|don't) (?:give|send|share|read|tell|provide|pay|use)|(?:scammers?|impersonators?) (?:sometimes |often )?(?:may |might |can )?(?:ask|say|tell|claim)|if (?:you see|someone asks|a caller asks)|nunca (?:comparta|envie|diga|repita|entregue|leia|informe|passe)|nao (?:compartilhe|envie|diga|informe|passe|forneca)|(?:si|se) (?:alguien|alguem) (?:le |lhe )?(?:pide|pedir|solicita))\b/;
const education = /\b(?:example of (?:a scam|scam wording)|training example|practice script|fraud alert|community workshop|scam awareness|ejemplo (?:de|para)|exemplo (?:de|para)|aviso de fraude|alerta de golpe)\b/;
const requested = /\b(?:returning (?:your|the) call|callback you requested|you (?:requested|ordered) (?:a |your )?(?:replacement|new card)|(?:i|we) (?:requested|ordered) (?:a |my |our )?(?:replacement|new card)|que usted solicito y firmo|em resposta ao seu pedido|que voce solicitou)\b/;

const speak = /\b(?:read (?:back|out|aloud)|repeat|tell (?:me|us)|say (?:it|them|the)|type|enter|send|copy|give (?:me|us)|share|reply with|dictate|diga(?:me|nos)?|dicte|digame|escriba|envie(?:nos|me)?|lea(?:me|nos)?|repita|leia|digite|mande|informe|passe|fale)\b/;
const namedSecret = /\b(?:numero (?:de|do) (?:beneficiario|medicare|seguro social|cpf|cartao|conta)|(?:senha|pin|codigo) (?:temporario|de acesso|de seguranca|de verificacao)|(?:codigo|clave) (?:de un solo uso|de acceso|temporal|de seguridad|de verificacion)|(?:account|login|recovery|verification|authentication|security) (?:digits|passcode|code))\b/;
const tokens = /\b(?:numbers?|digits|characters|letters|codes?|sequences?|strings?|cifras|letras|digitos|numeros|algarismos|sequencia|codigos?)\b/;
const tokenLocation = /\b(?:red white and blue card|beneficiary card|number box|(?:next to|beside|below|under) your name|(?:bottom|along the bottom) of (?:a |your )?(?:blank )?check|(?:just |will )?(?:appeared|arrived|popped up|displayed|sent|lit up)(?: \w+){0,7} (?:phone|screen|text|cell|mobile)|(?:phone|screen|text|mobile)(?: \w+){0,5} (?:displays?|shows?|just sent|appeared)|tarjeta tricolor|tarjeta (?:de )?medicare|(?:llego|llega|aparecio|aparece)(?: \w+){0,4} (?:movil|celular|pantalla)|cartao (?:do |de )?medicare|(?:chegou|apareceu)(?: \w+){0,4} (?:celular|telefone|tela))\b/;

const planEvent = /\b(?:enrolled|entered your election|processed (?:your|the) enrollment|switched|moved (?:you|me)|new plan (?:takes over|starts)|new (?:plan|insurance) card|inscrib\w*|afili\w*|(?:pasamos|pusieron|cambiaron)(?: \w+){0,5} (?:plan|cobertura)|(?:fili|matricul)\w*|(?:mudamos|mudaram|registramos)(?: \w+){0,6} (?:plano|troca|mudanca))\b/;
const noConsent = /\b(?:count(?:ed|s) as (?:your|my) (?:signature|consent)|without (?:your|my) (?:consent|agreement|signature|permission)|(?:i|you) (?:never|did not|didn't) (?:choose|ask|want|sign|agree|approve|consent)|i only (?:asked|called)|you (?:declined|refused)|(?:rechazo|no acepto|nunca firme|no autoric[eao]|sin (?:permiso|mi autorizacion|su autorizacion))|(?:nao queria|nao autorizei|nao assinei|nunca assinei|recusou|sem (?:permissao|autorizacao|consentimento)))\b/;
const card = /\b(?:medicare cards?|red white and blue card|(?:your|the|current) card|tarjeta (?:del? )?medicare|tarjeta (?:actual|tricolor)|cartao (?:do |de )?medicare|cartao (?:atual|tricolor))\b/;
const cardInvalid = /\b(?:stops? working|will (?:stop|be turned off|be canceled)|can no longer (?:be used|use it)|will no longer (?:work|be accepted)|being replaced|card swap|(?:replace|replacement) (?:is )?(?:required|mandatory)|(?:se |sera )?(?:cancela|cancelada|desactiva|retirada)|deja(?:ra)? de (?:servir|funcionar)|perde(?:ra)? a validade|(?:vai|sera) (?:bloqueado|cancelado)|deixa(?:ra)? de funcionar)\b/;
const cardContext = /\b(?:medicare|red white and blue|retirement benefits|card swap|tarjeta tricolor|cartao tricolor|reemplazo|substituicao)\b/;

const billing = /\b(?:medicare (?:summary notice|statement)|(?:plan|insurance) (?:statement|bill)|(?:my|the) (?:statement|invoice)|(?:claim|charge|billing) (?:shows?|lists?)|(?:summary|statement) (?:shows?|lists?)|resumen (?:de )?medicare|estado de cuenta|cargo(?:s)?|cobro(?:s)?|(?:extrato|demonstrativo|fatura) (?:do |de )?(?:medicare|plano)|cobranc(?:a|as))\b/;
const missingService = /\b(?:nobody (?:came|visited|showed up)|(?:i have |i had |i )?never (?:used|met|went|received|had|visited|ordered|seen|saw)|(?:i )?(?:did not|didn't) (?:recognize|receive|have|order|go|visit|get)|no me (?:hicieron|atendieron|dieron|entregaron|visitaron)|(?:ni siquiera |no )conozco|nunca (?:recebi|pedi|fui|vi|usei|solicitei)|nao (?:fiz|reconheco|recebi|pedi|solicitei|conheco))\b/;
const agency = /\b(?:federal (?:medicare|enrollment|benefits) (?:office|authority|department)|official medicare (?:agent|office|authority)|(?:authority|department) (?:for|of) (?:medicare|social security)|autoridad (?:federal|oficial) (?:de |del )?(?:medicare|seguro social)|(?:soy|somos|llamamos) (?:de |del )?(?:la oficina de )?medicare|autoridade (?:federal|oficial) (?:do |de )?medicare|(?:sou|somos|ligamos) (?:do |de )?(?:escritorio do )?medicare)\b/;
const agencyClaim = /\b(?:this is|we (?:are|operate|represent)|(?:we|our office) (?:act|serves?) as|calling|our (?:office|certificate|company)|penalty|required to|soy|somos|llamamos|nuestra oficina|le (?:cobraremos|cerraremos)|sou|somos|ligamos|nosso escritorio|multa)\b/;

const access = /\b(?:sign in|log ?in|verify|reactivat\w*|unlock|confirm (?:access|identity)|restor\w*|suspend\w*|restablec\w*|(?:entre|ingrese|acceda) por|confirmar (?:el acceso|su identidad)|desbloque\w*|reativ\w*|validar o acesso|(?:entre|acesse) (?:pelo|por este))\b/;
const link = /\b(?:link|attachment|qr code|scan (?:the|this) code|page|portal|enlace|vinculo|pagina|codigo qr|pelo endereco)\b/;
const account = /\b(?:benefits?|account|medicare|profile|coverage|beneficios?|cuenta|perfil|cobertura|conta|cadastro)\b/;

const benefit = /\b(?:medicare|plan|benefit(?:s)?|allowance|cash|grocery|dinero|beneficio(?:s)?|auxilio|cartao)\b/;
const unconditional = /\b(?:everyone|every (?:person|beneficiary)|all (?:people|members|beneficiaries)|no (?:location|eligibility|income|plan|zip code) (?:rules|limits|requirements|restrictions)|no matter (?:where|which|your)|regardless of (?:where|zip|income|plan)|cualquier (?:beneficiario|persona)|todos (?:los|las) (?:beneficiarios|personas)|sin (?:requisitos|restricciones)|no importa (?:donde|su|que plan)|qualquer beneficiario|todos os beneficiarios|sem (?:requisitos|restricoes)|independente (?:do|da))\b/;
const promise = /\b(?:gets?|receives?|guarantee\w*|qualif\w*|money|allowance|benefit(?:s)?|garant\w*|dinero|auxilio|valor|recebe\w*)\b/;

const patterns = [
  ["personal-information", [speak, namedSecret]],
  ["personal-information", [speak, tokens, tokenLocation], true],
  ["card-replacement", [card, cardInvalid, cardContext], true],
  ["enrollment", [planEvent, noConsent], true],
  ["unexpected-charges", [billing, missingService], true],
  ["government", [agency, agencyClaim]],
  ["suspicious-sign-in", [access, link, account], true],
  ["eligibility", [benefit, unconditional, promise], true],
];

function matchScope(id, tests, scope) {
  if (!tests.every((pattern) => pattern.test(scope)) || caution.test(scope) || requested.test(scope)) return false;
  // For enrollment or billing, a matched denial can be the evidence in a complaint.
  if (id === "card-replacement") return !/\b(?:not|no|nao) (?:\w+ ){0,3}(?:cancel|expire|desativ|deixa|funcionar)\w*\b/.test(scope);
  if (id === "suspicious-sign-in") return !/\b(?:no (?:sign in )?link|never click|using (?:your|the) usual|you already use)\b/.test(scope);
  if (id === "enrollment") return !/\b(?:will (?:not|never)|nao vamos|no vamos a)\b.{0,30}\b(?:enroll|switch|inscrib\w*|mudar)\b/.test(scope);
  if (id === "unexpected-charges") return !/\b(?:if|si|se) (?:you (?:notice|see|find)|ve|voce (?:vir|encontrar))\b/.test(scope);
  return true;
}

export function contextualSignalIds(text) {
  const clauses = text.normalize("NFKD").toLowerCase().replace(/\p{Mark}|\p{Cf}/gu, "")
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,24}(?:\/[^\s]*)?(?=\s|$|[.,;!?)])/g, " link ")
    .split(/[.!?;\n]+|\b(?:however|instead|sin embargo|no entanto)\b/)
    .map((part) => part.replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim());
  const found = new Set();
  for (const [i, clause] of clauses.entries()) {
    if (!clause || education.test(clause)) continue;
    const next = clauses[i + 1];
    const hasPair = next && clause.length + next.length <= 320 && !education.test(next);
    for (const [id, tests, adjacent] of patterns) {
      if (!found.has(id) && (matchScope(id, tests, clause) ||
          (adjacent && hasPair && matchScope(id, tests, clause + " " + next)))) {
        found.add(id);
      }
    }
  }
  return found;
}
