import crypto from "node:crypto";

/**
 * Proteção server-only dos celulares da Demo.
 *
 * - HMAC-SHA256: comparação estável sem guardar o número nem um hash de baixa
 *   entropia que possa ser enumerado.
 * - AES-256-GCM: recuperação exclusivamente no servidor para código, lembrete
 *   e resumo. Cada cifra usa nonce aleatório e autenticação.
 *
 * A chave raiz nunca vai para o navegador, banco, log ou mensagem do modelo.
 */

const VERSAO = "v1";
const VARIAVEL = "DEMO_DADOS_SECRET";

export type TelefoneProtegido = {
  hash: string;
  cifrado: string;
};

function chaveRaiz(segredo = process.env[VARIAVEL]): Buffer {
  if (!segredo) throw new Error(`${VARIAVEL} não configurada`);
  const normalizado = segredo.trim();
  if (!normalizado) throw new Error(`${VARIAVEL} não configurada`);

  // Formato preferencial: 32 bytes codificados em base64url. A Vercel também
  // permite cadastrar segredos opacos longos; nesses casos derivamos uma
  // chave de tamanho fixo com SHA-256, sem reduzir a entropia nem expor o
  // valor. Segredos curtos continuam falhando fechados.
  if (/^[A-Za-z0-9_-]+={0,2}$/.test(normalizado)) {
    const decodificado = Buffer.from(normalizado, "base64url");
    if (decodificado.length === 32) return decodificado;
  }
  if (Buffer.byteLength(normalizado, "utf8") < 32) {
    throw new Error(`${VARIAVEL} precisa ter ao menos 32 bytes`);
  }
  return crypto
    .createHash("sha256")
    .update("kolo-demo:raiz:v1\0", "utf8")
    .update(normalizado, "utf8")
    .digest();
}

function derivar(raiz: Buffer, uso: "hash" | "cifra" | "resumo"): Buffer {
  return crypto.createHmac("sha256", raiz).update(`kolo-demo:${uso}:v1`).digest();
}

function resumoCanonico(demoId: string, resumo: string): string {
  const id = String(demoId).trim();
  const texto = String(resumo).trim();
  if (!id || !texto || Buffer.byteLength(texto, "utf8") > 6_000) {
    throw new Error("resumo da Demo inválido");
  }
  return `${id.length}:${id}:${texto}`;
}

/**
 * Vincula o resumo visto na tela à sessão que o gerou. O navegador devolve o
 * texto e esta assinatura ao pedir o envio; o servidor não aceita texto
 * alterado e também não precisa gerar um segundo resumo.
 */
export function assinarResumoDemo(demoId: string, resumo: string, segredo?: string): string {
  const chave = derivar(chaveRaiz(segredo), "resumo");
  const mac = crypto.createHmac("sha256", chave)
    .update(resumoCanonico(demoId, resumo), "utf8")
    .digest("base64url");
  return `${VERSAO}.${mac}`;
}

export function validarResumoDemo(
  demoId: string,
  resumo: string,
  assinatura: string,
  segredo?: string,
): boolean {
  try {
    const esperado = Buffer.from(assinarResumoDemo(demoId, resumo, segredo), "utf8");
    const recebido = Buffer.from(String(assinatura), "utf8");
    return esperado.length === recebido.length && crypto.timingSafeEqual(esperado, recebido);
  } catch {
    return false;
  }
}

function telefoneCanonico(valor: string): string {
  if (!/^\+55\d{11}$/.test(valor)) throw new Error("celular canônico inválido");
  return valor;
}

export function protegerTelefone(
  telefoneE164: string,
  segredo?: string,
): TelefoneProtegido {
  const telefone = telefoneCanonico(telefoneE164);
  const raiz = chaveRaiz(segredo);
  const chaveHash = derivar(raiz, "hash");
  const chaveCifra = derivar(raiz, "cifra");
  const hash = crypto
    .createHmac("sha256", chaveHash)
    .update(`telefone:${telefone}`)
    .digest("hex");
  const nonce = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", chaveCifra, nonce);
  cipher.setAAD(Buffer.from("kolo:demo:telefone:v1"));
  const conteudo = Buffer.concat([cipher.update(telefone, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    hash: `${VERSAO}:${hash}`,
    cifrado: [VERSAO, nonce.toString("base64url"), tag.toString("base64url"), conteudo.toString("base64url")].join("."),
  };
}

export function revelarTelefone(cifrado: string, segredo?: string): string {
  const [versao, nonce64, tag64, conteudo64, sobra] = String(cifrado).split(".");
  if (versao !== VERSAO || !nonce64 || !tag64 || !conteudo64 || sobra) {
    throw new Error("celular cifrado inválido");
  }
  const chave = derivar(chaveRaiz(segredo), "cifra");
  try {
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      chave,
      Buffer.from(nonce64, "base64url"),
    );
    decipher.setAAD(Buffer.from("kolo:demo:telefone:v1"));
    decipher.setAuthTag(Buffer.from(tag64, "base64url"));
    const telefone = Buffer.concat([
      decipher.update(Buffer.from(conteudo64, "base64url")),
      decipher.final(),
    ]).toString("utf8");
    return telefoneCanonico(telefone);
  } catch {
    throw new Error("não foi possível revelar o celular da Demo");
  }
}

export function pareceTelefoneCifrado(valor: string | null | undefined): boolean {
  return typeof valor === "string" && valor.startsWith(`${VERSAO}.`);
}
