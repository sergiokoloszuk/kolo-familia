import { describe, expect, it, vi } from "vitest";
import { criarTransporteConversaPlano } from "./transporte-conversa";
const alvo = { familyId: "qa-familia", membroId: "qa-a", planoId: "qa-plano-a" };
const resposta = (turnoId: string) => ({ texto: "Resposta fictícia confirmada.", turnoId, conversaId: "qa-conversa", historico: [], persistido: true });
describe("Adaptador real de chat do Plano", () => {
  it("envia os IDs reais requeridos e não manda histórico do browser como autoridade", async () => {
    const conversar = vi.fn(async p => resposta(p.turnoId));
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId: () => "qa-turno-1" });
    const r = await t.conversar({ ...alvo, texto: "Mensagem fictícia" });
    expect(conversar).toHaveBeenCalledWith({ membroId: "qa-a", planoId: "qa-plano-a", conversaId: undefined, turnoId: "qa-turno-1", texto: "Mensagem fictícia" });
    expect(r.texto).toBe("Resposta fictícia confirmada.");
  });
  it("perda do retorno repete exatamente o mesmo UUID, não abre um segundo turno", async () => {
    const conversar = vi.fn().mockRejectedValueOnce(new Error("ACK perdido")).mockImplementationOnce(async p => resposta(p.turnoId));
    const novoId = vi.fn(() => "qa-turno-1");
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId });
    await expect(t.conversar({ ...alvo, texto: "Mesma mensagem" })).rejects.toThrow("ACK perdido");
    await t.conversar({ ...alvo, texto: "Mesma mensagem" });
    expect(novoId).toHaveBeenCalledTimes(1);
    expect(conversar.mock.calls[0][0]).toEqual(conversar.mock.calls[1][0]);
  });
  it("clique duplo simultâneo faz apenas uma chamada", async () => {
    const conversar = vi.fn(async p => resposta(p.turnoId));
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId: () => "qa-turno-1" });
    await Promise.all([t.conversar({ ...alvo, texto: "Olá" }), t.conversar({ ...alvo, texto: "Olá" })]);
    expect(conversar).toHaveBeenCalledTimes(1);
  });
  it("outro texto não reutiliza o ID de uma operação ainda sem confirmação", async () => {
    const conversar = vi.fn().mockRejectedValue(new Error("falha fictícia"));
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId: () => "qa-turno-1" });
    await expect(t.conversar({ ...alvo, texto: "Primeira" })).rejects.toThrow();
    await expect(t.conversar({ ...alvo, texto: "Outra" })).rejects.toThrow("mensagem anterior");
    expect(conversar).toHaveBeenCalledTimes(1);
  });
  it("retomada e próxima mensagem usam a conversa confirmada daquele plano", async () => {
    const carregar = vi.fn(async () => ({ conversaId: "qa-conversa-retomada", historico: [] }));
    const conversar = vi.fn(async p => resposta(p.turnoId));
    const t = criarTransporteConversaPlano({ conversar, carregar, novoId: () => "qa-turno-2" });
    await t.carregar(alvo); await t.conversar({ ...alvo, texto: "Continuação" });
    expect(conversar.mock.calls[0][0].conversaId).toBe("qa-conversa-retomada");
  });
  it("outro membro, plano ou família não herda conversa/UUID pendente", async () => {
    let n = 0;
    const conversar = vi.fn(async p => resposta(p.turnoId));
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId: () => `qa-turno-${++n}` });
    for (const p of [alvo, { ...alvo, membroId: "qa-b" }, { ...alvo, planoId: "qa-plano-b" }, { ...alvo, familyId: "qa-outra" }]) await t.conversar({ ...p, texto: "Olá" });
    expect(new Set(conversar.mock.calls.map(([p]) => p.turnoId)).size).toBe(4);
    expect(conversar.mock.calls.every(([p]) => p.conversaId === undefined)).toBe(true);
  });
  it("orientação sem gravação confirmada não assume conversa persistida", async () => {
    const conversar = vi.fn(async p => ({ ...resposta(p.turnoId), persistido: false, aviso: "Histórico não confirmado." }));
    const novoId = vi.fn(() => "qa-turno-1");
    const t = criarTransporteConversaPlano({ conversar, carregar: vi.fn(), novoId });
    expect((await t.conversar({ ...alvo, texto: "Cuidado atual" })).persistido).toBe(false);
    await t.conversar({ ...alvo, texto: "Cuidado atual" });
    expect(novoId).toHaveBeenCalledTimes(1); expect(conversar.mock.calls[1][0].conversaId).toBeUndefined();
  });
  it("resposta de outro turno não é aceita como confirmação", async () => {
    const t = criarTransporteConversaPlano({ conversar: async () => resposta("qa-outro-turno"), carregar: vi.fn(), novoId: () => "qa-turno-1" });
    await expect(t.conversar({ ...alvo, texto: "Olá" })).rejects.toThrow("não foi confirmada");
  });
});
