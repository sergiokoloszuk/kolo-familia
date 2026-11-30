/**
 * Executa processInbound do SHA servido: menu até a consulta da escolha;
 * botão elegível até geração/provedor substituídos e persistência em memória.
 * O modo normal não prova fala do modelo, SQL aplicado nem entrega no WhatsApp.
 * O modo explícito AYLA_LIVE_MODEL_BASELINE=1 usa apenas GET de catálogo/acervo
 * e POST do modelo; o parser posterior à resposta é substituído para não
 * sair da fronteira de leitura da bancada. Nunca envia WhatsApp.
 */
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { montarMundo, inboundDe } from "@/lib/ayla/__harness/cenario";
import { montarMenuTemas, textoDoMenu } from "@/lib/conducao/entrada-guiada";

const probe = vi.hoisted(() => ({ calls: [] as any[], sends: [] as string[], network: [] as string[], logs: [] as any[], permitirEnvioFalso: false, geracoes: [] as any[], aprofundamentoReal: false, saidaAprofundada: null as any, pararAposMenu: true, turnoCompleto: false, modeloReal: false, decisoes: [] as any[], decisaoReal: null as any, respostas: [] as any[], saidaReal: null as any }));
const STOP = "BASELINE_PAROU_APOS_ESCOLHA";
const nativeFetch = globalThis.fetch;

vi.mock("@/lib/ayla/whatsappSender", () => ({
  enviarTexto: async ({ texto }: { texto: string }) => {
    probe.sends.push(texto);
    if (!probe.permitirEnvioFalso) throw Error("Envio inesperado antes da escolha");
    return { messageId: "provider-falso-1", raw: { id: "provider-falso-1" } };
  },
  enviarListaBotoes: async () => { probe.sends.push("botoes"); throw Error("Botão inesperado"); },
}));
vi.mock("@/lib/ayla/parser", async (original) => {
  const real = await original<any>();
  return { ...real, parseInbound: async (...args: any[]) => probe.modeloReal ? {
    membro_atipico_id: null, confianca_identificacao: 0, conquista: null,
    desafio: null, emocao_mae: null, possivel_gatilho: null,
    observacao_livre: null, quem_estava: null, estado_adulto: null,
    reacao_adulto: null, confianca_camada_adulto: 0,
    sugestao_kolo_vivo: false, confianca: 0, precisa_clarificar: null,
  } : real.parseInbound(...args) };
});
vi.mock("@/lib/ayla/aprofundamento", async (original) => {
  const real = await original<any>();
  return {
    ...real,
    gerarRespostaAprofundada: async (_db: unknown, params: any) => {
      probe.geracoes.push(params);
      if (probe.aprofundamentoReal) {
        const resposta = await real.gerarRespostaAprofundada(_db, params);
        probe.saidaAprofundada = resposta;
        return resposta;
      }
      return {
        texto: "Resposta sintética do ramo, sem consulta ao modelo.",
        outputType: "aprofundamento_teste",
        repertorio: { skills: [], boasPraticasIds: [] },
        metrica: { preparacaoMs: 0, contextoMs: 0, modeloMs: 0, totalMs: 0, provider: "falso", modelo: "nenhum", tokensEntrada: 0, tokensSaida: 0, tentativas: 1 },
      };
    },
  };
});
vi.mock("@/lib/ia/router", async (original) => {
  const real = await original<any>();
  return { ...real, routeSkillsAI: async (input: string, skills: any[], options: any) =>
    probe.aprofundamentoReal ? real.routeSkills(input, skills, options) : real.routeSkillsAI(input, skills, options) };
});
vi.mock("@/lib/conducao/decisao-do-turno", async (original) => {
  const real = await original<any>();
  return { ...real, decidirTurno: async (params: any) => {
    if (!probe.turnoCompleto) throw Error("Decisor inesperado no baseline truncado");
    probe.decisoes.push(params);
    if (probe.modeloReal) {
      const decisao = await real.decidirTurno(params);
      probe.decisaoReal = decisao;
      return decisao;
    }
    return { intencao: "outro", tema: null, aceite: null, skills: [], pedidoExplicito: false,
      continuacao: false, necessidadeConhecimento: "nenhum", temaConhecimento: null,
      naturezaEmocional: null, pediuParaContar: false, skillsAvaliadas: true };
  } };
});
vi.mock("@/lib/ayla/experimental", async (original) => {
  const real = await original<any>();
  return { ...real,
    ehFamiliaExperimental: async () => probe.turnoCompleto,
    responderExperimental: async (_db: unknown, params: any) => {
      if (!probe.turnoCompleto) throw Error("Produtor inesperado no baseline truncado");
      probe.respostas.push(params);
      if (probe.modeloReal) {
        const resposta = await real.responderExperimental(_db, params);
        probe.saidaReal = resposta;
        return resposta;
      }
      return { texto: "Resposta sintética do produtor para esta escolha.", membroId: params.membroPreferidoId ?? null,
        metrica: { consultasBanco: 0, chamadasLLM: 0, tokensEntrada: 0, tokensSaida: 0,
          msContexto: 0, msModelo: 0, msInspecao: 0, msTotal: 0, provider: "falso", modelo: "nenhum" } };
    },
  };
});
vi.mock("@/lib/ayla/lote-inbound", () => ({
  aguardarTurnoDaMae: async (_db: unknown, p: { textoAtual: string }) => ({ texto: p.textoAtual, ids: [] }),
  confirmarTurnoAindaAtual: async () => true,
  descartarTurnoPendente: async () => {},
}));
vi.mock("@/lib/ayla/entrada-guiada-estado", async (original) => {
  const real = await original<any>();
  return {
    ...real,
    escolhaDoMenu: async (db: any, familyId: string, texto: string) => {
      const result = await real.escolhaDoMenu(db, familyId, texto);
      const { data } = await db.from("ayla_messages").select("id,texto,direcao").eq("family_account_id", familyId).eq("direcao", "inbound");
      probe.calls.push({ texto, result, inbounds: data });
      if (probe.pararAposMenu) throw Error("BASELINE_PAROU_APOS_ESCOLHA");
      return result;
    },
  };
});
// Logs não precisam de Supabase global nem credenciais nesta bancada.
vi.mock("@/lib/log", () => ({ logEvent: async (e: any) => { probe.logs.push(e); }, logServerError: async (kind: string) => { probe.logs.push({ kind }); } }));
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async (_key: string, fallback: string) => fallback }));

