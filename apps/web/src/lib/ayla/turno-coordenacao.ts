import { createHash, randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { logEvent } from "@/lib/log";
import { ErroEnvioZapi } from "@/lib/ayla/whatsappSender";

const LEASE_SEGUNDOS = 180;
const MAX_MENSAGENS = 12;

export type ControleTurnoV2 = {
  familyId: string;
  tentativaId: string;
  leaseId: string;
  versao: number;
  fencingToken: number;
  inboundIds: string[];
  leaseExpiraEm: string;
  proximaParte: number;
  outboxPendente?: { id: string; parte: string };
  /** Falha de coordenação: não liberar lease; recovery decide após expirar. */
  preservarLeaseAteRecuperacao?: boolean;
};

export type ReivindicacaoTurnoV2 =
  | { status: "desligado" | "sem_pendente" }
  | { status: "ocupado"; leaseExpiraEm?: string }
  | { status: "reivindicado"; controle: ControleTurnoV2; textos: string[] };

type RespostaRpc = Record<string, unknown>;

export function turnoV2Ativo(): boolean {
  return process.env.AYLA_TURNO_V2_ENABLED === "true";
}

function objeto(data: unknown): RespostaRpc {
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return data as RespostaRpc;
}

function texto(data: RespostaRpc, chave: string): string {
  return typeof data[chave] === "string" ? data[chave] : "";
}

function numero(data: RespostaRpc, chave: string): number {
  const n = Number(data[chave]);
  return Number.isFinite(n) ? n : 0;
}

function strings(data: RespostaRpc, chave: string): string[] {
  return Array.isArray(data[chave])
    ? (data[chave] as unknown[]).filter((item): item is string => typeof item === "string")
    : [];
}

async function registrar(
  kind: string,
  familyId: string,
  payload: Record<string, unknown>,
  severity: "info" | "warn" | "error" = "info",
): Promise<void> {
  await logEvent({
    kind,
    severity,
    family_account_id: familyId,
    persistir: severity !== "info",
    payload,
  }).catch(() => {});
}

export async function reivindicarTurnoV2(
  supabase: SupabaseClient,
  familyId: string,
): Promise<ReivindicacaoTurnoV2> {
  const workerId = `${process.env.VERCEL_REGION ?? "local"}:${randomUUID()}`;
  const { data, error } = await supabase.rpc("ayla_turno_v2_reivindicar", {
    p_family_account_id: familyId,
    p_worker_id: workerId,
    p_lease_seconds: LEASE_SEGUNDOS,
    p_limite: MAX_MENSAGENS,
  });
  if (error) {
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      familyId,
      { etapa: "reivindicar", codigo: error.code ?? null },
      "error",
    );
    throw new Error(`Falha ao reivindicar turno V2: ${error.message}`);
  }

  const r = objeto(data);
  const status = texto(r, "status");
  if (status === "desligado" || status === "sem_pendente") return { status };
  if (status === "ocupado") {
    await registrar("ayla_turno_v2_concorrencia", familyId, {
      resultado: "lease_ocupado",
      versao: numero(r, "versao"),
    });
    return { status, leaseExpiraEm: texto(r, "lease_expira_em") || undefined };
  }
  if (status !== "reivindicado") {
    throw new Error(`Resposta inválida ao reivindicar turno V2: ${status || "vazia"}`);
  }

  const controle: ControleTurnoV2 = {
    familyId,
    tentativaId: texto(r, "tentativa_id"),
    leaseId: texto(r, "lease_id"),
    versao: numero(r, "versao"),
    fencingToken: numero(r, "fencing_token"),
    inboundIds: strings(r, "inbound_ids"),
    leaseExpiraEm: texto(r, "lease_expira_em"),
    proximaParte: 1,
  };
  if (
    !controle.tentativaId ||
    !controle.leaseId ||
    controle.versao < 1 ||
    controle.fencingToken < 1 ||
    controle.inboundIds.length === 0
  ) {
    throw new Error("Reivindicação V2 incompleta; publicação bloqueada.");
  }
  await registrar("ayla_turno_v2_reivindicado", familyId, {
    versao: controle.versao,
    fencing_token: controle.fencingToken,
    mensagens: controle.inboundIds.length,
  });
  return { status, controle, textos: strings(r, "textos") };
}

export type PublicacaoTurnoV2 = {
  tipo: "texto" | "botoes" | "documento";
  payload: Record<string, unknown>;
  parte?: string;
};

export type ResultadoPublicacaoTurnoV2<T> =
  | { status: "enviada"; valor: T }
  | { status: "bloqueada" }
  | { status: "falhou" | "ambigua"; erro: unknown };

/**
 * Protege uma publicação externa adicional do mesmo turno (documento, nudge
 * ou outra parte) com a mesma reserva/fence usados pela resposta principal.
 * A chamada ao provedor só começa depois da transição atômica para `enviando`.
 */
