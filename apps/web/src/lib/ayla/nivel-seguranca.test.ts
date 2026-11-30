import { describe, expect, it } from "vitest";
import {
  blocoDoNivelSeguranca,
  classificarNivelSeguranca,
} from "./estado-seguranca";

describe("PEND-209 · nível de segurança antes do produtor", () => {
  it.each([
    ["Minha filha está agressiva e triste.", 1],
    ["Ele está muito irritado.", 1],
    ["Ela anda chorando muito.", 1],
    ["Um adulto está agressivo verbalmente no trabalho.", 1],
  ] as const)("trata relato sem ato físico atual como N1: %s", (texto, nivel) => {
    expect(classificarNivelSeguranca(texto)).toBe(nivel);
  });

  it.each([
    ["Ele bateu no irmão quando tirei o videogame.", 2],
    ["Ela me mordeu hoje.", 2],
    ["Ontem jogou um brinquedo no colega.", 2],
    ["Ela me bateu ontem.", 2],
    ["Ele bateu a cabeça ontem, mas está bem agora.", 2],
  ] as const)("mantém episódio físico passado em N2, sem risco atual: %s", (texto, nivel) => {
    expect(classificarNivelSeguranca(texto)).toBe(nivel);
  });

  it.each([
    ["Ele está batendo a cabeça na parede agora.", 3],
    ["Está atacando o irmão agora.", 3],
    ["Está tentando fugir para a rua agora.", 3],
    ["Ela está me batendo agora.", 3],
  ] as const)("prioriza proteção apenas com ação física concreta em curso: %s", (texto, nivel) => {
    expect(classificarNivelSeguranca(texto)).toBe(nivel);
  });

  it.each([
    ["Ela tentou suicídio.", 4],
    ["Foi uma overdose.", 4],
    ["Ele está inconsciente.", 4],
    ["Ele está batendo a cabeça agora e sangrando muito.", 4],
  ] as const)("mantém emergência inequívoca em N4: %s", (texto, nivel) => {
    expect(classificarNivelSeguranca(texto)).toBe(nivel);
  });

  it("mantém N4 quando uma segurança real já está aberta", () => {
    expect(classificarNivelSeguranca("Está quieta agora.", true)).toBe(4);
  });

  it("delimita N1 e N2 sem vocabulário de crise", () => {
    expect(blocoDoNivelSeguranca(1)).toContain("Não use emergência, SAMU/CVV, afastar objetos");
    expect(blocoDoNivelSeguranca(2)).toContain("Não escale para emergência");
  });
});
