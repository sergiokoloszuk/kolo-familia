import { describe, expect, it } from "vitest";
import {
  normalizarMarcacaoDemo,
  problemasQualidadeRespostaDemo,
  problemasQualidadeResumoDemo,
} from "./qualidade-resposta";
import { recuperarRespostaQualidadeV5 } from "@/lib/conducao/qualidade-v5";

const auditar = (
  resposta: string,
  tipoTurno: "investigacao" | "orientacao" = "orientacao",
  sugestoes: string[] = [],
) => problemasQualidadeRespostaDemo({ resposta, tipoTurno, sugestoes });

describe("qualidade editorial da Demo", () => {
  it.each([
    "Você não está criando um vício de colo.",
    "Você fez bem em contar que segurou os braços.",
    "Não é culpa sua.",
  ])("rejeita absolvição automática: %s", (texto) => {
    expect(auditar(texto)).toContain("absolvicao_automatica");
  });

  it("não confunde orientação sobre o que evitar com absolvição emitida pela Ayla", () => {
    expect(auditar("Evite dizer: você fez bem em contar. Mostre o que muda agora.")).not.toContain("absolvicao_automatica");
  });

  it.each([
    "Se for mais fácil, pode mandar um áudio.",
    "Prefere responder por áudio?",
    "Mande uma gravação contando o que houve.",
  ])("rejeita oferta de áudio indisponível: %s", (texto) => {
    expect(auditar(texto)).toContain("oferta_audio_indisponivel");
  });

  it("rejeita nota de 0 a 10", () => {
    expect(auditar("De 0 a 10, quanto isso ajudaria?")).toContain("escala_numerica");
  });

  it("rejeita marcador vazio e título colado", () => {
    expect(auditar("****\n\n**Um caminho**Comece pelo primeiro passo.")).toEqual(expect.arrayContaining([
      "marcador_negrito_vazio",
      "titulo_colado",
    ]));
    expect(normalizarMarcacaoDemo("****\n\n**Um caminho**Comece aqui.")).toBe("**Um caminho**\n\nComece aqui.");
  });

  it("exige 2 ou 3 respostas quando o turno é investigação", () => {
    expect(auditar("Quando costuma acontecer?", "investigacao", ["À noite"]))
      .toContain("investigacao_sem_respostas_guiadas");
    expect(auditar("Quando costuma acontecer?", "investigacao", ["À noite", "De manhã"]))
      .not.toContain("investigacao_sem_respostas_guiadas");
  });

  it("rejeita pergunta à pessoa fora da investigação, mas preserva fala literal", () => {
    expect(auditar("Isso cabe na rotina de vocês hoje?")).toContain("pergunta_sem_respostas_guiadas");
    expect(auditar("**Como falar**\n\nDiga: “Você aperta ou eu aperto?”"))
      .not.toContain("pergunta_sem_respostas_guiadas");
  });

  it("aplica as proteções editoriais também ao resumo", () => {
    expect(problemasQualidadeResumoDemo("Você não está criando um vício de colo. ****"))
      .toEqual(expect.arrayContaining(["absolvicao_automatica", "marcador_negrito_vazio"]));
  });

  it("recupera a entrega da Demo sem transformar pergunta editorial em 503", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "**Um caminho**\n\nComece pela transição. Isso cabe na rotina de vocês?",
      problemas: ["pergunta_sem_respostas_guiadas"],
      superficie: "demo",
    });
    expect(resposta).toContain("Comece pela transição.");
    expect(resposta).not.toContain("?");
    expect(auditar(resposta)).toEqual([]);
  });

  it("recupera Temas com portas reais quando a segunda saída ainda pergunta sem opções", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "**Um caminho**\n\nComece pela transição. Isso cabe na rotina?",
      problemas: ["pergunta_sem_respostas_guiadas"],
      superficie: "temas",
      portasTemas: ["Entender o que está por trás", "O que evitar", "Quero tudo"],
    });
    expect(resposta).toContain("[[OPCAO: Entender o que está por trás]]");
    expect(resposta).toContain("[[OPCAO: Quero tudo]]");
  });
});
