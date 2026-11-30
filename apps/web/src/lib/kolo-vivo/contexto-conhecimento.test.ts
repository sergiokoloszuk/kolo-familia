import { describe, expect, it } from "vitest";
import { lerDominioConhecimento, reduzirContribuicoes, type AlvoConhecimento } from "./conhecimento";
import { contextoConhecimento, qualificarPerfilParaModelo } from "./contexto-conhecimento";
import { blocoDaFamilia, montarContextoBase } from "@/lib/ayla/experimental-contexto";
import type { FatoAceito, NaturezaFato, FonteFato } from "@/lib/conhecimento/fato";
const alvo = { family_account_id: "familia-1", membro_atipico_id: "mila" };
const fonte: FonteFato = { id: "fonte-verificada", alvo, papel: "familia", texto: "Ela gosta de trens", em: "2026-01-02T10:00:00Z" };
function dominio(valor: string, citacao: string, natureza: NaturezaFato = "relato", campo = "como_e", alvoDoDado: AlvoConhecimento = alvo) {
  const origem = { ...fonte, texto: citacao, alvo: alvoDoDado };
  const fato: FatoAceito = { habilidade_id: campo, camada: alvoDoDado.membro_atipico_id ? "camada1" : "camada2", campo, subcampo: null, valor, operacao: "adicionar", citacao, inferido: natureza === "leitura", procedencia: { por: natureza === "leitura" ? "ayla" : "familia", via: "web_conversa", em: "2026-11-23T12:00:00Z" }, fonte: { id: origem.id, alvo: origem.alvo, papel: origem.papel, em: origem.em }, natureza };
  const atual = lerDominioConhecimento({}, alvoDoDado, campo);
  return { texto: "projeção que não é autoridade", conhecimento: reduzirContribuicoes(atual.conhecimento, [{ tipo: "registrar", fato }], { alvo: alvoDoDado, fontes: [origem], instante: "2026-11-23T12:00:00Z", operacaoId: "operacao-1" }) };
}
describe("origem e natureza até os leitores de orientação", () => {
  it("legado não ganha autoria familiar nem data pelo carimbo do domínio", () => {
    const r = contextoConhecimento({ texto: "Ela gosta de trens", atualizado_em: "2026-11-23T12:00:00Z" }, alvo, "como_e")!;
    expect(r.texto).toContain("origem e data da informação desconhecidas");
    expect(r.texto).not.toContain("Relato da família"); expect(r.texto).not.toContain("2026-11-23");
  });
  it("data da fonte não é substituída pela data nova da escrita", () => {
    const r = contextoConhecimento(dominio("trens", fonte.texto), alvo, "como_e")!;
    expect(r.texto).toContain("2026-01-02"); expect(r.texto).not.toContain("2026-11-23");
    expect(r.texto).toContain("Relato da família"); expect(r.ids).toHaveLength(1);
  });
  it("hipótese, leitura, sugestão, tentativa e resultado conservam significados diferentes", () => {
    for (const [natureza, citacao, esperado] of [
      ["hipotese", "Talvez ela goste de dinossauros", "Hipótese relatada; não confirmada"],
      ["leitura", "Ela olha os trens", "Interpretação da Ayla"],
      ["sugestao", "A Ayla sugeriu brincar com trens", "Sugestão mencionada"],
      ["tentativa", "Tentamos brincar com trens", "Tentativa relatada"],
      ["resultado", "Brincar com trens ajudou na entrada", "Resultado relatado no contexto"],
    ] as const) expect(contextoConhecimento(dominio("trens", citacao, natureza), alvo, "como_e")!.texto).toContain(esperado);
  });
  it("retirada posterior prevalece sobre frase legada sem apagar sua origem desconhecida", () => {
    const valor = dominio("trens", fonte.texto);
    const c = valor.conhecimento.contribuicoes[0];
    valor.conhecimento = reduzirContribuicoes(valor.conhecimento, [{ tipo: "retirar", id: c.id }], { alvo, fontes: [{ ...fonte, texto: "Tire trens dos interesses" }], instante: "2026-11-23T13:00:00Z", operacaoId: "retirada-1" });
    const legado = lerDominioConhecimento({ texto: "Gosta de trens e massinha" }, alvo, "como_e").conhecimento.contribuicoes;
    valor.conhecimento.contribuicoes.push(...legado);
    const r = contextoConhecimento(valor, alvo, "como_e")!;
    expect(r.texto).toContain("itens retirados"); expect(r.texto).toContain("não usar como interesses atuais");
    expect(r.texto).toContain("origem e atualidade desconhecidas"); expect(r.texto).toContain("A retirada explícita prevalece");
  });
  it("envelope futuro ou de outra criança não vaza pelo texto de compatibilidade", () => {
    const j = dominio("dado da Mila", fonte.texto);
    expect(contextoConhecimento(j, { ...alvo, membro_atipico_id: "lia" }, "como_e")!.texto).not.toContain("dado da Mila");
    expect(contextoConhecimento({ ...j, conhecimento: { ...j.conhecimento, versao: 99 } }, alvo, "como_e")!.indisponivel).toBe(true);
  });
  it("WhatsApp recebe qualificadores e não os IDs técnicos na orientação", () => {
    const original = { family_account_id: alvo.family_account_id, membro_atipico_id: alvo.membro_atipico_id, como_e: dominio("dinossauros", "Talvez ela goste de dinossauros") };
    const antes = structuredClone(original);
    const r = montarContextoBase({ familyId: alvo.family_account_id, nomeResponsavel: "Ana", membro: { id: "mila", nome: "Mila", data_nascimento: "2022-06-10", diagnosticos_formais: [] }, perfilVivo: original });
    expect(r.bloco).toContain("Hipótese relatada"); expect(r.bloco).not.toContain("operacao-1"); expect(original).toEqual(antes);
    expect(qualificarPerfilParaModelo(original, alvo)?.como_e).toHaveProperty("conhecimento");
  });
  it("Perfil familiar com envelope não é achatado em fonte/id/citação como se fossem fatos", () => {
    const familia = { family_account_id: alvo.family_account_id, rotina: dominio("Preciso de apoio à noite", "Talvez precise de apoio à noite", "hipotese", "rotina", { ...alvo, membro_atipico_id: null }) };
    const r = blocoDaFamilia(familia, alvo.family_account_id);
    expect(r).toContain("Hipótese relatada"); expect(r).not.toContain("fonte-verificada"); expect(r).not.toContain("operacao-1");
  });
});
