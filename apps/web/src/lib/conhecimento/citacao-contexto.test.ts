import { describe, it, expect } from "vitest";
import { avaliarFatos, resolverRegistroAncorado, qualificarFonteFato, type FatoAceito, type FonteFato } from "./fato";
import { lerDominioConhecimento, reduzirContribuicoes } from "@/lib/kolo-vivo/conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, em = "2026-11-23T12:00:00Z";
const fonte = (texto: string): FonteFato => ({ id: "msg", alvo, papel: "familia", texto, em });
function avaliar(texto: string, citacao: string, valor = citacao) {
  return avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor, operacao: "adicionar", citacao, inferido: false }], temMembro: true, entradaNormalizada: texto, fontes: [fonte(texto)], modo: "estrito", procedenciaBase: { via: "web_conversa", em } });
}
function gravar(texto: string, f: FatoAceito) {
  return reduzirContribuicoes(lerDominioConhecimento({}, alvo, "como_e").conhecimento, [{ tipo: "registrar", fato: f }], { alvo, fontes: [fonte(texto)], instante: em, operacaoId: "op", confirmacao: { fonteId: "msg", em } });
}
describe("C2 fragmento não apaga qualificadores da cláusula-fonte", () => {
  it("hipótese fora do fragmento sobrevive ao avaliador, persistência e nota", () => {
    const texto = "Talvez ela goste de dinossauros", r = avaliar(texto, "dinossauros");
    expect(r.aceitos[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta", citacao_contexto: texto });
    expect(gravar(texto, r.aceitos[0]).contribuicoes[0]).toMatchObject({ natureza: "hipotese", confirmado_em: null, citacao_contexto: texto });
    expect(resolverRegistroAncorado("Gosta de dinossauros", "dinossauros", [fonte(texto)])).toMatchObject({ natureza: "hipotese", certeza: "incerta" });
  });
  it("atribuição Ayla omitida pelo fragmento mantém sugestão", () => {
    const texto = "A Ayla disse que ela gosta de trens", f = avaliar(texto, "ela gosta de trens").aceitos[0];
    expect(f.natureza).toBe("sugestao"); expect(gravar(texto, f).contribuicoes[0].confirmado_em).toBeNull();
    expect(resolverRegistroAncorado("Ela gosta de trens", "ela gosta de trens", [fonte(texto)])?.natureza).toBe("sugestao");
  });
  it("pergunta com citação sem interrogação não confirma", () => {
    const texto = "Será que ela gosta de trens?";
    expect(avaliar(texto, "ela gosta de trens").aceitos).toEqual([]);
    expect(resolverRegistroAncorado("Gosta de trens", "ela gosta de trens", [fonte(texto)])).toBeNull();
  });
  it("não-testou não vira execução positiva no fragmento, no valor ou na nota", () => {
    const texto = "Ainda não testei os cartões", r = avaliar(texto, "testei os cartões");
    expect(r.aceitos).toEqual([]); expect(r.rejeitados[0].motivo).toBe("sentido_incompativel_com_fonte");
    expect(resolverRegistroAncorado("Testei os cartões", "testei os cartões", [fonte(texto)])).toBeNull();
    const f = avaliar(texto, "cartões", "Ainda não testei os cartões").aceitos[0];
    expect(f.natureza).toBe("relato"); expect(gravar(texto, f).contribuicoes[0].valor).toContain("não testei");
  });
  it("reducer revalida fato que veio pré-classificado afirmativo de fora", () => {
    const afirmativo = avaliar("Ela gosta de trens", "trens").aceitos[0];
    const texto = "Talvez ela goste de trens";
    expect(gravar(texto, afirmativo).contribuicoes[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null });
  });
  it("controle: nova afirmação não herda hipótese/antiguidade de outra cláusula", () => {
    const texto = "Antes gostava de animais; talvez goste de dinossauros; agora ela gosta de trens";
    expect(avaliar(texto, "animais").aceitos[0].temporalidade).toBe("historica");
    expect(avaliar(texto, "dinossauros").aceitos[0].natureza).toBe("hipotese");
    expect(avaliar(texto, "ela gosta de trens").aceitos[0]).toMatchObject({ natureza: "relato", certeza: "afirmada", temporalidade: "atual" });
  });
  it("controle: negativa/tentativa de outra cláusula não bloqueia ação efetiva", () => {
    const texto = "Ainda não testei cartões, mas testamos os trens";
    expect(avaliar(texto, "testamos os trens").aceitos[0].natureza).toBe("tentativa");
  });
  it("controle: vírgula antes de talvez não contamina afirmação anterior", () => {
    const texto = "Ela gosta de trens, talvez goste de animais";
    expect(avaliar(texto, "gosta de trens").aceitos[0].natureza).toBe("relato");
    expect(avaliar(texto, "animais").aceitos[0].natureza).toBe("hipotese");
  });
  it("mesma palavra em cláusulas conflitantes exige citação mais precisa", () => {
    const texto = "Antes gostava de trens; agora talvez goste de trens";
    expect(avaliar(texto, "trens").aceitos).toEqual([]);
  });
  it("coleção fornecida pelo servidor desambigua valor igual em duas listas", () => {
    const texto = "temas: trens\nmusicas: trens";
    expect(qualificarFonteFato("trens", false, true, texto, "temas")).toMatchObject({ ambigua: false, clausula: "temas: trens" });
    expect(qualificarFonteFato("trens", false, true, texto, "musicas")).toMatchObject({ ambigua: false, clausula: "musicas: trens" });
  });
});
