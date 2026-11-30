import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { carregarPublico } from "./publico";
import { MARCADOR_V51 } from "@/lib/plano-v51/contrato";
import { rotulosTrafego } from "./rotulos-trafego";

vi.mock("./internos", () => ({ familiasInternas: async () => new Set(["qa-interna"]) }));

function banco(falha = false) {
  const consultas: unknown[][] = [];
  const db = { from(tabela: string) {
    const passos: unknown[] = [tabela]; consultas.push(passos);
    let offset = 0;
    const q = {
      select(...args: unknown[]) { passos.push(["select", ...args]); return q; },
      eq: () => q, not: () => q,
      gte(...args: unknown[]) { passos.push(["gte", ...args]); return q; },
      contains(...args: unknown[]) { passos.push(["contains", ...args]); return q; },
      order: () => q,
      range(de: number, ate: number) { offset = de; passos.push(["range", de, ate]); return q; },
      then(resolve: (r: { data: unknown[] | null; error: unknown }) => unknown) {
        const data = tabela === "family_accounts" ? [{ id: "qa-interna" }, { id: "qa-externa" }] :
          tabela === "planos" ? (offset === 0 ? Array.from({ length: 500 }, () => ({ family_account_id: "qa-externa" })) : [{ family_account_id: "qa-interna" }]) : [];
        return Promise.resolve({ data: falha && tabela === "planos" ? null : data, error: falha && tabela === "planos" ? {} : null }).then(resolve);
      },
    };
    return q;
  } } as unknown as SupabaseClient;
  return { db, consultas };
}

describe("Público com planos V5.1", () => {
  it("pagina planos, conta famílias distintas e exclui internas", async () => {
    const { db, consultas } = banco();
    const d = await carregarPublico(db);
    expect(d.planosV51).toEqual({ planos: 500, familias: 1 });
    const planos = consultas.filter(q => q[0] === "planos");
    expect(planos).toHaveLength(2);
    expect(planos[1]).toContainEqual(["range", 500, 999]);
    expect(planos[0]).toContainEqual(["contains", "secoes", JSON.stringify([{ tipo: MARCADOR_V51 }])]);
    expect(JSON.stringify(d)).not.toContain("qa-externa");
  });
  it("inclusão QA explícita conserva planos da conta interna", async () => {
    expect((await carregarPublico(banco().db, true)).planosV51).toEqual({ planos: 501, familias: 2 });
  });
  it("erro nos planos não vira contagem zero", async () => {
    expect((await carregarPublico(banco(true).db)).planosV51).toBeNull();
  });
  it("rótulo livre de tracking não aparece na vista de tráfego", () => {
    expect(rotulosTrafego([{ label: "texto livre fictício QA", n: 2 }, { label: "timer", n: 1 }]))
      .toEqual([{ label: "Outros", n: 2 }, { label: "Timer", n: 1 }]);
  });
});
