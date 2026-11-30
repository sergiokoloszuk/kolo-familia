import { afterEach, describe, expect, it } from "vitest";
import type { BoaPraticaRecuperada } from "@/lib/conhecimento/recuperar";
import {
  blocoTentativaAcompanhada,
  classificarRetornoTentativa,
  contextoDaTentativaAcompanhada,
  FORMATO_TENTATIVAS_ACOMPANHADAS,
  FORMATO_TENTATIVAS_ACOMPANHADAS_WEB,
  FLAG_TENTATIVAS_ACOMPANHADAS,
  FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS,
  estadoTentativasAcompanhadas,
  tentativaDaBoaPratica,
  tentativasAcompanhadasAtivas,
  ultimaTentativaAcompanhada,
} from "./tentativas-acompanhadas";
import { DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE } from "@/lib/conducao/formas";
import { dividirEmBolhas } from "./bolhas";

const bp: BoaPraticaRecuperada = {
  id: "bp-tablet", titulo: "Transição", versao_conversa: null, quando_usar: null,
  erros_comuns: [], passos_praticos: [], atividades_praticas: [], crenca_adulto: null,
  guia_de_teste: { mecanismo: "A ponte deixa a troca mais clara.", observar: "Observe a saída.", interpretar: { se_melhorar: "Pista útil." }, proveniencia: [{ documento: "Pós", secao: "x", origem: "pos" }] },
};

describe("tentativas acompanhadas", () => {
  const envAntes = {
    estado: process.env[FLAG_TENTATIVAS_ACOMPANHADAS],
    familias: process.env[FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS],
  };

  afterEach(() => {
    if (envAntes.estado === undefined) delete process.env[FLAG_TENTATIVAS_ACOMPANHADAS];
    else process.env[FLAG_TENTATIVAS_ACOMPANHADAS] = envAntes.estado;
    if (envAntes.familias === undefined) delete process.env[FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS];
    else process.env[FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS] = envAntes.familias;
  });

  it("fecha o rollout por família até a ativação explícita", () => {
    delete process.env[FLAG_TENTATIVAS_ACOMPANHADAS];
    expect(estadoTentativasAcompanhadas()).toBe("off");
    expect(tentativasAcompanhadasAtivas("qa")).toBe(false);
    process.env[FLAG_TENTATIVAS_ACOMPANHADAS] = "teste";
    process.env[FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS] = "qa";
    expect(tentativasAcompanhadasAtivas("qa")).toBe(true);
    expect(tentativasAcompanhadasAtivas("outra")).toBe(false);
    process.env[FLAG_TENTATIVAS_ACOMPANHADAS] = "on";
    expect(tentativasAcompanhadasAtivas("outra")).toBe(true);
  });

  it("explicita resposta objetiva, acolhimento proporcional e retorno alternativo", () => {
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/Pedido objetivo recebe resposta objetiva/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/Acolha somente o que a pessoa DISSE sentir/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toContain("Quero outra sugestão");
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/material que uma foto esclarece/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/inclusive na PRIMEIRA orientação prática/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/não prometa foto no Web/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS_WEB).toMatch(/tela já oferece os cinco retornos/i);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS_WEB).not.toMatch(/foto esclarece/);
  });

  it("prescreve duas bolhas já na primeira tentativa", () => {
    const texto = "🧩 **Missão de passagem**\nAntes do tablet, deixe o dinossauro na mesa. Quando terminar, fique com a Manu no primeiro minuto.\n\nDepois me diz:\n1. Foi mais fácil\n2. Ficou igual\n3. Ficou mais difícil\n4. Não deu para testar\n5. Quero outra sugestão";
    expect(dividirEmBolhas(texto)).toHaveLength(2);
  });

  it("não confunde hipótese com fato nem transforma apoio em retirada automática", () => {
    expect(DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE).toMatch(/Só afirme emoção, intenção, sensibilidade, causa ou habilidade/);
    expect(DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE).toMatch(/Não presuma que a ajuda deve ser retirada/);
    expect(DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE).toMatch(/nunca transporte interesse, aversão, apoio, professora, escola ou resultado de outro membro/);
    expect(DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE).toMatch(/Mude o MECANISMO/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/Não atribua emoção, causa ou sensibilidade sem dado/);
    expect(FORMATO_TENTATIVAS_ACOMPANHADAS).toMatch(/não apenas a frase, a atividade ou o nome/);
  });

  it("só cria estado quando a BP traz guia completo", () => {
    expect(tentativaDaBoaPratica(bp, "rotina")).toMatchObject({
      bp_id: "bp-tablet", tema: "rotina", base_usada: ["Pós — x"],
    });
    expect(tentativaDaBoaPratica({ ...bp, guia_de_teste: null }, "rotina")).toBeNull();
    expect(tentativaDaBoaPratica({ ...bp, guia_de_teste: { ...bp.guia_de_teste!, proveniencia: [] } }, "rotina")).toBeNull();
  });

  it.each([
    ["1", "melhorou"], ["Ficou igual", "igual"], ["ficou mais difícil", "piorou"],
    ["não deu para testar", "nao_testou"], ["Quero outra sugestão", "outra_sugestao"],
  ] as const)("classifica %s", (entrada, esperado) => {
    expect(classificarRetornoTentativa(entrada)).toBe(esperado);
  });

  it("não mistura tentativa entre irmãos", () => {
    const tentativa = tentativaDaBoaPratica(bp, "rotina")!;
    expect(ultimaTentativaAcompanhada([{ direcao: "outbound", membro_atipico_id: "manu", metadata: { tentativa_acompanhada: tentativa } }], "mario")).toBeNull();
  });

  it("expõe retorno igual como ajuste, não como sucesso", () => {
    const texto = blocoTentativaAcompanhada({ tentativa: tentativaDaBoaPratica(bp, "rotina"), retorno: "igual" });
    expect(texto).toContain("retorno atual: igual");
    expect(texto).toContain("base usada: Pós — x");
    expect(texto).toContain("não repita a mesma lógica");
  });

  it("retoma a tentativa do mesmo membro com o retorno livre", () => {
    const tentativa = tentativaDaBoaPratica(bp, "rotina")!;
    const texto = contextoDaTentativaAcompanhada({
      falas: [
        { direcao: "outbound", membro_atipico_id: "manu", metadata: { tentativa_acompanhada: tentativa } },
        { direcao: "outbound", membro_atipico_id: "mario", metadata: { tentativa_acompanhada: { ...tentativa, bp_id: "bp-mario" } } },
      ],
      membroId: "mario",
      mensagem: "Fiz isso e não mudou nada.",
    });
    expect(texto).toContain("BP: bp-mario");
    expect(texto).toContain("retorno atual: igual");
    expect(texto).not.toContain("BP: bp-tablet");
  });
});
