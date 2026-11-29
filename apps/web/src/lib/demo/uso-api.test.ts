import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
const { gerar, log } = vi.hoisted(() => ({ gerar: vi.fn(), log: vi.fn() }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: gerar }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: log }));
import { geradorDemoComMedicao } from "./uso-api";
describe("medição da demonstração", () => {
  it.each(["landing","simulador"] as const)("reusa a geração e registra somente o uso em %s", async origem => {
    gerar.mockClear(); log.mockClear();
    const resultado = { texto: "resposta fictícia", model: "modelo-qa", provider: "openai", tokensIn: 10, tokensOut: 5 };
    gerar.mockResolvedValue(resultado);
    const db = {} as SupabaseClient;
    const entrada = { messages: [{ role: "user", content: "pergunta fictícia" }] } as Parameters<ReturnType<typeof geradorDemoComMedicao>>[0];
    expect(await geradorDemoComMedicao(db,origem)(entrada)).toBe(resultado);
    expect(gerar).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledExactlyOnceWith(db,expect.objectContaining({
      feature: origem === "simulador" ? "demo_simulador" : "demo_conversa",
      input_tokens: 10, output_tokens: 5, meta: expect.objectContaining({ origem, canal: "demo" }),
    }));
    expect(JSON.stringify(log.mock.calls)).not.toContain("fictícia");
  });
});
