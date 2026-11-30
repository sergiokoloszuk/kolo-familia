"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { DOMINIOS, membroCampoStorage } from "./dominios";
import { aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia } from "@/lib/kolo-vivo/incorporar";
import { confirmarPropostasConversa } from "@/lib/kolo-vivo/confirmar-web";
import type { AlvoConhecimento, ContextoEscritaConhecimento } from "@/lib/kolo-vivo/conhecimento";
import type { FatoAceito, FonteFato } from "@/lib/conhecimento/fato";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";
import { resolveFamily } from "@/lib/auth/current-family";
import { requireActiveWrite } from "@/lib/auth/require-active-write";

async function requireFamily() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não inicializada");
  // Trial vencido / assinatura inativa não escreve nem gera (isto custa IA e
  // imagem). O TrialGate esconde a TELA, mas server action é endpoint próprio:
  // aba aberta antes de vencer, ou chamada direta, passava direto. Admin/staff
  // e cortesia continuam liberados (a regra mora em requireActiveWrite).
  await requireActiveWrite(family.id);
  return { supabase, user, family };
}

// ============================================================
// Camada 2 (família) — composicao | rotina | recursos | dinamica
// ============================================================

const familiaCampos = ["composicao", "rotina", "recursos", "dinamica"] as const;
const saveFamiliaSchema = z.object({
  campo: z.enum(familiaCampos),
  texto: z.string().trim().max(5000),
});

export async function saveSecaoFamilia(input: z.infer<typeof saveFamiliaSchema>) {
  const { campo, texto } = saveFamiliaSchema.parse(input);
  const { supabase, family, user } = await requireFamily();
  const alvo = { family_account_id: family.id, membro_atipico_id: null };
  const { item, contexto } = edicaoManual(alvo, campo, texto, user.id);
  contexto.calcularCompletude = row => estimaCompletude(familiaCampos.map(c => textoDe(row[c])));
  const r = await aplicarContribuicoesNaFamilia(supabase, alvo, [item], contexto);
  if ("erro" in r) throw new Error(r.erro);

  revalidatePath("/kolo-vivo");
}

// ============================================================
// Camada 1 (membro) — 9 domínios do Retrato vivo + campos legados.
// Cada campo cai numa coluna jsonb dedicada (toplevel) ou numa chave de
// `categorias_extras` (ver dominios.ts → membroCampoStorage).
// ============================================================

const saveMembroSchema = z.object({
  membro_id: z.string().uuid(),
  campo: z.string().refine((c) => membroCampoStorage(c) !== null, {
    message: "Campo desconhecido",
  }),
  texto: z.string().trim().max(5000),
});

/** Texto guardado num campo do membro — { texto, atualizado_em } ou string. */
function textoDe(json: unknown): string {
  if (!json) return "";
  if (typeof json === "string") return json;
  if (typeof json === "object") {
    const t = (json as { texto?: unknown }).texto;
    return typeof t === "string" ? t : "";
  }
  return "";
}

type MembroRow = {
  essencial?: unknown;
  como_e?: unknown;
  corpo_rotina?: unknown;
  desafios_regulacao?: unknown;
  sensorial?: unknown;
  categorias_extras?: Record<string, unknown> | null;
};

/** % do retrato preenchido, medido pelos 9 domínios (com fallback legado). */
function completudeDosDominios(row: MembroRow): number {
  const extras = (row.categorias_extras ?? {}) as Record<string, unknown>;
  const textos = DOMINIOS.map((d) => {
    const principal =
      d.storage === "toplevel"
        ? textoDe((row as Record<string, unknown>)[d.key])
        : textoDe(extras[d.key]);
    if (principal.trim()) return principal;
    return d.legacyFallback
      ? textoDe((row as Record<string, unknown>)[d.legacyFallback])
      : "";
  });
  return estimaCompletude(textos);
}

