// G00: somente GET, com projeções técnicas. Não consulta famílias/mensagens.
// Não grava configurações nem faz chamadas de geração ou envio.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const out = resolve("outputs/ayla-g00-20261123"); mkdirSync(out, { recursive: true });
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !key) throw new Error("Configuração de leitura ausente");
const hash = s => createHash("sha256").update(s).digest("hex");
const fim = new Date(), inicio = new Date(fim.getTime() - 30 * 86_400_000);
const requisicoes = [];
const appHosts = new Set(["app.kolofamilia.com.br", "kolo-familia-web.vercel.app"]);
async function get(url, banco = false) {
  const u = new URL(url);
  if (banco ? u.origin !== new URL(base).origin || !u.pathname.startsWith("/rest/v1/") : !appHosts.has(u.hostname)) throw new Error("Destino fora do escopo de leitura");
  const t = performance.now();
  const r = await fetch(u, { method: "GET", redirect: "manual", signal: AbortSignal.timeout(30_000),
    headers: banco ? { apikey: key, Authorization: `Bearer ${key}` } : { "Cache-Control": "no-cache" } });
  requisicoes.push({ host: u.hostname, caminho: u.pathname, metodo: "GET", status: r.status, ms: Math.round(performance.now() - t) });
  return r;
}
async function consulta(tabela, select, filtros = {}, paginar = true) {
  const linhas = []; let completo = false;
  for (let offset = 0; offset < (paginar ? 10_000 : 1); offset += 1000) {
    const u = new URL(`${base}/rest/v1/${tabela}`);
    u.search = new URLSearchParams({ select, ...filtros, limit: "1000", offset: String(offset) }).toString();
    const r = await get(u, true);
    if (!r.ok) return { linhas: [], completo: false, http: r.status, erro: "consulta indisponível" };
    const pagina = await r.json(); linhas.push(...pagina);
    if (pagina.length < 1000 || !paginar) { completo = true; break; }
  }
  return { linhas, completo };
}
const health = [];
for (const host of appHosts) {
  try {
    const r = await get(`https://${host}/api/health?g00=${fim.getTime()}`);
    const j = await r.json();
    health.push({ host, http: r.status, observadoEm: new Date().toISOString(), ok: j.ok, deploy: j.deploy,
      db: { ok: j.db?.ok, latency_ms: j.db?.latency_ms }, env: j.env, flags: j.flags, ts: j.ts,
      limite: "Health não expõe identidade do banco, provider/modelo ou versões de instruções por canal." });
  } catch (e) { health.push({ host, erro: e instanceof Error ? e.name : "falha" }); }
}
const periodo = { created_at: `gte.${inicio.toISOString()}`, order: "created_at.desc" };
const [turnos, api, conhecimento, erros, docs, skills, bps, envios] = await Promise.all([
  consulta("eventos_app", "created_at,sha:payload->>sha,saida:payload->>saida,tipo:payload->>tipo_mensagem,primeira_ms:payload->ms_ate_primeira_resposta,apos_ms:payload->ms_apos_primeira_resposta,processamento_ms:payload->ms->total,envio_ms:payload->ms->envio,decisor_ms:payload->ms->decisor,geracao_ms:payload->ms->geracao_resposta,desconhecido_pct:payload->detalhes->percentual_nao_medido_primeira_resposta", { ...periodo, kind: "eq.turno_externo" }),
  consulta("api_calls", "created_at,feature,provider,model,ms:meta->>ms,origem:meta->>origem", { ...periodo, feature: "in.(conversa_web,ayla_experimental,ayla_responder,ayla_simulador)" }),
  consulta("eventos_app", "created_at,canal:payload->>canal,n_recuperados:payload->n_recuperados,n_enviados:payload->n_enviados,motivo_vazio:payload->>motivo_vazio,enviados:payload->enviados,uso_efetivo:payload->>uso_efetivo", { ...periodo, kind: "eq.conhecimento_consultado" }),
  consulta("eventos_app", "created_at,kind,severity", { ...periodo, severity: "in.(error,fatal)", kind: "in.(ayla_falha,ayla_experimental_falhou,ayla_queda,ayla_erro,erro_ayla,billing_nao_gravou,aprendizado_pos_resposta_falhou,extrator_escrita_falhou)" }),
  consulta("ayla_documentos", "chave,versao,conteudo,status", { status: "eq.ativo" }, false),
  consulta("specialist_prompt_templates", "id,name,objective,tone,scope,limits,kolo_vivo_fields,knowledge_tags,routing_keywords,routing_priority,fallback_questions", { ativo: "eq.true" }, false),
  consulta("boas_praticas", "id,titulo,versao,versao_conversa,status", { status: "eq.ativo" }, false),
  consulta("ayla_send_log", "created_at,status,caminho:payload->meta->>ayla_path,core_versao:payload->meta->coreVersao,core_origem:payload->meta->>coreOrigem,provider:payload->meta->>provider,modelo:payload->meta->>modelo,bp_recuperadas:payload->meta->bpRecuperadas,bp_injetadas:payload->meta->bpInjetadas,geracao_ms:payload->meta->msModelo,contexto_ms:payload->meta->msContexto", { ...periodo, "payload->meta->>ayla_path": "in.(experimental,pos_trial,historia_objetivo)" }),
]);
const publicos = [];
try {
  let u = new URL("https://app.kolofamilia.com.br/"); let r;
  for (let i = 0; i < 4; i++) {
    r = await get(u);
    if (r.status < 300 || r.status >= 400) break;
    const location = r.headers.get("location"); if (!location) break;
    const proxima = new URL(location, u); if (!appHosts.has(proxima.hostname)) break; u = proxima;
  }
  const html = await r.text();
  publicos.push({ pagina: u.href, http: r.status, sha256: hash(html) });
  const assets = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]))].filter(p => p.startsWith("/_next/")).slice(0, 24);
  for (let i = 0; i < assets.length; i += 3) {
    const lote = await Promise.all(assets.slice(i, i + 3).map(async caminho => {
      const rr = await get(new URL(caminho, u)); const texto = await rr.text();
      const urls = [...texto.matchAll(/https?:\/{2}[a-zA-Z0-9._:-]+/g)].map(m => m[0]);
      return { caminho, http: rr.status, sha256: hash(texto), hostsSupabase: [...new Set(urls.filter(s => s.includes("supabase")).map(s => new URL(s).hostname))] };
    }));
    publicos.push(...lote);
  }
} catch (e) { publicos.push({ erro: e instanceof Error ? e.name : "falha" }); }
const numero = v => v != null && v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null;
const percentil = (lista, p) => lista.length ? [...lista].sort((a,b) => a-b)[Math.ceil(lista.length*p)-1] : null;
const resumo = (linhas, campo) => { const valores = linhas.map(l => numero(l[campo])).filter(n => n !== null); return {
  n: linhas.length, comTempo: valores.length, semTempo: linhas.length-valores.length, p50_ms: percentil(valores,.5), p95_ms: percentil(valores,.95), max_ms: valores.length ? Math.max(...valores) : null,
}; };
const contar = (linhas, campo) => Object.fromEntries([...new Set(linhas.map(l => l[campo] ?? "sem_valor"))].map(v => [v,linhas.filter(l => (l[campo] ?? "sem_valor") === v).length]));
const shaAtual = health.find(h => h.deploy?.commit)?.deploy.commit;
const metricas = dias => {
  const corte = new Date(fim.getTime() - dias * 86_400_000).toISOString();
  const w = turnos.linhas.filter(l => l.created_at >= corte && l.created_at <= fim.toISOString());
  const web = api.linhas.filter(l => l.feature === "conversa_web" && l.created_at >= corte && l.created_at <= fim.toISOString());
  return { dias, whatsapp: { primeiraAceitacao: resumo(w,"primeira_ms"), porSaida: contar(w,"saida"), porTipo: contar(w,"tipo"), porSha: contar(w,"sha"),
    shaAtualPrimeiraAceitacao: resumo(w.filter(l => l.sha===shaAtual),"primeira_ms"),
    completo: "Não instrumentado como última bolha aceita. apos_ms é trabalho depois da primeira resposta; processamento_ms não é tempo de entrega completa." },
    web: { geracaoProvider: resumo(web,"ms"), providers: contar(web,"provider"), modelos: contar(web,"model"),
      primeiraUtil: "Não comprovada: meta.ms mede apenas geração do provider e a rota retém texto até inspeção.",
      completa: "Não comprovada: não há duração ponta a ponta ou recepção no aparelho nessa projeção." },
    errosRegistrados: contar(erros.linhas.filter(l => l.created_at>=corte && l.created_at<=fim.toISOString()),"kind") };
};
const snapshotAnterior = JSON.parse(readFileSync(resolve("tmp/ayla-referencias-snapshot.json"),"utf8"));
const editorial = { documentos: docs.linhas.map(d => ({ chave: d.chave, versao: d.versao, status: d.status, chars: d.conteudo?.length, sha256: hash(d.conteudo ?? ""), igualSnapshotAnterior: d.chave==="core" ? hash(d.conteudo ?? "")===snapshotAnterior.coreSha : null })),
  skills: skills.linhas.map(s => ({ id: s.id, name: s.name, sha256: hash(JSON.stringify(s)) })),
  bps: bps.linhas.map(b => ({ id: b.id, titulo: b.titulo, versao: b.versao, sha256: hash(b.versao_conversa ?? "") })) };
