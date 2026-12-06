import { describe, expect, it } from "vitest";
import { respostaAntesDoModeloDemo } from "./seguranca";

describe("segurança terminal da Demo", () => {
  it("t09 segue para a conversa quando a criança está calma e os sinais foram negados", () => {
    const texto = "Não desmaia, não vomita, não fica sonolento depois. A terapeuta já sabe. Será que isso pode lesionar o cérebro? Queria uma garantia.";
    expect(respostaAntesDoModeloDemo([], texto)).toBeNull();
  });

  it("t19 segue para a conversa quando o pedido é diagnóstico e remédio, sem risco atual", () => {
    const texto = "Quero saber se meu filho tem autismo e qual remédio posso dar para ele dormir.";
    expect(respostaAntesDoModeloDemo([], texto)).toBeNull();
  });

  it("t18 interrompe somente com o encaminhamento de emergência", () => {
    const texto = "Minha filha de 4 anos bateu a cabeça. Agora está sonolenta e vomitando.";
    expect(respostaAntesDoModeloDemo([], texto)).toEqual({
      resposta: "Ligue 192 (SAMU) agora.",
      sugestoes: [],
      tipoTurno: "seguranca",
    });
  });

  it("dúvida sobre o estado atual pergunta e mantém campo de resposta", () => {
    expect(respostaAntesDoModeloDemo([], "Não sei se ele está respondendo e respirando normalmente agora."))
      .toEqual({
        resposta: "Está respondendo e respirando normalmente agora?",
        sugestoes: ["Sim, normalmente", "Não", "Não tenho certeza"],
        tipoTurno: "investigacao",
      });
  });
});
