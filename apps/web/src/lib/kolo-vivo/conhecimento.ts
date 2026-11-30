import { createHash } from "node:crypto";
import { z } from "zod";
import type { FatoAceito, FonteFato } from "@/lib/conhecimento/fato";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";
import { citacaoConfere, qualificarFonteFato, sentidoIncompativelComFonte } from "@/lib/conhecimento/fato";
import { subcamposDe, splitItens, joinItens } from "./subcampos";

export type AlvoConhecimento = FonteFato["alvo"];
export type ContextoEscritaConhecimento = {
  alvo: AlvoConhecimento;
  /** Fontes já lidas/autorizadas pelo chamador servidor. Nunca aceitar do cliente. */
  fontes: readonly FonteFato[];
  instante: string;
  operacaoId: string;
  /** Ato explícito resolvido pelo servidor para esta contribuição/proposta. */
  confirmacao?: { fonteId: string; em: string };
  /** Somente ato manual autenticado: o texto representa a seção inteira. */
  substituirDominio?: boolean;
  calcularCompletude?: (perfil: Record<string, unknown>) => number;
  retiradas?: Readonly<Record<string, readonly string[]>>;
  retiradasItens?: RetiradasItensConhecimento;
  atualizarEstruturados?: (perfil: Readonly<Record<string, unknown>>) => PatchEstruturadoConhecimento;
  planejarMutacao?: (perfil: Readonly<Record<string, unknown>>) => PlanoMutacaoConhecimento;
  /** Guarda pura do estado relido, inclusive quando a operação já tem recibo. */
  validarEstadoAtual?: (perfil: Readonly<Record<string, unknown>>) => void;
};
export type RetiradasItensConhecimento = Readonly<Record<string, readonly { id: string; valor: string }[]>>;
export type PlanoMutacaoConhecimento = { itens?: readonly ItemKoloVivo[]; retiradas?: Readonly<Record<string, readonly string[]>>; retiradasItens?: RetiradasItensConhecimento; estruturados?: PatchEstruturadoConhecimento };
const listaSchema = z.array(z.string().max(2000)).max(100);
const patchEstruturadoSchema = z.object({
  como_e: z.object({ interesses: listaSchema.optional() }).strict().optional(),
  preferencias: z.object({ temas: listaSchema.optional(), midia: listaSchema.optional(), materiais: listaSchema.optional(), musicas: listaSchema.optional(), evitar: listaSchema.optional(), experimentos: z.array(z.unknown()).max(100).optional() }).strict().optional(),
  essencial: z.object({ conquista_inicial: z.string().max(5000).nullable().optional() }).strict().optional(),
  desafios_onboarding: z.array(z.string().max(100)).max(30).optional(),
  composicao: z.object({ quem_mora: z.array(z.string().max(200)).max(8).optional(), quem_mora_outro: z.string().max(200).nullable().optional(), irmaos: z.array(z.object({ nome: z.string().max(120), data_nascimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u), brinca_junto: z.enum(["sim", "asvezes", "nao"]) }).strict()).max(30).optional() }).strict().optional(),
}).strict();
export type PatchEstruturadoConhecimento = z.infer<typeof patchEstruturadoSchema>;
function congelarProfundo(obj: unknown): void {
  if (!obj || typeof obj !== "object" || Object.isFrozen(obj)) return;
  Object.freeze(obj); for (const v of Object.values(obj)) congelarProfundo(v);
}
export function validarSnapshotAtual(perfil: Record<string, unknown>, contexto: ContextoEscritaConhecimento): void {
  if (!contexto.validarEstadoAtual) return;
  const clone = structuredClone(perfil); congelarProfundo(clone);
  const retorno: unknown = contexto.validarEstadoAtual(clone);
  if (retorno !== undefined) {
    // Callback async é inválido; consome sua rejeição para não criar uma
    // exceção órfã depois do recibo honesto de falha.
    if (retorno && typeof (retorno as { then?: unknown }).then === "function") void Promise.resolve(retorno).catch(() => {});
    throw new Error("Validação do estado deve ser síncrona e não retornar mutação.");
  }
}
export function obterPatchEstruturado(perfil: Record<string, unknown>, contexto: ContextoEscritaConhecimento): PatchEstruturadoConhecimento {
  const clone = structuredClone(perfil); congelarProfundo(clone);
  return patchEstruturadoSchema.parse(contexto.atualizarEstruturados?.(clone) ?? {});
}
export function obterPlanoMutacao(perfil: Record<string, unknown>, contexto: ContextoEscritaConhecimento): PlanoMutacaoConhecimento {
  const clone = structuredClone(perfil); congelarProfundo(clone);
  const plano = contexto.planejarMutacao?.(clone);
  if (!plano || typeof plano !== "object" || Object.keys(plano).some(k => !["itens", "retiradas", "retiradasItens", "estruturados"].includes(k))) throw new Error("Plano de mutação inválido; fonte/alvo são definidos pelo servidor.");
  if (plano.itens && !Array.isArray(plano.itens)) throw new Error("Itens do plano inválidos.");
  const retiradas = plano.retiradas ? z.record(z.string(), z.array(z.string().min(1)).max(256)).parse(plano.retiradas) : undefined;
  const estruturados = patchEstruturadoSchema.parse(plano.estruturados ?? {});
  const retiradasItens = plano.retiradasItens ? z.record(z.string(), z.array(z.object({ id: z.string().min(1), valor: z.string().min(1).max(8000) }).strict()).max(256)).parse(plano.retiradasItens) : undefined;
  return { itens: plano.itens ?? [], retiradas, retiradasItens, estruturados };
}
const alvoSchema = z.object({ family_account_id: z.string().min(1), membro_atipico_id: z.string().nullable() });
const dataSchema = z.string().refine((s) => Number.isFinite(Date.parse(s)), "Data inválida");
const fonteSchema = z.object({ id: z.string().min(1), alvo: alvoSchema, papel: z.enum(["familia", "ayla", "profissional", "desconhecido"]), em: dataSchema.nullable() });
const contribuicaoSchema = z.object({
  id: z.string().min(1), operacao_id: z.string().min(1), revisao: z.number().int().positive(),
  alvo: alvoSchema, habilidade_id: z.string(), campo: z.string(), subcampo: z.string().nullable(),
  colecao: z.enum(["temas", "midia", "materiais", "musicas"]).nullable().default(null),
  valor: z.string().max(8000), operacao: z.enum(["adicionar", "reescrever"]),
  fonte: fonteSchema.nullable(), citacao: z.string().max(2000).nullable(),
  citacao_contexto: z.string().max(2000).nullable().default(null),
  procedencia: z.object({ por: z.string(), via: z.string(), em: dataSchema }).nullable(),
  natureza: z.enum(["relato", "hipotese", "leitura", "sugestao", "tentativa", "resultado", "desconhecida"]),
  certeza: z.enum(["afirmada", "incerta", "desconhecida"]),
  temporalidade: z.enum(["atual", "historica", "desconhecida"]),
  registrado_em: dataSchema.nullable(), observado_em: dataSchema.nullable(), confirmado_em: dataSchema.nullable(),
  estado: z.enum(["vigente", "retirado", "substituido"]), substitui_ids: z.array(z.string()),
  dominio_inteiro: z.boolean().default(false),
  reescrita_aplicada: z.boolean().nullable().default(null),
  retirada: z.object({ operacao_id: z.string(), em: dataSchema, fonte: fonteSchema }).optional(),
  retiradas_itens: z.array(z.object({ valor: z.string().min(1).max(8000), operacao_id: z.string().min(1), em: dataSchema, fonte: fonteSchema })).max(256).default([]),
});
export type ContribuicaoConhecimento = z.infer<typeof contribuicaoSchema>;
const chaveItem = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("pt-BR");
function listaPermitida(c: ContribuicaoConhecimento): boolean {
  return c.colecao != null || subcamposDe(c.campo)?.some(s => s.key === c.subcampo && s.lista === true) === true;
}
/** Única projeção da sombra de exclusões: nunca altera valor/fonte/datas originais. */
export function projetarValorContribuicao(c: ContribuicaoConhecimento): { valor: string; itens: string[]; removidos: string[] } {
  const retirada = c.retiradas_itens ?? [];
  const lista = listaPermitida(c), originais = lista ? splitItens(c.valor) : [c.valor];
  if (retirada.length && (!lista || retirada.some(r => !originais.some(v => chaveItem(v) === chaveItem(r.valor)) || !mesmoAlvo(r.fonte.alvo, c.alvo) || r.fonte.papel !== "familia"))) throw new Error("Retirada de item incompatível; conhecimento preservado.");
  const chaves = new Set(retirada.map(r => chaveItem(r.valor)));
  const itens = originais.filter(v => !chaves.has(chaveItem(v)));
  return { valor: retirada.length ? joinItens(itens) : c.valor, itens, removidos: originais.filter(v => chaves.has(chaveItem(v))) };
}
const envelopeSchema = z.object({ versao: z.literal(1), revisao: z.number().int().nonnegative(), contribuicoes: z.array(contribuicaoSchema).max(256), operacoes: z.array(z.string()).max(512) });
export type DominioConhecimentoV1 = z.infer<typeof envelopeSchema>;
export type DominioLido = { base: Record<string, unknown>; conhecimento: DominioConhecimentoV1 };
export const mesmoAlvo = (a: AlvoConhecimento, b: AlvoConhecimento) => a.family_account_id === b.family_account_id && a.membro_atipico_id === b.membro_atipico_id;
const fonteNoAlvo = (fonte: AlvoConhecimento, alvo: AlvoConhecimento) => fonte.family_account_id === alvo.family_account_id && (alvo.membro_atipico_id === null || fonte.membro_atipico_id === alvo.membro_atipico_id);
const hash = (texto: string) => createHash("sha256").update(texto).digest("hex");
const iso = (data: string) => Number.isFinite(Date.parse(data));

