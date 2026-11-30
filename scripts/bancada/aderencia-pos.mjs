/** Reexecuta apenas a recuperação dos seis casos da Pós, sem escrita externa. */
import { readFileSync } from "node:fs";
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
if (!U || !K) throw new Error("ambiente de bancada incompleto");
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  if (url.origin !== new URL(U).origin || method !== "GET") throw new Error(`I/O bloqueado: ${method} ${url.origin}`);
  return realFetch(input, init);
};

const { recuperarBoasPraticas } = await import(pathToFileURL(resolve(web, "src/lib/conhecimento/recuperar.ts")).href);
const db = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const casos = JSON.parse(readFileSync(resolve(raiz, "docs/auditorias/pos-conhecimento-ab-2026-09-24.json"), "utf8")).casos;
for (const caso of casos) {
  const skills = caso.A?.decisao?.skills ?? [];
  const bps = await recuperarBoasPraticas({ supabase: db, skills, relato: caso.mensagem, idade: 6 });
  const tema = caso.A?.decisao?.tema ?? "";
  const bpsComTema = await recuperarBoasPraticas({ supabase: db, skills, relato: `${caso.mensagem}\n${tema}`, idade: 6 });
  process.stdout.write(`${JSON.stringify({ id: caso.id, tema, skills, bps: bps.map(({ id, titulo }) => ({ id, titulo })), bpsComTema: bpsComTema.map(({ id, titulo }) => ({ id, titulo })) })}\n`);
}
