/** Resposta pelo runtime real: família sintética, Supabase só GET, sem WhatsApp. */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";

const raiz = process.cwd();
const web = resolve(raiz, "apps/web");
console.log = () => {};
console.error = () => {};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) return {
      url: pathToFileURL(resolve(web, "src", `${specifier.slice(2)}.ts`)).href,
      shortCircuit: true,
    };
    if (["next/headers", "next/cache", "server-only"].includes(specifier)) return {
      url: "data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};",
      shortCircuit: true,
    };
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier) && context.parentURL?.includes("/apps/web/src/")) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const U = process.env.NEXT_PUBLIC_SUPABASE_URL;
const K = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !K || !process.env.OPENAI_API_KEY) throw new Error("ambiente de bancada incompleto");
const origin = new URL(U).origin;
const realFetch = globalThis.fetch;
const chamadasModelo = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  const bancoLeitura = url.origin === origin && method === "GET";
  const modelo = url.origin === "https://api.openai.com" && url.pathname === "/v1/chat/completions" && method === "POST";
  if (!bancoLeitura && !modelo) throw new Error(`I/O bloqueado: ${method} ${url.origin}${url.pathname}`);
  if (modelo) chamadasModelo.push(typeof init.body === "string" ? init.body : "");
  return realFetch(input, { ...init, signal: init.signal ?? AbortSignal.timeout(90_000) });
};

const mod = (p) => import(pathToFileURL(resolve(web, "src", p)).href);
const [
  { montarMundo },
  { responderExperimental },
  { decidirTurno },
  { carregarCatalogoSkills },
  { recuperarBoasPraticas },
  { pontuarItem, termosDoRelato },
] = await Promise.all([
  mod("lib/ayla/__harness/cenario.ts"),
  mod("lib/ayla/experimental.ts"),
  mod("lib/conducao/decisao-do-turno.ts"),
  mod("lib/ayla/catalogo-skills.ts"),
  mod("lib/conhecimento/recuperar.ts"),
  mod("lib/conhecimento/aderencia.ts"),
]);

const remoto = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const catalogo = await carregarCatalogoSkills(remoto);
if (catalogo.estado !== "ok") throw new Error(`catálogo indisponível: ${catalogo.motivo}`);
const remotas = new Set(["ayla_documentos", "boas_praticas", "output_types", "specialist_prompt_templates"]);
const cenarios = [
  {
    id: "varios-assuntos",
    nascimento: "2020-01-01",
    sabe: { corpo_rotina: "Avisar antes das mudanças ajuda." },
    extras: { comunicacao: "Fala frases curtas e aponta quando faltam palavras." },
    fala: "Estou perdida: meu filho Leo chora para ir à escola, acorda à noite e no fim do dia grita quando peço banho. O que eu faço?",
  },
  {
    id: "pico-emocional",
    nascimento: "2021-01-01",
    sabe: { desafios_regulacao: "Avisos curtos antes de interromper ajudam; explicar longamente durante o choro piora." },
    extras: { comunicacao: "Não usa fala oral; pede ajuda levando a mão do adulto." },
    fala: "Quando desligamos o desenho ele se joga no chão e chora muito. Fico repetindo que acabou mas parece piorar. Como posso ajudar?",
  },
  {
    id: "varios-assuntos-interesse-conhecido",
    nascimento: "2020-01-01",
    sabe: { corpo_rotina: "Avisar antes das mudanças ajuda.", como_e: { interesses: ["dinossauros"] } },
    extras: { comunicacao: "Fala frases curtas e aponta quando faltam palavras." },
    fala: "Estou perdida: meu filho Leo chora para ir à escola, acorda à noite e no fim do dia grita quando peço banho. O que eu faço?",
  },
];
for (const caso of cenarios.filter((v) => !process.argv[2] || v.id === process.argv[2])) {
  chamadasModelo.length = 0;
  const mundo = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Leo", nascimento: caso.nascimento, genero: "masculino", sabe: caso.sabe, extras: caso.extras }] });
  const memoria = mundo.db.cliente();
  const db = { from(tabela) { return remotas.has(tabela) ? remoto.from(tabela) : memoria.from(tabela); } };
  const decisao = await decidirTurno({
    texto: caso.fala,
    blocoEstado: `<estado>Leo tem ${caso.id === "pico-emocional" ? 5 : 6} anos. ${[...Object.values(caso.sabe), ...Object.values(caso.extras)].join(" ")}</estado>`,
    catalogoSkills: catalogo.skills,
    catalogoDisponivel: true,
  });
  const bps = await recuperarBoasPraticas({ supabase: remoto, skills: decisao.skills, relato: caso.fala, idade: caso.id === "pico-emocional" ? 5 : 6 });
  const bpsComTema = await recuperarBoasPraticas({ supabase: remoto, skills: decisao.skills, relato: `${caso.fala}\n${decisao.tema ?? ""}`, idade: caso.id === "pico-emocional" ? 5 : 6 });
  const { data: rankingBps } = await remoto.from("boas_praticas").select("id,titulo,versao_conversa,quando_usar,passos_praticos,tags").in("id", bps.map((bp) => bp.id));
  const ranking = (rankingBps ?? []).map((bp) => ({ titulo: bp.titulo, quando: bp.quando_usar, tags: bp.tags, ...pontuarItem(bp, termosDoRelato(caso.fala)) }));
  const falhas = [];
  const resposta = await responderExperimental(db, {
    familyId: mundo.familyId,
    mensagem: caso.fala,
    origem: "simulador",
    turnosSimulados: [],
    turnoClassificado: decisao,
    onFalha: (motivo, detalhe) => falhas.push({ motivo, detalhe }),
  });
  const conteudoEntregue = chamadasModelo.join(" ");
  const perfilNoModelo = [...Object.values(caso.sabe), ...Object.values(caso.extras)].map((valor) => conteudoEntregue.includes(valor));
  process.stdout.write(`${JSON.stringify({ id: caso.id, intencao: decisao.intencao, tema: decisao.tema, skills: decisao.skills, bps: bps.map((bp) => ({ id: bp.id, titulo: bp.titulo })), bpsComTema: bpsComTema.map((bp) => ({ id: bp.id, titulo: bp.titulo })), ranking, perfilNoModelo, interesseConhecidoNoModelo: conteudoEntregue.includes("dinossauros"), notaDeAusenciaNoModelo: conteudoEntregue.includes("O Perfil não registra interesses desta criança"), resposta: resposta?.texto ?? null, falhas })}\n`);
}
