import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

const { gerar, logar } = vi.hoisted(() => ({
  gerar: vi.fn(async (_entrada: unknown) => ({
    texto: "Sérgio, como o André está se preparando para a palestra do dia 7/10?",
    tokensIn: 120, tokensOut: 32, ms: 1000,
  })),
  logar: vi.fn(async () => undefined),
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "gpt-teste" }, gerarConversacional: gerar,
}));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: logar }));
vi.mock("@/lib/crm/ayla-cadencia", () => ({ carregarCadenciaMap: async () => new Map() }));
vi.mock("./plano-disponibilidade", () => ({ planosWhatsappLigados: () => false }));

import { gerarMensagemEspontanea } from "./mensagemEspontanea";

function bancoDeProva() {
  const datasets: Record<string, unknown> = {
    family_profiles: { nome_mae: "Sérgio", como_chamar: "Sérgio" },
    membros_atipicos: [{ id: "andre", nome: "André", data_nascimento: "1990-01-01", genero: "masculino" }],
    perfil_vivo_membro: { como_e: { texto: "Gosta de Copa", interesses: ["Copa"] }, categorias_extras: { preferencias: { temas: ["Copa"] } } },
    planos: [],
    family_accounts: { created_at: "2026-08-01T10:00:00Z" },
    subscription_accesses: { status: "active" },
  };
  return {
    from(table: string) {
      let selected = "";
      const q = {
        select(s: string) { selected = s; return q; },
        eq() { return q; },
        order() { return q; },
        limit() { return q; },
        maybeSingle() { return q; },
        then(resolve: (v: { data: unknown }) => void) {
          const data = table === "ayla_messages"
            ? selected === "id"
              ? [{ id: "msg" }]
              : [{
                  created_at: "2026-09-25T17:47:03Z", direcao: "inbound", tipo: null,
                  texto: "O André vai apresentar uma palestra piloto no dia 7/10",
                  membro_atipico_id: "andre",
                }]
            : datasets[table] ?? null;
          resolve({ data });
        },
      };
      return q;
    },
  } as unknown as SupabaseClient;
}

describe("mensagem espontânea: continuidade observável", () => {
  it("retoma a novidade sem puxar o interesse antigo e usa GPT", async () => {
    gerar.mockClear(); logar.mockClear();
    const r = await gerarMensagemEspontanea(bancoDeProva(), {
      familyId: "familia", membroFocoId: "andre", agora: new Date("2026-09-26T11:00:00Z"),
    });
    expect(r.intent).toBe("retomar_recente");
    const entrada = gerar.mock.calls[0][0] as { provider: string; model: string; messages: Array<{ content: string }> };
    expect(entrada.provider).toBe("openai");
    expect(entrada.model).toBe("gpt-teste");
    expect(entrada.messages[0].content).toContain("palestra piloto");
    expect(entrada.messages[0].content).not.toContain("Copa");
    expect(logar).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ provider: "openai", feature: "ayla_espontanea" }));
  });
});
