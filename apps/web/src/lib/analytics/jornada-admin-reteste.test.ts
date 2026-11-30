import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { carregarJornadaAdmin } from "./jornada";

vi.mock("./internos", () => ({ familiasInternas: async () => new Set(["qa"]) }));

const familia = (id: string) => ({
  id, created_at: "2026-11-29T12:00:00Z", onboarding_completed: false,
  onboarding_step: 1, whatsapp_e164: null, afiliado_id: null, ref_codigo: null,
  utm_source: null, utm_medium: null, utm_campaign: null, utm_content: null,
});

function banco(ids: string[]) {
  return {
    from(tabela: string) {
      const resposta = { data: tabela === "family_accounts" ? ids.map(familia) : [], error: null };
      const q = {
        select() { return q; }, gte() { return q; }, not() { return q; },
        eq() { return q; }, order() { return q; },
        then(resolve: (r: typeof resposta) => unknown) { return Promise.resolve(resposta).then(resolve); },
      };
      return q;
    },
  } as unknown as SupabaseClient;
}

beforeEach(() => vi.clearAllMocks());

describe("Jornada Admin: cards e tabelas no mesmo recorte", () => {
  it.each([["qa"], ["real", "qa"], ["real"]])("preserva a família real e exclui a interna: %j", async (...ids) => {
    const d = await carregarJornadaAdmin(banco(ids));
    for (const fase of d.funil) expect(fase.n).toBe(d.porFase[fase.key].length);
    expect(d.porFase.cadastrou.map(f => f.id)).toEqual(ids.filter(id => id !== "qa"));
  });
  it("QA explícito inclui internas no card e na tabela, com marcação", async () => {
    const d = await carregarJornadaAdmin(banco(["real", "qa"]), { incluirTestes: true });
    expect(d.funil.find(f => f.key === "cadastrou")?.n).toBe(2);
    expect(d.porFase.cadastrou.map(f => [f.id, f.interno])).toEqual([["real", false], ["qa", true]]);
    for (const fase of d.funil) expect(fase.n).toBe(d.porFase[fase.key].length);
  });
});
