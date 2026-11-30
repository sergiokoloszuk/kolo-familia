"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { trackFeature } from "@/lib/analytics/track";
import { idadeAnos } from "@/lib/idade";
import { extrairAtualizacoes } from "@/lib/conhecimento/extrair";
import { montarKoloVivoResumo } from "@/lib/kolo-vivo/incorporar";
import { carregarFonteDiario, confirmarPerfilDoDiario } from "@/lib/kolo-vivo/confirmar-diario";
import { registrarPropostasWeb } from "@/lib/kolo-vivo/propostas-web";
import { assinarOrigemDiario, type ReciboOrigemDiario, type RegistroOrigemDiario } from "@/lib/kolo-vivo/origem-diario";
import { classificarAreasDiario } from "@/lib/ia/classificar-area";
import { resolveFamily } from "@/lib/auth/current-family";

async function requireFamily() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não inicializada");
  return { supabase, user, family };
}

const ESCALA_EMOCIONAL = ["muito_bem", "bem", "neutro", "dificil", "muito_dificil"] as const;

const schema = z.object({
  membroAtipicoId: z.string().uuid().nullable(),
  data: z.string().date(),

  // Check-in leve
  escalaEmocionalMae: z.enum(ESCALA_EMOCIONAL),
  escalaEmocionalMembro: z.enum(ESCALA_EMOCIONAL).nullable().optional(),

  // Camada A
  conquista: z.string().trim().max(500).optional(),
  desafio: z.string().trim().max(500).optional(),
  observacaoLivre: z.string().trim().max(1000).optional(),
  possivelGatilho: z.string().trim().max(500).optional(),

  // Camada B
  quemEstava: z
    .enum(["mae", "pai", "avo_a", "avo_o", "irmao_a", "baba", "professor_a", "outro"])
    .nullable()
    .optional(),
  estadoAdulto: z
    .enum(["calmo", "firme", "cansado", "ansioso", "impaciente"])
    .nullable()
    .optional(),
  reacaoAdulto: z
    .enum(["acolhedor", "esperou", "interveio", "impositivo", "chamou_ajuda", "outro"])
    .nullable()
    .optional(),
});

export type RegistrarDiaInput = z.infer<typeof schema>;
export type ReciboRegistroDia = { diarioId: string | null; provaOrigem?: ReciboOrigemDiario; avisoPerfil?: string };

