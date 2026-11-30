import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { montarMundo, inboundDe, passouPeloExperimental, type Mundo } from "./__harness/cenario";
import { clienteFalso, type Registro } from "./__harness/modelo";
import { novoId } from "./__harness/banco-memoria";
import { atribuirMembroInbounds, type ParamsAtribuicaoInbound } from "./atribuir-membro-inbound";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

// Dados NOVOS, inteiramente fictícios. BancoMemoria/montarMundo declaram
// construção sintética; nenhum perfil copiado, dump, ambiente ou API é lido.
// Orquestração e montagem do contexto reais; decisor, parser e geradores
// controlados. Não mede qualidade do modelo, RLS ou concorrência Postgres.
const estado = vi.hoisted(() => ({
  oficial: true, mundo: null as Mundo | null, alvo: null as string | null,
  systems: [] as string[], logs: [] as Array<Record<string, unknown>>,
  fetch: 0, transportes: 0, extracoesInfantis: 0,
  atribuicoes: [] as Array<{ params: ParamsAtribuicaoInbound; status: string }>,
  historicos: [] as Array<{ textoAtual: string; ref: readonly { direcao: string; texto?: string | null }[]; antes: readonly { direcao: string; texto?: string | null }[] }>,
}));
const registros: Registro[] = [];
vi.mock("./membro-alvo", async original => {
  const modulo = await original<typeof import("./membro-alvo")>();
  return { ...modulo, textoDoTurnoSemResposta: (...args: Parameters<typeof modulo.textoDoTurnoSemResposta>) => {
    estado.historicos.push({ textoAtual: args[1], ref: args[0], antes: structuredClone(args[0]) });
    return modulo.textoDoTurnoSemResposta(...args);
  } };
});
vi.mock("./atribuir-membro-inbound", async original => {
  const modulo = await original<typeof import("./atribuir-membro-inbound")>();
  return { ...modulo, atribuirMembroInbounds: async (...args: Parameters<typeof modulo.atribuirMembroInbounds>) => {
    const resultado = await modulo.atribuirMembroInbounds(...args);
    estado.atribuicoes.push({ params: structuredClone(args[1]), status: resultado.status });
    return resultado;
  } };
});

vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: () => {
    if (!estado.mundo) throw new Error("Banco sintético ainda não definido");
    return estado.mundo.db.cliente();
  },
  createClient: async () => {
    if (!estado.mundo) throw new Error("Banco sintético ainda não definido");
    return estado.mundo.db.cliente();
  },
}));
vi.mock("./whatsappSender", () => ({
  enviarTexto: async () => { estado.transportes++; return { messageId: "falso-envio", raw: {} }; },
  enviarListaBotoes: async () => { throw new Error("Botões fora do escopo H02"); },
  enviarDocumento: async () => { throw new Error("Documento fora do escopo H02"); },
  enviarImagem: async () => { throw new Error("Imagem fora do escopo H02"); },
  sendVideoGuia: async () => { throw new Error("Vídeo fora do escopo H02"); },
  parseZapiWebhook: () => null,
}));
vi.mock("./lote-inbound", async original => ({
  ...await original<Record<string, unknown>>(),
  aguardarTurnoDaMae: async (_db: unknown, p: { familyId: string; textoAtual: string }) => ({
    texto: p.textoAtual, quantidade: 1,
    controle: {
      marcoSilencio: new Date().toISOString(), publicarNaoAntesDeMs: 0,
      idsClaimados: estado.mundo!.db.linhas("ayla_messages")
        .filter(r => r.family_account_id === p.familyId && r.direcao === "inbound" && r.texto === p.textoAtual)
        .map(r => r.id as string),
    },
  }),
  confirmarTurnoAindaAtual: async () => true,
  descartarTurnoPendente: async () => undefined,
}));
vi.mock("./experimental", async original => ({
  ...await original<Record<string, unknown>>(),
  ehFamiliaExperimental: () => estado.oficial,
  posTrialAtivo: () => false,
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "modelo-controlado", anthropic: "modelo-controlado" },
  providerConversacionalParaFamilia: () => "openai",
  gerarConversacional: async (p: { system: string }) => {
    estado.systems.push(p.system);
    return { texto: '{"fala":"Vamos observar esse momento sem pressa.","campo_investigado":null}', provider: "openai", model: "modelo-controlado", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 1 };
  },
}));
vi.mock("./anthropic", async original => ({
  ...await original<Record<string, unknown>>(),
  getAylaAnthropicClient: () => clienteFalso({ alvo: estado.alvo }, registros),
}));
vi.mock("./intent", async original => ({
  ...await original<Record<string, unknown>>(),
  classificarIntencao: async () => ({ intencao: "outro", tema: null, aceite: null, skills: [] }),
}));
vi.mock("./responder", async original => ({
  ...await original<Record<string, unknown>>(),
  gerarRespostaAyla: async () => "Vamos observar esse momento sem pressa.",
}));
vi.mock("./eventos", async original => ({
  ...await original<Record<string, unknown>>(),
  extrairESalvarEventos: async () => { estado.extracoesInfantis++; },
}));
vi.mock("./extrator-sombra", async original => ({
  ...await original<Record<string, unknown>>(),
  extratorSombraLigado: () => false,
  medirExtratorEmSombra: async () => undefined,
}));
vi.mock("./extrator-escrita", async original => ({
  ...await original<Record<string, unknown>>(), escritorDoPerfil: async () => "atual",
}));
vi.mock("./aprofundamento", async original => ({
  ...await original<Record<string, unknown>>(), aprofundamentoGlobalLigado: () => false,
}));
vi.mock("./plano-disponibilidade", async original => ({
  ...await original<Record<string, unknown>>(), planosWhatsappLigados: () => false,
}));
vi.mock("@/lib/log", () => ({
  logEvent: async (e: Record<string, unknown>) => { estado.logs.push(e); },
  logServerError: async (kind: string) => { estado.logs.push({ kind }); },
}));

