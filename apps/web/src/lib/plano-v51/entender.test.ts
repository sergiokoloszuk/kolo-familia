import { describe, expect, it } from "vitest";
import { aberturaDaAyla, complementoDoEntender, trilhaEntender } from "./entender";
import type { MembroPlano } from "./dominio";
import { leiturasDoPlanoV51 } from "./evolucao-leitura";
import { criarPlanoV51 } from "./dominio";
import { conteudoDemonstrativo } from "./demonstracao";
import { secoesDoPlano } from "./contrato";

const membro: MembroPlano = {
  id: "22222222-2222-4222-8222-222222222222",
  nome: "QA-GROK-20261130",
  cadastro: [{ texto: "TEA", origem: "Cadastro do membro" }],
};

describe("Entender do Plano V5.1", () => {
  it("sem interesse no perfil, a primeira pergunta é sobre o que a criança gosta", () => {
    const t = trilhaEntender({ membro, relato: "Minha filha coloca objetos na boca.", respostas: {} });
    expect(t.proxima?.rotulo).toBe("PERGUNTA 1 DE 3");
    expect(t.proxima?.id).toBe("interesses");
    expect(t.proxima?.sugestoes).toHaveLength(3);
    expect(t.podeCriar).toBe(false);
    expect(t.ficha.some((i) => i.natureza === "observacao_crianca")).toBe(true);
    expect(t.ficha.some((i) => i.texto === "TEA")).toBe(false);
  });

  it("com interesse, confirma em vez de perguntar de novo, e o passo parte dele", () => {
    const com = { ...membro, cadastro: [...membro.cadastro, { texto: "dinossauros", origem: "Interesse no perfil" }] };
    const t = trilhaEntender({ membro: com, relato: "Ela não começa a lição.", respostas: {} });
    expect(t.proxima?.id).toBe("confirma_interesse");
    expect(t.proxima?.rotulo).toMatch(/^PERGUNTA 1 DE /);
    const meio = trilhaEntender({ membro: com, relato: "Ela não começa a lição.", respostas: { confirma_interesse: "Sim, continua" } });
    expect(meio.primeiroPasso).toContain("dinossauros");
    expect(meio.ficha.find((i) => i.id === "passo")?.natureza).toBe("hipotese_ayla");
  });

  it("só me fala o que fazer encurta a trilha, e a hipótese não entra no relato da família", () => {
    const t = trilhaEntender({
      membro,
      relato: "Só me fala o que fazer. Ela morde brinquedo.",
      respostas: { interesses: "carrinhos" },
    });
    expect(t.podeCriar).toBe(true);
    expect(t.perguntas).toHaveLength(1);
    const texto = complementoDoEntender(t);
    expect(texto).toContain("carrinhos");
    expect(texto).not.toMatch(/\(hipotese_ayla/);
    expect(aberturaDaAyla("Ana", "Lia").split(/[.?!]/).filter((s) => s.trim()).length).toBeGreaterThanOrEqual(4);
  });

  it("a Evolução lê planos.secoes e separa conquista de hipótese", () => {
    const plano = criarPlanoV51({
      id: "44444444-4444-4444-8444-444444444444",
      familyId: "11111111-1111-4111-8111-111111111111",
      membro,
      titulo: "Boca",
      relato: "Coloca objetos na boca.",
      conteudo: conteudoDemonstrativo("Coloca objetos na boca."),
      agora: "2026-11-30T12:00:00Z",
    });
    const leituras = leiturasDoPlanoV51(plano.id, secoesDoPlano(plano));
    expect(leituras[0].titulo).toBe("Boca");
    expect(leiturasDoPlanoV51(plano.id, [{ tipo: "outro" }])).toEqual([]);
  });
});
