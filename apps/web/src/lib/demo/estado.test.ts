import { describe, expect, it } from "vitest";
import {
  consumoAtivoAceitavel,
  etapaDaConversa,
  podeAvancarEtapa,
  podeRetomarDemo,
  tempoRestanteAtivo,
} from "./estado";

describe("estado autoritativo da Demo", () => {
  it("permite somente transições previstas, inclusive encerramento antecipado", () => {
    expect(podeAvancarEtapa("momento", "nome")).toBe(true);
    expect(podeAvancarEtapa("momento", "lembrete_whatsapp")).toBe(true);
    expect(podeAvancarEtapa("codigo", "conversa_9")).toBe(false);
    expect(podeAvancarEtapa("conversa_4", "o_que_levamos")).toBe(true);
    expect(podeAvancarEtapa("encerrada", "boas_vindas")).toBe(false);
    expect(etapaDaConversa(9)).toBe("conversa_9");
    expect(etapaDaConversa(10)).toBeNull();
  });

  it("separa 20 minutos ativos da janela de retomada de 24 horas", () => {
    const agora = Date.parse("2026-12-05T12:00:00Z");
    const estado = {
      tempo_usado_segundos: 420,
      retomar_ate: "2026-12-06T11:59:59Z",
      encerrada_em: null,
    };
    expect(tempoRestanteAtivo(estado)).toBe(780);
    expect(podeRetomarDemo(estado, agora)).toBe(true);
    expect(podeRetomarDemo(estado, Date.parse("2026-12-06T12:00:00Z"))).toBe(false);
    expect(podeRetomarDemo({ ...estado, tempo_usado_segundos: 1200 }, agora)).toBe(false);
  });

  it("não aceita que o cliente invente tempo maior que o relógio real", () => {
    expect(consumoAtivoAceitavel({ informado: 900, desdeUltimaAtividadeSegundos: 80, restante: 600 })).toBe(80);
    expect(consumoAtivoAceitavel({ informado: 400, desdeUltimaAtividadeSegundos: 900, restante: 600 })).toBe(300);
    expect(consumoAtivoAceitavel({ informado: -2, desdeUltimaAtividadeSegundos: 20, restante: 600 })).toBe(0);
  });
});
