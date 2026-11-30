import { describe, expect, it } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { CHAVES_TEMA } from "@/lib/conducao/temas";
import { cpMembro } from "./salvar-conversacional";
import {
  gravarComposicaoOnboarding,
  gravarPerfilDoOnboarding,
  mesclarComposicaoFamiliar,
  mesclarPerfilDoOnboarding,
} from "./mesclar-perfil";

const AGORA = "2026-11-30T12:00:00.000Z";
const FAM = "11111111-1111-4111-8111-111111111111";
const MEMBRO = "22222222-2222-4222-8222-222222222222";

const EXTRAS_COM_MEMORIA = {
  transicoes: [{ momento: "banho", estrategia: "avisar antes" }],
  marcos: [{ dominio: "comunicacao", texto: "passou a apontar" }],
  conflitos: [{ texto: "QA-GROK-20261130 não chamar de teimosia" }],
  preferencias: {
    temas: ["tema antigo"],
    evitar: ["barulho seco"],
    experimentos: ["timer visual"],
    atualizado_em: "2026-08-01T00:00:00.000Z",
  },
  sono: { texto: "acorda duas vezes", atualizado_em: "2026-08-01T00:00:00.000Z", origem: "familia" },
};

function pedidoBase(extra: Partial<Parameters<typeof mesclarPerfilDoOnboarding>[0]> = {}) {
  return {
    existente: {
      como_e: { tom: "curto", interesses: ["tema antigo"] },
      essencial: { conquista_inicial: "QA-GROK-20261130 escovar os dentes" },
      categorias_extras: EXTRAS_COM_MEMORIA,
    },
    agora: AGORA,
    chavesDominio: CHAVES_TEMA,
    ...extra,
  };
}

describe("mesclar perfil do onboarding", () => {
  it("primeiro cadastro grava tema, interesse e data sem inventar memória", () => {
    const gravado = mesclarPerfilDoOnboarding({
      existente: null,
      agora: AGORA,
      chavesDominio: CHAVES_TEMA,
      desafiosChaves: ["foco"],
      interesses: ["QA-GROK-20261130 dinossauros"],
    });
    expect(gravado.categorias_extras.foco).toEqual({ texto: "", atualizado_em: AGORA });
    expect(gravado.categorias_extras.desafios_onboarding).toEqual(["foco"]);
    expect(gravado.categorias_extras.preferencias).toMatchObject({
      temas: ["QA-GROK-20261130 dinossauros"],
      atualizado_em: AGORA,
    });
    expect(gravado.categorias_extras.transicoes).toBeUndefined();
    expect(gravado.como_e).toEqual({ interesses: ["QA-GROK-20261130 dinossauros"] });
    expect(gravado.essencial).toEqual({});
    expect(gravado.completude_pct).toBe(Math.round((1 / CHAVES_TEMA.length) * 100));
  });

  it("reenvio conversacional preserva transição, marco, conflito, evitar e domínio preenchido", () => {
    const gravado = mesclarPerfilDoOnboarding(
      pedidoBase({ desafiosChaves: ["sono", "foco", "transicoes"], interesses: ["QA-GROK-20261130 mapas"] }),
    );
    const extras = gravado.categorias_extras;
    expect(extras.transicoes).toEqual(EXTRAS_COM_MEMORIA.transicoes);
    expect(extras.marcos).toEqual(EXTRAS_COM_MEMORIA.marcos);
    expect(extras.conflitos).toEqual(EXTRAS_COM_MEMORIA.conflitos);
    expect(extras.sono).toEqual(EXTRAS_COM_MEMORIA.sono);
    expect(extras.foco).toEqual({ texto: "", atualizado_em: AGORA });
    expect(extras.preferencias).toMatchObject({
      temas: ["QA-GROK-20261130 mapas"],
      evitar: ["barulho seco"],
      experimentos: ["timer visual"],
    });
    expect(gravado.essencial.conquista_inicial).toBe("QA-GROK-20261130 escovar os dentes");
    expect(gravado.como_e).toMatchObject({ tom: "curto", interesses: ["QA-GROK-20261130 mapas"] });
  });

  it("interesse vazio não apaga preferências nem como_e", () => {
    const gravado = mesclarPerfilDoOnboarding(pedidoBase({ desafiosChaves: ["sono"], interesses: [] }));
    expect(gravado.categorias_extras.preferencias).toEqual(EXTRAS_COM_MEMORIA.preferencias);
    expect(gravado.como_e).toEqual({ tom: "curto", interesses: ["tema antigo"] });
  });

  it("wizard clássico atualiza só o domínio pedido e a rotina nova", () => {
    const gravado = mesclarPerfilDoOnboarding(
      pedidoBase({
        dominiosTexto: { comunicacao: "QA-GROK-20261130 pede água apontando" },
        rotina: "escola de manhã",
        conquista: "esperou a vez uma vez",
        interesses: ["QA-GROK-20261130 água"],
      }),
    );
    expect(gravado.categorias_extras.comunicacao).toEqual({
      texto: "QA-GROK-20261130 pede água apontando",
      atualizado_em: AGORA,
    });
    expect(gravado.categorias_extras.sono).toEqual(EXTRAS_COM_MEMORIA.sono);
    expect(gravado.categorias_extras.transicoes).toEqual(EXTRAS_COM_MEMORIA.transicoes);
    expect(gravado.categorias_extras.rotina).toMatchObject({ texto: "escola de manhã", atualizado_em: AGORA });
    expect(gravado.essencial).toMatchObject({
      conquista_inicial: "esperou a vez uma vez",
    });
  });

  it("rotina em branco não apaga a rotina que já estava no perfil", () => {
    const existente = pedidoBase();
    existente.existente = {
      ...existente.existente,
      categorias_extras: { ...EXTRAS_COM_MEMORIA, rotina: { texto: "banho depois do jantar", atualizado_em: "2026-07-01" } },
    };
    const gravado = mesclarPerfilDoOnboarding({ ...existente, rotina: "   " });
    expect(gravado.categorias_extras.rotina).toEqual({ texto: "banho depois do jantar", atualizado_em: "2026-07-01" });
  });
});

