import { describe, expect, it } from "vitest";
import {
  BIBLIOTECA_SCHEMA,
  BIBLIOTECA_SCHEMA_VERSION,
  avaliarIndicadorUso,
  avaliarPublicacao,
  criarErroBiblioteca,
  validarPacoteBiblioteca,
  type PacoteBiblioteca,
  type UnidadePortatil,
} from "./contratos";

const unidade = (over: Partial<UnidadePortatil> = {}): UnidadePortatil => ({
  id: "unidade:escola:001",
  fonteId: "fonte:inclusao:001",
  fonteVersao: "1",
  paginasPdf: [12, 13],
  tema: "mediação escolar",
  finalidade: "ajudar a planejar participação em sala",
  destinoEditorial: "propor_nova_skill",
  plataformasAlvo: [{ tipo: "kolo", id: "escola" }],
  publicacoes: [],
  aplicabilidadeEtaria: { tipo: "adolescente", minMeses: 144, maxMeses: 216 },
  skillsExistentes: [],
  skillCandidataIds: ["skill:mediacao_escolar"],
  publico: ["escola"],
  quandoConsultar: "quando a escola relata barreira concreta de participação",
  quandoNaoAplicar: "quando falta autorização ou a situação exige avaliação profissional",
  conteudoParafraseado: "Investigar a barreira antes de escolher a adaptação.",
  oQueEvitar: ["atribuir intenção à criança"],
  limitesProfissionais: ["não diagnostica"],
  estadoEditorial: "testado",
  ...over,
});

const pacote = (): PacoteBiblioteca => ({
  schema: BIBLIOTECA_SCHEMA,
  schemaVersion: BIBLIOTECA_SCHEMA_VERSION,
  pacoteId: "pacote:escola:2026-11",
  exportadoEm: "2026-11-23T15:00:00-03:00",
  fontes: [
    {
      id: "fonte:inclusao:001",
      versao: "1",
      titulo: "Inclusão em contexto escolar",
      autoria: ["Autoria confirmada"],
      idioma: "pt-BR",
      sha256: "a".repeat(64),
      paginasPdf: 100,
      licenca: {
        nome: "uso interno e unidades curadas",
        permiteExportarUnidades: true,
        permiteExportarOriginal: false,
      },
    },
  ],
  unidades: [unidade()],
  skillsCandidatas: [
    {
      id: "skill:mediacao_escolar",
      slug: "mediacao_escolar",
      nome: "Mediação escolar",
      objetivo: "investigar barreiras e propor apoios proporcionais",
      plataformasAlvo: [{ tipo: "kolo", id: "escola" }],
      aplicabilidadesEtarias: [
        { tipo: "crianca", minMeses: 36, maxMeses: 143 },
        { tipo: "adolescente", minMeses: 144, maxMeses: 216 },
      ],
      gatilhos: ["participação em sala"],
      quandoNaoUsar: ["emergência"],
      contextoNecessario: ["situação concreta"],
      limites: ["não substitui avaliação profissional"],
      fonteIds: ["fonte:inclusao:001"],
      corpusTesteIds: ["caso:escola:001"],
      estado: "aprovada_para_teste",
      ativacao: "nao_autorizada",
    },
  ],
});

describe("pacote portátil", () => {
  it("aceita conhecimento e skill candidata para o Kolo Escola", () => {
    expect(validarPacoteBiblioteca(pacote())).toEqual({ ok: true, erros: [] });
  });

  it("rejeita unidade sem fonte/página e skill cuja exportação tente ativar", () => {
    const p = pacote() as PacoteBiblioteca & Record<string, unknown>;
    p.unidades[0] = unidade({ fonteVersao: "inexistente", paginasPdf: [] });
    (p.skillsCandidatas[0] as { ativacao: string }).ativacao = "ativa";
    const r = validarPacoteBiblioteca(p as PacoteBiblioteca);
    expect(r.ok).toBe(false);
    expect(r.erros).toEqual(
      expect.arrayContaining([
        expect.stringContaining("fonte/versão não existe"),
        expect.stringContaining("sem página rastreável"),
        expect.stringContaining("não pode autorizar ativação"),
      ]),
    );
  });

  it("não permite transportar PDF original, credenciais ou dados de família", () => {
    const p = pacote() as PacoteBiblioteca & Record<string, unknown>;
    p.pdfBase64 = "conteúdo";
    p.dadosFamilia = { telefone: "000" };
    p.credenciais = { token: "segredo" };
    const r = validarPacoteBiblioteca(p as PacoteBiblioteca);
    expect(r.ok).toBe(false);
    expect(r.erros.join(" | ")).toMatch(/pdfBase64|dadosFamilia|telefone|credenciais/);
  });

  it("respeita licença e mantém aprovação separada por produto", () => {
    const p = pacote();
    p.fontes[0].licenca.permiteExportarUnidades = false;
    p.unidades[0].plataformasAlvo.push({ tipo: "kolo", id: "familia" });
    p.unidades[0].publicacoes.push({
      plataforma: { tipo: "kolo", id: "familia" },
      estado: "publicado",
      versao: "1",
      aprovadoPor: "admin:karina",
      aprovadoEm: "2026-11-23T15:00:00-03:00",
    });
    const r = validarPacoteBiblioteca(p);
    expect(r.ok).toBe(false);
    expect(r.erros).toContain(
      "unidade unidade:escola:001: licença não permite exportar unidades",
    );
    expect(p.unidades[0].publicacoes).not.toContainEqual(
      expect.objectContaining({ plataforma: { tipo: "kolo", id: "escola" } }),
    );
  });

  it("exige criança, adolescente, transversal ou adulto cuidador com condição explícita", () => {
    const p = pacote();
    p.unidades[0] = unidade({
      aplicabilidadeEtaria: { tipo: "transversal", condicoes: [] },
    });
    const r = validarPacoteBiblioteca(p);
    expect(r.ok).toBe(false);
    expect(r.erros).toContain("unidade unidade:escola:001: aplicabilidade etária inconclusiva");
  });
});