/** Metadata nunca é recuperada como texto. Versão inválida não vira legado vazio. */
export function lerDominioConhecimento(json: unknown, alvo: AlvoConhecimento, campo: string): DominioLido {
  if (Array.isArray(json) || (json !== null && json !== undefined && typeof json !== "object" && typeof json !== "string")) throw new Error("Domínio incompatível; Perfil preservado.");
  const base = typeof json === "string" ? { texto: json } : json && typeof json === "object" && !Array.isArray(json) ? structuredClone(json) as Record<string, unknown> : {};
  if (Object.hasOwn(base, "conhecimento")) {
    const parsed = envelopeSchema.safeParse(base.conhecimento);
    if (!parsed.success || parsed.data.contribuicoes.some((c) => !mesmoAlvo(c.alvo, alvo) || c.campo !== campo)) throw new Error("Conhecimento incompatível; Perfil preservado.");
    for (const c of parsed.data.contribuicoes) projetarValorContribuicao(c);
    return { base, conhecimento: parsed.data };
  }
  const texto = typeof base.texto === "string" ? base.texto : "";
  const legado: ContribuicaoConhecimento[] = texto ? [{
    id: hash(`legado:${JSON.stringify(alvo)}:${campo}:${texto}`), operacao_id: "legado", revisao: 1, alvo,
    habilidade_id: campo, campo, subcampo: null, colecao: null, valor: texto, operacao: "adicionar", fonte: null, citacao: null, citacao_contexto: null, procedencia: null,
    natureza: "desconhecida", certeza: "desconhecida", temporalidade: "desconhecida",
    registrado_em: null, observado_em: null, confirmado_em: null, estado: "vigente", substitui_ids: [], dominio_inteiro: true, reescrita_aplicada: null, retiradas_itens: [],
  }] : [];
  return { base, conhecimento: { versao: 1, revisao: 0, contribuicoes: legado, operacoes: [] } };
}

