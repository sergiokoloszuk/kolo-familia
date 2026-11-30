/**
 * ANTES: webhook + parser + transcrição REAIS do SHA servido. A maioria dos
 * casos para na fronteira de processInbound; dois percorrem o turno com DB
 * em memória e envio falso, um deles com decisor/produtor reais sob flag.
 * after é fila local; áudio, billing e idioma por telefone são substituídos.
 * Não testa precisão acústica, família real ou entrega no WhatsApp.
 */
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
const nativeFetch = globalThis.fetch;
const baselineOpenAIKey = process.env.OPENAI_API_KEY;

const probe = vi.hoisted(() => ({
  jobs: [] as Array<() => Promise<void>>,
  inbound: [] as any[], sends: [] as any[], usage: [] as any[],
  fetches: [] as string[], unexpected: [] as string[],
  mode: "ok", idioma: "pt", failSend: false, integrado: false, modeloReal: false,
  world: null as any, dbOverride: null as any, saidaReal: null as any,
  decisoes: [] as any[], respostas: [] as any[],
  transcript: "Lia já diz água em casa. Na escola aponta. Quero ajudá-la a pedir ajuda lá.",
}));
vi.mock("next/server", () => ({
  NextResponse: { json: (value: unknown, init?: ResponseInit) => Response.json(value, init) },
  after: (fn: () => Promise<void>) => { probe.jobs.push(fn); },
}));
vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: () => probe.integrado ? (probe.dbOverride ?? probe.world.db.cliente()) :
    ({ from: () => { throw Error("Banco proibido nesta bancada"); } }),
}));
vi.mock("@/lib/ayla/orchestrator", async (original) => {
  const real = await original<any>();
  return { ...real, idiomaPorTelefone: async () => probe.idioma,
    processInbound: async (db: unknown, inbound: unknown) => {
      probe.inbound.push(inbound);
      return probe.integrado ? real.processInbound(db, inbound) : { tratada: true };
    } };
});
vi.mock("@/lib/conducao/decisao-do-turno", async (original) => {
  const real = await original<any>();
  return { ...real, decidirTurno: async (params: any) => {
    probe.decisoes.push(params);
    if (probe.modeloReal) return real.decidirTurno(params);
    return { intencao: "outro", tema: "comunicação", aceite: null, skills: ["comunicacao"],
      pedidoExplicito: false, continuacao: false, necessidadeConhecimento: "nenhum",
      temaConhecimento: null, naturezaEmocional: null, pediuParaContar: false, skillsAvaliadas: true };
  } };
});
vi.mock("@/lib/ayla/experimental", async (original) => {
  const real = await original<any>();
  return { ...real, ehFamiliaExperimental: async () => probe.integrado,
    responderExperimental: async (_db: unknown, params: any) => {
      probe.respostas.push(params);
      if (probe.modeloReal) {
        const resposta = await real.responderExperimental(_db, params);
        probe.saidaReal = resposta;
        return resposta;
      }
      return { texto: "Devolutiva sintética do áudio, sem modelo.", membroId: params.membroPreferidoId ?? null,
        metrica: { consultasBanco: 0, chamadasLLM: 0, tokensEntrada: 0, tokensSaida: 0,
          msContexto: 0, msModelo: 0, msInspecao: 0, msTotal: 0, provider: "falso", modelo: "nenhum" } };
    } };
});
vi.mock("@/lib/ayla/lote-inbound", () => ({
  aguardarTurnoDaMae: async (_db: unknown, p: { textoAtual: string }) => ({ texto: p.textoAtual, ids: [] }),
  confirmarTurnoAindaAtual: async () => true, descartarTurnoPendente: async () => {},
}));
vi.mock("@/lib/ayla/parser", async (original) => {
  const real = await original<any>();
  return { ...real, parseInbound: async (...args: any[]) => probe.integrado ? {
    membro_atipico_id: null, confianca_identificacao: 0, conquista: null,
    desafio: null, emocao_mae: null, possivel_gatilho: null,
    observacao_livre: null, quem_estava: null, estado_adulto: null,
    reacao_adulto: null, confianca_camada_adulto: 0,
    sugestao_kolo_vivo: false, confianca: 0, precisa_clarificar: null,
  } : real.parseInbound(...args) };
});
vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async () => {} }));
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async (_key: string, fallback: string) => fallback }));
vi.mock("@/lib/billing/logar", () => ({
  logarUsoApi: async (_db: unknown, value: unknown) => { probe.usage.push(value); },
}));
vi.mock("@/lib/ayla/whatsappSender", async (original) => ({
  ...await original<any>(),
  enviarTexto: async (value: unknown) => {
    probe.sends.push(value);
    if (probe.failSend) throw Error("Falha sintética do envio");
    return { messageId: "somente-bancada" };
  },
}));
import { POST } from "@/app/api/ayla/webhook/route";