export async function executarPublicacaoTurnoV2<T extends { messageId?: string | null }>(
  supabase: SupabaseClient,
  controle: ControleTurnoV2,
  publicacao: PublicacaoTurnoV2,
  enviar: () => Promise<T>,
): Promise<ResultadoPublicacaoTurnoV2<T>> {
  if (!(await reservarPublicacaoTurnoV2(supabase, controle, publicacao))) {
    return { status: "bloqueada" };
  }
  if (!(await iniciarEnvioTurnoV2(supabase, controle))) {
    return { status: "bloqueada" };
  }

  let valor: T;
  try {
    valor = await enviar();
  } catch (erro) {
    const resultado =
      erro instanceof ErroEnvioZapi && erro.resultado === "rejeitado" ? "falhou" : "ambigua";
    await finalizarEnvioTurnoV2(supabase, controle, resultado, {
      erroCodigo: resultado === "falhou" ? "ZAPI_REJEITADO" : "ZAPI_RESULTADO_DESCONHECIDO",
      erroDetalhe: erro instanceof Error ? erro.message : "falha no envio",
    });
    return { status: resultado, erro };
  }

  // Se esta RPC falhar depois de o provedor aceitar, ela deixa a outbox em
  // `enviando`; o recovery a transforma em ambígua e nunca repete o envio.
  await finalizarEnvioTurnoV2(supabase, controle, "enviada", {
    providerMessageIds: valor.messageId ? [valor.messageId] : [],
  });
  return { status: "enviada", valor };
}

export async function reservarPublicacaoTurnoV2(
  supabase: SupabaseClient,
  controle: ControleTurnoV2,
  publicacao: PublicacaoTurnoV2,
): Promise<boolean> {
  if (controle.outboxPendente) {
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "reservar", motivo: "outbox_pendente" },
      "error",
    );
    return false;
  }
  const parte = publicacao.parte ?? `${publicacao.tipo}-${controle.proximaParte++}`;
  const payload = { tipo: publicacao.tipo, ...publicacao.payload };
  const payloadHash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const { data, error } = await supabase.rpc("ayla_turno_v2_reservar_publicacao", {
    p_family_account_id: controle.familyId,
    p_tentativa_id: controle.tentativaId,
    p_lease_id: controle.leaseId,
    p_versao: controle.versao,
    p_fencing_token: controle.fencingToken,
    p_parte: parte,
    p_payload: payload,
    p_payload_hash: payloadHash,
  });
  if (error) {
    controle.preservarLeaseAteRecuperacao = true;
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "reservar", codigo: error.code ?? null },
      "error",
    );
    return false;
  }
  const r = objeto(data);
  if (texto(r, "status") !== "reservada" || !texto(r, "outbox_id")) {
    controle.preservarLeaseAteRecuperacao = texto(r, "status") !== "obsoleta";
    await registrar("ayla_turno_v2_publicacao_cancelada", controle.familyId, {
      etapa: "reserva",
      resultado: texto(r, "status") || "invalido",
      versao: controle.versao,
      fencing_token: controle.fencingToken,
    }, "warn");
    return false;
  }
  controle.outboxPendente = { id: texto(r, "outbox_id"), parte };
  return true;
}

export async function iniciarEnvioTurnoV2(
  supabase: SupabaseClient,
  controle: ControleTurnoV2 | undefined,
): Promise<boolean> {
  if (!controle) return true;
  const outbox = controle.outboxPendente;
  if (!outbox) return false;
  const { data, error } = await supabase.rpc("ayla_turno_v2_iniciar_envio", {
    p_family_account_id: controle.familyId,
    p_tentativa_id: controle.tentativaId,
    p_lease_id: controle.leaseId,
    p_versao: controle.versao,
    p_fencing_token: controle.fencingToken,
    p_outbox_id: outbox.id,
  });
  if (error) {
    controle.preservarLeaseAteRecuperacao = true;
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "iniciar_envio", codigo: error.code ?? null },
      "error",
    );
    return false;
  }
  const status = texto(objeto(data), "status");
  if (status !== "enviando") {
    controle.preservarLeaseAteRecuperacao = status !== "obsoleta";
    await registrar("ayla_turno_v2_publicacao_cancelada", controle.familyId, {
      etapa: "inicio_envio",
      resultado: status || "invalido",
      versao: controle.versao,
      fencing_token: controle.fencingToken,
    }, "warn");
    controle.outboxPendente = undefined;
    return false;
  }
  return true;
}

export type ResultadoEnvioTurnoV2 = "enviada" | "falhou" | "ambigua" | "parcial";

