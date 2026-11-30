import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
const m = vi.hoisted(() => ({ auth: vi.fn(), cliente: vi.fn(), familia: vi.fn(), modelo: vi.fn(), uso: vi.fn(), log: vi.fn(), skills: vi.fn(), bps: vi.fn(), outbound: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: m.auth }));
vi.mock("@supabase/supabase-js", () => ({ createClient: m.cliente }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: m.familia }));
vi.mock("@/lib/ayla/whatsappSender", () => ({ enviarTexto: m.outbound }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.modelo, providerConversacionalParaFamilia: () => "openai", MODELO_CONVERSA: { openai: "modelo-sintetico-qa" } }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: m.uso }));
vi.mock("@/lib/log", () => ({ logEvent: m.log }));
vi.mock("@/lib/ia/router", () => ({ loadActiveSkills: m.skills, selecionarSkillsParaConversa: (_relato: string, skills: unknown[]) => skills }));
vi.mock("@/lib/conhecimento/recuperar", () => ({ recuperarBoasPraticas: m.bps, blocoBoasPraticas: () => "CONHECIMENTO_SINTETICO_BP_QA" }));
vi.mock("@/lib/ia/validators", () => ({ validateAntiCopy: () => ({ ok: true }) }));
vi.mock("@/lib/conducao/fronteiras", () => ({ fronteiraAtravessada: () => null }));
import { rotaDemo } from "./http";
import { pedirCodigo, confirmarCodigo, conversar, encerrar } from "./servico";
import { FIXTURES_DEMO_QA } from "./qa-fixtures";

