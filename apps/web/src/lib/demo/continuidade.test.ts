import { describe, expect, it } from "vitest";
import {
  garantirContinuidadeInteresseDemo,
  instrucaoContinuidadeInteresseDemo,
  lerContinuidadeInteresseDemo,
} from "./continuidade";

describe("continuidade de interesses na Demo", () => {
  it("reconhece o interesse já informado e o reutiliza sem nova pergunta", () => {
    const continuidade = lerContinuidadeInteresseDemo([
      { papel: "pessoa", texto: "A Bia ama dinossauros e isso sempre chama a atenção dela." },
    ], "Quero uma brincadeira para o sono.");
    expect(continuidade.interesseRelatado).toContain("Bia ama dinossauros");

    const turno = garantirContinuidadeInteresseDemo({
      continuidade,
      nomePessoa: "Bia",
      turno: {
        resposta: "**Para adaptar**\n\nQue tipo de interesse mais ajuda essa pessoa a se envolver hoje?",
        tipoTurno: "investigacao",
        sugestoes: ["Música", "Histórias"],
      },
    });
    expect(turno.resposta).toContain("Bia ama dinossauros");
    expect(turno.resposta).not.toContain("?");
    expect(turno.resposta).not.toContain("essa pessoa");
    expect(turno).toMatchObject({ tipoTurno: "orientacao", sugestoes: [] });
  });

  it("não repete a pergunta de interesses em turnos seguidos", () => {
    const continuidade = lerContinuidadeInteresseDemo([
      { papel: "ayla", texto: "Que tipo de interesse mais ajuda Davi a se envolver hoje?" },
      { papel: "pessoa", texto: "Quero algo que caiba na lição." },
    ], "Brincadeiras");
    expect(continuidade.perguntaAnterior).toBe(true);
    const instrucao = instrucaoContinuidadeInteresseDemo({ continuidade, nomePessoa: "Davi" });
    expect(instrucao).toContain("Não repita a pergunta");
    expect(instrucao).toContain("Davi");
  });

  it("troca a referência genérica pelo nome quando a pergunta ainda é necessária", () => {
    const continuidade = lerContinuidadeInteresseDemo([], "Quero uma brincadeira.");
    const turno = garantirContinuidadeInteresseDemo({
      continuidade,
      nomePessoa: "Lia",
      turno: {
        resposta: "Qual atividade essa pessoa mais gosta de fazer?",
        tipoTurno: "investigacao",
        sugestoes: ["Música", "Histórias"],
      },
    });
    expect(turno.resposta).toBe("Qual atividade Lia mais gosta de fazer?");
  });

  it("não confunde pergunta sobre a rotina com pergunta repetida de interesse", () => {
    const continuidade = lerContinuidadeInteresseDemo([
      { papel: "pessoa", texto: "Bia ama dinossauros." },
    ], "Quero ajustar o sono.");
    const turno = garantirContinuidadeInteresseDemo({
      continuidade,
      nomePessoa: "Bia",
      turno: {
        resposta: "Qual atividade acontece imediatamente antes de Bia ir para a cama?",
        tipoTurno: "investigacao",
        sugestoes: ["Banho", "História"],
      },
    });
    expect(turno.tipoTurno).toBe("investigacao");
    expect(turno.resposta).toContain("Qual atividade acontece");
  });
});
