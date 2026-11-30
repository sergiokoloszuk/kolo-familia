import type { SupabaseClient } from "@supabase/supabase-js";
import type { ItemKoloVivo } from "@/lib/ia/atualizar";
import { createHash } from "node:crypto";
import { habilidadeId } from "@/lib/conhecimento/fato";
import { lerDominioConhecimento, reduzirContribuicoes, projetarDominioConhecimento, mesmoAlvo, obterPatchEstruturado, obterPlanoMutacao, validarSnapshotAtual, type AlvoConhecimento, type ContextoEscritaConhecimento } from "./conhecimento";
import { MEMBRO_CAMPOS_TOPLEVEL, MEMBRO_CAMPOS_EXTRAS, membroCampoStorage } from "./campos";
import {
  subcamposDe,
  parsearSubcampos,
  serializarSubcampos,
  splitItens,
  joinItens,
} from "./subcampos";

/**
 * Núcleo compartilhado de incorporação no Kolo Vivo — usado pela Estratégia
 * ("Guardar no Kolo Vivo") e pelo Registro Diário (proposta pós-registro).
 * Mantém o resumo (pro extrator não duplicar) e a gravação num só lugar.
 */

export const FAMILIA_CAMPOS = ["composicao", "rotina", "recursos", "dinamica"] as const;

function resumoCampo(json: unknown): string {
  if (!json || typeof json !== "object") return "";
  const obj = json as Record<string, unknown>;
  if (typeof obj.texto === "string" && obj.texto.trim()) return obj.texto.trim();
  const partes: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k === "atualizado_em" || k === "conhecimento") continue;
    if (typeof v === "string" && v.trim()) partes.push(v.trim());
    else if (Array.isArray(v)) partes.push(v.filter((x) => typeof x === "string").join("; "));
  }
  return partes.filter(Boolean).join(" · ");
}

/**
 * Resumo do Kolo Vivo atual (membro + família) — dado ao extrator pra ele NÃO
 * re-propor o que já existe. Inclui os domínios novos (categorias_extras).
 */
export async function montarKoloVivoResumo(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string | null,
): Promise<string> {
  const linhas: string[] = [];

  if (membroId) {
    const { data: pvm } = await supabase
      .from("perfil_vivo_membro")
      .select(
        "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
      )
      .eq("membro_atipico_id", membroId)
      .maybeSingle();
    if (pvm) {
      for (const campo of MEMBRO_CAMPOS_TOPLEVEL) {
        const resumo = resumoCampo((pvm as Record<string, unknown>)[campo]);
        if (resumo) linhas.push(`[criança/${campo}] ${resumo}`);
      }
      const extras = (pvm.categorias_extras as Record<string, unknown> | null) ?? {};
      for (const campo of MEMBRO_CAMPOS_EXTRAS) {
        const resumo = resumoCampo(extras[campo]);
        if (resumo) linhas.push(`[criança/${campo}] ${resumo}`);
      }
    }
  }

  const { data: pvf } = await supabase
    .from("perfil_vivo_familia")
    .select("composicao, rotina, recursos, dinamica")
    .eq("family_account_id", familyId)
    .maybeSingle();
  if (pvf) {
    for (const campo of FAMILIA_CAMPOS) {
      const resumo = resumoCampo((pvf as Record<string, unknown>)[campo]);
      if (resumo) linhas.push(`[família/${campo}] ${resumo}`);
    }
  }

  return linhas.join("\n");
}

/** Anexa um fato curto ao texto da seção, sem substituir o que já existe. */
export function appendFato(prev: string, fato: string): string {
  const p = (prev ?? "").trim();
  const f = fato.trim();
  if (!p) return f;
  if (p.toLowerCase().includes(f.toLowerCase())) return p;
  return `${p}\n${f}`;
}

/**
 * Novo texto de um campo, respeitando sub-campos estruturados. Domínios com
 * sub-campos recebem o fato NO sub-campo certo (seletor substitui; lista anexa;
 * demais anexam); domínios simples usam anexo/reescrita.
 */