const AUDIO = "https://audio.invalid/ficticio.ogg";
const STT = "https://api.openai.com/v1/audio/transcriptions";
const FALLBACK = "Não consegui ouvir o áudio agora 🌿 Pode mandar de novo, ou escrever em texto?";
function payload(extra: Record<string, unknown> = {}) {
  return { phone: "5500000000000", messageId: "audio-ficticio-001", timestamp: 1791594000,
    audio: { audioUrl: AUDIO }, ...extra };
}
async function receber(value = payload()) {
  return POST(new Request("https://local.invalid/api/ayla/webhook", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(value),
  }) as any);
}
async function executarFila() { while (probe.jobs.length) await probe.jobs.shift()!(); }
function evidenciar(caso: string) {
  // Somente conteúdo fictício e contagens, sem chaves/header/payload de fonte real.
  process.stdout.write(JSON.stringify({ caso, sha: process.env.AYLA_BASELINE_SHA,
    chamadasSttSimuladas: probe.fetches.filter((u) => u === STT).length,
    entradasNoOrquestradorInterceptado: probe.inbound.length,
    tentativasFallbackSimuladas: probe.sends.length, envioReal: false,
    precisaoAcusticaValidada: false }) + "\n");
}
beforeEach(() => {
  for (const a of [probe.jobs, probe.inbound, probe.sends, probe.usage, probe.fetches, probe.unexpected]) a.length = 0;
  probe.decisoes.length = 0; probe.respostas.length = 0;
  probe.mode = "ok"; probe.idioma = "pt"; probe.failSend = false;
  probe.integrado = false; probe.modeloReal = false; probe.world = null; probe.dbOverride = null; probe.saidaReal = null;
  vi.stubEnv("AYLA_WEBHOOK_SECRET", ""); vi.stubEnv("OPENAI_API_KEY", "chave-ficticia-sem-validade");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (input: unknown, init?: RequestInit) => {
    const url = String(input); probe.fetches.push(url);
    if (url === AUDIO) return new Response(new Uint8Array(1024), {
      status: probe.mode === "download_falha" ? 404 : 200, headers: { "content-type": "audio/ogg" },
    });
    if (url === STT) {
      const form = init?.body as FormData;
      // Registrar falha fora do catch de transcreverAudio: uma asserção lá
      // dentro poderia ser engolida como falha esperada de transcrição.
      if (init?.method !== "POST" || form.get("model") !== "whisper-1"
        || form.get("language") !== probe.idioma || !(form.get("file") instanceof Blob)) {
        probe.unexpected.push("contrato multipart inválido");
        throw Error("multipart inválido");
      }
      if (probe.mode === "stt_falha") return new Response("falha fictícia", { status: 503 });
      return Response.json({ text: probe.mode === "vazio" ? "   " : `  ${probe.transcript}  ` });
    }
    probe.unexpected.push(url); throw Error("Rede externa proibida");
  });
});
afterEach(() => {
  const unexpected = [...probe.unexpected];
  vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs();
  expect(unexpected).toEqual([]);
});