import { processInbound } from "@/lib/ayla/orchestrator";

beforeEach(() => {
  probe.calls.length = 0; probe.sends.length = 0; probe.network.length = 0; probe.logs.length = 0; probe.geracoes.length = 0; probe.aprofundamentoReal = false; probe.saidaAprofundada = null; probe.decisoes.length = 0; probe.decisaoReal = null; probe.respostas.length = 0; probe.saidaReal = null; probe.permitirEnvioFalso = false; probe.pararAposMenu = true; probe.turnoCompleto = false; probe.modeloReal = false;
  vi.stubGlobal("fetch", async (input: unknown) => { probe.network.push(String(input)); throw Error("Rede proibida no baseline offline"); });
  vi.stubEnv("AYLA_EXPERIMENTAL_TODAS", "false");
  vi.stubEnv("KOLO_EXTRATOR_SOMBRA", "false");
  vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "off");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

for (const spec of [
  { id: "menu recente", hours: 0, input: "1" },
  { id: "menu expirado", hours: 25, input: "1" },
  { id: "menu literal", hours: 0, input: "menu" },
  { id: "número no relato não é escolha", hours: 0, input: "Ela tem 2 anos" },
]) {
  test(`ANTES integrado até escolha: ${spec.id}`, async () => {
    const world = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
    const menu = textoDoMenu({ menu: montarMenuTemas(["comunicacao"]), nomeCrianca: "Lia" });
    world.db.semear("ayla_messages", [{ family_account_id: world.familyId, membro_atipico_id: world.membros.Lia, direcao: "outbound", tipo: "entrada_guiada", texto: menu, created_at: new Date(Date.now() - spec.hours * 3600000 - 120000).toISOString() }]);
    const realMenu = await vi.importActual<any>("@/lib/ayla/entrada-guiada-estado");
    const antesDoTurno = await realMenu.escolhaDoMenu(world.db.cliente(), world.familyId, spec.input);
    if (spec.id === "menu recente") expect(antesDoTurno?.chaves).toEqual(["comunicacao"]);
    else expect(antesDoTurno).toBeNull();
    await expect(processInbound(world.db.cliente(), inboundDe(world, spec.input))).rejects.toThrow(STOP);
    expect(probe.calls).toHaveLength(1);
    expect(probe.calls[0].inbounds.some((r: any) => r.texto === spec.input)).toBe(true);
    expect(probe.calls[0].result).toBeNull();
    expect(probe.network).toEqual([]);
    expect(probe.sends).toEqual([]);
    console.log(JSON.stringify({ caso: spec.id, sha: process.env.AYLA_BASELINE_SHA, antesDoTurno, inboundJaPersistido: true, escolha: probe.calls[0].result, parada: STOP, envio: false }));
  });
}

function mundoComMenu() {
  const world = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  world.db.semear("ayla_messages", [{ family_account_id: world.familyId, membro_atipico_id: world.membros.Lia, direcao: "outbound", tipo: "entrada_guiada", texto: textoDoMenu({ menu: montarMenuTemas(["comunicacao"]), nomeCrianca: "Lia" }), created_at: new Date(Date.now() - 120000).toISOString() }]);
  return world;
}

test("ANTES: webhook já persistido é descartado antes de escolha ou envio", async () => {
  const world = mundoComMenu();
  const inbound = inboundDe(world, "1");
  world.db.semear("ayla_messages", [{ family_account_id: world.familyId, direcao: "inbound", texto: "1", zaap_message_id: inbound.messageId }]);
  const result = await processInbound(world.db.cliente(), inbound);
  expect(result).toEqual({ tratada: false, familia: world.familyId });
  expect(world.db.linhas("ayla_messages").filter((r) => r.zaap_message_id === inbound.messageId)).toHaveLength(1);
  expect(probe.calls).toHaveLength(0); expect(probe.sends).toEqual([]); expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: "webhook-duplicado", result, inboundsComMesmoId: 1, envio: false }));
});

