import { describe, expect, it } from "vitest";
import { blocoDeExemplosRepetidos } from "./memoria-exemplos";

const falas = [
  { direcao: "outbound", texto: "Compre uva-passa no mercado", membro_atipico_id: "manu" },
  { direcao: "outbound", texto: "Faça a brincadeira usando uva passa", membro_atipico_id: "manu" },
  { direcao: "outbound", texto: "O Mario prefere outro lanche", membro_atipico_id: "mario" },
];

describe("exemplos do Perfil já repetidos pela Ayla", () => {
  const base = { textoDoPerfil: "Adora uva passa. Gosta de Lego.", interesses: ["cozinha"], falasRecentes: falas, membroId: "manu" };
  it("sinaliza repetição de passas sem apagar a preferência", () => {
    const bloco = blocoDeExemplosRepetidos({ ...base, pedidoAtual: "Quero outra sobremesa" });
    expect(bloco).toContain("uva passa");
    expect(bloco).toContain("São gostos reais");
  });
  it("não bloqueia o exemplo pedido expressamente pela família", () => {
    expect(blocoDeExemplosRepetidos({ ...base, pedidoAtual: "Ela pediu uva passa hoje" })).toBe("");
  });
  it("não transporta respostas do irmão", () => {
    expect(blocoDeExemplosRepetidos({ ...base, falasRecentes: falas.slice(2), pedidoAtual: "Quero lanche" })).toBe("");
  });
});
