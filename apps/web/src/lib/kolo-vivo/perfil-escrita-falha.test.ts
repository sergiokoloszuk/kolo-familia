import { describe, expect, it } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { aplicarItensNaFamilia, aplicarItensNoMembro } from "./incorporar";

describe("M02: leitura indisponível nunca vira Perfil vazio numa gravação", () => {
  it.each(["membro", "familia"] as const)("preserva o Perfil de %s e informa a falha", async tipo => {
    const db = new BancoMemoria();
    const tabela = tipo === "membro" ? "perfil_vivo_membro" : "perfil_vivo_familia";
    db.semear(tabela, [{ membro_atipico_id: "m", family_account_id: "f", como_e: { texto: "Adora trens" }, composicao: { texto: "Mora com a avó" } }]);
    const antes = structuredClone(db.linhas(tabela));
    const from = db.from.bind(db);
    db.from = t => {
      const q = from(t);
      if (t === tabela) q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "falha controlada" } })) as unknown as typeof q.maybeSingle;
      return q;
    };
    const escrita = tipo === "membro"
      ? aplicarItensNoMembro(db.cliente(), "f", "m", [{ camada: "camada1", campo: "como_e", texto: "Também gosta de animais", operacao: "adicionar" }])
      : aplicarItensNaFamilia(db.cliente(), "f", [{ camada: "camada2", campo: "rotina", texto: "Passeia de manhã", operacao: "adicionar" }]);
    await expect(escrita).rejects.toThrow(/consultar.*Perfil/);
    expect(db.linhas(tabela)).toEqual(antes);
    expect(db.escritas).toEqual([]);
  });
});