test("ANTES: retry após interrupção antes do decisor também é descartado", async () => {
  const world = mundoComMenu(); const inbound = inboundDe(world, "1");
  await expect(processInbound(world.db.cliente(), inbound)).rejects.toThrow(STOP);
  const result = await processInbound(world.db.cliente(), inbound);
  expect(result).toEqual({ tratada: false, familia: world.familyId });
  expect(probe.calls).toHaveLength(1); expect(probe.sends).toEqual([]); expect(probe.network).toEqual([]);
  expect(world.db.linhas("ayla_messages").filter((r) => r.direcao === "inbound")).toHaveLength(1);
  console.log(JSON.stringify({ caso: "retry-apos-interrupcao", interrupcaoInjetada: STOP, result, envio: false, limite: "Não prova recuperação posterior por cron" }));
});

test("ANTES: novo número depois de outra resposta não reutiliza menu consumido", async () => {
  const world = mundoComMenu();
  world.db.semear("ayla_messages", [{ family_account_id: world.familyId, direcao: "inbound", texto: "Vamos falar da escola", created_at: new Date(Date.now() - 60000).toISOString() }]);
  const realMenu = await vi.importActual<any>("@/lib/ayla/entrada-guiada-estado");
  expect(await realMenu.escolhaDoMenu(world.db.cliente(), world.familyId, "1")).toBeNull();
  await expect(processInbound(world.db.cliente(), inboundDe(world, "1"))).rejects.toThrow(STOP);
  expect(probe.calls[0].result).toBeNull(); expect(probe.calls[0].inbounds).toHaveLength(2);
  expect(probe.sends).toEqual([]); expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: "numero-apos-consumo", escolha: null, inbounds: 2, envio: false }));
});

test("ANTES: falha em claim e insert é registrada, mas turno alcança escolha sem inbound salvo", async () => {
  const world = mundoComMenu();
  world.db.falhamAoEscrever.add("ayla_messages");
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  await expect(processInbound(world.db.cliente(), inboundDe(world, "1"))).rejects.toThrow(STOP);
  expect(probe.calls).toHaveLength(1);
  expect(probe.calls[0].inbounds).toHaveLength(0);
  expect(probe.calls[0].result?.chaves).toEqual(["comunicacao"]);
  expect(errors.mock.calls.some((c) => String(c[0]).includes("claim de idempotência falhou"))).toBe(true);
  expect(errors.mock.calls.some((c) => String(c[0]).includes("persistência inbound sem dedup falhou"))).toBe(true);
  expect(probe.sends).toEqual([]); expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: "falha-dupla-persistencia-inbound", escolha: probe.calls[0].result, inboundPersistido: false, errosConferidos: 2, envio: false }));
});

