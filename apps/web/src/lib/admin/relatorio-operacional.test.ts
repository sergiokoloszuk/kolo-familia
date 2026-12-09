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

function snapshot(): SnapshotRelatorioOperacional {
  return {
    janelaInicio: "2026-12-02T13:00:00.000Z",
    conversas: { ok: true, valor: { demo: 1, web: 2, whatsapp: 3, falhasRegra: 4, avaliacoesNegativas: 5 } },
    avaliacoes: { ok: true, valor: { especialistaTotal: 6, especialistaPositivas: 4, especialistaAjuste: 2, demoAlta: 3, demoMedia: 1, demoBaixa: 1, reclamacoes: 2 } },
    pagamentos: { ok: true, valor: { novosPagantes: 1, ativas: 8, ativasOitoDias: 7, cancelamentos: 2, falhasPagamento: 1, reembolsosRegistrados: 0, chargebacksRegistrados: 0 } },
    operacao: { ok: true, valor: { erros: 3, alertas: 2 } },
  };
}

describe("relatório operacional R10", () => {
  it("está ligado ao dispatcher e agendado para 10h de Brasília", () => {
    const rota = readFileSync(resolve(process.cwd(), "src/app/api/ayla/cron/route.ts"), "utf8");
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as { crons: Array<{ path: string; schedule: string }> };
    expect(rota).toContain('tipo === "relatorio_operacional"');
    expect(vercel.crons).toContainEqual({ path: "/api/ayla/cron?tipo=relatorio_operacional", schedule: "0,10 13 * * *" });
  });

  it("combina todas as seções apenas com agregados e códigos", () => {
    const texto = formatarRelatorioOperacional({ snapshot: snapshot(), agora: AGORA, zapiConectada: true, teste: true });
    expect(texto).toContain("R10-TESTE");
    expect(texto).toContain("S01 ZAPI OK");
    expect(texto).toContain("C01 D1 W2 A3");
    expect(texto).toContain("V01 T6 P4 J2");
    expect(texto).toContain("P03 7");
    expect(texto).toContain("O01 3");
    expect(texto).not.toMatch(/nome|telefone|e-mail|crian[çc]a/i);
  });

  it("marca uma seção como ERRO sem expor a falha do banco", () => {
    const s = snapshot();
    s.pagamentos = { ok: false };
    const texto = formatarRelatorioOperacional({ snapshot: s, agora: AGORA, zapiConectada: false });
    expect(texto).toContain("S01 ZAPI ERRO");
    expect(texto).toContain("P01 ERRO");
    expect(texto).not.toContain("stack");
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
    banco.semear("family_accounts", [{ id: "fam-externa", user_id: "u", utm_source: null, utm_campaign: null }]);
    banco.semear("mensagens_skill", [{
      conversa_id: "conv-1", family_account_id: "fam-externa", papel: "user",
      conteudo: "NOME-QA TELEFONE-QA CRIANCA-QA", metadata: { especialista_feedback: { etapa: "compreensao", escolha: "Em parte", requer_resposta: true } },
      skills_acionadas: [], created_at: AGORA.toISOString(),
    }]);
    const s = await coletarSnapshotRelatorioOperacional(banco.cliente() as unknown as SupabaseClient, AGORA);
    expect(s.conversas).toMatchObject({ ok: true, valor: { web: 1 } });
    expect(s.avaliacoes).toMatchObject({ ok: true, valor: { especialistaTotal: 1, especialistaAjuste: 1 } });
    expect(JSON.stringify(s)).not.toMatch(/NOME-QA|TELEFONE-QA|CRIANCA-QA/);
  });
});
