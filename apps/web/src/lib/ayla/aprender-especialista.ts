import type { SupabaseClient } from "@supabase/supabase-js";
import { idadeAnos } from "@/lib/idade";
import { logEvent } from "@/lib/log";
import {
  aplicarItensNoMembro,
  montarKoloVivoResumo,
} from "@/lib/kolo-vivo/incorporar";
import { extrairDoTurno } from "./extrator-sombra";

type Params = {
  supabase: SupabaseClient;
  familyId: string;
  conversaId: string;
  mensagemId: string;
  membroId: string | null;
  entrada: string;
  tema?: string | null;
  situacoesConfirmadas?: string[];
};

const CAMPO_PERFIL_POR_TEMA: Record<string, string> = {
  sensorial: "sensorial",
  comunicacao: "comunicacao",
  socializacao: "socializacao",
  imitacao: "imitacao",
  motor: "motor",
  autonomia: "autonomia",
  aprendizado: "aprendizado",
  foco: "foco",
  rotina: "rotina",
  sono: "sono",
  alimentacao: "nutricional",
  emocional: "emocional",
};

/**
 * Aprende com uma fala do Especialista sem depender de a pessoa encerrar a
 * conversa. Roda fora do caminho crítico e usa o extrator compartilhado em
 * modo estrito: o turno atual é a única fonte extraível e cada fato precisa de
 * citação conferível na fala da família.
 */
export async function aprenderComTurnoEspecialista(params: Params): Promise<void> {
  const {
    supabase,
    familyId,
    conversaId,
    mensagemId,
    membroId,
    entrada,
    tema = null,
    situacoesConfirmadas = [],
  } = params;
  if (!membroId || !entrada.trim()) return;

  // Marcar um chip e confirmar é uma afirmação estruturada da família. Não
  // gastamos modelo nem corremos o risco de o extrator ignorá-la. A prioridade
  // orienta a conversa, mas não vira traço permanente no Perfil.
  const campoDasSituacoes = tema ? CAMPO_PERFIL_POR_TEMA[tema] : null;
  const situacoesUnicas = [...new Set(situacoesConfirmadas.map((s) => s.trim()).filter(Boolean))];
  if (campoDasSituacoes && situacoesUnicas.length > 0) {
    try {
      const aplicados = await aplicarItensNoMembro(
        supabase,
        familyId,
        membroId,
        situacoesUnicas.map((texto) => ({
          camada: "camada1" as const,
          campo: campoDasSituacoes,
          subcampo: null,
          texto,
          operacao: "adicionar" as const,
        })),
      );
      await logEvent({
        kind: "especialista_perfil_aprendeu",
        family_account_id: familyId,
        persistir: true,
        message: `Especialista incorporou ${aplicados} situação(ões) confirmada(s)`,
        payload: {
          conversa_id: conversaId,
          mensagem_id: mensagemId,
          membro_atipico_id: membroId,
          campos: [campoDasSituacoes],
          n_aplicados: aplicados,
          origem: "selecao_estruturada",
        },
      });
    } catch (e) {
      await registrarFalha(e, { familyId, conversaId, mensagemId, membroId });
    }
    return;
  }

  const [{ data: membro }, { data: mensagens }, koloVivoResumo] = await Promise.all([
    supabase
      .from("membros_atipicos")
      .select("nome, data_nascimento, perfil")
      .eq("id", membroId)
      .eq("family_account_id", familyId)
      .maybeSingle(),
    supabase
      .from("mensagens_skill")
      .select("id, papel, conteudo, created_at")
      .eq("conversa_id", conversaId)
      .eq("family_account_id", familyId)
      .neq("id", mensagemId)
      .order("created_at", { ascending: false })
      .limit(8),
    montarKoloVivoResumo(supabase, familyId, membroId),
  ]);
  if (!membro) return;

  const historico = [...(mensagens ?? [])]
    .reverse()
    .filter((mensagem) => typeof mensagem.conteudo === "string" && mensagem.conteudo.trim())
    .map((mensagem) => ({
      de: (mensagem.papel === "assistant" ? "ayla" : "mae") as "ayla" | "mae",
      texto: mensagem.conteudo as string,
    }));

  try {
    const proposta = await extrairDoTurno(
      {
        supabase,
        familyId,
        turnoId: `web_${mensagemId}`,
        membroId,
        membro: {
          nome: membro.nome as string,
          idade: idadeAnos((membro.data_nascimento as string | null) ?? null),
          perfil: (membro.perfil as string | null) ?? "",
        },
        historico,
        entrada,
        via: "web_conversa",
        koloVivoResumo,
      },
      { escrita: true },
    );

    // Esta primeira entrega automática é deliberadamente mais estreita que
    // a leitura do extrator: somente afirmação da família entra. Leitura da
    // Ayla, ainda que ancorada, continua fora do Perfil dos Especialistas.
    const confirmados = proposta.fatos
      .filter((fato) => fato.camada === "camada1" && !fato.inferido)
      .map((fato) => ({
        camada: fato.camada,
        campo: fato.campo,
        subcampo: fato.subcampo,
        texto: fato.valor,
        operacao: fato.operacao,
      }));
    if (confirmados.length === 0) return;

    const aplicados = await aplicarItensNoMembro(
      supabase,
      familyId,
      membroId,
      confirmados,
    );
    await logEvent({
      kind: "especialista_perfil_aprendeu",
      family_account_id: familyId,
      persistir: true,
      message: `Especialista incorporou ${aplicados} fato(s) confirmado(s)`,
      payload: {
        conversa_id: conversaId,
        mensagem_id: mensagemId,
        membro_atipico_id: membroId,
        campos: confirmados.map((fato) => fato.campo),
        n_aplicados: aplicados,
      },
    });
  } catch (e) {
    await registrarFalha(e, { familyId, conversaId, mensagemId, membroId });
  }
}

async function registrarFalha(
  erro: unknown,
  ids: { familyId: string; conversaId: string; mensagemId: string; membroId: string },
) {
  await logEvent({
    kind: "especialista_perfil_falhou",
    severity: "error",
    family_account_id: ids.familyId,
    persistir: true,
    message: erro instanceof Error ? erro.message : "erro desconhecido",
    payload: {
      conversa_id: ids.conversaId,
      mensagem_id: ids.mensagemId,
      membro_atipico_id: ids.membroId,
    },
  }).catch(() => {});
}
