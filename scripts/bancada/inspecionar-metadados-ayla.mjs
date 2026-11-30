/** Inspeção agregada de metadados recentes; nunca imprime mensagem ou identificador. */
import { createClient } from "@supabase/supabase-js";

const U = process.env.NEXT_PUBLIC_SUPABASE_URL;
const K = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !K) throw new Error("ambiente incompleto");
const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  if (url.origin !== new URL(U).origin || method !== "GET") throw new Error("I/O externo bloqueado");
  return fetchReal(input, init);
};
const db = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const desde = new Date(Date.now() - 7 * 86400_000).toISOString();
const { data, error } = await db.from("ayla_messages")
  .select("direcao,category,metadata").gte("created_at", desde)
  .order("created_at", { ascending: false }).limit(500);
if (error) throw error;
const chaves = new Map();
for (const m of data ?? []) {
  for (const k of Object.keys(m.metadata ?? {})) chaves.set(k, (chaves.get(k) ?? 0) + 1);
}
process.stdout.write(`${JSON.stringify({ total: data?.length ?? 0, direcoes: [...new Set((data ?? []).map((m) => m.direcao))], categorias: [...new Set((data ?? []).map((m) => m.category))], chaves: Object.fromEntries(chaves) })}\n`);
const { data: eventos, error: erroEventos } = await db.from("eventos_app")
  .select("kind,payload").gte("created_at", desde)
  .order("created_at", { ascending: false }).limit(500);
if (erroEventos) throw erroEventos;
const porKind = new Map();
for (const evento of eventos ?? []) {
  const atual = porKind.get(evento.kind) ?? { n: 0, chaves: new Set() };
  atual.n++;
  for (const chave of Object.keys(evento.payload ?? {})) atual.chaves.add(chave);
  porKind.set(evento.kind, atual);
}
process.stdout.write(`${JSON.stringify({ eventos: Object.fromEntries([...porKind].map(([kind, v]) => [kind, { n: v.n, chaves: [...v.chaves] }])) })}\n`);