for (const falhaRpc of [false, true]) test(`ANTES: botão com RPC ${falhaRpc ? "em erro" : "vazia"} termina sem resposta`, async () => {
  const world = mundoComMenu();
  vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "on");
  const rpc = vi.fn(async (_name: string, _params: Record<string, unknown>) => ({ data: falhaRpc ? null : [], error: falhaRpc ? { message: "Falha sintética de RPC" } : null }));
  const db = { ...(world.db.cliente() as any), rpc };
  const { idDoBotao } = await vi.importActual<any>("@/lib/ayla/aprofundamento");
  const ofertaId = "00000000-0000-4000-8000-000000000001";
  const result = await processInbound(db, { ...inboundDe(world, "Como lidar agora"), interacao: { tipo: "botao", label: "Como lidar agora", id: idDoBotao(ofertaId, "aprofundar_lidar"), referenceMessageId: "referencia-sintetica" } });
  expect(rpc).toHaveBeenCalledTimes(1);
  expect(rpc.mock.calls[0]).toEqual(["reivindicar_aprofundamento_ayla", expect.objectContaining({ p_oferta_id: ofertaId, p_family_account_id: world.familyId, p_ramo: "aprofundar_lidar", p_reference_message_id: "referencia-sintetica" })]);
  expect(result).toEqual({ tratada: true, familia: world.familyId });
  expect(probe.logs.some((l) => l.kind === "aprofundamento_escolha_ignorada")).toBe(true);
  if (falhaRpc) expect(probe.logs.some((l) => l.kind === "aprofundamento_reivindicacao_falhou")).toBe(true);
  expect(probe.calls).toHaveLength(0); expect(probe.sends).toEqual([]); expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: falhaRpc ? "botao-rpc-erro" : "botao-rpc-vazia", result, envio: false, limite: "RPC substituída: não executa SQL de expiração/reivindicação nem concorrência" }));
});

test("ANTES: botão elegível alcança geração e tentativa de envio, ambos falsos", async () => {
  const world = mundoComMenu();
  vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "on");
  probe.permitirEnvioFalso = true;
  const ofertaId = "00000000-0000-4000-8000-000000000002";
  world.db.semear("ayla_aprofundamento_ofertas", [{ id: ofertaId, family_account_id: world.familyId, status: "escolhida" }]);
  const { idDoBotao } = await vi.importActual<any>("@/lib/ayla/aprofundamento");
  const rpc = vi.fn(async () => ({ data: [{
    oferta_id: ofertaId,
    membro_atipico_id: world.membros.Lia,
    source_inbound_message_id: "origem-entrada-falsa",
    source_outbound_message_id: "origem-saida-falsa",
    opcoes: ["aprofundar_lidar"],
    criada_em: new Date(Date.now() - 60000).toISOString(),
  }], error: null }));
  const db = { ...(world.db.cliente() as any), rpc };
  const result = await processInbound(db, {
    ...inboundDe(world, "Como lidar agora"),
    interacao: { tipo: "botao", label: "Como lidar agora", id: idDoBotao(ofertaId, "aprofundar_lidar"), referenceMessageId: "referencia-sintetica" },
  });
  expect(rpc).toHaveBeenCalledTimes(1);
  expect(probe.geracoes).toHaveLength(1);
  expect(probe.geracoes[0]).toEqual(expect.objectContaining({ familyId: world.familyId, membroId: world.membros.Lia, ramo: "aprofundar_lidar" }));
  expect(probe.sends).toContain("Resposta sintética do ramo, sem consulta ao modelo.");
  expect(result).toEqual(expect.objectContaining({ tratada: true, familia: world.familyId }));
  expect(world.db.linhas("ayla_aprofundamento_ofertas").find((r) => r.id === ofertaId)?.status).toBe("respondida");
  expect(world.db.linhas("ayla_messages").some((r) => r.direcao === "outbound" && r.tipo === "aprofundamento_resposta" && r.texto === "Resposta sintética do ramo, sem consulta ao modelo.")).toBe(true);
  expect(probe.logs.some((l) => l.kind === "aprofundamento_respondido")).toBe(true);
  expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: "botao-elegivel", sha: process.env.AYLA_BASELINE_SHA, rpc: "falsa", geracao: "falsa", provedor: "falso", envioTentado: probe.sends, result }));
});

