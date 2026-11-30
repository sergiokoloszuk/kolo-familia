import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
const estado = vi.hoisted(() => ({ resposta: {} as Record<string, unknown> }));
vi.mock("@/lib/ia/anthropic", () => ({ MODELS: { principal: "controlado" }, getAnthropicClient: () => ({ messages: { stream: () => ({ finalMessage: async () => ({ content: [{ type: "text", text: JSON.stringify(estado.resposta) }], usage: { input_tokens: 1, output_tokens: 1 } }) }) } }) }));
import { extrairAtualizacoes } from "./extrair";
const em = "2026-11-23T12:00:00Z", alvo = { family_account_id: "f", membro_atipico_id: "m" };
const executar = (texto: string) => extrairAtualizacoes({ transcript: texto, entradaNormalizada: texto, koloVivoResumo: "", via: "web_conversa", em, modo: "estrito", membro: { nome: "Mila", idade: 4, perfil: "TEA" }, fontes: [{ id: "msg1", alvo, papel: "familia", texto, em }] });
beforeEach(() => { vi.stubGlobal("fetch", async () => { throw new Error("Rede proibida nesta bancada"); }); });
afterEach(() => vi.unstubAllGlobals());
describe("C2 extrator canônico e notas ancoradas na mesma chamada", () => {
  it("adaptador legado transporta o fato completo sem recopiá-lo", async () => {
    const texto = "Ela gosta de trens";
    estado.resposta = { kolo_vivo: [{ camada: "camada1", campo: "como_e", subcampo: null, texto: "trens", operacao: "adicionar", citacao: texto, inferido: false }], conquista: null, desafio: null };
    const r = await executar(texto);
    expect(r.koloVivo[0].fato).toBe(r.fatos[0]);
    expect(r.koloVivo[0].fato).toMatchObject({ natureza: "relato", fonte: { id: "msg1", alvo, em } });
  });
  it("nota hipotética continua incerta; não vira conquista comprovada", async () => {
    const texto = "Talvez ele tenha melhorado";
    estado.resposta = { kolo_vivo: [], conquista: "melhorou", conquista_citacao: texto, desafio: null };
    const r = await executar(texto);
    expect(r.registros?.conquista).toMatchObject({ natureza: "hipotese", certeza: "incerta", fonte: { id: "msg1" } });
  });
  it("nota sem citação e nota de fala ausente não são ancoradas", async () => {
    estado.resposta = { kolo_vivo: [], conquista: "melhorou", desafio: "sono", desafio_citacao: "Dito apenas pela Ayla" };
    const r = await executar("Hoje estou cansada");
    expect(r.registros).toEqual({}); expect(r.conquista).toBe("melhorou");
  });
  it("relato efetivo tem fonte, natureza e certeza próprias", async () => {
    const texto = "Tentamos os cartões ontem";
    estado.resposta = { kolo_vivo: [], conquista: "tentamos cartões", conquista_citacao: texto };
    const r = await executar(texto);
    expect(r.registros?.conquista).toMatchObject({ natureza: "tentativa", certeza: "afirmada", temporalidade: "desconhecida" });
  });
});
