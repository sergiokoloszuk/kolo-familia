import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { gerarParaPlano } from "./gerador";
import { conteudoDemonstrativo } from "./demonstracao";

const m = vi.hoisted(() => ({ contexto: vi.fn(), ctxChat: vi.fn(), skills: vi.fn(), seletor: vi.fn(), prompt: vi.fn(), modelo: vi.fn(), fronteira: vi.fn(), copia: vi.fn(), uso: vi.fn(), log:vi.fn() }));
vi.mock("@/lib/ia/engine", () => ({ montarContextoDeSecoes: m.contexto }));
vi.mock("@/lib/ia/context", () => ({ buildContext: m.ctxChat }));
vi.mock("@/lib/ia/router", () => ({ loadActiveSkills: m.skills, selecionarSkillsParaConversa: m.seletor }));
vi.mock("@/lib/ia/prompt", () => ({ assemblePrompt: m.prompt }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.modelo, MODELO_CONVERSA: { openai: "modelo-ficticio" } }));
vi.mock("@/lib/conducao/fronteiras", () => ({ fronteiraAtravessada: m.fronteira }));
vi.mock("@/lib/ia/validators", () => ({ validateAntiCopy: m.copia }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: m.uso }));
vi.mock("@/lib/log", () => ({logEvent:m.log,logServerError:async()=>{}}));
const relato = "Na hora de começar, quero entender o que ajuda.";
const input = { db: {} as SupabaseClient, auditoria: {} as SupabaseClient, familyId: "f1", membro: { id: "m1", nome: "Fictícia", cadastro: [] }, titulo: "Começar", relato };
beforeEach(() => {
  vi.resetAllMocks();
  m.contexto.mockResolvedValue({ ctx: { membroFoco: { id: "m1", diagnosticoRegistrado: null }, boasPraticas: [{ id: "fonte-sintetica" }] }, roteadas: [] });
  m.ctxChat.mockResolvedValue({ membroFoco: { id: "m1", diagnosticoRegistrado: null }, boasPraticas: [{ id: "fonte-sintetica" }] });
  m.skills.mockResolvedValue([{ name: "rotina" }]);m.seletor.mockReturnValue([{ name: "rotina" }]);
  m.prompt.mockReturnValue({ system: [{ text: "CORE EXISTENTE PRESERVADO" }], messages: [{ role: "user", content: "contexto sintético" }] });
  m.modelo.mockResolvedValue({ texto: JSON.stringify(conteudoDemonstrativo(relato)), tokensIn: 100, tokensOut: 50, provider: "openai", model: "modelo-ficticio", ms: 12 });
  m.fronteira.mockReturnValue(null); m.copia.mockReturnValue({ ok: true }); m.uso.mockResolvedValue(undefined);
});
describe("adaptador da Ayla V5.1 — transporte substituído, nenhum modelo real", () => {
  it("reutiliza contexto, prompt e provider, registrando origem interna das referências", async () => {
    const r = await gerarParaPlano(input);
    expect(r.conteudo?.estrategias).toHaveLength(2);
    expect(m.contexto).toHaveBeenCalledTimes(1); expect(m.modelo).toHaveBeenCalledTimes(1);
    expect(m.contexto.mock.calls[0][1]).toMatchObject({ familyId: "f1", membroAtipicoId: "m1" });
    expect(m.modelo.mock.calls[0][0].system).toContain("CORE EXISTENTE PRESERVADO");
    expect(m.uso.mock.calls[0][1]).toMatchObject({ meta: { referencias: ["fonte-sintetica"], aceita: true } });
  });
  it("contexto de outro membro impede chamada ao modelo", async () => {
    m.contexto.mockResolvedValue({ ctx: { membroFoco: { id: "m2" }, boasPraticas: [] }, roteadas: [] });
    await expect(gerarParaPlano(input)).rejects.toThrow(/membro/);
    expect(m.modelo).not.toHaveBeenCalled();
  });
  it("rejeita saída inválida e registra a chamada mesmo assim", async () => {
    m.modelo.mockResolvedValue({ texto: "não é JSON", tokensIn: 100, tokensOut: 10, provider: "openai", model: "modelo-ficticio", ms: 10 });
    await expect(gerarParaPlano(input)).rejects.toThrow(); expect(m.uso).toHaveBeenCalledTimes(1);
    expect(m.uso.mock.calls[0][1].meta).toMatchObject({aceita:false,motivo_rejeicao:"formato"});
  });
  it("proteção clínica não desaparece quando a biblioteca retorna vazia", async () => {
    m.contexto.mockResolvedValue({ ctx: { membroFoco: { id: "m1", diagnosticoRegistrado: null }, boasPraticas: [] }, roteadas: [] });
    m.fronteira.mockReturnValue({ nome: "clinica" });
    await expect(gerarParaPlano(input)).rejects.toThrow(/revista/);
    expect(m.uso.mock.calls[0][1].meta.aceita).toBe(false);
  });
  it("rejeita cópia extensa em vez de apresentar como conteúdo da Ayla", async () => {
    m.copia.mockReturnValue({ ok: false });
    await expect(gerarParaPlano(input)).rejects.toThrow(/fonte/);
    expect(m.uso.mock.calls[0][1].meta).toMatchObject({aceita:false,motivo_rejeicao:"copia"});
  });
  it("conversa recebe somente histórico fornecido no escopo e não gera plano", async () => {
    m.modelo.mockResolvedValue({ texto: "Vamos compreender essa tentativa.", tokensIn: 100, tokensOut: 10, provider: "openai", model: "modelo-ficticio", ms: 10 });
    const r = await gerarParaPlano({ ...input, conversa: [{ papel: "user", texto: "Não ajudou" }] });
    expect(r).toEqual({ texto: "Vamos compreender essa tentativa.", conteudo: null });
    expect(m.modelo.mock.calls[0][0].maxTokens).toBe(2048);
  });
  it("a fala atual, não o JSON da ficha, é o pedido principal do chat", async () => {
    m.modelo.mockResolvedValue({ texto: "Resposta fictícia.", tokensIn: 10, tokensOut: 10, provider: "openai", model: "modelo-ficticio", ms: 1 });
    await gerarParaPlano({ ...input, texto: "Hoje não tenho energia.", conversa: [{ papel: "user", texto: "Ontem tentei avisar." }, { papel: "assistant", texto: "Uma possibilidade." }] });
    const p=m.prompt.mock.calls[0][0];expect(p.userInput).toBe("Hoje não tenho energia.");
    expect(p.ctx.historico).toEqual([{papel:"user",conteudo:"Ontem tentei avisar."},{papel:"assistant",conteudo:"Uma possibilidade."}]);
    expect(m.ctxChat).toHaveBeenCalledTimes(1);expect(m.contexto).not.toHaveBeenCalled();expect(m.seletor).toHaveBeenCalledTimes(1);
  });
  it.each(["Agora ele desmaiou", "Ele não respira", "Está roxo agora"])("risco atual %s não chama roteador, BP ou modelo",async texto=>{
    // "Está roxo" é o fragmento de continuação aprovado, não inferência sem sujeito.
    const conversa: {papel:"assistant";texto:string}[]=texto.startsWith("Está roxo")?[{papel:"assistant",texto:"Ligue 192 (SAMU) agora."}]:[];
    const r=await gerarParaPlano({...input,texto,conversa});
    expect(r).toEqual({texto:"Ligue 192 (SAMU) agora.",conteudo:null});
    expect(m.modelo).not.toHaveBeenCalled();expect(m.contexto).not.toHaveBeenCalled();expect(m.ctxChat).not.toHaveBeenCalled();
  });
  it("padrão passado não é emergência e metadados de chamada/conversa acompanham o custo",async()=>{
    m.modelo.mockResolvedValue({texto:"Resposta fictícia.",tokensIn:10,tokensOut:10,provider:"openai",model:"modelo-ficticio",ms:1});
    await gerarParaPlano({...input,texto:"Quando se frustra, bate a cabeça. Não está acontecendo agora.",conversa:[],conversaId:"22222222-2222-4222-8222-222222222222",turnoId:"33333333-3333-4333-8333-333333333333",planoId:"44444444-4444-4444-8444-444444444444"});
    expect(m.modelo).toHaveBeenCalledTimes(1);
    expect(m.uso.mock.calls[0][1].meta).toMatchObject({conversa_id:"22222222-2222-4222-8222-222222222222",turno_id:"33333333-3333-4333-8333-333333333333",plano_id:"44444444-4444-4444-8444-444444444444"});
    expect(m.uso.mock.calls[0][1].meta.chamada_id).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(m.uso.mock.calls[0][1].meta)).not.toContain("bate a cabeça");
  });
});
