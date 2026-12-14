import { describe, expect, it } from "vitest";
import {
  garantirAcolhimentoMedicacaoDemo,
  normalizarMarcacaoDemo,
  problemasQualidadeRespostaDemo,
  problemasQualidadeResumoDemo,
  normalizarResumoFinalDemo,
  recuperarTurnoQualidadeDemo,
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

  it("não confunde dois blocos válidos de negrito com negrito atravessando parágrafo", () => {
    const resposta = `A transição parece pesar no instante de parar.\n\n**Um começo previsível**\n\n1. **Mostre o fim.** Diga o que termina e o que vem depois.\n\n2. **Dê uma fala curta.** “Mais uma vez e guardamos.”`;
    expect(auditar(resposta)).not.toContain("negrito_atravessa_paragrafo");
  });

  it("mantém uma fala entre aspas no mesmo parágrafo", () => {
    const quebrada = `Diga: “Eu não vou comprar isso hoje.\n\nPode escolher: ficar perto de mim ou segurar o carrinho.”`;
    expect(normalizarMarcacaoDemo(quebrada)).toBe(
      "Diga: “Eu não vou comprar isso hoje. Pode escolher: ficar perto de mim ou segurar o carrinho.”",
    );
  });

  it("acolhe antes do limite quando a Demo fala de medicação", () => {
    const resposta = garantirAcolhimentoMedicacaoDemo({
      relato: "O médico aumentou a dose e ele ficou agitado.",
      resposta: "Não aumente a dose por conta própria. Fale com quem prescreveu.",
    });
    expect(resposta).toMatch(/^Entendo como é delicado/iu);
    expect(resposta.indexOf("Entendo")).toBeLessThan(resposta.indexOf("Não aumente"));
  });

  it("acolhe o caso real mesmo quando uma avaliação clínica vem antes da proibição", () => {
    const original = "A agitação continuar na escola merece ser investigada, mas não aumente a dose nem dê outro remédio por conta própria. O próximo passo mais seguro é anotar por alguns dias e levar uma mensagem pronta ao neuro.";
    const resposta = garantirAcolhimentoMedicacaoDemo({
      relato: "Lucas continua agitado na escola mesmo com a medicação e a consulta ainda vai demorar.",
      resposta: original,
    });
    expect(resposta).toMatch(/^Entendo como é delicado/iu);
    expect(resposta).toContain(original);
    expect(resposta.indexOf("Entendo")).toBeLessThan(resposta.indexOf("não aumente"));
  });

  it("não duplica acolhimento que já veio antes do limite", () => {
    const original = "Entendo a preocupação com a agitação do Lucas na escola. Não aumente a dose por conta própria.";
    expect(garantirAcolhimentoMedicacaoDemo({
      relato: "Ele usa medicação.",
      resposta: original,
    })).toBe(original);
  });

  it("não altera limite fora de tema de medicação", () => {
    expect(garantirAcolhimentoMedicacaoDemo({
      relato: "Ele não quer guardar o tablet.",
      resposta: "Não aumente o tom de voz. Mostre o próximo passo.",
    })).toBe("Não aumente o tom de voz. Mostre o próximo passo.");
  });

  it("continua rejeitando negrito que realmente atravessa a quebra de parágrafo", () => {
    expect(auditar("**Uma fala que abriu\n\ne só fechou depois**"))
      .toContain("negrito_atravessa_paragrafo");
  });

  it("exige 2 ou 3 respostas quando o turno é investigação", () => {
    expect(auditar("Quando costuma acontecer?", "investigacao", ["À noite"]))
      .toContain("investigacao_sem_respostas_guiadas");
    expect(auditar("Quando costuma acontecer?", "investigacao", ["À noite", "De manhã"]))
      .not.toContain("investigacao_sem_respostas_guiadas");
  });

  it("exige somente uma pergunta factual por resposta de investigação", () => {
    expect(auditar("Quando isso acontece? O que ela faz logo depois?", "investigacao", ["Antes", "Durante"]))
      .toContain("multiplas_perguntas");
  });

  it("a rede final mantém só a primeira pergunta quando a reformulação ainda devolve duas", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "**Para entender a cena**\n\nQuando isso acontece? O que ela faz logo depois?",
      problemas: ["multiplas_perguntas"],
      superficie: "demo",
    });
    expect(resposta.match(/\?/gu)).toHaveLength(1);
  });

  it("a rede final remove a pergunta que ficou sem respostas guiadas", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "**Um começo**\n\nObserve a passagem. Quando isso acontece?",
      problemas: ["investigacao_sem_respostas_guiadas"],
      superficie: "demo",
    });
    expect(resposta).toContain("Observe a passagem.");
    expect(resposta).not.toContain("?");
  });

  it("devolve investigação sem botões para as portas determinísticas sem lançar erro", () => {
    const turno = recuperarTurnoQualidadeDemo({
      resposta: "**Um começo**\n\nObserve a passagem. Quando isso acontece?",
      tipoTurno: "investigacao",
      sugestoes: [],
    }, ["investigacao_sem_respostas_guiadas"]);
    expect(turno).toMatchObject({ tipoTurno: "orientacao", sugestoes: [] });
    expect(auditar(turno.resposta, "orientacao", turno.sugestoes)).toEqual([]);
  });

  it("reescreve o nome da responsável em segunda pessoa no resumo", () => {
    expect(normalizarResumoFinalDemo("Eliane trouxe a dificuldade da transição.", "Eliane Souza"))
      .toBe("Você trouxe a dificuldade da transição.");
  });

  it("remove uma frase longa repetida do resumo sem apagar as demais", () => {
    const frase = "A música escolhida por Sofia ajuda a tornar a transição previsível.";
    const resumo = normalizarResumoFinalDemo(`${frase} ${frase}\n\n- Testar o aviso antes da troca.`, "Eliane");
    expect(resumo.match(/A música escolhida por Sofia/gu)).toHaveLength(1);
    expect(resumo).toContain("Testar o aviso antes da troca.");
  });

  it("varia a abertura de tópicos consecutivos no resumo", () => {
    const resumo = normalizarResumoFinalDemo(
      "- Você trouxe que Bia demora a desacelerar.\n\n- Você trouxe que a música ajuda na transição.\n\n- Você trouxe que ela aceita melhor um aviso curto.\n\n- Ficou como caminho testar esse aviso.",
      "Eliane",
    );
    expect(resumo).toContain("- Você trouxe que Bia demora a desacelerar.");
    expect(resumo).toContain("- Também apareceu que a música ajuda na transição.");
    expect(resumo).toContain("- Você também contou que ela aceita melhor um aviso curto.");
    expect(resumo.match(/Você trouxe que/gu)).toHaveLength(1);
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

  it("não deixa fragmento de pontuação quando remove uma pergunta editorial", () => {
    const resposta = recuperarRespostaQualidadeV5({
      resposta: "**O que observar**\n\nEm que momento ele joga? —, para onde o tablet foi e o que aconteceu depois.\n\nAfaste o aparelho e fale pouco.",
      problemas: ["pergunta_sem_respostas_guiadas"],
      superficie: "demo",
    });
    expect(resposta).not.toContain("—,");
    expect(resposta).toContain("Afaste o aparelho e fale pouco.");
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