describe("publicação fail-closed", () => {
  it("bloqueia sem revisão da skill candidata, mesmo com unidade testada", () => {
    const r = avaliarPublicacao({
      unidade: unidade(),
      plataforma: { tipo: "kolo", id: "escola" },
      processamento: "extraido",
      aprovacaoHumana: true,
      testeDeConteudoAprovado: true,
      estadosSkillsCandidatas: { "skill:mediacao_escolar": "rascunho" },
    });
    expect(r.podePublicar).toBe(false);
    expect(r.bloqueios).toContain("skill_candidata_nao_revisada");
  });

  it("libera a unidade testada sem ativar a skill candidata", () => {
    const r = avaliarPublicacao({
      unidade: unidade(),
      plataforma: { tipo: "kolo", id: "escola" },
      processamento: "extraido",
      aprovacaoHumana: true,
      testeDeConteudoAprovado: true,
      estadosSkillsCandidatas: { "skill:mediacao_escolar": "aprovada_para_teste" },
    });
    expect(r).toEqual({ podePublicar: true, bloqueios: [] });
  });

  it("enumera todas as pré-condições ausentes", () => {
    const r = avaliarPublicacao({
      unidade: unidade({
        paginasPdf: [],
        plataformasAlvo: [],
        aplicabilidadeEtaria: { tipo: "transversal", condicoes: [] },
        estadoEditorial: "em_revisao",
      }),
      plataforma: { tipo: "kolo", id: "familia" },
      processamento: "falhou",
      aprovacaoHumana: false,
      testeDeConteudoAprovado: false,
    });
    expect(r.podePublicar).toBe(false);
    expect(r.bloqueios).toEqual(
      expect.arrayContaining([
        "fonte_nao_extraida",
        "paginas_nao_rastreaveis",
        "aplicabilidade_etaria_inconclusiva",
        "curadoria_incompleta",
        "aprovacao_humana_ausente",
        "teste_de_conteudo_ausente",
        "plataforma_alvo_ausente",
      ]),
    );
  });
});

describe("fonte encontrada não significa fonte usada", () => {
  it("só fica verde quando a aplicação foi validada", () => {
    expect(
      avaliarIndicadorUso({
        fontePublicada: true,
        consulta: "executada",
        recuperados: ["u1"],
        enviadosAoModelo: ["u1"],
        aplicacao: "validada",
      }),
    ).toEqual({ cor: "verde", motivo: "aplicacao_validada" });
  });

  it("fica amarelo quando chegou ao modelo mas a aplicação é inconclusiva", () => {
    expect(
      avaliarIndicadorUso({
        fontePublicada: true,
        consulta: "executada",
        recuperados: ["u1"],
        enviadosAoModelo: ["u1"],
        aplicacao: "inconclusiva",
      }).cor,
    ).toBe("amarelo");
  });

  it("separa ausência pertinente de falha e de quebra entre recuperação e prompt", () => {
    expect(
      avaliarIndicadorUso({
        fontePublicada: true,
        consulta: "executada",
        recuperados: [],
        enviadosAoModelo: [],
        aplicacao: "nao_avaliada",
      }),
    ).toEqual({ cor: "neutro", motivo: "sem_conteudo_pertinente" });
    expect(
      avaliarIndicadorUso({
        fontePublicada: true,
        consulta: "falhou",
        recuperados: [],
        enviadosAoModelo: [],
        aplicacao: "nao_avaliada",
      }).cor,
    ).toBe("vermelho");
    expect(
      avaliarIndicadorUso({
        fontePublicada: true,
        consulta: "executada",
        recuperados: ["u1"],
        enviadosAoModelo: [],
        aplicacao: "nao_avaliada",
      }).motivo,
    ).toBe("recuperado_nao_enviado");
    expect(
      avaliarIndicadorUso({
        fontePublicada: false,
        consulta: "executada",
        recuperados: ["u1"],
        enviadosAoModelo: ["u1"],
        aplicacao: "nao_avaliada",
      }).motivo,
    ).toBe("fonte_nao_publicada_enviada");
  });
});

describe("erro rastreável", () => {
  it("mostra etapa, código, operação e reprocessamento sem vazar detalhe", () => {
    const erro = criarErroBiblioteca({
      codigo: "BIB-EXT-004",
      etapa: "extracao",
      operacaoId: "op:20261123:abc",
      ocorridoEm: "2026-11-23T15:00:00-03:00",
      detalheTecnico: "provider_token=segredo",
      reprocessavel: true,
    });
    expect(erro.mensagemUsuario).toMatch(/extracao.*BIB-EXT-004.*op:20261123:abc/i);
    expect(erro.mensagemUsuario).toContain("reprocessar");
    expect(erro.mensagemUsuario).not.toContain("segredo");
  });
});
