/**
 * Prova A/B local da PEND-209: produtor, perfil, recuperação e provider reais.
 * Só o loader abaixo substitui a composição final por um adaptador de bancada.
 * Não escreve no Supabase, não persiste conversa, não envia WhatsApp.
 *
 * node --env-file=apps/web/.env.local --use-system-ca scripts/bancada/repertorio/pend209-ab-local.mjs
 */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";

const raiz = process.cwd();
const web = resolve(raiz, "apps/web");
const wrapper = pathToFileURL(resolve(raiz, "scripts/bancada/repertorio/pend209-ab-recuperar-wrapper.mjs")).href;
const supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/conhecimento/recuperar") return { url: wrapper, shortCircuit: true };
    if (specifier.startsWith("@/"))
      return nextResolve(pathToFileURL(resolve(web, "src", `${specifier.slice(2)}.ts`)).href, context);
    if (specifier === "next/headers" || specifier === "next/cache" || specifier === "server-only")
      return {
        url: "data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};",
        shortCircuit: true,
      };
    if (specifier.startsWith(".") && !/\.[a-z]+$/.test(specifier) && context.parentURL?.includes("/apps/web/src/"))
      return nextResolve(`${specifier}.ts`, context);
    return nextResolve(specifier, context);
  },
});

const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init?.method ?? input?.method ?? "GET").toUpperCase();
  const leituraSupabase =
    url.origin === supabaseOrigin &&
    method === "GET" &&
    ["/rest/v1/boas_praticas", "/rest/v1/ayla_documentos", "/rest/v1/specialist_prompt_templates"].includes(url.pathname);
  const chamadaProvider = url.origin === "https://api.openai.com" && url.pathname === "/v1/chat/completions" && method === "POST";
  if (!leituraSupabase && !chamadaProvider) throw new Error(`I/O fora da prova bloqueado: ${method} ${url.origin}${url.pathname}`);
  return fetchReal(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(60_000) });
};

const modulo = (arquivo) => import(pathToFileURL(resolve(web, "src", arquivo)).href);
const [{ montarMundo }, { responderExperimental }, { decidirTurno }, { classificarNivelSeguranca }] = await Promise.all([
  modulo("lib/ayla/__harness/cenario.ts"),
  modulo("lib/ayla/experimental.ts"),
  modulo("lib/conducao/decisao-do-turno.ts"),
  modulo("lib/ayla/estado-seguranca.ts"),
]);

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const catalogo = await (await modulo("lib/ayla/catalogo-skills.ts")).carregarCatalogoSkills(supabase);
if (catalogo.estado !== "ok") throw new Error("Catálogo de skills indisponível");

const casos = [
  { id: "tablet", mensagem: "Ele só quer ficar no tablet.", guiaTablet: true },
  { id: "generalizacao", mensagem: "Ele sabe fazer em casa, mas na escola não faz.", escola: "casa_escola_generalizacao" },
  { id: "mediacao", mensagem: "Ele faz a atividade, mas precisa de muita ajuda.", escola: "grau_de_mediacao" },
];

async function gerar(caso, braco, turnoClassificado) {
  globalThis.__PEND209_AB_LOCAL__ = {
    guiaTablet: braco === "B" && Boolean(caso.guiaTablet),
    escola: braco === "B" ? caso.escola : null,
  };
  const mundo = montarMundo({ criancas: [{ nome: "Leo", nascimento: "2020-01-01" }] });
  const memoria = mundo.db.cliente();
  const cliente = { from(tabela) { return ["boas_praticas", "ayla_documentos"].includes(tabela) ? supabase.from(tabela) : memoria.from(tabela); } };
  const falhas = [];
  const inicio = Date.now();
  const resultado = await responderExperimental(cliente, {
    familyId: mundo.familyId,
    mensagem: caso.mensagem,
    origem: "simulador",
    turnosSimulados: [],
    turnoClassificado,
    nivelSeguranca: classificarNivelSeguranca(caso.mensagem),
    onFalha: (motivo, detalhe) => falhas.push({ motivo, detalhe }),
  });
  if (!resultado) throw new Error(`Produtor não concluiu ${caso.id}/${braco}: ${JSON.stringify(falhas)}`);
  return {
    texto: resultado.texto,
    msTotal: Date.now() - inicio,
    metrica: resultado.metrica,
    falhas,
    guia: Boolean(globalThis.__PEND209_AB_LOCAL__.guiaTablet),
    asset: globalThis.__PEND209_AB_LOCAL__.escola ?? null,
  };
}

const saidas = [];
for (const caso of casos) {
  const decisao = await decidirTurno({
    texto: caso.mensagem,
    blocoEstado: "<estado>Família sintética. Leo tem 6 anos. Sem outros fatos.</estado>",
    catalogoSkills: catalogo.skills,
    catalogoDisponivel: true,
  });
  if (decisao.origem !== "gpt") throw new Error(`Decisor não concluiu ${caso.id}: ${decisao.origem}`);
  const A = await gerar(caso, "A", decisao);
  const B = await gerar(caso, "B", decisao);
  saidas.push({ caso: caso.id, mensagem: caso.mensagem, decisao, A, B });
  console.log(JSON.stringify(saidas.at(-1)));
}