const F = "11111111-1111-4111-8111-111111111111", U = "22222222-2222-4222-8222-222222222222", HOST = "demo-qa.vercel.app";
let db: BancoMemoria;
const usos = (texto: string) => ({ texto, provider: "openai", model: "modelo-sintetico-qa", tokensIn: 40, tokensOut: 15, cacheRead: 0, cacheWrite: 0, ms: 3, motivoDeParada: "stop" });
async function api(rota: "codigo" | "confirmar" | "mensagem" | "encerrar", body: Record<string, unknown>) {
  const req = new NextRequest(`https://${HOST}/api/demo/${rota}`, { method: "POST", headers: { origin: `https://${HOST}`, cookie: "sb-bufljbmabfknzynvgoti-auth-token=fixture-qa", "content-type": "application/json" }, body: JSON.stringify(body) });
  return rotaDemo(req, (corpo, deps) => rota === "codigo" ? pedirCodigo(deps, corpo) : rota === "confirmar" ? confirmarCodigo(deps, corpo) : rota === "mensagem" ? conversar(deps, corpo) : encerrar(deps, { token: corpo.token, linkCadastro: "/signup?de=demonstracao" }));
}
async function iniciar() {
  const pedido = await (await api("codigo", { ...FIXTURES_DEMO_QA[0], aceite: true })).json(); expect(pedido.ok).toBe(true);
  const confirmado = await (await api("confirmar", { demoId: pedido.demoId, codigo: pedido.codigoSimulado })).json(); expect(confirmado.ok).toBe(true);
  return { ...pedido, ...confirmado };
}
beforeEach(() => {
  vi.resetAllMocks(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-30T16:00:00Z"));
  for (const [nome, valor] of Object.entries({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "codex/plano-v51-isolado-20261130", VERCEL_URL: HOST,
    NEXT_PUBLIC_SUPABASE_URL: "https://bufljbmabfknzynvgoti.supabase.co", NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-publica-qa", SUPABASE_SERVICE_ROLE_KEY: "fixture-servidor-qa",
    DEMO_AYLA_HABILITADA: "1", AYLA_WEB_CANDIDATA: "1", AYLA_WEB_CANDIDATA_FAMILIAS: F })) vi.stubEnv(nome, valor);
  db = new BancoMemoria().semear("controle_acessos", [{ user_id: U, role: "admin_suporte", ativo: true }]).semear("ayla_documentos", [
    { chave: "core", status: "ativo", versao: 3, conteudo: "CORE_SINTETICO_QA" },
    { chave: "skill:rotina", status: "rascunho", versao: 1, conteudo: "## Skill da bancada\nFONTE_SINTETICA_SKILL_QA" },
    { chave: "crencas", status: "rascunho", versao: 1, conteudo: "## Hipótese da bancada\n- Quando considerar: A mãe traz dificuldade com a rotina.\nCRENCA_SINTETICA_QA" },
    { chave: "brincadeiras", status: "rascunho", versao: 1, conteudo: "## Brincadeira da bancada\nBRINCADEIRA_SINTETICA_QA" },
    { chave: "respiro_da_mae", status: "rascunho", versao: 1, conteudo: "## Apoio da bancada\n- Quando considerar: A mãe se diz cansada.\nRESPIRO_SINTETICO_QA" },
  ]);
  m.cliente.mockReturnValue(db.cliente()); m.auth.mockReturnValue({ auth: { getUser: async () => ({ data: { user: { id: U, email: "qa-admin-dashboard@example.invalid", email_confirmed_at: "2026-11-30T12:00:00Z" } }, error: null }) } });
  m.familia.mockResolvedValue({ data: { id: F } }); m.skills.mockResolvedValue([{ name: "rotina", knowledge_tags: [] }]); m.bps.mockResolvedValue([]);
  m.uso.mockResolvedValue(undefined); m.log.mockResolvedValue(undefined);
  m.modelo.mockImplementation(async ({ system }) => usos(system.includes("Escreva o RESUMO") ? "Vocês falaram do início da rotina e de uma possibilidade pequena." : JSON.stringify({ resposta: "Você prefere conversar sobre o começo da rotina ou o que já tentou?", tipo: "investigacao", sugestoes: ["O começo da rotina", "O que já tentei"] })));
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

/** Só neste teste: o harness compartilhado guarda apenas o último order().
 * Este adaptador conserva a lista SQL inteira e admite a ordem física inversa
 * quando todos os critérios solicitados empatam, como um banco real permite. */
function ordenacaoSqlDaDemo(inverterIdsDoPar: boolean) {
  const original = db.from.bind(db);
  let lote = 0;
  vi.spyOn(db, "from").mockImplementation(tabela => {
    const consulta = original(tabela);
    if (tabela !== "demonstracao_mensagens") return consulta;
    const ordens: { coluna: string; asc: boolean }[] = [];
    const proxy = new Proxy(consulta, { get(alvo, chave) {
      if (chave === "order") return (coluna: string, opts?: { ascending?: boolean }) => { ordens.push({ coluna, asc: opts?.ascending !== false }); return proxy; };
      if (chave === "insert") return (linhas: Record<string, unknown>[]) => {
        const inicio = (++lote) * 2;
        alvo.insert(linhas.map(l => ({ ...l, created_at: new Date().toISOString(),
          id: inicio + (l.papel === "pessoa" ? (inverterIdsDoPar ? 2 : 1) : (inverterIdsDoPar ? 1 : 2)) })));
        return proxy;
      };
      if (chave === "then") return (ok: (r: { data: unknown; error: unknown }) => unknown, erro?: (e: unknown) => unknown) => alvo.then(r => {
        const dados = Array.isArray(r.data) ? [...r.data].sort((a, b) => {
          for (const o of ordens) {
            const av = a[o.coluna], bv = b[o.coluna];
            const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av ?? "").localeCompare(String(bv ?? ""));
            if (cmp) return o.asc ? cmp : -cmp;
          }
          return 0;
        }) : r.data;
        return ok({ ...r, data: dados });
      }, erro);
      const valor = Reflect.get(alvo, chave);
      return typeof valor === "function" ? (...args: unknown[]) => { const r = valor.apply(alvo, args); return r === alvo ? proxy : r; } : valor;
    } });
    return proxy;
  });
}

describe("demonstração candidata QA — fluxo real com dependências fictícias, sem prova de acervo/voz", () => {
  it.each([false, true])("empate de created_at, IDs invertidos=%s: confirma e lê pessoa antes de Ayla no modelo e resumo", async invertidos => {
    ordenacaoSqlDaDemo(invertidos);
    const s = await iniciar();
    const primeiro = await (await api("mensagem", { token: s.token, texto: "PRIMEIRO_RELATO_QA" })).json();
    expect(primeiro).toMatchObject({ ok: true, persistido: true });
    const par = db.linhas("demonstracao_mensagens");
    expect(par[0].created_at).toBe(par[1].created_at);
    expect(Number(par[1].id) < Number(par[0].id)).toBe(invertidos);
    db.tabelas.set("demonstracao_mensagens", [...par].reverse());
    vi.advanceTimersByTime(1000);
    const segundo = await (await api("mensagem", { token: s.token, texto: "SEGUNDO_RELATO_QA" })).json();
    expect(segundo).toMatchObject({ ok: true, persistido: true });
    expect(m.modelo.mock.calls[1][0].messages.map((f: { role: string }) => f.role)).toEqual(["user", "assistant", "user"]);
    const todos = db.linhas("demonstracao_mensagens");
    db.tabelas.set("demonstracao_mensagens", [...todos].reverse());
    expect((await (await api("encerrar", { token: s.token })).json()).ok).toBe(true);
    const resumo = m.modelo.mock.calls.at(-1)![0].messages[0].content as string;
    expect(resumo.indexOf("PRIMEIRO_RELATO_QA")).toBeLessThan(resumo.indexOf("Ayla:"));
  });
  it("código → confirmação → conversa e sugestões → resumo; dados e provas persistidos sem envio ou Perfil", async () => {
    const s = await iniciar(); expect(s.segundosRestantes).toBe(1200);
    const r = await (await api("mensagem", { token: s.token, texto: "Estou cansada e quero ajuda com a rotina." })).json();
    expect(r).toMatchObject({ ok: true, persistido: true, sugestoes: ["O começo da rotina", "O que já tentei"] });
    const system = m.modelo.mock.calls[0][0].system;
    for (const termo of ["CORE_SINTETICO_QA", "FONTE_SINTETICA_SKILL_QA", "CRENCA_SINTETICA_QA", "BRINCADEIRA_SINTETICA_QA", "RESPIRO_SINTETICO_QA", "demonstracao_regras", "20 minutos", "capacidades_demonstracao", "Cansaço não é recusa"]) expect(system).toContain(termo);
    for (const diretriz of ["perguntar o que a família já tentou", "fala da criança", "Perguntar o que ela quer e oferecer uma única ação fácil", "Não transformar o encontro em troca curta", "Duas ou três sugestões de resposta", "perguntar o quanto ajudou e se cabe na rotina", "Mostrar como o Plano acompanha"]) expect(system).toContain(diretriz);
    expect(system).not.toMatch(/cachorro|churrasco|pão|menina de 7 anos/iu);
    expect(db.linhas("demonstracao_mensagens")).toHaveLength(2); expect(m.log).toHaveBeenCalledWith(expect.objectContaining({ kind: "demo_qa_turno_confirmado", payload: expect.objectContaining({ candidata_web: expect.objectContaining({ origem: "modelo" }) }) }));
    const fim = await (await api("encerrar", { token: s.token })).json();
    expect(fim).toMatchObject({ ok: true, resumoEnviado: false, resumoSimulado: true }); expect(fim.resumo).toContain("rotina");
    expect(m.outbound).not.toHaveBeenCalled(); expect(m.uso.mock.calls.map(c => c[1].feature)).toEqual(["demo_landing_conversa", "demo_landing_resumo"]);
    expect(m.uso.mock.calls.every(c => c[1].meta.canal === "demo" && c[1].meta.origem === "demo_landing")).toBe(true);
    expect(JSON.stringify(m.uso.mock.calls)).not.toContain("Estou cansada");
    expect(db.escritas.every(e => ["demonstracoes_ayla", "demonstracao_mensagens"].includes(e.tabela))).toBe(true);
    expect((await (await api("codigo", { ...FIXTURES_DEMO_QA[0], aceite: true })).json()).motivo).toBe("ja_usou");
  });
  it.each(["Ele não respira", "Estou pensando em me matar agora."])("risco atual %s não consulta habilidades, BP ou modelo", async texto => {
    const s = await iniciar(); const r = await (await api("mensagem", { token: s.token, texto })).json();
    expect(r.resposta).toBe(texto.includes("matar") ? "Ligue 188 (CVV) agora." : "Ligue 192 (SAMU) agora.");
    expect(m.skills).not.toHaveBeenCalled(); expect(m.bps).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(m.uso).not.toHaveBeenCalled();
  });
  it("falha de gravação não suprime risco atual nem afirma persistência", async () => {
    const s = await iniciar(); db.falhamAoEscrever.add("demonstracao_mensagens");
    const r = await (await api("mensagem", { token: s.token, texto: "Ele não respira" })).json();
    expect(r).toMatchObject({ ok: true, resposta: "Ligue 192 (SAMU) agora.", persistido: false }); expect(m.modelo).not.toHaveBeenCalled();
  });
  it("padrão passado e mãe esgotada sem risco continuam na candidata, sem encaminhamento automático", async () => {
    const s = await iniciar();
    for (const texto of ["Quando se frustra, bate a cabeça. Agora está bem.", "Estou esgotada, mas quero uma ajuda pequena."]) {
      vi.advanceTimersByTime(1000); const r = await (await api("mensagem", { token: s.token, texto })).json(); expect(r.ok).toBe(true); expect(r.resposta).not.toMatch(/Ligue (192|188)/);
    }
    expect(m.modelo).toHaveBeenCalledTimes(2); expect(m.outbound).not.toHaveBeenCalled();
  });
  it("duas repetições usam fallback mínimo legível, sem exigir JSON nem esconder as tentativas", async () => {
    const s = await iniciar(); const repetida = JSON.stringify({ resposta: 'Diga: "Vamos guardar todos os brinquedos juntos agora".', tipo: "outra", sugestoes: [] });
    m.modelo.mockResolvedValue(usos(repetida));
    expect((await (await api("mensagem", { token: s.token, texto: "Quero ajuda para começar." })).json()).ok).toBe(true);
    vi.advanceTimersByTime(1000);
    const r = await (await api("mensagem", { token: s.token, texto: "Isso ainda parece difícil. Só tenho dois minutos." })).json();
    expect(r).toMatchObject({ ok: true, persistido: true, sugestoes: [] }); expect(r.resposta).toContain("só conversar agora");
    expect(m.uso).toHaveBeenCalledTimes(3); expect(m.log).toHaveBeenCalledWith(expect.objectContaining({ kind: "demo_qa_turno_confirmado", payload: expect.objectContaining({ candidata_web: expect.objectContaining({ origem: "fallback" }) }) }));
  });
  it("falha da segunda tentativa preserva o custo já confirmado e não declara resposta salva", async () => {
    const s = await iniciar(); const repetida = JSON.stringify({ resposta: 'Diga: "Vamos guardar todos os brinquedos juntos agora".', tipo: "outra", sugestoes: [] });
    m.modelo.mockResolvedValueOnce(usos(repetida)); await api("mensagem", { token: s.token, texto: "Quero ajuda para começar." }); vi.advanceTimersByTime(1000);
    m.modelo.mockResolvedValueOnce(usos(repetida)).mockImplementationOnce(async () => { expect(m.uso).toHaveBeenCalledTimes(2); throw Error("transporte QA interrompido"); });
    const r = await (await api("mensagem", { token: s.token, texto: "Isso ainda parece difícil." })).json();
    expect(r).toMatchObject({ ok: false, motivo: "indisponivel" }); expect(m.uso).toHaveBeenCalledTimes(2); expect(db.linhas("demonstracao_mensagens")).toHaveLength(2);
  });
  it.each([["Minha filha tem 5 anos.", 5], ["Não é verdade que minha filha tem 5 anos.", null], ["Minha filha tem 5 anos. Meu filho tem 5 anos.", null], ["Meu filho tem aproximadamente 5 anos.", null]])("idade conservadora: %s", async (texto, esperado) => {
    const s = await iniciar(); await api("mensagem", { token: s.token, texto });
    expect(m.bps.mock.calls[0][0].idade).toBe(esperado);
  });
  it("envelope JSON cercado por Markdown vira resposta e botões, nunca código na tela", async () => {
    m.modelo.mockResolvedValueOnce({ provider:"openai",model:"modelo-sintetico-qa",tokensIn:10,tokensOut:20,ms:2,texto:'```json\n'+JSON.stringify({resposta:"Em qual parte da rotina trava?",tipo:"investigacao",sugestoes:["Na saída","Na hora de dormir"]})+'\n```' });
    const s=await iniciar();const r=await(await api("mensagem",{token:s.token,texto:"Quero ajuda com a rotina."})).json();
    expect(r).toMatchObject({ok:true,persistido:true,resposta:"Em qual parte da rotina trava?",sugestoes:["Na saída","Na hora de dormir"]});
  });
  it("três erros bloqueiam o código; 10 minutos expiram e 20 minutos encerram a conversa", async () => {
    const p = await (await api("codigo", { ...FIXTURES_DEMO_QA[0], aceite: true })).json(); const errado = p.codigoSimulado === "000000" ? "111111" : "000000";
    for (let i = 0; i < 3; i++) await api("confirmar", { demoId: p.demoId, codigo: errado });
    expect((await (await api("confirmar", { demoId: p.demoId, codigo: p.codigoSimulado })).json()).motivo).toBe("max_tentativas");
    const p2 = await (await api("codigo", { ...FIXTURES_DEMO_QA[1], aceite: true })).json(); vi.advanceTimersByTime(600_001);
    expect((await (await api("confirmar", { demoId: p2.demoId, codigo: p2.codigoSimulado })).json()).motivo).toBe("expirado");
    const p3 = await (await api("codigo", { ...FIXTURES_DEMO_QA[2], aceite: true })).json(); const s3 = await (await api("confirmar", { demoId: p3.demoId, codigo: p3.codigoSimulado })).json(); vi.advanceTimersByTime(1_200_001);
    expect((await (await api("mensagem", { token: s3.token, texto: "Olá" })).json()).motivo).toBe("tempo_esgotado"); expect(m.modelo).not.toHaveBeenCalled();
  });
});