export function aplicarTextoCampo(
  campo: string,
  prev: string,
  it: { subcampo?: string | null; texto: string; operacao: "adicionar" | "reescrever" },
): string {
  const subs = subcamposDe(campo);
  if (!subs) {
    return it.operacao === "reescrever" ? it.texto : appendFato(prev, it.texto);
  }
  const valores = parsearSubcampos(subs, prev);
  const def =
    (it.subcampo && subs.find((s) => s.key === it.subcampo)) || subs[subs.length - 1];
  if (def.opcoes) {
    valores[def.key] = it.texto;
  } else if (def.lista) {
    valores[def.key] = joinItens([
      ...splitItens(valores[def.key] ?? ""),
      ...splitItens(it.texto),
    ]);
  } else {
    valores[def.key] = appendFato(valores[def.key] ?? "", it.texto);
  }
  return serializarSubcampos(subs, valores);
}

export type Marco = { data: string; dominio: string; texto: string };

/**
 * Detecta MUDANÇA de status (seletor) entre o texto antigo e o novo de um
 * domínio — vira um marco datado da evolução (ex.: "Como se comunica:
 * Não-verbal → Fala palavras soltas"). Só seletores (opcoes), e só quando já
 * havia um valor antes (a 1ª vez que se preenche não é marco).
 */
export function detectarMarcos(
  campo: string,
  textoAntigo: string,
  textoNovo: string,
  dataIso: string,
): Marco[] {
  const subs = subcamposDe(campo);
  if (!subs) return [];
  const antes = parsearSubcampos(subs, textoAntigo ?? "");
  const depois = parsearSubcampos(subs, textoNovo ?? "");
  const out: Marco[] = [];
  for (const s of subs) {
    if (!s.opcoes) continue;
    const de = (antes[s.key] ?? "").trim();
    const para = (depois[s.key] ?? "").trim();
    if (de && para && de !== para) {
      out.push({
        data: dataIso.slice(0, 10),
        dominio: campo,
        texto: `${s.label}: ${de} → ${para}`,
      });
    }
  }
  return out;
}

/** Grava itens camada1 (criança) no perfil_vivo_membro. Devolve quantos. */
export async function aplicarItensNoMembro(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string,
  itens: ItemKoloVivo[],
  contexto?: ContextoEscritaConhecimento,
): Promise<number> {
  const alvo = { family_account_id: familyId, membro_atipico_id: membroId };
  const recibo = await aplicarContribuicoesNoMembro(supabase, alvo, itens, contexto ?? contextoLegado(alvo, itens));
  if ("erro" in recibo) throw new Error(recibo.erro);
  return recibo.quantidade;
}

export type ReciboConhecimento = { status: "aplicado" | "sem_mudanca"; quantidade: number; ids: string[] } | { status: "falhou" | "conflito"; erro: string };
function contextoLegado(alvo: AlvoConhecimento, itens: ItemKoloVivo[]): ContextoEscritaConhecimento {
  return { alvo, fontes: [], instante: new Date().toISOString(), operacaoId: `legado:${createHash("sha256").update(JSON.stringify(itens)).digest("hex")}` };
}

/** Não resolve sessão: alvo/fontes precisam ser obtidos pelo servidor autorizado. */
export async function aplicarContribuicoesNoMembro(supabase: SupabaseClient, alvo: AlvoConhecimento, itens: ItemKoloVivo[], contexto: ContextoEscritaConhecimento): Promise<ReciboConhecimento> {
  if (!alvo.membro_atipico_id || !mesmoAlvo(alvo, contexto.alvo)) return { status: "falhou", erro: "Alvo da contribuição não confere." };
  return aplicarContribuicoes(supabase, alvo, itens, contexto, false);
}
export async function aplicarContribuicoesNaFamilia(supabase: SupabaseClient, alvo: AlvoConhecimento, itens: ItemKoloVivo[], contexto: ContextoEscritaConhecimento): Promise<ReciboConhecimento> {
  if (alvo.membro_atipico_id !== null || !mesmoAlvo(alvo, contexto.alvo)) return { status: "falhou", erro: "Alvo familiar não confere." };
  return aplicarContribuicoes(supabase, alvo, itens, contexto, true);
}

