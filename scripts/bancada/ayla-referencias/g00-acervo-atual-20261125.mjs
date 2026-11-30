/**
 * Leitura editorial autorizada separadamente, nunca ativação de conteúdo.
 * Não executar automaticamente em build/teste/deploy. Não lê famílias/logs.
 * CLI: node <este-arquivo> --origem-confirmada=https://HOST --saida=tentativa-N.json
 * O integrador fornece as duas envs sem imprimi-las. Não carrega arquivo .env.
 * Exit 0 = GET/comparação concluídos; NÃO significa aprovação ou runtime provado.
 */
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, openSync, writeFileSync, closeSync } from "node:fs";
import { dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { isIP } from "node:net";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const CATALOGO = "docs/documentos-ayla/catalogo-curadoria-2026-11-23.json";
const PILOTOS = "docs/documentos-ayla/referencias-piloto-2026-11-23.json";
const SNAPSHOT = "tmp/ayla-referencias-snapshot.json";
const SAIDA = "outputs/ayla-publicacao-20261125";
export const CAMPOS = Object.freeze([
  "titulo", "status", "versao", "versao_curta", "versao_conversa", "quando_usar",
  "passos_praticos", "erros_comuns", "atividades_praticas", "crencas_adulto",
  "skills_relacionadas", "tags", "peso_relevancia", "faixa_etaria_min", "faixa_etaria_max",
  "texto_original", "origem", "referencia_bibliografica",
]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class ErroSeguro extends Error {
  constructor(codigo) { super(codigo); this.codigo = codigo; }
}
const exigir = (condicao, codigo) => { if (!condicao) throw new ErroSeguro(codigo); };
export const sha256 = texto => createHash("sha256").update(texto, "utf8").digest("hex");
const serializar = valor => JSON.stringify(valor, (_chave, item) => {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    return Object.fromEntries(Object.keys(item).sort().map(chave => [chave, item[chave]]));
  }
  return item;
});
const hashValor = valor => sha256(serializar(valor));

export function validarDestino(base, origemConfirmada) {
  exigir(typeof base === "string" && base.trim(), "configuracao_ausente");
  exigir(typeof origemConfirmada === "string" && origemConfirmada.trim(), "origem_nao_confirmada");
  let url, confirmada;
  try { url = new URL(base); confirmada = new URL(origemConfirmada); }
  catch { throw new ErroSeguro("origem_invalida"); }
  const aceitavel = u => u.protocol === "https:" && !u.username && !u.password &&
    u.pathname === "/" && !u.search && !u.hash && !u.port &&
    /^[a-z0-9.-]+$/i.test(u.hostname) && u.hostname.includes(".") &&
    !isIP(u.hostname) && !/(?:^|\.)(?:localhost|local|internal|test|invalid)$/i.test(u.hostname);
  exigir(aceitavel(url) && aceitavel(confirmada), "origem_duvidosa");
  exigir(url.origin === confirmada.origin, "origem_divergente");
  return url.origin;
}

export function prepararExpectativas(catalogo, pilotos, snapshot) {
  exigir(Array.isArray(catalogo?.unidades) && Array.isArray(pilotos) && Array.isArray(snapshot?.bps), "fontes_locais_invalidas");
  const unidades = catalogo.unidades;
  exigir(unidades.length === 7 && new Set(unidades.map(u => u.id)).size === 7 && unidades.every(u => UUID.test(u.id)), "catalogo_fora_do_escopo");
  exigir(unidades.filter(u => u.fonte === "REF P01-A/B").length === 4 &&
    ["REF L01", "REF L02", "REF L03"].every(f => unidades.filter(u => u.fonte === f).length === 1), "fontes_fora_do_escopo");
  return unidades.map(u => {
    const livro = u.fonte !== "REF P01-A/B";
    const candidatos = (livro ? pilotos : snapshot.bps).filter(bp => bp.id === u.id);
    exigir(candidatos.length === 1, "baseline_local_ausente_ou_duplicado");
    const linha = candidatos[0];
    exigir(typeof linha.versao_conversa === "string" && sha256(linha.versao_conversa) === u.versaoConteudoSha256, "hash_catalogo_divergente");
    return { id: u.id, fonte: u.fonte, estadoEditorial: u.estado,
      aprovacaoHumana: u.aprovacaoHumana, baseline: livro ? PILOTOS : SNAPSHOT,
      hashCatalogoConversa: u.versaoConteudoSha256, linha };
  });
}

export function carregarExpectativas(root = ROOT) {
  const arquivos = [CATALOGO, PILOTOS, SNAPSHOT].map(arquivo => {
    const texto = readFileSync(resolve(root, arquivo), "utf8");
    return { arquivo, sha256: sha256(texto), dados: JSON.parse(texto) };
  });
  exigir(arquivos[0].dados.pacoteExistente?.sha256 === arquivos[1].sha256, "hash_pacote_divergente");
  return { expectativas: prepararExpectativas(...arquivos.map(a => a.dados)),
    arquivos: arquivos.map(({ arquivo, sha256 }) => ({ arquivo, sha256 })),
    snapshotEm: arquivos[2].dados.criadoEm ?? null };
}

export function compararLinhas(expectativas, linhas) {
  exigir(Array.isArray(linhas) && linhas.length <= 7, "resposta_fora_do_escopo");
  const permitidos = new Set(expectativas.map(e => e.id));
  exigir(linhas.every(l => l && permitidos.has(l.id)) && new Set(linhas.map(l => l.id)).size === linhas.length, "ids_inesperados_ou_duplicados");
  return expectativas.map(e => {
    const atual = linhas.find(l => l.id === e.id);
    const base = { id: e.id, fonte: e.fonte, baseline: e.baseline,
      estadoEditorialLocal: e.estadoEditorial, aprovacaoHumanaLocal: e.aprovacaoHumana,
      existeNoBancoConsultado: Boolean(atual) };
    if (!atual) return { ...base, comparacao: "ausente_nesta_leitura_nao_prova_retirada" };
    const campos = Object.fromEntries(CAMPOS.map(campo => {
      const esperadoConhecido = Object.hasOwn(e.linha, campo);
      const recebido = Object.hasOwn(atual, campo);
      return [campo, { baselineDisponivel: esperadoConhecido, recebido,
        hashEsperado: esperadoConhecido ? hashValor(e.linha[campo]) : null,
        hashAtual: recebido ? hashValor(atual[campo]) : null,
        igual: esperadoConhecido && recebido ? hashValor(e.linha[campo]) === hashValor(atual[campo]) : null }];
    }));
    const projetar = linha => Object.fromEntries(CAMPOS.filter(c => Object.hasOwn(linha, c)).map(c => [c, linha[c]]));
    const status = ["ativo", "rascunho", "arquivado", "inativo"].includes(atual.status) ? atual.status : "desconhecido";
    return { ...base, status, versao: Number.isInteger(atual.versao) && atual.versao > 0 ? atual.versao : null,
      elegivelPorStatusApenas: status === "ativo", // não prova aprovação, recuperação ou envio ao modelo
      hashCamposAtuais: hashValor(projetar(atual)), hashCamposBaseline: hashValor(projetar(e.linha)),
      hashConversaBrutoAtual: typeof atual.versao_conversa === "string" ? sha256(atual.versao_conversa) : null,
      conversaIgualAoCatalogo: typeof atual.versao_conversa === "string" ? sha256(atual.versao_conversa) === e.hashCatalogoConversa : false,
      camposDivergentes: CAMPOS.filter(c => campos[c].igual === false),
      camposSemBaseline: CAMPOS.filter(c => !campos[c].baselineDisponivel), campos };
  });
}

export async function consultarEditorial({ base, chave, origemConfirmada, expectativas, fetchImpl = globalThis.fetch }) {
  const origem = validarDestino(base, origemConfirmada);
  exigir(typeof chave === "string" && chave.trim() && !/[\r\n]/.test(chave), "credencial_ausente_ou_invalida");
  exigir(expectativas.length === 7 && expectativas.every(e => UUID.test(e.id)) && new Set(expectativas.map(e => e.id)).size === 7, "ids_fora_do_escopo");
  const url = new URL("/rest/v1/boas_praticas", origem);
  url.search = new URLSearchParams({ select: ["id", ...CAMPOS].join(","), id: `in.(${expectativas.map(e => e.id).join(",")})`, limit: "8" }).toString();
  exigir(url.origin === origem && url.pathname === "/rest/v1/boas_praticas", "destino_fora_do_escopo");
  let resposta;
  try {
    resposta = await fetchImpl(url, { method: "GET", redirect: "error", signal: AbortSignal.timeout(30_000),
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, Accept: "application/json", "Cache-Control": "no-cache" } });
  } catch { throw new ErroSeguro("get_falhou_sem_detalhes_sensiveis"); }
  exigir(resposta.ok, Number.isInteger(resposta.status) ? `http_${resposta.status}` : "http_indisponivel");
  let linhas;
  try {
    const texto = await resposta.text();
    exigir(Buffer.byteLength(texto, "utf8") <= 2_000_000, "resposta_excede_limite");
    linhas = JSON.parse(texto);
  } catch (e) { throw e instanceof ErroSeguro ? e : new ErroSeguro("json_invalido"); }
  return { origemConsultada: origem, metodo: "GET", tabela: "boas_praticas", nGets: 1,
    nEscritasRemotas: 0, http: resposta.status, unidades: compararLinhas(expectativas, linhas) };
}

