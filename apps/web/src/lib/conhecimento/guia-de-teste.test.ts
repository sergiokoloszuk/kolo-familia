import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AMOSTRA_PEND209_LOCAL } from "./guia-de-teste.fixture";
import { blocoBoasPraticas, guiaDeTesteValido, type BoaPraticaRecuperada } from "./recuperar";

const RAIZ = join(process.cwd(), "src/lib/conhecimento");
const RECUPERAR = readFileSync(join(RAIZ, "recuperar.ts"), "utf8");
const ESCOLA = readFileSync(join(RAIZ, "escola.ts"), "utf8");

const bp = (over: Partial<BoaPraticaRecuperada> = {}): BoaPraticaRecuperada => ({
  id: "bp-controlada",
  titulo: "Transição controlada",
  versao_conversa: "Avise antes e deixe a próxima atividade pronta.",
  quando_usar: "Quando uma mudança de atividade fica difícil.",
  erros_comuns: [],
  passos_praticos: ["Avise antes."],
  atividades_praticas: [],
  crenca_adulto: null,
  ...over,
});

describe("PEND-209 · guia_de_teste opcional", () => {
  it("BP sem guia preserva exatamente o bloco anterior", () => {
    const semCampo = blocoBoasPraticas([bp()]);
    const comNulo = blocoBoasPraticas([bp({ guia_de_teste: null })]);
    expect(comNulo).toBe(semCampo);
    expect(semCampo).not.toContain("MECANISMO:");
    expect(semCampo).not.toContain("OBSERVE DEPOIS:");
    expect(semCampo).not.toContain("PRECEDÊNCIA NESTE CASO:");
  });

  it("injeta só o guia completo e nunca a proveniência", () => {
    const bloco = blocoBoasPraticas([
      bp({ guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia }),
    ]);
    expect(bloco).toContain("MECANISMO:");
    expect(bloco).toContain("OBSERVE DEPOIS:");
    expect(bloco).toContain("SE MELHORAR:");
    expect(bloco).toContain("LIMITE NESTE CASO:");
    expect(bloco).toContain("PRECEDÊNCIA NESTE CASO:");
    expect(bloco).toContain("USE NA RESPOSTA:");
    expect(bloco).not.toContain("material-pos-v1-ORIGINAL.md");
    expect(bloco).not.toContain("§7 — transições");
  });

  it("rejeita guia parcial ou sem proveniência", () => {
    expect(guiaDeTesteValido({ mecanismo: "x", observar: "y", interpretar: { se_melhorar: "z" } })).toBeNull();
    expect(guiaDeTesteValido({ ...AMOSTRA_PEND209_LOCAL.tablet_transicao.guia, proveniencia: [] })).toBeNull();
  });

  it("não injeta guia se a BP não oferece ação nem conversa base", () => {
    const bloco = blocoBoasPraticas([
      bp({
        versao_conversa: null,
        passos_praticos: [],
        atividades_praticas: [],
        guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia,
      }),
    ]);
    expect(bloco).not.toContain("MECANISMO:");
  });

  it("a consulta de ranking não lê guia e a detalhada lê só as escolhidas", () => {
    const ranking = RECUPERAR.match(/const COLUNAS_RANKING\s*=\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
    expect(ranking).not.toContain("guia_de_teste");
    expect(RECUPERAR).toContain('select("id, erros_comuns, atividades_praticas, crencas_adulto, guia_de_teste")');
    const fase2 = RECUPERAR.slice(RECUPERAR.indexOf("const detalhePorId"), RECUPERAR.indexOf("return escolhidas.map("));
    expect(fase2).toContain("escolhidas.map((bp) => String(bp.id))");
  });

  it("a amostra controlada representa seis itens e a lacuna não ganha guia", () => {
    expect(Object.keys(AMOSTRA_PEND209_LOCAL)).toHaveLength(6);
    expect(AMOSTRA_PEND209_LOCAL.inicio_de_tarefa.tipo).toBe("lacuna");
    expect("guia" in AMOSTRA_PEND209_LOCAL.inicio_de_tarefa).toBe(false);
  });

  it("só o tablet tem guia; comportamento físico e sono ficam como lacunas reais", () => {
    expect(blocoBoasPraticas([bp({ guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia })])).toContain("OBSERVE DEPOIS:");
    expect(AMOSTRA_PEND209_LOCAL.comportamento_fisico.tipo).toBe("lacuna");
    expect(AMOSTRA_PEND209_LOCAL.sono.tipo).toBe("lacuna");
    expect(blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.casa_escola_generalizacao])).toContain("A habilidade muda de contexto");
    expect(blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.grau_de_mediacao])).toContain("O resultado inclui o apoio recebido");
  });

  it("a amostra de tablet substitui só a explicação causal excessiva", () => {
    const proposta = AMOSTRA_PEND209_LOCAL.tablet_transicao.versao_conversa_local;
    expect(proposta).toContain("aviso faseado");
    expect(proposta).toContain("atividade-ponte");
    expect(proposta).not.toMatch(/ameaça|neurobiol|ansiedade/i);
  });

  it("o acréscimo de contexto da amostra fica compacto", () => {
    const semGuia = blocoBoasPraticas([bp()]);
    const guia = blocoBoasPraticas([bp({ guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia })]);
    const generalizacao = blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.casa_escola_generalizacao]);
    const mediacao = blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.grau_de_mediacao]);
    const guiaGeneralizacao = blocoBoasPraticas(
      [bp({ guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia })],
      [AMOSTRA_PEND209_LOCAL.casa_escola_generalizacao],
    );
    const guiaMediacao = blocoBoasPraticas(
      [bp({ guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia })],
      [AMOSTRA_PEND209_LOCAL.grau_de_mediacao],
    );
    const piorCaso = Math.max(guiaGeneralizacao.length, guiaMediacao.length) - semGuia.length;
    expect(guia.length - semGuia.length).not.toBe(0);
    expect(generalizacao.length).toBeLessThan(1_100);
    expect(mediacao.length).toBeLessThan(1_100);
    expect(piorCaso).toBeLessThan(1_100);
  });

  it("camada Escola não seleciona sozinha, não envia origem e não chama modelo", () => {
    expect(ESCOLA).toContain("AMOSTRA_ESCOLA_CONTROLADA");
    expect(ESCOLA).not.toMatch(/fetch\(|openai|anthropic|provider/i);
    const bloco = blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.grau_de_mediacao]);
    expect(bloco).toContain("<camada_escola>");
    expect(bloco).toContain("PRECEDÊNCIA NESTE CASO:");
    expect(bloco).toContain("LIMITE NESTE CASO:");
    expect(bloco).not.toContain("Cadernos Pedagógicos");
    const generalizacao = blocoBoasPraticas([], [AMOSTRA_PEND209_LOCAL.casa_escola_generalizacao]);
    expect(generalizacao).toContain("USE NA RESPOSTA:");
    expect(generalizacao).toContain("SE MELHORAR:");
    expect(generalizacao).toContain("SE NÃO MUDAR:");
    expect(bloco).toContain("Se precisar da mesma ajuda, isso não prova ausência de aprendizagem");
  });
});