export async function saveSecaoMembro(input: z.infer<typeof saveMembroSchema>) {
  const { membro_id, campo, texto } = saveMembroSchema.parse(input);
  const { supabase, family, user } = await requireFamily();
  await conferirMembro(supabase, family.id, membro_id);
  const alvo = { family_account_id: family.id, membro_atipico_id: membro_id };
  const { item, contexto } = edicaoManual(alvo, campo, texto, user.id);
  contexto.calcularCompletude = completudeDosDominios;
  const r = await aplicarContribuicoesNoMembro(supabase, alvo, [item], contexto);
  if ("erro" in r) throw new Error(r.erro);

  revalidatePath("/kolo-vivo");
  revalidatePath("/painel");
}

async function conferirMembro(supabase: Awaited<ReturnType<typeof createClient>>, familyId: string, membroId: string) {
  const { data, error } = await supabase.from("membros_atipicos").select("id").eq("id", membroId).eq("family_account_id", familyId).maybeSingle();
  if (error || !data) throw new Error("Não consegui conferir esta pessoa na família.");
}

function edicaoManual(alvo: AlvoConhecimento, campo: string, texto: string, userId: string) {
  const agora = new Date().toISOString(), id = `edicao-perfil:${userId}:${randomUUID()}`;
  const fonte: FonteFato = { id, alvo, papel: "familia", texto: texto || "Limpar seção do Perfil", em: agora };
  const camada = alvo.membro_atipico_id ? "camada1" as const : "camada2" as const;
  const fato: FatoAceito = { habilidade_id: campo, camada, campo, subcampo: null, valor: texto, operacao: "reescrever", citacao: fonte.texto, inferido: false, procedencia: { por: "familia", via: "perfil_manual", em: agora }, fonte: { id, alvo, papel: "familia", em: agora } };
  const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante: agora, operacaoId: id, confirmacao: { fonteId: id, em: agora }, substituirDominio: true };
  return { item: { camada, campo, subcampo: null, texto, operacao: "reescrever" as const, fato }, contexto };
}

// ============================================================
// Sugestões pendentes — aprovar/rejeitar
// ============================================================

const decideSugestaoSchema = z.object({
  sugestao_id: z.string().uuid(),
  decisao: z.enum(["aprovar", "rejeitar"]),
});

export async function decideSugestao(input: z.infer<typeof decideSugestaoSchema>) {
  const { sugestao_id, decisao } = decideSugestaoSchema.parse(input);
  const { supabase, family } = await requireFamily();

  const { data: sug, error: erroSugestao } = await supabase
    .from("sugestao_perfil_vivos")
    .select("id, family_account_id, membro_atipico_id, camada, campo, texto_sugerido, status, origem, origem_detalhe, created_at")
    .eq("id", sugestao_id)
    .eq("family_account_id", family.id)
    .single();

  if (erroSugestao || !sug || sug.family_account_id !== family.id) {
    throw new Error("Sugestão não encontrada");
  }
  if (sug.status !== "pendente") {
    throw new Error("Sugestão já decidida");
  }

  if (decisao === "aprovar") {
    const meta = sug.origem_detalhe as Record<string, unknown> | null;
    if (meta?.formato === "ayla.proposta-web.v1") {
      if (meta.via !== "web_conversa" || (meta.conteudo as { destino?: string } | undefined)?.destino === "diario") throw new Error("Revise esta proposta no fluxo de origem para conferir suas fontes.");
      const refs = z.object({ grupo_id: z.string().uuid(), referencia_id: z.string().uuid() }).parse(meta);
      await confirmarPropostasConversa(supabase, { familyId: family.id, conversaId: refs.referencia_id, grupoId: refs.grupo_id, ids: [sugestao_id] });
      revalidatePath("/kolo-vivo"); revalidatePath("/painel"); return;
    }
    const camada = sug.camada === "camada1" ? "camada1" : sug.camada === "camada2" ? "camada2" : null;
    if (!camada || (camada === "camada1" && membroCampoStorage(sug.campo) === null) || (camada === "camada2" && !familiaCampos.includes(sug.campo))) throw new Error("Campo inválido");
    if (camada === "camada1") {
      if (!sug.membro_atipico_id) throw new Error("Sugestão sem membro");
      await conferirMembro(supabase, family.id, sug.membro_atipico_id);
    }
    const alvo = { family_account_id: family.id, membro_atipico_id: camada === "camada1" ? sug.membro_atipico_id as string : null };
    const agora = new Date().toISOString();
    // Aprovar guardar sugestão Ayla não é afirmar o conteúdo como família.
    const fato: FatoAceito = { habilidade_id: sug.campo, camada, campo: sug.campo, subcampo: null, valor: sug.texto_sugerido, operacao: "adicionar", citacao: null, inferido: sug.origem === "ayla", procedencia: { por: sug.origem === "ayla" ? "ayla" : "familia", via: "perfil_manual", em: agora } };
    const item: ItemKoloVivo = { camada, campo: sug.campo, subcampo: null, texto: sug.texto_sugerido, operacao: "adicionar", fato };
    const contexto = { alvo, fontes: [], instante: agora, operacaoId: `sugestao:${sugestao_id}` };
    const r = camada === "camada1" ? await aplicarContribuicoesNoMembro(supabase, alvo, [item], contexto) : await aplicarContribuicoesNaFamilia(supabase, alvo, [item], contexto);
    if ("erro" in r) throw new Error(r.erro);
  }

  const { data: decidida, error: erroDecisao } = await supabase
    .from("sugestao_perfil_vivos")
    .update({ status: decisao === "aprovar" ? "aprovada" : "rejeitada", decidido_em: new Date().toISOString() })
    .eq("id", sugestao_id).eq("family_account_id", family.id).eq("status", "pendente")
    .select("id").maybeSingle();
  if (erroDecisao || !decidida) throw new Error(decisao === "aprovar" ? "O conteúdo foi aplicado, mas não consegui concluir a revisão. Reabra para conferir." : "Não consegui confirmar a recusa. Tente novamente.");

  revalidatePath("/kolo-vivo");
  revalidatePath("/painel");
}