test("ANTES: dois cliques distintos da mesma oferta geram uma resposta e depois silêncio", async () => {
  const world = mundoComMenu();
  vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "on");
  probe.permitirEnvioFalso = true;
  const ofertaId = "00000000-0000-4000-8000-0000000000b2";
  world.db.semear("ayla_aprofundamento_ofertas", [{ id: ofertaId, family_account_id: world.familyId, status: "oferecida" }]);
  const { idDoBotao } = await vi.importActual<any>("@/lib/ayla/aprofundamento");
  let reivindicacoes = 0;
  const rpc = vi.fn(async () => {
    if (++reivindicacoes !== 1) return { data: [], error: null };
    // Simula somente o efeito da reivindicação; não executa nem prova a RPC SQL.
    Object.assign(world.db.linhas("ayla_aprofundamento_ofertas").find((r) => r.id === ofertaId)!, { status: "escolhida" });
    return { data: [{
      oferta_id: ofertaId, membro_atipico_id: world.membros.Lia,
      source_inbound_message_id: "origem-entrada-falsa", source_outbound_message_id: "origem-saida-falsa",
      opcoes: ["aprofundar_lidar"], criada_em: new Date(Date.now() - 60000).toISOString(),
    }], error: null };
  });
  const db = { ...(world.db.cliente() as any), rpc };
  const clique = () => ({ ...inboundDe(world, "Como lidar agora"),
    interacao: { tipo: "botao" as const, label: "Como lidar agora",
      id: idDoBotao(ofertaId, "aprofundar_lidar"), referenceMessageId: "referencia-sintetica" } });
  const primeiro = await processInbound(db, clique());
  const segundo = await processInbound(db, clique());
  expect(rpc).toHaveBeenCalledTimes(2);
  expect(primeiro).toEqual(expect.objectContaining({ tratada: true, familia: world.familyId }));
  expect(segundo).toEqual({ tratada: true, familia: world.familyId });
  expect(probe.geracoes).toHaveLength(1);
  expect(probe.sends).toEqual(["Resposta sintética do ramo, sem consulta ao modelo."]);
  expect(world.db.linhas("ayla_aprofundamento_ofertas").find((r) => r.id === ofertaId)?.status).toBe("respondida");
  expect(world.db.linhas("ayla_messages").filter((r) => r.direcao === "inbound")).toHaveLength(2);
  expect(world.db.linhas("ayla_messages").filter((r) => r.direcao === "outbound" && r.tipo === "aprofundamento_resposta")).toHaveLength(1);
  expect(probe.logs.filter((l) => l.kind === "aprofundamento_escolha_ignorada")).toHaveLength(1);
  expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: "dois-cliques-sequenciais", sha: process.env.AYLA_BASELINE_SHA,
    rpc: "primeiro elegível, segundo vazio — ambos simulados", entradas: 2,
    geracoes: probe.geracoes.length, enviosFalsos: probe.sends.length,
    segundo: "tratado sem resposta", sqlExecutado: false, whatsappReal: false }));
});

for (const input of ["menu", "1"]) test(`ANTES: ${input} atravessa decisão, produtor e envio substituídos`, async () => {
  const world = mundoComMenu();
  probe.pararAposMenu = false; probe.turnoCompleto = true; probe.permitirEnvioFalso = true;
  const result = await processInbound(world.db.cliente(), inboundDe(world, input));
  expect(probe.calls).toHaveLength(1);
  expect(probe.calls[0].result).toBeNull();
  expect(probe.decisoes).toHaveLength(1);
  expect(probe.respostas).toHaveLength(1);
  expect(probe.sends).toContain("Resposta sintética do produtor para esta escolha.");
  expect(result).toEqual(expect.objectContaining({ tratada: true, familia: world.familyId }));
  expect(probe.network).toEqual([]);
  console.log(JSON.stringify({ caso: `turno-${input}`, sha: process.env.AYLA_BASELINE_SHA, escolha: probe.calls[0].result,
    decisao: "substituída", produtor: "substituído", envio: "substituído", result }));
});

