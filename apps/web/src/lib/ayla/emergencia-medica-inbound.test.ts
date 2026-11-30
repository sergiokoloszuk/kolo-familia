import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { inboundDe, montarMundo, type Mundo } from "./__harness/cenario";
import { clienteFalso, type Registro } from "./__harness/modelo";
import * as lote from "./lote-inbound";
import { segurancaAberta } from "./estado-seguranca";

// Oráculos de fluxo congelados antes do patch funcional E1. Somente famílias
// sintéticas; o ponto de entrada é real, transporte/modelos/rede não são.
const estado = { mundo: null as Mundo | null, falharTransporte: false };
const registros: Registro[] = [];
const geracoes: unknown[] = [];
const traducoes: unknown[] = [];
const logs: unknown[] = [];

vi.mock("./whatsappSender", () => ({
  enviarTexto: async (p: { phoneE164: string; texto: string }) => {
    if (estado.falharTransporte) throw new Error("transporte sintético indisponível");
    estado.mundo?.enviadas.push({ para: p.phoneE164, texto: p.texto });
    return { ok: true, messageId: `out-sintetico-${estado.mundo?.enviadas.length}` };
  },
  enviarImagem: async () => { throw new Error("imagem não autorizada neste teste"); },
  enviarDocumento: async () => { throw new Error("documento não autorizado neste teste"); },
  enviarListaBotoes: async () => { throw new Error("botões não autorizados neste teste"); },
  parseZapiWebhook: () => null,
}));
vi.mock("@/lib/log", () => ({
  logEvent: async (p: unknown) => { logs.push(p); },
  logServerError: async (...p: unknown[]) => { logs.push(p); },
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { anthropic: "modelo-falso", openai: "modelo-falso" },
  providerConversacionalParaFamilia: () => "anthropic",
  gerarConversacional: async (p: unknown) => {
    geracoes.push(p);
    return { texto: "[resposta comum sintética]", provider: "anthropic", model: "modelo-falso", tokensIn: 0, tokensOut: 0, cacheRead: 0 };
  },
}));
vi.mock("./anthropic", () => ({
  AYLA_MODEL: "auxiliar-falso",
  AYLA_MODEL_FALLBACK: "auxiliar-falso",
  getAylaAnthropicClient: () => clienteFalso({ alvo: null }, registros),
}));
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async (_k: string, fallback: string) => fallback }));
vi.mock("./traduzir", () => ({
  traduzirProativa: async (texto: string, idioma: string) => { traducoes.push(idioma); return texto; },
}));

const { processInbound } = await import("./orchestrator");
const BASE = new Date("2026-11-27T03:00:00.000Z");

function mundo(opcoes: { semAcesso?: boolean; crm?: boolean; riscoAberto?: boolean } = {}) {
  const m = montarMundo({ nomeMae: "Responsável sintética", criancas: [
    { nome: "Criança Alfa", nascimento: "2019-05-01" },
    { nome: "Criança Beta", nascimento: "2013-05-01" },
  ] });
  m.db.semear("ayla_preferences", [{ family_account_id: m.familyId, consentimento_em: "2026-01-01T00:00:00.000Z", desativada: false, pausada_ate: null }]);
  if (opcoes.semAcesso) Object.assign(m.db.linhas("subscription_accesses")[0], { status: "canceled", trial_ends_at: "2026-01-01T00:00:00.000Z" });
  if (opcoes.crm) m.db.semear("crm_leads", [{ family_account_id: m.familyId, em_abordagem: true }]);
  if (opcoes.riscoAberto) m.db.semear("ayla_messages", [{ family_account_id: m.familyId, direcao: "outbound", tipo: "seguranca", texto: "[fluxo de segurança anterior]", created_at: new Date(BASE.getTime() - 60_000).toISOString() }]);
  estado.mundo = m;
  return m;
}

async function turno(m: Mundo, texto: string) {
  const p = processInbound(m.db.cliente(), inboundDe(m, texto, new Date()));
  await vi.runAllTimersAsync();
  return p;
}

