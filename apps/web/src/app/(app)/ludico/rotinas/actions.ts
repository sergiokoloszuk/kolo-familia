"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { idadeAnos } from "@/lib/idade";
import {
  gerarEConfirmarCardsRotina,
  marcarGeracaoCardsComoErro,
  reservarGeracaoCardsRotina,
} from "@/lib/ludico/rotina-cards";
import { resolveFamily } from "@/lib/auth/current-family";
import { gravarResultadoDaRotina } from "@/lib/ludico/rotina-resultado";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { trackFeature } from "@/lib/analytics/track";
import { DIAS_SEMANA } from "./dias";
import { avatarDaCrianca, nomeAPartirDosPassos } from "@/lib/ludico/interesses";

type Ok<T = object> = { ok: true } & T;
type Fail = { ok: false; error: string };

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
  return { supabase, family };
}

/** A rotina pertence à família? (defesa em profundidade além do RLS) */
async function rotinaDaFamilia(
  supabase: Awaited<ReturnType<typeof requireFamily>>["supabase"],
  familyId: string,
  rotinaId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("rotinas")
    .select("id")
    .eq("id", rotinaId)
    .eq("family_account_id", familyId)
    .maybeSingle();
  return Boolean(data);
}

// ---------- Rotinas ----------

const criarSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  nome: z.string().trim().min(1, "Dê um nome pra rotina").max(80),
});

export async function criarRotina(
  input: z.infer<typeof criarSchema>,
): Promise<Ok<{ rotinaId: string }> | Fail> {
  try {
    const { membroAtipicoId, nome } = criarSchema.parse(input);
    const { supabase, family } = await requireFamily();

    // O membro é da família?
    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Membro não encontrado." };

    const { data, error } = await supabase
      .from("rotinas")
      .insert({ family_account_id: family.id, membro_atipico_id: membroAtipicoId, nome })
      .select("id")
      .single();
    if (error || !data) return { ok: false, error: `Não consegui criar: ${error?.message}` };

    revalidatePath("/ludico/rotinas");
    return { ok: true, rotinaId: data.id as string };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}


const criarDiaSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  diaSemana: z.number().int().min(0).max(6),
});

