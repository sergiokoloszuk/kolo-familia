/** Inspeção pontual, somente leitura. Não imprime IDs, telefones ou nomes de conta. */
import { createClient } from "@supabase/supabase-js";

const U = process.env.NEXT_PUBLIC_SUPABASE_URL;
const K = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !K) throw new Error("ambiente incompleto");
const origem = new URL(U).origin;
const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const metodo = (init.method ?? input?.method ?? "GET").toUpperCase();
  if (url.origin !== origem || metodo !== "GET") throw new Error(`I/O bloqueado: ${metodo}`);
  return fetchReal(input, { ...init, signal: init.signal ?? AbortSignal.timeout(60_000) });
};

const sb = createClient(U, K, { auth: { persistSession: false, autoRefreshToken: false } });
const ler = async (tabela, colunas, aplicar) => {
  const { data, error } = await aplicar(sb.from(tabela).select(colunas));
  if (error) throw new Error(`${tabela}: ${error.message}`);
  return data ?? [];
};
const desde = new Date(Date.now() - 7 * 86400_000).toISOString();
const [mensagens, familias, acessos] = await Promise.all([
  ler("ayla_messages", "family_account_id,direcao,texto,created_at,membro_atipico_id", (q) => q.gte("created_at", desde).order("created_at", { ascending: false }).limit(1200)),
  ler("family_accounts", "id,user_id", (q) => q.limit(1000)),
  ler("controle_acessos", "user_id,ativo", (q) => q.eq("ativo", true).limit(1000)),
]);
const staff = new Set(acessos.map((a) => a.user_id));
const internas = new Set(familias.filter((f) => staff.has(f.user_id)).map((f) => f.id));
const rotina = /rotina|hor[aá]rio|organiza|quadro|sequ[eê]ncia|meu dia|dia a dia/i;
const candidatos = mensagens.filter((m) => !internas.has(m.family_account_id) && m.direcao === "inbound" && rotina.test(m.texto ?? ""));
process.stdout.write(`${JSON.stringify({ total: mensagens.length, internos: mensagens.filter((m) => internas.has(m.family_account_id)).length, candidatos: candidatos.length, maisRecente: mensagens[0]?.created_at ?? null })}\n`);
const vistos = new Set();
for (const alvo of candidatos) {
  if (vistos.has(alvo.family_account_id)) continue;
  vistos.add(alvo.family_account_id);
  const conversa = mensagens.filter((m) => m.family_account_id === alvo.family_account_id && Math.abs(Date.parse(m.created_at) - Date.parse(alvo.created_at)) < 6 * 3600_000)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .slice(-12);
  process.stdout.write(`${JSON.stringify({ caso: vistos.size, pedidoEm: alvo.created_at, conversa: conversa.map((m) => ({ em: m.created_at, direcao: m.direcao, texto: (m.texto ?? "").slice(0, 1800), alvo: m.membro_atipico_id === alvo.membro_atipico_id ? "mesmo" : "outro" })) })}\n`);
  if (vistos.size >= 4) break;
}
