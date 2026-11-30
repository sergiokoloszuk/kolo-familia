import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { montarMundo, inboundDe, passouPeloExperimental, type Mundo } from "./__harness/cenario";
import { clienteFalso, type Registro } from "./__harness/modelo";
import { avaliarFatos, type FonteFato } from "@/lib/conhecimento/fato";
import type { ParamsExtracao } from "@/lib/conhecimento/extrair";
import { aplicarContribuicoesNoMembro } from "@/lib/kolo-vivo/incorporar";
import { novoId } from "./__harness/banco-memoria";

// Modelo/extrator controlados; orquestração, escrita e releitura reais, banco em memória.
// Não mede qualidade semântica da extração, RLS, concorrência de Postgres ou produção.
const estado = vi.hoisted(() => ({ systems: [] as string[], itens: [] as Array<{ camada: "camada1" | "camada2"; campo: string; subcampo: string | null; texto: string; operacao: "adicionar" | "reescrever"; citacao: string }>, logs: [] as Array<Record<string, unknown>>, fontes: [] as Array<readonly FonteFato[]>, escritorIniciado: false, semFato: false, fabricasServico: 0 }));
const registros: Registro[] = [];
const ref: { mundo: Mundo | null; alvo: string | null } = { mundo: null, alvo: null };
// Loaders internos (ai_prompts/vetos) continuam reais, mas precisam usar o
// mesmo banco sintético. URL/chave fictícias não transformam SDK em memória.
vi.mock("@/lib/supabase/server", async original => ({
  ...await original<Record<string, unknown>>(),
  createServiceRoleClient: () => {
    if (!ref.mundo) throw new Error("Mundo sintético ausente");
    estado.fabricasServico++;
    return ref.mundo.db.cliente();
  },
}));
vi.mock("./whatsappSender", () => ({
  enviarTexto: async (p: { phoneE164: string; texto: string }) => { ref.mundo?.enviadas.push({ texto: p.texto, para: p.phoneE164 }); return { messageId: "m", raw: {} }; },
  enviarDocumento: async () => ({ messageId: "d", raw: {} }), enviarImagem: async () => ({ messageId: "i", raw: {} }), sendVideoGuia: async () => ({ messageId: "v", raw: {} }), parseZapiWebhook: () => null,
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "modelo-falso", anthropic: "modelo-falso" },
  providerConversacionalParaFamilia: () => "openai",
  gerarConversacional: async (p: { system: string }) => {
    estado.systems.push(p.system);
    return { texto: '{"fala":"Vamos pensar nessa situação com calma.","campo_investigado":null}', provider: "openai", model: "modelo-falso", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 1 };
  },
}));
vi.mock("./anthropic", async original => ({ ...await original<Record<string, unknown>>(), getAylaAnthropicClient: () => clienteFalso({ alvo: ref.alvo }, registros) }));
vi.mock("@/lib/conhecimento/extrair", async original => ({
  ...await original<Record<string, unknown>>(),
  extrairAtualizacoes: async (p: ParamsExtracao) => {
    estado.escritorIniciado = true; estado.fontes.push(p.fontes ?? []);
    if (estado.semFato) return { koloVivo: structuredClone(estado.itens), conquista: null, desafio: null, fatos: [], rejeitados: [] };
    // Controla candidatos do modelo, mas mantém o contrato rico e a validação
    // real contra os inbounds persistidos fornecidos por extrairDoTurno.
    const r = avaliarFatos({ candidatos: estado.itens.map(i => ({ camada: i.camada, campo: i.campo, subcampo: i.subcampo, valor: i.texto, operacao: i.operacao, citacao: i.citacao, inferido: false })),
      temMembro: Boolean(p.membro), entradaNormalizada: p.entradaNormalizada ?? "", fontes: p.fontes, modo: p.modo,
      procedenciaBase: { via: p.via, em: new Date().toISOString() } });
    return { koloVivo: r.aceitos.map(fato => ({ camada: fato.camada, campo: fato.campo, subcampo: fato.subcampo, texto: fato.valor, operacao: fato.operacao, fato })), fatos: r.aceitos, rejeitados: r.rejeitados, conquista: null, desafio: null };
  },
}));
vi.mock("@/lib/log", () => ({ logEvent: async (e: Record<string, unknown>) => { estado.logs.push(e); } }));
const { processInbound } = await import("./orchestrator");
const antes = { allow: process.env.AYLA_EXPERIMENTAL_FAMILY_IDS, escrita: process.env.KOLO_EXTRATOR_ESCRITA };
let tentativasFetch = 0;
beforeEach(() => { estado.systems.length = 0; estado.itens.length = 0; estado.logs.length = 0; estado.fontes.length = 0; estado.escritorIniciado = false; estado.semFato = false; estado.fabricasServico = 0; registros.length = 0; tentativasFetch = 0; process.env.KOLO_EXTRATOR_ESCRITA = "todas"; vi.stubGlobal("fetch", async () => { tentativasFetch++; throw new Error("Rede proibida nesta bancada"); }); });
afterEach(() => {
  if (antes.allow === undefined) delete process.env.AYLA_EXPERIMENTAL_FAMILY_IDS; else process.env.AYLA_EXPERIMENTAL_FAMILY_IDS = antes.allow;
  if (antes.escrita === undefined) delete process.env.KOLO_EXTRATOR_ESCRITA; else process.env.KOLO_EXTRATOR_ESCRITA = antes.escrita;
  vi.unstubAllGlobals();
  expect(tentativasFetch, "a fixture deixou escapar consulta HTTP fora do BancoMemoria").toBe(0);
});
async function familia() {
  const m = montarMundo({ criancas: [
    { nome: "Mila", nascimento: "2022-06-10", genero: "feminino", extras: { gostos: { texto: "Paixões do momento: trens", atualizado_em: new Date().toISOString() } } },
    { nome: "Luna", nascimento: "2018-04-02", genero: "feminino", extras: { gostos: { texto: "Paixões do momento: planetas", atualizado_em: new Date().toISOString() } } },
  ] });
  process.env.AYLA_EXPERIMENTAL_FAMILY_IDS = m.familyId;
  ref.mundo = m; ref.alvo = m.membros.Mila;
  // A linha real possui updated_at para CAS; o harness genérico não aplica
  // defaults/triggers do banco. Não altera o harness compartilhado.
  for (const row of m.db.linhas("perfil_vivo_membro")) row.updated_at = new Date().toISOString();
  // O gosto anterior deste positivo é relato confirmado, não um carimbo
  // recente sobre legado. Origem sintética persistida + mesmo writer real.
  const fonteAnterior: FonteFato = { id: `ayla_messages:${novoId("msg")}`, alvo: { family_account_id: m.familyId, membro_atipico_id: m.membros.Mila }, papel: "familia", texto: "A Mila gosta de trens.", em: new Date(Date.now() - 300_000).toISOString() };
  m.db.semear("ayla_messages", [{ id: fonteAnterior.id.slice("ayla_messages:".length), family_account_id: m.familyId, membro_atipico_id: m.membros.Mila, direcao: "inbound", texto: fonteAnterior.texto, recebida_em: fonteAnterior.em, created_at: fonteAnterior.em }]);
  const anterior = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "gostos", subcampo: "hiperfocos", valor: "trens", operacao: "adicionar", citacao: fonteAnterior.texto }], temMembro: true, entradaNormalizada: fonteAnterior.texto, fontes: [fonteAnterior], modo: "estrito", procedenciaBase: { via: "whatsapp_texto", em: fonteAnterior.em! } }).aceitos[0];
  expect(await aplicarContribuicoesNoMembro(m.db.cliente(), fonteAnterior.alvo, [{ camada: anterior.camada, campo: anterior.campo, subcampo: anterior.subcampo, texto: anterior.valor, operacao: anterior.operacao, fato: anterior }], { alvo: fonteAnterior.alvo, fontes: [fonteAnterior], instante: new Date().toISOString(), operacaoId: "gosto-anterior", confirmacao: { fonteId: fonteAnterior.id, em: fonteAnterior.em! } })).toMatchObject({ status: "aplicado" });
  estado.itens.push({ camada: "camada1", campo: "gostos", subcampo: "hiperfocos", texto: "animais", operacao: "adicionar", citacao: "A Mila agora também gosta de animais." });
  return m;
}

