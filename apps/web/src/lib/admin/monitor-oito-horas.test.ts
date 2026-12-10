import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { executarMonitorOitoHoras } from "./monitor-oito-horas";

const AGORA = new Date("2026-12-09T11:00:00.000Z");

function dependencias(enviar: (p: { phoneE164: string; texto: string }) => Promise<{ messageId: string | null }>) {
  return {
    verificarStatus: async () => ({ connected: true }),
    enviar,
    resumoCadastros: async () => ({ ontem: 1, semana: 2, mes: 3 }),
    planos: async () => ({ mensal: "R$ 54,90", anual: "R$ 549,00", problemas: [] }),
    logErro: async () => undefined,
    logEvento: async () => undefined,
  };
}

describe("monitor operacional R08", () => {
  it("está agendado com segunda tentativa e trata deduplicação como sucesso", () => {
    const rota = readFileSync(resolve(process.cwd(), "src/app/api/ayla/cron/route.ts"), "utf8");
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as {
      crons: Array<{ path: string; schedule: string }>;
    };
    expect(vercel.crons).toContainEqual({ path: "/api/ayla/cron?tipo=healthcheck", schedule: "0,10 11 * * *" });
    expect(rota).toContain("resultado.enviada || resultado.pulado");
    expect(rota).not.toContain('const numero = process.env.ADMIN_MONITOR_WHATSAPP ||');
  });

  it("registra aceite do provedor e não duplica o envio diário", async () => {
    const banco = new BancoMemoria();
    const textos: string[] = [];
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      telefone: "+5511999999999",
      agora: AGORA,
      dependencias: dependencias(async ({ texto }) => {
        textos.push(texto);
        return { messageId: "provider-r08" };
      }),
    };
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: true, enviada: true, aceitoPeloProvedor: true });
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: true, pulado: true, enviada: false });
    expect(textos).toHaveLength(1);
    expect(textos[0]).toContain("Kolo funcionando — WhatsApp conectado e Ayla disponível");
    expect(textos[0]).toContain("Contas criadas na Kolo Família: ontem 1 · nesta semana 2 · neste mês 3");
    expect(textos[0]).toContain("Valores atuais dos planos: R$ 54,90/mês · R$ 549,00/ano");
    expect(JSON.stringify(banco.linhas("eventos_app"))).not.toContain("+5511999999999");
    expect(banco.linhas("eventos_app")[0]).toMatchObject({ kind: "monitor_8h_enviado" });
  });

  it("explica cadastro como conta criada e escreve zero de forma natural", async () => {
    const banco = new BancoMemoria();
    const textos: string[] = [];
    const deps = dependencias(async ({ texto }) => {
      textos.push(texto);
      return { messageId: "provider-r08-zero" };
    });
    deps.resumoCadastros = async () => ({ ontem: 0, semana: 0, mes: 0 });
    await executarMonitorOitoHoras({
      admin: banco.cliente() as unknown as SupabaseClient,
      telefone: "+5511999999999",
      agora: AGORA,
      dependencias: deps,
    });
    expect(textos[0]).toContain("Contas criadas na Kolo Família: ontem nenhuma · nesta semana nenhuma · neste mês nenhuma");
    expect(textos[0]).not.toContain("Cadastros:");
  });

  it("devolve falha ao cron e permite repetir somente uma rejeição HTTP definitiva", async () => {
    const banco = new BancoMemoria();
    let tentativas = 0;
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      telefone: "+5511999999999",
      agora: AGORA,
      dependencias: dependencias(async () => {
        tentativas++;
        if (tentativas === 1) throw new Error("Z-API 503: detalhe sensível");
        return { messageId: "provider-r08-2" };
      }),
    };
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: false, enviada: false, aceitoPeloProvedor: false });
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: true, enviada: true, aceitoPeloProvedor: true });
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: true, pulado: true });
    expect(tentativas).toBe(2);
    expect(JSON.stringify(banco.linhas("eventos_app"))).not.toContain("detalhe sensível");
  });

  it("não repete automaticamente uma falha ambígua", async () => {
    const banco = new BancoMemoria();
    let tentativas = 0;
    const params = {
      admin: banco.cliente() as unknown as SupabaseClient,
      telefone: "+5511999999999",
      agora: AGORA,
      dependencias: dependencias(async () => {
        tentativas++;
        throw new Error("timeout sem confirmação");
      }),
    };
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: false, enviada: false });
    expect(await executarMonitorOitoHoras(params)).toMatchObject({ ok: true, pulado: true });
    expect(tentativas).toBe(1);
  });

  it("não chama send-text quando a própria Z-API informa desconexão", async () => {
    const banco = new BancoMemoria();
    let envios = 0;
    const deps = dependencias(async () => {
      envios++;
      return { messageId: "não-deveria-existir" };
    });
    deps.verificarStatus = async () => ({ connected: false });
    const resultado = await executarMonitorOitoHoras({
      admin: banco.cliente() as unknown as SupabaseClient,
      telefone: "+5511999999999",
      agora: AGORA,
      dependencias: deps,
    });
    expect(resultado).toMatchObject({ ok: false, connected: false, enviada: false, aceitoPeloProvedor: false });
    expect(envios).toBe(0);
    expect(banco.linhas("eventos_app")[0]).toMatchObject({ kind: "monitor_8h_falhou" });
  });
});