export type OperacaoConhecimento = { tipo: "registrar"; fato: FatoAceito } | { tipo: "retirar"; id: string } | { tipo: "retirar_item"; id: string; valor: string };
/** Única definição de identidade; o planejador pode retirar importação no mesmo lote. */
export function idDaContribuicao(fato: Pick<FatoAceito, "habilidade_id" | "colecao" | "valor">, contexto: Pick<ContextoEscritaConhecimento, "operacaoId" | "alvo">): string {
  return hash(`${contexto.operacaoId}:${JSON.stringify(contexto.alvo)}:${fato.habilidade_id}:${fato.colecao ?? ""}:${fato.valor}`);
}
export function reduzirContribuicoes(atual: DominioConhecimentoV1, ops: readonly OperacaoConhecimento[], contexto: ContextoEscritaConhecimento): DominioConhecimentoV1 {
  if (!contexto.operacaoId || !iso(contexto.instante)) throw new Error("Contexto de escrita inválido.");
  if (contexto.confirmacao && !iso(contexto.confirmacao.em)) throw new Error("Data da confirmação inválida.");
  if (atual.operacoes.includes(contexto.operacaoId)) return atual;
  const novo = structuredClone(atual);
  for (const op of ops) {
    if (op.tipo === "retirar_item") {
      const c = novo.contribuicoes.find(c => c.id === op.id);
      const fonte = contexto.fontes.find(f => f.papel === "familia" && mesmoAlvo(f.alvo, contexto.alvo));
      if (!c || !mesmoAlvo(c.alvo, contexto.alvo) || !listaPermitida(c) || !fonte) throw new Error("Retirada de item exige lista, alvo e fonte familiar autorizada.");
      const original = splitItens(c.valor).find(v => chaveItem(v) === chaveItem(op.valor));
      if (!original) throw new Error("Item não existe na contribuição original.");
      if (c.retiradas_itens.some(r => chaveItem(r.valor) === chaveItem(original))) continue;
      if (c.estado !== "vigente") throw new Error("Contribuição não está vigente para retirada de item.");
      const origem = { id: fonte.id, alvo: fonte.alvo, papel: fonte.papel, em: fonte.em };
      c.retiradas_itens.push({ valor: original, operacao_id: contexto.operacaoId, em: contexto.instante, fonte: origem });
      if (!projetarValorContribuicao(c).itens.length) { c.estado = "retirado"; c.retirada = { operacao_id: contexto.operacaoId, em: contexto.instante, fonte: origem }; }
      continue;
    }
    if (op.tipo === "retirar") {
      const c = novo.contribuicoes.find((c) => c.id === op.id && c.estado === "vigente");
      if (!c || !mesmoAlvo(c.alvo, contexto.alvo)) throw new Error("Contribuição de retirada não encontrada no alvo.");
      // Retirada precisa fonte familiar explícita; API não deduz recusa de silêncio.
      const fonte = contexto.fontes.find((f) => f.papel === "familia" && fonteNoAlvo(f.alvo, contexto.alvo));
      if (!fonte) throw new Error("Retirada exige fonte familiar autorizada.");
      c.estado = "retirado";
      c.retirada = { operacao_id: contexto.operacaoId, em: contexto.instante, fonte: { id: fonte.id, alvo: fonte.alvo, papel: fonte.papel, em: fonte.em } };
      continue;
    }
    const f = op.fato;
    if (f.observado_em && !iso(f.observado_em)) throw new Error("Data observada inválida.");
    const fonte = f.fonte ? contexto.fontes.find((s) => s.id === f.fonte?.id) : undefined;
    if (f.fonte && (!fonte || !fonteNoAlvo(fonte.alvo, contexto.alvo) || !mesmoAlvo(fonte.alvo, f.fonte.alvo) || fonte.papel !== f.fonte.papel || !f.citacao || !citacaoConfere(f.citacao, fonte.texto))) throw new Error("Fonte da contribuição não confere.");
    if (fonte && fonte.papel !== "familia" && (!f.inferido || f.procedencia.por === "familia")) throw new Error("Fala Ayla/profissional não é relato familiar.");
    const edicaoIntegral = contexto.substituirDominio && fonte?.papel === "familia" && !f.inferido && contexto.confirmacao?.fonteId === fonte.id;
    const q = edicaoIntegral ? qualificarFonteFato(fonte.texto, false, true) : qualificarFonteFato(f.citacao, f.inferido, Boolean(fonte), fonte?.texto, f.colecao);
    if (q.ambigua || sentidoIncompativelComFonte(f.valor, q)) throw new Error("Fragmento perdeu contexto necessário da fonte.");
    // Chamador servidor pode qualificar mais conservadoramente (p.ex. tema
    // pedido numa história é sugestão, não gosto), nunca aumentar a certeza.
    const natureza = f.natureza === "sugestao" || f.natureza === "hipotese" || f.natureza === "leitura" || f.natureza === "desconhecida" ? f.natureza : q.natureza;
    const certeza = f.certeza === "desconhecida" ? "desconhecida" : f.certeza === "incerta" || natureza === "hipotese" || natureza === "leitura" ? "incerta" : q.certeza;
    const temporalidade = f.temporalidade === "historica" || q.temporalidade === "historica" ? "historica" : f.temporalidade === "atual" ? "atual" : q.temporalidade;
    const pergunta = q.pergunta;
    if (contexto.substituirDominio && (!fonte || fonte.papel !== "familia" || f.inferido || contexto.confirmacao?.fonteId !== fonte.id)) throw new Error("Substituição integral exige edição humana explícita.");
    if (fonte && pergunta && !f.inferido) throw new Error("Pergunta não confirma contribuição.");
    const id = idDaContribuicao(f, contexto);
    if (novo.contribuicoes.some((c) => c.id === id)) continue;
    const alvos = novo.contribuicoes.filter(c => c.habilidade_id === f.habilidade_id && c.colecao === (f.colecao ?? null) && c.estado === "vigente");
    const fonteEm = fonte?.em ? Date.parse(fonte.em) : NaN;
    const atuaisConfirmados = alvos.filter(c => c.natureza === "relato" && c.certeza === "afirmada" && c.fonte?.papel === "familia" && c.temporalidade !== "historica");
    const podeReescreverAutomatico = natureza === "relato" && certeza === "afirmada" && temporalidade === "atual" && fonte?.papel === "familia" && Number.isFinite(fonteEm) && fonteEm <= Date.parse(contexto.instante)
      && atuaisConfirmados.every(c => c.fonte?.em && Number.isFinite(Date.parse(c.fonte.em)) && fonteEm >= Date.parse(c.fonte.em));
    const reescritaAplicada = f.operacao === "reescrever" ? Boolean(contexto.substituirDominio || podeReescreverAutomatico) : null;
    const substituidos = contexto.substituirDominio
      ? novo.contribuicoes.filter((c) => c.campo === f.campo && c.estado === "vigente")
      : f.operacao === "reescrever" && podeReescreverAutomatico ? alvos : [];
    for (const c of substituidos) c.estado = "substituido";
    const c: ContribuicaoConhecimento = {
      id, operacao_id: contexto.operacaoId, revisao: novo.revisao + 1, alvo: contexto.alvo,
      habilidade_id: f.habilidade_id, campo: f.campo, subcampo: f.subcampo, colecao: f.colecao ?? null, valor: f.valor, operacao: f.operacao,
      fonte: fonte ? { id: fonte.id, alvo: fonte.alvo, papel: fonte.papel, em: fonte.em } : null,
      citacao: fonte || f.inferido ? (edicaoIntegral ? f.citacao?.slice(0, 2000) ?? null : f.citacao) : null,
      citacao_contexto: fonte ? q.clausula : null,
      procedencia: fonte || f.inferido ? { ...f.procedencia, por: f.inferido ? "ayla" : f.procedencia.por } : null, natureza, certeza,
      temporalidade, registrado_em: contexto.instante,
      observado_em: f.observado_em && iso(f.observado_em) ? f.observado_em : null,
      confirmado_em: fonte && certeza === "afirmada" && natureza === "relato" && contexto.confirmacao?.fonteId === fonte.id && iso(contexto.confirmacao.em) ? contexto.confirmacao.em : null,
      estado: "vigente", substitui_ids: substituidos.map((c) => c.id), dominio_inteiro: contexto.substituirDominio === true, reescrita_aplicada: reescritaAplicada, retiradas_itens: [],
    };
    contribuicaoSchema.parse(c);
    novo.contribuicoes.push(c);
  }
  novo.revisao++;
  novo.operacoes.push(contexto.operacaoId);
  envelopeSchema.parse(novo);
  if (JSON.stringify(novo).length > 128_000) throw new Error("Limite de conhecimento atingido; histórico preservado.");
  return novo;
}

