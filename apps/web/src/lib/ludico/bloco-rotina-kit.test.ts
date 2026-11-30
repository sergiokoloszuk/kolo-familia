import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conviteDeTempo } from "./espera";
import { hrefDoCronometroDoKit, CRONOMETRO_DO_KIT } from "./atividades-ludico";
import { lerPayloadPrimeiroDepois, lerPayloadKit } from "./apoio-dados";

describe("espera observada, sem declarar prontidão", () => {
  it("histórico vazio não sugere subir o tempo", () => {
    expect(conviteDeTempo(5, 0)).toBeNull();
    expect(conviteDeTempo(5, 2)).toBeNull();
  });

  it("três esperas bem no mesmo tempo convidam o próximo degrau", () => {
    const convite = conviteDeTempo(5, 3);
    expect(convite?.proximo).toBe(10);
    expect(convite?.titulo).not.toMatch(/pronta/i);
    expect(convite?.texto).not.toMatch(/pronta|já espera bem/i);
  });

  it("o último degrau não empurra um tempo que não existe", () => {
    expect(conviteDeTempo(15, 4)).toBeNull();
  });
});

describe("o kit abre o que anuncia", () => {
  it("o cronômetro do kit é a lagarta, em minutos reais", () => {
    expect(CRONOMETRO_DO_KIT).toEqual({ tema: "lagarta", minutos: 5 });
    expect(hrefDoCronometroDoKit()).toBe("/ludico/timer?tema=lagarta&minutos=5&origem=kit");
    expect(hrefDoCronometroDoKit()).not.toMatch(/frog|sapo|fast/i);
  });

  it("um tempo já escolhido continua sendo o tempo anunciado", () => {
    expect(hrefDoCronometroDoKit(10)).toContain("minutos=10");
    expect(hrefDoCronometroDoKit(10)).toContain("tema=lagarta");
  });
});

describe("o que se guarda não é perfil", () => {
  it("primeiro e depois e o kit leem só o próprio payload", () => {
    expect(lerPayloadPrimeiroDepois({ primeiro: "Banho", depois: "Dormir" })).toEqual({
      primeiro: "Banho",
      depois: "Dormir",
    });
    expect(lerPayloadPrimeiroDepois({ primeiro: "outra criança" })).toMatchObject({ primeiro: "Lição" });
    expect(lerPayloadKit({ lugar: "fila", minutos: 10 })).toEqual({ lugar: "fila", minutos: 10 });
  });

  it("as ações do bloco não escrevem perfil", () => {
    const fonte = readFileSync(new URL("../../app/(app)/ludico/apoio-actions.ts", import.meta.url), "utf8");
    expect(fonte).not.toMatch(/family_profiles|categorias_extras|mesclarPerfil/);
    expect(fonte).toMatch(/eq\("family_account_id", familyId\)/);
  });
});