const resultado = { coletadoEm: fim.toISOString(), janela: { inicio: inicio.toISOString(), fim: fim.toISOString() }, bancoConsultadoHost: new URL(base).hostname,
  vinculoRuntime: "Não comprovado por arquivo local. Host encontrado no JS comprova build público do cliente, não configuração server-side de cada canal.",
  health, publicos, editorial, metricas: [metricas(7),metricas(30)],
  consultas: { turnos: { ...turnos, linhas: undefined }, api: { ...api, linhas: undefined }, conhecimento: { ...conhecimento, linhas: undefined }, erros: { ...erros, linhas: undefined }, envios: { ...envios, linhas: undefined } },
  evidenciasTecnicas: { turnos: turnos.linhas, api: api.linhas, conhecimento: conhecimento.linhas, erros: erros.linhas, envios: envios.linhas }, requisicoes,
};
writeFileSync(resolve(out,"coleta.json"),JSON.stringify(resultado,null,2));
console.log(JSON.stringify({ health: health.map(h=>({host:h.host,http:h.http,deploy:h.deploy,flags:h.flags})), metricas: resultado.metricas,
  contagens: {turnos:turnos.linhas.length,api:api.linhas.length,conhecimento:conhecimento.linhas.length,erros:erros.linhas.length,envios:envios.linhas.length},
  envios: {caminhos:contar(envios.linhas,"caminho"),cores:contar(envios.linhas,"core_versao"),origens:contar(envios.linhas,"core_origem"),providers:contar(envios.linhas,"provider"),modelos:contar(envios.linhas,"modelo"),status:contar(envios.linhas,"status")},
  hostPublico: publicos.flatMap(p=>p.hostsSupabase??[]), documentos: editorial.documentos, skills: editorial.skills.length, bps:editorial.bps.length }));
