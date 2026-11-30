import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { carregarComportamento } from "./dashboard";
const { emails } = vi.hoisted(() => ({ emails: vi.fn(async () => new Map()) }));
vi.mock("./internos", () => ({ familiasInternas: async () => new Set(["qa-familia"]) }));
vi.mock("./emails", () => ({ emailsPorFamilia: emails }));

function banco(falha?: string) {
  const tabelas: string[] = [];
  const hoje = new Date().toISOString();
  const fixture: Record<string, unknown[]> = {
    family_accounts: [{ id: "qa-familia", created_at: hoje }],
    rotinas: [{ family_account_id: "qa-familia", created_at: hoje }],
    conversas: [{ family_account_id: "qa-familia", created_at: hoje }],
    user_events: [{ family_account_id: "qa-familia", evento: "tela_visitada", detalhe: { tela: "timer" }, created_at: hoje }],
  };
  const db = { from(tabela: string) {
    tabelas.push(tabela);
    const resultado = { data: fixture[tabela] ?? [], error: tabela === falha ? { message: "falha fictícia" } : null };
    const q = { select: () => q, gte: () => q, then: (resolve: (x: unknown) => unknown) => Promise.resolve(resultado).then(resolve) };
    return q;
  } } as unknown as SupabaseClient;
  return { db, tabelas };
}

describe("Comportamento agregado e QA", () => {
  it("preserva exclusão de contas internas por padrão", async () => {
    const d = await carregarComportamento(banco().db);
    expect(d.totalFamilias).toBe(0);
    expect(d.webConversas).toBe(0);
    expect(d.ludico.find(x => x.label === "Rotinas")?.n).toBe(0);
  });
  it("inclui QA explicitamente em famílias, atividade, Web, Lúdico e telas", async () => {
    const d = await carregarComportamento(banco().db, { incluirTestes: true, agregado: true });
    expect(d.totalFamilias).toBe(1);
    expect(d.ativas7).toBe(1);
    expect(d.webConversas).toBe(1);
    expect(d.ludico.find(x => x.label === "Rotinas")).toMatchObject({ n: 1, fam: 1 });
    expect(d.telaRank).toEqual([{ label: "timer", n: 1 }]);
  });
  it("tráfego agregado não consulta nomes nem e-mails e não retorna listas individuais", async () => {
    emails.mockClear();
    const { db, tabelas } = banco();
    const d = await carregarComportamento(db, { incluirTestes: true, agregado: true });
    expect(emails).not.toHaveBeenCalled();
    expect(tabelas).not.toContain("family_profiles");
    expect(tabelas).not.toContain("afiliados");
    expect(d.topEngajadas).toEqual([]);
    expect(d.risco).toEqual([]);
    expect(d.leadsTrial).toEqual([]);
  });
  it("falha de leitura não vira zero de uso", async () => {
    await expect(carregarComportamento(banco("rotinas").db, { agregado: true })).rejects.toThrow("Erro ao consultar comportamento");
  });
});
