import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
const m = vi.hoisted(() => ({ gerar: vi.fn() }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.gerar }));
import {
  candidataWebPermitida, rascunhosWebPermitidos, pediuAdaptacao, propostaLiteralRepetida,
  prepararCandidataWeb, gerarCandidataWeb, type ContextoCandidata, type TentativaCandidata,
} from "./candidata";
const fam = "86a341b9-61fa-4826-ba58-6eb9d32c0dde";
const payload = { provider: "openai" as const, model: "modelo-ficticio", system: "BASE",
  messages: [{ role: "user" as const, content: "Isso ainda parece difícil. Só tenho dois minutos." }], maxTokens: 2048 };
const resultado = (texto: string) => ({ texto, provider: "openai" as const, model: "modelo-ficticio", tokensIn: 10, tokensOut: 5, ms: 2 });
function banco(linhas: unknown[], erro: unknown = null) {
  const q = { select: vi.fn(() => q), in: vi.fn(() => q),
    then: (resolve: (x: unknown) => unknown) => Promise.resolve(resolve({ data: linhas, error: erro })) };
  const from = vi.fn(() => q);
  return { db: { from } as unknown as SupabaseClient, from, q };
}
const pedido = (db: SupabaseClient) => ({ db, familyId: fam, baseSystem: `${nucleoConducao()}\nCONTEXTO_EXISTENTE`,
  mensagem: "Estou esgotada hoje, sem energia.", historico: [], skills: ["comunicacao"], bps: [] });
beforeEach(() => {
  vi.clearAllMocks(); vi.stubEnv("AYLA_WEB_CANDIDATA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", fam);
  vi.stubEnv("VERCEL_ENV", "preview"); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
});

describe("ativação exclusivamente Web", () => {
  it("OFF, lista vazia, outro ID e wildcard não ligam", () => {
    expect(candidataWebPermitida(fam, {})).toBe(false);
    expect(candidataWebPermitida(fam, { AYLA_WEB_CANDIDATA: "1", AYLA_WEB_CANDIDATA_FAMILIAS: "" })).toBe(false);
    expect(candidataWebPermitida(fam, { AYLA_WEB_CANDIDATA: "1", AYLA_WEB_CANDIDATA_FAMILIAS: "*" })).toBe(false);
    expect(candidataWebPermitida("11111111-1111-4111-8111-111111111111")).toBe(false);
    expect(candidataWebPermitida(fam)).toBe(true);
  });
  it.each(["off", "outra-familia"])("%s não consulta documentos nem chama modelo", async modo => {
    if (modo === "off") vi.stubEnv("AYLA_WEB_CANDIDATA", "0");
    const b = banco([]);
    expect(await prepararCandidataWeb({ ...pedido(b.db), familyId: modo === "off" ? fam : "11111111-1111-4111-8111-111111111111" })).toBeNull();
    expect(b.from).not.toHaveBeenCalled(); expect(m.gerar).not.toHaveBeenCalled();
  });
  it("rascunhos só entram no host QA exato do Preview", () => {
    expect(rascunhosWebPermitidos()).toBe(true);
    for (const env of [
      { VERCEL_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: "https://bufljbmabfknzynvgoti.supabase.co" },
      { VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: "https://outro.supabase.co" },
      { VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: "https://bufljbmabfknzynvgoti.supabase.co.evil.invalid" },
      { VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: "https://bufljbmabfknzynvgoti.supabase.co/?outro=1" },
    ]) expect(rascunhosWebPermitidos(env)).toBe(false);
  });
});

describe("adaptação não é repetir ou recusar", () => {
  it("C21 exato pede adaptação", () => expect(pediuAdaptacao(payload.messages[0].content)).toBe(true));
  it.each(["Isso ainda não é difícil.", "Isso não está difícil.", "Pode repetir? Ainda parece difícil.",
    "Agora não quero tentar nada.", "Ela disse 'ainda está difícil'. Estou contando o que a irmã falou."])("não inventa pedido: %s", t => expect(pediuAdaptacao(t)).toBe(false));
  it("detecta exemplo específico inclusive com quebra de linha, sem confundir palavras comuns", () => {
    expect(propostaLiteralRepetida('Avise: “agora guardar, depois banho”.', 'Diga “agora guardar,\n depois banho”.')).toBe(true);
    expect(propostaLiteralRepetida("Escolha uma coisa hoje.", "Uma coisa diferente pode caber hoje.")).toBe(false);
  });
  it("contraste negativo não é sugestão repetida", () => expect(propostaLiteralRepetida('Diga “agora guardar, depois banho”.',
    'Não repita “agora guardar, depois banho”. Podemos mudar a proposta.')).toBe(false));
});

