import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { enviarTexto } from "@/lib/ayla/whatsappSender";
import { whatsappAdministrativo } from "./notificacoes";

export const KIND_ALERTA_SUPORTE = "ayla_alerta_suporte";
const MAX_TENTATIVAS = 3;
const ESPERA_RETRY_MS = 15 * 60_000;
const ENVIO_ORFAO_MS = 5 * 60_000;
type Estado = "pendente" | "enviando" | "aceito" | "falha" | "incerto";
type Entrega = {
  estado: Estado;
  tentativa: number;
  inbound_id: string;
  feedback_id: string;
  recebido_em: string;
  atualizado_em: string;
  provider_message_id?: string;
  motivo?: string;
};
type Alerta = { id: string; family_account_id: string; message: string; payload: Entrega };

/** Identifica falha do produto, não dificuldade da criança ou dúvida de uso. */
export function relatoDeFalhaNoApp(texto: string): boolean {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const produto = /\b(app|aplicativo|plataforma|site|tela|botao|link|pdf|cards?|carda|cartoes|cartao|imagem|imagens|login)\b/;
  const falha = /\b(erro|bug|travou|travando|trava|falhou|falha|quebrado|sumiu)\b|\bnao\s+(?:(?:esta|ta|estao|consigo|consegui|consegue|conseguiu)\s+)?(?:ger\w*|abr\w*|abre|abriu|abrir|funcion\w*|carreg\w*|baix\w*|aparec\w*|salv\w*|entr\w*|acess\w*)\b|\btela\s+(?:ficou\s+|esta\s+)?(?:em\s+)?branc[ao]\b/;
  const resolvido = /\b(agora|hoje|ja)\s+(?:(?:esta|ta)\s+)?(?:funcion\w*|deu certo|consegui|voltou ao normal)|\b(resolvid[oa]|foi corrigid[oa])\b/;
  if (resolvido.test(t) && !/\b(mas|porem)\b[^.!?]*\b(erro|nao|trav)/.test(t)) return false;
  return t.split(/[.!?;\n]+|\b(?:mas|porem)\b/).some(trecho => produto.test(trecho) && falha.test(trecho));
}

