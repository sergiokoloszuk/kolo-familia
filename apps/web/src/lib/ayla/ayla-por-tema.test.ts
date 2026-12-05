import { describe, expect, it } from "vitest";
import {
  classificadorNecessarioNoTurno,
  PROMPT_PILOTO_AYLA_POR_TEMA,
  TEMAS_AYLA,
  checagemEspecialista,
  extrairOpcoesAyla,
  opcoesEspecialistaParaTurno,
  intencaoParaEspecialista,
  resolverSkillDoTema,
  situacoesComunsDoTema,
  temaAylaPorKey,
} from "./ayla-por-tema";

describe("Ayla por tema", () => {
  it("oferece os 12 temas da proposta em dois grupos sem chaves repetidas", () => {
    expect(TEMAS_AYLA).toHaveLength(12);
    expect(new Set(TEMAS_AYLA.map((tema) => tema.key)).size).toBe(12);
    expect(TEMAS_AYLA.filter((tema) => tema.grupo === "desenvolvimento")).toHaveLength(8);
    expect(TEMAS_AYLA.filter((tema) => tema.grupo === "bem_estar")).toHaveLength(4);
  });

  it("não substitui silenciosamente uma skill temática ausente", () => {
    const socializacao = temaAylaPorKey("socializacao");
    expect(socializacao).not.toBeNull();
    expect(resolverSkillDoTema(socializacao!, ["sensorial", "comunicacao"])).toBeNull();
    expect(resolverSkillDoTema(socializacao!, ["socializacao"])).toBe("socializacao");
  });

  it("mantém aliases apenas para nomes históricos do mesmo domínio", () => {
    const rotina = temaAylaPorKey("rotina");
    const emocional = temaAylaPorKey("emocional");
    expect(resolverSkillDoTema(rotina!, ["transicoes"])).toBe("transicoes");
    expect(resolverSkillDoTema(emocional!, ["regulacao_emocional"])).toBe(
      "regulacao_emocional",
    );
  });

  it("prende o formato explicadinho e a navegação progressiva no prompt", () => {
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("Por que funciona:");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("crenças comuns PARA VERIFICAR");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("o que evitar");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("Brincadeiras");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("listas numeradas");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("uma linha em branco");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("quero tudo");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("[[OPCAO:");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("pedido PEDAGÓGICO");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("nunca escreva “se ela gosta de Lego”");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("“Sim, ela gosta de Lego”");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("CANSAÇO NÃO REDUZ A ENTREGA");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("entregue AGORA uma página única");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).not.toContain(
      "Se a pessoa estiver cansada, ofereça uma versão menor",
    );
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).not.toContain(
      "Se pedirem “tudo”, entregue em partes",
    );
  });

  it("extrai próximas portas estruturadas e reconhece a frase já publicada", () => {
    expect(
      extrairOpcoesAyla(
        "Texto.\n\n[[OPCAO: Mensagem para a professora]]\n[[OPCAO: Combinado visual de pausa]]",
      ),
    ).toEqual(["Mensagem para a professora", "Combinado visual de pausa"]);

    expect(
      extrairOpcoesAyla(
        "A próxima porta pode ser: **uma mensagem para a professora**, **um combinado visual** ou **perceber os sinais antes**.",
      ),
    ).toEqual([
      "uma mensagem para a professora",
      "um combinado visual",
      "perceber os sinais antes",
    ]);
  });

  it("preserva as nove portas da primeira orientação v5", () => {
    const opcoes = [
      "Entender o que está por trás",
      "O que evitar",
      "Passo a passo",
      "Brincadeiras",
      "Frases prontas",
      "Crenças e Mindset",
      "Plano da semana",
      "Respiro da Mãe",
      "Quero tudo",
    ];
    expect(
      extrairOpcoesAyla(opcoes.map((opcao) => `[[OPCAO: ${opcao}]]`).join("\n")),
    ).toEqual(opcoes);
  });

  it("a interface garante as nove portas mesmo quando o modelo esquece os marcadores", () => {
    expect(opcoesEspecialistaParaTurno("**Um começo possível**\n\nTente assim.", 1)).toHaveLength(9);
    expect(opcoesEspecialistaParaTurno("Qual situação acontece primeiro?", 1)).toEqual([]);
  });

  it("crenças pedem validação colaborativa em vez de abrir outro menu", () => {
    expect(opcoesEspecialistaParaTurno("**Uma crença para verificar**\n\nIsso faz sentido para você?", 3)).toEqual([
      "Faz muito sentido",
      "Faz sentido em parte",
      "Não é bem assim",
    ]);
  });

  it("mantém dúvida temática no formato organizado sem mudar crise ou desabafo", () => {
    expect(intencaoParaEspecialista("duvida")).toBe("desafio");
    expect(intencaoParaEspecialista("crise")).toBe("crise");
    expect(intencaoParaEspecialista("desabafo")).toBe("desabafo");
  });

  it("oferece situações curtas para todos os temas e adapta parte delas à idade", () => {
    for (const tema of TEMAS_AYLA) {
      const situacoes = situacoesComunsDoTema(tema.key, 7);
      expect(situacoes.length, tema.key).toBeGreaterThanOrEqual(6);
      expect(situacoes.length, tema.key).toBeLessThanOrEqual(8);
      expect(new Set(situacoes).size, tema.key).toBe(situacoes.length);
    }

    expect(situacoesComunsDoTema("comunicacao", 4)).toContain(
      "Usa gestos, sons ou poucas palavras para pedir",
    );
    expect(situacoesComunsDoTema("comunicacao", 8)).toContain(
      "Tem dificuldade para contar o que aconteceu",
    );
    expect(situacoesComunsDoTema("comunicacao", 14)).toContain(
      "É difícil falar sobre sentimentos e necessidades",
    );
  });

  it("avança as checagens pela etapa registrada, não pelo número de turnos", () => {
    const assistant = { papel: "assistant", metadata: {} };
    const feedback = (etapa: "compreensao" | "viabilidade", escolha: string) => ({
      papel: "user",
      metadata: {
        especialista_feedback: {
          etapa,
          escolha,
          requer_resposta: false,
        },
      },
    });

    expect(checagemEspecialista([])).toBeNull();
    expect(checagemEspecialista([assistant])?.etapa).toBe("compreensao");
    expect(
      checagemEspecialista([assistant, feedback("compreensao", "Fez bastante sentido")])
        ?.etapa,
    ).toBe("viabilidade");
    expect(
      checagemEspecialista([
        assistant,
        feedback("compreensao", "Fez bastante sentido"),
        feedback("viabilidade", "Sim, consigo testar"),
      ]),
    ).toBeNull();
  });

  it("feedback parcial encerra a pesquisa e deixa a Ayla ajustar a conversa", () => {
    expect(
      checagemEspecialista([
        { papel: "assistant", metadata: {} },
        {
          papel: "user",
          metadata: {
            especialista_feedback: {
              etapa: "compreensao",
              escolha: "Em parte",
              requer_resposta: true,
            },
          },
        },
      ]),
    ).toBeNull();
  });

  it("não gasta classificador em clique estruturado, mas preserva texto livre", () => {
    expect(
      classificadorNecessarioNoTurno({
        especialista: true,
        turnoEstruturado: true,
      }),
    ).toBe(false);
    expect(
      classificadorNecessarioNoTurno({
        especialista: true,
        turnoEstruturado: false,
      }),
    ).toBe(true);
    expect(
      classificadorNecessarioNoTurno({
        especialista: false,
        turnoEstruturado: true,
      }),
    ).toBe(true);
  });
});
