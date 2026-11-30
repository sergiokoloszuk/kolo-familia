import { describe, expect, it } from "vitest";
import {
  blocoConhecimentoTematico,
  conhecimentoTematicoAtivo,
  secaoTematica,
  selecionarConhecimentoTematico,
  tipoDeEntregaTematica,
} from "./conhecimento-tematico";

describe("conhecimento temático — seleção curta e sem invenção", () => {
  it("encontra um recorte de comunicação para o gesto funcional", () => {
    const secao = secaoTematica("comunicacao", "Ele me puxa pela mão quando quer água");
    expect(secao?.tema).toBe("comunicacao");
    expect(secao?.conteudo.toLowerCase()).toContain("pux");
  });

  it("encontra alimentação, rotina e outros temas sem enviar o documento inteiro", () => {
    for (const [tema, relato] of [
      ["nutricional", "Ela só aceita alimentos crocantes e não prova banana"],
      ["rotina", "Ele não consegue parar de brincar e entrar no banho"],
      ["aprendizado", "Ela copia as letras mas não escreve sozinha"],
    ]) {
      const secao = secaoTematica(tema, relato);
      expect(secao?.tema, tema).toBe(tema);
      expect(secao?.conteudo.length, tema).toBeLessThan(1800);
    }
  });

  it.each([
    ["sensorial", "O barulho do chuveiro incomoda e ele tapa os ouvidos"],
    ["sono", "Ele acorda durante a noite e chama muitas vezes"],
    ["emocional", "Ela grita e bate quando precisa esperar"],
    ["socializacao", "Ele quer brincar mas não sabe como entrar no grupo"],
    ["imitacao", "Ela imita o som dos animais quando brincamos"],
    ["motor", "Ele tenta recortar mas não consegue coordenar a tesoura"],
    ["autonomia", "Ela precisa de ajuda para vestir a camiseta"],
    ["foco", "Ele não consegue começar a tarefa e fica distraído"],
  ])("%s encontra uma seção ligada à situação", (tema, relato) => {
    const secao = secaoTematica(tema, relato);
    expect(secao?.tema, `${tema}: ${secao?.id ?? "vazio"}`).toBe(tema);
  });

  it("não preenche silêncio com uma seção genérica ou de outra skill", () => {
    expect(secaoTematica("comunicacao", "oi")).toBeNull();
    expect(secaoTematica("skill_inexistente", "não responde a instruções")).toBeNull();
  });

  it("o pedido define a entrega; mera menção a história não cria uma", () => {
    expect(tipoDeEntregaTematica("Pode me dar uma receita de lanche?")).toBe("receita");
    expect(tipoDeEntregaTematica("Quero uma história sobre o dentista")).toBe("historia");
    expect(tipoDeEntregaTematica("Me dá uma brincadeira para hoje")).toBe("atividade");
    expect(tipoDeEntregaTematica("A história do banho foi difícil")).toBe("orientacao");
    expect(tipoDeEntregaTematica("Ele se irrita muito", true)).toBe("atividade");
  });

  it("o bloco pede entrega agora, sem prometer ilustração ou pressionar para comer", () => {
    const receita = selecionarConhecimentoTematico({
      tema: "nutricional",
      relato: "Quero uma receita com alimentos crocantes",
    });
    expect(blocoConhecimentoTematico(receita)).toContain("Não esconda ingredientes");
    const historia = selecionarConhecimentoTematico({
      tema: "emocional",
      relato: "Conte uma história sobre o que aconteceu depois da crise",
    });
    expect(blocoConhecimentoTematico(historia)).toContain("sem prometer ilustração");
  });

  it("a nova rota fica desligada sem ativação explícita e a allowlist é fechada", () => {
    const flag = process.env.KOLO_CONHECIMENTO_TEMATICO;
    const familias = process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS;
    try {
      delete process.env.KOLO_CONHECIMENTO_TEMATICO;
      delete process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS;
      expect(conhecimentoTematicoAtivo("familia-1")).toBe(false);
      process.env.KOLO_CONHECIMENTO_TEMATICO = "teste";
      expect(conhecimentoTematicoAtivo("familia-1")).toBe(false);
      process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS = "familia-2";
      expect(conhecimentoTematicoAtivo("familia-1")).toBe(false);
      expect(conhecimentoTematicoAtivo("familia-2")).toBe(true);
    } finally {
      if (flag === undefined) delete process.env.KOLO_CONHECIMENTO_TEMATICO;
      else process.env.KOLO_CONHECIMENTO_TEMATICO = flag;
      if (familias === undefined) delete process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS;
      else process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS = familias;
    }
  });

  it("sinal de risco alimentar impede que a resposta vire receita", () => {
    const caso = selecionarConhecimentoTematico({
      tema: "nutricional",
      relato: "Quero receita, mas ela engasga e perdeu peso",
    });
    expect(caso.entrega).toBe("orientacao");
  });
});
