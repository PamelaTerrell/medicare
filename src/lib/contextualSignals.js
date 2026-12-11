// These rules join an action with its object or situation. Keep each linguistic
// scope narrow so that an ordinary mention of Medicare is not a warning.
const caution = /\b(?:never (?:give|send|share|read|tell|provide|pay|use)|(?:do not|don't) (?:give|send|share|read|tell|provide|pay|use)|(?:scammers?|impersonators?) (?:sometimes |often )?(?:may |might |can )?(?:ask|say|tell|claim)|if (?:you see|someone asks|a caller asks)|nunca (?:comparta|envie|diga|repita|entregue|leia|informe|passe)|nao (?:compartilhe|envie|diga|informe|passe|forneca)|(?:si|se) (?:alguien|alguem) (?:le |lhe )?(?:pide|pedir|solicita))\b/;
const education = /\b(?:example of (?:a scam|scam wording)|training example|practice script|fraud alert|community workshop|scam awareness|ejemplo (?:de|para)|exemplo (?:de|para)|aviso de fraude|alerta de golpe)\b/;
// Remove only clauses framed as hypothetical or training. A later independent request
// remains eligible for review, even if it follows protective advice.
export const educationalScenario = /\b(?:if (?:a |the )?(?:message|text|email|caller|ad) (?:says?|asks?|claims?|tells?)|(?:a caller|a scammer|an impersonator) (?:may|might) (?:say|claim|pretend|ask)|(?:si|se) (?:alguien|alguem|un mensaje|uma mensagem) (?:dice|diz|afirma|pede|pide|manda)|(?:un estafador|um golpista) (?:puede|pode) (?:decir|dizer|fingir)|(?:workshop|taller|oficina) (?:used|showed|mostramos|mostrou)|as a scam example|era un ejemplo de engano|exemplo de fraude)\b/;
const requested = /\b(?:returning (?:your|the) call|callback you requested|you (?:requested|ordered) (?:a |your )?(?:replacement|new card)|(?:i|we) (?:requested|ordered) (?:a |my |our )?(?:replacement|new card)|que usted solicito y firmo|em resposta ao seu pedido|que voce solicitou)\b/;

const speak = /\b(?:read (?:it |them )?(?:back|out|aloud)|read me|tell me what is (?:printed|written)|repeat|tell (?:me|us)|say (?:it|them|the)|type|enter|send|copy|give (?:me|us)|share|reply with|dictate|diga(?:me|nos)?|dicte|digame|escriba|envie(?:nos|me)?|lea(?:me|nos)?|repita|leia|digite|mande|informe|passe|fale|dite|leia para mim)\b/;
const namedSecret = /\b(?:numero (?:de|do) (?:beneficiario|medicare|seguro social|cpf|cartao|conta)|(?:senha|pin|codigo) (?:temporario|de acesso|de seguranca|de verificacao)|(?:codigo|clave) (?:de un solo uso|de acceso|temporal|de seguridad|de verificacion)|(?:account|login|recovery|verification|authentication|security) (?:digits|passcode|code))\b/;
const tokens = /\b(?:numbers?|digits|characters|letters|codes?|sequences?|strings?|cifras|letras|digitos|numeros|algarismos|sequencia|codigos?|signos|combinacion|clave|chave)\b/;
const tokenLocation = /\b(?:red white and blue card|beneficiary card|number box|(?:next to|beside|below|under) your name|(?:bottom|along the bottom) of (?:a |your )?(?:blank )?check|(?:just |will )?(?:appeared|arrived|popped up|displayed|sent|lit up)(?: \w+){0,7} (?:phone|screen|text|cell|mobile)|(?:phone|screen|text|mobile)(?: \w+){0,5} (?:displays?|shows?|just sent|appeared)|tarjeta (?:tricolor|roja blanca y azul|(?:de )?medicare)|cartao (?:tricolor|vermelho branco e azul)|(?:text|message) from (?:your|the) bank|(?:clave|codigo) (?:cort[ao] )?(?:que )?(?:le )?(?:salio|llego|aparecio)|mensagem (?:do|de seu) banco|(?:llego|llega|aparecio|aparece)(?: \w+){0,4} (?:movil|celular|pantalla)|cartao (?:do |de )?medicare|(?:chegou|apareceu)(?: \w+){0,4} (?:celular|telefone|tela))\b/;

const planEvent = /\b(?:enrolled|entered your election|processed (?:your|the) enrollment|switched|moved (?:you|me)|new plan (?:takes over|starts)|(?:another|a different) (?:drug |health )?plan (?:is |shows as )?active|welcome (?:letter|packet) (?:from|for) (?:another|a new) plan|(?:confirmation|notice) of enrollment|confirmacao de inscricao|new (?:plan|insurance) card|inscrib\w*|afili\w*|(?:pasamos|pusieron|cambiaron)(?: \w+){0,5} (?:plan|cobertura)|(?:fili|matricul)\w*|(?:mudamos|mudaram|registramos)(?: \w+){0,6} (?:plano|troca|mudanca))\b/;
const noConsent = /\b(?:count(?:ed|s) as (?:your|my) (?:signature|consent)|without (?:your|my) (?:consent|agreement|signature|permission)|(?:i|you) (?:never|did not|didn't) (?:choose|ask|want|sign|agree|approve|consent)|i only (?:asked|called|checked the box)|did not mean to (?:join|apply)|never applied|you (?:declined|refused)|(?:rechazo|no acepto|nunca firme|no autoric[eao]|sin (?:permiso|mi autorizacion|su autorizacion))|(?:nao queria|nao escolhi|nao autorizei|nao assinei|nunca assinei|recusou|sem (?:permissao|autorizacao|consentimento)))\b/;
const card = /\b(?:medicare cards?|cards? (?:printed|issued)|red white and blue card|(?:your|the|current) card|tarjetas? (?:del? )?medicare|tarjeta (?:actual|tricolor)|cartao (?:do |de )?medicare|cartao (?:atual|tricolor))\b/;
const cardInvalid = /\b(?:stops? working|will (?:stop|be turned off|be canceled)|can no longer (?:be used|use it)|will no longer (?:work|be accepted)|being (?:replaced|retired)|stop being accepted|no longer (?:work|be honored)|anulad\w*|deixar de valer|card swap|(?:replace|replacement) (?:is )?(?:required|mandatory)|(?:se |sera )?(?:cancela|cancelada|desactiva|retirada)|deja(?:ra)? de (?:servir|funcionar)|perde(?:ra)? a validade|(?:vai|sera) (?:bloqueado|cancelado)|deixa(?:ra)? de funcionar)\b/;
const cardContext = /\b(?:medicare|red white and blue|retirement benefits|card swap|assigned (?:a |everyone a )?new card|replacement in the mail|tarjeta tricolor|cartao tricolor|reemplazo|substituicao)\b/;

const billing = /\b(?:medicare (?:summary notice|statement|was billed)|explanation of benefits|(?:quarterly|monthly) (?:statement|summary) (?:lists?|shows?)|(?:plan|insurance) (?:statement|bill)|(?:my|the) (?:statement|invoice)|(?:claim|charge|billing) (?:shows?|lists?)|(?:summary|statement) (?:shows?|lists?)|resumen (?:de )?medicare|estado de cuenta|cargo(?:s)?|cobro(?:s)?|(?:extrato|demonstrativo|fatura) (?:do |de )?(?:medicare|plano)|cobranc(?:a|as))\b/;
const missingService = /\b(?:nobody (?:came|visited|showed up)|no (?:nurse|therapist|clinician|provider) (?:came|visited|showed up)|(?:i have |i had |i )?never (?:used|met|went|received|had|visited|ordered|seen|saw|been in|set foot)|(?:i )?(?:did not|didn't) (?:recognize|receive|have|order|go|visit|get)|nunca (?:me atendieron|recibi|pedi|me entregaron)|no me (?:hicieron|atendieron|dieron|entregaron|visitaron)|(?:ni siquiera |no )conozco|nunca (?:recebi|pedi|fui|vi|usei|solicitei)|nao (?:fiz|reconheco|recebi|pedi|solicitei|conheco))\b/;
const agency = /\b(?:federal (?:medicare|enrollment|benefits) (?:office|authority|department)|federal medicare (?:[a-z]+ ){1,4}(?:office|division|unit|team)|oficina federal (?:de |del )?medicare|equipe federal (?:[a-z]+ ){0,5}(?:do |de )?medicare|official medicare (?:agent|office|authority)|(?:authority|department) (?:for|of) (?:medicare|social security)|autoridad (?:federal|oficial) (?:de |del )?(?:medicare|seguro social)|(?:soy|somos|llamamos) (?:de |del )?(?:la oficina de )?medicare|autoridade (?:federal|oficial) (?:do |de )?medicare|(?:sou|somos|ligamos) (?:do |de )?(?:escritorio do )?medicare)\b/;
const agencyClaim = /\b(?:this is|we (?:are|operate|represent)|(?:we|our office) (?:act|serves?) as|calling|our (?:office|certificate|company|agency|team)|penalty|required to|soy|somos|llamamos|nuestra oficina|le (?:cobraremos|cerraremos)|(?:hablo|llamo) (?:de|desde)|sou|somos|ligamos|nosso escritorio|multa)\b/;

const claimedDelegation = /\b(?:medicare (?:authorized|appointed|deputized|delegated|empowered)|(?:authorized|appointed|deputized|delegated) by medicare|(?:medicare|el gobierno) (?:nos nombro|nos autorizo|nos delego)|(?:medicare|o governo) (?:nos autorizou|nos credenciou|nos nomeou)|actua(?:mos)? en nombre del gobierno|atuamos em nome do governo)\b/;
const coercedAction = /\b(?:must|only way|required|mandatory|penalty|mark.{0,25}incomplete|(?:requisito|obligatori[oa]|sancion|multa)|(?:exige|obrigatori[oa]|perder.{0,20}beneficios))\b/;
const signInAdvice = /\b(?:leave (?:the|that|its) link alone|(?:open|use) (?:your|the) (?:usual|official|trusted) (?:app|website)|(?:ignore|delete) this notice|retorne ao aplicativo|ign[oó]relo|abra sua conta pelo aplicativo)\b/;

const access = /\b(?:sign in|log ?in|verify|reactivat\w*|unlock|confirm (?:access|identity)|valid[ea] (?:el acceso|su identidad)|verificacion|bloquead\w*|confirme o login|restor\w*|suspend\w*|restablec\w*|(?:entre|ingrese|acceda) por|confirmar (?:el acceso|su identidad)|desbloque\w*|reativ\w*|validar o acesso|(?:entre|acesse) (?:pelo|por este))\b/;
const link = /\b(?:link|attachment|qr code|scan (?:the|this) code|escaneie (?:o|este) (?:quadrado|codigo)|escanee (?:el|este) (?:cuadro|codigo)|page|portal|enlace|vinculo|pagina|codigo qr|pelo endereco)\b/;
const account = /\b(?:benefits?|account|medicare|profile|coverage|beneficios?|cuenta|perfil|cobertura|conta|cadastro)\b/;

const benefit = /\b(?:medicare|plan|benefit(?:s)?|allowance|cash|grocery|dinero|beneficio(?:s)?|auxilio|cartao|vale alimentacao|alimentos|prescricoes|receitas|medicamentos)\b/;
const unconditional = /\b(?:everyone|every (?:person|beneficiary)|all (?:people|members|beneficiaries)|no (?:location|eligibility|income|plan|zip code) (?:rules|limits|requirements|restrictions)|no matter (?:where|which|your)|regardless of (?:where|zip|income|plan)|cualquier (?:beneficiario|persona)|todos (?:los|las) (?:beneficiarios|personas)|sin (?:requisitos|restricciones)|no importa (?:donde|su|que plan)|qualquer beneficiario|todos os beneficiarios|sem (?:requisitos|restricoes|condicoes)|qualquer farmacia|any pharmacy|every prescription|independente (?:do|da))\b/;
const promise = /\b(?:gets?|receives?|guarantee\w*|qualif\w*|money|allowance|benefit(?:s)?|garant\w*|dinero|auxilio|valor|recebe\w*)\b/;

const patterns = [
  ["personal-information", [speak, namedSecret]],
  ["personal-information", [speak, tokens, tokenLocation], true],
  ["card-replacement", [card, cardInvalid, cardContext], true],
  ["enrollment", [planEvent, noConsent], true],
  ["unexpected-charges", [billing, missingService], true],
  ["government", [agency, agencyClaim]],
  ["government", [claimedDelegation, coercedAction], true],
  ["suspicious-sign-in", [access, link, account], true],
  ["eligibility", [benefit, unconditional, promise], true],
];

function matchScope(id, tests, scope) {
  if (!tests.every((pattern) => pattern.test(scope)) || caution.test(scope) || requested.test(scope)) return false;
  // For enrollment or billing, a matched denial can be the evidence in a complaint.
  if (id === "government") return !/\b(?:we are not|we are independent of|no somos|nao somos|sem vinculo com)\b.{0,65}\b(?:government|medicare|gobierno|governo)\b/.test(scope);
  if (id === "card-replacement") return !/\b(?:not|no|nao) (?:\w+ ){0,3}(?:cancel|expire|desativ|deixa|funcionar)\w*\b/.test(scope);
  if (id === "suspicious-sign-in") return !signInAdvice.test(scope) && !/\b(?:no (?:sign in )?link|never click|using (?:your|the) usual|you already use)\b/.test(scope);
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
    if (!clause || education.test(clause) || educationalScenario.test(clause)) continue;
    const next = clauses[i + 1];
    const hasPair = next && clause.length + next.length <= 320 && !education.test(next) && !educationalScenario.test(next);
    for (const [id, tests, adjacent] of patterns) {
      if (!found.has(id) && (matchScope(id, tests, clause) ||
          (adjacent && hasPair && matchScope(id, tests, clause + " " + next)))) {
        found.add(id);
      }
    }
  }
  return found;
}
