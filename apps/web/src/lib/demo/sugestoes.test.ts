import { describe, expect, it } from "vitest";
import { lerTurnoDemo } from "./sugestoes";

describe("contrato das sugestões da Demo", () => {
  it("preserva a investigação para a interface não chamar a resposta de aprofundamento", () => {
    const turno = lerTurnoDemo(JSON.stringify({
      resposta: "O que você já tentou quando ele esquece?",
      tipo: "investigacao",
      sugestoes: ["Falo uma coisa por vez", "Mostro junto", "Ainda não tentei"],
    }));

    expect(turno).toEqual({
      resposta: "O que você já tentou quando ele esquece?",
      tipoTurno: "investigacao",
      sugestoes: ["Falo uma coisa por vez", "Mostro junto", "Ainda não tentei"],
    });
  });

  it("classifica orientação e deixa as portas para a interface", () => {
    expect(lerTurnoDemo(JSON.stringify({
      resposta: "**Um começo possível**\\n\\nVamos preparar a cena.",
      tipo: "orientacao",
      sugestoes: ["Frases para usar", "Uma brincadeira"],
    }))).toEqual({
      resposta: "**Um começo possível**\n\nVamos preparar a cena.",
      tipoTurno: "orientacao",
      sugestoes: [],
    });
  });

  it("limita sugestões a três e apenas em investigação", () => {
    const turno = lerTurnoDemo(JSON.stringify({
      resposta: "Escolha por onde quer continuar.",
      tipo: "investigacao",
      sugestoes: [
        "Entender melhor",
        "O que evitar",
        "Brincadeiras",
        "Frases prontas",
        "Quero tudo",
        "Sexta opção indevida",
      ],
    }));
    expect(turno.sugestoes).toEqual(["Entender melhor", "O que evitar", "Brincadeiras"]);
  });

  it("mantém o fallback de texto livre sem inventar investigação", () => {
    expect(lerTurnoDemo("Uma resposta simples.")).toEqual({
      resposta: "Uma resposta simples.",
      sugestoes: [],
      tipoTurno: "orientacao",
    });
  });
});
