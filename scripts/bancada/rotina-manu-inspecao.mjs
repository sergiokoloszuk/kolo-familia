/** Leitura pontual, sem escrita, do teste interno de rotina da Manu. */
import { createClient } from "@supabase/supabase-js";
const U = process.env.NEXT_PUBLIC_SUPABASE_URL;
const K = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !K) throw new Error("ambiente incompleto");
const origin = new URL(U).origin;
const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  if (url.origin !== origin || method !== "GET") throw new Error(`I/O bloqueado: ${method}`);
  return fetchReal(input, { ...init, signal: init.signal ?? AbortSignal.timeout(60_000) });
};
const sb = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const read = async (table, fields, apply) => {
  const { data, error } = await apply(sb.from(table).select(fields));
  if (error) throw new Error(`${table}: ${error.message}`);
  return data ?? [];
};
const members = await read("membros_atipicos", "id,nome,family_account_id", (q) => q.ilike("nome", "%manu%").limit(20));
for (const member of members) {
  const msgs = await read("ayla_messages", "direcao,texto,created_at,tipo,membro_atipico_id,metadata", (q) => q.eq("family_account_id", member.family_account_id).order("created_at", { ascending: false }).limit(12));
  if (!msgs.some((m) => /cafe\s*\n\s*banho|café\s*\n\s*banho|cafe.*banho.*escola.*vov[óo]/is.test(m.texto ?? ""))) continue;
  const since = msgs.at(-1)?.created_at ?? new Date(Date.now() - 3600_000).toISOString();
  const events = await read("eventos_app", "kind,created_at,message,payload", (q) => q.eq("family_account_id", member.family_account_id).gte("created_at", since).order("created_at", { ascending: false }).limit(20));
  const routines = await read("rotinas", "id,nome,created_at,tema,cards_status,membro_atipico_id,tarefas:rotina_tarefas(texto,hora,ordem)", (q) => q.eq("family_account_id", member.family_account_id).order("created_at", { ascending: false }).limit(4));
  process.stdout.write(`${JSON.stringify({ member: member.nome, messages: msgs.reverse().map((m) => ({ at: m.created_at, direction: m.direcao, type: m.tipo, text: m.texto, target: m.membro_atipico_id === member.id ? "Manu" : "other", delivery: m.metadata?.entrega ? { accepted: m.metadata.entrega.aceito_pelo_provedor } : null })), events: events.map((e) => ({ at: e.created_at, kind: e.kind, message: e.message, payload: e.payload })), routines: routines.map((r) => ({ name: r.nome, at: r.created_at, theme: r.tema, status: r.cards_status, target: r.membro_atipico_id === member.id ? "Manu" : "other", steps: r.tarefas?.map((t) => ({ text: t.texto, time: t.hora })) ?? [] })) })}\n`);
}
