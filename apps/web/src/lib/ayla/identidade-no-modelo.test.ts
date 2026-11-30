import { beforeEach, describe, expect, it, vi } from "vitest";
import { montarMundo } from "./__harness/cenario";

const pedidos = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "modelo-falso", anthropic: "modelo-falso" },
  gerarConversacional: async (p: { system: string }) => {
    pedidos.push(p.system);
    return { texto: '{"fala":"Vamos pensar nessa situação.","campo_investigado":null}', provider: "openai", model: "modelo-falso", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 1 };
  },
}));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
const { responderExperimental } = await import("./experimental");
beforeEach(() => { pedidos.length = 0; });

async function responder(comoChamar: string | null, nomeMae: string) {
  const mundo = montarMundo({ criancas: [{ nome: "Mila", nascimento: "2022-06-10", genero: "feminino" }] });
  mundo.db.semear("family_profiles", [{ family_account_id: mundo.familyId, nome_mae: nomeMae, como_chamar: comoChamar }]);
  const r = await responderExperimental(mundo.db.cliente(), { familyId: mundo.familyId, mensagem: "Quero ajuda para brincar", origem: "simulador", rascunhoCore: { versao: 1, conteudo: "Você é a Ayla." } });
  expect(r).not.toBeNull();
  return pedidos.at(-1)!;
}

describe("M02: identidade efetivamente enviada ao modelo oficial", () => {
  it("nome de dois caracteres aceito no cadastro não desaparece", async () => {
    expect(await responder("Li", "Livia")).toContain("Responsável: Li\n");
  });
  it("apelido inválido não impede usar o nome cadastrado válido", async () => {
    expect(await responder("Meu nome é uma apresentação inteira!", "Ana Silva")).toContain("Responsável: Ana\n");
  });
  it("ausência de nome não vira nome inventado nem nome do filho", async () => {
    const sys = await responder(null, "");
    expect(sys).not.toContain("Responsável: Mila");
    expect(sys).not.toContain("Responsável: Ana");
    expect(sys).toContain("Pessoa acompanhada: Mila");
  });
  it("nome, nascimento e Perfil do alvo permanecem juntos com dois filhos", async () => {
    const mundo = montarMundo({ criancas: [
      { nome: "Mila", nascimento: "2022-06-10", genero: "feminino", sabe: { como_e: "Prefere trens de madeira" } },
      { nome: "Luna", nascimento: "2018-04-02", genero: "feminino", sabe: { como_e: "Prefere desenhar planetas" } },
    ] });
    const r = await responderExperimental(mundo.db.cliente(), { familyId: mundo.familyId, mensagem: "E como brincar com ela?", membroPreferidoId: mundo.membros.Mila, origem: "simulador", rascunhoCore: { versao: 1, conteudo: "Você é a Ayla." } });
    expect(r?.membroId).toBe(mundo.membros.Mila);
    const sys = pedidos.at(-1)!;
    expect(sys).toContain("Pessoa acompanhada: Mila");
    const identidade = sys.split("\n").find(linha => linha.includes("2022-06-10"));
    expect(identidade).toContain("2022-06-10");
    expect(identidade).toMatch(/origem\/precisão (?:desconhecidas|não comprovadas)/);
    expect(sys).not.toMatch(/Mila, \d+ anos|Idade com precisão exata/);
    expect(sys).toContain("Prefere trens de madeira");
    expect(sys).not.toContain("Prefere desenhar planetas");
  });
});