describe("gravar perfil falha fechado", () => {
  it("falha de leitura não grava por cima", async () => {
    let gravou = false;
    const supabase = {
      from() {
        return {
          select() {
            return {
              eq() {
                return {
                  maybeSingle: async () => ({ data: null, error: { message: "leitura barrada" } }),
                };
              },
            };
          },
          upsert() {
            gravou = true;
            return Promise.resolve({ error: null });
          },
        };
      },
    };
    const resultado = await gravarPerfilDoOnboarding(supabase as never, {
      membroId: MEMBRO,
      familyId: FAM,
      chavesDominio: CHAVES_TEMA,
      desafiosChaves: ["foco"],
    });
    expect(resultado.error).toBe("leitura barrada");
    expect(gravou).toBe(false);
  });

  it("falha de escrita volta o erro do cliente", async () => {
    const db = new BancoMemoria();
    db.falhamAoEscrever.add("perfil_vivo_membro");
    const resultado = await gravarPerfilDoOnboarding(db.cliente(), {
      membroId: MEMBRO,
      familyId: FAM,
      agora: AGORA,
      chavesDominio: CHAVES_TEMA,
      desafiosChaves: ["foco"],
    });
    expect(resultado.error).toMatch(/escrita barrada/);
    expect(db.linhas("perfil_vivo_membro")).toHaveLength(0);
  });
});

