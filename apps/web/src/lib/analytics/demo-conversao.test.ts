import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { coorteDe, metricasDemo, metricasEncantamentoDemo, percentual, totaisFeedbackAjuda, VIRADA } from "./demo-conversao";

function banco(respostas: Array<{ count: number | null; error: unknown }>) {
  const consultas: unknown[][] = [];
  const db = {
    from(tabela: string) {
      const registro: unknown[] = [tabela];
      consultas.push(registro);
      const resposta = respostas.shift();
      if (!resposta) throw Error("Consulta inesperada");
      const q = {
        select(...args: unknown[]) { registro.push(["select", ...args]); return q; },
        not(...args: unknown[]) { registro.push(["not", ...args]); return q; },
        eq(...args: unknown[]) { registro.push(["eq", ...args]); return q; },
        gte(...args: unknown[]) { registro.push(["gte", ...args]); return q; },
        lt(...args: unknown[]) { registro.push(["lt", ...args]); return q; },
        then(resolve: (r: typeof resposta) => unknown) { return Promise.resolve(resposta).then(resolve); },
      };
      return q;
    },
  };
  return { db: db as unknown as SupabaseClient, consultas };
}

describe("conversão da demonstração", () => {
  it("fixa a coorte no início de 1/12 em Brasília", () => {
    expect([coorteDe(undefined), coorteDe("inválida")]).toEqual(["nova", "nova"]);
    expect(Date.parse(VIRADA)).toBe(Date.parse("2026-12-01T00:00:00-03:00"));
  });
  it.each(["nova", "historico", "tudo"] as const)("mantém a base das demos e distingue cliques avulsos em %s", async coorte => {
    const { db, consultas } = banco([17, 8, 2].map(count => ({ count, error: null })));
    expect(await metricasDemo(db, coorte)).toEqual({ iniciadas: 8, usadas: 2, cliquesNaAssinatura: 17 });
    expect(consultas[0]).toContainEqual(["eq", "evento", "clicou_assinar"]);
    expect(consultas[2]).toContainEqual(["eq", "demonstracao_mensagens.papel", "ayla"]);
    for (const q of consultas.slice(1)) {
      expect(q).toContainEqual(["not", "verificado_em", "is", null]);
      const data = [coorte === "historico" ? "lt" : "gte", "iniciada_em", VIRADA];
      if (coorte === "tudo") expect(q).not.toContainEqual(data);
      else expect(q).toContainEqual(data);
    }
    expect(percentual(2, 8)).toBe("25%");
    expect(percentual(0, 8)).toBe("0%");
    expect(percentual(null, 8)).toBe("—");
    expect(percentual(0, 0)).toBe("—");
  });
  it("exclui os ids internos das duas contagens da demonstração", async () => {
    const { db, consultas } = banco([17, 5, 3].map(count => ({ count, error: null })));
    await metricasDemo(db, "nova", new Set(["qa-1", "qa-2"]));
    expect(consultas[1]).toContainEqual(["not", "id", "in", "(qa-1,qa-2)"]);
    expect(consultas[2]).toContainEqual(["not", "id", "in", "(qa-1,qa-2)"]);
  });
  it("feedback consulta apenas contagens e conserva erros mesmo com contagem retornada", async () => {
    const { db, consultas } = banco([
      { count: 0, error: null }, { count: 3, error: null },
      { count: 0, error: {} }, { count: null, error: null },
    ]);
    expect((await totaisFeedbackAjuda(db)).map(c => c.total)).toEqual([0, 3, "erro", "erro"]);
    for (const q of consultas) {
      expect(q).toContainEqual(["select", "id", { count: "exact", head: true }]);
      expect(q).toContainEqual(["eq", "origem", "ajuda"]);
    }
  });

  it("o funil de encanto conta demos únicas, não cliques repetidos", async () => {
    const consultas: unknown[][] = [];
    const respostas = Array.from({ length: 15 }, (_, indice) => ({
      data: indice === 0
        ? [{ payload: { demo_id: "d1" } }, { payload: { demo_id: "d1" } }, { payload: { demo_id: "d2" } }]
        : [{ payload: { demo_id: `d${indice + 1}` } }],
      error: null,
    }));
    const db = {
      from(tabela: string) {
        const registro: unknown[] = [tabela];
        consultas.push(registro);
        const resposta = respostas.shift()!;
        const q = {
          select(...args: unknown[]) { registro.push(["select", ...args]); return q; },
          eq(...args: unknown[]) { registro.push(["eq", ...args]); return q; },
          gte(...args: unknown[]) { registro.push(["gte", ...args]); return q; },
          lt(...args: unknown[]) { registro.push(["lt", ...args]); return q; },
          then(resolve: (r: typeof resposta) => unknown) { return Promise.resolve(resposta).then(resolve); },
        };
        return q;
      },
    } as unknown as SupabaseClient;
    const metricas = await metricasEncantamentoDemo(db, "nova");
    expect(metricas.demo_contexto_concluido).toBe(2);
    expect(metricas.demo_avaliacao_utilidade_alta).toBe(1);
    expect(metricas.demo_link_copiado).toBe(1);
    expect(metricas.demo_encerrada_satisfeita).toBe(1);
    expect(consultas.every((q) => q.some((parte) => Array.isArray(parte) && parte[0] === "gte"))).toBe(true);
  });

  it("não conta eventos do QA no funil de encantamento", async () => {
    const respostas = Array.from({ length: 15 }, () => ({
      data: [
        { payload: { demo_id: "qa-1" } },
        { payload: { demo_id: "familia-1" } },
        { payload: { demo_id: "qa-1" } },
      ],
      error: null,
    }));
    const db = {
      from() {
        const resposta = respostas.shift()!;
        const q = {
          select() { return q; }, eq() { return q; }, gte() { return q; }, lt() { return q; },
          then(resolve: (r: typeof resposta) => unknown) { return Promise.resolve(resposta).then(resolve); },
        };
        return q;
      },
    } as unknown as SupabaseClient;
    const metricas = await metricasEncantamentoDemo(db, "nova", new Set(["qa-1"]));
    expect(Object.values(metricas).every((total) => total === 1)).toBe(true);
  });
});