test.skipIf(process.env.AYLA_LIVE_MODEL_BASELINE !== "1")(
  "ANTES: menu e 1 no orquestrador com decisor/produtor reais e provedor falso",
  async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || !process.env.OPENAI_API_KEY) throw Error("Credenciais de leitura/modelo ausentes");
    const origin = new URL(url).origin;
    // `beforeEach` substitui fetch; usar a implementação nativa do runtime
    // capturada antes do stub, nunca um cliente que possa escrever no banco.
    const guardedFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const target = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      const dbRead = target.origin === origin && method === "GET" &&
        ["ayla_documentos", "boas_praticas", "specialist_prompt_templates"].some((t) => target.pathname === `/rest/v1/${t}`);
      const model = target.origin === "https://api.openai.com" && target.pathname === "/v1/chat/completions" && method === "POST";
      if (!dbRead && !model) throw Error(`I/O proibido: ${method} ${target.origin}${target.pathname}`);
      probe.network.push(`${method} ${target.pathname}`);
      try {
        return await nativeFetch(input as any, { ...init, signal: init?.signal ?? AbortSignal.timeout(60000) });
      } catch (e) {
        const cause = e instanceof Error ? (e as Error & { cause?: Error }).cause : null;
        throw Error(`I/O de leitura/modelo falhou em ${method} ${target.pathname}: ${cause?.message ?? String(e)}`);
      }
    };
    vi.stubGlobal("fetch", guardedFetch);
    const remote = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: guardedFetch } });
    const results = [];
    for (const input of ["menu", "1"]) {
      const world = mundoComMenu();
      const memory = world.db.cliente() as any;
      const db = { ...memory, from: (table: string) =>
        ["ayla_documentos", "boas_praticas", "specialist_prompt_templates"].includes(table)
          ? remote.from(table) : memory.from(table) };
      probe.pararAposMenu = false;
      probe.turnoCompleto = true;
      probe.modeloReal = true;
      probe.permitirEnvioFalso = true;
      probe.calls.length = 0; probe.decisoes.length = 0; probe.respostas.length = 0;
      probe.sends.length = 0; probe.decisaoReal = null; probe.saidaReal = null;
      const networkStart = probe.network.length;
      const result = await processInbound(db, inboundDe(world, input));
      expect(probe.calls[0]?.result).toBeNull();
      expect(probe.decisoes).toHaveLength(1);
      expect(probe.respostas).toHaveLength(1);
      expect(probe.saidaReal?.texto).toBeTruthy();
      expect(probe.sends.length).toBeGreaterThan(0);
      expect(result.tratada).toBe(true);
      results.push({ input, escolha: probe.calls[0].result,
        decisao: { intencao: probe.decisaoReal?.intencao ?? null, tema: probe.decisaoReal?.tema ?? null, skills: probe.decisaoReal?.skills ?? [] },
        metrica: { provider: probe.saidaReal?.metrica?.provider ?? null, modelo: probe.saidaReal?.metrica?.modelo ?? null,
          consultasBanco: probe.saidaReal?.metrica?.consultasBanco ?? null, chamadasLLM: probe.saidaReal?.metrica?.chamadasLLM ?? null },
        saida: probe.saidaReal.texto, bolhasFalsas: [...probe.sends], rede: probe.network.slice(networkStart),
        result: { tratada: result.tratada, enviada: result.resposta?.enviada ?? null } });
    }
    expect(probe.network.some((n) => n === "POST /v1/chat/completions")).toBe(true);
    console.log(JSON.stringify({ caso: "menu-e-um-mesmo-orquestrador", sha: process.env.AYLA_BASELINE_SHA,
      origem: "decisor/produtor/modelo reais; banco de família em memória; GET catálogo/acervo; prompt global fallback, parser posterior e WhatsApp substituídos", network: probe.network, results }));
  }, 120000,
);