/** Projeção textual compatível. Leitores ricos podem consumir as unidades vigentes. */
export function projetarDominioConhecimento(dominio: DominioConhecimentoV1, aplicar: (campo: string, prev: string, item: { subcampo: string | null; texto: string; operacao: "adicionar" | "reescrever" }) => string): string {
  let texto = "";
  const qualificados: string[] = [];
  for (const c of dominio.contribuicoes.filter((c) => c.estado === "vigente")) {
    const valor = projetarValorContribuicao(c).valor;
    if (!valor.trim()) continue;
    if (c.fonte === null && c.operacao_id === "legado") { texto = texto ? `${texto}\n${valor}` : valor; continue; }
    if (c.natureza !== "relato" || c.certeza !== "afirmada" || c.temporalidade === "historica" || c.reescrita_aplicada === false) {
      const rotulo = c.reescrita_aplicada === false ? "Atualização não aplicada automaticamente; comparar origem/data" : c.natureza === "hipotese" ? "Hipótese da fonte; não confirmada" : c.natureza === "leitura" ? "Leitura da Ayla; não confirmada" : c.natureza === "desconhecida" ? "Origem/atualidade desconhecidas" : c.natureza;
      qualificados.push(`[${rotulo}${c.temporalidade === "historica" ? "; histórico" : ""}] ${valor}`);
    } else texto = c.dominio_inteiro ? valor : aplicar(c.campo, texto, { subcampo: c.subcampo, texto: valor, operacao: c.operacao });
  }
  return [texto, ...qualificados].filter(Boolean).join("\n");
}
