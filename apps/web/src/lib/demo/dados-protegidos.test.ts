import { describe, expect, it } from "vitest";
import {
  assinarResumoDemo,
  pareceTelefoneCifrado,
  protegerTelefone,
  revelarTelefone,
  validarResumoDemo,
} from "./dados-protegidos";

const SEGREDO = Buffer.alloc(32, 7).toString("base64url");
const OUTRO_SEGREDO = Buffer.alloc(32, 8).toString("base64url");
const TELEFONE = "+5511988887777";

describe("dados protegidos da Demo", () => {
  it("usa hash estável e cifra aleatória sem guardar o celular", () => {
    const a = protegerTelefone(TELEFONE, SEGREDO);
    const b = protegerTelefone(TELEFONE, SEGREDO);
    expect(a.hash).toBe(b.hash);
    expect(a.cifrado).not.toBe(b.cifrado);
    expect(a.hash).not.toContain("988887777");
    expect(a.cifrado).not.toContain("988887777");
    expect(pareceTelefoneCifrado(a.cifrado)).toBe(true);
    expect(revelarTelefone(a.cifrado, SEGREDO)).toBe(TELEFONE);
  });

  it("falha fechada sem chave, com chave errada ou conteúdo adulterado", () => {
    const protegido = protegerTelefone(TELEFONE, SEGREDO);
    expect(() => protegerTelefone(TELEFONE, "curta")).toThrow(/ao menos 32 bytes/);
    expect(() => revelarTelefone(protegido.cifrado, OUTRO_SEGREDO)).toThrow(/revelar/);
    expect(() => revelarTelefone(`${protegido.cifrado}x`, SEGREDO)).toThrow(/revelar/);
  });

  it("deriva com segurança uma chave fixa de segredos opacos longos", () => {
    const segredoOpaco = "segredo-opaco-da-vercel-com-mais-de-trinta-e-dois-bytes";
    const protegido = protegerTelefone(TELEFONE, `  ${segredoOpaco}\n`);

    expect(revelarTelefone(protegido.cifrado, segredoOpaco)).toBe(TELEFONE);
    expect(() => revelarTelefone(protegido.cifrado, `${segredoOpaco}-outro`)).toThrow(/revelar/);
  });

  it("vincula o resumo exato à sessão sem expor a chave", () => {
    const assinatura = assinarResumoDemo("demo-1", "**O que ficou**\n\nUm passo.", SEGREDO);
    expect(validarResumoDemo("demo-1", "**O que ficou**\n\nUm passo.", assinatura, SEGREDO)).toBe(true);
    expect(validarResumoDemo("demo-1", "**O que ficou**\n\nOutro passo.", assinatura, SEGREDO)).toBe(false);
    expect(validarResumoDemo("demo-2", "**O que ficou**\n\nUm passo.", assinatura, SEGREDO)).toBe(false);
    expect(validarResumoDemo("demo-1", "**O que ficou**\n\nUm passo.", `${assinatura}x`, SEGREDO)).toBe(false);
  });
});