test.skipIf(process.env.AYLA_LIVE_MODEL_BASELINE !== "1")(
  "ANTES: clique Brincar elegível com gerador real, RPC e WhatsApp falsos",
  async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || !process.env.OPENAI_API_KEY) throw Error("Credenciais de leitura/modelo ausentes");
    const origin = new URL(url).origin;
    const guardedFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const target = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      const dbRead = target.origin === origin && method === "GET" &&
        ["specialist_prompt_templates", "boas_praticas", "ayla_documentos"].some((t) => target.pathname === `/rest/v1/${t}`);
      const model = target.origin === "https://api.openai.com" && target.pathname === "/v1/chat/completions" && method === "POST";
      if (!dbRead && !model) throw Error(`I/O proibido: ${method} ${target.origin}${target.pathname}`);
      probe.network.push(`${method} ${target.pathname}`);
      return nativeFetch(input as any, { ...init, signal: init?.signal ?? AbortSignal.timeout(60000) });
    };
    vi.stubGlobal("fetch", guardedFetch);
    const remote = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: guardedFetch } });
    const world = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
    const origemEntradaId = "00000000-0000-4000-8000-000000000091";
    const origemSaidaId = "00000000-0000-4000-8000-000000000092";
    const ofertaId = "00000000-0000-4000-8000-000000000093";
    world.db.semear("ayla_messages", [
      { id: origemEntradaId, family_account_id: world.familyId, membro_atipico_id: world.membros.Lia,
        direcao: "inbound", texto: "Lia já diz água em casa. Na escola aponta. Quero ajudá-la a pedir ajuda lá." },
      { id: origemSaidaId, family_account_id: world.familyId, membro_atipico_id: world.membros.Lia,
        direcao: "outbound", texto: "Na escola, o adulto pode acolher o gesto e modelar uma frase curta: Ajuda, por favor. Vamos observar em quais cenas ela participa." },
    ]);
    world.db.semear("output_types", [{ key: "brincadeiras", label: "Brincadeiras", ativo: true, prompt_template: "fixture substituída pela receita do ramo" }]);
    world.db.semear("ayla_aprofundamento_ofertas", [{ id: ofertaId, family_account_id: world.familyId, status: "escolhida" }]);
    const memory = world.db.cliente() as any;
    const rpc = vi.fn(async () => ({ data: [{ oferta_id: ofertaId, membro_atipico_id: world.membros.Lia,
      source_inbound_message_id: origemEntradaId, source_outbound_message_id: origemSaidaId,
      opcoes: ["aprofundar_brincar"], criada_em: new Date(Date.now() - 60000).toISOString() }], error: null }));
    const db = { ...memory, rpc, from: (table: string) =>
      ["specialist_prompt_templates", "boas_praticas", "ayla_documentos"].includes(table)
        ? remote.from(table) : memory.from(table) };
    vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "on");
    probe.aprofundamentoReal = true; probe.permitirEnvioFalso = true;
    const { idDoBotao } = await vi.importActual<any>("@/lib/ayla/aprofundamento");
    const result = await processInbound(db, { ...inboundDe(world, "Brincar / passear"),
      interacao: { tipo: "botao", label: "Brincar / passear", id: idDoBotao(ofertaId, "aprofundar_brincar"),
        referenceMessageId: "referencia-sintetica" } });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(probe.geracoes).toHaveLength(1);
    expect(probe.saidaAprofundada?.texto).toBeTruthy();
    expect(probe.sends).toHaveLength(1);
    expect(result).toEqual(expect.objectContaining({ tratada: true, familia: world.familyId }));
    expect(world.db.linhas("ayla_aprofundamento_ofertas").find((r) => r.id === ofertaId)?.status).toBe("respondida");
    expect(world.db.linhas("ayla_messages").some((r) => r.direcao === "outbound" && r.tipo === "aprofundamento_resposta" && r.texto === probe.sends[0])).toBe(true);
    console.log(JSON.stringify({ caso: "botao-brincar-modelo", sha: process.env.AYLA_BASELINE_SHA,
      origem: "duas mensagens fictícias; RPC e WhatsApp falsos; roteador de skill por palavra-chave",
      rede: probe.network, repertorio: probe.saidaAprofundada.repertorio,
      metrica: probe.saidaAprofundada.metrica, gerado: probe.saidaAprofundada.texto, enviadoFalso: probe.sends[0],
      oferta: "respondida em memória", envioReal: false }));
  }, 120000,
);

