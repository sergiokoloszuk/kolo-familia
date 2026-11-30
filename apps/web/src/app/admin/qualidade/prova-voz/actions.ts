"use server";

import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { gerarConversacional } from "@/lib/ia/provider";
import {
  FEATURE_PROVA_VOZ,
  ORIGEM_CUSTO_PROVA_VOZ,
  chaveDeModeloUtilizavel,
  executarConjunto,
  motivoBloqueioProva,
  motivoDoTeto,
  redigirSegredo,
  type ItemProva,
} from "@/lib/qualidade/prova-voz";

export const maxDuration = 300;

export type ResultadoProva =
  | { ok: true; itens: ItemProva[]; interrompido: string | null; gravados: number; custoUsd: number }
  | { ok: false; error: string; itens: ItemProva[] };

function ambienteAtual() {
  return {
    vercelEnv: process.env.VERCEL_ENV,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  };
}

async function marcarDinamica() {
  try {
    await connection();
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "";
    const semRequest = mensagem.includes("outside a request scope") || mensagem.includes("No \"connection\" export");
    if (!semRequest) throw erro;
  }
}

function erroSemSegredo(erro: unknown): string {
  const bruto = erro instanceof Error ? erro.message : "A chamada do modelo falhou.";
  return redigirSegredo(bruto, process.env.OPENAI_API_KEY).slice(0, 300);
}

async function gastoDoDia(db: ReturnType<typeof createServiceRoleClient>) {
  const inicio = new Date();
  inicio.setUTCHours(0, 0, 0, 0);
  const { data, error } = await db
    .from("api_calls")
    .select("custo_usd")
    .eq("feature", FEATURE_PROVA_VOZ)
    .gte("created_at", inicio.toISOString());
  if (error) throw new Error("Não foi possível ler o gasto do dia. Nenhuma chamada nova foi feita.");
  const linhas = data ?? [];
  const usd = linhas.reduce((soma, linha) => soma + Number(linha.custo_usd ?? 0), 0);
  return { chamadas: linhas.length, usd };
}

async function gravar(db: ReturnType<typeof createServiceRoleClient>, item: ItemProva) {
  const { error } = await db.from("api_calls").insert({
    family_account_id: null,
    provider: "openai",
    model: item.model,
    feature: FEATURE_PROVA_VOZ,
    input_tokens: item.tokensIn,
    output_tokens: item.tokensOut,
    custo_usd: item.custoUsd,
    meta: {
      origem: ORIGEM_CUSTO_PROVA_VOZ,
      canal: "demo",
      ambiente: "qa",
      caso: item.caso,
      perfil: item.perfil,
      modo: item.modo,
      mae: item.mae,
      ayla: item.ayla,
      provas: item.provas,
      sem_mensagem: true,
      sem_familia: true,
    },
  });
  if (error) throw new Error("O resultado não foi gravado no banco QA. A prova parou.");
}

export async function permissaoProvaVoz(): Promise<{ permitido: true; email: string } | { permitido: false; motivo: string }> {
  try {
    await marcarDinamica();
    const ambiente = motivoBloqueioProva(ambienteAtual());
    if (ambiente) return { permitido: false, motivo: ambiente };
    const contexto = await requireAdmin();
    const conta = motivoBloqueioProva({ ...ambienteAtual(), role: contexto.role, email: contexto.user.email });
    if (conta) return { permitido: false, motivo: conta };
    return { permitido: true, email: contexto.user.email ?? "" };
  } catch (erro) {
    return { permitido: false, motivo: erroSemSegredo(erro) };
  }
}

export async function rodarProvaVoz(): Promise<ResultadoProva> {
  await marcarDinamica();
  const ambiente = motivoBloqueioProva(ambienteAtual());
  if (ambiente) return { ok: false, error: ambiente, itens: [] };
  let contexto: Awaited<ReturnType<typeof requireAdmin>>;
  try {
    contexto = await requireAdmin();
  } catch (erro) {
    return { ok: false, error: erroSemSegredo(erro), itens: [] };
  }
  const conta = motivoBloqueioProva({ ...ambienteAtual(), role: contexto.role, email: contexto.user.email });
  if (conta) return { ok: false, error: conta, itens: [] };
  if (!chaveDeModeloUtilizavel(process.env.OPENAI_API_KEY)) {
    return { ok: false, error: "A voz não está provada: não há chave utilizável de modelo neste Preview. Nenhuma chamada foi feita.", itens: [] };
  }

  const db = createServiceRoleClient();
  let gasto;
  try {
    gasto = await gastoDoDia(db);
  } catch (erro) {
    return { ok: false, error: erroSemSegredo(erro), itens: [] };
  }
  const bloqueioInicial = motivoDoTeto(gasto.chamadas, gasto.usd, 0);
  if (bloqueioInicial) return { ok: false, error: bloqueioInicial, itens: [] };

  const modelo = process.env.OPENAI_MODEL_PRINCIPAL || "gpt-5.6-luna";
  try {
    let gravados = 0;
    const resultado = await executarConjunto({
      segredo: process.env.OPENAI_API_KEY,
      podeSeguir: async (feitas) => {
        const atual = await gastoDoDia(db);
        return motivoDoTeto(atual.chamadas, atual.usd, feitas);
      },
      onItem: async (item) => {
        await gravar(db, item);
        gravados += 1;
      },
      chamar: async (system, mensagens) => {
        const saida = await gerarConversacional({
          provider: "openai",
          model: modelo,
          system,
          messages: mensagens,
          maxTokens: 800,
          esforcoRaciocinio: "low",
        });
        return { texto: saida.texto, tokensIn: saida.tokensIn, tokensOut: saida.tokensOut, model: saida.model };
      },
    });
    const custoUsd = resultado.itens.reduce((soma, item) => soma + item.custoUsd, 0);
    if (resultado.interrompido && gravados < resultado.itens.length) {
      return { ok: false, error: resultado.interrompido, itens: resultado.itens };
    }
    return { ok: true, itens: resultado.itens, interrompido: resultado.interrompido, gravados, custoUsd };
  } catch (erro) {
    return { ok: false, error: erroSemSegredo(erro), itens: [] };
  }
}
