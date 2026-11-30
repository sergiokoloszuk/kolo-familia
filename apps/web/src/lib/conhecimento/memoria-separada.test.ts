import { describe, expect, it } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { mesclarPerfilDoOnboarding } from "@/lib/onboarding/mesclar-perfil";
import { anexarMemoriaSeparada, interpretarUtilidade, itemDeUtilidade } from "./memoria-separada";
import { resolverIdade } from "@/lib/ayla/idade-fonte";
import { encaminhamentoRiscoAtual } from "@/lib/conducao/risco-atual";
import { notaDeRitmo, CONTRATO_RELACAO_KARINA } from "@/lib/conducao/contrato-karina";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
import { buildSystemTextConversa } from "@/lib/ia/prompt";

const MEMBRO = "22222222-2222-4222-8222-222222222222";
const FAM = "11111111-1111-4111-8111-111111111111";

describe("memória, idade e ritmo", () => {
  it("separa a resposta de utilidade e não apaga o que a família já tinha", async () => {
    const db = new BancoMemoria();
    db.semear("perfil_vivo_membro", [{
      membro_atipico_id: MEMBRO,
      family_account_id: FAM,
      como_e: { interesses: ["QA-GROK-20261130 dinossauros"] },
      essencial: { texto: "não apagar" },
      categorias_extras: { sono: { texto: "acorda cedo" } },
    }]);
    const lido = interpretarUtilidade("Foi útil, mas não cabe na rotina.");
    expect(lido).toMatchObject({ util: "alta", cabeNaRotina: "nao" });
    expect(interpretarUtilidade("meu filho não dorme")).toBeNull();
    const r = await anexarMemoriaSeparada(db.cliente(), {
      familyId: FAM,
      membroId: MEMBRO,
      item: itemDeUtilidade(lido!, "2026-11-30T12:00:00Z"),
    });
    expect(r.error).toBeNull();
    const linha = db.linhas("perfil_vivo_membro")[0];
    expect(linha.como_e).toEqual({ interesses: ["QA-GROK-20261130 dinossauros"] });
    expect(linha.essencial).toEqual({ texto: "não apagar" });
    const extras = linha.categorias_extras as { sono: { texto: string }; memoria_separada: { natureza: string }[] };
    expect(extras.sono.texto).toBe("acorda cedo");
    expect(extras.memoria_separada[0].natureza).toBe("mae_sobre_si");
  });

  it("o onboarding não substitui a gaveta de memória", () => {
    const gravado = mesclarPerfilDoOnboarding({
      existente: { categorias_extras: { memoria_separada: [{ natureza: "observacao_crianca", texto: "QA-GROK-20261130" }] } },
      agora: "2026-11-30T12:00:00Z",
      chavesDominio: ["sono"],
      dominiosTexto: { memoria_separada: "isso não pode entrar", sono: "novo" },
    });
    expect(gravado.categorias_extras.memoria_separada).toEqual([{ natureza: "observacao_crianca", texto: "QA-GROK-20261130" }]);
    expect((gravado.categorias_extras.sono as { texto: string }).texto).toBe("novo");
  });

  it("nascimento confirmado recalcula e vence a idade aproximada", () => {
    const hoje = new Date("2026-11-30T12:00:00Z");
    const r = resolverIdade([
      { tipo: "aproximada", anos: 3, origem: "fala" },
      { tipo: "nascimento_confirmado", data: "2021-11-01", origem: "cadastro" },
    ], hoje);
    expect(r.precisa).toBe("exata");
    expect(r.anos).toBe(5);
    expect(r.data).toBe("2021-11-01");
    const soAproximada = resolverIdade([{ tipo: "aproximada", anos: 3, origem: "fala" }], hoje);
    expect(soAproximada).toMatchObject({ precisa: "aproximada", anos: 3, data: null });
  });

  it("não aguento mais não vira só 188, e o contrato está no núcleo", () => {
    expect(encaminhamentoRiscoAtual("Não aguento mais, estou cansada.")).toBeNull();
    expect(notaDeRitmo("Não aguento mais.")).toMatch(/Não responda só com 188/);
    expect(nucleoConducao().length).toBeLessThan(57_000);
    expect(buildSystemTextConversa([])).toContain(CONTRATO_RELACAO_KARINA);
    expect(CONTRATO_RELACAO_KARINA).toMatch(/2 ou 3 sugestões/);
    expect(CONTRATO_RELACAO_KARINA).toMatch(/quanto aquilo foi útil/);
  });
});