const { processInbound } = await import("./orchestrator");

beforeEach(() => {
  estado.oficial = true; estado.mundo = null; estado.alvo = null;
  estado.systems.length = 0; estado.logs.length = 0; registros.length = 0;
  estado.fetch = 0; estado.transportes = 0; estado.extracoesInfantis = 0;
  estado.atribuicoes.length = 0;
  estado.historicos.length = 0;
  vi.stubGlobal("fetch", async () => { estado.fetch++; throw new Error("HTTP proibido no teste H02"); });
});
afterEach(() => {
  vi.unstubAllGlobals();
  expect(estado.fetch, "nenhum cliente HTTP pode escapar do cenário sintético").toBe(0);
});

function familiaFicticia() {
  const mundo = montarMundo({ nomeMae: "Responsável fictícia H02", criancas: [
    { nome: "Nina", nascimento: "2021-02-08", genero: "feminino" },
    { nome: "Theo", nascimento: "2018-07-19", genero: "masculino" },
  ] });
  estado.mundo = mundo; estado.alvo = mundo.membros.Nina;
  return mundo;
}

describe("H02: atribuição tardia de inbound por fonte persistida", () => {
  it("Oficial grava o alvo no inbound e a próxima leitura etiqueta a fala do outro irmão", async () => {
    const m = familiaFicticia();
    const entrada = inboundDe(m, "A Nina observou uma estrela de papel.");
    await processInbound(m.db.cliente(), entrada);
    expect(passouPeloExperimental(m), "o caso precisa atingir o Oficial real").toBe(true);
    const linha = m.db.linhas("ayla_messages").find(r => r.zaap_message_id === entrada.messageId)!;
    expect(linha).toMatchObject({ family_account_id: m.familyId, direcao: "inbound", membro_atipico_id: m.membros.Nina, texto: entrada.texto, recebida_em: entrada.recebidaEm.toISOString() });
    const fonteNinaAntes = structuredClone(linha);
    const identidadeNinaAntes = structuredClone(m.db.linhas("membros_atipicos").find(r => r.id === m.membros.Nina));
    const perfilNinaAntes = structuredClone(m.db.linhas("perfil_vivo_membro").filter(r => r.membro_atipico_id === m.membros.Nina));
    estado.systems.length = 0; estado.alvo = m.membros.Theo;
    await processInbound(m.db.cliente(), inboundDe(m, "Como acompanho o Theo hoje?"));
    expect(linha).toEqual(fonteNinaAntes);
    expect(m.db.linhas("membros_atipicos").find(r => r.id === m.membros.Nina)).toEqual(identidadeNinaAntes);
    expect(m.db.linhas("perfil_vivo_membro").filter(r => r.membro_atipico_id === m.membros.Nina)).toEqual(perfilNinaAntes);
    const fonteTheo = m.db.linhas("ayla_messages").find(r => r.direcao === "inbound" && r.texto === "Como acompanho o Theo hoje?")!;
    expect(fonteTheo, JSON.stringify(estado.atribuicoes)).toMatchObject({ membro_atipico_id: m.membros.Theo, family_account_id: m.familyId });
    expect(fonteTheo.id).not.toBe(linha.id);
    const leiturasDoCache = estado.historicos.filter(h => h.textoAtual === "Como acompanho o Theo hoje?");
    expect(leiturasDoCache).toHaveLength(2);
    expect(leiturasDoCache[0].ref).toBe(leiturasDoCache[1].ref);
    for (const h of leiturasDoCache) {
      expect(h.antes.map(r => r.texto)).toEqual(["Como acompanho o Theo hoje?", "Vamos observar esse momento sem pressa.", "A Nina observou uma estrela de papel."]);
      // O fake compartilha objetos de linha com o storage: membro pode ganhar
      // o alvo pelo CAS legítimo. A garantia aqui é ordem/texto/direção intactos.
      expect(h.ref.map(({ direcao, texto }) => ({ direcao, texto })))
        .toEqual(h.antes.map(({ direcao, texto }) => ({ direcao, texto })));
    }
    const system = estado.systems.find(s => s.includes("<conversa_recente>"))!;
    expect(system).toContain("Responsável (sobre Nina): A Nina observou uma estrela de papel.");
    expect(system).not.toContain("Responsável: A Nina observou uma estrela de papel.");
  }, 30000);

  it("Legacy atribui pelo ID interno mesmo quando não existe ID do provedor", async () => {
    const m = familiaFicticia(); estado.oficial = false;
    const entrada = { ...inboundDe(m, "A Nina observou uma estrela de papel."), messageId: undefined };
    await processInbound(m.db.cliente(), entrada);
    const linha = m.db.linhas("ayla_messages").find(r => r.direcao === "inbound" && r.texto === entrada.texto)!;
    expect(linha).toMatchObject({ family_account_id: m.familyId, membro_atipico_id: m.membros.Nina, recebida_em: entrada.recebidaEm.toISOString() });
  }, 30000);

  it("a releitura Oficial não apresenta a fala anterior sobre Nina como fala sem dono ao focar Theo", async () => {
    const m = familiaFicticia();
    await processInbound(m.db.cliente(), inboundDe(m, "A Nina observou uma estrela de papel."));
    estado.systems.length = 0; estado.alvo = m.membros.Theo;
    await processInbound(m.db.cliente(), inboundDe(m, "Como acompanho o Theo hoje?"));
    expect(passouPeloExperimental(m)).toBe(true);
    const system = estado.systems.find(s => s.includes("<conversa_recente>"));
    expect(system, "a próxima leitura deve realmente chegar ao modelo controlado").toBeDefined();
    expect(system).toContain("Responsável (sobre Nina): A Nina observou uma estrela de papel.");
    expect(system).not.toContain("Responsável: A Nina observou uma estrela de papel.");
  }, 30000);

  it("Legacy não atribui ao primeiro filho quando a mensagem cita os dois", async () => {
    const m = familiaFicticia(); estado.oficial = false;
    const entrada = inboundDe(m, "A Nina e o Theo observaram as estrelas de papel.");
    await processInbound(m.db.cliente(), entrada);
    const linha = m.db.linhas("ayla_messages").find(r => r.zaap_message_id === entrada.messageId)!;
    expect(linha.membro_atipico_id ?? null).toBeNull();
  }, 30000);

  it("Oficial continua a resposta sem autorizar extração infantil quando a atribuição falha", async () => {
    const m = familiaFicticia();
    const irmaoId = novoId("inbound-irmao-ficticio");
    m.db.semear("ayla_messages", [{ id: irmaoId, family_account_id: m.familyId, membro_atipico_id: m.membros.Theo,
      direcao: "inbound", texto: "O Theo desenhou um quadrado de papel.", created_at: "2026-11-22T10:00:00.000Z", recebida_em: "2026-11-22T10:00:00.000Z" }]);
    m.db.semear("ayla_messages", [{ id: novoId("resposta-irmao-ficticio"), family_account_id: m.familyId, membro_atipico_id: m.membros.Theo,
      direcao: "outbound", texto: "Vamos observar esse desenho com calma.", created_at: "2026-11-22T10:00:01.000Z" }]);
    m.db.semear("perfil_vivo_membro", [{ id: novoId("perfil-irmao-ficticio"), family_account_id: m.familyId,
      membro_atipico_id: m.membros.Theo, como_e: { texto: "Registro fictício de quadrados.", atualizado_em: "2026-11-22T10:00:00.000Z" } }]);
    const identidadeIrmaoAntes = structuredClone(m.db.linhas("membros_atipicos").find(r => r.id === m.membros.Theo));
    const inboundIrmaoAntes = structuredClone(m.db.linhas("ayla_messages").find(r => r.id === irmaoId));
    const perfilIrmaoAntes = structuredClone(m.db.linhas("perfil_vivo_membro").filter(r => r.membro_atipico_id === m.membros.Theo));
    const client = interceptar(m, info => info.tabela === "ayla_messages" && info.update
      ? { data: null, error: { message: "falha sintética da atribuição" } } : undefined);
    await processInbound(client, inboundDe(m, "A Nina observou uma estrela de papel."));
    expect(passouPeloExperimental(m)).toBe(true);
    expect(estado.systems.length).toBeGreaterThan(0);
    expect(estado.transportes).toBeGreaterThan(0); // apenas transporte falso
    expect(estado.extracoesInfantis).toBe(0);
    const log = estado.logs.find(l => l.kind === "inbound_atribuicao_membro_falhou");
    expect(log, JSON.stringify(estado.atribuicoes)).toMatchObject({ family_account_id: m.familyId });
    expect(JSON.stringify(log)).not.toContain("estrela de papel");
    expect(m.db.linhas("ayla_messages").find(r => r.direcao === "inbound" && r.texto === "A Nina observou uma estrela de papel.")?.membro_atipico_id ?? null).toBeNull();
    expect(m.db.linhas("membros_atipicos").find(r => r.id === m.membros.Theo)).toEqual(identidadeIrmaoAntes);
    expect(m.db.linhas("ayla_messages").find(r => r.id === irmaoId)).toEqual(inboundIrmaoAntes);
    expect(m.db.linhas("perfil_vivo_membro").filter(r => r.membro_atipico_id === m.membros.Theo)).toEqual(perfilIrmaoAntes);
    const respostas = m.db.linhas("ayla_messages").filter(r => r.direcao === "outbound").map(r => String(r.texto)).join("\n");
    expect(respostas).not.toMatch(/anotad[oa]|anotei|salvei|guardei|registr(?:ei|ad[oa])/i);
  }, 30000);

  it("duas falas sobre irmãos ainda sem resposta não viram atribuição infantil por contexto", async () => {
    const m = familiaFicticia();
    const anterior = novoId("sem-fronteira-ficticio");
    m.db.semear("ayla_messages", [{ id: anterior, family_account_id: m.familyId, membro_atipico_id: m.membros.Theo,
      direcao: "inbound", texto: "O Theo desenhou um quadrado.", created_at: "2026-11-22T10:00:00.000Z", recebida_em: "2026-11-22T10:00:00.000Z" }]);
    await processInbound(m.db.cliente(), inboundDe(m, "A Nina observou papel."));
    const atual = m.db.linhas("ayla_messages").find(r => r.direcao === "inbound" && r.texto === "A Nina observou papel.")!;
    expect(atual.membro_atipico_id ?? null).toBeNull();
    expect(m.db.linhas("ayla_messages").find(r => r.id === anterior)?.membro_atipico_id).toBe(m.membros.Theo);
    expect(estado.atribuicoes.at(-1)).toMatchObject({ status: "sem_atribuicao", params: { membroId: null } });
    expect(estado.extracoesInfantis).toBe(0);
  }, 30000);
});

