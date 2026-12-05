import { describe, expect, it } from "vitest";
import { AUDIO_MAX_BYTES, AUDIO_MAX_SEGUNDOS, validarMetadadosAudioDemo } from "./audio-regras";

const BASE = {
  token: "t".repeat(32),
  tipo: "audio/webm",
  bytes: 1024,
  duracaoSegundos: 12,
  agora: Date.parse("2026-12-05T12:00:00Z"),
};

describe("fronteiras do áudio público da Demo", () => {
  it("aceita somente metadados limitados e calcula expiração em 30 dias", () => {
    expect(validarMetadadosAudioDemo(BASE)).toEqual({
      ok: true,
      expiraEm: "2027-01-04T12:00:00.000Z",
    });
  });

  it("nega token, tipo, tamanho e duração fora do contrato", () => {
    expect(validarMetadadosAudioDemo({ ...BASE, token: "curto" })).toMatchObject({ motivo: "token_invalido" });
    expect(validarMetadadosAudioDemo({ ...BASE, tipo: "application/octet-stream" })).toMatchObject({ motivo: "tipo_invalido" });
    expect(validarMetadadosAudioDemo({ ...BASE, bytes: AUDIO_MAX_BYTES + 1 })).toMatchObject({ motivo: "tamanho_invalido" });
    expect(validarMetadadosAudioDemo({ ...BASE, duracaoSegundos: AUDIO_MAX_SEGUNDOS + 1 })).toMatchObject({ motivo: "duracao_invalida" });
  });
});
