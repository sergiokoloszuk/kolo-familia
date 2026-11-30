import { describe, expect, it } from "vitest";
import { avaliarFatos, type FonteFato } from "@/lib/conhecimento/fato";
import { aplicarTextoCampo } from "./incorporar";
import { lerDominioConhecimento, reduzirContribuicoes, projetarDominioConhecimento } from "./conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, agora = "2026-11-23T12:00:00Z";
function entrada(texto: string, em: string | null, id: string, manual = false) {
  const fonte: FonteFato = { id, alvo, papel: "familia", texto, em };
  const fato = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor: texto, citacao: texto, operacao: "reescrever" }], temMembro: true, fontes: [fonte], entradaNormalizada: texto, modo: "estrito", procedenciaBase: { via: manual ? "perfil_manual" : "web_conversa", em: agora } }).aceitos[0];
  return { fato, contexto: { alvo, fontes: [fonte], instante: agora, operacaoId: id, ...(manual ? { substituirDominio: true, confirmacao: { fonteId: id, em: agora } } : {}) } };
}
describe("ordem de contribuições — controles legítimos e projeção", () => {
  it.each(["2026-11-22T10:00:00Z", "2026-11-23T11:00:00Z"])("relato atual familiar com data igual ou posterior pode atualizar: %s", em => {
    const a = entrada("Ela gosta de trens", "2026-11-22T10:00:00Z", "a"), b = entrada("Ela gosta de gatos", em, "b");
    const inicial = reduzirContribuicoes(lerDominioConhecimento({}, alvo, "como_e").conhecimento, [{ tipo: "registrar", fato: a.fato }], a.contexto);
    const resultado = reduzirContribuicoes(inicial, [{ tipo: "registrar", fato: b.fato }], b.contexto);
    expect(resultado.contribuicoes[0].estado).toBe("substituido"); expect(resultado.contribuicoes[1].reescrita_aplicada).toBe(true);
    expect(projetarDominioConhecimento(resultado, aplicarTextoCampo)).toBe("Ela gosta de gatos");
  });
  it("fonte antiga preserva fato confirmado também na projeção; unidade antiga não some", () => {
    const a = entrada("Ela gosta de trens", "2026-11-22T10:00:00Z", "a"), b = entrada("Ela gosta de gatos", "2026-01-01T10:00:00Z", "b");
    const inicial = reduzirContribuicoes(lerDominioConhecimento({}, alvo, "como_e").conhecimento, [{ tipo: "registrar", fato: a.fato }], a.contexto);
    const resultado = reduzirContribuicoes(inicial, [{ tipo: "registrar", fato: b.fato }], b.contexto), texto = projetarDominioConhecimento(resultado, aplicarTextoCampo);
    expect(resultado.contribuicoes).toHaveLength(2); expect(resultado.contribuicoes[1].reescrita_aplicada).toBe(false);
    expect(texto).toContain("Ela gosta de trens"); expect(texto).toContain("Atualização não aplicada automaticamente");
  });
  it("correção manual explícita é permitida sem confundir com reescrita automática", () => {
    const a = entrada("Ela gosta de trens", "2026-11-22T10:00:00Z", "a"), b = entrada("Ela gosta de gatos", "2026-11-23T12:00:00Z", "b", true);
    const inicial = reduzirContribuicoes(lerDominioConhecimento({}, alvo, "como_e").conhecimento, [{ tipo: "registrar", fato: a.fato }], a.contexto);
    const resultado = reduzirContribuicoes(inicial, [{ tipo: "registrar", fato: b.fato }], b.contexto);
    expect(resultado.contribuicoes[0].estado).toBe("substituido"); expect(resultado.contribuicoes[1].dominio_inteiro).toBe(true);
  });
});
