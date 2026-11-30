"use server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { laboratorioAylaPermitido } from "@/lib/ayla/laboratorio-preview";
import { SKILLS_CANONICAS } from "@/lib/ayla/skills-canonicas";
import type { ProvaDePrompt } from "@/lib/ayla/prova-prompt";
import { calcularCustoTokens, PRICE_TABLE } from "@/lib/billing/prices";
import {
  responderExperimental,
  type TurnoSimulado,
  type MotivoFalha,
} from "@/lib/ayla/experimental";

/**
 * O SIMULADOR — testa, e SÓ testa.
 *
 * ⚠️ ESTE ARQUIVO NÃO ESCREVE NADA. Nem em `ayla_documentos`, nem na conversa
 * da família. Ele existe para a aprovação humana de um Core antes da ativação,
 * e a separação é o que impede o acidente óbvio: editar num lugar achando que
 * está testando, ou ativar achando que está salvando.
 *
 *   /admin/documentos ....... conteúdo (salvar, versionar, ativar)
 *   /admin/inteligencia ..... teste (ler versão, conversar, medir)
 *
 * Até 15/08/2026 esta tela também salvava e publicava. Duas telas gravando na
 * mesma tabela com convenções diferentes (`rascunho` aqui, `arquivado` lá)
 * produziram um `core v3` corrompido que ninguém sabia de onde tinha vindo.
 * Um teste prende a ausência de escrita aqui.
 *
 * ⚠️ LÊ DE VERDADE, NÃO ESCREVE NADA. O caminho experimental só grava o custo
 * de token, marcado como `ayla_simulador`. Nada é enviado por WhatsApp, nada
 * entra no histórico da conversa e nenhum aprendizado é extraído — isso mora
 * no orquestrador, que o simulador não chama.
 */

export type VersaoParaTeste = {
  id: string;
  versao: number;
  status: string;
  chars: number;
  publicado_em: string | null;
  created_at: string;
};

/** Todas as versões do Core, para escolher qual testar. SOMENTE LEITURA. */
export async function versoesDoCore(): Promise<VersaoParaTeste[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("ayla_documentos")
    .select("id, versao, status, conteudo, publicado_em, created_at")
    .eq("chave", "core")
    .order("versao", { ascending: false });
  if (error) return [];
  return (data ?? []).map((d) => ({
    id: d.id as string,
    versao: d.versao as number,
    status: d.status as string,
    chars: String(d.conteudo ?? "").length,
    publicado_em: d.publicado_em as string | null,
    created_at: d.created_at as string,
  }));
}

export type ResultadoSimulacao =
  | {
      ok: true;
      texto: string;
      coreTestado: string;
      coreOrigem: string;
      coreVersao: number | null;
      foco: string;
      consultas: number;
      llms: number;
      tokensEntrada: number;
      tokensSaida: number;
      msContexto: number;
      msModelo: number;
      msTotal: number;
      codigoVersao?: string;
      modelo?: string;
      provider?: string;
      controleSkills?: string[];
      controleMembroId?: string | null;
      membroResolvidoId?: string | null;
      provasPrompt?: ProvaDePrompt[];
      custoEstimadoUSD?: number | null;
    }
  | { ok: false; error: string };

/**
 * Roda um turno com a versão de Core escolhida.
 *
 * `versaoId` nulo = testa o que está NO AR. Qualquer outro id testa aquela
 * versão específica, ativa ou não — é o que permite aprovar um candidato antes
 * de ele existir para alguma família.
 */
