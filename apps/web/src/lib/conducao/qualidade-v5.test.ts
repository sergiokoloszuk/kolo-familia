import { describe, expect, it } from "vitest";
import {
  instrucaoReformularQualidadeV5,
  normalizarMarcacaoV5,
  problemasQualidadeRespostaV5,
  recuperarRespostaQualidadeV5,
} from "./qualidade-v5";

const auditarTemas = (resposta: string, sugestoes: string[] = []) =>
  problemasQualidadeRespostaV5({
    resposta,
    investigacao: false,
    sugestoes,
    audioDisponivel: true,
    permitirPerguntaComOpcoes: true,
  });

describe("portão editorial v5 compartilhado", () => {
  it("rejeita absolvição automática, escala numérica e marcação quebrada", () => {
    const problemas = auditarTemas(
      "Você não está fazendo nada errado. De 0 a 10, quanto ajudou? ****",
    );
    expect(problemas).toEqual(expect.arrayContaining([
      "absolvicao_automatica",
      "escala_numerica",
      "marcador_negrito_vazio",
    ]));
  });

  it("não confunde reenquadramento com absolvição quando a frase é explicitamente evitada", () => {
    expect(auditarTemas("Evite dizer: não é culpa sua. Traga outra forma de ver.")).not.toContain(
      "absolvicao_automatica",
    );
  });

  it("nos Temas aceita pergunta somente quando há pelo menos duas respostas guiadas", () => {
    expect(auditarTemas("O que aconteceu antes da crise?")).toContain(
      "pergunta_sem_respostas_guiadas",
    );
    expect(auditarTemas("O que aconteceu antes da crise?", ["Mudou a atividade", "Recebeu um não"]))
      .not.toContain("pergunta_sem_respostas_guiadas");
  });

  it("limita Temas a uma pergunta sem remover as portas estruturadas", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "O que aconteceu antes? O que veio logo depois?\n\n[[OPCAO: Mudou a atividade]]\n[[OPCAO: Recebeu um não]]",
      problemas: ["multiplas_perguntas"],
      superficie: "temas",
      portasTemas: ["Mudou a atividade", "Recebeu um não"],
    });
    expect(resposta.match(/\?/gu)).toHaveLength(1);
    expect(resposta).toContain("[[OPCAO: Mudou a atividade]]");
    expect(resposta).toContain("[[OPCAO: Recebeu um não]]");
  });

  it("ignora perguntas que são falas literais para a família usar", () => {
    expect(auditarTemas('> “Você quer que eu fique perto ou espere ali?”')).toEqual([]);
  });

  it("respeita a capacidade real de áudio de cada superfície", () => {
    expect(auditarTemas("Se quiser, pode responder por áudio.")).not.toContain(
      "oferta_audio_indisponivel",
    );
    expect(problemasQualidadeRespostaV5({
      resposta: "Se quiser, pode responder por áudio.",
      investigacao: false,
      sugestoes: [],
      audioDisponivel: false,
      permitirPerguntaComOpcoes: false,
    })).toContain("oferta_audio_indisponivel");
  });

  it("gera instrução adequada ao transporte sem levar JSON da Demo aos Temas", () => {
    const temas = instrucaoReformularQualidadeV5({
      problemas: ["pergunta_sem_respostas_guiadas"],
      superficie: "temas",
    });
    const demo = instrucaoReformularQualidadeV5({
      problemas: ["pergunta_sem_respostas_guiadas"],
      superficie: "demo",
    });
    expect(temas).toContain("[[OPCAO: ...]]");
    expect(temas).toContain("Retorne somente o Markdown");
    expect(temas).not.toContain("mesmo JSON");
    expect(demo).toContain("Retorne o mesmo JSON");
  });

  it("normaliza apenas marcação residual, sem reescrever a orientação", () => {
    expect(normalizarMarcacaoV5("**Título**Texto útil. ****")).toBe(
      "**Título**\n\nTexto útil.",
    );
  });

  it("repara fala em negrito atravessando parágrafo e preserva todas as palavras", () => {
    const quebrada = '**“Não vou deixar você me morder.\n\nVou me afastar; conversamos quando estiver seguro.”**';
    expect(auditarTemas(quebrada)).toContain("negrito_atravessa_paragrafo");
    expect(normalizarMarcacaoV5(quebrada)).toBe(
      '**“Não vou deixar você me morder. Vou me afastar; conversamos quando estiver seguro.”**',
    );
  });

  it("remove marcador órfão e converte marcações alternativas sem alterar o texto", () => {
    expect(normalizarMarcacaoV5("**Fala sem fecho\n__forte__ _leve_ ~~riscado~~ \\nFim"))
      .toBe("Fala sem fecho\n**forte** *leve* riscado \nFim");
  });
});
