import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { comportamentoAtual } from "./uso-comportamento-admin";
vi.mock("./internos", () => ({ familiasInternas: async () => new Set(["qa-familia"]) }));

function banco(falharAvatar = false) {
  const selects: { tabela: string; coluna: string }[] = [];
  const data = "2026-11-29T10:00:00Z";
  const db = { from(tabela: string) {
    let coluna = "";
    let excluir = false;
    const q = {
      select(c: string) { coluna = c; selects.push({ tabela, coluna }); return q; },
      not(c: string, op: string) { if (c === "family_account_id" && op === "in") excluir = true; return q; },
      eq: () => q, gte: () => q, lte: () => q, contains: () => q, order: () => q, range: () => q,
      then(resolve: (value: unknown) => unknown) {
        const erro = tabela === "avatares_membros_atipicos" && (coluna !== "membro_atipico_id" || falharAvatar);
        return Promise.resolve({ data: excluir ? [] : [{ family_account_id: "qa-familia", created_at: data }], count: excluir ? 0 : 1, error: erro ? { message: "falha fictícia" } : null }).then(resolve);
      },
    };
    return q;
  } } as unknown as SupabaseClient;
  return { db, selects };
}
describe("Contagens QA usam schema existente", () => {
  it("conta avatar pela chave real e permite conferir QA", async () => {
    const { db, selects } = banco();
    const uso = await comportamentoAtual(db, new Date("2026-11-29T12:00:00Z"), { incluirTestes: true });
    expect(uso.avatares).toBe(1);
    expect(uso.timer).toBe(1);
    expect(selects.find(x => x.tabela === "avatares_membros_atipicos")?.coluna).toBe("membro_atipico_id");
  });
  it("filtro real exclui QA de avatar, timer, planos e retorno", async () => {
    const uso = await comportamentoAtual(banco().db, new Date("2026-11-29T12:00:00Z"), { incluirTestes: false });
    expect(uso).toMatchObject({ avatares: 0, timer: 0, v51: 0, combinados: 0, retorno: { visitaram: 0, voltaram: 0 } });
    // Demo não tem FK de família: fica explicitamente fora desse recorte na tela.
    expect(uso.demos).toBe(1);
  });
  it("falha na leitura do avatar não confirma total zero", async () => {
    await expect(comportamentoAtual(banco(true).db, new Date())).rejects.toThrow("Erro ao consultar");
  });
});