describe("fontes do contrato existente", () => {
  it("preserva unidade inteira, retém K-SEG e faz uma consulta", async () => {
    const texto = "### K-SEG-05 — retida\nINSTRUCAO_RETIDA\n### K-EST-01 — apoio\nESTRATEGIA_COMPLETA_COM_PORQUE_E_LIMITE";
    const b = banco([{ chave: "skill:comunicacao", conteudo: texto, versao: 1, status: "rascunho" }]);
    const c = await prepararCandidataWeb(pedido(b.db));
    expect(b.from).toHaveBeenCalledTimes(1); expect(c?.system).toContain("ESTRATEGIA_COMPLETA_COM_PORQUE_E_LIMITE");
    expect(c?.system).not.toContain("INSTRUCAO_RETIDA"); expect(c?.prova.fontesEnviadas[0].unidades).toEqual(["K-EST-01"]);
  });
  it("não corta unidade grande nem enumera seu ID como enviado", async () => {
    const b = banco([{ chave: "skill:comunicacao", conteudo: "### K-EST-98\n" + "x".repeat(9100), versao: 1, status: "rascunho" }]);
    const c = await prepararCandidataWeb(pedido(b.db));
    expect(c?.prova.fontesEnviadas).toEqual([]); expect(c?.prova.omitidas[0].motivo).toContain("K-EST-98");
    expect(c?.system).not.toContain("x".repeat(100));
  });
  it("erro e vazio são diferentes, sem consumir dados parciais de consulta falha", async () => {
    const vazio = await prepararCandidataWeb(pedido(banco([]).db));
    const erro = await prepararCandidataWeb(pedido(banco([{ chave: "skill:comunicacao", conteudo: "NAO_USAR_ERRO", versao: 1, status: "ativo" }], { code: "FALHA_QA" }).db));
    expect(vazio?.prova.consulta).toBe("vazia"); expect(erro?.prova.consulta).toBe("erro");
    expect(erro?.system).not.toContain("NAO_USAR_ERRO"); expect(erro?.prova.core.origem).toBe("fallback");
  });
  it("substitui só o núcleo conhecido e preserva o contexto existente", async () => {
    const b = banco([{ chave: "core", conteudo: "CORE_QA_APROVADO", versao: 3, status: "ativo" }]);
    const c = await prepararCandidataWeb(pedido(b.db));
    expect(c?.system.startsWith("CORE_QA_APROVADO\nCONTEXTO_EXISTENTE")).toBe(true);
    expect(c?.system).not.toContain(nucleoConducao()); expect(c?.prova.core).toMatchObject({ origem: "admin", versao: 3 });
  });
  it("não afirma Core do banco quando não pôde substituir o prefixo", async () => {
    const b = banco([{ chave: "core", conteudo: "CORE_QA_APROVADO", versao: 3, status: "ativo" }]);
    const c = await prepararCandidataWeb({ ...pedido(b.db), baseSystem: "BASE_SEM_PREFIXO" });
    expect(c?.system).not.toContain("CORE_QA_APROVADO"); expect(c?.prova.core).toMatchObject({ origem: "codigo_web_sem_substituicao", versao: null });
  });
});

describe("regeneração limitada e contabilidade de cada chamada", () => {
  async function contexto() {
    return await prepararCandidataWeb({ ...pedido(banco([]).db), mensagem: payload.messages[0].content,
      historico: [{ papel: "assistant", conteudo: 'Diga “agora guardar, depois banho”.' }] }) as ContextoCandidata;
  }
  it("regenera uma vez se a proposta específica reaparece", async () => {
    m.gerar.mockResolvedValueOnce(resultado('Diga “agora guardar, depois banho”.'))
      .mockResolvedValueOnce(resultado("Podemos mudar: pergunte se prefere guardar junto ou encerrar por hoje."));
    const registrar = vi.fn(async () => {});
    const r = await gerarCandidataWeb(payload, await contexto(), registrar);
    expect(m.gerar).toHaveBeenCalledTimes(2); expect(registrar).toHaveBeenCalledTimes(2);
    expect(r.tentativas[0].descartada).toBe(true); expect(r.fallback).toBe(false);
    expect(r.tentativas.reduce((s, t) => s + t.resultado.tokensIn, 0)).toBe(20);
  });
  it("no máximo duas chamadas; fallback não inventa êxito nem prescreve respirar", async () => {
    m.gerar.mockResolvedValue(resultado('Diga “agora guardar, depois banho”.'));
    const r = await gerarCandidataWeb(payload, await contexto(), async () => {});
    expect(m.gerar).toHaveBeenCalledTimes(2); expect(r.fallback).toBe(true);
    expect(r.resultado.texto).not.toMatch(/respir|funcionou|vai dar certo/i);
  });
  it("primeira descartada fica contabilizada antes de a segunda falhar", async () => {
    const ordem: string[] = [];
    m.gerar.mockImplementationOnce(async () => { ordem.push("modelo1"); return resultado('Diga “agora guardar, depois banho”.'); })
      .mockImplementationOnce(async () => { ordem.push("modelo2"); throw new Error("Falha fictícia do provider"); })
      .mockImplementationOnce(async () => { ordem.push("modelo2_retry"); throw new Error("Falha fictícia do provider"); });
    const registrar = vi.fn(async (tentativa: TentativaCandidata) => { ordem.push(`uso${tentativa.numero}`); });
    await expect(gerarCandidataWeb(payload, await contexto(), registrar)).rejects.toThrow("Falha fictícia");
    expect(ordem).toEqual(["modelo1", "uso1", "modelo2", "modelo2_retry"]); expect(registrar).toHaveBeenCalledTimes(1);
    expect(registrar.mock.calls[0][0]).toMatchObject({ descartada: true, numero: 1 });
  });
});