type ResultadoConsulta = { data: unknown; error: unknown };
type InfoConsulta = { tabela: string; update: boolean; filtros: Record<string, unknown> };
function interceptar(m: Mundo, hook: (info: InfoConsulta) => ResultadoConsulta | undefined): never {
  return { from: (tabela: string) => {
    const q = m.db.from(tabela);
    const info: InfoConsulta = { tabela, update: false, filtros: {} };
    const proxy = new Proxy(q, { get(target, key) {
      if (key === "then") return (resolve: (v: ResultadoConsulta) => unknown, reject?: (e: unknown) => unknown) => {
        const forcar = hook(info);
        return Promise.resolve(forcar ?? target).then(resolve, reject);
      };
      const valor = Reflect.get(target, key);
      if (typeof valor !== "function") return valor;
      return (...args: unknown[]) => {
        if (key === "update") info.update = true;
        if (["eq", "is", "in"].includes(String(key))) info.filtros[String(args[0])] = args[1];
        const retorno = Reflect.apply(valor, target, args);
        return retorno === target ? proxy : retorno;
      };
    } });
    return proxy;
  } } as never;
}

function fonteFicticia(m = familiaFicticia(), texto = "A Nina observou uma estrela de papel.") {
  const id = novoId("fonte-h02");
  m.db.semear("ayla_messages", [{ id, family_account_id: m.familyId, membro_atipico_id: null,
    direcao: "inbound", texto, recebida_em: "2026-11-23T10:00:00.000Z", created_at: "2026-11-23T10:00:00.100Z",
    metadata: { preservada: true } }]);
  const params: ParamsAtribuicaoInbound = { familyId: m.familyId, inboundIds: [id], membroId: m.membros.Nina,
    membros: [{ id: m.membros.Nina, nome: "Nina", genero: "feminino" }, { id: m.membros.Theo, nome: "Theo", genero: "masculino" }], textoDoTurno: texto };
  return { m, id, params, linha: m.db.linhas("ayla_messages").find(r => r.id === id)! };
}

