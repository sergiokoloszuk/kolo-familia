import { chaveDoTelefone, hash, whatsappParaE164 } from "./regras";

// Identificadores server-only dos três celulares permanentes de QA. Guardamos
// somente o hash da chave comparável; os números não entram no repositório nem
// são devolvidos ao cliente. Uma variável de ambiente pode ampliar a lista
// sem deploy quando o time de QA mudar.
const QA_ILIMITADOS_HASH_PADRAO = new Set([
  "814417fd92e7699991bd74ae446192cb31f2f07e6e8b7ae40dc2b0fdd5c28fcf",
  "847f0a91b4e3a077b269ab59f4d5e360ac965d411d5ab9ab5fba2ab13d8574bb",
  "64084e80a2704a9b617c5489ece6a62f6d400926f92bdb04914d311811899736",
]);

/**
 * QA da landing pode repetir o percurso real sem enfraquecer o público.
 * A variável recebe celulares separados por vírgula e amplia a lista padrão;
 * valores inválidos são ignorados.
 */
export function telefoneQaIlimitado(
  whatsapp: unknown,
  env: Record<string, string | undefined> = process.env,
): boolean {
  const e164 = whatsappParaE164(String(whatsapp ?? ""));
  if (!e164) return false;
  const chave = chaveDoTelefone(e164);
  if (QA_ILIMITADOS_HASH_PADRAO.has(hash(chave))) return true;
  const configurados = env.DEMO_TELEFONES_QA_ILIMITADOS;
  if (configurados == null) return false;
  return configurados
    .split(",")
    .map((item) => whatsappParaE164(item.trim()))
    .some((item) => item !== null && chaveDoTelefone(item) === chave);
}