export async function finalizarEnvioTurnoV2(
  supabase: SupabaseClient,
  controle: ControleTurnoV2 | undefined,
  resultado: ResultadoEnvioTurnoV2,
  detalhes?: { providerMessageIds?: Array<string | null>; erroCodigo?: string; erroDetalhe?: string },
): Promise<void> {
  if (!controle) return;
  const outbox = controle.outboxPendente;
  if (!outbox) throw new Error("Outbox V2 ausente na finalização.");
  const { data, error } = await supabase.rpc("ayla_turno_v2_finalizar_envio", {
    p_family_account_id: controle.familyId,
    p_tentativa_id: controle.tentativaId,
    p_fencing_token: controle.fencingToken,
    p_outbox_id: outbox.id,
    p_resultado: resultado,
    p_provider_message_ids: (detalhes?.providerMessageIds ?? []).filter(
      (id): id is string => typeof id === "string" && id.length > 0,
    ),
    p_erro_codigo: detalhes?.erroCodigo ?? null,
    p_erro_detalhe: detalhes?.erroDetalhe?.slice(0, 1000) ?? null,
  });
  controle.outboxPendente = undefined;
  const status = texto(objeto(data), "status");
  if (error || status !== resultado) {
    controle.preservarLeaseAteRecuperacao = true;
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "finalizar_envio", resultado, codigo: error?.code ?? status ?? null },
      "error",
    );
    throw new Error(`Falha ao finalizar outbox V2: ${error?.message ?? status}`);
  }
  await registrar(
    resultado === "ambigua" || resultado === "parcial"
      ? "ayla_turno_v2_reconciliacao_necessaria"
      : "ayla_turno_v2_envio_finalizado",
    controle.familyId,
    { resultado, versao: controle.versao, fencing_token: controle.fencingToken },
    resultado === "ambigua" || resultado === "parcial" ? "warn" : "info",
  );
}

export async function concluirTurnoV2(
  supabase: SupabaseClient,
  controle: ControleTurnoV2 | undefined,
  motivo?: string,
): Promise<void> {
  if (!controle) return;
  if (controle.preservarLeaseAteRecuperacao) {
    await registrar(
      "ayla_turno_v2_recuperacao_agendada",
      controle.familyId,
      { versao: controle.versao, fencing_token: controle.fencingToken },
      "warn",
    );
    return;
  }
  const { data, error } = await supabase.rpc("ayla_turno_v2_concluir", {
    p_family_account_id: controle.familyId,
    p_tentativa_id: controle.tentativaId,
    p_lease_id: controle.leaseId,
    p_fencing_token: controle.fencingToken,
    p_motivo: motivo?.slice(0, 180) ?? null,
  });
  if (error) {
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "concluir", codigo: error.code ?? null },
      "error",
    );
    throw new Error(`Falha ao concluir lease V2: ${error.message}`);
  }
  const status = texto(objeto(data), "status");
  if (status === "aguardando_recuperacao") {
    controle.preservarLeaseAteRecuperacao = true;
    await registrar(
      "ayla_turno_v2_recuperacao_agendada",
      controle.familyId,
      { versao: controle.versao, fencing_token: controle.fencingToken, motivo: status },
      "warn",
    );
    return;
  }
  if (status !== "concluida") {
    controle.preservarLeaseAteRecuperacao = true;
    await registrar(
      "ayla_turno_v2_coordenacao_falhou",
      controle.familyId,
      { etapa: "concluir", codigo: status || "resposta_vazia" },
      "error",
    );
    throw new Error(`Conclusão V2 rejeitada: ${status || "resposta vazia"}`);
  }
}

export type RecuperacaoTurnoV2 = {
  familyId: string;
  tentativaId: string;
  desfecho:
    | "reprocessar"
    | "ambigua_sem_reenvio"
    | "parcial_sem_reenvio"
    | "finalizada_sem_reenvio";
};

export async function recuperarTurnosExpiradosV2(
  supabase: SupabaseClient,
  limite = 25,
): Promise<RecuperacaoTurnoV2[]> {
  if (!turnoV2Ativo()) return [];
  const { data, error } = await supabase.rpc("ayla_turno_v2_recuperar_expiradas", {
    p_limite: limite,
  });
  if (error) throw new Error(`Falha ao recuperar leases V2: ${error.message}`);
  return (Array.isArray(data) ? data : [])
    .map((item) => objeto(item))
    .filter((item) => {
      const d = texto(item, "desfecho");
      return (
        d === "reprocessar" ||
        d === "ambigua_sem_reenvio" ||
        d === "parcial_sem_reenvio" ||
        d === "finalizada_sem_reenvio"
      );
    })
    .map((item) => ({
      familyId: texto(item, "family_account_id"),
      tentativaId: texto(item, "tentativa_id"),
      desfecho: texto(item, "desfecho") as RecuperacaoTurnoV2["desfecho"],
    }));
}
