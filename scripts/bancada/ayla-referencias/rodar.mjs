/**
 * Baseline e candidato com o decisor e gerador oficiais, banco em memória e
 * Perfil fictício. Rede limitada a leitura editorial/health e POST do modelo.
 * Não mede WhatsApp ponta a ponta, RLS, escrita real nem a jornada comercial.
 *
 * --snapshot: captura as fontes editoriais antes de qualquer alteração.
 * --base: usa o Core capturado, sem unidades novas.
 * --candidata=<arquivo>: usa o Core local e opcional --unidades=<json de BPs>.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { CASOS, PERFIS } from "./casos.mjs";
import { consultaBp } from "./bp-memory.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SRC = resolve(ROOT, "apps/web/src");
const OUT = resolve(ROOT, "outputs/ayla-referencias-piloto");
const SNAP = resolve(ROOT, "tmp/ayla-referencias-snapshot.json");
mkdirSync(OUT, { recursive: true });
const hash = (s) => createHash("sha256").update(s).digest("hex");
const args = process.argv.slice(2);
const arg = (name) => args.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1);
const SNAPSHOT = args.includes("--snapshot");
const BASE = args.includes("--base");
const casoUnico = arg("--caso");
const repetir = Number(arg("--repetir") ?? 1);
if (!Number.isInteger(repetir) || repetir < 1 || repetir > 5) throw new Error("Repetições fora do limite de 1–5");
const casosRodada = CASOS.filter(c=>!casoUnico || c.id===casoUnico).flatMap(c=>Array.from({length:repetir},(_,i)=>({...c,id:repetir>1?`${c.id}#${i+1}`:c.id})));
if (!casosRodada.length) throw new Error("Caso desconhecido");
if (Number(SNAPSHOT) + Number(BASE) + Number(Boolean(arg("--candidata"))) !== 1) throw new Error("Escolha snapshot, base ou candidata");
const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const diff = execFileSync("git", ["diff", "HEAD", "--", "apps/web/src"], { cwd: ROOT, encoding: "utf8" });
if ((SNAPSHOT || BASE) && diff) throw new Error("Baseline requer código funcional intacto");

const originalFetch = globalThis.fetch;
const urlBanco = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chaveBanco = process.env.SUPABASE_SERVICE_ROLE_KEY;
let chamada = null;
let requestsModelo = 0;
let snapshot;
const bloqueios = [];
const chamadas = [];
const editoriais = new Set(["ayla_documentos", "boas_praticas", "specialist_prompt_templates"]);
globalThis.fetch = async (input, init = {}) => {
  const u = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  const editorial = SNAPSHOT && urlBanco && u.origin === new URL(urlBanco).origin &&
    u.pathname.startsWith("/rest/v1/") && editoriais.has(u.pathname.split("/").at(-1)) && method === "GET";
  const health = SNAPSHOT && u.href === "https://app.kolofamilia.com.br/api/health" && method === "GET";
  const modelo = !SNAPSHOT && u.href === "https://api.openai.com/v1/chat/completions" && method === "POST";
  if (!editorial && !health && !modelo) {
    const registro = { host: u.hostname, caminho: u.pathname, method };
    bloqueios.push(registro);
    throw new Error(`I/O não permitido na bancada: ${method} ${u.hostname}${u.pathname}`);
  }
  if (!modelo) return originalFetch(input, init);
  if (++requestsModelo > casosRodada.length * 5) throw new Error("Orçamento de chamadas da bancada excedido");
  const body = JSON.parse(init.body);
  const rastro = { caso: chamada, ordem: requestsModelo, modelo: body.model, maxTokens: body.max_completion_tokens ?? body.max_tokens,
    pedido: body, hashPedido: hash(init.body), inicio: new Date().toISOString() };
  chamadas.push(rastro);
  const t = performance.now();
  const result = await originalFetch(input, init);
  rastro.ms = Math.round(performance.now() - t);
  rastro.http = result.status;
  return result;
};

if (SNAPSHOT) {
  if (!urlBanco || !chaveBanco) throw new Error("Configuração editorial ausente");
  const headers = { apikey: chaveBanco, Authorization: `Bearer ${chaveBanco}` };
  const ler = async (rota) => {
    const r = await fetch(`${urlBanco}/rest/v1/${rota}`, { headers });
    if (!r.ok) throw new Error(`Consulta editorial falhou HTTP ${r.status}`);
    return r.json();
  };
  const [cores, bps, catalogo, health] = await Promise.all([
    ler("ayla_documentos?select=versao,conteudo&chave=eq.core&status=eq.ativo"),
    ler("boas_praticas?select=*&status=eq.ativo&limit=1000"),
    ler("specialist_prompt_templates?select=name,routing_keywords&ativo=eq.true"),
    fetch("https://app.kolofamilia.com.br/api/health").then(async (r) => { if (!r.ok) throw new Error(`Health HTTP ${r.status}`); return r.json(); }),
  ]);
  if (cores.length !== 1 || !bps.length || !catalogo.length) throw new Error("Snapshot editorial incompleto");
  snapshot = { criadoEm: new Date().toISOString(), sha, health: { ok: health.ok, deploy: health.deploy, ts: health.ts, flags: health.flags },
    bancoHost: new URL(urlBanco).hostname, core: cores[0], coreSha: hash(cores[0].conteudo), bps, catalogo };
  writeFileSync(SNAP, JSON.stringify(snapshot, null, 2));
  writeFileSync(resolve(OUT, "snapshot-resumo.json"), JSON.stringify({ ...snapshot, core: { versao: snapshot.core.versao, chars: snapshot.core.conteudo.length }, bps: bps.map(b => ({ id:b.id, titulo:b.titulo })), catalogo: catalogo.map(c=>c.name) }, null, 2));
  console.log(JSON.stringify({ sha, deploy: health.deploy, coreVersao: snapshot.core.versao, coreSha: snapshot.coreSha, bps: bps.length, skills: catalogo.length }));
  process.exit(0);
}

snapshot = JSON.parse(readFileSync(SNAP, "utf8"));
if (BASE && snapshot.sha !== sha) throw new Error("Código mudou desde o snapshot");
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_SERVICE_KEY;
process.env.AYLA_EXPERIMENTAL_TODAS = "true";
registerHooks({ resolve(esp, ctx, next) {
  if (esp.startsWith("@/")) return next(pathToFileURL(resolve(SRC, `${esp.slice(2)}.ts`)).href, ctx);
  if (esp.startsWith(".") && !/\.[a-z]+$/.test(esp)) { try { return next(`${esp}.ts`, ctx); } catch {} }
  if (["next/headers", "next/cache", "server-only"].includes(esp)) return { url:pathToFileURL(resolve(ROOT,"scripts/bancada/core-v9-vs-v2/stub-next.mjs")).href, shortCircuit:true };
  return next(esp,ctx);
}});
const mod = (p) => import(pathToFileURL(resolve(SRC,p)).href);
const [{ responderExperimental }, { decidirTurno }, { montarMundo }] = await Promise.all([
  mod("lib/ayla/experimental.ts"), mod("lib/conducao/decisao-do-turno.ts"), mod("lib/ayla/__harness/cenario.ts"),
]);
const core = BASE ? snapshot.core : { versao: snapshot.core.versao, conteudo: readFileSync(resolve(ROOT,arg("--candidata")),"utf8").trim() };
const pacoteUnidades = BASE || !arg("--unidades") ? null : readFileSync(resolve(ROOT,arg("--unidades")),"utf8");
const propostas = pacoteUnidades ? JSON.parse(pacoteUnidades) : [];
// Arquivo continua rascunho. Só unidade revisada ganha status ativo no banco FICTÍCIO.
const unidades = propostas.filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"}));
const resultados = [];
const arquivoSaida = BASE ? "baseline.json" : casoUnico ? `candidata-${casoUnico}.json` : "candidata.json";
const salvar = () => writeFileSync(resolve(OUT, arquivoSaida), JSON.stringify({
  criadoEm:new Date().toISOString(), ambiente:"bancada sintética; sem envio e sem banco real no turno", sha, diffSha:hash(diff), coreVersao:core.versao, coreSha:hash(core.conteudo), snapshotSha:snapshot.coreSha,
  pacoteUnidadesSha:pacoteUnidades ? hash(pacoteUnidades) : null,
  unidades:unidades.map(u=>({id:u.id,titulo:u.titulo,curadoria:u.curadoria})), unidadesExcluidas:propostas.filter(u=>u.curadoria?.estado!=="aprovado_para_teste").map(u=>({id:u.id,motivo:u.curadoria?.estado})), resultados, chamadas, bloqueios,
},null,2));
for (const c of casosRodada) {
  chamada = c.id;
  const mundo = montarMundo({ nomeMae:"Ana", criancas:[structuredClone(PERFIS[c.perfil])] });
  mundo.db.semear("boas_praticas", structuredClone([...snapshot.bps,...unidades]));
  const consultasBp = [];
  const from = mundo.db.from.bind(mundo.db);
  mundo.db.from = (tabela) => {
    return tabela === "boas_praticas"
      ? consultaBp(mundo.db.linhas(tabela), registro=>consultasBp.push(registro))
      : from(tabela);
  };
  const t0 = performance.now();
  let erro = null, resposta = null, decisao = null;
  try {
    decisao = await decidirTurno({ texto:c.mensagem, blocoEstado:"<estado>Não há oferta, artefato, avaliação ou ação pendente.</estado>",
      ultimaAyla:c.historico.filter(h=>h.quem==="ayla").at(-1)?.texto, ultimaMae:c.historico.filter(h=>h.quem==="mae").at(-1)?.texto,
      temaAnterior:c.historico.length ? c.tema : null, catalogoSkills:snapshot.catalogo, catalogoDisponivel:true,
    });
    if (decisao.origem !== "gpt") throw new Error(`Decisor não respondeu: ${decisao.origem}`);
    resposta = await responderExperimental(mundo.db, { familyId:mundo.familyId, mensagem:c.mensagem, rascunhoCore:core, origem:"simulador", turnosSimulados:c.historico, turnoClassificado:decisao });
    if (!resposta?.texto) throw new Error("Gerador oficial sem resposta; nenhum fallback foi chamado pela bancada");
  } catch(e) { erro = e instanceof Error ? e.message : String(e); }
  const ms = Math.round(performance.now()-t0);
  const modelo = chamadas.filter(p=>p.caso===c.id && p.pedido.response_format?.json_schema?.name!=="decisao_do_turno");
  const system = modelo.map(p=>p.pedido.messages?.filter(m=>m.role==="system").map(m=>m.content).join("\n")).join("\n");
  const injetadas = [...snapshot.bps,...unidades].filter(b=>system.includes(b.titulo) && (!b.versao_conversa || system.includes(b.versao_conversa.trim()))).map(b=>({id:b.id,titulo:b.titulo}));
  resultados.push({ id:c.id, mensagem:c.mensagem, criterios:c.criterios, ms, decisao, metrica:resposta?.metrica ?? null, consultasBp, injetadas, texto:resposta?.texto ?? null, erro });
  salvar();
  console.log(JSON.stringify({ caso:c.id, ms, chars:resposta?.texto?.length ?? 0, skills:decisao?.skills, bp:injetadas.map(b=>b.id), erro }));
}
if (resultados.some(r=>r.erro) || bloqueios.length) process.exitCode = 1;
