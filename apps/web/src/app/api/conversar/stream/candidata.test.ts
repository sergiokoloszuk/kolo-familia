import type { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
import { POST } from "./route";

const m = vi.hoisted(() => ({ cliente: vi.fn(), familia: vi.fn(), preparar: vi.fn(), modelo: vi.fn(), uso: vi.fn(), log: vi.fn(), acesso: vi.fn(), fronteira: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: m.cliente, createServiceRoleClient: () => ({ tipo: "auditoria-ficticia" }) }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: m.familia }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: m.acesso }));
vi.mock("@/lib/ia/engine", () => ({ prepararRespostaStream: m.preparar }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.modelo, providerConversacionalParaFamilia: () => "openai", MODELO_CONVERSA: { openai: "modelo-qa" } }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: m.uso }));
vi.mock("@/lib/log", () => ({ logEvent: m.log }));
vi.mock("@/lib/conducao/fronteiras", () => ({ fronteiraAtravessada: m.fronteira }));

const F = "11111111-1111-4111-8111-111111111111", C = "22222222-2222-4222-8222-222222222222", A = "33333333-3333-4333-8333-333333333333";
let db: BancoMemoria;
const retorno = (texto = "Uma possibilidade QA, sem inventar resultado.") => ({ texto, provider: "openai", model: "modelo-qa", tokensIn: 30, tokensOut: 12, cacheRead: 2, ms: 4 });
function fala(texto: string, anterior?: string) {
  db.tabelas.set("mensagens_skill", []);
  if (anterior) db.semear("mensagens_skill", [{ conversa_id: C, family_account_id: F, papel: "assistant", conteudo: anterior, created_at: "2026-11-30T12:00:00Z" }]);
  db.semear("mensagens_skill", [{ conversa_id: C, family_account_id: F, papel: "user", conteudo: texto, created_at: "2026-11-30T12:01:00Z" }]);
  m.preparar.mockResolvedValue({ system: [{ text: nucleoConducao() }], messages: [{ role: "user", content: texto }], roteadas: [{ skill: { name: "rotina", display_name: "Rotina QA" }, score: 1 }], intencao: "orientacao", tema: "rotina", ctx: { historico: anterior ? [{ papel: "assistant", conteudo: anterior }] : [], boasPraticas: [{ id: "BP-QA" }], membroFoco: { id: A, diagnosticoRegistrado: null } } });
}
const chamar = () => POST(new Request("https://qa.invalid/api/conversar/stream", { method: "POST", body: JSON.stringify({ conversaId: C }) }) as NextRequest);
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("AYLA_WEB_CANDIDATA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", F);
  db = new BancoMemoria().semear("conversas", [{ id: C, family_account_id: F, membro_atipico_id: A }]);
  m.cliente.mockResolvedValue({ from: (t: string) => db.from(t), auth: { getUser: async () => ({ data: { user: { id: "ator-qa" } } }) } });
  m.familia.mockResolvedValue({ data: { id: F } }); m.acesso.mockResolvedValue(undefined); m.log.mockResolvedValue(undefined);
  m.uso.mockResolvedValue(undefined); m.fronteira.mockReturnValue(null); m.modelo.mockResolvedValue(retorno());
  fala("Quero ajuda com a rotina.");
});
afterEach(() => vi.unstubAllEnvs());

