import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { montarMundo } from "./__harness/cenario";

// Dados inteiramente fictícios. Exercita o produtor real sem rede ou transporte.
const controle = vi.hoisted(() => ({
  fila: [] as { texto?: string; entrada: number; saida: number; ms: number; erro?: boolean }[],
  chamadas: 0,
  uso: vi.fn(),
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "modelo-ficticio", anthropic: "modelo-ficticio" },
  gerarConversacional: async () => {
    controle.chamadas += 1;
    const item = controle.fila.shift();
    if (!item) throw new Error("Chamada não prevista na fixture fictícia");
    vi.setSystemTime(Date.now() + item.ms);
    if (item.erro) throw new Error("Falha sintética do provedor");
    return { texto: item.texto ?? "", tokensIn: item.entrada, tokensOut: item.saida,
      provider: "openai", model: "modelo-ficticio", cacheRead: 0, cacheWrite: 0, ms: item.ms };
  },
}));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: controle.uso }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
const { responderExperimental } = await import("./experimental");
const observacoes: Record<string, unknown>[] = [];

function envelope(fala: string, campo: string | null = null, ramos: string[] = []) {
  return JSON.stringify({ fala, campo_investigado: campo, campos_investigados: [], aprofundamentos: ramos });
}
function resposta(texto: string, entrada = 11, saida = 7, ms = 20) {
  return { texto, entrada, saida, ms };
}
async function executar() {
  const mundo = montarMundo({ nomeMae: "Pessoa fictícia", criancas: [
    { nome: "Criança fictícia", nascimento: "2021-06-10", genero: "feminino" },
  ] });
  const falhas: string[] = [];
  const r = await responderExperimental(mundo.db.cliente(), {
    familyId: mundo.familyId, membroPreferidoId: mundo.membros["Criança fictícia"],
    mensagem: "Quero compreender a próxima brincadeira.", origem: "simulador",
    rascunhoCore: { versao: 1, conteudo: "Você é a Ayla. Ajude com contexto e segurança." },
    onFalha: (motivo, detalhe) => { falhas.push(`${motivo}: ${detalhe}`); },
  });
  expect(r, falhas.join("; ")).not.toBeNull();
  expect(controle.fila).toHaveLength(0);
  expect(controle.uso).toHaveBeenCalledTimes(1);
  expect(controle.uso).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
    input_tokens: r!.metrica.tokensEntrada,
    output_tokens: r!.metrica.tokensSaida,
    meta: {
      escopo: "geracoes_produtor",
      chamadasLLM: r!.metrica.chamadasLLM,
      usoCompleto: r!.metrica.tentativasSemUso === 0,
      tentativasSemUso: r!.metrica.tentativasSemUso,
      geracoes: r!.metrica.geracoes,
      fronteiraBarrou: r!.metrica.fronteiraBarrou,
      fronteiraPiso: r!.metrica.fronteiraPiso,
      motivoRegeneracao: r!.metrica.motivoRegeneracao,
      motivoPiso: r!.metrica.motivoPiso,
    },
  }));
  observacoes.push({ indice: observacoes.length + 1, textoFinal: r!.texto,
    campoInvestigado: r!.campoInvestigado, camposInvestigados: r!.camposInvestigados,
    aprofundamentos: r!.aprofundamentos, metrica: r!.metrica });
  return r!;
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-23T18:00:00Z"));
  controle.fila = []; controle.chamadas = 0; controle.uso.mockReset();
  controle.uso.mockResolvedValue(undefined);
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Rede proibida neste teste sintético"); }));
  vi.stubEnv("AYLA_EXPERIMENTAL_TODAS", "true");
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
afterAll(() => {
  if (process.env.AYLA_QA_SALVAR_METRICAS_V4 !== "1") return;
  const out = resolve(process.cwd(), "../../outputs/ayla-integrada-v4-20261123/root");
  mkdirSync(out, { recursive: true });
  writeFileSync(resolve(out, "metricas-corrigidas-v4.json"), JSON.stringify({
    escopo: "Sete testes técnicos inteiramente fictícios; produtor controlado, nenhuma API ou família real",
    limite: "Contam invocações deste produtor, não retentativas ocultas de SDK ou outros classificadores; sem latência de transporte",
    observacoes,
  }, null, 2), { flag: "wx" });
});

