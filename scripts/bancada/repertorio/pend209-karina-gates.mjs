/**
 * Gate 3–6, execução controlada na família autorizada.
 * Só permite GET no Supabase e POST ao provider; não envia WhatsApp e não grava
 * em tabela alguma. Executar com --use-system-ca e --experimental-transform-types.
 */
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";

const raiz = process.cwd();
const web = resolve(raiz, "apps/web");
const familiaId = "9c14b56b-32ca-4410-b830-09b16cc9a7a1";
registerHooks({ resolve(s, c, next) {
  if (s.startsWith("@/")) return next(pathToFileURL(resolve(web, "src", `${s.slice(2)}.ts`)).href, c);
  if (["next/headers", "next/cache", "server-only"].includes(s)) return { url: "data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};", shortCircuit: true };
  if (s.startsWith(".") && !/\.[a-z]+$/.test(s) && c.parentURL?.includes("/apps/web/src/")) return next(`${s}.ts`, c);
  return next(s, c);
}});
const originalFetch = globalThis.fetch;
const dbOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;
let chamadas = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  const banco = url.origin === dbOrigin;
  const modelo = url.origin === "https://api.openai.com" && url.pathname === "/v1/chat/completions" && method === "POST";
  if (banco && method !== "GET") throw new Error(`I/O de escrita bloqueado: ${method} ${url.pathname}`);
  if (!banco && !modelo) throw new Error(`I/O fora do escopo bloqueado: ${method} ${url.origin}${url.pathname}`);
  if (modelo) {
    const corpo = JSON.parse(init.body ?? "{}");
    chamadas.push({ model: corpo.model, system: corpo.messages?.find(x => x.role === "system")?.content ?? "", messages: corpo.messages });
  }
  return originalFetch(input, { ...init, signal: init.signal ?? AbortSignal.timeout(60000) });
};
const mod = (p) => import(pathToFileURL(resolve(web, "src", p)).href);
const [{ responderExperimental }, { decidirTurno }, { carregarCatalogoSkills }, { classificarNivelSeguranca }] = await Promise.all([
  mod("lib/ayla/experimental.ts"), mod("lib/conducao/decisao-do-turno.ts"), mod("lib/ayla/catalogo-skills.ts"), mod("lib/ayla/estado-seguranca.ts"),
]);
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const catalogo = await carregarCatalogoSkills(sb);
if (catalogo.estado !== "ok") throw new Error("catálogo indisponível");
const todosCasos = [
  ["aprendizagem", "A Manu não aprende nada. Estou bem cansada."],
  ["regulacao", "A Manu está gritando e muito irritada."],
  ["choro", "A Manu está chorando e eu não entendo o motivo."],
  ["tablet", "Está difícil tirar a Manu do tablet."],
  ["atividade", "A Manu não quer fazer a atividade."],
  ["brincadeira", "Me sugira uma brincadeira para fazer com a Manu."],
  ["comunicacao", "A Manu tem dificuldade para pedir o que quer e se expressar."],
];
const filtro = process.argv[2];
const casos = filtro ? todosCasos.filter(([id]) => id === filtro) : todosCasos;
if (casos.length === 0) throw new Error(`cenário inexistente: ${filtro}`);
const saida = `docs/auditorias/pend209-karina-gate-${filtro ?? "todos"}-2026-09-24.json`;
const resultado = { data: new Date().toISOString(), familia: "Karina (autorizada)", modo: "controlado, somente leitura no banco; sem WhatsApp nem persistência", casos: [] };
for (const [id, mensagem] of casos) {
  chamadas = [];
  const decisao = await decidirTurno({ texto: mensagem, blocoEstado: "", catalogoSkills: catalogo.skills, catalogoDisponivel: true });
  const falhas = [];
  const r = await responderExperimental(sb, { familyId: familiaId, mensagem, origem: "simulador", turnosSimulados: [], turnoClassificado: decisao, nivelSeguranca: classificarNivelSeguranca(mensagem), onFalha: (motivo, detalhe) => falhas.push({ motivo, detalhe }) });
  const geracao = chamadas.at(-1);
  resultado.casos.push({ id, mensagem, decisao, falhas, resposta: r, contextoModelo: geracao?.system ?? null, chamadasModelo: chamadas.length });
  writeFileSync(saida, JSON.stringify(resultado, null, 2) + "\n");
  console.log(JSON.stringify({ id, resposta: r?.texto, bps: r?.metrica.bpRecuperadas, llm: chamadas.length }));
}