export async function registrarDia(input: RegistrarDiaInput): Promise<ReciboRegistroDia> {
  const data = schema.parse(input);
  const capturadoEm = new Date().toISOString();
  const { supabase, family } = await requireFamily();
  await requireActiveWrite(family.id);
  const temCamadaA = Boolean(data.conquista || data.desafio || data.observacaoLivre);
  if ((temCamadaA || data.possivelGatilho) && !data.membroAtipicoId) throw new Error("Escolha sobre quem é o registro antes de salvar o relato.");
  if (data.possivelGatilho && !temCamadaA) throw new Error("Inclua o que aconteceu em conquista, desafio ou observação para guardar o possível gatilho.");
  if (data.membroAtipicoId) {
    const { data: membro, error } = await supabase.from("membros_atipicos").select("id")
      .eq("family_account_id", family.id).eq("id", data.membroAtipicoId).eq("ativo", true).maybeSingle();
    if (error || !membro) throw new Error("Membro não encontrado ou indisponível nesta família.");
  }
  let diarioId: string | null = null;
  let provaOrigem: ReciboOrigemDiario | undefined;
  let avisoPerfil: string | undefined;

  // 1. Check-in diário — buscar e atualizar/inserir.
  //    (O índice único é numa expressão `coalesce(membro_atipico_id, ...)`,
  //    então `upsert(onConflict: colunas)` dava 42P10 e o check-in nunca
  //    salvava — o erro era engolido. Por isso parecia "travar".)
  let buscaCheckin = supabase
    .from("check_ins_diarios")
    .select("id")
    .eq("family_account_id", family.id)
    .eq("data", data.data);
  buscaCheckin = data.membroAtipicoId
    ? buscaCheckin.eq("membro_atipico_id", data.membroAtipicoId)
    : buscaCheckin.is("membro_atipico_id", null);
  const { data: checkinExistente, error: errBusca } = await buscaCheckin.maybeSingle();
  if (errBusca) throw new Error(`Erro ao verificar check-in: ${errBusca.message}`);

  if (checkinExistente) {
    let atualizacao = supabase
      .from("check_ins_diarios")
      .update({
        escala_emocional_mae: data.escalaEmocionalMae,
        escala_emocional_membro: data.escalaEmocionalMembro ?? null,
      })
      .eq("id", checkinExistente.id).eq("family_account_id", family.id).eq("data", data.data);
    atualizacao = data.membroAtipicoId ? atualizacao.eq("membro_atipico_id", data.membroAtipicoId) : atualizacao.is("membro_atipico_id", null);
    const { data: salvo, error } = await atualizacao.select("id").maybeSingle();
    if (error) throw new Error(`Erro ao atualizar check-in: ${error.message}`);
    if (!salvo?.id) throw new Error("O check-in mudou antes de salvar. Tente novamente.");
  } else {
    const { data: salvo, error } = await supabase.from("check_ins_diarios").insert({
      family_account_id: family.id,
      membro_atipico_id: data.membroAtipicoId,
      data: data.data,
      escala_emocional_mae: data.escalaEmocionalMae,
      escala_emocional_membro: data.escalaEmocionalMembro ?? null,
      origem: "app",
    }).select("id").maybeSingle();
    if (error) throw new Error(`Erro ao salvar check-in: ${error.message}`);
    if (!salvo?.id) throw new Error("Não consegui confirmar o check-in salvo.");
  }

  // 2. Diário (só insere se houver relato ou hipótese preenchidos)
  if (temCamadaA && data.membroAtipicoId) {
    const temCamadaB = Boolean(data.quemEstava || data.estadoAdulto || data.reacaoAdulto);
    const incompleto = Boolean(data.conquista || data.desafio) && !temCamadaB;
    const conquistaRaw = data.conquista?.trim() || null;
    const desafioRaw = data.desafio?.trim() || null;
    const observacao_livre = data.observacaoLivre?.trim() || null;

    // A IA só classifica a área. O relato da família continua sendo a fonte.
    const area = await classificarAreasDiario(
      { conquista: conquistaRaw, desafio: desafioRaw, polir: false },
      { supabase, family_account_id: family.id },
    );
    const conquista = conquistaRaw;
    const desafio = desafioRaw;

    // Dedup: se já existe um diário hoje pra esse membro/origem com o MESMO
    // conteúdo, atualiza em vez de inserir (evita duplicação por double-click).
    let buscaDiario = supabase
      .from("diarios")
      .select("id")
      .eq("family_account_id", family.id)
      .eq("membro_atipico_id", data.membroAtipicoId)
      .eq("data", data.data)
      .eq("origem", "app");
    for (const [campo, valor] of Object.entries({ conquista, desafio, observacao_livre, possivel_gatilho: data.possivelGatilho?.trim() || null })) {
      buscaDiario = valor === null ? buscaDiario.is(campo, null) : buscaDiario.eq(campo, valor);
    }
    const { data: dup, error: erroDedupe } = await buscaDiario.maybeSingle();
    if (erroDedupe) throw new Error(`Erro ao conferir registro do dia: ${erroDedupe.message}`);

    const payload = {
      family_account_id: family.id,
      membro_atipico_id: data.membroAtipicoId,
      data: data.data,
      conquista,
      desafio,
      observacao_livre,
      conquista_area: area.conquistaArea,
      desafio_area: area.desafioArea,
      possivel_gatilho: data.possivelGatilho?.trim() || null,
      quem_estava: data.quemEstava ?? null,
      estado_adulto: data.estadoAdulto ?? null,
      reacao_adulto: data.reacaoAdulto ?? null,
      origem: "app",
      incompleto,
    };
    const colunasRaw = "id, family_account_id, membro_atipico_id, data, conquista, desafio, observacao_livre, possivel_gatilho";
    const conferirOrigem = (salvo: RegistroOrigemDiario) => {
      const campos = ["family_account_id", "membro_atipico_id", "data", "conquista", "desafio", "observacao_livre", "possivel_gatilho"] as const;
      if (campos.some(c => salvo[c] !== payload[c])) throw new Error("O conteúdo salvo não corresponde ao relato enviado. Não foi possível certificar sua origem.");
      provaOrigem = assinarOrigemDiario(salvo, capturadoEm) ?? undefined;
      if (!provaOrigem) avisoPerfil = "O diário está salvo. A revisão do Perfil não está disponível porque não foi possível certificar a origem deste registro.";
    };

    if (dup) {
      const { data: salvo, error } = await supabase
        .from("diarios")
        .update(payload)
        .eq("id", dup.id).eq("family_account_id", family.id).eq("membro_atipico_id", data.membroAtipicoId)
        .select(colunasRaw).maybeSingle();
      if (error) throw new Error(`Erro ao atualizar registro do dia: ${error.message}`);
      if (!salvo?.id) throw new Error("O registro mudou antes de salvar. Não foi possível confirmar o diário.");
      diarioId = salvo.id;
      conferirOrigem(salvo);
    } else {
      const { data: salvo, error } = await supabase.from("diarios").insert(payload).select(colunasRaw).maybeSingle();
      if (error) throw new Error(`Erro ao salvar registro do dia: ${error.message}`);
      if (!salvo?.id) throw new Error("Não consegui confirmar o diário salvo.");
      diarioId = salvo.id;
      conferirOrigem(salvo);
    }
  }

  after(() =>
    trackFeature({
      familyId: family.id,
      evento: "registro_dia",
      detalhe: { com_diario: temCamadaA, humor_mae: data.escalaEmocionalMae },
    }),
  );

  revalidatePath("/painel");
  revalidatePath("/registrar");
  revalidatePath("/registrar/diario");
  return { diarioId, ...(provaOrigem ? { provaOrigem } : {}), ...(avisoPerfil ? { avisoPerfil } : {}) };
}