describe("H02: recibo, escopo, CAS e replay do aplicador real", () => {
  it("registra custo incremental da porta em memória sem chamar latência de canal", async () => {
    const amostras: Array<Record<string, unknown>> = [];
    for (let i = 0; i < 5; i++) {
      for (const caminho of ["oficial_antes", "legacy_antes", "aplicador_depois", "replay_depois"] as const) {
        const f = fonteFicticia();
        const providerId = `falso-provider-${i}`; f.linha.zaap_message_id = providerId;
        if (caminho === "replay_depois") await atribuirMembroInbounds(f.m.db.cliente(), f.params);
        const consultas: InfoConsulta[] = [];
        const c = interceptar(f.m, info => { consultas.push(structuredClone(info)); return undefined; });
        const inicio = performance.now();
        if (caminho === "legacy_antes") {
          // Reprodução exata da porta antiga, isolada do restante do canal.
          await (c as Pick<Mundo["db"], "from">).from("ayla_messages")
            .update({ membro_atipico_id: f.params.membroId }).eq("zaap_message_id", providerId).then(undefined, () => {});
        } else if (caminho !== "oficial_antes") {
          expect(await atribuirMembroInbounds(c, f.params)).toMatchObject({ status: caminho === "replay_depois" ? "sem_mudanca" : "aplicado" });
        }
        const ms = performance.now() - inicio;
        const esperado = caminho === "oficial_antes" ? 0 : caminho === "legacy_antes" ? 1 : caminho === "replay_depois" ? 3 : 4;
        expect(consultas.length).toBe(esperado);
        amostras.push({ caminho, ms, consultas: consultas.length, leituras: consultas.filter(q => !q.update).length,
          escritas: consultas.filter(q => q.update).length });
      }
    }
    writeFileSync(resolve(process.cwd(), "../../outputs/ayla-integrada-v4-20261123/c/custo-porta-memoria.json"), JSON.stringify({
      tipo: "Fixture inteiramente fictícia; apenas porta de atribuição; transporte/provider bloqueados",
      amostrasPorCaminho: 5, amostras,
      limites: ["Não é baseline Web/WhatsApp", "Sem rede/PostgreSQL/RLS", "Tempo inclui asserção do teste; não representa latência de produção",
        "Custo depois: 3 leituras + N updates por fontes ainda sem alvo; replay: 3 leituras", "Antes Oficial e Legacy sem providerID: zero consultas da atribuição"],
    }, null, 2) + "\n");
  });
  it("preserva texto, data, metadata e origem familiar do ID efetivamente relido", async () => {
    const f = fonteFicticia(); const antes = structuredClone(f.linha);
    const identidadesAntes = structuredClone(f.m.db.linhas("membros_atipicos"));
    const perfisAntes = structuredClone(f.m.db.linhas("perfil_vivo_membro"));
    const r = await atribuirMembroInbounds(f.m.db.cliente(), f.params);
    expect(r).toMatchObject({ status: "aplicado", ids: [f.id], fontes: [{
      id: `ayla_messages:${f.id}`, papel: "familia", texto: antes.texto, em: antes.recebida_em,
      alvo: { family_account_id: f.m.familyId, membro_atipico_id: f.m.membros.Nina },
    }] });
    expect(f.linha).toEqual({ ...antes, membro_atipico_id: f.m.membros.Nina });
    expect(f.m.db.linhas("perfil_vivo_membro")).toEqual(perfisAntes);
    expect(f.m.db.linhas("membros_atipicos")).toEqual(identidadesAntes);
    expect(f.m.db.escritas.every(e => e.tabela === "ayla_messages")).toBe(true);
  });
  it("replay relê o mesmo alvo sem uma segunda escrita ou alteração de data", async () => {
    const f = fonteFicticia();
    await atribuirMembroInbounds(f.m.db.cliente(), f.params);
    const antes = structuredClone(f.linha), writes = f.m.db.escritas.length;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "sem_mudanca", ids: [f.id] });
    expect(f.m.db.escritas.length).toBe(writes); expect(f.linha).toEqual(antes);
  });
  it("replay nunca ressuscita o alvo anterior depois de outra atribuição", async () => {
    const f = fonteFicticia(); await atribuirMembroInbounds(f.m.db.cliente(), f.params);
    f.linha.membro_atipico_id = f.m.membros.Theo;
    const writes = f.m.db.escritas.length;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "conflito", codigo: "fonte_de_outro_membro", ids: [] });
    expect(f.linha.membro_atipico_id).toBe(f.m.membros.Theo); expect(f.m.db.escritas.length).toBe(writes);
  });
  it("alvo inativo não recebe atribuição", async () => {
    const f = fonteFicticia(); f.m.db.linhas("membros_atipicos").find(r => r.id === f.params.membroId)!.ativo = false;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "conflito", codigo: "alvo_indisponivel" });
    expect(f.linha.membro_atipico_id).toBeNull();
  });
  it("alvo de outra família não recebe a fonte", async () => {
    const f = fonteFicticia(); f.m.db.linhas("membros_atipicos").find(r => r.id === f.params.membroId)!.family_account_id = novoId("outra-familia");
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "conflito", codigo: "alvo_indisponivel" });
    expect(f.linha.membro_atipico_id).toBeNull();
  });
  it.each(["familia", "outbound", "id_ausente"])("fonte indisponível por %s não autoriza escrita", async tipo => {
    const f = fonteFicticia();
    if (tipo === "familia") f.linha.family_account_id = novoId("outra-familia");
    if (tipo === "outbound") f.linha.direcao = "outbound";
    if (tipo === "id_ausente") f.params.inboundIds = [novoId("ausente")];
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "conflito", codigo: "fontes_indisponiveis", ids: [] });
    expect(f.linha.membro_atipico_id).toBeNull(); expect(f.m.db.escritas).toEqual([]);
  });
  it("ausência de alvo familiar não escolhe uma criança", async () => {
    const f = fonteFicticia(); f.params.membroId = null;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "sem_atribuicao", codigo: "alvo_ausente" });
    expect(f.linha.membro_atipico_id).toBeNull(); expect(f.m.db.escritas).toEqual([]);
  });
  it("dois nomes explícitos continuam ambíguos mesmo com contexto anterior", async () => {
    const f = fonteFicticia(undefined, "A Nina e o Theo observaram papel."); f.params.membroContextoId = f.m.membros.Nina;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "sem_atribuicao", codigo: "alvo_ambiguo" });
    expect(f.linha.membro_atipico_id).toBeNull(); expect(f.m.db.escritas).toEqual([]);
  });
  it("linha individual sobre outro irmão não herda o alvo único do lote", async () => {
    const f = fonteFicticia(); f.linha.texto = "O Theo observou uma estrela de papel.";
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "conflito", codigo: "fonte_ambigua" });
    expect(f.linha.membro_atipico_id).toBeNull();
  });
  it("IDs repetidos não são recibo de duas fontes", async () => {
    const f = fonteFicticia(); f.params.inboundIds = [f.id, f.id];
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "falhou", codigo: "ids_invalidos" });
    expect(f.m.db.escritas).toEqual([]);
  });
  it("data de fonte desconhecida não é preenchida com a data da atribuição", async () => {
    const f = fonteFicticia(); f.linha.recebida_em = null;
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "aplicado", fontes: [{ em: null }] });
    expect(f.linha.recebida_em).toBeNull(); expect(f.linha.created_at).toBe("2026-11-23T10:00:00.100Z");
  });
  it.each(["alvo", "fontes", "releitura"])("erro de leitura %s devolve falha sem confirmar fontes", async etapa => {
    const f = fonteFicticia(); let leituras = 0;
    const c = interceptar(f.m, info => {
      if (etapa === "alvo" && info.tabela === "membros_atipicos") return { data: null, error: { message: "falha sintética" } };
      if (info.tabela === "ayla_messages" && !info.update) {
        leituras++;
        if ((etapa === "fontes" && leituras === 1) || (etapa === "releitura" && leituras === 2)) return { data: null, error: { message: "falha sintética" } };
      }
      return undefined;
    });
    expect(await atribuirMembroInbounds(c, f.params)).toMatchObject({ status: "falhou", ids: [], fontes: [] });
    if (etapa !== "releitura") expect(f.linha.membro_atipico_id).toBeNull();
  });
  it.each(["erro", "zero"])("escrita com %s não vira aplicada", async tipo => {
    const f = fonteFicticia();
    const c = interceptar(f.m, info => info.update ? { data: null, error: tipo === "erro" ? { message: "falha sintética" } : null } : undefined);
    expect(await atribuirMembroInbounds(c, f.params)).toMatchObject({ status: tipo === "erro" ? "falhou" : "conflito", ids: [] });
    expect(f.linha.membro_atipico_id).toBeNull();
  });
  it.each(["irmão", "texto"])("CAS protege concorrência que altera %s entre leitura e update", async tipo => {
    const f = fonteFicticia(); let mudou = false;
    const c = interceptar(f.m, info => {
      if (info.update && !mudou) {
        mudou = true;
        if (tipo === "irmão") f.linha.membro_atipico_id = f.m.membros.Theo;
        else f.linha.texto = "O Theo observou papel.";
      }
      return undefined;
    });
    expect(await atribuirMembroInbounds(c, f.params)).toMatchObject({ status: "conflito", ids: [] });
    expect(f.linha.membro_atipico_id).toBe(tipo === "irmão" ? f.m.membros.Theo : null);
  });
  it("lote parcialmente aplicado informa só fontes comprovadas, sem alegar atomicidade", async () => {
    const f = fonteFicticia(); const id2 = novoId("segunda-fonte");
    f.m.db.semear("ayla_messages", [{ ...structuredClone(f.linha), id: id2, texto: "Ela também observou o papel." }]);
    f.params.inboundIds = [f.id, id2];
    const c = interceptar(f.m, info => info.update && info.filtros.id === id2 ? { data: null, error: { message: "falha sintética" } } : undefined);
    expect(await atribuirMembroInbounds(c, f.params)).toMatchObject({ status: "parcial", ids: [f.id], fontes: [{ id: `ayla_messages:${f.id}` }] });
    expect(f.m.db.linhas("ayla_messages").find(r => r.id === id2)?.membro_atipico_id).toBeNull();
    expect(await atribuirMembroInbounds(f.m.db.cliente(), f.params)).toMatchObject({ status: "aplicado", ids: [f.id, id2] });
  });
});