test("áudio: texto transcrito e identidade da mensagem chegam intactos à fronteira", async () => {
  probe.idioma = "es";
  expect((await receber()).status).toBe(200); await executarFila();
  expect(probe.inbound).toHaveLength(1);
  expect(probe.inbound[0]).toMatchObject({ texto: probe.transcript, phoneE164: "+5500000000000",
    messageId: "audio-ficticio-001", midiaTipo: "audio", midiaUrl: AUDIO });
  expect(probe.inbound[0].recebidaEm.toISOString()).toBe(new Date(1791594000000).toISOString());
  expect(probe.fetches).toEqual([AUDIO, STT]); expect(probe.sends).toEqual([]);
  expect(probe.usage).toEqual([expect.objectContaining({ feature: "ayla_audio", model: "whisper-1", family_account_id: null })]);
  evidenciar("audio_transcrito");
});

for (const mode of ["download_falha", "stt_falha", "vazio"]) test(`áudio: ${mode} oferece fallback e não processa vazio`, async () => {
  probe.mode = mode;
  expect(await (await receber()).json()).toEqual({ ok: true, queued: true }); await executarFila();
  expect(probe.inbound).toEqual([]);
  expect(probe.sends).toEqual([{ phoneE164: "+5500000000000", texto: FALLBACK }]);
  expect(probe.fetches).toEqual(mode === "download_falha" ? [AUDIO] : [AUDIO, STT]);
  evidenciar(mode);
});

test("áudio: falha do próprio fallback é absorvida sem chamar processInbound", async () => {
  probe.mode = "stt_falha"; probe.failSend = true;
  const response = await receber();
  await expect(executarFila()).resolves.toBeUndefined();
  expect(await response.json()).toEqual({ ok: true, queued: true });
  expect(probe.sends).toHaveLength(1); expect(probe.inbound).toEqual([]);
  evidenciar("falha_dupla_stt_e_fallback");
});

test("áudio: ausência de chave resulta em fallback sem rede", async () => {
  vi.stubEnv("OPENAI_API_KEY", ""); await receber(); await executarFila();
  expect(probe.fetches).toEqual([]); expect(probe.inbound).toEqual([]);
  expect(probe.sends[0]?.texto).toBe(FALLBACK); evidenciar("sem_chave");
});

test("áudio com texto fornecido: não transcreve de novo", async () => {
  await receber(payload({ text: { message: probe.transcript } })); await executarFila();
  expect(probe.fetches).toEqual([]); expect(probe.sends).toEqual([]);
  expect(probe.inbound[0]?.texto).toBe(probe.transcript); evidenciar("audio_com_texto");
});

test("áudio sem URL nem texto: parser descarta sem fallback", async () => {
  expect(await (await receber(payload({ audio: {} }))).json()).toEqual({ skipped: true });
  expect(probe.jobs).toEqual([]); expect(probe.inbound).toEqual([]); expect(probe.sends).toEqual([]);
  evidenciar("audio_sem_url");
});

test("áudio repetido com falha STT: dois fallbacks antes da deduplicação do orquestrador", async () => {
  probe.mode = "stt_falha";
  await receber(); await executarFila(); await receber(); await executarFila();
  expect(probe.fetches.filter((u) => u === STT)).toHaveLength(2);
  expect(probe.sends).toHaveLength(2); expect(probe.inbound).toEqual([]);
  evidenciar("audio_repetido_falha");
});

test("queued confirma webhook antes da transcrição, não a resposta à família", async () => {
  const response = await receber();
  expect(await response.json()).toEqual({ ok: true, queued: true });
  expect(probe.jobs).toHaveLength(1); expect(probe.fetches).toEqual([]); expect(probe.inbound).toEqual([]);
  await executarFila(); expect(probe.inbound).toHaveLength(1); evidenciar("queued_antes_stt");
});

