import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { carregarHomeV5Interna } from "./carregar-home";

const FAMILY = "11111111-1111-4111-8111-111111111111";
function banco(staff: boolean, falhar?: string) {
  const calls: { tabela: string; filtros: Record<string, unknown>; colunas: string }[] = [];
  const rows: Record<string, unknown> = {
    controle_acessos: { ativo: staff },
    family_profiles: { como_chamar: "Cuidadora fictícia", nome_mae: null },
    membros_atipicos: [{ id: "A", nome: "Criança A", ativo: true }, { id: "B", nome: "Criança B", ativo: true }],
    planos: [
      { id: "P-A", titulo: "Plano A", tema: "rotina", resultado: null, created_at: "2026-11-26", membro_atipico_id: "A" },
      { id: "P-B", titulo: "Plano B", tema: "rotina", resultado: "nao_testou", created_at: "2026-11-25", membro_atipico_id: "B" },
      { id: "P-OUTRA", titulo: "Não pertence ao elenco", created_at: "2026-11-24", membro_atipico_id: "OUTRA" },
    ],
  };
  return { calls, client: { from(tabela: string) {
    const call = { tabela, filtros: {} as Record<string, unknown>, colunas: "" }; calls.push(call);
    const q = {
      select(colunas: string) { call.colunas = colunas; return q; },
      eq(k: string, value: unknown) { call.filtros[k] = value; return q; },
      order() { return q; }, limit() { return q; }, maybeSingle() { return q; },
      then(ok: (v: unknown) => unknown) { return Promise.resolve({ data: rows[tabela], error: falhar === tabela ? { message: "erro sintético" } : null }).then(ok); },
    }; return q;
  } } as unknown as SupabaseClient };
}

describe("Dados da futura Home: leitura isolada antes do layout definitivo", () => {
  it("desligada não consulta dados", async () => {
    const b = banco(true);
    expect(await carregarHomeV5Interna({ supabase: b.client, userId: "U", familyId: FAMILY })).toEqual({ estado: "oculta" });
    expect(b.calls).toHaveLength(0);
  });
  it("família comum não lê planos mesmo com flag admin", async () => {
    const b = banco(false);
    expect(await carregarHomeV5Interna({ supabase: b.client, userId: "U", familyId: FAMILY, alvo: "admin" })).toEqual({ estado: "oculta" });
    expect(b.calls.map(x => x.tabela)).toEqual(["controle_acessos"]);
  });
  it("erro na verificação de staff falha fechado", async () => {
    const b = banco(true, "controle_acessos");
    expect(await carregarHomeV5Interna({ supabase: b.client, userId: "U", familyId: FAMILY, alvo: "admin" })).toEqual({ estado: "oculta" });
    expect(b.calls).toHaveLength(1);
  });
  it("duas crianças mantêm seus planos, sem inventar prioridade ou progresso", async () => {
    const b = banco(true);
    const result = await carregarHomeV5Interna({ supabase: b.client, userId: "U", familyId: FAMILY, alvo: "admin" });
    expect(result.estado).toBe("disponivel");
    if (result.estado !== "disponivel") throw new Error("Dados indisponíveis");
    expect(result.planos.map(x => [x.id, x.membro_atipico_id])).toEqual([["P-A", "A"], ["P-B", "B"]]);
    expect(result.membros.map(x => x.id)).toEqual(["A", "B"]);
    expect(result.planos[0]).not.toHaveProperty("status");
    expect(result.planos[0]).not.toHaveProperty("proxima_conversa");
    expect(result.planos[0]).not.toHaveProperty("prioritario");
    for (const call of b.calls.slice(1)) expect(call.filtros.family_account_id).toBe(FAMILY);
  });
  it("erro de planos não é representado como lista vazia bem-sucedida", async () => {
    const b = banco(true, "planos");
    expect(await carregarHomeV5Interna({ supabase: b.client, userId: "U", familyId: FAMILY, alvo: "admin" })).toEqual({ estado: "falha_leitura" });
  });
});
