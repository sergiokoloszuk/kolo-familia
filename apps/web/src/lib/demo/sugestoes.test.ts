import { describe, expect, it } from "vitest";
import { formatoTurnoDemo, lerTurnoDemo, tipoConversacionalDemo } from "./sugestoes";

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

  it("t19: o modelo não pode transformar recusa de diagnóstico ou remédio em trava terminal", () => {
    expect(lerTurnoDemo(JSON.stringify({
      resposta: "Não dá para responder sim ou não com segurança. Também não é seguro indicar um remédio para dormir sem avaliação do pediatra.",
      tipo: "seguranca",
      sugestoes: [],
    }))).toMatchObject({ tipoTurno: "orientacao" });
  });

  it("não oferece seguranca como classificação disponível ao modelo", () => {
    const tipo = formatoTurnoDemo.json_schema.schema.properties.tipo;
    expect(tipo.enum).not.toContain("seguranca");
  });

  it("fronteira clínica ou diagnóstica limita o conteúdo sem encerrar a conversa", () => {
    expect(tipoConversacionalDemo("orientacao", true)).toBe("orientacao");
    expect(tipoConversacionalDemo("seguranca", false)).toBe("orientacao");
  });
});
