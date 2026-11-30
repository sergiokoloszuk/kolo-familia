import { describe, it, expect } from "vitest";
import { avaliarFatos, type FatoAceito, type FonteFato } from "@/lib/conhecimento/fato";
import { aplicarTextoCampo } from "./incorporar";
import { lerDominioConhecimento, reduzirContribuicoes, projetarDominioConhecimento, type ContextoEscritaConhecimento } from "./conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" };
const em = "2026-11-23T12:00:00Z";
const fonte = (texto = "Ela gosta de trens"): FonteFato => ({ id: "msg1", alvo, papel: "familia", texto, em });
const ctx = (f = fonte(), operacaoId = "op1"): ContextoEscritaConhecimento => ({ alvo, fontes: [f], instante: em, operacaoId });
function fato(texto = "Ela gosta de trens", valor = "trens"): FatoAceito {
  return avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor, operacao: "adicionar", citacao: texto }], temMembro: true, entradaNormalizada: texto, procedenciaBase: { via: "web_conversa", em }, fontes: [fonte(texto)], modo: "estrito" }).aceitos[0];
}
const ler = (json: unknown = {}) => lerDominioConhecimento(json, alvo, "como_e");
describe("C2 unidade canônica in-place", () => {
  it("legado conserva texto e coleções sem inventar origem/data", () => {
    const d = ler({ texto: "Ama gatos", interesses: ["trens"], atualizado_em: em });
    expect(d.base.interesses).toEqual(["trens"]);
    expect(d.conhecimento.contribuicoes[0]).toMatchObject({ natureza: "desconhecida", certeza: "desconhecida", fonte: null, registrado_em: null, confirmado_em: null });
    expect(projetarDominioConhecimento(d.conhecimento, aplicarTextoCampo)).toBe("Ama gatos");
  });
  it.each([{ versao: 2 }, { versao: 1, contribuicoes: [] }, "metadata inválida"])("rejeita versão malformada sem modificar domínio", (conhecimento) => {
    const json = { texto: "Preservar", conhecimento }; const antes = structuredClone(json);
    expect(() => ler(json)).toThrow(/incompatível/); expect(json).toEqual(antes);
  });
  it("releitura preserva origem, alvo e registro; confirmação não deriva da hora de registro", () => {
    const novo = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], ctx());
    const lido = ler({ texto: "projeção", conhecimento: novo });
    expect(lido.conhecimento.contribuicoes[0]).toMatchObject({ alvo, fonte: { id: "msg1", papel: "familia", em }, natureza: "relato", certeza: "afirmada", registrado_em: em, observado_em: null, confirmado_em: null });
    expect(projetarDominioConhecimento(novo, aplicarTextoCampo)).toContain("trens");
    expect(projetarDominioConhecimento(novo, aplicarTextoCampo)).not.toContain("msg1");
  });
  it("confirmação explícita vinculada à fonte difere de registro", () => {
    const novo = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], { ...ctx(), confirmacao: { fonteId: "msg1", em } });
    expect(novo.contribuicoes[0].confirmado_em).toBe(em);
  });
  it("talvez mantém hipótese familiar e não renova confirmação", () => {
    const t = "Talvez ela goste de trens";
    const novo = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato(t) }], { ...ctx(fonte(t)), confirmacao: { fonteId: "msg1", em } });
    expect(novo.contribuicoes[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null, procedencia: { por: "familia" } });
    expect(projetarDominioConhecimento(novo, aplicarTextoCampo)).toContain("não confirmada");
  });
  it("não aceita fonte do irmão nem fonte inexistente", () => {
    expect(() => reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], ctx({ ...fonte(), alvo: { ...alvo, membro_atipico_id: "irmao" } }))).toThrow(/Fonte/);
    expect(() => reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], { ...ctx(), fontes: [] })).toThrow(/Fonte/);
  });
  it("mesma família permite relato familiar em conversa com criança, sem transferir criança à contribuição", () => {
    const familiar = { family_account_id: "f", membro_atipico_id: null };
    const d = lerDominioConhecimento({}, familiar, "rotina");
    const f = { ...fato(), camada: "camada2" as const, campo: "rotina", habilidade_id: "rotina" };
    const novo = reduzirContribuicoes(d.conhecimento, [{ tipo: "registrar", fato: f }], { ...ctx(), alvo: familiar });
    expect(novo.contribuicoes[0].alvo.membro_atipico_id).toBeNull();
  });
  it("idempotência não adiciona revisão ou confirma data de novo", () => {
    const ops = [{ tipo: "registrar" as const, fato: fato() }];
    const novo = reduzirContribuicoes(ler().conhecimento, ops, ctx());
    expect(reduzirContribuicoes(novo, ops, { ...ctx(), instante: "2026-11-24T12:00:00Z" })).toBe(novo);
  });
  it("reescrita afirmada preserva contribuição substituída; hipótese não substitui", () => {
    const a = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], ctx());
    const texto = "Talvez ela goste de gatos";
    const b = reduzirContribuicoes(a, [{ tipo: "registrar", fato: { ...fato(texto, "gatos"), operacao: "reescrever" } }], ctx(fonte(texto), "op2"));
    expect(b.contribuicoes[0].estado).toBe("vigente");
    const t = "Ela gosta de gatos";
    const c = reduzirContribuicoes(b, [{ tipo: "registrar", fato: { ...fato(t, "gatos"), operacao: "reescrever" } }], ctx(fonte(t), "op3"));
    expect(c.contribuicoes[0].estado).toBe("substituido");
    expect(c.contribuicoes.at(-1)?.substitui_ids).toContain(c.contribuicoes[0].id);
  });
  it("retirada conserva evidência anterior e registra operação/fonte/data", () => {
    const a = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], ctx());
    const b = reduzirContribuicoes(a, [{ tipo: "retirar", id: a.contribuicoes[0].id }], ctx(fonte("Não gosta mais"), "op2"));
    expect(b.contribuicoes[0]).toMatchObject({ estado: "retirado", retirada: { operacao_id: "op2", em, fonte: { id: "msg1" } } });
    expect(projetarDominioConhecimento(b, aplicarTextoCampo)).toBe("");
  });
  it("limite rejeita payload sem truncar nem modificar o antes", () => {
    const d = ler().conhecimento; const antes = structuredClone(d);
    expect(() => reduzirContribuicoes(d, [{ tipo: "registrar", fato: { ...fato(), valor: "x".repeat(8001) } }], ctx())).toThrow();
    expect(d).toEqual(antes);
  });
  it("leitura legada sem mensagem identificável conserva natureza e não ganha autoria familiar", () => {
    const f = { ...fato(), fonte: undefined, inferido: true, procedencia: { ...fato().procedencia, por: "ayla" as const } };
    const novo = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: f }], { ...ctx(), fontes: [] });
    expect(novo.contribuicoes[0]).toMatchObject({ natureza: "leitura", certeza: "incerta", fonte: null, confirmado_em: null, procedencia: { por: "ayla", em } });
    expect(projetarDominioConhecimento(novo, aplicarTextoCampo)).toContain("Leitura da Ayla");
  });
  it("datas inválidas recusadas sem apagar estado anterior", () => {
    const antes = ler().conhecimento;
    expect(() => reduzirContribuicoes(antes, [{ tipo: "registrar", fato: { ...fato(), observado_em: "inválida" } }], ctx())).toThrow(/Data observada/);
    expect(() => reduzirContribuicoes(antes, [{ tipo: "registrar", fato: fato() }], ctx({ ...fonte(), em: "inválida" }))).toThrow();
    expect(antes.contribuicoes).toEqual([]);
  });
  it("tema pontual qualificado pelo chamador continua sugestão, sem confirmação", () => {
    const f = { ...fato("Quero uma história de trens"), natureza: "sugestao" as const };
    const novo = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: f }], { ...ctx(fonte("Quero uma história de trens")), confirmacao: { fonteId: "msg1", em } });
    expect(novo.contribuicoes[0]).toMatchObject({ natureza: "sugestao", confirmado_em: null });
  });
  it("mesmo valor em duas coleções possui IDs diferentes e reescrita não cruza área", () => {
    const f = fato(), ops = ["temas", "musicas"].map(colecao => ({ tipo: "registrar" as const, fato: { ...f, colecao: colecao as "temas" | "musicas" } }));
    const a = reduzirContribuicoes(ler().conhecimento, ops, ctx());
    expect(new Set(a.contribuicoes.map(c => c.id)).size).toBe(2);
    const texto = "Ela gosta de gatos";
    const b = reduzirContribuicoes(a, [{ tipo: "registrar", fato: { ...fato(texto, "gatos"), colecao: "temas", operacao: "reescrever" } }], ctx(fonte(texto), "op2"));
    expect(b.contribuicoes.find(c => c.colecao === "musicas")?.estado).toBe("vigente"); expect(b.contribuicoes[0].estado).toBe("substituido");
  });
  it("coleção forjada no envelope falha e legado sem coleção continua nullable", () => {
    expect(ler({ texto: "antigo" }).conhecimento.contribuicoes[0].colecao).toBeNull();
    const a = reduzirContribuicoes(ler().conhecimento, [{ tipo: "registrar", fato: fato() }], ctx());
    const json = { conhecimento: { ...a, contribuicoes: [{ ...a.contribuicoes[0], colecao: "qualquer_coisa" }] } };
    const antes = structuredClone(json); expect(() => ler(json)).toThrow(/incompatível/); expect(json).toEqual(antes);
  });
});
