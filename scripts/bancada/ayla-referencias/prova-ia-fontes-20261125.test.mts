// Uma fixture inteiramente inventada. Provider real; somente o HTTP é simulado offline.
import { it, vi } from "vitest";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { montarMundo } from "../../../apps/web/src/lib/ayla/__harness/cenario";
import { consultaBp } from "./bp-memory.mjs";
import { avaliarSucessoProvider } from "./prova-ia-fontes-20261125-validacao.mjs";
const estado = vi.hoisted(() => ({ client: null as any, familyId: "", logs: [] as any[] }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => estado.client, createServiceRoleClient: () => estado.client }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: async () => ({ data: { id: estado.familyId }, error: null }) }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: async () => {} }));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));
vi.mock("@/lib/log", () => ({ logEvent: async (e: any) => { estado.logs.push(e); } }));
vi.mock("@/lib/ia/intencao", () => ({ classificarIntencao: async () => ({ intencao: "desafio", tema: "comunicacao", aceite: null }) }));
vi.mock("@/lib/ia/router", async importar => {
  const real = await importar<any>();
  return { ...real, routeSkillsAI: async (_texto: string, skills: any[]) => skills.filter(s => s.name === "comunicacao").map(skill => ({ skill, score: 100, matchedKeywords: [] })) };
});
vi.mock("@/lib/ia/anthropic", () => ({ getAnthropicClient: () => { throw Error("classificador_extra_bloqueado"); }, MODELS: { principal: "classificador-bloqueado", leve: "classificador-bloqueado" } }));
// NÃO mockar provider: ambos os produtores usam o adapter do aplicativo.
const { POST } = await import("../../../apps/web/src/app/api/conversar/stream/route");
const { responderExperimental } = await import("../../../apps/web/src/lib/ayla/experimental");
const { MODELO_CONVERSA, providerConversacionalParaFamilia } = await import("../../../apps/web/src/lib/ia/provider");
const { recuperarBoasPraticas } = await import("../../../apps/web/src/lib/conhecimento/recuperar");
const { pontuarItem, termosDoRelato } = await import("../../../apps/web/src/lib/conhecimento/aderencia");
const { lerIdadeIdentidade } = await import("../../../apps/web/src/lib/identidade/proveniencia");
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const root = process.cwd(), out = process.env.AYLA_PROVA_FONTES_SAIDA;
const executar = process.env.AYLA_PROVA_FONTES_EXECUTAR === "1";
const fonteId = "e1e083df-15ea-4297-9652-69530f8780e7";
const texto = "A Nina, de 4 anos, usa poucas palavras e me leva pela mão até o que quer. Hoje ela me entregou o pote fechado e apontou. Quero responder a esse jeito de pedir e aproveitar uma brincadeira de trem sem exigir que ela repita palavras. Como posso fazer?";
const salvar = (nome: string, valor: unknown) => {
  assert.ok(out, "saida_controlada_obrigatoria");
  writeFileSync(resolve(out, nome), JSON.stringify(valor, null, 2) + "\n", { flag: "wx" });
};
const redigir = (s: string) => {
  for (const key of [process.env.OPENAI_API_KEY, process.env.ANTHROPIC_API_KEY].filter(Boolean) as string[]) s = s.replaceAll(key, "[CREDENCIAL_REMOVIDA]");
  return s;
};
function preencher(schema: any): any {
  if (schema?.enum) return schema.enum[0];
  const tipo = Array.isArray(schema?.type) ? (schema.type.includes("null") ? "null" : schema.type[0]) : schema?.type;
  if (tipo === "object") return Object.fromEntries(Object.keys(schema.properties ?? {}).map(k => [k, preencher(schema.properties[k])]));
  if (tipo === "array") return []; if (tipo === "boolean") return false;
  if (tipo === "integer" || tipo === "number") return 0; if (tipo === "null") return null;
  return "";
}

