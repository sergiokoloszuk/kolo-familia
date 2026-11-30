import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
import { gerarParaPlano } from "./gerador";
import { conteudoDemonstrativo } from "./demonstracao";

const m = vi.hoisted(() => ({ contexto: vi.fn(), ctxChat: vi.fn(), skills: vi.fn(), seletor: vi.fn(), prompt: vi.fn(), modelo: vi.fn(), fronteira: vi.fn(), copia: vi.fn(), uso: vi.fn(), log: vi.fn() }));
vi.mock("@/lib/ia/engine", () => ({ montarContextoDeSecoes: m.contexto }));
vi.mock("@/lib/ia/context", () => ({ buildContext: m.ctxChat }));
vi.mock("@/lib/ia/router", () => ({ loadActiveSkills: m.skills, selecionarSkillsParaConversa: m.seletor }));
vi.mock("@/lib/ia/prompt", () => ({ assemblePrompt: m.prompt }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.modelo, providerConversacionalParaFamilia: () => "anthropic", MODELO_CONVERSA: { openai: "base-qa", anthropic: "candidata-qa" } }));
vi.mock("@/lib/conducao/fronteiras", () => ({ fronteiraAtravessada: m.fronteira }));
vi.mock("@/lib/ia/validators", () => ({ validateAntiCopy: m.copia }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: m.uso }));
vi.mock("@/lib/log", () => ({ logEvent: m.log }));
const F = "11111111-1111-4111-8111-111111111111", A = "22222222-2222-4222-8222-222222222222";
let db: BancoMemoria;
const retorno = (texto: string) => ({ texto, provider: "anthropic", model: "candidata-qa", tokensIn: 20, tokensOut: 10, ms: 4 });
const entrada = (texto = "Quero compreender a rotina.") => ({ db: db.cliente(), auditoria: db.cliente(), familyId: F, membro: { id: A, nome: "Criança QA", cadastro: [] }, titulo: "Rotina", relato: "O início da rotina está difícil.", conversa: [] as { papel: "user" | "assistant"; texto: string }[], texto });
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("AYLA_WEB_CANDIDATA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", F);
  db = new BancoMemoria();
  const ctx = { membroFoco: { id: A, diagnosticoRegistrado: null }, boasPraticas: [{ id: "BP-QA" }], historico: [] };
  m.contexto.mockResolvedValue({ ctx, roteadas: [{ skill: { name: "rotina" } }] }); m.ctxChat.mockResolvedValue(ctx);
  m.skills.mockResolvedValue([{ name: "rotina" }]); m.seletor.mockReturnValue([{ name: "rotina" }]);
  m.prompt.mockImplementation(({ ctx, userInput }) => ({ system: [{ text: nucleoConducao() }], messages: [...ctx.historico.map((h: { papel: string; conteudo: string }) => ({ role: h.papel, content: h.conteudo })), { role: "user", content: userInput }] }));
  m.modelo.mockResolvedValue(retorno("Você prefere que eu ajude a escolher um começo menor?"));
  m.fronteira.mockReturnValue(null); m.copia.mockReturnValue({ ok: true }); m.uso.mockResolvedValue(undefined); m.log.mockResolvedValue(undefined);
});
afterEach(() => vi.unstubAllEnvs());
describe("gerador Plano candidata — laboratório sem modelo/banco reais", () => {
  it("risco atual da própria mãe não chega a contexto, skills ou modelo", async () => {
    const r = await gerarParaPlano(entrada("Estou pensando em me matar agora."));
    expect(r).toEqual({ texto: "Ligue 188 (CVV) agora.", conteudo: null });
    expect(m.skills).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(m.uso).not.toHaveBeenCalled();
  });
  it.each(["flag", "familia"])("%s desautorizada preserva OpenAI e não injeta candidata", async gate => {
    if (gate === "flag") vi.stubEnv("AYLA_WEB_CANDIDATA", "0"); else vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", "33333333-3333-4333-8333-333333333333");
    const consultar = vi.spyOn(db, "from");
    const r = await gerarParaPlano(entrada());
    expect(m.modelo.mock.calls[0][0]).toMatchObject({ provider: "openai", model: "base-qa" });
    expect(m.modelo.mock.calls[0][0].system).not.toContain("CONTRATO DE RELAÇÃO"); expect(r).not.toHaveProperty("candidataWeb");
    expect(m.uso).toHaveBeenCalledOnce(); expect(m.uso.mock.calls[0][1].meta).toMatchObject({ aceita: true });
    expect(consultar).not.toHaveBeenCalledWith("ayla_documentos");
  });
  it("mesmo seletor de provider da conversa Web, fontes do banco e prova sem texto pessoal", async () => {
    db.semear("ayla_documentos", [{ chave: "core", conteudo: "CORE QA ATIVO", versao: 3, status: "ativo" }, { chave: "skill:rotina", conteudo: "## Rotina QA\nConhecimento fictício para esta prova.", versao: 1, status: "ativo" }]);
    const r = await gerarParaPlano(entrada());
    expect(m.modelo.mock.calls[0][0]).toMatchObject({ provider: "anthropic", model: "candidata-qa" });
    expect(m.modelo.mock.calls[0][0].system).toContain("CORE QA ATIVO"); expect(m.modelo.mock.calls[0][0].system).toContain("Conhecimento fictício");
    expect(r).toMatchObject({ candidataWeb: { prova: { core: { origem: "admin", versao: 3 }, bps: ["BP-QA"] }, fallback: false } });
    expect(JSON.stringify(m.uso.mock.calls)).not.toContain("Conhecimento fictício");
    expect(m.uso).toHaveBeenCalledOnce(); expect(m.uso.mock.calls[0][1].meta).toMatchObject({ validacao: "pendente" });
  });
  it("proposta repetida é rejeitada e as duas tentativas são cobradas uma vez", async () => {
    const p = entrada("Isso ainda parece difícil. Só tenho dois minutos."); p.conversa = [{ papel: "assistant", texto: 'Diga: "Vamos guardar todos os brinquedos juntos agora".' }];
    m.modelo.mockResolvedValueOnce(retorno('Diga: "Vamos guardar todos os brinquedos juntos agora".')).mockImplementationOnce(async () => {
      expect(m.uso).toHaveBeenCalledOnce(); return retorno("Você prefere só conversar ou pensar em uma ajuda para começar?");
    });
    const r = await gerarParaPlano(p); expect(r.texto).toContain("prefere"); expect(m.uso).toHaveBeenCalledTimes(2);
    expect(r).toMatchObject({ candidataWeb: { tentativas: [{ descartada: true }, { descartada: false }] } });
    expect(JSON.stringify(m.uso.mock.calls)).not.toContain("brinquedos juntos");
  });
  it("fallback mínimo depois de duas repetições tem origem explícita", async () => {
    const p = entrada("Isso ainda parece difícil."); p.conversa = [{ papel: "assistant", texto: 'Diga: "Vamos guardar todos os brinquedos juntos agora".' }];
    m.modelo.mockResolvedValue(retorno('Diga: "Vamos guardar todos os brinquedos juntos agora".'));
    const r = await gerarParaPlano(p); expect(r).toMatchObject({ candidataWeb: { fallback: true } });
    expect(r.texto).toContain("só conversar"); expect(m.uso).toHaveBeenCalledTimes(2);
  });
  it("falha da segunda geração preserva custo da primeira", async () => {
    const p = entrada("Isso ainda parece difícil."); p.conversa = [{ papel: "assistant", texto: 'Diga: "Vamos guardar todos os brinquedos juntos agora".' }];
    m.modelo.mockResolvedValueOnce(retorno('Diga: "Vamos guardar todos os brinquedos juntos agora".')).mockRejectedValueOnce(Error("erro de transporte QA"));
    await expect(gerarParaPlano(p)).rejects.toThrow(); expect(m.uso).toHaveBeenCalledOnce(); expect(m.log).toHaveBeenCalled();
  });
  it("fronteira continua impedindo entrega, com custo já registrado como pendente", async () => {
    m.fronteira.mockReturnValue({ nome: "clinica" });
    await expect(gerarParaPlano(entrada())).rejects.toThrow(/revista/); expect(m.uso).toHaveBeenCalledOnce();
    expect(m.uso.mock.calls[0][1].meta).toMatchObject({ validacao: "pendente" }); expect(m.uso.mock.calls[0][1].meta).not.toHaveProperty("aceita");
  });
  it("devolutiva estruturada conserva JSON/âncoras, mesma candidata e uma contabilização", async () => {
    const p = entrada(); m.modelo.mockResolvedValueOnce(retorno(JSON.stringify(conteudoDemonstrativo(p.relato))));
    const r = await gerarParaPlano({ ...p, conversa: undefined, texto: undefined });
    expect(r.conteudo?.estrategias).toHaveLength(2); expect(r.candidataWeb?.fallback).toBe(false);
    expect(m.contexto).toHaveBeenCalledOnce(); expect(m.modelo.mock.calls[0][0]).toMatchObject({ provider: "anthropic", model: "candidata-qa", maxTokens: 6000 });
    expect(m.modelo.mock.calls[0][0].system).toContain("devolva apenas JSON"); expect(m.uso).toHaveBeenCalledOnce();
  });
  it("JSON inválido e cópia continuam rejeitados na candidata e o uso não some", async () => {
    const p = entrada(); m.modelo.mockResolvedValueOnce(retorno("JSON inválido QA"));
    await expect(gerarParaPlano({ ...p, conversa: undefined, texto: undefined })).rejects.toThrow(/conteúdo válido/);
    expect(m.uso).toHaveBeenCalledOnce(); m.copia.mockReturnValueOnce({ ok: false });
    await expect(gerarParaPlano(p)).rejects.toThrow(/preservar a fonte/); expect(m.uso).toHaveBeenCalledTimes(2);
  });
});
