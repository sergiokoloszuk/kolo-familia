/** Corpus observacional, só leitura; não imprime mensagens nem IDs de famílias. */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";

const raiz = process.cwd();
const web = resolve(raiz, "apps/web");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) return {
      url: pathToFileURL(resolve(web, "src", `${specifier.slice(2)}.ts`)).href,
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
if (!U || !K) throw new Error("ambiente incompleto");
const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  if (url.origin !== new URL(U).origin || method !== "GET") throw new Error("I/O externo bloqueado");
  return fetchReal(input, { ...init, signal: init.signal ?? AbortSignal.timeout(60_000) });
};
const sb = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const { recuperarBoasPraticas } = await import(pathToFileURL(resolve(web, "src/lib/conhecimento/recuperar.ts")).href);
const { pontuarItem, termosDoRelato, PISO_ADERENCIA } = await import(pathToFileURL(resolve(web, "src/lib/conhecimento/aderencia.ts")).href);
const desde = new Date(Date.now() - 7 * 86400_000).toISOString();
const ler = async (tabela, colunas, f = (q) => q) => {
  const { data, error } = await f(sb.from(tabela).select(colunas));
  if (error) throw new Error(`${tabela}: ${error.message}`);
  return data ?? [];
};
const [eventos, mensagens, familias, acessos, membros] = await Promise.all([
  ler("eventos_app", "family_account_id,created_at,payload", (q) => q.eq("kind", "lacuna_decisao").gte("created_at", desde).order("created_at", { ascending: false }).limit(60)),
  ler("ayla_messages", "id,family_account_id,direcao,texto,created_at", (q) => q.eq("direcao", "inbound").gte("created_at", desde).order("created_at", { ascending: false }).limit(800)),
  ler("family_accounts", "id,user_id", (q) => q.limit(500)),
  ler("controle_acessos", "user_id,ativo", (q) => q.eq("ativo", true).limit(500)),
  ler("membros_atipicos", "id,data_nascimento", (q) => q.limit(500)),
]);
const staff = new Set(acessos.map((a) => a.user_id));
const internas = new Set(familias.filter((f) => staff.has(f.user_id)).map((f) => f.id));
const nascimento = new Map(membros.map((m) => [m.id, m.data_nascimento]));
const porFamilia = new Map();
const usadas = new Set();
for (const msg of mensagens) {
  const lista = porFamilia.get(msg.family_account_id) ?? [];
  lista.push(msg);
  porFamilia.set(msg.family_account_id, lista);
}
const contagem = { eventos: eventos.length, staff: 0, semSkills: 0, semMensagem: 0, avaliados: 0, bps: 0, abaixoPiso: 0, zero: 0, comAlgumaAcima: 0, perderiamBP: 0 };
const porTema = new Map();
const amostras = [];
const anonimizar = (s) => s
  .replace(/https?:\/\/\S+|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[contato]")
  .replace(/\b\+?\d[\d().\s-]{7,}\d\b/g, "[número]")
  .replace(/\b[A-ZÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ][a-záàâãéèêíìîóòôõúùûç]{2,}\b/g, "[nome]")
  .slice(0, 190);
for (const evento of eventos) {
  if (internas.has(evento.family_account_id)) { contagem.staff++; continue; }
  const skills = Array.isArray(evento.payload?.tema) ? evento.payload.tema.filter((x) => typeof x === "string") : [];
  if (!skills.length) { contagem.semSkills++; continue; }
  const instante = Date.parse(evento.created_at);
  const msg = (porFamilia.get(evento.family_account_id) ?? []).find((m) => {
    const atraso = instante - Date.parse(m.created_at);
    return !usadas.has(m.id) && atraso >= 0 && atraso <= 120_000 && typeof m.texto === "string" && m.texto.trim().length >= 20;
  });
  if (!msg) { contagem.semMensagem++; continue; }
  const lote = (porFamilia.get(evento.family_account_id) ?? []).filter((m) => {
    const intervalo = Date.parse(msg.created_at) - Date.parse(m.created_at);
    return !usadas.has(m.id) && intervalo >= 0 && intervalo <= 12_000 && typeof m.texto === "string";
  }).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  for (const m of lote) usadas.add(m.id);
  const relato = lote.map((m) => m.texto).join("\n");
  if (relato.trim().length < 80) { contagem.semMensagem++; continue; }
  const membroNascimento = nascimento.get(evento.payload?.membro_atipico_id);
  const idade = membroNascimento ? (instante - Date.parse(membroNascimento)) / (365.25 * 86400_000) : undefined;
  const bps = await recuperarBoasPraticas({ supabase: sb, skills, relato, idade });
  if (!bps.length) continue;
  const { data: linhas, error } = await sb.from("boas_praticas")
    .select("id,titulo,versao_conversa,quando_usar,passos_praticos,tags")
    .in("id", bps.map((b) => b.id));
  if (error) throw error;
  const campos = new Map((linhas ?? []).map((b) => [b.id, b]));
  const termos = termosDoRelato(relato);
  const pontos = bps.map((b) => pontuarItem(campos.get(b.id) ?? b, termos).pontos);
  const acima = pontos.filter((p) => p >= PISO_ADERENCIA).length;
  contagem.avaliados++;
  contagem.bps += bps.length;
  contagem.abaixoPiso += pontos.filter((p) => p < PISO_ADERENCIA).length;
  contagem.zero += pontos.filter((p) => p === 0).length;
  if (acima) { contagem.comAlgumaAcima++; contagem.perderiamBP += bps.length - acima; }
  if (process.argv.includes("--amostra") && amostras.length < 10 && pontos.some((p) => p === 0)) {
    amostras.push({ tema: skills[0], fala: anonimizar(relato), bps: bps.map((b, i) => ({ titulo: b.titulo, pontos: pontos[i] })) });
  }
  const tema = skills[0];
  const t = porTema.get(tema) ?? { turnos: 0, bps: 0, abaixoPiso: 0, zero: 0 };
  t.turnos++; t.bps += bps.length; t.abaixoPiso += pontos.filter((p) => p < PISO_ADERENCIA).length; t.zero += pontos.filter((p) => p === 0).length;
  porTema.set(tema, t);
}
process.stdout.write(`${JSON.stringify({ ...contagem, porTema: Object.fromEntries(porTema) })}\n`);
if (process.argv.includes("--amostra")) process.stdout.write(`${JSON.stringify({ amostras })}\n`);