function idEstavel(uso: string, origem: string): string {
  const h = createHash("sha256").update(`kolo:suporte:${uso}:${origem}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
function resumoSeguro(texto: string): string {
  return texto.replace(/https?:\/\/\S+/gi, "[link omitido]").slice(0, 600);
}
function mensagemDoEstado(p: Entrega): string {
  return `Alerta de suporte ${p.estado} (tentativa ${p.tentativa})`;
}
async function falhaObservavel(db: SupabaseClient, familyId: string, etapa: string) {
  try {
    const { error } = await db.from("eventos_app").insert({
      kind: "ayla_alerta_suporte_falhou", severity: "error", family_account_id: familyId,
      message: "Falha no aviso administrativo de suporte", payload: { etapa },
    });
    if (error) console.error("[suporte] falha ao persistir diagnóstico", etapa);
  } catch { console.error("[suporte] diagnóstico indisponível", etapa); }
}
async function atualizar(db: SupabaseClient, alerta: Alerta, payload: Entrega): Promise<boolean> {
  const { data, error } = await db.from("eventos_app")
    .update({ message: mensagemDoEstado(payload), payload })
    .eq("id", alerta.id).eq("kind", KIND_ALERTA_SUPORTE)
    .eq("family_account_id", alerta.family_account_id)
    // CAS inclui a tentativa: uma execução atrasada não reivindica um retry novo.
    .eq("message", alerta.message).select("id");
  if (error) throw new Error("Falha ao conferir estado do alerta");
  return data?.length === 1;
}

async function enviarAlerta(db: SupabaseClient, alerta: Alerta, agora: Date) {
  const p = alerta.payload;
  if (p.estado === "aceito" || p.estado === "incerto") return;
  if (p.estado === "enviando") {
    if (agora.getTime() - Date.parse(p.atualizado_em) >= ENVIO_ORFAO_MS) {
      await atualizar(db, alerta, { ...p, estado: "incerto", motivo: "envio_sem_confirmacao", atualizado_em: agora.toISOString() });
    }
    return; // Resultado desconhecido nunca é reenviado automaticamente.
  }
  if (p.tentativa >= MAX_TENTATIVAS) {
    await atualizar(db, alerta, { ...p, estado: "incerto", motivo: "tentativas_esgotadas", atualizado_em: agora.toISOString() });
    return;
  }
  if (p.estado === "falha" && agora.getTime() - Date.parse(p.atualizado_em) < ESPERA_RETRY_MS) return;

  const [origem, conta] = await Promise.all([
    db.from("ayla_messages").select("texto").eq("id", p.inbound_id).eq("family_account_id", alerta.family_account_id).eq("direcao", "inbound").maybeSingle(),
    db.from("family_accounts").select("whatsapp_e164").eq("id", alerta.family_account_id).maybeSingle(),
  ]);
  if (origem.error || conta.error || !origem.data || !conta.data) throw new Error("Dados de suporte não confirmados");
  const texto = resumoSeguro(origem.data.texto);
  const { error: ticketErro } = await db.from("feedbacks").upsert({
    id: p.feedback_id, family_account_id: alerta.family_account_id, origem: "ayla", tipo: "reclamacao",
    texto, status: "nova",
  }, { onConflict: "id", ignoreDuplicates: true });
  if (ticketErro) throw new Error("Feedback não persistido");
  const { data: ticket, error: ticketLeituraErro } = await db.from("feedbacks").select("id")
    .eq("id", p.feedback_id).eq("family_account_id", alerta.family_account_id).maybeSingle();
  if (ticketLeituraErro || !ticket) throw new Error("Feedback não confirmado");
  const destino = whatsappAdministrativo();
  if (!/^\+?\d{10,15}$/.test(destino)) throw new Error("Destino administrativo inválido");
  const enviando: Entrega = { ...p, estado: "enviando", tentativa: p.tentativa + 1, atualizado_em: agora.toISOString() };
  if (!(await atualizar(db, alerta, enviando))) return;
  const reivindicado = { ...alerta, payload: enviando, message: mensagemDoEstado(enviando) };
  let final: Entrega;
  try {
    const envio = await enviarTexto({ phoneE164: destino, texto:
      `*Kolo Família · relato de falha no app*\n\n*Contato:* ${conta.data.whatsapp_e164}\n*Recebido:* ${new Date(p.recebido_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}\n\n“${texto}”\n\nRelato da família, ainda não diagnosticado. Acompanhe em https://app.kolofamilia.com.br/dashboards/feedback` });
    final = envio.messageId
      ? { ...enviando, estado: "aceito", provider_message_id: envio.messageId, atualizado_em: new Date().toISOString() }
      : { ...enviando, estado: "incerto", motivo: "provedor_sem_id", atualizado_em: new Date().toISOString() };
  } catch (e) {
    // HTTP rejeitado permite retry; timeout/conexão podem ter enviado: não duplicar.
    const rejeitado = e instanceof Error && /^Z-API (?:4\d\d|5\d\d):/.test(e.message);
    final = { ...enviando, estado: rejeitado ? "falha" : "incerto", motivo: rejeitado ? "http_rejeitado" : "resultado_desconhecido", atualizado_em: new Date().toISOString() };
  }
  if (!(await atualizar(db, reivindicado, final))) throw new Error("Resultado do envio não foi confirmado no banco");
}

/** Depois da resposta: registro durável e envio sem interferir na conversa. */
export async function avisarFalhaRelatada(
  db: SupabaseClient,
  params: { familyId: string; messageId?: string; texto: string; agora?: Date },
): Promise<void> {
  if (!relatoDeFalhaNoApp(params.texto)) return;
  const agora = params.agora ?? new Date();
  try {
    // Sem origem comprovada, não transformar texto arbitrário em ticket.
    if (!params.messageId) throw new Error("Relato sem identificador de origem");
    const { data: entrada, error: entradaErro } = await db.from("ayla_messages")
      .select("id,texto,recebida_em,created_at").eq("family_account_id", params.familyId)
      .eq("zaap_message_id", params.messageId).eq("direcao", "inbound").maybeSingle();
    if (entradaErro || !entrada) throw new Error("Entrada não confirmada");
    if (!relatoDeFalhaNoApp(entrada.texto)) return;
    const feedbackId = idEstavel("feedback", entrada.id);
    const alertaId = idEstavel("aviso", entrada.id);
    // Reserva durável primeiro: se o ticket falhar, o cron consegue reconstruí-lo.
    const payload: Entrega = { estado: "pendente", tentativa: 0, inbound_id: entrada.id, feedback_id: feedbackId,
      recebido_em: entrada.recebida_em ?? entrada.created_at, atualizado_em: agora.toISOString() };
    const { error: reservaErro } = await db.from("eventos_app").upsert({
      id: alertaId, kind: KIND_ALERTA_SUPORTE, severity: "warn", family_account_id: params.familyId,
      message: mensagemDoEstado(payload), payload,
    }, { onConflict: "id", ignoreDuplicates: true });
    if (reservaErro) throw new Error("Aviso não persistido");
    const { data, error } = await db.from("eventos_app").select("id,family_account_id,message,payload")
      .eq("id", alertaId).eq("kind", KIND_ALERTA_SUPORTE).eq("family_account_id", params.familyId).maybeSingle();
    if (error || !data) throw new Error("Aviso não relido");
    await enviarAlerta(db, data as Alerta, agora);
  } catch {
    await falhaObservavel(db, params.familyId, "registrar_ou_enviar");
  }
}

/** Reaproveita eventos administrativos; não ocupa a cadência da família. */
export async function reprocessarAvisosSuporte(db: SupabaseClient, agora = new Date()) {
  const { data, error } = await db.from("eventos_app").select("id,family_account_id,message,payload")
    .eq("kind", KIND_ALERTA_SUPORTE).in("message", [
      "Alerta de suporte pendente (tentativa 0)",
      ...[1, 2, 3].flatMap(n => [`Alerta de suporte falha (tentativa ${n})`, `Alerta de suporte enviando (tentativa ${n})`]),
    ]).order("created_at", { ascending: true }).limit(100);
  if (error) throw new Error("Não foi possível consultar avisos pendentes");
  for (const alerta of (data ?? []) as Alerta[]) {
    try { await enviarAlerta(db, alerta, agora); }
    catch { await falhaObservavel(db, alerta.family_account_id, "reprocessar"); }
  }
  return { examinados: data?.length ?? 0 };
}
