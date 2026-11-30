import { createHmac } from "node:crypto";
import { segredoConfere } from "@/lib/auth/segredo";

export type ReciboOrigemDiario = { versao: 1; capturadoEm: string; assinatura: string };
export type RegistroOrigemDiario = {
  id: string; family_account_id: string; membro_atipico_id: string; data: string;
  conquista: string | null; desafio: string | null;
  observacao_livre: string | null; possivel_gatilho: string | null;
};
const PROPOSITO = "kolo.diario.raw.v1";
const isoValido = (s: unknown): s is string => typeof s === "string"
  && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s) && Number.isFinite(Date.parse(s));

/** Não é token de acesso: só atesta o RAW capturado na gravação autenticada. */
function payload(registro: RegistroOrigemDiario, capturadoEm: string): string | null {
  if (!registro || !isoValido(capturadoEm)
    || [registro.id, registro.family_account_id, registro.membro_atipico_id].some(v => typeof v !== "string" || !v)
    || !/^\d{4}-\d{2}-\d{2}$/.test(registro.data)
    || [registro.conquista, registro.desafio, registro.observacao_livre, registro.possivel_gatilho]
      .some(v => v !== null && typeof v !== "string")) return null;
  return JSON.stringify([PROPOSITO, registro.family_account_id, registro.membro_atipico_id, registro.id,
    registro.data, registro.conquista, registro.desafio, registro.observacao_livre, registro.possivel_gatilho, capturadoEm]);
}

/** Chamar somente depois do recibo de escrita dos campos originais submetidos. */
export function assinarOrigemDiario(registro: RegistroOrigemDiario, capturadoEm: string): ReciboOrigemDiario | null {
  const segredo = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const mensagem = payload(registro, capturadoEm);
  if (!segredo || !mensagem) return null;
  return { versao: 1, capturadoEm, assinatura: createHmac("sha256", segredo).update(mensagem).digest("hex") };
}

export function origemDiarioConfere(registro: RegistroOrigemDiario, prova: unknown): prova is ReciboOrigemDiario {
  if (!prova || typeof prova !== "object") return false;
  const p = prova as Partial<ReciboOrigemDiario>;
  if (p.versao !== 1 || !isoValido(p.capturadoEm) || typeof p.assinatura !== "string"
    || !/^[a-f0-9]{64}$/.test(p.assinatura)) return false;
  const esperado = assinarOrigemDiario(registro, p.capturadoEm);
  return esperado !== null && segredoConfere(p.assinatura, esperado.assinatura);
}