test.skipIf(process.env.AYLA_LIVE_MODEL_BASELINE !== "1")(
  "ANTES: clique Crenças elegível com gerador real, RPC e WhatsApp falsos",
  async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || !process.env.OPENAI_API_KEY) throw Error("Credenciais de leitura/modelo ausentes");
    const origin = new URL(url).origin;
    const guardedFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const target = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      const dbRead = target.origin === origin && method === "GET" &&
        ["specialist_prompt_templates", "boas_praticas", "ayla_documentos"].some((t) => target.pathname === `/rest/v1/${t}`);
      const model = target.origin === "https://api.openai.com" && target.pathname === "/v1/chat/completions" && method === "POST";
      if (!dbRead && !model) throw Error(`I/O proibido: ${method} ${target.origin}${target.pathname}`);
      probe.network.push(`${method} ${target.pathname}`);
      return nativeFetch(input as any, { ...init, signal: init?.signal ?? AbortSignal.timeout(60000) });
    };
    vi.stubGlobal("fetch", guardedFetch);
    const remote = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: guardedFetch } });
    const world = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Joana", nascimento: "2021-05-01" }] });
    const origemEntradaId = "00000000-0000-4000-8000-0000000000a1";
    const origemSaidaId = "00000000-0000-4000-8000-0000000000a2";
    const ofertaId = "00000000-0000-4000-8000-0000000000a3";
    world.db.semear("ayla_messages", [
      { id: origemEntradaId, family_account_id: world.familyId, membro_atipico_id: world.membros.Joana,
        direcao: "inbound", texto: "Joana chora todos os dias ao entrar na escola e pergunta se vou voltar. Eu já não sei se dou conta disso." },
      { id: origemSaidaId, family_account_id: world.familyId, membro_atipico_id: world.membros.Joana,
        direcao: "outbound", texto: "Imagino como a despedida pesa para vocês. Na chegada, diga quando volta e combine com a professora quem recebe Joana. Podemos olhar juntas o que ajuda nesse momento." },
    ]);
    world.db.semear("output_types", [{ key: "crencas", label: "Crenças e estratégias", ativo: true, prompt_template: "fixture substituída pela receita do ramo" }]);
    world.db.semear("ayla_aprofundamento_ofertas", [{ id: ofertaId, family_account_id: world.familyId, status: "escolhida" }]);
    const memory = world.db.cliente() as any;
    const rpc = vi.fn(async () => ({ data: [{ oferta_id: ofertaId, membro_atipico_id: world.membros.Joana,
      source_inbound_message_id: origemEntradaId, source_outbound_message_id: origemSaidaId,
      opcoes: ["aprofundar_crencas"], criada_em: new Date(Date.now() - 60000).toISOString() }], error: null }));
    const db = { ...memory, rpc, from: (table: string) =>
      ["specialist_prompt_templates", "boas_praticas", "ayla_documentos"].includes(table)
        ? remote.from(table) : memory.from(table) };
    vi.stubEnv("AYLA_APROFUNDAMENTO_WHATSAPP", "on");
    probe.aprofundamentoReal = true; probe.permitirEnvioFalso = true;
    const { idDoBotao } = await vi.importActual<any>("@/lib/ayla/aprofundamento");
    const result = await processInbound(db, { ...inboundDe(world, "Crenças + falas"),
      interacao: { tipo: "botao", label: "Crenças + falas", id: idDoBotao(ofertaId, "aprofundar_crencas"),
        referenceMessageId: "referencia-sintetica" } });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(probe.geracoes).toHaveLength(1);
    expect(probe.saidaAprofundada?.texto).toBeTruthy();
    expect(probe.sends).toHaveLength(1);
    expect(result).toEqual(expect.objectContaining({ tratada: true, familia: world.familyId }));
    expect(world.db.linhas("ayla_aprofundamento_ofertas").find((r) => r.id === ofertaId)?.status).toBe("respondida");
    expect(world.db.linhas("ayla_messages").some((r) => r.direcao === "outbound" && r.tipo === "aprofundamento_resposta" && r.texto === probe.sends[0])).toBe(true);
    console.log(JSON.stringify({ caso: "botao-crencas-modelo", sha: process.env.AYLA_BASELINE_SHA,
      origem: "duas mensagens fictícias; RPC e WhatsApp falsos; roteador de skill por palavra-chave",
      rede: probe.network, repertorio: probe.saidaAprofundada.repertorio,
      metrica: probe.saidaAprofundada.metrica, gerado: probe.saidaAprofundada.texto, enviadoFalso: probe.sends[0],
      oferta: "respondida em memória", envioReal: false }));
  }, 120000,
);
