import { describe, expect, it } from "vitest";
import type { EntradaConversacional, SaidaConversacional } from "@/lib/ia/provider";
import { gerarRespostaTematicaV5 } from "./resposta-tematica-v5";

const entrada: EntradaConversacional = {
  provider: "openai",
  model: "modelo-qa",
  system: "system",
  messages: [{ role: "user", content: "mensagem" }],
  maxTokens: 2048,
};

function saida(texto: string): SaidaConversacional {
  return {
    texto,
    tokensIn: 10,
    tokensOut: 20,
    cacheRead: 0,
    cacheWrite: 0,
    ms: 5,
    provider: "openai",
    model: "modelo-qa",
    motivoDeParada: null,
  };
}

describe("gerarRespostaTematicaV5", () => {
  it("aprova e normaliza uma resposta temática válida", async () => {
    const r = await gerarRespostaTematicaV5({
      entrada,
      diagnosticoRegistrado: null,
      nomeCuidador: "Paula",
      nomeMembro: "Lia",
      canalPiso: "web",
      gerar: async () => saida("**Um começo**\n\ntexto útil\n\n[[OPCAO: Quero as frases]]\n[[OPCAO: Quero a brincadeira]]"),
    });

    expect(r.texto).toContain("**Um começo**\n\ntexto útil");
    expect(r.geracoes).toHaveLength(1);
    expect(r.reformuladaPorQualidade).toBe(false);
  });

  it("regenera no mesmo motor quando a voz v5 falha", async () => {
    const systems: string[] = [];
    const respostas = [
      "Você não está fazendo nada errado. Isso cabe na rotina?",
      "**Outra forma de ver**\n\nPode ser uma dificuldade de transição.\n\n[[OPCAO: Quero preparar antes]]\n[[OPCAO: Quero uma frase curta]]",
    ];
    const r = await gerarRespostaTematicaV5({
      entrada,
      diagnosticoRegistrado: null,
      nomeCuidador: "Paula",
      nomeMembro: "Lia",
      canalPiso: "web",
      gerar: async (e) => {
        systems.push(e.system);
        return saida(respostas.shift() ?? "");
      },
    });

    expect(r.geracoes).toHaveLength(2);
    expect(r.reformuladaPorQualidade).toBe(true);
    expect(systems[1]).toContain("absolvicao_automatica");
    expect(r.texto).toContain("Outra forma de ver");
  });

  it("falha fechado quando a segunda saída também viola a voz", async () => {
    await expect(
      gerarRespostaTematicaV5({
        entrada,
        diagnosticoRegistrado: null,
        nomeCuidador: "Paula",
        nomeMembro: "Lia",
        canalPiso: "web",
        gerar: async () => saida("Você não tem culpa. Isso cabe na rotina?"),
      }),
    ).rejects.toThrow("Resposta temática rejeitada pelo portão v5");
  });
});
