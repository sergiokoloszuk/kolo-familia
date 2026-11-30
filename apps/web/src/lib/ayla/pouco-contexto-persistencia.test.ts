import { describe, it, expect, vi, afterEach } from "vitest";
import { montarMundo, inboundDe, passouPeloExperimental } from "./__harness/cenario";
import { clienteFalso } from "./__harness/modelo";

const roteiro = { alvo: null as string | null, parser: {} as Record<string, unknown> };
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async () => "Parser do banco: devolva membro_atipico_id e sugestao_kolo_vivo." }));
vi.mock("./anthropic", async (orig) => ({ ...await orig() as object,
  getAylaAnthropicClient: () => clienteFalso(roteiro, []) }));
vi.mock("./whatsappSender", () => ({
  enviarTexto: async () => ({ messageId: "qa" }), enviarDocumento: async () => ({}),
  enviarImagem: async () => ({}), sendVideoGuia: async () => ({}),
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "fake", anthropic: "fake" },
  gerarConversacional: async () => ({ texto: '{"fala":"[resposta simulada]","campo_investigado":null}',
    provider: "openai", model: "fake", tokensIn: 1, tokensOut: 1, ms: 0 }),
}));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
// O roteamento não é o objeto: garante que a proposta válida tenha destino,
// mas parser, guarda, processInbound e persistência são reais.
vi.mock("./incorporar-subcampo", () => ({ rotearFatoSubcampo: async () => ({
  valor: "cobre os ouvidos com liquidificador", campoSub: "sons", skip: false,
}) }));
const { processInbound } = await import("./orchestrator");
const anterior = process.env.AYLA_EXPERIMENTAL_FAMILY_IDS;
afterEach(() => {
  if (anterior === undefined) delete process.env.AYLA_EXPERIMENTAL_FAMILY_IDS;
  else process.env.AYLA_EXPERIMENTAL_FAMILY_IDS = anterior;
});

describe("PEND-209 — escritor atual no turno inteiro", () => {
  it.each([
    ["padrao_confirmado", "Há meses ela cobre os ouvidos sempre que o liquidificador liga", true],
    ["episodio", "Hoje ela cobriu os ouvidos uma vez", false],
    ["hipotese", "Talvez o barulho incomode", false],
  ])("%s: perfil permanente=%s", async (natureza, entrada, salva) => {
    const mundo = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2018-01-01" }] });
    roteiro.alvo = mundo.membros.Lia;
    roteiro.parser = { sugestao_kolo_vivo: true, campo_kolo_vivo_sugerido: "sensorial",
      texto_kolo_vivo_sugerido: "cobre os ouvidos com liquidificador",
      natureza_kolo_vivo: natureza, citacao_kolo_vivo: entrada,
      desafio: "episódio relatado", confianca: 95 };
    process.env.AYLA_EXPERIMENTAL_FAMILY_IDS = mundo.familyId;
    await processInbound(mundo.db.cliente(), inboundDe(mundo, entrada as string));
    expect(passouPeloExperimental(mundo)).toBe(true);
    expect(mundo.db.linhas("perfil_vivo_membro")).toHaveLength(salva ? 1 : 0);
    expect(mundo.db.linhas("diarios").length).toBeGreaterThan(0);
  }, 30000);

  it("não grava autorrelato no único filho, mesmo se o parser tentasse escolhê-lo", async () => {
    const mundo = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2018-01-01" }] });
    roteiro.alvo = mundo.membros.Lia;
    roteiro.parser = { sugestao_kolo_vivo: true, campo_kolo_vivo_sugerido: "sensorial",
      texto_kolo_vivo_sugerido: "cobre os ouvidos", natureza_kolo_vivo: "padrao_confirmado",
      citacao_kolo_vivo: "Eu estou triste" };
    process.env.AYLA_EXPERIMENTAL_FAMILY_IDS = mundo.familyId;
    await processInbound(mundo.db.cliente(), inboundDe(mundo, "Eu estou triste"));
    expect(passouPeloExperimental(mundo)).toBe(true);
    expect(mundo.db.linhas("perfil_vivo_membro")).toHaveLength(0);
  }, 30000);
});