describe("cpMembro sobre perfil existente", () => {
  function bancoComMemoria() {
    const db = new BancoMemoria();
    db.semear("family_accounts", [{ id: FAM, onboarding_step: 0 }]);
    db.semear("membros_atipicos", [{ id: MEMBRO, family_account_id: FAM, nome: "QA-GROK-20261130" }]);
    db.semear("perfil_vivo_membro", [
      {
        membro_atipico_id: MEMBRO,
        family_account_id: FAM,
        como_e: { tom: "curto" },
        essencial: { conquista_inicial: "QA-GROK-20261130 escovar os dentes" },
        categorias_extras: EXTRAS_COM_MEMORIA,
      },
    ]);
    return db;
  }

  const crianca = {
    nome: "QA-GROK-20261130",
    genero: "feminino" as const,
    nascimento: "01/02/2019",
    laudo: [] as string[],
    investigacao: [] as string[],
    interesses: ["QA-GROK-20261130 mapas"],
  };

  it("reenvio não apaga transição, marco, conflito nem o sono já escrito", async () => {
    const db = bancoComMemoria();
    const resultado = await cpMembro(db.cliente(), FAM, crianca, ["sono", "foco"]);
    expect(resultado).toEqual({ ok: true });
    const linha = db.linhas("perfil_vivo_membro").find((l) => l.membro_atipico_id === MEMBRO);
    const extras = linha?.categorias_extras as Record<string, unknown>;
    expect(extras.transicoes).toEqual(EXTRAS_COM_MEMORIA.transicoes);
    expect(extras.marcos).toEqual(EXTRAS_COM_MEMORIA.marcos);
    expect(extras.conflitos).toEqual(EXTRAS_COM_MEMORIA.conflitos);
    expect(extras.sono).toEqual(EXTRAS_COM_MEMORIA.sono);
    expect(extras.foco).toMatchObject({ texto: "" });
    expect((extras.preferencias as { evitar: string[] }).evitar).toEqual(["barulho seco"]);
    expect(linha?.essencial).toMatchObject({ conquista_inicial: "QA-GROK-20261130 escovar os dentes" });
    expect(linha?.como_e).toMatchObject({ tom: "curto", interesses: ["QA-GROK-20261130 mapas"] });
  });

  it("segunda execução seguida continua com a mesma memória", async () => {
    const db = bancoComMemoria();
    expect((await cpMembro(db.cliente(), FAM, crianca, ["sono"])).ok).toBe(true);
    expect((await cpMembro(db.cliente(), FAM, crianca, ["sono"])).ok).toBe(true);
    const extras = db.linhas("perfil_vivo_membro")[0].categorias_extras as Record<string, unknown>;
    expect(extras.transicoes).toEqual(EXTRAS_COM_MEMORIA.transicoes);
    expect(extras.sono).toEqual(EXTRAS_COM_MEMORIA.sono);
    expect(db.linhas("perfil_vivo_membro")).toHaveLength(1);
  });

  it("escrita barrada não troca o perfil que já existia", async () => {
    const db = bancoComMemoria();
    db.falhamAoEscrever.add("perfil_vivo_membro");
    const resultado = await cpMembro(db.cliente(), FAM, crianca, ["foco"]);
    expect(resultado.ok).toBe(false);
    const extras = db.linhas("perfil_vivo_membro")[0].categorias_extras as Record<string, unknown>;
    expect(extras).toEqual(EXTRAS_COM_MEMORIA);
    expect(extras.foco).toBeUndefined();
  });
});

describe("contexto da família no onboarding", () => {
  it("observação vazia não apaga o texto nem as outras colunas", async () => {
    const db = new BancoMemoria();
    db.semear("perfil_vivo_familia", [
      {
        family_account_id: FAM,
        composicao: {
          texto: "QA-GROK-20261130 casa com a avó de tarde",
          atualizado_em: "2026-08-02T00:00:00.000Z",
          irmaos: [{ nome: "pessoa antiga" }],
        },
        rotina: { texto: "escola de manhã" },
        recursos: { texto: "fono" },
        dinamica: { texto: "transição difícil" },
      },
    ]);
    const resultado = await gravarComposicaoOnboarding(db.cliente(), FAM, {
      irmaos: [],
      quem_mora: [],
      completude_pct: 0,
    });
    expect(resultado).toEqual({ error: null });
    const linha = db.linhas("perfil_vivo_familia")[0];
    expect(linha.composicao).toMatchObject({
      texto: "QA-GROK-20261130 casa com a avó de tarde",
      atualizado_em: "2026-08-02T00:00:00.000Z",
      irmaos: [],
    });
    expect(linha.rotina).toEqual({ texto: "escola de manhã" });
    expect(linha.recursos).toEqual({ texto: "fono" });
    expect(linha.dinamica).toEqual({ texto: "transição difícil" });
    expect(db.linhas("perfil_vivo_familia")).toHaveLength(1);
  });

  it("a observação nova entra no texto e preserva a data anterior quando ela existe", () => {
    const composicao = mesclarComposicaoFamiliar(
      { texto: "antigo", atualizado_em: "2026-08-02T00:00:00.000Z", nota_interna: "ficar" },
      { irmaos: [{ nome: "QA-GROK-20261130" }], observacao: "mora com a avó" },
    );
    expect(composicao).toMatchObject({
      texto: "mora com a avó",
      atualizado_em: "2026-08-02T00:00:00.000Z",
      nota_interna: "ficar",
      irmaos: [{ nome: "QA-GROK-20261130" }],
    });
  });

  it("falha ao ler o contexto não grava composição vazia", async () => {
    let gravou = false;
    const supabase = {
      from() {
        return {
          select() {
            return { eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: "leitura barrada" } }) }) };
          },
          upsert() {
            gravou = true;
            return Promise.resolve({ error: null });
          },
        };
      },
    };
    const resultado = await gravarComposicaoOnboarding(supabase as never, FAM, { irmaos: [], completude_pct: 0 });
    expect(resultado.error).toBe("leitura barrada");
    expect(gravou).toBe(false);
  });
});