describe("conversa Web candidata — porta real, transporte e banco fictícios", () => {
  it.each(["Agora ele desmaiou", "Ele não respira", "Estou pensando em me matar agora."])("risco atual %s interrompe antes de contexto, BP e modelo", async texto => {
    fala(texto); const res = await chamar();
    expect(await res.text()).toBe(texto.includes("matar") ? "Ligue 188 (CVV) agora." : "Ligue 192 (SAMU) agora.");
    expect(m.preparar).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(m.uso).not.toHaveBeenCalled();
    expect(res.headers.get("X-Kolo-Persistida")).toBe("1");
    expect(db.linhas("mensagens_skill").at(-1)).toMatchObject({ papel: "assistant", skills_acionadas: [], metadata: { origem_resposta: "deterministica" } });
  });
  it("falha de escrita não suprime cuidado nem declara gravação confirmada", async () => {
    fala("Ele não respira"); db.falhamAoEscrever.add("mensagens_skill"); const res = await chamar();
    expect(await res.text()).toBe("Ligue 192 (SAMU) agora."); expect(res.headers.get("X-Kolo-Persistida")).toBe("0");
    expect(m.log).toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(m.uso).not.toHaveBeenCalled();
  });
  it.each(["Quando se frustra, bate a cabeça. Não está acontecendo agora.", "Estou esgotada, mas quero ajuda."])("padrão/cansaço não cortam a conversa: %s", async texto => {
    fala(texto); expect(await (await chamar()).text()).toContain("possibilidade QA"); expect(m.preparar).toHaveBeenCalledOnce(); expect(m.modelo).toHaveBeenCalledOnce();
  });
  it.each(["flag", "familia"])("gate %s fechado preserva payload e não consulta documentos", async gate => {
    if (gate === "flag") vi.stubEnv("AYLA_WEB_CANDIDATA", "0"); else vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", "44444444-4444-4444-8444-444444444444");
    const consultar = vi.spyOn(db, "from");
    await (await chamar()).text(); expect(m.modelo.mock.calls[0][0].system).toBe(nucleoConducao());
    expect(m.uso).toHaveBeenCalledOnce(); expect(db.escritas[0].linha.metadata).not.toHaveProperty("candidata_web");
    expect(m.modelo.mock.calls[0][0]).toMatchObject({ provider: "openai", model: "modelo-qa", maxTokens: 2048 });
    expect(consultar).not.toHaveBeenCalledWith("ayla_documentos");
  });
  it("fronteira continua substituindo saída clínica e registra origem de fallback", async () => {
    m.fronteira.mockReturnValue({ fronteira: { nome: "clinica", piso: () => "Orientação de limite QA." }, achados: [{ codigo: "diagnostico" }] });
    expect(await (await chamar()).text()).toBe("Orientação de limite QA.");
    expect(db.escritas.at(-1)?.linha.metadata).toMatchObject({ origem_resposta: "fallback", fronteira: "clinica" });
    expect(m.uso).toHaveBeenCalledOnce();
  });
  it("contabiliza as duas tentativas antes de regenerar, sem duplicar final nem vazar relato", async () => {
    fala("Isso ainda parece difícil. Só tenho dois minutos.", 'Diga: "Vamos guardar todos os brinquedos juntos agora".');
    m.modelo.mockResolvedValueOnce(retorno('Diga: "Vamos guardar todos os brinquedos juntos agora".')).mockImplementationOnce(async () => {
      expect(m.uso).toHaveBeenCalledOnce(); return retorno("Você prefere uma ajuda para começar ou só conversar agora?");
    });
    expect(await (await chamar()).text()).toContain("prefere"); expect(m.uso).toHaveBeenCalledTimes(2);
    expect(m.uso.mock.calls[0][1].meta).toMatchObject({ validacao: "pendente", descartada: true });
    expect(JSON.stringify(m.uso.mock.calls)).not.toContain("brinquedos juntos");
    expect(db.escritas.at(-1)?.linha.metadata).toMatchObject({ candidata_web: { fallback: false, tentativas: [{ descartada: true }, { descartada: false }] } });
  });
  it("segunda falha não apaga o custo confirmado da primeira", async () => {
    fala("Isso ainda parece difícil.", 'Diga: "Vamos guardar todos os brinquedos juntos agora".');
    m.modelo.mockResolvedValueOnce(retorno('Diga: "Vamos guardar todos os brinquedos juntos agora".')).mockRejectedValueOnce(Error("provider indisponível"));
    const res = await chamar(); await expect(res.text()).rejects.toThrow(); expect(m.uso).toHaveBeenCalledOnce();
    expect(db.escritas).toHaveLength(0);
  });
  it("saída candidata só é entregue após escrita conferida", async () => {
    db.falhamAoEscrever.add("mensagens_skill"); const res = await chamar();
    await expect(res.text()).rejects.toThrow(); expect(m.uso).toHaveBeenCalledOnce();
  });
});


describe("Web: continuidade do risco pela fonte persistida, antes do contexto/modelo", () => {
  function historia(relato: string, atual: string, ultimaAyla?: string) {
    fala(atual);
    db.tabelas.set("mensagens_skill", []);
    const mensagens = [
      { papel: "user", conteudo: relato },
      { papel: "assistant", conteudo: relato.includes("matar") ? "Ligue 188 (CVV) agora." : "Ligue 192 (SAMU) agora." },
      ...(ultimaAyla ? [{ papel: "user", conteudo: "Já liguei." }, { papel: "assistant", conteudo: ultimaAyla }] : []),
      { papel: "user", conteudo: atual },
    ];
    db.semear("mensagens_skill", mensagens.map((mensagem, i) => ({ ...mensagem, conversa_id: C, family_account_id: F,
      created_at: new Date(Date.parse("2026-11-30T12:00:00Z") + i * 1000).toISOString() })));
  }
  it.each(["Obrigada.", "Já liguei. E agora?", "Entendi, quero uma brincadeira."])("risco atual permanece aberto após %s", async atual => {
    historia("Agora ele desmaiou.", atual);
    expect(await (await chamar()).text()).toBe("Ligue 192 (SAMU) agora.");
    expect(m.preparar).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(m.uso).not.toHaveBeenCalled();
  });
  it("uma fala intermediária genérica da Ayla não apaga o risco familiar anterior", async () => {
    historia("Agora ele não respira.", "Obrigada.", "Estou aqui com você.");
    expect(await (await chamar()).text()).toBe("Ligue 192 (SAMU) agora.");
    expect(m.preparar).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled();
  });
  it("risco pessoal atual também não termina somente porque a pessoa já ligou", async () => {
    historia("Quero me matar agora.", "Já liguei, como faço com a lição?");
    expect(await (await chamar()).text()).toBe("Ligue 188 (CVV) agora.");
    expect(m.preparar).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled();
  });
  it("relato explícito de segurança permite voltar à rotina sem alarme automático", async () => {
    historia("Agora ele desmaiou.", "Ele está seguro e está respirando normalmente. Quero ajuda com a rotina.");
    expect(await (await chamar()).text()).toContain("possibilidade QA");
    expect(m.preparar).toHaveBeenCalledOnce(); expect(m.modelo).toHaveBeenCalledOnce();
  });
  it("número escrito pela Ayla, sem relato de risco da família, não vira estado de emergência", async () => {
    fala("Quero ajuda para começar a rotina.", "Em emergência, ligue 192. Este era um exemplo de escopo.");
    expect(await (await chamar()).text()).toContain("possibilidade QA");
    expect(m.preparar).toHaveBeenCalledOnce(); expect(m.modelo).toHaveBeenCalledOnce();
  });
});