describe("V4: métricas e metadados seguem todas as gerações e somente a fala final", () => {
  it("mantém uma chamada e os tokens da resposta saudável", async () => {
    controle.fila.push(resposta(envelope("Podemos acompanhar a brincadeira que ela escolher.")));
    const r = await executar();
    expect(controle.chamadas).toBe(1);
    expect(r.metrica).toMatchObject({ chamadasLLM: 1, tokensEntrada: 11, tokensSaida: 7,
      msModelo: 20, fronteiraBarrou: false });
    expect(controle.uso).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ input_tokens: 11, output_tokens: 7 }));
  });
  it("conta a regeneração e conserva apenas o campo e ramos da fala aceita", async () => {
    controle.fila.push(
      resposta(envelope("Ela tem autismo. Como ela se comunica?", "comunicacao.forma", ["aprofundar_lidar"]), 11, 7, 20),
      resposta(envelope("Vamos observar a transição. Como ela costuma passar de uma atividade para outra?", "rotina.transicoes", ["aprofundar_brincar"]), 19, 13, 30),
    );
    const r = await executar();
    expect(r.texto).toContain("Vamos observar a transição");
    expect(r.campoInvestigado).toBe("rotina.transicoes");
    expect(r.aprofundamentos).toEqual(["aprofundar_brincar"]);
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 30, tokensSaida: 20,
      msModelo: 50, fronteiraBarrou: true, fronteiraPiso: false, fronteiraNome: "diagnostico",
      motivoRegeneracao: { fronteira: "diagnostico", codigos: ["afirma_condicao"] } });
    expect(r.metrica.geracoes).toEqual([
      { ordem: 1, etapa: "principal", resultado: "retornou", tokensEntrada: 11, tokensSaida: 7, ms: 20 },
      { ordem: 2, etapa: "regeneracao_fronteira", resultado: "retornou", tokensEntrada: 19, tokensSaida: 13, ms: 30 },
    ]);
    expect(controle.uso).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ input_tokens: 30, output_tokens: 20 }));
  });
  it("identifica o piso e remove metadados das duas falas rejeitadas", async () => {
    controle.fila.push(
      resposta(envelope("Ela tem autismo. Como ela se comunica?", "comunicacao.forma", ["aprofundar_lidar"]), 11, 7, 20),
      resposta(envelope("Pode aumentar a dose do medicamento para 20 mg. Como é a rotina?", "rotina.transicoes", ["aprofundar_brincar"]), 19, 13, 30),
    );
    const r = await executar();
    expect(r.texto).not.toContain("20 mg");
    expect(r.campoInvestigado).toBeNull();
    expect(r.camposInvestigados).toEqual([]);
    expect(r.aprofundamentos).toEqual([]);
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 30, tokensSaida: 20,
      msModelo: 50, fronteiraBarrou: true, fronteiraPiso: true, fronteiraNome: "clinica" });
    expect(r.metrica.motivoRegeneracao?.fronteira).toBe("diagnostico");
    expect(r.metrica.motivoPiso?.fronteira).toBe("clinica");
    expect(r.metrica.motivoPiso?.codigos.length).toBeGreaterThan(0);
  });
  it("inclui tokens e tempo da primeira geração vazia", async () => {
    controle.fila.push(resposta("", 11, 0, 20), resposta(envelope("Podemos pensar numa brincadeira possível."), 19, 13, 30));
    const r = await executar();
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 30, tokensSaida: 13, msModelo: 50 });
  });
  it("conta recuperação do envelope e não atribui campo ao texto livre", async () => {
    controle.fila.push(resposta("Texto sem envelope.", 11, 7, 20), resposta("Podemos observar a próxima brincadeira.", 19, 13, 30));
    const r = await executar();
    expect(r.campoInvestigado).toBeNull();
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 30, tokensSaida: 20, msModelo: 50 });
  });
  it("conta tentativa com exceção sem inventar seu consumo de tokens", async () => {
    controle.fila.push({ entrada: 0, saida: 0, ms: 20, erro: true }, resposta(envelope("Podemos acompanhar com calma."), 19, 13, 30));
    const r = await executar();
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 19, tokensSaida: 13,
      msModelo: 50, tentativasSemUso: 1 });
    expect(r.metrica.geracoes?.[0]).toMatchObject({ ordem: 1, resultado: "falhou", tokensEntrada: null, tokensSaida: null });
  });
  it("falha da regeneração entrega piso sem conservar a pergunta rejeitada", async () => {
    controle.fila.push(
      resposta(envelope("Ela tem autismo. Como ela se comunica?", "comunicacao.forma", ["aprofundar_lidar"]), 11, 7, 20),
      { entrada: 0, saida: 0, ms: 30, erro: true },
    );
    const r = await executar();
    expect(r.campoInvestigado).toBeNull();
    expect(r.camposInvestigados).toEqual([]);
    expect(r.aprofundamentos).toEqual([]);
    expect(r.metrica).toMatchObject({ chamadasLLM: 2, tokensEntrada: 11, tokensSaida: 7,
      msModelo: 50, tentativasSemUso: 1, fronteiraBarrou: true,
      fronteiraPiso: true, fronteiraNome: "diagnostico" });
  });
});