// ============================================================
// Diário → Kolo Vivo (proposta com pergunta, sem duplicar)
// Depois de registrar o dia, a Kolo lê o que foi escrito e, se houver algo
// NOVO (que ainda não está no Kolo Vivo), oferece guardar — a mãe decide.
// ============================================================

const proporSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  diarioId: z.string().uuid(),
  provaOrigem: z.object({ versao: z.literal(1), capturadoEm: z.string(), assinatura: z.string() }).strict(),
}).strict();

export type PropostaPerfilDiario = {
  diarioId: string; membroAtipicoId: string; grupoId: string; nome: string;
  itens: Array<{ id: string; campo: string; texto: string }>;
};

export async function proporKoloVivoDoDiario(
  input: z.infer<typeof proporSchema>,
): Promise<{ ok: true; proposta: PropostaPerfilDiario } | { ok: false; error: string }> {
  try {
    const { membroAtipicoId, diarioId, provaOrigem } = proporSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);
    const { membro: m, diario, fonte } = await carregarFonteDiario(supabase, family.id, membroAtipicoId, diarioId, provaOrigem);

    const koloVivoResumo = await montarKoloVivoResumo(supabase, family.id, membroAtipicoId);
    const proposta = await extrairAtualizacoes({
      transcript: fonte.texto,
      entradaNormalizada: fonte.texto,
      modo: "estrito",
      fontes: [fonte],
      koloVivoResumo,
      membro: {
        nome: m.nome as string,
        idade: idadeAnos((m.data_nascimento as string | null) ?? null),
        perfil: (m.perfil as string) ?? "",
      },
      // ⚠️ SERVICE ROLE só pra medir — `api_calls` é auditoria e a RLS recusa
      // o INSERT da sessão da família. Ver `stream/route.ts`.
      supabase: createServiceRoleClient(),
      familyId: family.id,
      via: "web_diario",
      meta: { membro_atipico_id: membroAtipicoId },
    });
    // Só camada1 (a criança) faz sentido a partir do diário.
    const koloVivo = proposta.koloVivo.filter((it) => it.camada === "camada1" && it.fato?.fonte?.id === fonte.id)
      .map(it => {
        // O campo já se declara hipotético, mesmo se a citação extraída omitir o rótulo.
        if (it.fato && it.fato.citacao && diario.possivel_gatilho
          && String(diario.possivel_gatilho).includes(it.fato.citacao)) {
          return { ...it, fato: { ...it.fato, natureza: "hipotese" as const, certeza: "incerta" as const } };
        }
        return it;
      });
    const refs = await registrarPropostasWeb(supabase, {
      alvo: fonte.alvo, via: "web_diario", referenciaId: diarioId,
      conteudos: koloVivo.map(item => ({ destino: "perfil", item })),
      provaFonte: provaOrigem,
    });
    return { ok: true, proposta: { diarioId, membroAtipicoId, grupoId: refs.grupoId, nome: m.nome as string,
      itens: koloVivo.map((it, i) => ({ id: refs.ids[i], campo: it.campo, texto: it.texto })) } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const salvarKvSchema = z.object({
  membroAtipicoId: z.string().uuid(),
  diarioId: z.string().uuid(),
  grupoId: z.string().uuid(),
  ids: z.array(z.string().uuid()).min(1).max(40),
}).strict();

export async function salvarKoloVivoDoDiario(
  input: z.infer<typeof salvarKvSchema>,
): Promise<{ ok: true; count: number; jaRegistrados: number } | { ok: false; error: string }> {
  try {
    const { membroAtipicoId, diarioId, grupoId, ids } = salvarKvSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);
    const recibo = await confirmarPerfilDoDiario(supabase, { familyId: family.id, membroId: membroAtipicoId, diarioId, grupoId, ids });
    revalidatePath("/kolo-vivo");
    revalidatePath("/painel");
    return { ok: true, ...recibo };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