test("áudio fictício: webhook, STT e turno chegam até resposta/envio falsos no mesmo percurso", async () => {
  probe.world = montarMundo({ telefone: "+5500000000000", nomeMae: "Ana",
    criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  probe.integrado = true;
  const response = await receber();
  expect(await response.json()).toEqual({ ok: true, queued: true });
  expect(probe.sends).toEqual([]);
  await executarFila();
  expect(probe.inbound).toHaveLength(1);
  expect(probe.inbound[0]).toMatchObject({ texto: probe.transcript, midiaTipo: "audio", messageId: "audio-ficticio-001" });
  expect(probe.decisoes).toHaveLength(1);
  expect(probe.respostas).toHaveLength(1);
  expect(probe.sends).toEqual([{ phoneE164: "+5500000000000", texto: "Devolutiva sintética do áudio, sem modelo." }]);
  expect(probe.world.db.linhas("ayla_messages").some((r: any) => r.direcao === "inbound" && r.texto === probe.transcript)).toBe(true);
  expect(probe.world.db.linhas("ayla_messages").some((r: any) => r.direcao === "outbound" && r.texto === "Devolutiva sintética do áudio, sem modelo.")).toBe(true);
  expect(probe.fetches).toEqual([AUDIO, STT]);
  evidenciar("audio_stt_turno_resposta_falsos");
});

test.skipIf(process.env.AYLA_LIVE_MODEL_BASELINE !== "1")(
  "áudio fictício: STT até fala do decisor/produtor reais no mesmo percurso, envio falso",
  async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || !baselineOpenAIKey) throw Error("Credenciais de leitura/modelo ausentes");
    vi.stubEnv("OPENAI_API_KEY", baselineOpenAIKey);
    probe.world = montarMundo({ telefone: "+5500000000000", nomeMae: "Ana",
      criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
    probe.integrado = true; probe.modeloReal = true;
    const origin = new URL(url).origin;
    const fakeAudio = globalThis.fetch;
    const guardedFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const target = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      if (target.href === AUDIO || target.href === STT) return fakeAudio(input, init);
      const dbRead = target.origin === origin && method === "GET" &&
        ["ayla_documentos", "boas_praticas", "specialist_prompt_templates"].some((t) => target.pathname === `/rest/v1/${t}`);
      const model = target.origin === "https://api.openai.com" && target.pathname === "/v1/chat/completions" && method === "POST";
      if (!dbRead && !model) throw Error(`I/O proibido: ${method} ${target.origin}${target.pathname}`);
      probe.fetches.push(`${method} ${target.pathname}`);
      return nativeFetch(input as any, { ...init, signal: init?.signal ?? AbortSignal.timeout(60000) });
    };
    vi.stubGlobal("fetch", guardedFetch);
    const remote = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: guardedFetch } });
    const memory = probe.world.db.cliente() as any;
    probe.dbOverride = { ...memory, from: (table: string) =>
      ["ayla_documentos", "boas_praticas", "specialist_prompt_templates"].includes(table)
        ? remote.from(table) : memory.from(table) };
    const response = await receber();
    expect(await response.json()).toEqual({ ok: true, queued: true });
    await executarFila();
    expect(probe.inbound[0]?.texto).toBe(probe.transcript);
    expect(probe.decisoes).toHaveLength(1);
    expect(probe.respostas).toHaveLength(1);
    expect(probe.saidaReal?.texto).toBeTruthy();
    expect(probe.sends.some((s) => s.texto === probe.saidaReal.texto)).toBe(true);
    expect(probe.world.db.linhas("ayla_messages").some((r: any) => r.direcao === "outbound" && r.texto === probe.saidaReal.texto)).toBe(true);
    expect(probe.fetches.some((u) => u === STT)).toBe(true);
    expect(probe.fetches.some((u) => u === "POST /v1/chat/completions")).toBe(true);
    process.stdout.write(JSON.stringify({ caso: "audio_stt_turno_modelo", sha: process.env.AYLA_BASELINE_SHA,
      transcricaoFicticia: probe.transcript, saida: probe.saidaReal.texto,
      consultas: probe.fetches.filter((u) => u.startsWith("GET ")),
      chamadasModelo: probe.fetches.filter((u) => u === "POST /v1/chat/completions").length,
      bolhasFalsas: probe.sends.map((s) => s.texto), envioReal: false }) + "\n");
  }, 120000,
);
