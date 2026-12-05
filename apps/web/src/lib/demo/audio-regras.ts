export const AUDIO_MAX_BYTES = 10 * 1024 * 1024;
export const AUDIO_MAX_SEGUNDOS = 3 * 60;
export const AUDIO_RETENCAO_DIAS = 30;

export const TIPOS_AUDIO_DEMO = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
]);

export type ValidacaoAudioDemo =
  | { ok: true; expiraEm: string }
  | { ok: false; motivo: "token_invalido" | "tipo_invalido" | "tamanho_invalido" | "duracao_invalida" };

/** Contrato da futura rota pública; a própria rota ainda nasce no Prompt 4. */
export function validarMetadadosAudioDemo(params: {
  token: unknown;
  tipo: unknown;
  bytes: unknown;
  duracaoSegundos: unknown;
  agora?: number;
}): ValidacaoAudioDemo {
  const token = String(params.token ?? "");
  if (token.length < 20 || token.length > 100) return { ok: false, motivo: "token_invalido" };
  if (!TIPOS_AUDIO_DEMO.has(String(params.tipo ?? ""))) return { ok: false, motivo: "tipo_invalido" };
  const bytes = Number(params.bytes);
  if (!Number.isInteger(bytes) || bytes <= 0 || bytes > AUDIO_MAX_BYTES) {
    return { ok: false, motivo: "tamanho_invalido" };
  }
  const duracao = Number(params.duracaoSegundos);
  if (!Number.isFinite(duracao) || duracao <= 0 || duracao > AUDIO_MAX_SEGUNDOS) {
    return { ok: false, motivo: "duracao_invalida" };
  }
  const agora = params.agora ?? Date.now();
  return {
    ok: true,
    expiraEm: new Date(agora + AUDIO_RETENCAO_DIAS * 24 * 60 * 60 * 1000).toISOString(),
  };
}
