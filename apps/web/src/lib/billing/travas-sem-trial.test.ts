import { describe, expect, it } from "vitest";
import {
  blackFridayEncerrada,
  politicaTrialDefinitivaConfirmada,
  travasSemTrialConfirmadas,
} from "./travas-sem-trial";

describe("travas definitivas sem Trial", () => {
  it("só confirma a política com o valor gravado pela 0105", () => {
    expect(politicaTrialDefinitivaConfirmada("encerrado_definitivo_v1")).toBe(true);
    expect(politicaTrialDefinitivaConfirmada("")).toBe(false);
    expect(politicaTrialDefinitivaConfirmada(null)).toBe(false);
    expect(politicaTrialDefinitivaConfirmada("pausada")).toBe(false);
  });

  it("pausada não conta como Black Friday encerrada", () => {
    expect(blackFridayEncerrada("encerrada")).toBe(true);
    expect(blackFridayEncerrada("pausada")).toBe(false);
    expect(blackFridayEncerrada("ativa")).toBe(false);
    expect(blackFridayEncerrada(null)).toBe(false);
  });

  it("as duas chaves precisam estar fechadas ao mesmo tempo", () => {
    expect(travasSemTrialConfirmadas({
      politicaTrial: "encerrado_definitivo_v1",
      blackFridayEstado: "encerrada",
    })).toBe(true);
    expect(travasSemTrialConfirmadas({
      politicaTrial: "encerrado_definitivo_v1",
      blackFridayEstado: "pausada",
    })).toBe(false);
  });
});