// ============================================================
// Conflitos cross-campo — dispensar um aviso revisado
// ============================================================

const descartarConflitoSchema = z.object({
  membro_id: z.string().uuid(),
  chave: z.string().min(1).max(200),
});

/** Dispensa um aviso de conflito cross-campo (a mãe revisou / não procede). */
export async function descartarConflito(
  input: z.infer<typeof descartarConflitoSchema>,
) {
  const { membro_id, chave } = descartarConflitoSchema.parse(input);
  const { supabase, family } = await requireFamily();
  await conferirMembro(supabase, family.id, membro_id);

  const { data: atual, error: erroLeitura } = await supabase
    .from("perfil_vivo_membro")
    .select("categorias_extras, updated_at")
    .eq("membro_atipico_id", membro_id)
    .eq("family_account_id", family.id)
    .maybeSingle();
  if (erroLeitura || !atual || typeof atual.updated_at !== "string") throw new Error("Não consegui consultar o Perfil antes de dispensar o aviso.");
  const versao = atual.updated_at;
  const extras = { ...((atual?.categorias_extras as Record<string, unknown>) ?? {}) };
  const conflitos = Array.isArray(extras.conflitos) ? [...extras.conflitos] : [];
  const conflito = conflitos.find(c => c && typeof c === "object" && (c as { chave?: string }).chave === chave);
  if (!conflito) throw new Error("Aviso não encontrado neste Perfil.");
  if ((conflito as { status?: string }).status === "dispensado") return;
  extras.conflitos = conflitos.map((c) =>
    c && typeof c === "object" && (c as { chave?: string }).chave === chave
      ? { ...(c as object), status: "dispensado" }
      : c,
  );

  const { data: salvo, error: erroEscrita } = await supabase
    .from("perfil_vivo_membro")
    .update({ categorias_extras: extras })
    .eq("membro_atipico_id", membro_id)
    .eq("family_account_id", family.id).eq("updated_at", versao)
    .select("membro_atipico_id").maybeSingle();
  if (erroEscrita || !salvo) throw new Error("Não consegui dispensar o aviso. O Perfil foi preservado; reabra e confira.");

  revalidatePath("/kolo-vivo");
}

function estimaCompletude(textos: (string | undefined)[]): number {
  const preenchidos = textos.filter((t) => t && t.trim().length > 10).length;
  return Math.round((preenchidos / textos.length) * 100);
}
