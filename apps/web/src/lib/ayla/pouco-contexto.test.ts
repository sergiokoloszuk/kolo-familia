import { describe, it, expect, vi, beforeEach } from "vitest";
import { montarMundo, type PerfilSintetico } from "./__harness/cenario";
import { perfilConsultavelDaLinha } from "@/lib/kolo-vivo/consultar";
import { escolherLacunaDecisiva, blocoDaLacuna } from "./lacuna-decisiva";
import { resolverFoco, blocoDeFoco } from "./experimental-foco";

const systems: string[] = [];
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "fake", anthropic: "fake" },
  gerarConversacional: async (p: { system: string }) => {
    systems.push(p.system);
    return { texto: JSON.stringify({ fala: "[resposta simulada]", campo_investigado: null }),
      provider: "openai", model: "fake", tokensIn: 1, tokensOut: 1, ms: 0 };
  },
}));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));
const { responderExperimental } = await import("./experimental");

beforeEach(() => { systems.length = 0; });
const linha = {
  sensorial: { texto: "Reação a sons: não\nReação a toques: aceita abraços" },
  categorias_extras: { emocional: { texto: "Gatilhos: interromper uma atividade" } },
};

describe("PEND-209 — contrato entregue ao produtor (não mede redação do modelo)", () => {
  it("criança conhecida: dado preenchido não vira pergunta e chega junto do contraste faltante", () => {
    const perfil = perfilConsultavelDaLinha(linha, "m1");
    const d = escolherLacunaDecisiva({ perfil, temas: ["emocional"], relato: "Está triste e agressiva" });
    expect(d.escolhida).toMatchObject({ dominio: "emocional", campo: "padrao" });
    expect(d.candidatasChaves).not.toContain("emocional.gatilhos");
    // A assinatura anterior aceita apenas d: a prova deve falhar antes da correção.
    const bloco = blocoDaLacuna(d, perfil);
    expect(bloco).toContain("interromper uma atividade");
    expect(bloco).toContain("Reação a sons: não");
    expect(bloco).toContain("aceita abraços");
  });

  async function produzir(
    pessoa: PerfilSintetico,
    mensagem: string,
    nivelSeguranca: 1 | 2 | 3 | 4 = 1,
  ) {
    const mundo = montarMundo({ criancas: [pessoa] });
    const resultado = await responderExperimental(mundo.db.cliente(), {
      familyId: mundo.familyId, mensagem, origem: "simulador",
      rascunhoCore: { conteudo: "Core sintético de QA.", versao: 1 },
      turnoClassificado: { intencao: "conversa", tema: "emocional", aceite: null, skills: ["emocional"] },
      nivelSeguranca,
    });
    expect(resultado).not.toBeNull();
    expect(systems.length).toBeGreaterThan(0);
    return systems[0];
  }

  it("o perfil conhecido e sua lacuna chegam pelo caminho de produção", async () => {
    const sys = await produzir({ nome: "Lia", nascimento: "2018-01-01", sabe: { sensorial: linha.sensorial },
      extras: linha.categorias_extras }, "A Lia está triste e agressiva");
    expect(sys).toContain("<base_da_lacuna>");
    expect(sys).toContain("interromper uma atividade");
    expect(sys).toContain("<conducao_com_evidencia>");
  });

  it("fato pertinente depois do teto do retrato continua disponível ao produtor", async () => {
    const sys = await produzir({ nome: "Lia", nascimento: "2018-01-01", sabe: {
      sensorial: { texto: `Outras observações: ${"Observação anterior. ".repeat(60)}\nReação a sons: tolera o liquidificador` },
    } }, "Lia está triste e irritada");
    const base = sys.match(/<base_da_lacuna>([\s\S]*?)<\/base_da_lacuna>/)?.[1];
    expect(base).toContain("Reação a sons: tolera o liquidificador");
  });

  it("adulto: identidade real e contrato sem presumir escola, cuidador ou infância", async () => {
    const sys = await produzir({ nome: "Alex", nascimento: "1987-01-01" }, "Alex está triste e irritado");
    expect(sys).toContain("Pessoa acompanhada (adulta): Alex");
    expect(sys).toContain("Não presuma infância, escola, brincadeira ou cuidador");
    expect(sys).not.toContain("Criança: Alex");
  });

  it("perfil quase vazio: ajuda inicial, possibilidade observável e uma pergunta decisiva", async () => {
    const sys = await produzir({ nome: "Lia", nascimento: "2018-01-01" }, "Oi. Minha filha está agressiva e triste.");
    expect(sys).toContain("ajuda inicial segura");
    expect(sys).toContain("possibilidades observáveis");
    expect(sys).toContain("diagnóstico não prova sensibilidade");
    expect(sys).toContain("um contraste");
    expect(sys).not.toContain("Reação a sons: Hipersensível");
  });

  it("entrega ao produtor o limite N1 antes da geração", async () => {
    const sys = await produzir(
      { nome: "Lia", nascimento: "2018-01-01" },
      "A Lia está agressiva e triste.",
      1,
    );
    expect(sys).toContain('<nivel_de_seguranca nivel="1">');
    expect(sys).toContain("Não use emergência, SAMU/CVV, afastar objetos");
  });

  it("foco desconhecido não é anunciado como criança", () => {
    expect(blocoDeFoco({ tipo: "ambiguo", membros: [] })).not.toMatch(/criança/);
  });

  it.each(["Eu estou triste e irritada", "Meu marido está triste e irritado"])(
    "não escolhe o único filho para relato sobre outra pessoa: %s", async (texto) => {
      const mundo = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2018-01-01" }] });
      const foco = await resolverFoco(mundo.db.cliente(), mundo.familyId, texto,
        [{ id: mundo.membros.Lia, nome: "Lia" }]);
      expect(foco).toEqual({ tipo: "ambiguo", membros: [] });
    });

  it("continua usando o perfil da filha quando quem escreve só pede ajuda", async () => {
    const mundo = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2018-01-01" }] });
    const foco = await resolverFoco(mundo.db.cliente(), mundo.familyId,
      "Eu estou procurando ajuda para minha filha", [{ id: mundo.membros.Lia, nome: "Lia" }]);
    expect(foco.membros[0]?.id).toBe(mundo.membros.Lia);
  });
});
