import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { enviarTexto, verificarStatusZapi } from "@/lib/ayla/whatsappSender";
import { logEvent, logServerError } from "@/lib/log";

type Enviar = (p: { phoneE164: string; texto: string }) => Promise<{ messageId: string | null }>;

type Dependencias = {
  verificarStatus: () => Promise<{ connected: boolean }>;
  enviar: Enviar;
  resumoCadastros: (admin: SupabaseClient) => Promise<{ ontem: number; semana: number; mes: number }>;
  planos: (admin: SupabaseClient) => Promise<{ mensal: string; anual: string; problemas: string[] }>;
  logErro: (kind: string, erro: unknown) => Promise<void>;
  logEvento: (evento: { kind: string; severity: "error"; message: string }) => Promise<void>;
};

export type ResultadoMonitorOitoHoras = {
  ok: boolean;
  connected: boolean;
  enviada: boolean;
  pulado?: boolean;
  aceitoPeloProvedor?: boolean;
  observabilidade?: boolean;
};

function dataBRT(d: Date): string {
  return d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

function horaBRT(d: Date): string {
  return d.toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function uuidDeterministico(chave: string): string {
  const h = createHash("sha256").update(chave).digest("hex").slice(0, 32).split("");
  h[12] = "4";
  h[16] = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  const s = h.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}

function codigoSeguroDoErro(erro: unknown): string {
  if (!(erro instanceof Error)) return "provider_error";
  const http = erro.message.match(/Z-API\s+(\d{3})/i)?.[1];
  if (http) return `zapi_http_${http}`;
  if (/timeout|timed out|abort/i.test(erro.message)) return "provider_timeout";
  return "provider_error";
}

function podeRepetirFalhaDefinitiva(kind: unknown, payload: unknown): boolean {
  if (kind !== "monitor_8h_falhou" || !payload || typeof payload !== "object") return false;
  return /^zapi_http_\d{3}$/.test(String((payload as Record<string, unknown>).erro ?? ""));
}

async function dependenciasPadrao(): Promise<Dependencias> {
  return {
    verificarStatus: async () => verificarStatusZapi(),
    enviar: ({ phoneE164, texto }) => enviarTexto({ phoneE164, texto }),
    resumoCadastros: async (admin) => {
      const { resumoCadastros } = await import("@/lib/admin/notificacoes");
      return resumoCadastros(admin);
    },
    planos: async (admin) => {
      const { sincronizarPlanos, lerPlanosParaExibir, formatarBRL } = await import("@/lib/billing/planos");
      const sincronizacao = await sincronizarPlanos(admin);
      const planos = await lerPlanosParaExibir(admin);
      return {
        mensal: formatarBRL(planos.mensal.centavos) ?? "?",
        anual: formatarBRL(planos.anual.centavos) ?? "?",
        problemas: sincronizacao.problemas,
      };
    },
    logErro: async (kind, erro) => logServerError(kind, erro, {}),
    logEvento: async (evento) => logEvent(evento),
  };
}

export async function executarMonitorOitoHoras(params: {
  admin: SupabaseClient;
  telefone: string;
  agora?: Date;
  teste?: boolean;
  dependencias?: Dependencias;
}): Promise<ResultadoMonitorOitoHoras> {
  const agora = params.agora ?? new Date();
  const deps = params.dependencias ?? await dependenciasPadrao();
  const periodo = params.teste ? `${dataBRT(agora)}T${horaBRT(agora)}` : dataBRT(agora);
  const id = uuidDeterministico(`monitor-8h:${params.teste ? "teste" : "diario"}:${periodo}`);
  const { data: existente, error: erroLeitura } = await params.admin
    .from("eventos_app")
    .select("id,kind,payload")
    .eq("id", id)
    .maybeSingle();
  if (erroLeitura) return { ok: false, connected: false, enviada: false, observabilidade: false };

  if (existente && !podeRepetirFalhaDefinitiva(existente.kind, existente.payload)) {
    return { ok: true, connected: false, enviada: false, pulado: true };
  }

  const reserva = {
    kind: "monitor_8h_reservado",
    severity: "info",
    message: params.teste ? "R08 teste reservado" : "R08 diário reservado",
    payload: { periodo, teste: Boolean(params.teste) },
  };
  if (existente) {
    const { data, error } = await params.admin.from("eventos_app").update(reserva).eq("id", id).select("id");
    if (error || !Array.isArray(data) || data.length !== 1) {
      return { ok: false, connected: false, enviada: false, observabilidade: false };
    }
  } else {
    const { error } = await params.admin.from("eventos_app").insert({ id, ...reserva });
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return { ok: true, connected: false, enviada: false, pulado: true };
      }
      return { ok: false, connected: false, enviada: false, observabilidade: false };
    }
  }

  const status = await deps.verificarStatus();
  let resumoLinha = "";
  try {
    const resumo = await deps.resumoCadastros(params.admin);
    const exibir = (valor: number) => valor === 0 ? "nenhuma" : String(valor);
    resumoLinha = `\n👥 Contas criadas na Kolo Família: ontem ${exibir(resumo.ontem)} · nesta semana ${exibir(resumo.semana)} · neste mês ${exibir(resumo.mes)}`;
  } catch (erro) {
    await deps.logErro("healthcheck_resumo", erro);
  }

  let planosLinha = "";
  try {
    const planos = await deps.planos(params.admin);
    planosLinha = `\n💳 Valores atuais dos planos: ${planos.mensal}/mês · ${planos.anual}/ano`;
    if (planos.problemas.length > 0) {
      planosLinha += `\n🚨 PREÇO COM PROBLEMA: ${planos.problemas.join(" | ")}`;
      await deps.logEvento({ kind: "planos_divergentes", severity: "error", message: planos.problemas.join(" | ") });
    }
  } catch (erro) {
    await deps.logErro("healthcheck_planos", erro);
  }

  const quando = agora.toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  const prefixo = params.teste ? "🧪 Kolo · R08-TESTE\n" : "";
  const statusLinha = status.connected
    ? `✅ Kolo funcionando — WhatsApp conectado e Ayla disponível. (${quando})`
    : `⚠️ Atenção: WhatsApp desconectado — a Ayla pode não estar respondendo. Confira o painel da Z-API. (${quando})`;
  const texto = prefixo + statusLinha + resumoLinha + planosLinha;

  if (!status.connected) {
    const { error } = await params.admin.from("eventos_app").update({
      kind: "monitor_8h_falhou",
      severity: "error",
      message: "R08 não enviado: Z-API desconectada",
      payload: { periodo, teste: Boolean(params.teste), erro: "zapi_desconectada" },
    }).eq("id", id).select("id");
    return { ok: false, connected: false, enviada: false, aceitoPeloProvedor: false, observabilidade: !error };
  }

  let retorno: { messageId: string | null };
  try {
    retorno = await deps.enviar({ phoneE164: params.telefone, texto });
  } catch (erro) {
    const { error } = await params.admin.from("eventos_app").update({
      kind: "monitor_8h_falhou",
      severity: "error",
      message: "R08 falhou no provedor",
      payload: { periodo, teste: Boolean(params.teste), erro: codigoSeguroDoErro(erro) },
    }).eq("id", id).select("id");
    await deps.logErro("healthcheck_send", erro);
    return { ok: false, connected: status.connected, enviada: false, aceitoPeloProvedor: false, observabilidade: !error };
  }

  const idHash = retorno.messageId
    ? createHash("sha256").update(retorno.messageId).digest("hex").slice(0, 16)
    : null;
  const { data, error } = await params.admin.from("eventos_app").update({
    kind: "monitor_8h_enviado",
    severity: "info",
    message: "R08 aceito pelo provedor",
    payload: {
      periodo,
      teste: Boolean(params.teste),
      zapi_conectada: status.connected,
      provider_id_hash: idHash,
      provider_id_presente: Boolean(retorno.messageId),
    },
  }).eq("id", id).select("id");
  return {
    ok: true,
    connected: status.connected,
    enviada: true,
    aceitoPeloProvedor: true,
    observabilidade: !error && Array.isArray(data) && data.length === 1,
  };
}
