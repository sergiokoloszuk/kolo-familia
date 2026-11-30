/** Inspeção pontual somente leitura do atendimento informado pela usuária. */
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
const membros = await ler("membros_atipicos", "id,family_account_id,nome,data_nascimento", (q) => q.ilike("nome", "%darlison%").limit(10));
process.stdout.write(`${JSON.stringify({ membros: membros.length })}\n`);
for (const membro of membros) {
  process.stdout.write(`${JSON.stringify({ idadeAnos: membro.data_nascimento ? Math.floor((Date.now() - Date.parse(membro.data_nascimento)) / (365.2425 * 86400_000)) : null })}\n`);
  const rotinas = await ler("rotinas", "id,nome,created_at,cards_status,tema,modo_exibicao,tarefas:rotina_tarefas(texto,hora,ordem)", (q) => q.eq("membro_atipico_id", membro.id).order("created_at", { ascending: false }).limit(10));
  process.stdout.write(`${JSON.stringify({ rotinas: rotinas.map((r) => ({ nome: r.nome, em: r.created_at, cards_status: r.cards_status, tema: r.tema, modo: r.modo_exibicao, etapas: r.tarefas?.map((t) => ({ texto: t.texto, hora: t.hora })) ?? [] })) })}\n`);
  const eventos = await ler("eventos_app", "kind,created_at,message,payload", (q) => q.eq("family_account_id", membro.family_account_id).gte("created_at", "2026-09-29T10:50:00Z").lte("created_at", "2026-09-29T11:20:00Z").order("created_at", { ascending: true }).limit(100));
  process.stdout.write(`${JSON.stringify({ eventos })}\n`);
  const [perfil] = await ler("perfil_vivo_membro", "essencial,como_e,corpo_rotina,desafios_regulacao,sensorial,categorias_extras,updated_at", (q) => q.eq("membro_atipico_id", membro.id).limit(1));
  process.stdout.write(`${JSON.stringify({ perfil: perfil ?? null })}\n`);
  const mensagens = await ler("ayla_messages", "direcao,texto,created_at,membro_atipico_id,tipo,metadata", (q) => q.eq("family_account_id", membro.family_account_id).order("created_at", { ascending: false }).limit(35));
  process.stdout.write(`${JSON.stringify({ crianca: membro.nome, mensagens: mensagens.reverse().map((m) => ({ em: m.created_at, direcao: m.direcao, tipo: m.tipo, texto: (m.texto ?? "").slice(0, 2400), crianca: m.membro_atipico_id === membro.id ? "alvo" : "outra", metadata: m.metadata })) })}\n`);
}
