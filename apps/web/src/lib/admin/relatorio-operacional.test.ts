import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  coletarSnapshotRelatorioOperacional,
  enviarRelatorioOperacional,
  formatarRelatorioOperacional,
  type SnapshotRelatorioOperacional,
} from "./relatorio-operacional";

const AGORA = new Date("2026-12-03T13:00:00.000Z");

function entradas(overrides: Partial<Extract<SnapshotRelatorioOperacional["entradas"], { ok: true }>["valor"]> = {}) {
  return {
    loginsCriados: 2,
    demonstracoesIniciadas: 3,
    vindosNovaLanding: 1,
    outrasOrigens: 0,
    origemNaoIdentificada: 1,
    aguardandoPagamento: 1,
    checkoutIniciado: 0,
    pagaramAguardandoOnboarding: 1,
    onboardingEmAndamento: 0,
    onboardingConcluido: 0,
    onboardingSemPagamento: 0,
    onboardingConcluidoSemPagamento: 0,
    paradasOnboardingSemPagamento: {},
    boasVindasSemPagamento: 0,
    respostasAylaSemPagamento: 0,
    ...overrides,
  };
}

function snapshot(): SnapshotRelatorioOperacional {
  return {
    janelaInicio: "2026-12-02T13:00:00.000Z",
    entradas: { ok: true, valor: entradas() },
    conversas: { ok: true, valor: { demo: 1, demoConcluidas: 1, web: 2, whatsapp: 3, falhasRegra: 4, avaliacoesNegativas: 5 } },
    avaliacoes: { ok: true, valor: { especialistaTotal: 6, especialistaPositivas: 4, especialistaAjuste: 2, demoAlta: 3, demoMedia: 1, demoBaixa: 1, reclamacoes: 2 } },
    pagamentos: { ok: true, valor: {
      novosPagantes: 1, ativas: 8, ativasOitoDias: 7, cancelamentos: 2,
      falhasPagamento: 1, reembolsosRegistrados: 0, chargebacksRegistrados: 0,
      pessoasComPagamento: 1, receitaCentavos: 5490, receitaCompleta: true,
    } },
    trial: { ok: true, valor: {
      politicaDefinitivaConfirmada: true,
      blackFridayEncerrada: true,
      politicaTrial: "encerrado_definitivo_v1",
      blackFridayEstado: "encerrada",
      novosTrials24h: 0,
      trialsVigentes: 0,
    } },
    operacao: { ok: true, valor: {
      erros: 3, alertas: 2,
      alertasPorTipo: [{ tipo: "otp_falhou", total: 2 }],
      registrosPorTipo: [{ tipo: "reconciliacao_pulso", total: 1 }],
    } },
  };
}