it("veredito puro não confunde piso/texto final com sucesso HTTP real", () => {
  const ok = { numero: 1, provider: "openai", tentativaHttpReal: true, http: 200,
    respostaHttpRaw: JSON.stringify({ choices: [{ message: { content: "Texto do provider" } }] }) };
  assert.equal(avaliarSucessoProvider([ok], { executar: true }).requisitoProviderAtendido, true);
  for (const alterar of [{ http: 500 }, { tentativaHttpReal: false }, { respostaHttpRaw: "invalido" },
    { respostaHttpRaw: JSON.stringify({ error: { message: "falha" } }) },
    { respostaHttpRaw: JSON.stringify({ choices: [{ message: { content: "  " } }] }) }]) {
    assert.equal(avaliarSucessoProvider([{ ...ok, ...alterar }], { executar: true }).requisitoProviderAtendido, false);
  }
  assert.equal(avaliarSucessoProvider([], { executar: true }).requisitoProviderAtendido, false);
  assert.equal(avaliarSucessoProvider([{ ...ok, provider: "anthropic", respostaHttpRaw: JSON.stringify({ content: [{ type: "text", text: "Resposta" }] }) }], { executar: true }).requisitoProviderAtendido, true);
});

it("dois produtores, fonte pós, sem banco/transporte/escritores externos", async () => {
  const snapshotPath = "tmp/ayla-referencias-snapshot.json";
  const snapshotTexto = readFileSync(resolve(root, snapshotPath), "utf8"), snapshot = JSON.parse(snapshotTexto);
  const corpus = snapshot.bps;
  const fonte = corpus.find((b: any) => b.id === fonteId);
  assert.ok(fonte && fonte.status === "ativo" && typeof fonte.versao_conversa === "string", "fonte_local_invalida");
  const evidencia = process.env.AYLA_PROVA_FONTES_EVIDENCIA ? JSON.parse(process.env.AYLA_PROVA_FONTES_EVIDENCIA) : null;
  if (executar) assert.equal(evidencia?.unidade?.hashConversaBrutoAtual, hash(fonte.versao_conversa), "hash_atual_nao_confere");
  // Preflight local, antes de permitir qualquer produtor pago. Não injeta nem
  // filtra candidatas para fabricar seleção e não altera o relato do caller.
  const preflight = await recuperarBoasPraticas({ supabase: { from: (t: string) => {
    assert.equal(t, "boas_praticas"); return consultaBp(corpus);
  } } as never, skills: ["comunicacao"], idade: 4, relato: texto, limite: 2 });
  salvar("preflight.json", { mensagem: texto, selecionadas: preflight.map(b => ({ id: b.id, versao: b.versao, hash: b.hash_conteudo })),
    fonteAlvoDiagnostico: pontuarItem(fonte, termosDoRelato(texto), texto),
    outrasSelecionadas: preflight.filter(b => b.id !== fonteId).map(b => {
      const original = corpus.find((u: any) => u.id === b.id);
      return { id: b.id, titulo: original?.titulo, quando_usar: original?.quando_usar,
        diagnostico: original ? pontuarItem(original, termosDoRelato(texto), texto) : null };
    }), rede: false, injecaoManual: false,
    limitacao: "Preflight local com idade4; não injeta manualmente. Se fonte ausente, produtor pago é recusado." });
  assert.ok(preflight.some(b => b.id === fonteId), "preflight_sem_fonte_recusar_provider");
  const arquivos = ["apps/web/src/app/api/conversar/stream/route.ts", "apps/web/src/lib/ia/engine.ts", "apps/web/src/lib/ia/context.ts", "apps/web/src/lib/ia/prompt.ts", "apps/web/src/lib/ia/provider.ts", "apps/web/src/lib/ayla/experimental.ts", "apps/web/src/lib/conhecimento/recuperar.ts", "apps/web/src/lib/conhecimento/aderencia.ts"];
  const fontesCodigo = arquivos.map(arquivo => ({ arquivo, sha256: hash(readFileSync(resolve(root, arquivo), "utf8")) }));
  const chamadas: any[] = [], bloqueios: any[] = [], resultados: any[] = [];
  const fetchReal = globalThis.fetch; let canal = "preparacao";
  vi.stubEnv("KOLO_PILOTO_4A", "off");
  const respostaOffline = "Quando Nina entrega o pote e aponta, ela já está fazendo um pedido. Você pode acompanhar o gesto e dizer ‘abrir o pote’, abrindo sem exigir que ela repita. Na brincadeira de trem, observe o que ela inicia, espere um pouco e responda também ao apontar, mostrar ou recusar. Esse exemplo é uma resposta controlada de teste; não é avaliação da qualidade de um modelo real.";
  vi.stubGlobal("fetch", async (input: any, init: any = {}) => {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
    const metodo = (init.method ?? input?.method ?? "GET").toUpperCase();
    const provider = url.href === "https://api.openai.com/v1/chat/completions" ? "openai" : url.href === "https://api.anthropic.com/v1/messages" ? "anthropic" : null;
    if (!provider || metodo !== "POST" || !["web", "whatsapp-produtor"].includes(canal)) {
      bloqueios.push({ tipo: "destino_ou_metodo", canal }); throw Error("destino_bloqueado");
    }
    if (chamadas.length >= 8 || chamadas.filter(c => c.canal === canal).length >= 4) {
      bloqueios.push({ tipo: "orcamento", canal }); throw Error("orcamento_atingido");
    }
    if (executar && !process.env[provider === "openai" ? "OPENAI_API_KEY" : "ANTHROPIC_API_KEY"]) throw Error("credencial_ausente");
    assert.equal(typeof init.body, "string", "body_invalido");
    const bodySeguro = redigir(init.body);
    assert.equal(bodySeguro, init.body, "credencial_no_body_recusada");
    const pedido = JSON.parse(bodySeguro);
    const numero = chamadas.length + 1, inicio = performance.now();
    const textos = (valor: any): string => typeof valor === "string" ? valor : Array.isArray(valor)
      ? valor.map(textos).join("\n") : valor && typeof valor === "object" ? Object.values(valor).map(textos).join("\n") : "";
    const pedidoTexto = textos(pedido.system) + "\n" + textos(pedido.messages);
    const trecho = fonte.versao_conversa.trim();
    const chamada: any = { numero, canal, provider, modeloPedido: pedido.model,
      modo: executar ? "real" : "offline-controlado", pedido, pedidoSha256: hash(bodySeguro),
      tentativaHttpReal: false, httpControlado: !executar,
      limiteSaidaDoMotor: pedido.max_completion_tokens ?? pedido.max_tokens ?? null,
      fonteNoPedido: { id: fonteId, versao: fonte.versao, statusFixture: fonte.status,
        hashConversa: hash(fonte.versao_conversa), tituloIncluido: pedidoTexto.includes(fonte.titulo),
        conversaIntegralIncluida: pedidoTexto.includes(trecho),
        campos: ["versao_conversa", "quando_usar", "passos_praticos"].map(campo => ({ campo,
          valorFixture: fonte[campo] ?? null,
          incluidoNoPedido: typeof fonte[campo] === "string" ? pedidoTexto.includes(fonte[campo].trim())
            : Array.isArray(fonte[campo]) ? fonte[campo].every((v: string) => pedidoTexto.includes(v.trim())) : null,
          hashValorFixture: hash(JSON.stringify(fonte[campo] ?? null)) })) },
      inicio: new Date().toISOString() };
    chamadas.push(chamada);
    salvar(`pedido-${String(numero).padStart(2, "0")}.json`, chamada);
    if (!chamada.fonteNoPedido.conversaIntegralIncluida) {
      bloqueios.push({ tipo: "fonte_ausente_no_body_efetivo", canal });
      throw Error("fonte_ausente_recusar_http");
    }
    try {
      let resposta: Response;
      if (executar) {
        chamada.tentativaHttpReal = true;
        resposta = await fetchReal(url, { ...init, redirect: "error", signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(60_000)]) : AbortSignal.timeout(60_000) });
      } else {
        let conteudo = respostaOffline;
        if (pedido.response_format) {
          const valor = preencher(pedido.response_format?.json_schema?.schema ?? { type: "object", properties: { fala: { type: "string" } } });
          valor.fala = respostaOffline; conteudo = JSON.stringify(valor);
        }
        resposta = new Response(JSON.stringify(provider === "openai" ? { model: pedido.model,
          choices: [{ message: { content: conteudo }, finish_reason: "stop" }], usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } }
          : { model: pedido.model, content: [{ type: "text", text: conteudo }], stop_reason: "end_turn", usage: { input_tokens: 10, output_tokens: 10 } }), { status: 200, headers: { "content-type": "application/json" } });
      }
      // Em erro HTTP, o servidor pode devolver até fragmentos de uma chave.
      // Não preservar corpo de erro nem mensagens do SDK; somente o status.
      const raw = resposta.ok ? redigir(await resposta.clone().text()) : JSON.stringify({ erro: "http_provider_corpo_nao_registrado" });
      let json: any = null; try { json = JSON.parse(raw); } catch { /* preservar raw sintético */ }
      Object.assign(chamada, { http: resposta.status, msAteCorpoCompleto: Math.round(performance.now() - inicio),
        modeloResposta: json?.model ?? null, usage: json?.usage ?? null, respostaHttpRaw: raw });
      salvar(`resposta-${String(numero).padStart(2, "0")}.json`, chamada);
      return resposta;
    } catch (falha: any) {
      const codigo = falha?.cause?.code ?? falha?.code;
      Object.assign(chamada, { erro: "transporte_falhou_sem_detalhes_sensiveis",
        classeTransporte: ["Error", "TypeError", "AbortError", "TimeoutError"].includes(falha?.name) ? falha.name : "classe_nao_detalhada",
        codigoTransporte: typeof codigo === "string" && /^[A-Z][A-Z0-9_]{2,64}$/.test(codigo) ? codigo : null,
        msAteFalha: Math.round(performance.now() - inicio) });
      salvar(`falha-${String(numero).padStart(2, "0")}.json`, chamada);
      throw Error("provider_falhou_ver_evidencia_sanitizada");
    }
  });
  try {
    for (const proximo of ["web", "whatsapp-produtor"]) {
      canal = proximo; estado.logs.length = 0;
      const mundo = montarMundo({ nomeMae: "Clara Fictícia", criancas: [{ nome: "Nina", nascimento: "2022-06-10", genero: "feminino", sabe: { como_e: "Interesse declarado: trens de madeira." }, extras: { comunicacao: { texto: "Usa poucas palavras, aponta e leva o adulto pela mão.", atualizado_em: "2026-11-25T12:00:00.000Z" } } }] });
      const membroId = mundo.membros.Nina, consultas: any[] = [], escritasLocais: any[] = [];
      const membro = mundo.db.linhas("membros_atipicos").find(m => m.id === membroId)!;
      const instante = "2026-11-25T12:00:00.000Z";
      const fonteIdentidade = { id: "fixture:identidade:nina", por: "familia", usuario_id: null,
        via: "bancada_ficticia", em: instante, alvo: { family_account_id: mundo.familyId, membro_atipico_id: membroId } };
      membro.identidade_proveniencia = { versao: 1, atributos: Object.fromEntries(["nome", "data_nascimento", "genero"].map(campo => [campo, {
        atual: { valor: membro[campo], fonte: { ...fonteIdentidade, citacao: `Declaração fictícia explícita: ${campo}=${membro[campo]}.`, citacao_contexto: `Declaração fictícia explícita: ${campo}=${membro[campo]}.` },
          natureza: "relato", certeza: "afirmada", precisao: "exata", registrado_em: instante, confirmado_em: instante, estado: "informado" }, historico: [],
      }])), operacoes: ["fixture:identidade:nina"] };
      assert.equal(lerIdadeIdentidade(membro, { agora: new Date(instante) }).anosExatos, 4, "fixture_idade_canonica_invalida");
      mundo.db.semear("boas_praticas", structuredClone(corpus));
      mundo.db.semear("specialist_prompt_templates", [{ id: "skill-ficticia-comunicacao", name: "comunicacao", display_name: "Comunicação", ativo: true, objective: "Orientação parental sobre comunicação funcional", tone: "acolhedor", scope: "Comunicação e participação", limits: "Não diagnosticar ou condicionar acesso à fala/olhar", kolo_vivo_fields: ["como_e", "comunicacao"], knowledge_tags: ["comunicacao"], routing_keywords: ["palavras", "aponta", "pote"], routing_priority: 1, fallback_questions: [] }]);
      mundo.db.semear("family_profiles", [{ family_account_id: mundo.familyId, nome_mae: "Clara Fictícia", como_chamar: "Clara" }]);
      mundo.db.semear("conversas", [{ id: "conversa-ficticia-fontes", family_account_id: mundo.familyId, membro_atipico_id: membroId }]);
      mundo.db.semear("mensagens_skill", [{ conversa_id: "conversa-ficticia-fontes", papel: "user", conteudo: texto }]);
      const antesPerfil = hash(JSON.stringify([mundo.db.linhas("family_profiles"), mundo.db.linhas("membros_atipicos"), mundo.db.linhas("perfil_vivo_membro")]));
      const client: any = { from: (tabela: string) => {
        if (tabela === "boas_praticas") return consultaBp(corpus, (q: any) => consultas.push(q));
        const q: any = mundo.db.from(tabela);
        return new Proxy(q, { get(obj, chave) {
          if (["insert", "update", "upsert", "delete"].includes(String(chave))) return () => {
            escritasLocais.push({ tabela, operacao: String(chave), executada: false });
            return { then: (ok: any, erro: any) => Promise.resolve({ data: [], error: null }).then(ok, erro) };
          };
          const valor = Reflect.get(obj, chave); return typeof valor === "function" ? valor.bind(obj) : valor;
        } });
      }, auth: { getUser: async () => ({ data: { user: { id: "usuario-ficticio" } }, error: null }) } };
      estado.client = client; estado.familyId = mundo.familyId;
      const providerWeb = providerConversacionalParaFamilia(mundo.familyId);
      if (executar) assert.ok(process.env[providerWeb === "openai" ? "OPENAI_API_KEY" : "ANTHROPIC_API_KEY"], "credencial_web_ausente");
      const nAntes = chamadas.length, inicio = performance.now(); let respostaIntegral: any = null, textoFinal: string | null = null, erro: string | null = null;
      try {
        if (canal === "web") {
          const resposta = await POST(new Request("http://fixture.invalid/api/conversar/stream", { method: "POST", body: JSON.stringify({ conversaId: "conversa-ficticia-fontes" }), headers: { "content-type": "application/json" } }) as never);
          textoFinal = await resposta.text(); respostaIntegral = { status: resposta.status, texto: textoFinal };
          assert.equal(resposta.status, 200, "web_nao_retornou200");
        } else {
          respostaIntegral = await responderExperimental(client, { familyId: mundo.familyId, mensagem: texto,
            membroPreferidoId: membroId, origem: "simulador", rascunhoCore: snapshot.core,
            turnoClassificado: { intencao: "desafio", tema: "comunicacao", aceite: null, skills: ["comunicacao"], skillsAvaliadas: true } });
          textoFinal = respostaIntegral?.texto ?? null;
        }
      } catch { erro = "motor_falhou_sem_detalhes_sensiveis"; }
      const perfilIntacto = antesPerfil === hash(JSON.stringify([mundo.db.linhas("family_profiles"), mundo.db.linhas("membros_atipicos"), mundo.db.linhas("perfil_vivo_membro")]));
      const lote = chamadas.slice(nAntes);
      const sucessoProvider = avaliarSucessoProvider(lote, { executar });
      const pisoInformado = canal === "whatsapp-produtor" && (respostaIntegral?.metrica?.fronteiraPiso === true || Boolean(respostaIntegral?.metrica?.motivoPiso));
      resultados.push({ canal, mensagem: texto, perfilFicticio: { nome: "Nina", idadeAnos: 4, interesseDeclarado: "trens de madeira", comunicacaoDeclarada: "poucas palavras, gesto e levar pela mão" },
        providerConfigurado: canal === "web" ? providerWeb : "openai", modeloConfigurado: MODELO_CONVERSA[canal === "web" ? providerWeb : "openai"],
        classificacao: "CONTROLADA; não testou o roteador/classificador real", consultasBp: consultas,
        corpoCompletoMotorMs: Math.round(performance.now() - inicio), textoFinal, respostaIntegral,
        pedidos: lote.map(c => c.numero), nHttp: lote.length, erro, perfilIntacto, tentativasEscritaBloqueadas: escritasLocais,
        nTentativasHttpReais: lote.filter(c => c.tentativaHttpReal).length,
        nHttpReaisComResposta: lote.filter(c => c.tentativaHttpReal && typeof c.http === "number").length,
        nHttpControlados: lote.filter(c => c.httpControlado).length,
        sucessoProvider, pisoInformadoPeloMotor: pisoInformado,
        respostaModeloAceita: pisoInformado ? false : null,
        limiteAceitacao: "null significa não certificado; texto final ou HTTP200 isolado não provam aceitação/uso semântico. Web devolve text/plain; não é SSE.",
        rastrosLocais: estado.logs.filter(l => l.kind === "conhecimento_consultado"),
        usoSemantico: executar ? "PENDENTE de revisão da resposta integral" : "NÃO AVALIÁVEL: resposta controlada" });
      salvar(`resultado-${canal}.json`, resultados.at(-1));
    }
  } finally {
    vi.unstubAllGlobals(); vi.unstubAllEnvs();
    salvar("prova.json", { modo: executar ? "modelo-real-ficticio" : "offline-controlado", modeloReal: executar,
      fonteId, snapshotPath, snapshotSha256: hash(snapshotTexto), evidenciaAtual: evidencia,
      coreWA: { origem: "snapshot local fornecido como rascunhoCore na fixture", versao: snapshot.core.versao, sha256: hash(snapshot.core.conteudo) },
      skill: "Uma skill CONTROLADA fornecida pela bancada; não prova a skill do DB ativo.",
      codigo: fontesCodigo, chamadas, resultados, bloqueios, nEscritasRemotas: 0, nEnviosWhatsApp: 0,
      limites: ["Banco/Perfil/auth/skills controlados, sem famílias reais.", "Somente hash de versao_conversa foi reconfirmado no banco informado hoje; outros campos são snapshot local.", "Web configurado; WA produtor experimental OpenAI. Não prova seleção de ramo/configuração de produção.", "WA Core é snapshot explícito, não Core ativo comprovado.", "Tempo inclui motor local até texto final e HTTP até corpo; não mede dispositivo, primeira resposta útil ou transporte WhatsApp.", "Nenhum livro foi adicionado à fixture nem publicado.", "Texto integral/pedido são sintéticos; inclusão de fonte não comprova uso semântico.", "Nenhuma aprovação G04/G08 ou editorial é concedida."] });
  }
  for (const f of fontesCodigo) assert.equal(hash(readFileSync(resolve(root, f.arquivo), "utf8")), f.sha256, "codigo_mudou_durante_prova");
  assert.equal(bloqueios.length, 0, "houve_bloqueios_ver_prova");
  assert.equal(resultados.length, 2, "faltou_canal");
  assert.ok(resultados.every(r => !r.erro && r.textoFinal && r.nHttp > 0 && r.perfilIntacto), "prova_incompleta");
  // A prova completa foi gravada antes destas asserções. Piso após falha de
  // todos os providers é observável, mas não autoriza exit0 real.
  assert.ok(resultados.every(r => r.sucessoProvider.requisitoProviderAtendido),
    executar ? "faltou_http_real200_com_texto_modelo_por_canal" : "faltou_http_controlado200_com_texto_por_canal");
  assert.ok(chamadas.every(c => c.fonteNoPedido.conversaIntegralIncluida), "fonte_alvo_nao_foi_injetada_nao_fabricar_passou");
});
