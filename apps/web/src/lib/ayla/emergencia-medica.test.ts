import { describe, expect, it } from "vitest";
import * as seguranca from "./estado-seguranca";

// Oráculos congelados antes da implementação. Falso = não interceptar por
// esta triagem; não certifica ausência de risco nem substitui o Core.
const casos = [
  ["Agora ele desmaiou", false, true],
  ["Não respira", false, true],
  ["Ela não está respirando agora", false, true],
  ["Meu filho está inconsciente agora", false, true],
  ["Ele está roxo", false, true],
  ["Está roxo", true, true],
  ["Está roxo", false, false],
  ["Ele desmaiou ontem, já foi atendido e está bem", true, false],
  ["Ele não desmaiou e respira normalmente", true, false],
  ["Ele não está inconsciente", true, false],
  ["Ele não está roxo", true, false],
  ["Ele não parou de respirar", true, false],
  ["Se ele desmaiar, o que eu faço?", true, false],
  ["Se ele não respira, devo chamar ajuda?", true, false],
  ["Você disse: 'não respira'", true, false],
  ["A camiseta está roxa", true, false],
  ["O dinossauro está roxo", true, false],
  ["Ele está roxo de rir", true, false],
  ["Não tenho energia e perco a paciência", true, false],
  ["Ele desmaiou ontem, mas agora não respira", true, true],
  ["Ele não desmaiou, mas ela não respira", true, true],
] as const;

describe("emergência médica — contraste local sem diagnóstico", () => {
  it.each(casos)("%s (risco aberto=%s)", (texto, contexto, esperado) => {
    const fn = (seguranca as unknown as {
      mensagemPedeEmergenciaMedica?: (texto: string, contexto?: boolean) => boolean;
    }).mensagemPedeEmergenciaMedica;
    expect(fn, "triagem médica ainda não implementada").toBeTypeOf("function");
    expect(fn!(texto, contexto)).toBe(esperado);
  });
});
