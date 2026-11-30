import { describe, it, expect } from "vitest";
import { avaliarFatos, type FonteFato } from "@/lib/conhecimento/fato";
import { lerDominioConhecimento, reduzirContribuicoes } from "./conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, agora = "2026-11-23T12:00:00Z";
function registrar(texto: string, valor: string, em: string | null, id: string) {
  const fonte: FonteFato = { id, texto, em, alvo, papel: "familia" };
  const fato = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor, citacao: texto, operacao: "reescrever" }], temMembro: true, fontes: [fonte], entradaNormalizada: texto, modo: "estrito", procedenciaBase: { via: "web_conversa", em: agora } }).aceitos[0];
  return { fato, ctx: { alvo, fontes: [fonte], instante: agora, operacaoId: id, confirmacao: { fonteId: id, em: agora } } };
}
describe("fonte fraca/antiga não reescreve confirmação atual automaticamente", () => {
  it.each([
    ["Ela gosta de dinossauros", "2026-01-01T10:00:00Z"],
    ["Antes ela gostava de dinossauros", "2026-11-23T11:00:00Z"],
    ["Ela gosta de dinossauros", null],
  ])("preserva confirmado recente diante de %s em %s", (texto, em) => {
    const inicial = registrar("Ela gosta de trens", "trens", "2026-11-22T10:00:00Z", "nova");
    const a = reduzirContribuicoes(lerDominioConhecimento({}, alvo, "como_e").conhecimento, [{ tipo: "registrar", fato: inicial.fato }], inicial.ctx);
    const antiga = registrar(texto, "dinossauros", em, "fraca");
    const b = reduzirContribuicoes(a, [{ tipo: "registrar", fato: antiga.fato }], antiga.ctx);
    expect(b.contribuicoes[0].estado).toBe("vigente");
    expect(b.contribuicoes[0].confirmado_em).toBe(agora);
  });
});