export async function simular(
  familyId: string,
  mensagem: string,
  versaoId: string | null,
  turnosAnteriores: readonly TurnoSimulado[] = [],
  controle?: { skills: string[]; membroId?: string },
): Promise<ResultadoSimulacao> {
  try {
    const { user } = await requireAdmin();
    if (!mensagem.trim()) return { ok: false, error: "Escreva uma mensagem." };
    if (!familyId) return { ok: false, error: "Escolha uma família." };

    // ⚠️ Service-role: o simulador precisa enxergar a família como a Ayla
    // enxerga. A porta continua fechada — `requireAdmin` acima é o gate.
    const supabase = createServiceRoleClient();
    const laboratorio = laboratorioAylaPermitido();
    const skillsControle = [...new Set(controle?.skills ?? [])];
    if (controle && (!laboratorio || skillsControle.length > 3 ||
      skillsControle.some(s => !(SKILLS_CANONICAS as readonly string[]).includes(s)))) {
      return { ok: false, error: "Controle de skills disponível somente no laboratório QA do Preview, com até três skills canônicas." };
    }
    if (laboratorio) {
      const { data: dona, error } = await supabase.from("family_accounts")
        .select("id").eq("user_id", user.id).eq("id", familyId).maybeSingle();
      if (error || !dona) return { ok: false, error: "O laboratório aceita somente a família fictícia vinculada à sessão de teste." };
      if (controle?.membroId) {
        const { data: membro, error: erroMembro } = await supabase.from("membros_atipicos")
          .select("id").eq("id", controle.membroId).eq("family_account_id", familyId).eq("ativo", true).maybeSingle();
        if (erroMembro || !membro) return { ok: false, error: "O sujeito do caso não pertence à família fictícia desta sessão." };
      }
    }
    const provasPrompt: ProvaDePrompt[] = [];

    let escolhida: { conteudo: string; versao: number } | null = null;
    let rotulo = "versão no ar";
    if (versaoId) {
      const { data } = await supabase
        .from("ayla_documentos")
        .select("conteudo, versao, status")
        .eq("id", versaoId)
        .maybeSingle();
      if (!data?.conteudo) return { ok: false, error: "Versão não encontrada ou vazia." };
      escolhida = { conteudo: data.conteudo as string, versao: data.versao as number };
      rotulo = `v${data.versao} (${data.status})`;
    }

    // ⚠️ O SIMULADOR PRECISA SABER ONDE PAROU. `null` colapsava três causas
    // distintas numa frase só, e a informação que as separa existe no instante
    // da falha. Este callback a captura; a conversa real não o passa.
    let motivo: MotivoFalha | null = null;
    let detalhe = "";

    const t0 = Date.now();
    const r = await responderExperimental(supabase, {
      onFalha: (m, d) => {
        motivo = m;
        detalhe = d;
      },
      familyId,
      mensagem,
      // O mesmo parâmetro que o simulador sempre usou: injeta o texto escolhido
      // sem tocar em nada. A conversa real nunca o passa.
      rascunhoCore: escolhida,
      origem: "simulador",
      // A conversa da sessão de QA. Vive no estado do navegador e viaja nesta
      // requisição — nenhuma linha dela é gravada.
      turnosSimulados: turnosAnteriores,
      ...(laboratorio ? { onPrompt: (prova: ProvaDePrompt) => provasPrompt.push(prova) } : {}),
      ...(controle ? { turnoClassificado: { intencao: "outro", tema: null, aceite: null,
        skills: skillsControle, skillsAvaliadas: true } } : {}),
      ...(laboratorio && controle?.membroId ? { membroPreferidoId: controle.membroId } : {}),
    });
    const msPontaAPonta = Date.now() - t0;

    if (!r) {
      const cod: string = motivo ?? "SEM_MOTIVO_REGISTRADO";
      return {
        ok: false,
        error:
          `${cod}${detalhe ? ` — ${detalhe}` : ""}` +
          `\n\nCore testado: ${rotulo} · ${escolhida ? `${escolhida.conteudo.length} car.` : "o que está no ar"}` +
          `\n${msPontaAPonta} ms até parar. Na conversa real isto cairia para o fluxo atual.`,
      };
    }

    return {
      ok: true,
      texto: r.texto,
      coreTestado: rotulo,
      coreOrigem: r.metrica.coreOrigem,
      coreVersao: r.metrica.coreVersao,
      foco: r.metrica.foco,
      consultas: r.metrica.consultasBanco,
      llms: r.metrica.chamadasLLM,
      tokensEntrada: r.metrica.tokensEntrada,
      tokensSaida: r.metrica.tokensSaida,
      msContexto: r.metrica.msContexto,
      msModelo: r.metrica.msModelo,
      msTotal: msPontaAPonta,
      ...(laboratorio ? { codigoVersao: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
        modelo: r.metrica.modelo, provider: r.metrica.provider, controleSkills: skillsControle, provasPrompt,
        controleMembroId: controle?.membroId ?? null, membroResolvidoId: r.membroId,
        custoEstimadoUSD: provasPrompt.length && provasPrompt.every(p => p.resultado && !p.falha && PRICE_TABLE[p.resultado.modelo]?.kind === "token")
          ? provasPrompt.reduce((s, p) => s + calcularCustoTokens(p.resultado!.modelo, p.resultado!.tokensEntrada, p.resultado!.tokensSaida), 0) : null } : {}),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro desconhecido" };
  }
}