/** Cria (ou reusa) a rotina de um DIA da semana pra a criança ativa. */
export async function criarRotinaDia(
  input: z.infer<typeof criarDiaSchema>,
): Promise<Ok<{ rotinaId: string }> | Fail> {
  try {
    const { membroAtipicoId, diaSemana } = criarDiaSchema.parse(input);
    const { supabase, family } = await requireFamily();

    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Membro não encontrado." };

    // Não duplica: se já existe a rotina desse dia, reusa.
    const { data: existe } = await supabase
      .from("rotinas")
      .select("id")
      .eq("membro_atipico_id", membroAtipicoId)
      .eq("dia_semana", diaSemana)
      .maybeSingle();
    if (existe?.id) return { ok: true, rotinaId: existe.id as string };

    const { data, error } = await supabase
      .from("rotinas")
      .insert({
        family_account_id: family.id,
        membro_atipico_id: membroAtipicoId,
        nome: DIAS_SEMANA[diaSemana],
        dia_semana: diaSemana,
      })
      .select("id")
      .single();
    if (error || !data) return { ok: false, error: `Não consegui criar: ${error?.message}` };

    revalidatePath("/ludico/rotinas/semana");
    return { ok: true, rotinaId: data.id as string };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const copiarSchema = z.object({
  rotinaId: z.string().uuid(),
  paraDias: z.array(z.number().int().min(0).max(6)).min(1).max(7),
});

/** Copia a sequência de um dia pra outros dias da semana (substitui a deles). */
export async function copiarDiaRotina(
  input: z.infer<typeof copiarSchema>,
): Promise<Ok<{ copiados: number }> | Fail> {
  try {
    const { rotinaId, paraDias } = copiarSchema.parse(input);
    const { supabase, family } = await requireFamily();

    const { data: origem } = await supabase
      .from("rotinas")
      .select("id, membro_atipico_id, dia_semana, tema")
      .eq("id", rotinaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!origem) return { ok: false, error: "Rotina não encontrada." };
    const membroId = origem.membro_atipico_id as string;

    const { data: tarefas } = await supabase
      .from("rotina_tarefas")
      .select("texto, icone, hora, ordem")
      .eq("rotina_id", rotinaId)
      .order("ordem", { ascending: true });
    const base = tarefas ?? [];

    let copiados = 0;
    for (const dia of paraDias) {
      if (dia === origem.dia_semana) continue;
      // rotina do dia destino (cria se não existe)
      const { data: dest } = await supabase
        .from("rotinas")
        .select("id")
        .eq("membro_atipico_id", membroId)
        .eq("dia_semana", dia)
        .maybeSingle();
      let destId = dest?.id as string | undefined;
      if (!destId) {
        const { data: nova } = await supabase
          .from("rotinas")
          .insert({
            family_account_id: family.id,
            membro_atipico_id: membroId,
            nome: DIAS_SEMANA[dia],
            dia_semana: dia,
            tema: (origem.tema as string | null) ?? null,
          })
          .select("id")
          .single();
        destId = nova?.id as string | undefined;
      }
      if (!destId) continue;

      // Substitui as tarefas do destino pelas da origem; cartões voltam a "nenhum".
      await supabase.from("rotina_tarefas").delete().eq("rotina_id", destId);
      if (base.length) {
        await supabase.from("rotina_tarefas").insert(
          base.map((t, i) => ({
            rotina_id: destId,
            texto: t.texto as string,
            icone: (t.icone as string | null) ?? null,
            hora: (t.hora as string | null) ?? null,
            ordem: i,
          })),
        );
      }
      await supabase.from("rotinas").update({ cards_status: "nenhum" }).eq("id", destId);
      copiados += 1;
    }

    revalidatePath("/ludico/rotinas/semana");
    return { ok: true, copiados };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const temaSemanaSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  tema: z.string().trim().max(60),
});

/** Define UM tema pra a semana toda — aplica a todas as rotinas de dia da criança. */
export async function definirTemaSemana(
  input: z.infer<typeof temaSemanaSchema>,
): Promise<Ok | Fail> {
  try {
    const { membroAtipicoId, tema } = temaSemanaSchema.parse(input);
    const { supabase, family } = await requireFamily();

    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Membro não encontrado." };

    // Tema mudou → os cartões (temáticos) precisam ser gerados de novo.
    const { error } = await supabase
      .from("rotinas")
      .update({ tema: tema || null, cards_status: "nenhum" })
      .eq("membro_atipico_id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .not("dia_semana", "is", null);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/ludico/rotinas/semana");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const renomearSchema = z.object({
  rotinaId: z.string().uuid(),
  nome: z.string().trim().min(1).max(80),
});

export async function renomearRotina(
  input: z.infer<typeof renomearSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, nome } = renomearSchema.parse(input);
    const { supabase, family } = await requireFamily();
    const { error } = await supabase
      .from("rotinas")
      .update({ nome })
      .eq("id", rotinaId)
      .eq("family_account_id", family.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    revalidatePath("/ludico/rotinas");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

export async function excluirRotina(input: { rotinaId: string }): Promise<Ok | Fail> {
  try {
    const rotinaId = z.string().uuid().parse(input.rotinaId);
    const { supabase, family } = await requireFamily();
    const { error } = await supabase
      .from("rotinas")
      .delete()
      .eq("id", rotinaId)
      .eq("family_account_id", family.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/ludico/rotinas");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ---------- Tarefas ----------

const addTarefaSchema = z.object({
  rotinaId: z.string().uuid(),
  texto: z.string().trim().min(1, "Escreva a tarefa").max(120),
  icone: z.string().trim().max(40).optional().nullable(),
  hora: z.string().trim().max(10).optional().nullable(),
});

export async function adicionarTarefa(
  input: z.infer<typeof addTarefaSchema>,
): Promise<Ok<{ tarefaId: string }> | Fail> {
  try {
    const { rotinaId, texto, icone, hora } = addTarefaSchema.parse(input);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };

    const { count } = await supabase
      .from("rotina_tarefas")
      .select("id", { count: "exact", head: true })
      .eq("rotina_id", rotinaId);

    const { data, error } = await supabase
      .from("rotina_tarefas")
      .insert({ rotina_id: rotinaId, texto, icone: icone || null, hora: hora || null, ordem: count ?? 0 })
      .select("id")
      .single();
    if (error || !data) return { ok: false, error: `Não consegui adicionar: ${error?.message}` };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true, tarefaId: data.id as string };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const repetirSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  dias: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  texto: z.string().trim().min(1).max(120),
  icone: z.string().trim().max(40).nullable().optional(),
  hora: z.string().trim().max(10).nullable().optional(),
});

/**
 * "Repete em": adiciona a MESMA atividade em outros dias da semana. Cria a
 * rotina do dia se ainda não existe e anexa a atividade ao fim daquele dia.
 * (Reusa a primeira rotina daquele dia da semana.)
 */
export async function repetirTarefaEmDias(
  input: z.infer<typeof repetirSchema>,
): Promise<Ok<{ dias: number }> | Fail> {
  try {
    const { membroAtipicoId, dias, texto, icone, hora } = repetirSchema.parse(input);
    const { supabase, family } = await requireFamily();
    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Membro não encontrado." };

    let feitos = 0;
    for (const dia of dias) {
      const { data: existe } = await supabase
        .from("rotinas")
        .select("id")
        .eq("membro_atipico_id", membroAtipicoId)
        .eq("family_account_id", family.id)
        .eq("dia_semana", dia)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      let rotinaId = existe?.id as string | undefined;
      if (!rotinaId) {
        const { data: nova } = await supabase
          .from("rotinas")
          .insert({
            family_account_id: family.id,
            membro_atipico_id: membroAtipicoId,
            nome: DIAS_SEMANA[dia],
            dia_semana: dia,
          })
          .select("id")
          .single();
        rotinaId = nova?.id as string | undefined;
      }
      if (!rotinaId) continue;
      const { count } = await supabase
        .from("rotina_tarefas")
        .select("id", { count: "exact", head: true })
        .eq("rotina_id", rotinaId);
      await supabase
        .from("rotina_tarefas")
        .insert({ rotina_id: rotinaId, texto, icone: icone || null, hora: hora || null, ordem: count ?? 0 });
      feitos += 1;
    }
    revalidatePath("/ludico/rotinas/semana");
    return { ok: true, dias: feitos };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const addVariasSchema = z.object({
  rotinaId: z.string().uuid(),
  textos: z.array(z.string().trim().min(1).max(120)).min(1).max(30),
});

/**
 * Adiciona vários passos de uma vez (uma atividade por linha). Mantém a ordem
 * recebida, anexando ao fim da lista. O cliente faz refresh pra recarregar.
 */
export async function adicionarVariasTarefas(
  input: z.infer<typeof addVariasSchema>,
): Promise<Ok<{ quantidade: number }> | Fail> {
  try {
    const { rotinaId, textos } = addVariasSchema.parse(input);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };

    const { count } = await supabase
      .from("rotina_tarefas")
      .select("id", { count: "exact", head: true })
      .eq("rotina_id", rotinaId);
    const base = count ?? 0;

    const rows = textos.map((texto, i) => ({
      rotina_id: rotinaId,
      texto,
      icone: null,
      ordem: base + i,
    }));
    const { error } = await supabase.from("rotina_tarefas").insert(rows);
    if (error) return { ok: false, error: `Não consegui adicionar: ${error.message}` };

    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true, quantidade: rows.length };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const editTarefaSchema = z.object({
  rotinaId: z.string().uuid(),
  tarefaId: z.string().uuid(),
  texto: z.string().trim().min(1).max(120),
  icone: z.string().trim().max(40).optional().nullable(),
  hora: z.string().trim().max(10).optional().nullable(),
});

export async function editarTarefa(
  input: z.infer<typeof editTarefaSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, tarefaId, texto, icone, hora } = editTarefaSchema.parse(input);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };
    // hora undefined = não mexe (edição de texto não apaga a hora já salva).
    const { data: anterior, error: leituraErro } = await supabase
      .from("rotina_tarefas")
      .select("id, texto")
      .eq("id", tarefaId)
      .eq("rotina_id", rotinaId)
      .maybeSingle();
    if (leituraErro || !anterior) return { ok: false, error: "Não consegui conferir esta etapa. Atualize a página e tente novamente." };
    const patch: Record<string, unknown> = { texto, icone: icone || null };
    // O título ilustrado foi derivado do texto antigo. A edição passa a ser
    // o título visível; conserva imagem e cena, sem geração paga automática.
    if (anterior.texto !== texto) patch.nome_tematico = null;
    if (hora !== undefined) patch.hora = hora || null;
    const { data: gravada, error } = await supabase
      .from("rotina_tarefas")
      .update(patch)
      .eq("id", tarefaId)
      .eq("rotina_id", rotinaId)
      .eq("texto", anterior.texto)
      .select("id")
      .maybeSingle();
    if (error) return { ok: false, error: error.message };
    if (!gravada) return { ok: false, error: "A etapa mudou durante a edição. Atualize a página para conferir." };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

export async function excluirTarefa(input: {
  rotinaId: string;
  tarefaId: string;
}): Promise<Ok | Fail> {
  try {
    const rotinaId = z.string().uuid().parse(input.rotinaId);
    const tarefaId = z.string().uuid().parse(input.tarefaId);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };
    const { error } = await supabase
      .from("rotina_tarefas")
      .delete()
      .eq("id", tarefaId)
      .eq("rotina_id", rotinaId);
    if (error) return { ok: false, error: error.message };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const toggleSchema = z.object({
  rotinaId: z.string().uuid(),
  tarefaId: z.string().uuid(),
  concluida: z.boolean(),
});

export async function toggleTarefa(input: z.infer<typeof toggleSchema>): Promise<Ok | Fail> {
  try {
    const { rotinaId, tarefaId, concluida } = toggleSchema.parse(input);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };
    const { error } = await supabase
      .from("rotina_tarefas")
      .update({ concluida })
      .eq("id", tarefaId)
      .eq("rotina_id", rotinaId);
    if (error) return { ok: false, error: error.message };
    // Sem revalidatePath: o cliente já atualizou (otimista).
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const reordenarSchema = z.object({
  rotinaId: z.string().uuid(),
  ordemIds: z.array(z.string().uuid()).max(50),
});

/** Reescreve a ordem das tarefas a partir da lista de ids (índice = ordem). */
export async function reordenarTarefas(
  input: z.infer<typeof reordenarSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, ordemIds } = reordenarSchema.parse(input);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };
    const resultados = await Promise.all(
      ordemIds.map((id, i) =>
        supabase.from("rotina_tarefas").update({ ordem: i }).eq("id", id).eq("rotina_id", rotinaId),
      ),
    );
    const falha = resultados.find((resultado) => resultado.error);
    if (falha?.error) return { ok: false, error: `Não consegui salvar a nova ordem: ${falha.error.message}` };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const modoSchema = z.object({
  rotinaId: z.string().uuid(),
  modo: z.enum(["cartoes", "lista"]),
});

/** Define como a rotina é exibida: cartões (imagem) ou lista. Persiste por rotina. */
export async function definirModoExibicao(
  input: z.infer<typeof modoSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, modo } = modoSchema.parse(input);
    const { supabase, family } = await requireFamily();
    const { error } = await supabase
      .from("rotinas")
      .update({ modo_exibicao: modo })
      .eq("id", rotinaId)
      .eq("family_account_id", family.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const resultadoSchema = z.object({
  rotinaId: z.string().uuid(),
  resposta: z.enum(["ajudou", "ajudou_em_parte", "nao_usamos", "quero_ajustar"]),
});

/**
 * "ESSA ROTINA AJUDOU?" respondida na própria página.
 *
 * Reusa as colunas de resultado que a 0075 já criou — as mesmas do plano. Não
 * há tabela nem coluna nova nesta frente; ver `lib/ludico/rotina-resultado.ts`,
 * onde vive a tradução e a escrita conferida.
 */
export async function registrarResultadoRotina(
  input: z.infer<typeof resultadoSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, resposta } = resultadoSchema.parse(input);
    const { supabase, family } = await requireFamily();
    const r = await gravarResultadoDaRotina(supabase, {
      rotinaId,
      familyId: family.id,
      resposta,
    });
    if (!r.ok) return r;
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

export async function resetarRotina(input: { rotinaId: string }): Promise<Ok | Fail> {
  try {
    const rotinaId = z.string().uuid().parse(input.rotinaId);
    const { supabase, family } = await requireFamily();
    if (!(await rotinaDaFamilia(supabase, family.id, rotinaId)))
      return { ok: false, error: "Rotina não encontrada." };
    const { error } = await supabase
      .from("rotina_tarefas")
      .update({ concluida: false })
      .eq("rotina_id", rotinaId);
    if (error) return { ok: false, error: error.message };
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ---------- Gerador de cards visuais (tema + história + ilustrações) ----------

const gerarSchema = z.object({
  rotinaId: z.string().uuid(),
  tarefaId: z.string().uuid().optional(),
  // Quando usarAvatar=true, o tema é opcional (só ambienta a cena).
  tema: z.string().trim().max(60).optional().default(""),
  usarAvatar: z.boolean().optional().default(false),
  // Avatar escolhido pra ESTES cards. Ausente/inválido → cai no "em uso".
  avatarId: z.string().uuid().optional(),
});

/**
 * Veste a rotina num tema: a IA escreve a história + nomes temáticos e ilustra
 * cada card (mascote consistente). Roda em segundo plano (após responder); a
 * tela faz polling pelo cards_status. NÃO muda as atividades — usa as que existem.
 */
export async function gerarCardsVisuais(
  input: z.input<typeof gerarSchema>,
): Promise<Ok | Fail> {
  try {
    const { rotinaId, tarefaId, tema, usarAvatar, avatarId } = gerarSchema.parse(input);
    const { supabase, family } = await requireFamily();

    const { data: rotina } = await supabase
      .from("rotinas")
      .select("id, nome, tema, mascote_url, cards_status, updated_at, membro_atipico_id, membros_atipicos(data_nascimento)")
      .eq("id", rotinaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!rotina) return { ok: false, error: "Rotina não encontrada." };
    if (rotina.cards_status === "gerando") return { ok: true };

    const { data: tarefasData, error: tarefasErro } = await supabase
      .from("rotina_tarefas")
      .select("id, texto, ordem, imagem_url, cena, nome_tematico")
      .eq("rotina_id", rotinaId)
      .order("ordem", { ascending: true });
    if (tarefasErro) return { ok: false, error: "Não consegui ler os cartões salvos. Tente novamente." };
    const tarefas = tarefasData ?? [];
    if (!tarefas.length) return { ok: false, error: "Adicione os passos antes de gerar os cards." };
    const alvo = tarefaId ? tarefas.find((t) => t.id === tarefaId) : null;
    if (tarefaId && !alvo) return { ok: false, error: "Esse cartão não pertence a esta rotina." };
    // Uma URL salva com problema de acesso pede renovação na leitura, não outra imagem paga.
    if (alvo?.imagem_url) return { ok: true };
    const temaSalvo = (rotina.tema as string | null)?.trim() ?? "";
    const mesmoTema = !tema || tema === temaSalvo;
    if (rotina.cards_status === "pronto" && tarefas.every((t) => t.imagem_url) && mesmoTema && !avatarId && !usarAvatar) {
      return { ok: true };
    }
    const mascoteSalvo = (rotina.mascote_url as string | null) ?? null;
    const complementar = mesmoTema && !usarAvatar && !avatarId && Boolean(mascoteSalvo)
      && tarefas.some((t) => t.imagem_url) && tarefas.some((t) => !t.imagem_url);
    const retomar = Boolean(tarefaId) || complementar || (mesmoTema && rotina.cards_status === "erro" && Boolean(mascoteSalvo));
    const temaParaRoteiro = retomar ? temaSalvo : tema.trim() || (usarAvatar ? "do dia a dia" : "");
    if (retomar && (!mascoteSalvo || !temaParaRoteiro)) {
      return { ok: false, error: "Faltou salvar o personagem ou a cena desta geração. Confira o tema e gere os cartões da rotina para recuperar esse contexto." };
    }
    if (!retomar && !usarAvatar && temaParaRoteiro.length < 2) {
      return { ok: false, error: "Escolha um tema (ou use o avatar)." };
    }

    // #2: usar o avatar da criança como personagem dos cards.
    let avatarUrl: string | null = null;
    if (usarAvatar && !retomar) {
      const membroId = rotina.membro_atipico_id as string | null;
      if (!membroId) return { ok: false, error: "Esta rotina não tem ninguém vinculado." };
      // Avatar escolhido (se veio avatarId válido do membro); senão, o "em uso".
      let av: { imagem_url: string | null } | null = null;
      if (avatarId) {
        const r = await supabase
          .from("avatares_membros_atipicos")
          .select("imagem_url")
          .eq("id", avatarId)
          .eq("membro_atipico_id", membroId)
          .eq("family_account_id", family.id)
          .maybeSingle();
        av = r.data;
      }
      if (!av) {
        const r = await supabase
          .from("avatares_membros_atipicos")
          .select("imagem_url")
          .eq("membro_atipico_id", membroId)
          .eq("family_account_id", family.id)
          .order("selecionado", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        av = r.data;
      }
      avatarUrl = (av?.imagem_url as string | null) ?? null;
      if (!avatarUrl) {
        return {
          ok: false,
          error: "Crie um avatar primeiro (no Lúdico → Avatar).",
        };
      }
    }

    const rel = rotina.membros_atipicos as
      | { data_nascimento: string | null }
      | { data_nascimento: string | null }[]
      | null;
    const membro = rel ? (Array.isArray(rel) ? rel[0] ?? null : rel) : null;
    const idade = idadeAnos(membro?.data_nascimento ?? null);

    const reserva = await reservarGeracaoCardsRotina(supabase, {
      rotinaId,
      familyAccountId: family.id,
      statusAnterior: (rotina.cards_status as string | null) ?? null,
      updatedAtAnterior: rotina.updated_at as string,
      tema: temaParaRoteiro,
    });
    if (!reserva.iniciada || !reserva.updatedAt) {
      return { ok: false, error: "Não consegui iniciar os cartões agora. Tente de novo daqui a pouco." };
    }
    revalidatePath(`/ludico/rotinas/${rotinaId}`);
    after(() =>
      trackFeature({ familyId: family.id, evento: "ludico_gerado", detalhe: { tipo: "rotina" } }),
    );

    const familyId = family.id;
    const nomeRotina = rotina.nome as string;
    const atividades = tarefas.map((t) => t.texto as string);
    const tarefaIds = tarefas.map((t) => t.id as string);
    const referenciaUrl = (retomar ? mascoteSalvo : avatarUrl) ?? undefined;

    after(async () => {
      const svc = createServiceRoleClient();
      try {
        await gerarEConfirmarCardsRotina(svc, {
          rotinaId,
          familyAccountId: familyId,
          tema: temaParaRoteiro,
          atividades,
          idade,
          nomeRotina,
          usarAvatar,
          tarefaIds,
          referenciaUrl,
          membroAtipicoId: rotina.membro_atipico_id as string | null,
          geracaoIniciadaEm: reserva.updatedAt!,
          tarefaAlvoId: tarefaId,
          retomar,
          arteExistente: retomar ? tarefas.map((t) => (t.imagem_url as string | null) ?? null) : undefined,
          preservarArte: retomar,
        });
      } catch (e) {
        await marcarGeracaoCardsComoErro(svc, {
          rotinaId,
          familyAccountId: familyId,
          origem: "gerarCardsVisuais",
          erro: e,
          geracaoIniciadaEm: reserva.updatedAt!,
        });
      }
    });

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ============================================================
// A FÓRMULA ÚNICA — nome (opcional) + passos + tema + personagem
//
// Substitui as três portas antigas (assistente, criar dia, nova rotina). Não é
// um segundo sistema: reusa o mesmo portão de geração que a Ayla usa. O que
// sai daqui é o que sempre saiu — cartões,
// historinha e PDF —, só que num passo.
//
// Sem horário, de propósito: o campo era a maior fonte de rotina barrada
// (o gerador inventava "18h — Banho" e o validador cortava). Sem hora não há
// o que validar, e a mãe não precisa saber a que horas nada acontece.
// ============================================================

const criarVisualSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  nome: z.string().max(80).optional().default(""),
  passos: z.array(z.string().min(1).max(120)).min(1).max(40),
  tema: z.string().max(40).optional().default(""),
  usarAvatar: z.boolean().optional().default(false),
});

export async function criarRotinaVisual(
  input: z.infer<typeof criarVisualSchema>,
): Promise<Ok<{ rotinaId: string }> | Fail> {
  try {
    const { membroAtipicoId, nome, passos, tema, usarAvatar } = criarVisualSchema.parse(input);
    const { supabase, family } = await requireFamily();

    // ⚠️ ISOLAMENTO. O membro tem que ser DESTA família — sem isso, um id
    // colado de outra conta criaria rotina na criança errada. É a mesma classe
    // de erro que pôs a rotina da consulta médica no irmão.
    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id, nome, data_nascimento")
      .eq("id", membroAtipicoId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Não encontrei essa criança na sua conta." };

    const limpos = passos.map((p) => p.trim()).filter(Boolean).slice(0, 40);
    if (!limpos.length) return { ok: false, error: "Escreva pelo menos um passo." };

    const titulo = nome.trim() || nomeAPartirDosPassos(limpos);

    // Avatar só vale se for DESTA criança — a consulta já filtra por membro e
    // família, e sem imagem a opção simplesmente não se aplica.
    const avatarUrl = usarAvatar
      ? await avatarDaCrianca(supabase, { membroId: membroAtipicoId, familyId: family.id })
      : null;
    // Só ilustra quando há tema OU avatar — sem eles a rotina existe como
    // lista, e a família escolhe o tema depois na própria tela.
    const temaParaRoteiro = tema.trim() || (avatarUrl ? "do dia a dia" : "");

    const { data: nova, error: insErr } = await supabase
      .from("rotinas")
      .insert({
        family_account_id: family.id,
        membro_atipico_id: membroAtipicoId,
        nome: titulo,
        // dia_semana null = rotina avulsa. A tabela da semana continua
        // existindo pra quem já montou lá, mas nada novo nasce nela.
        dia_semana: null,
        tema: temaParaRoteiro || null,
        modo_exibicao: "cartoes",
        // A intenção de gerar nasce atomicamente com a rotina. Assim não há
        // janela em que o formulário responde sucesso, mas falha ao marcar o
        // trabalho como iniciado.
        cards_status: temaParaRoteiro ? "gerando" : "nenhum",
      })
      .select("id, updated_at")
      .single();
    if (insErr || !nova) return { ok: false, error: "Não consegui criar a rotina agora." };
    const rotinaId = nova.id as string;

    const { error: tarefasErro } = await supabase.from("rotina_tarefas").insert(
      limpos.map((texto, i) => ({
        rotina_id: rotinaId,
        texto,
        // SEM HORA. Ver o comentário do bloco.
        hora: null,
        icone: null,
        ordem: i,
      })),
    );
    if (tarefasErro) {
      // Compensa a primeira escrita: uma rotina recém-criada sem nenhum passo
      // não é um resultado útil e não deve ficar como falso sucesso na lista.
      const { error: limpezaErro } = await supabase
        .from("rotinas")
        .delete()
        .eq("id", rotinaId)
        .eq("family_account_id", family.id);
      if (limpezaErro) {
        console.error("[criarRotinaVisual] não conseguiu remover rotina incompleta:", limpezaErro.message);
      }
      return { ok: false, error: "Não consegui salvar os passos da rotina agora." };
    }

    revalidatePath("/ludico/rotinas");
    after(() =>
      trackFeature({ familyId: family.id, evento: "ludico_gerado", detalhe: { tipo: "rotina" } }),
    );

    if (temaParaRoteiro) {
      const familyId = family.id;
      const idade = idadeAnos((membro.data_nascimento as string | null) ?? null);

      after(async () => {
        const svc = createServiceRoleClient();
        try {
          const { data: linhas, error: linhasErro } = await svc
            .from("rotina_tarefas")
            .select("id, ordem")
            .eq("rotina_id", rotinaId)
            .order("ordem", { ascending: true });
          if (linhasErro || linhas?.length !== limpos.length) {
            throw new Error("passos da rotina incompletos antes da geração");
          }
          await gerarEConfirmarCardsRotina(svc, {
            rotinaId,
            familyAccountId: familyId,
            tema: temaParaRoteiro,
            atividades: limpos,
            idade,
            nomeRotina: titulo,
            usarAvatar: Boolean(avatarUrl),
            tarefaIds: linhas.map((linha) => linha.id as string),
            referenciaUrl: avatarUrl ?? undefined,
            membroAtipicoId,
            geracaoIniciadaEm: nova.updated_at as string,
          });
        } catch (e) {
          await marcarGeracaoCardsComoErro(svc, {
            rotinaId,
            familyAccountId: familyId,
            origem: "criarRotinaVisual",
            erro: e,
            geracaoIniciadaEm: nova.updated_at as string,
          });
        }
      });
    }

    return { ok: true, rotinaId };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
