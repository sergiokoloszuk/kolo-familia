import { describe, expect, it } from "vitest";
import { agruparCustos, classificarUso, normalizarChamada } from "./uso-custos-admin";
const base = { id: "QA-GROK-20261130-sim", family_account_id: null, feature: "ayla_simulador", provider: "openai", created_at: "2026-11-30T12:00:00Z", input_tokens: 4, output_tokens: 2, custo_usd: 0.0029, ambiente: "preview", origem: "simulador", canal: "demo" };
// Oráculos fixados antes do patch: feature exata prova o produto; canal demo é legado do produtor.
describe("PEND-268 · simulador separado da demonstração", () => {
  it.each(["demo", "web"])("feature exata vence canal legado/conflitante %s", canal => {
    expect(classificarUso({ ...base, canal }, true)).toEqual({ recurso: "Ayla · simulador", fonte: "Simulador" });
  });
  it("demonstração real não vira simulador", () => {
    expect(classificarUso({ ...base, feature: "demo_mensagem", ambiente: "production", origem: "landing", canal: "demo" }, true)).toEqual({ recurso: "Ayla · demo", fonte: "Uso real identificado · Demonstração" });
  });
  it("o produto demo_simulador preserva Demo com origem simulada", () => {
    expect(classificarUso({ ...base, feature: "demo_simulador" }, false)).toEqual({ recurso: "Ayla · demo", fonte: "Simulador" });
  });
  it("recurso desconhecido sem rastro não recebe origem inventada", () => {
    expect(classificarUso({ ...base, feature: "ferramenta_desconhecida", ambiente: null, origem: null, canal: null }, false)).toEqual({ recurso: "Outros recursos", fonte: "Origem sem confirmação" });
  });
  it("normalização e agrupamento preservam oito chamadas, tokens e custo", () => {
    const linhas = Array.from({ length: 8 }, (_, i) => normalizarChamada({ ...base, id: "qa-" + i, ambiente: null, origem: null, canal: null, meta: { ambiente: "preview", origem: "simulador", canal: "demo" } }));
    const antes = JSON.stringify(linhas); const agrupadas = agruparCustos(linhas, "2026-11", true); const mes = agrupadas.find(l => l.periodo === "2026-11")!;
    expect(mes.recurso).toBe("Ayla · simulador"); expect(mes.fonte).toBe("Simulador"); expect(mes.chamadas).toBe(8); expect(mes.entrada).toBe(32); expect(mes.saida).toBe(16); expect(mes.usd).toBeCloseTo(0.0232, 10); expect(JSON.stringify(linhas)).toBe(antes);
  });
});
