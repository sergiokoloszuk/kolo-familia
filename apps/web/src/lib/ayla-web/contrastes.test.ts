import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
const m = vi.hoisted(() => ({ gerar: vi.fn() }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.gerar }));
import { gerarCandidataWeb, pediuAdaptacao, prepararCandidataWeb } from "./candidata";
import { CONTRATO_RELACAO_KARINA } from "@/lib/conducao/contrato-karina";
const F = "11111111-1111-4111-8111-111111111111";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function banco(linhas: Record<string, unknown>[]) {
  const q = { select: vi.fn(() => q), in: vi.fn(() => q), then: (ok: (r: unknown) => unknown) => Promise.resolve(ok({ data: linhas, error: null })) };
  const from = vi.fn(() => q); return { db: { from } as unknown as SupabaseClient, from };
}
const pedido = (db: SupabaseClient) => ({ db, familyId: F, baseSystem: nucleoConducao() + "\nCONTEXTO_PRESERVADO", mensagem: "Quero ajuda para mudar de atividade.", historico: [] as { papel: string; conteudo: string }[], skills: ["rotina"], bps: [] });
const retorno = (texto: string) => ({ texto, provider: "openai" as const, model: "fixture-qa", tokensIn: 10, tokensOut: 5, ms: 1 });
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("AYLA_WEB_CANDIDATA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", F);
  vi.stubEnv("VERCEL_ENV", "preview"); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
});
afterEach(() => vi.unstubAllEnvs());
describe("contrastes congelados — candidata Web, sem modelo e sem banco reais", () => {
  it.each(["Não funcionou.", "Não deu certo.", "Continua igual.", "Ainda está difícil."])("reconhece pedido atual de adaptação: %s", texto => expect(pediuAdaptacao(texto)).toBe(true));
  it.each(["Agora não quero tentar nada.", "Ela disse 'não funcionou'. Estou citando a irmã.", "Antes não dava certo, mas agora melhorou.", "Não é verdade que não funcionou.", "Pode repetir o que você disse?"])("não confunde recusa, citação, passado resolvido ou pedido de repetição: %s", texto => expect(pediuAdaptacao(texto)).toBe(false));
  it("nota de ritmo chega sem impor tarefa, relógio ou respiração", async () => {
    const c = await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: "Estou cansada. Quero só entender o que acontece." });
    expect(c?.system).toContain("# Ritmo deste turno"); expect(c?.system).toContain("o que ela quer");
    expect(c?.system).not.toContain("resultado rápido");
  });
  it("recusa de cartões não encerra toda a ajuda, e recusa total persiste após agradecimento", async () => {
    const c = await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: "Não quero cartões. Quero outro jeito de avisar." });
    expect(c?.system).not.toContain("Ela recusou tentar agora.");
    const d = await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: "Obrigada.", historico: [{ papel: "user", conteudo: "Agora não quero tentar nada." }, { papel: "assistant", conteudo: "Podemos só conversar." }] });
    expect(d?.system).toContain("recusa explícita continua valendo");
  });
  it("retira ordens conhecidas de listas/múltiplas ações da projeção e preserva os dados", async () => {
    const conflito = "Ações complementares podem caber na mesma orientação; não reduza tudo a uma única ideia.";
    const c = await prepararCandidataWeb({ ...pedido(banco([]).db), baseSystem: nucleoConducao() + "\nCONTEXTO_PRESERVADO\n" + conflito });
    expect(c?.system).not.toContain(conflito); expect(c?.system).toContain("CONTEXTO_PRESERVADO");
    expect(c?.system).toContain("Segurança atual e fronteiras");
    expect(c?.prova).toMatchObject({ conciliacao: { alteracoes: expect.arrayContaining([expect.objectContaining({ regra: "acoes_complementares" })]) } });
  });
  it("uma citação no relato do Plano permanece intacta, e Contrato idêntico do Core não duplica", async () => {
    const dados = '<contexto_deste_plano>{"relato":"2 a 4 ações simples."}</contexto_deste_plano>';
    const textoCore = "CORE_SINTETICO_QA\n" + CONTRATO_RELACAO_KARINA;
    const c = await prepararCandidataWeb({ ...pedido(banco([{ chave: "core", conteudo: textoCore, versao: 4, status: "ativo" }]).db), baseSystem: nucleoConducao() + "\n" + dados });
    expect(c?.system).toContain(dados);
    expect(c?.system.split("# Contrato de relação — Karina, 30/11/2026")).toHaveLength(2);
    expect(c?.prova.core.sha256).toBe(hash(textoCore));
    expect(c?.prova.contrato).toMatchObject({ consolidadoDaBase: true, aplicacao: "NAO_AVALIADA" });
  });
  it("prioriza a unidade ancorada no assunto antes do orçamento, preservando seu limite e hash por unidade", async () => {
    const irrelevante = "### K-EST-03 — CAA\n- Quando consultar: Família teme que cartões atrapalhem a fala.\n- O que ensina:\n" + "Conhecimento de CAA. ".repeat(300) + "\n- O que não fazer: Não exigir fala.\n";
    const alvo = "### K-EST-14 — Transição\n- Quando consultar: Recusa ao mudar de atividade.\n- O que ensina: Avisar antes de mudar de atividade.\n- O que não fazer: Não fixar um tempo de aviso para todos.\n- Proveniência: FIXTURE_SINTETICA_QA\n";
    const b = banco([{ chave: "skill:rotina", status: "rascunho", versao: 1, conteudo: irrelevante + alvo }]);
    const c = await prepararCandidataWeb(pedido(b.db));
    expect(b.from).toHaveBeenCalledTimes(1); expect(c?.system.indexOf("### K-EST-14")).toBeLessThan(c?.system.indexOf("### K-EST-03") ?? -1);
    const fonte = c?.prova.fontesEnviadas[0] as unknown as { trechos?: { unidade: string; sha256: string; excerto: string }[] };
    expect(fonte.trechos).toEqual(expect.arrayContaining([expect.objectContaining({ unidade: "K-EST-14", sha256: hash(alvo.trim()) })]));
    expect(c?.system).toContain("Não fixar um tempo de aviso para todos");
    expect(JSON.stringify(c?.prova)).not.toContain(pedido(b.db).mensagem);
  });
  it("não corta unidade ao separar ensinamento e restrição e não afirma aplicação por palavras/IDs", async () => {
    const unidade = "### K-COMP-02 — Hipótese\n- Quando consultar: Comportamento repetitivo.\n- O que ensina: Investigar o que aconteceu antes.\n- O que não fazer: Concluir função sem dados.";
    const c = await prepararCandidataWeb({ ...pedido(banco([{ chave: "skill:rotina", status: "ativo", versao: 1, conteudo: unidade }]).db), mensagem: "Ele bate a cabeça quando se frustra." });
    expect(c?.system).toContain(unidade); expect(c?.prova).toMatchObject({ aplicacao: "NAO_AVALIADA" });
  });
  it("uma reformulação equivalente do mesmo aviso é rejeitada, alternativa real passa", async () => {
    const c = await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: "Não deu certo.", historico: [{ papel: "assistant", conteudo: "Avise cinco minutos antes de encerrar a brincadeira." }] });
    if (!c) throw Error("Fixture deve estar liberada.");
    m.gerar.mockResolvedValueOnce(retorno("Dê um aviso de 5 minutos antes de terminar a brincadeira.")).mockResolvedValueOnce(retorno("Você prefere escolher junto qual brinquedo guardar primeiro?"));
    const registrar = vi.fn(async () => {});
    const r = await gerarCandidataWeb({ provider: "openai", model: "fixture-qa", system: c.system, messages: [{ role: "user", content: "Não deu certo." }], maxTokens: 2048 }, c, registrar);
    expect(m.gerar).toHaveBeenCalledTimes(2); expect(registrar).toHaveBeenCalledTimes(2); expect(r.resultado.texto).toContain("escolher junto");
    expect(r.tentativas[0]).toMatchObject({ descartada: true, motivo: "proposta_anterior_semanticamente_equivalente" });
  });
  it("menção negativa à orientação recusada não é nova prescrição", async () => {
    const c = await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: "Não funcionou.", historico: [{ papel: "assistant", conteudo: "Avise cinco minutos antes de encerrar a brincadeira." }] });
    if (!c) throw Error("Fixture deve estar liberada.");
    m.gerar.mockResolvedValueOnce(retorno("Não vamos repetir o aviso de cinco minutos. Você prefere escolher como encerrar?"));
    const r = await gerarCandidataWeb({ provider: "openai", model: "fixture-qa", system: c.system, messages: [], maxTokens: 2048 }, c, async () => {});
    expect(m.gerar).toHaveBeenCalledTimes(1); expect(r.fallback).toBe(false);
  });
});
