import { describe, expect, it } from "vitest";
import { resumoTrialAdmin } from "./resumo-trial";

describe("resumoTrialAdmin", () => {
  it("projeta 15 dias no histórico sem alterar o prazo gravado", () => {
    expect(
      resumoTrialAdmin({
        inicioPadrao: "2026-10-29T12:00:00.000Z",
        fim: "2026-11-05T12:00:00.000Z",
        hoje: new Date("2026-11-01T12:00:00.000Z"),
      }),
    ).toMatchObject({ diasUsados: 4, diasRestantes: 12, duracaoDias: 15 });
  });

  it("mostra 15 dias para quem recebeu a Black Friday", () => {
    expect(
      resumoTrialAdmin({
        inicioPadrao: "2026-10-29T12:00:00.000Z",
        fim: "2026-11-13T12:00:00.000Z",
        hoje: new Date("2026-11-01T12:00:00.000Z"),
        participacaoBlackFriday: {
          trial_inicio_em: "2026-10-29T12:00:00.000Z",
          trial_fim_em: "2026-11-13T12:00:00.000Z",
        },
      }),
    ).toMatchObject({ diasUsados: 4, diasRestantes: 12, duracaoDias: 15 });
  });

  it("mantém 15 dias históricos com participação incompleta", () => {
    expect(
      resumoTrialAdmin({
        inicioPadrao: "2026-10-29T12:00:00.000Z",
        fim: "2026-11-05T12:00:00.000Z",
        hoje: new Date("2026-11-01T12:00:00.000Z"),
        participacaoBlackFriday: { trial_inicio_em: null, trial_fim_em: null },
      }).duracaoDias,
    ).toBe(15);
  });
});