describe("M02: aprender e usar no turno seguinte", () => {
  it("adiciona a novidade à criança certa e a releitura envia os dois gostos ao modelo", async () => {
    const m = await familia();
    await processInbound(m.db.cliente(), inboundDe(m, "A Mila agora também gosta de animais."));
    expect(passouPeloExperimental(m)).toBe(true);
    const perfil = m.db.linhas("perfil_vivo_membro").find(p => p.membro_atipico_id === m.membros.Mila)!;
    const texto = ((perfil.categorias_extras as Record<string, { texto: string }>).gostos).texto;
    expect(texto).toContain("trens"); expect(texto).toContain("animais");
    const fonte = estado.fontes.flat().find(f => f.texto === "A Mila agora também gosta de animais.")!;
    expect(fonte).toBeDefined();
    const inbound = m.db.linhas("ayla_messages").find(row => `ayla_messages:${row.id}` === fonte.id);
    expect(inbound).toMatchObject({ family_account_id: m.familyId, direcao: "inbound", texto: fonte.texto });
    const conhecimento = (perfil.categorias_extras as Record<string, { conhecimento: { contribuicoes: Array<Record<string, unknown>> } }>).gostos.conhecimento;
    expect(conhecimento.contribuicoes.find(c => c.valor === "animais")).toMatchObject({ alvo: { family_account_id: m.familyId, membro_atipico_id: m.membros.Mila }, fonte: { id: fonte.id, em: fonte.em }, natureza: "relato" });
    const irma = m.db.linhas("perfil_vivo_membro").find(p => p.membro_atipico_id === m.membros.Luna)!;
    expect(JSON.stringify(irma)).not.toContain("animais");
    estado.itens.length = 0; estado.systems.length = 0;
    await processInbound(m.db.cliente(), inboundDe(m, "Como posso brincar com a Mila?"));
    const produtor = estado.systems.find(s => s.includes("<o_que_ja_sabemos>"))!;
    const bloco = produtor.match(/<o_que_ja_sabemos>([\s\S]*?)<\/o_que_ja_sabemos>/)?.[1] ?? produtor;
    expect(produtor.includes("trens"), bloco).toBe(true); expect(produtor).toContain("animais"); expect(produtor).not.toContain("planetas");
    expect(estado.fabricasServico, "a fábrica interna não foi exercitada pelo cenário").toBeGreaterThan(0);
  }, 30000);

  it("falha de leitura antes da escrita não autoriza substituir o Perfil por uma seção vazia", async () => {
    const m = await familia();
    const anterior = structuredClone(m.db.linhas("perfil_vivo_membro"));
    const from = m.db.from.bind(m.db);
    m.db.from = (tabela: string) => {
      const q = from(tabela);
      if (tabela === "perfil_vivo_membro") q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "leitura artificialmente indisponível" } })) as unknown as typeof q.maybeSingle;
      return q;
    };
    await processInbound(m.db.cliente(), inboundDe(m, "A Mila agora também gosta de animais."));
    expect(passouPeloExperimental(m)).toBe(true);
    expect(m.db.linhas("perfil_vivo_membro")).toEqual(anterior);
    expect(estado.logs.some(l => l.kind === "extrator_escrita_falhou")).toBe(true);
  }, 30000);

  it("falha na única leitura do aplicador cancela o CAS sem escrita ou aprovação", async () => {
    const m = await familia();
    const anterior = structuredClone(m.db.linhas("perfil_vivo_membro"));
    const escritasAnteriores = m.db.escritas.length;
    const from = m.db.from.bind(m.db);
    let leiturasDoEscritor = 0;
    m.db.from = tabela => {
      const q = from(tabela);
      const single = q.maybeSingle.bind(q);
      if (tabela === "perfil_vivo_membro") q.maybeSingle = (() => {
        if (estado.escritorIniciado && ++leiturasDoEscritor === 1) return Promise.resolve({ data: null, error: { message: "falha na leitura do CAS" } });
        return single();
      }) as unknown as typeof q.maybeSingle;
      return q;
    };
    await processInbound(m.db.cliente(), inboundDe(m, "A Mila agora também gosta de animais."));
    expect(leiturasDoEscritor).toBe(1);
    expect(m.db.linhas("perfil_vivo_membro")).toEqual(anterior);
    expect(estado.logs.some(l => l.kind === "extrator_escrita_falhou")).toBe(true);
    expect(m.db.escritas.slice(escritasAnteriores).filter(e => e.tabela === "perfil_vivo_membro")).toEqual([]);
    expect(m.db.linhas("sugestao_perfil_vivos").filter(s => s.status === "aprovada")).toEqual([]);
  }, 30000);
  it("candidato legado sem fato e fonte canônicos não é aprendido", async () => {
    const m = await familia(), anterior = structuredClone(m.db.linhas("perfil_vivo_membro")); estado.semFato = true;
    await processInbound(m.db.cliente(), inboundDe(m, "A Mila agora também gosta de animais."));
    expect(estado.escritorIniciado).toBe(true); expect(passouPeloExperimental(m)).toBe(true);
    expect(m.db.linhas("perfil_vivo_membro")).toEqual(anterior); expect(m.db.linhas("sugestao_perfil_vivos").filter(s => s.status === "aprovada")).toEqual([]);
  }, 30000);
});
