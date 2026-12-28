"use server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import {
  MODELO_CONVERSA,
  providerConversacionalAtivo,
} from "@/lib/ia/provider";
import { loadActiveSkills } from "@/lib/ia/router";
import { assemblePrompt } from "@/lib/ia/prompt";
import type { ContextoSkillResposta } from "@/lib/ia/context";
import { recuperarBoasPraticas } from "@/lib/conhecimento/recuperar";
import {
  extrairOpcoesAyla,
  PROMPT_PILOTO_AYLA_POR_TEMA,
  resolverSkillDoTema,
  temaAylaPorKey,
} from "@/lib/ayla/ayla-por-tema";
import { pedidoQueroTudoV5 } from "@/lib/conducao/voz-formato-v5";
import { gerarRespostaTematicaV5 } from "@/lib/ayla/resposta-tematica-v5";
import { FATOS_COMERCIAIS } from "@/lib/billing/fatos-comerciais";
import { blocoDiagnosticoRegistrado } from "@/lib/onboarding/diagnostico";
import { cenarioEspecialistaPorId } from "./cenarios";

export type TurnoEspecialistaQA = { mae: string; ayla: string };

export type ResultadoEspecialistaQA =
  | {
      ok: true;
      texto: string;
      opcoes: string[];
      cenario: string;
      tema: string;
      skill: string;
      provider: string;
      modelo: string;
      tentativas: number;
      reformulada: boolean;
      tokensEntrada: number;
      tokensSaida: number;
      msModelo: number;
      boasPraticas: Array<{ id: string; titulo: string }>;
    }
  | { ok: false; error: string };

/**
 * Executa o MESMO motor temático usado por /api/conversar/stream, mas sobre
 * um contexto fixo e fictício. Somente leituras do catálogo/acervo e chamada
 * ao modelo: não cria conversa, não grava Perfil, não aprende e não envia.
 */
export async function simularEspecialistaQA(params: {
  cenarioId: string;
  temaKey: string;
  mensagem: string;
  turnosAnteriores?: readonly TurnoEspecialistaQA[];
}): Promise<ResultadoEspecialistaQA> {
  try {
    await requireAdmin();
    const mensagem = params.mensagem.trim();
    if (!mensagem) return { ok: false, error: "Escreva a fala da pessoa responsável." };
    if (mensagem.length > 4_000) return { ok: false, error: "Use no máximo 4.000 caracteres." };
    const cenario = cenarioEspecialistaPorId(params.cenarioId);
    if (!cenario) return { ok: false, error: "Cenário sintético inválido." };
    const tema = temaAylaPorKey(params.temaKey);
    if (!tema) return { ok: false, error: "Tema inválido." };

    const supabase = createServiceRoleClient();
    const skillsAtivas = await loadActiveSkills(supabase);
    const skillName = resolverSkillDoTema(tema, skillsAtivas.map((skill) => skill.name));
    const skill = skillName
      ? skillsAtivas.find((item) => item.name === skillName) ?? null
      : null;
    if (!skill) return { ok: false, error: `A skill de ${tema.nome} não está ativa.` };

    const boasPraticas = await recuperarBoasPraticas({
      supabase,
      skills: [skill.name],
      tags: skill.knowledge_tags,
      idade: cenario.membro.idade,
      relato: mensagem,
    });

    const ctx: ContextoSkillResposta = {
      membroFoco: {
        id: `qa-sintetico-${cenario.id}`,
        nome: cenario.membro.nome,
        idade: cenario.membro.idade,
        idadePerfil: cenario.membro.idade,
        perfil: cenario.membro.perfil,
        genero: cenario.membro.genero,
        diagnosticoRegistrado: blocoDiagnosticoRegistrado(
          cenario.membro.diagnosticosFormais,
          cenario.membro.perfilCodigo,
          cenario.membro.nome,
        ),
        secoes: {
          especialistas_essencial: cenario.membro.essencial,
        },
      },
      cuidador: cenario.cuidador,
      membros: [
        {
          nome: cenario.membro.nome,
          idade: cenario.membro.idade,
          genero: cenario.membro.genero,
          perfil: cenario.membro.perfil,
        },
      ],
      familia: {},
      diariosRecentes: [],
      ultimoCheckin: null,
      boasPraticas,
      base2: [],
      perfilConsultavel: null,
      historico: (params.turnosAnteriores ?? []).flatMap((turno) => [
        { papel: "user" as const, conteudo: turno.mae },
        { papel: "assistant" as const, conteudo: turno.ayla },
      ]),
    };

    const prompt = assemblePrompt({
      skills: [skill],
      ctx,
      userInput: mensagem,
      modo: { kind: "conversa" },
      intencao: "desafio",
      tema: tema.key,
      fatosComerciais: FATOS_COMERCIAIS,
    });
    const provider = providerConversacionalAtivo();
    const modelo = MODELO_CONVERSA[provider];
    const resultado = await gerarRespostaTematicaV5({
      entrada: {
        provider,
        model: modelo,
        system: [
          ...prompt.system.map((bloco) => bloco.text),
          PROMPT_PILOTO_AYLA_POR_TEMA,
        ].join("\n\n"),
        messages: prompt.messages,
        maxTokens: pedidoQueroTudoV5(mensagem) ? 6_000 : 2_048,
        cacheSystem: true,
      },
      diagnosticoRegistrado: ctx.membroFoco!.diagnosticoRegistrado,
      nomeCuidador: ctx.cuidador!.nome,
      nomeMembro: ctx.membroFoco!.nome,
      canalPiso: "web",
    });

    return {
      ok: true,
      texto: resultado.texto,
      opcoes: extrairOpcoesAyla(resultado.texto),
      cenario: `${cenario.cuidador.nome} e ${cenario.membro.nome}`,
      tema: tema.nome,
      skill: skill.name,
      provider,
      modelo,
      tentativas: resultado.geracoes.length,
      reformulada: resultado.reformuladaPorQualidade,
      tokensEntrada: resultado.geracoes.reduce((soma, item) => soma + item.tokensIn, 0),
      tokensSaida: resultado.geracoes.reduce((soma, item) => soma + item.tokensOut, 0),
      msModelo: resultado.geracoes.reduce((soma, item) => soma + item.ms, 0),
      boasPraticas: boasPraticas.map((bp) => ({ id: bp.id, titulo: bp.titulo })),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Falha desconhecida no teste.",
    };
  }
}
