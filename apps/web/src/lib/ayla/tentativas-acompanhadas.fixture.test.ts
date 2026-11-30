import { describe, expect, it } from "vitest";
import {
  CORPUS_TENTATIVAS_ACOMPANHADAS,
  PERFIL_QA_JULIANA,
} from "./tentativas-acompanhadas.fixture";

describe("corpus de tentativas acompanhadas", () => {
  it("cobre as seis formas de conversa e o caminho separado de segurança", () => {
    expect(new Set(CORPUS_TENTATIVAS_ACOMPANHADAS.map((c) => c.formaEsperada))).toEqual(new Set(["entrega_direta", "ajuste_guiado", "comparacao_contextos", "artefato", "investigacao_minima", "acolher_antes_de_agir", "seguranca"]));
    expect(new Set(CORPUS_TENTATIVAS_ACOMPANHADAS.flatMap((c) => (c.retorno ? [c.retorno] : [])))).toEqual(new Set(["melhorou", "igual", "outra_sugestao"]));
  });

  it("traz pedido objetivo e sobrecarga como casos distintos", () => {
    const objetivo = CORPUS_TENTATIVAS_ACOMPANHADAS.find((c) => c.id === "rotina-objetiva");
    const sobrecarga = CORPUS_TENTATIVAS_ACOMPANHADAS.find((c) => c.id === "sobrecarga-explicita");
    expect(objetivo).toMatchObject({ formaEsperada: "entrega_direta", devePerguntar: false });
    expect(sobrecarga).toMatchObject({ formaEsperada: "acolher_antes_de_agir", devePerguntar: true });
  });

  it("usa Juliana somente como perfil QA e prende vazamento entre irmãos", () => {
    expect(PERFIL_QA_JULIANA.interesses).toEqual(["mapas", "metrô", "organizar objetos por cor"]);
    expect(PERFIL_QA_JULIANA.aversoes).toContain("massinha");
    expect(PERFIL_QA_JULIANA.apoiosQuePioram).toContain("muitas perguntas seguidas");

    const licao = CORPUS_TENTATIVAS_ACOMPANHADAS.find((c) => c.id === "juliana-licao");
    const travou = CORPUS_TENTATIVAS_ACOMPANHADAS.find((c) => c.id === "juliana-travou");
    const outra = CORPUS_TENTATIVAS_ACOMPANHADAS.find((c) => c.id === "juliana-outra-sugestao");
    expect(licao?.naoPode).toEqual(expect.arrayContaining(["dinossauros", "cozinha", "carrinho"]));
    expect(travou?.naoPode).toEqual(expect.arrayContaining(["ficou muito brava", "abraço", "toque"]));
    expect(outra).toMatchObject({ retorno: "outra_sugestao", formaEsperada: "ajuste_guiado" });
  });
});
