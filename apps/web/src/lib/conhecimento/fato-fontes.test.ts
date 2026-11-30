import { describe, it, expect } from "vitest";
import { avaliarFatos, type FonteFato } from "./fato";
const alvo = { family_account_id: "f", membro_atipico_id: "m" };
const em = "2026-11-23T12:00:00Z";
function avaliar(texto: string, papel: FonteFato["papel"] = "familia", inferido = false) {
  return avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor: "trens", operacao: "adicionar", citacao: texto, inferido }], temMembro: true, entradaNormalizada: texto, fontes: [{ id: "msg", alvo, papel, texto, em }], modo: "estrito", procedenciaBase: { via: "web_conversa", em } });
}
describe("C2 fonte não é contexto nem confirmação semântica", () => {
  it("Ayla não vira família mesmo com citação literal na entrada", () => { expect(avaliar("Ela gosta de trens", "ayla").aceitos).toEqual([]); });
  it("leitura ancorada continua Ayla", () => { expect(avaliar("Ela gosta de trens", "familia", true).aceitos[0]).toMatchObject({ natureza: "leitura", certeza: "incerta", procedencia: { por: "ayla" } }); });
  it("hipótese da família continua família incerta", () => { expect(avaliar("Talvez ela goste de trens").aceitos[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta", procedencia: { por: "familia" } }); });
  it("pergunta não é confirmação", () => { expect(avaliar("Será que ela gosta de trens?").aceitos).toEqual([]); });
  it.each([ ["Ayla disse que ele gosta de trens", "sugestao"], ["Vamos tentar os trens", "sugestao"], ["Tentamos os trens ontem", "tentativa"], ["Os trens ajudou ontem", "resultado"], ["Ela gosta de trens", "relato"] ])("natureza preservada: %s", (texto, natureza) => { expect(avaliar(texto).aceitos[0].natureza).toBe(natureza); });
});