export function interpretarArgs(args) {
  exigir(args.length === 2 && args.every(a => /^--(?:origem-confirmada|saida)=/.test(a)) && new Set(args.map(a => a.split("=")[0])).size === 2, "argumentos_invalidos");
  const origemConfirmada = args.find(a => a.startsWith("--origem-confirmada="))?.slice(20);
  const nome = args.find(a => a.startsWith("--saida="))?.slice(8);
  exigir(typeof nome === "string" && /^[a-z0-9][a-z0-9._-]{0,100}\.json$/i.test(nome) && basename(nome) === nome, "saida_invalida");
  return { origemConfirmada, nome };
}

async function main() {
  const { origemConfirmada, nome } = interpretarArgs(process.argv.slice(2));
  const diretorio = resolve(ROOT, SAIDA);
  mkdirSync(diretorio, { recursive: true });
  // Reserva exclusiva ANTES da rede; falha e nunca sobrescreve tentativas.
  let fd;
  try { fd = openSync(resolve(diretorio, nome), "wx"); }
  catch { throw new ErroSeguro("saida_indisponivel_ou_existente_sem_rede"); }
  let relatorio = { coletadoEm: new Date().toISOString(), leituraOk: false,
    nEscritasRemotas: 0, runtimeProducaoComprovado: false, aprovacaoEditorialConcedida: false,
    limites: ["Banco consultado não prova banco efetivo de cada canal.",
      "Status ativo não comprova aprovação humana, recuperação, envio ou uso semântico.",
      "Ausência pode refletir escopo/permissão; não é prova isolada de retirada.",
      "Hashes são dos campos lidos; não certificam leitura integral ou fonte primária.",
      "Sem health, Stripe, famílias, logs, configuração ou publicação."] };
  try {
    const locais = carregarExpectativas();
    relatorio = { ...relatorio, arquivosLocais: locais.arquivos, snapshotEm: locais.snapshotEm };
    const leitura = await consultarEditorial({ base: process.env.NEXT_PUBLIC_SUPABASE_URL,
      chave: process.env.SUPABASE_SERVICE_ROLE_KEY, origemConfirmada, expectativas: locais.expectativas });
    relatorio = { ...relatorio, ...leitura, leituraOk: true };
  } catch (e) {
    relatorio.erro = e instanceof ErroSeguro ? e.codigo : "falha_local_sem_detalhes_sensiveis";
    process.exitCode = 1;
  } finally {
    try { writeFileSync(fd, JSON.stringify(relatorio, null, 2) + "\n"); }
    finally { closeSync(fd); }
  }
  console.log(JSON.stringify({ leituraOk: relatorio.leituraOk, nEscritasRemotas: 0,
    unidades: relatorio.unidades?.length ?? 0, erro: relatorio.erro ?? null, saida: `${SAIDA}/${nome}` }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error(e instanceof ErroSeguro ? e.codigo : "falha_local_sem_detalhes_sensiveis"); process.exitCode = 1; });
}