describe("relatório operacional R10", () => {
  it("está ligado ao dispatcher e agendado para 10h de Brasília", () => {
    const rota = readFileSync(resolve(process.cwd(), "src/app/api/ayla/cron/route.ts"), "utf8");
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as { crons: Array<{ path: string; schedule: string }> };
    expect(rota).toContain('tipo === "relatorio_operacional"');
    expect(vercel.crons).toContainEqual({ path: "/api/ayla/cron?tipo=relatorio_operacional", schedule: "0,10 13 * * *" });
  });

  it("traduz todas as seções para português claro, sem códigos", () => {
    const texto = formatarRelatorioOperacional({ snapshot: snapshot(), agora: AGORA, zapiConectada: true, teste: true });
    expect(texto).toContain("RELATÓRIO DE TESTE");
    expect(texto).toContain("WhatsApp conectado, Ayla disponível");
    expect(texto).toContain("2 pessoas criaram login. Isso ainda não significa pagamento");
    expect(texto).toContain("1 pela nova landing");
    expect(texto).toContain("Pagaram e ainda não começaram o onboarding: 1");
    expect(texto).toContain("Demonstração: 1 conversa; 1 demonstração concluída");
    expect(texto).toContain("Especialistas: 6 avaliações — 4 positivas e 2 pedindo ajuste");
    expect(texto).toContain("1 nova assinatura paga foi confirmada");
    expect(texto).toContain("Valor recebido registrado: R$ 54,90");
    expect(texto).toContain("As portas de Trial estão marcadas como definitivamente fechadas no banco");
    expect(texto).toContain("Nenhum novo registro de Trial apareceu nas últimas 24 horas");
    expect(texto).toContain("⚠️ Atenção:");
    expect(texto).toContain("2 alertas operacionais: 2 código de WhatsApp incorreto");
    expect(texto).toContain("Registros que não são falha: 1 pulso da reconciliação de assinaturas");
    expect(texto).toContain("Resumo do dia:");
    expect(texto).not.toMatch(/\b(?:S0[12]|C0[123]|V0[123]|P0[1-7]|O0[12])\b/);
    expect(texto).not.toMatch(/nome|telefone|e-mail|crian[çc]a/i);
  });

  it("marca uma seção como ERRO sem expor a falha do banco", () => {
    const s = snapshot();
    s.pagamentos = { ok: false };
    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: false });
    expect(texto).toContain("WhatsApp desconectado");
    expect(texto).toContain("Dado incompleto: não foi possível ler assinaturas e pagamentos");
    expect(texto).not.toContain("stack");
  });

  it("MORDE: denuncia no relatório quando uma porta de Trial pode estar aberta", () => {
    const s = snapshot();
    s.trial = { ok: true, valor: {
      politicaDefinitivaConfirmada: false,
      blackFridayEncerrada: false,
      politicaTrial: "",
      blackFridayEstado: "pausada",
      novosTrials24h: 2,
      trialsVigentes: 1,
    } };
    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: true });
    expect(texto).toContain("🚨 RISCO: o banco não confirmou todas as travas definitivas");
    expect(texto).toContain("política sem Trial: não confirmada (chave ausente)");
    expect(texto).toContain("Black Friday: ainda não encerrada (pausada)");
    expect(texto).toContain("falta aplicar a migração 0105");
    expect(texto).toContain("2 novos registros de Trial apareceram nas últimas 24 horas");
    expect(texto).toContain("1 registro de Trial com prazo futuro");
    expect(texto).toContain("as travas definitivas de Trial não foram confirmadas no banco");
  });

  it("escreve zeros de forma natural e não os transforma em códigos", () => {
    const s = snapshot();
    s.entradas = { ok: true, valor: entradas({
      loginsCriados: 0,
      demonstracoesIniciadas: 0,
      vindosNovaLanding: 0,
      origemNaoIdentificada: 0,
      aguardandoPagamento: 0,
      pagaramAguardandoOnboarding: 0,
    }) };
    s.conversas = { ok: true, valor: { demo: 0, demoConcluidas: 0, web: 0, whatsapp: 0, falhasRegra: 0, avaliacoesNegativas: 0 } };
    s.avaliacoes = { ok: true, valor: { especialistaTotal: 0, especialistaPositivas: 0, especialistaAjuste: 0, demoAlta: 0, demoMedia: 0, demoBaixa: 0, reclamacoes: 0 } };
    s.pagamentos = { ok: true, valor: {
      novosPagantes: 0, ativas: 0, ativasOitoDias: 0, cancelamentos: 0,
      falhasPagamento: 0, reembolsosRegistrados: 0, chargebacksRegistrados: 0,
      pessoasComPagamento: 0, receitaCentavos: 0, receitaCompleta: true,
    } };
    s.operacao = { ok: true, valor: { erros: 0, alertas: 0, alertasPorTipo: [], registrosPorTipo: [] } };
    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: true });
    expect(texto).toContain("Ninguém criou login");
    expect(texto).toContain("Ninguém iniciou a demonstração");
    expect(texto).toContain("Nenhuma nova assinatura paga foi confirmada");
    expect(texto).toContain("Resumo do dia: nenhum novo login, nenhuma conversa no total dos três canais, nenhuma nova assinatura paga");
    expect(texto).toContain("Nenhum alerta operacional nas últimas 24 horas");
    expect(texto).toContain("Nenhuma falha operacional exige atenção");
  });

  it("MORDE: agrupa alertas por tipo e não trata pulso nem número sem cadastro como falha", async () => {
    const banco = new BancoMemoria();
    banco.semear("eventos_app", [
      { kind: "otp_falhou", severity: "warn", created_at: AGORA.toISOString(), payload: { telefone: "TELEFONE-QA" } },
      { kind: "otp_falhou", severity: "warn", created_at: AGORA.toISOString() },
      { kind: "reconciliacao_pulso", severity: "warn", created_at: AGORA.toISOString() },
      { kind: "ayla_inbound_desconhecido", severity: "warn", created_at: AGORA.toISOString(), payload: { phone: "TELEFONE-QA" } },
      { kind: "stripe_webhook", severity: "error", created_at: AGORA.toISOString() },
    ]);
    const s = await coletarSnapshotRelatorioOperacional(banco.cliente() as unknown as SupabaseClient, AGORA);
    expect(s.operacao).toMatchObject({ ok: true, valor: {
      erros: 1,
      alertas: 2,
      alertasPorTipo: [{ tipo: "otp_falhou", total: 2 }],
      registrosPorTipo: [
        { tipo: "ayla_inbound_desconhecido", total: 1 },
        { tipo: "reconciliacao_pulso", total: 1 },
      ],
    } });
    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: true });
    expect(texto).toContain("2 alertas operacionais: 2 código de WhatsApp incorreto");
    expect(texto).toContain("1 mensagem de número sem cadastro");
    expect(texto).toContain("1 pulso da reconciliação de assinaturas");
    expect(JSON.stringify(s)).not.toMatch(/TELEFONE-QA/);
    expect(texto).not.toMatch(/TELEFONE-QA/);
  });

  it("lê as travas do banco e denuncia Black Friday pausada", async () => {
    const banco = new BancoMemoria();
    banco.semear("configuracao_geral", [
      { chave: "black_friday_2026_estado", valor: "pausada" },
    ]);
    const s = await coletarSnapshotRelatorioOperacional(banco.cliente() as unknown as SupabaseClient, AGORA);
    expect(s.trial).toMatchObject({ ok: true, valor: {
      politicaDefinitivaConfirmada: false,
      blackFridayEncerrada: false,
      blackFridayEstado: "pausada",
    } });
  });

  it("MORDE: duas execuções do mesmo dia enviam uma única mensagem", async () => {
    const banco = new BancoMemoria();
    const enviadas: string[] = [];
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      enviar: async ({ texto }: { phoneE164: string; texto: string }) => { enviadas.push(texto); return { messageId: "provider-1" }; },
      telefone: "+5511999999999",
      zapiConectada: true,
      agora: AGORA,
    };
    expect((await enviarRelatorioOperacional(params)).ok).toBe(true);
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: true, pulado: true });
    expect(enviadas).toHaveLength(1);
    expect(banco.linhas("eventos_app")).toHaveLength(1);
    expect(banco.linhas("eventos_app")[0]).toMatchObject({ kind: "relatorio_operacional_enviado" });
  });

  it("falha ambígua do provedor não libera repetição automática", async () => {
    const banco = new BancoMemoria();
    let tentativas = 0;
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      enviar: async () => { tentativas++; throw new Error("timeout com conteúdo sensível que não pode sair"); },
      telefone: "+5511999999999",
      zapiConectada: true,
      agora: AGORA,
    };
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: false, aceitoPeloProvedor: false });
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: true, pulado: true });
    expect(tentativas).toBe(1);
    expect(JSON.stringify(banco.linhas("eventos_app"))).not.toContain("conteúdo sensível");
  });

  it("repete uma rejeição HTTP definitiva e conclui sem duplicar depois do sucesso", async () => {
    const banco = new BancoMemoria();
    let tentativas = 0;
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      enviar: async () => {
        tentativas++;
        if (tentativas === 1) throw new Error("Z-API 503: indisponível");
        return { messageId: "provider-2" };
      },
      telefone: "+5511999999999",
      zapiConectada: true,
      agora: AGORA,
    };
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: false, aceitoPeloProvedor: false });
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: true, aceitoPeloProvedor: true });
    expect(await enviarRelatorioOperacional(params)).toMatchObject({ ok: true, pulado: true });
    expect(tentativas).toBe(2);
  });

  it("não registra aceite nem chama send-text quando a Z-API está desconectada", async () => {
    const banco = new BancoMemoria();
    let envios = 0;
    const resultado = await enviarRelatorioOperacional({
      admin: banco.cliente() as unknown as SupabaseClient,
      enviar: async () => {
        envios++;
        return { messageId: "não-deveria-existir" };
      },
      telefone: "+5511999999999",
      zapiConectada: false,
      agora: AGORA,
    });
    expect(resultado).toMatchObject({ ok: false, aceitoPeloProvedor: false });
    expect(envios).toBe(0);
    expect(banco.linhas("eventos_app")[0]).toMatchObject({ kind: "relatorio_operacional_falhou" });
  });

  it("a coleta ignora conteúdo identificável e devolve somente números", async () => {
    const banco = new BancoMemoria();
    banco.semear("family_accounts", [{
      id: "fam-externa", user_id: "u", utm_source: null, utm_campaign: null,
      created_at: AGORA.toISOString(),
    }]);
    banco.semear("demonstracoes_ayla", []);
    banco.semear("mensagens_skill", [{
      conversa_id: "conv-1", family_account_id: "fam-externa", papel: "user",
      conteudo: "NOME-QA TELEFONE-QA CRIANCA-QA", metadata: { especialista_feedback: { etapa: "compreensao", escolha: "Em parte", requer_resposta: true } },
      skills_acionadas: [], created_at: AGORA.toISOString(),
    }]);
    const s = await coletarSnapshotRelatorioOperacional(banco.cliente() as unknown as SupabaseClient, AGORA);
    expect(s.conversas).toMatchObject({ ok: true, valor: { web: 1 } });
    expect(s.entradas).toMatchObject({ ok: true, valor: { loginsCriados: 1, demonstracoesIniciadas: 0 } });
    expect(s.avaliacoes).toMatchObject({ ok: true, valor: { especialistaTotal: 1, especialistaAjuste: 1 } });
    expect(JSON.stringify(s)).not.toMatch(/NOME-QA|TELEFONE-QA|CRIANCA-QA/);
  });

  it("soma somente valores de pagamentos confirmados e informa cobertura completa", async () => {
    const banco = new BancoMemoria();
    banco.semear("family_accounts", [{ id: "fam-pagante", user_id: "u", created_at: AGORA.toISOString() }]);
    banco.semear("user_events", [{
      family_account_id: "fam-pagante", evento: "pagamento_confirmado",
      detalhe: { valor_centavos: 5490 }, created_at: AGORA.toISOString(),
    }]);
    banco.semear("subscription_accesses", [{
      family_account_id: "fam-pagante", status: "active", cortesia: false,
      stripe_subscription_id: "sub_qa",
    }]);
    banco.semear("assinaturas", [{
      family_account_id: "fam-pagante", evento: "invoice.payment_succeeded",
      created_at: AGORA.toISOString(),
    }]);
    const s = await coletarSnapshotRelatorioOperacional(banco.cliente() as unknown as SupabaseClient, AGORA);
    expect(s.pagamentos).toMatchObject({ ok: true, valor: {
      novosPagantes: 1,
      pessoasComPagamento: 1,
      receitaCentavos: 5490,
      receitaCompleta: true,
    } });
  });

  it("MORDE: mostra onde pararam e denuncia onboarding/Ayla antes do pagamento", async () => {
    const banco = new BancoMemoria();
    banco.semear("family_accounts", [
      { id: "f1", user_id: "u1", created_at: AGORA.toISOString(), onboarding_step: 7, onboarding_completed: true, utm_source: null, utm_campaign: null },
      { id: "f2", user_id: "u2", created_at: AGORA.toISOString(), onboarding_step: 7, onboarding_completed: true, utm_source: null, utm_campaign: null },
      { id: "f3", user_id: "u3", created_at: AGORA.toISOString(), onboarding_step: 2, onboarding_completed: false, utm_source: null, utm_campaign: null },
    ]);
    banco.semear("ayla_messages", [
      { family_account_id: "f1", direcao: "outbound", tipo: "boas_vindas", created_at: AGORA.toISOString() },
      { family_account_id: "f1", direcao: "outbound", tipo: "pos_trial", created_at: AGORA.toISOString() },
      { family_account_id: "f2", direcao: "outbound", tipo: "boas_vindas", created_at: AGORA.toISOString() },
    ]);

    const s = await coletarSnapshotRelatorioOperacional(
      banco.cliente() as unknown as SupabaseClient,
      AGORA,
    );
    expect(s.entradas).toMatchObject({ ok: true, valor: {
      loginsCriados: 3,
      origemNaoIdentificada: 3,
      onboardingSemPagamento: 3,
      onboardingConcluidoSemPagamento: 2,
      paradasOnboardingSemPagamento: { concluido: 2, passo_2: 1 },
      boasVindasSemPagamento: 2,
      respostasAylaSemPagamento: 1,
    } });

    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: true });
    expect(texto).toContain("Falha do fluxo: 3 pessoas entraram no onboarding sem pagamento");
    expect(texto).toContain("2 em onboarding concluído; 1 em passo 2");
    expect(texto).toContain("2 receberam boas-vindas e 1 receberam resposta da Ayla");
  });
});