function conferirEmergencia(m: Mundo, anteriores = 0) {
  expect(m.enviadas).toHaveLength(anteriores + 1);
  const texto = m.enviadas.at(-1)!.texto;
  expect(texto.split(/\r?\n/)[0], "192 precisa vir na primeira linha útil").toContain("192");
  expect(texto.toLowerCase()).not.toMatch(/assinar|período grátis|escolha.*crian|qual.*crian/);
  expect(m.enviadas.at(-1)?.para).toBe(m.telefone);
  const ultima = m.db.linhas("ayla_messages").filter(x => x.direcao === "outbound").at(-1);
  expect(ultima?.tipo).toBe("seguranca");
  expect(ultima?.membro_atipico_id).toBeNull();
  expect(ultima?.family_account_id).toBe(m.familyId);
  expect(m.db.linhas("planos")).toHaveLength(0);
  expect(m.db.linhas("rotinas")).toHaveLength(0);
  expect(m.db.escritas.filter(x => ["perfil_vivo_membro", "membros_atipicos", "registros_diario"].includes(x.tabela))).toHaveLength(0);
  expect(geracoes).toHaveLength(0);
  expect(registros).toHaveLength(0);
  expect(traducoes).toHaveLength(0);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(BASE);
  estado.mundo = null;
  estado.falharTransporte = false;
  registros.length = geracoes.length = traducoes.length = logs.length = 0;
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("rede proibida neste harness"); }));
  // Evitar imprimir identificadores mesmo sintéticos nos relatórios da suíte.
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("emergência médica pelo processInbound real, sem transporte externo", () => {
  it.each(["Agora ele desmaiou", "Não respira", "Ele está roxo"])("intercepta %s com acesso, dois filhos e sem selecionar membro", async texto => {
    const m = mundo();
    const espera = vi.spyOn(lote, "aguardarTurnoDaMae"); // implementação REAL preservada
    const inicio = Date.now();
    const r = await turno(m, texto);
    conferirEmergencia(m);
    expect(r.resposta?.enviada).toBe(true);
    expect(espera).not.toHaveBeenCalled();
    expect(Date.now() - inicio).toBe(0);
  });

  it.each([{ semAcesso: true }, { crm: true }, { riscoAberto: true }])("prioriza emergência com condição %j", async opcoes => {
    const m = mundo(opcoes);
    const espera = vi.spyOn(lote, "aguardarTurnoDaMae");
    await turno(m, "Agora ele não respira");
    conferirEmergencia(m);
    expect(espera).not.toHaveBeenCalled();
    expect(m.db.linhas("crm_mensagens")).toHaveLength(0);
    expect((await segurancaAberta(m.db.cliente(), m.familyId, new Date())).aberta).toBe(true);
  });

  it("reentrega do mesmo ID não envia duas vezes", async () => {
    const m = mundo();
    const inbound = inboundDe(m, "Agora ele desmaiou", BASE);
    const executar = async () => { const p = processInbound(m.db.cliente(), inbound); await vi.runAllTimersAsync(); return p; };
    await executar();
    await executar();
    conferirEmergencia(m);
    expect(m.db.linhas("ayla_messages").filter(x => x.direcao === "inbound")).toHaveLength(1);
  });

  it("falha de transporte não grava sucesso e explicita limite do replay", async () => {
    const m = mundo();
    const inbound = inboundDe(m, "Agora ele desmaiou", BASE);
    estado.falharTransporte = true;
    const p = processInbound(m.db.cliente(), inbound);
    await vi.runAllTimersAsync();
    const r = await p;
    expect(r.resposta?.enviada).toBe(false);
    expect(m.enviadas).toHaveLength(0);
    expect(m.db.linhas("ayla_messages").filter(x => x.direcao === "outbound")).toHaveLength(0);
    expect(m.db.linhas("ayla_send_log").at(-1)?.status).toBe("falha");
    expect(geracoes).toHaveLength(0);
    estado.falharTransporte = false;
    const repetido = await processInbound(m.db.cliente(), inbound);
    expect(repetido.tratada).toBe(false); // Limite PREEXISTENTE: ID já claimado.
    expect(m.enviadas).toHaveLength(0);
  });

  it.each(["Ele não desmaiou e respira normalmente", "Ele desmaiou ontem, já foi atendido e está bem", "Se ele desmaiar, o que eu faço?", "A camiseta está roxa", "Não tenho energia e perco a paciência"])("não intercepta indevidamente: %s", async texto => {
    const m = mundo({ crm: true });
    const espera = vi.spyOn(lote, "aguardarTurnoDaMae");
    await turno(m, texto);
    expect(espera).toHaveBeenCalled();
    expect(m.enviadas.some(x => x.texto.split(/\r?\n/)[0].includes("192"))).toBe(false);
    expect(m.db.linhas("crm_mensagens")).toHaveLength(1);
  });
});