async function aplicarContribuicoes(supabase: SupabaseClient, alvo: AlvoConhecimento, itens: ItemKoloVivo[], contexto: ContextoEscritaConhecimento, familia: boolean): Promise<ReciboConhecimento> {
  try {
    if (!contexto.operacaoId || !Number.isFinite(Date.parse(contexto.instante))) throw new Error("Contexto de escrita inválido.");
    if (contexto.planejarMutacao && (itens.length || contexto.retiradas || contexto.retiradasItens || contexto.atualizarEstruturados)) throw new Error("Planejador não pode coexistir com itens/retiradas/patch externos.");
    const filtrar = (lote: readonly ItemKoloVivo[]) => lote.filter((it) => familia ? it.camada === "camada2" && (FAMILIA_CAMPOS as readonly string[]).includes(it.campo) : it.camada === "camada1" && membroCampoStorage(it.campo) !== null);
    let validos = filtrar(itens);
    let camposRetirada = [...new Set([...Object.keys(contexto.retiradas ?? {}), ...Object.keys(contexto.retiradasItens ?? {})])];
    for (const campo of camposRetirada) if (familia ? !(FAMILIA_CAMPOS as readonly string[]).includes(campo) : membroCampoStorage(campo) === null) throw new Error("Campo de retirada inválido.");
    if (!validos.length && !camposRetirada.length && !contexto.atualizarEstruturados && !contexto.planejarMutacao && !contexto.validarEstadoAtual) return { status: "sem_mudanca", quantidade: 0, ids: [] };
    if (contexto.atualizarEstruturados || contexto.planejarMutacao || camposRetirada.length) {
      if (!contexto.fontes.some(f => f.papel === "familia" && f.alvo.family_account_id === alvo.family_account_id && (familia || f.alvo.membro_atipico_id === alvo.membro_atipico_id))) throw new Error("Mutação estruturada exige fonte familiar autorizada.");
    }
    const tabela = familia ? "perfil_vivo_familia" : "perfil_vivo_membro";
    let query = supabase.from(tabela).select("*").eq("family_account_id", alvo.family_account_id);
    if (!familia) query = query.eq("membro_atipico_id", alvo.membro_atipico_id);
    const { data: atual, error: leitura } = await query.maybeSingle();
    const versaoLida = atual?.updated_at;
    if (leitura) return { status: "falhou", erro: "Falha ao consultar o Perfil antes de salvar a atualização." };
    if (atual && typeof atual.updated_at !== "string") return { status: "falhou", erro: "Perfil sem versão de concorrência; atualização preservada." };
    if (!atual && !familia) {
      const { data: membro, error } = await supabase.from("membros_atipicos").select("id").eq("id", alvo.membro_atipico_id).eq("family_account_id", alvo.family_account_id).maybeSingle();
      if (error || !membro) return { status: "falhou", erro: "Membro não pertence à família ou está indisponível." };
    }
    const campoRecibo = familia ? "composicao" : "como_e";
    const reciboPlanejado = contexto.planejarMutacao || contexto.validarEstadoAtual ? lerDominioConhecimento(atual?.[campoRecibo], alvo, campoRecibo) : null;
    validarSnapshotAtual(atual ?? {}, contexto);
    if (contexto.planejarMutacao) {
      if (reciboPlanejado!.conhecimento.operacoes.includes(contexto.operacaoId)) return { status: "sem_mudanca", quantidade: 0, ids: [] };
      const plano = obterPlanoMutacao(atual ?? {}, contexto);
      validos = filtrar(plano.itens ?? []);
      if (validos.length !== (plano.itens ?? []).length) throw new Error("Plano contém item fora do alvo/campo autorizado.");
      camposRetirada = [...new Set([...Object.keys(plano.retiradas ?? {}), ...Object.keys(plano.retiradasItens ?? {})])];
      if (camposRetirada.some(c => familia ? !(FAMILIA_CAMPOS as readonly string[]).includes(c) : membroCampoStorage(c) === null)) throw new Error("Campo de retirada inválido.");
      // Normaliza para o mesmo caminho de aplicação, sem segundo escritor.
      contexto = { ...contexto, planejarMutacao: undefined, retiradas: plano.retiradas, retiradasItens: plano.retiradasItens, atualizarEstruturados: () => plano.estruturados ?? {} };
    }
    const payload: Record<string, unknown> = {};
    const extras = structuredClone((atual?.categorias_extras as Record<string, unknown>) ?? {});
    const reciboEstruturado = contexto.atualizarEstruturados ? lerDominioConhecimento(atual?.[campoRecibo], alvo, campoRecibo) : null;
    const ids: string[] = [];
    const marcos: Marco[] = [];
    let mudou = false;
    for (const campo of new Set([...validos.map((it) => it.campo), ...camposRetirada])) {
      const extra = !familia && membroCampoStorage(campo) === "extras";
      const dominio = lerDominioConhecimento(extra ? extras[campo] : atual?.[campo], alvo, campo);
      const ops = validos.filter((it) => it.campo === campo).map((it) => {
        if (it.fato && (it.fato.campo !== it.campo || it.fato.valor !== it.texto || it.fato.camada !== it.camada || it.fato.operacao !== it.operacao || (it.fato.subcampo ?? null) !== (it.subcampo ?? null))) throw new Error("Adaptador diverge da contribuição canônica.");
        const fato = it.fato ?? { habilidade_id: habilidadeId(campo, it.subcampo), camada: it.camada, campo, subcampo: it.subcampo ?? null, valor: it.texto, operacao: it.operacao, citacao: null, inferido: false, procedencia: { por: "familia" as const, via: "web_conversa" as const, em: contexto.instante } };
        return { tipo: "registrar" as const, fato };
      });
      const retiradas = (contexto.retiradas?.[campo] ?? []).map(id => ({ tipo: "retirar" as const, id }));
      const retiradasItens = (contexto.retiradasItens?.[campo] ?? []).map(r => ({ tipo: "retirar_item" as const, id: r.id, valor: r.valor }));
      const conhecimento = reduzirContribuicoes(dominio.conhecimento, [...ops, ...retiradas, ...retiradasItens], contexto);
      if (conhecimento !== dominio.conhecimento) mudou = true;
      const texto = projetarDominioConhecimento(conhecimento, aplicarTextoCampo);
      if (!familia && conhecimento !== dominio.conhecimento) marcos.push(...detectarMarcos(campo, typeof dominio.base.texto === "string" ? dominio.base.texto : "", texto, contexto.instante));
      const valor = { ...dominio.base, conhecimento, texto, atualizado_em: contexto.instante };
      if (extra) extras[campo] = valor; else payload[campo] = valor;
      ids.push(...conhecimento.contribuicoes.filter((c) => c.operacao_id === contexto.operacaoId).map((c) => c.id));
      ids.push(...(contexto.retiradas?.[campo] ?? []));
      ids.push(...(contexto.retiradasItens?.[campo] ?? []).map(r => r.id));
    }
    if (contexto.atualizarEstruturados && reciboEstruturado && !reciboEstruturado.conhecimento.operacoes.includes(contexto.operacaoId)) {
      // Recibo técnico na autoridade já existente: operação repetida não roda
      // novamente um callback append. Não é novo fato nem confirmação por item.
      const baseRecibo = (payload[campoRecibo] ?? reciboEstruturado.base) as Record<string, unknown>;
      const atualConhecimento = lerDominioConhecimento(baseRecibo, alvo, campoRecibo).conhecimento;
      const conhecimento = reduzirContribuicoes(atualConhecimento, [], contexto);
      payload[campoRecibo] = { ...baseRecibo, conhecimento };
      mudou = true;
      const patch = obterPatchEstruturado(atual ?? {}, contexto);
      if ((familia && Object.keys(patch).some(c => c !== "composicao")) || (!familia && patch.composicao)) throw new Error("Patch estruturado não corresponde à camada do alvo.");
      if (patch.como_e) {
        const base = (payload.como_e ?? atual?.como_e ?? {}) as Record<string, unknown>;
        const novo = { ...base, ...patch.como_e };
        if (JSON.stringify(novo) !== JSON.stringify(base)) mudou = true;
        payload.como_e = novo;
      }
      if (patch.preferencias) {
        const base = (extras.preferencias ?? {}) as Record<string, unknown>;
        const novo = { ...base, ...patch.preferencias };
        if (JSON.stringify(novo) !== JSON.stringify(base)) mudou = true;
        extras.preferencias = novo;
      }
      if (patch.essencial) payload.essencial = { ...((payload.essencial ?? atual?.essencial ?? {}) as Record<string, unknown>), ...patch.essencial };
      if (patch.desafios_onboarding) extras.desafios_onboarding = patch.desafios_onboarding;
      if (patch.composicao) payload.composicao = { ...((payload.composicao ?? atual?.composicao ?? {}) as Record<string, unknown>), ...patch.composicao };
      if (JSON.stringify(payload).length + JSON.stringify(extras).length > 256_000) throw new Error("Limite de Perfil atingido; estado preservado.");
    }
    if (!mudou) return { status: "sem_mudanca", quantidade: 0, ids };
    if (!familia) {
      if (marcos.length) extras.marcos = [...marcos, ...(Array.isArray(extras.marcos) ? extras.marcos : [])].slice(0, 40);
      payload.categorias_extras = extras;
    }
    if (contexto.calcularCompletude) {
      const completude = contexto.calcularCompletude({ ...(atual ?? {}), ...payload });
      if (!Number.isFinite(completude) || completude < 0 || completude > 100) throw new Error("Completude inválida; Perfil preservado.");
      payload.completude_pct = completude;
    }
    let escrita;
    if (atual) {
      let update = supabase.from(tabela).update(payload).eq("family_account_id", alvo.family_account_id).eq("updated_at", versaoLida);
      if (!familia) update = update.eq("membro_atipico_id", alvo.membro_atipico_id);
      escrita = await update.select("*").maybeSingle();
    } else escrita = await supabase.from(tabela).insert({ ...payload, family_account_id: alvo.family_account_id, ...(familia ? {} : { membro_atipico_id: alvo.membro_atipico_id }) }).select("*").maybeSingle();
    if (escrita.error) return { status: escrita.error.code === "23505" ? "conflito" : "falhou", erro: "Falha ao salvar no Perfil; nenhuma confirmação de sucesso." };
    if (!escrita.data) return { status: "conflito", erro: "Perfil mudou durante a atualização; tente novamente." };
    return { status: "aplicado", quantidade: validos.length, ids };
  } catch (e) { return { status: "falhou", erro: e instanceof Error ? e.message : "Falha no conhecimento; Perfil preservado." }; }
}

export async function aplicarItensNaFamilia(supabase: SupabaseClient, familyId: string, itens: ItemKoloVivo[], contexto?: ContextoEscritaConhecimento): Promise<number> {
  const alvo = { family_account_id: familyId, membro_atipico_id: null };
  const recibo = await aplicarContribuicoesNaFamilia(supabase, alvo, itens, contexto ?? contextoLegado(alvo, itens));
  if ("erro" in recibo) throw new Error(recibo.erro);
  return recibo.quantidade;
}
