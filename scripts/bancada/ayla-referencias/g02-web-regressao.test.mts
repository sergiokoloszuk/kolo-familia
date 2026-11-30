// Actions reais; serviços, autenticação e banco controlados. Regressão dos seis casos C2.
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const estado = vi.hoisted(() => ({ client: null as any, resposta: {} as any, pedidos: [] as any[], pedidosResposta: [] as any[] }));
vi.mock("@/lib/ia/provider", () => ({ MODELO_CONVERSA: { openai: "modelo-controlado", anthropic: "modelo-controlado" }, providerConversacionalParaFamilia: () => "openai", gerarConversacional: async (p: any) => {
  estado.pedidosResposta.push(p); return { texto: "Podemos adaptar a brincadeira ao interesse relatado.", provider: "openai", model: "modelo-controlado", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 1 };
} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/server", () => ({ after: () => {} }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => estado.client, createServiceRoleClient: () => estado.client }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: async () => ({ data: { id: "22222222-2222-4222-8222-222222222222" }, error: null }) }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: async () => {} }));
vi.mock("@/lib/ia/plano", () => ({ gerarSecoesPlanoMultiCall: async () => { throw new Error("Sem geração"); }, PlanoIncompletoError: class extends Error {} }));
vi.mock("@/lib/ia/anthropic", () => ({ MODELS: { principal: "controlado" }, getAnthropicClient: () => ({ messages: { stream: (p: any) => {
  estado.pedidos.push(p); return { finalMessage: async () => ({ content: [{ type: "text", text: JSON.stringify(estado.resposta) }], usage: { input_tokens: 1, output_tokens: 1 } }) };
} } }) }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
const { proporAtualizacao, confirmarAtualizacao } = await import("../../../apps/web/src/app/(app)/conversar/actions");
const { extrairAtualizacoes } = await import("../../../apps/web/src/lib/conhecimento/extrair");
const { buildContext } = await import("../../../apps/web/src/lib/ia/context");
const { buildContextBlock } = await import("../../../apps/web/src/lib/ia/prompt");
const { POST } = await import("../../../apps/web/src/app/api/conversar/stream/route");
const { atoIdentidadeAutenticado, atualizarIdentidadeMembro } = await import("../../../apps/web/src/lib/identidade/proveniencia");
const { montarContextoBase } = await import("../../../apps/web/src/lib/ayla/experimental-contexto");
const FAM = "22222222-2222-4222-8222-222222222222", MEMBRO = "33333333-3333-4333-8333-333333333333";
const IRMA = "44444444-4444-4444-8444-444444444444", CONVERSA = "11111111-1111-4111-8111-111111111111";
const FONTE = "55555555-5555-4555-8555-555555555555", DATA = "2026-11-23T10:00:00.000Z";
beforeEach(() => { estado.pedidos.length = 0; estado.pedidosResposta.length = 0; vi.stubGlobal("fetch", async () => { throw new Error("Rede proibida"); }); });
afterEach(() => vi.unstubAllGlobals());
function mundo(fala = "Ela gosta de dinossauros") {
  const b = new BancoMemoria();
  estado.client = { from: (t: string) => b.from(t), auth: { getUser: async () => ({ data: { user: { id: "usuario-ficticio" } }, error: null }) } };
  b.semear("membros_atipicos", [{ id: MEMBRO, family_account_id: FAM, ativo: true, updated_at: DATA, nome: "Mila", data_nascimento: "2022-06-10", perfil: "", genero: "feminino" }, { id: IRMA, family_account_id: FAM, ativo: true, updated_at: DATA, nome: "Lia", data_nascimento: "2020-06-10", perfil: "" }]);
  b.semear("conversas", [{ id: CONVERSA, family_account_id: FAM, membro_atipico_id: MEMBRO, membros_atipicos: { nome: "Mila", data_nascimento: "2022-06-10", perfil: "" } }]);
  b.semear("perfil_vivo_membro", [{ membro_atipico_id: MEMBRO, family_account_id: FAM, updated_at: DATA, como_e: { texto: "Gosta de trens", interesses: ["trens"] }, sensorial: { texto: "Recusa abraços quando cansada" }, categorias_extras: { comunicacao: { texto: "Usa palavras soltas" } } }, { membro_atipico_id: IRMA, family_account_id: FAM, updated_at: DATA, como_e: { interesses: ["desenho"] } }]);
  b.semear("mensagens_skill", [{ id: FONTE, conversa_id: CONVERSA, papel: "user", conteudo: fala, created_at: DATA }]);
  estado.resposta = { kolo_vivo: [{ camada: "camada1", campo: "gostos", subcampo: "hiperfocos", texto: "dinossauros", operacao: "adicionar", citacao: fala, inferido: false }], conquista: null, desafio: null };
  return b;
}
async function preparar() {
  const r = await proporAtualizacao({ conversaId: CONVERSA });
  if (!r.ok) throw new Error(r.error);
  return r;
}
function selecionar(p: Awaited<ReturnType<typeof preparar>>) { return { conversaId: CONVERSA, grupoId: p.referencias.grupoId, ids: p.referencias.perfil }; }
describe("C2 Web, seis reproduções convertidas em regressão", () => {
  it("correção explícita de nascimento exato conserva fonte e chega aos leitores Web e WhatsApp", async () => {
    const b = mundo();
    const r = await atualizarIdentidadeMembro(estado.client, FAM, MEMBRO, { data_nascimento: "2022-06-11" }, atoIdentidadeAutenticado("usuario-ficticio", "configuracoes_membro", true));
    expect(r.status).toBe("aplicado");
    const ctx = await buildContext(estado.client, { familyId: FAM, membroAtipicoId: MEMBRO, skills: [] });
    expect(ctx.membroFoco?.idade).toBe(4);
    expect(buildContextBlock(ctx)).toContain("precisão exata: 4");
    const row = b.linhas("membros_atipicos")[0] as any;
    const wa = montarContextoBase({ familyId: FAM, nomeResponsavel: "Ana", membro: row, perfilVivo: b.linhas("perfil_vivo_membro")[0] as any });
    expect(wa.bloco).toContain("Criança: Mila, 4 anos");
    expect(wa.bloco).toContain("precisão exata: 4");
    expect(row.identidade_proveniencia.atributos.data_nascimento.atual.fonte).toMatchObject({ por: "usuario_autenticado", alvo: { family_account_id: FAM, membro_atipico_id: MEMBRO } });
  });
  it("1. citação exclusiva da Ayla não entra como fato da família", async () => {
    const b = mundo("Estou cansada.");
    b.semear("mensagens_skill", [...b.linhas("mensagens_skill"), { id: "66666666-6666-4666-8666-666666666666", conversa_id: CONVERSA, papel: "assistant", conteudo: "Ela gosta de dinossauros", created_at: "2026-11-23T10:01:00Z" }]);
    estado.resposta.kolo_vivo[0].citacao = "Ela gosta de dinossauros";
    const p = await preparar();
    expect(p.proposta.fatos).toEqual([]); expect(p.referencias.perfil).toEqual([]);
    expect(b.linhas("sugestao_perfil_vivos")).toEqual([]);
  });
  it("2. o controle estrito mantém a rejeição de citação apenas no contexto", async () => {
    mundo();
    const r = await extrairAtualizacoes({ transcript: "Estou cansada.", entradaNormalizada: "Estou cansada.", contextoRecente: "Kolo: Ela gosta de dinossauros", modo: "estrito", fontes: [], via: "web_conversa", koloVivoResumo: "", membro: { nome: "Mila", idade: 4, perfil: "" } });
    expect(r.fatos).toEqual([]);
  });
  it("3. confirmação recupera fonte, natureza e data do servidor; browser não as substitui", async () => {
    const b = mundo("Talvez ela goste de dinossauros");
    const p = await preparar(); expect(p.referencias.perfil).toHaveLength(1);
    const r = await confirmarAtualizacao({ ...selecionar(p), koloVivo: [{ ...p.proposta.koloVivo[0], fato: { inferido: false, natureza: "relato", certeza: "afirmada" } }] });
    expect(r.ok).toBe(true);
    const pv = b.linhas("perfil_vivo_membro")[0] as any;
    const c = pv.categorias_extras.gostos.conhecimento.contribuicoes.at(-1);
    expect(c).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null, fonte: { id: `mensagens_skill:${FONTE}`, papel: "familia", em: DATA }, alvo: { membro_atipico_id: MEMBRO } });
    expect(pv.categorias_extras.gostos.texto).toMatch(/Hipótese/);
  });
  it("4. erro de leitura na confirmação não sobrescreve Perfil nem aprova a fila", async () => {
    const b = mundo(), p = await preparar(), antes = structuredClone(b.linhas("perfil_vivo_membro"));
    estado.client.from = (t: string) => { const q = b.from(t); if (t === "perfil_vivo_membro") q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "leitura falhou" } })) as typeof q.maybeSingle; return q; };
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(false);
    expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
    expect((b.linhas("sugestao_perfil_vivos")[0] as any).status).toBe("pendente");
  });
  it("5. fonte válida soma sem apagar campos, isola irmã e chega ao contexto seguinte", async () => {
    const b = mundo(), irma = structuredClone(b.linhas("perfil_vivo_membro")[1]), p = await preparar();
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    const pv = b.linhas("perfil_vivo_membro")[0] as any;
    expect(pv.sensorial.texto).toBe("Recusa abraços quando cansada");
    expect(pv.categorias_extras.comunicacao.texto).toBe("Usa palavras soltas");
    expect(pv.como_e.interesses).toEqual(["trens"]); expect(b.linhas("perfil_vivo_membro")[1]).toEqual(irma);
    const ctx = await buildContext(estado.client, { familyId: FAM, membroAtipicoId: MEMBRO, skills: [{ codigo: "comunicacao", kolo_vivo_fields: ["gostos"], knowledge_tags: [] } as any], conversaId: CONVERSA, relato: "Como adaptar a brincadeira?" });
    const texto = buildContextBlock(ctx); expect(texto).toContain("dinossauros"); expect(texto).toContain("Mila"); expect(ctx.membroFoco?.idade).toBeNull();
    expect(texto).toContain("2022-06-10"); expect(texto).toContain("origem/precisão não comprovadas");
  });
  it("6. novidade final de conversa longa alcança a extração com sua fonte", async () => {
    const b = mundo();
    b.linhas("mensagens_skill").splice(0);
    b.semear("mensagens_skill", [{ id: "77777777-7777-4777-8777-777777777777", conversa_id: CONVERSA, papel: "user", conteudo: "contexto antigo ".repeat(600), created_at: "2026-11-22T10:00:00Z" }, { id: FONTE, conversa_id: CONVERSA, papel: "user", conteudo: "Ela gosta de dinossauros", created_at: DATA }]);
    const p = await preparar(); expect(estado.pedidos[0].messages[0].content).toContain("Ela gosta de dinossauros");
    expect(p.proposta.fatos[0].fonte?.id).toBe(`mensagens_skill:${FONTE}`);
  });
  it("recorte do prompt não corta o qualificador da fonte original longa", async () => {
    const b = mundo("Talvez " + "num contexto ainda por entender ".repeat(450) + "ela goste de dinossauros");
    estado.resposta.kolo_vivo[0].citacao = "ela goste de dinossauros";
    const p = await preparar();
    expect(estado.pedidos[0].messages[0].content).not.toContain("Talvez ");
    expect(p.proposta.fatos[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta" });
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    const c = (b.linhas("perfil_vivo_membro")[0] as any).categorias_extras.gostos.conhecimento.contribuicoes.at(-1);
    expect(c).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null, fonte: { id: `mensagens_skill:${FONTE}`, em: DATA } });
  });
  it("nome da irmã no início de cláusula longa não desaparece junto do recorte", async () => {
    mundo("Lia " + "num contexto bem detalhado ".repeat(450) + "gosta de dinossauros");
    estado.resposta.kolo_vivo[0].citacao = "gosta de dinossauros";
    const p = await preparar(); expect(p.referencias.perfil).toEqual([]);
  });
  it("rejeita IDs de outro grupo, fonte removida e confirmação antiga sem referência", async () => {
    const b = mundo(), p = await preparar(), antes = structuredClone(b.linhas("perfil_vivo_membro"));
    expect((await confirmarAtualizacao({ ...selecionar(p), grupoId: "88888888-8888-4888-8888-888888888888" })).ok).toBe(false);
    b.linhas("mensagens_skill").splice(0);
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(false);
    expect((await confirmarAtualizacao({ conversaId: CONVERSA, koloVivo: p.proposta.koloVivo })).ok).toBe(false);
    expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("retry confirmado não duplica a contribuição", async () => {
    const b = mundo(), p = await preparar();
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    const antes = structuredClone(b.linhas("perfil_vivo_membro"));
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("fila aprovada com Perfil ausente não recria memória excluída", async () => {
    const b = mundo(), p = await preparar();
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    b.linhas("perfil_vivo_membro").splice(0);
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(false);
    expect(b.linhas("perfil_vivo_membro")).toHaveLength(0);
  });
  it("fonte nomeia a irmã: alvo da conversa não autoriza atribuir o fato à Mila", async () => {
    const b = mundo("Lia gosta de dinossauros");
    const antes = structuredClone(b.linhas("perfil_vivo_membro"));
    const p = await preparar();
    expect(p.referencias.perfil).toEqual([]);
    expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("duas crianças em cláusulas separadas: preserva a citação específica do alvo", async () => {
    const b = mundo("Mila gosta de dinossauros; Lia prefere desenho");
    estado.resposta.kolo_vivo[0].citacao = "Mila gosta de dinossauros";
    const p = await preparar(); expect(p.referencias.perfil).toHaveLength(1);
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    const c = (b.linhas("perfil_vivo_membro")[0] as any).categorias_extras.gostos.conhecimento.contribuicoes.at(-1);
    expect(c.citacao_contexto).toBe("Mila gosta de dinossauros;");
    expect(c.alvo.membro_atipico_id).toBe(MEMBRO);
  });
  it("fila aprovada não reativa contribuição retirada nem substituída", async () => {
    for (const status of ["retirado", "substituido"] as const) {
      const b = mundo(), p = await preparar();
      expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
      const perfil = b.linhas("perfil_vivo_membro")[0] as any;
      perfil.categorias_extras.gostos.conhecimento.contribuicoes.at(-1).estado = status;
      const antes = structuredClone(b.linhas("perfil_vivo_membro"));
      expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(false);
      expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
    }
  });
  it("status da fila falhou e contribuição foi retirada depois: retry pendente não afirma novo salvamento", async () => {
    const b = mundo(), p = await preparar();
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    (b.linhas("sugestao_perfil_vivos")[0] as any).status = "pendente";
    (b.linhas("perfil_vivo_membro")[0] as any).categorias_extras.gostos.conhecimento.contribuicoes.at(-1).estado = "retirado";
    const antes = structuredClone(b.linhas("perfil_vivo_membro"));
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(false);
    expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
    expect((b.linhas("sugestao_perfil_vivos")[0] as any).status).toBe("pendente");
  });
  it("no turno posterior a rota Web envia o estado salvo ao provider, sem expor o envelope técnico", async () => {
    const b = mundo("Talvez ela goste de dinossauros"), p = await preparar();
    expect((await confirmarAtualizacao(selecionar(p))).ok).toBe(true);
    b.semear("specialist_prompt_templates", [{ id: "skill-ficticia", name: "comunicacao", display_name: "comunicacao", ativo: true, objective: "Apoiar comunicação", tone: "acolhedor", scope: "Orientação parental", limits: "Não diagnosticar", kolo_vivo_fields: ["como_e", "comunicacao"], knowledge_tags: [], routing_keywords: ["brincadeira"], routing_priority: 1, fallback_questions: [] }]);
    b.semear("mensagens_skill", [{ id: "99999999-9999-4999-8999-999999999999", conversa_id: CONVERSA, papel: "user", conteudo: "Como adaptar essa brincadeira?", created_at: "2026-11-23T10:02:00Z" }]);
    const r = await POST(new Request("http://bancada.invalid/api/conversar/stream", { method: "POST", body: JSON.stringify({ conversaId: CONVERSA }), headers: { "Content-Type": "application/json" } }) as never);
    expect(r.status).toBe(200); expect(await r.text()).toContain("interesse relatado");
    expect(estado.pedidosResposta).toHaveLength(1);
    const pedido = JSON.stringify(estado.pedidosResposta[0]);
    expect(pedido).toContain("dinossauros"); expect(pedido).toContain("Hipótese");
    expect(pedido).toContain("Mila"); expect(pedido).not.toContain('"operacao_id"');
  });
});
