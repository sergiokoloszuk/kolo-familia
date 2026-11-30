/**
 * Contratos portáteis da Biblioteca de Conhecimento.
 *
 * Este módulo é puro e ainda não é importado pelo Admin, pela Ayla ou pelo
 * recuperador ativo. A persistência futura deve se adaptar a este contrato,
 * sem acoplar o acervo ao Supabase ou a prompts.
 */

export const BIBLIOTECA_SCHEMA = "kolo.knowledge-package" as const;
export const BIBLIOTECA_SCHEMA_VERSION = "1.0.0" as const;

export type DestinoEditorial =
  | "enriquecer_skill_existente"
  | "propor_nova_skill"
  | "somente_referencia"
  | "rejeitar";

export type PlataformaAlvo =
  | { tipo: "kolo"; id: "familia" | "escola" | "terapeuta" }
  | { tipo: "externa"; id: string };

export type AplicabilidadeEtaria =
  | { tipo: "crianca"; minMeses?: number; maxMeses?: number; rotulo?: string }
  | { tipo: "adolescente"; minMeses?: number; maxMeses?: number; rotulo?: string }
  | { tipo: "transversal"; condicoes: string[] }
  | { tipo: "adulto_cuidador"; papeis: string[] };

export type EstadoProcessamento =
  | "recebido"
  | "validando"
  | "extraindo"
  | "extraido"
  | "falhou";

export type EstadoEditorial =
  | "recebido"
  | "em_leitura"
  | "em_revisao"
  | "aprovado_para_teste"
  | "testado"
  | "publicado"
  | "validado_no_produto"
  | "retirado";

export type LicencaFonte = {
  nome: string;
  permiteExportarUnidades: boolean;
  permiteExportarOriginal: boolean;
  observacao?: string;
};

export type FontePortatil = {
  id: string;
  versao: string;
  titulo: string;
  autoria: string[];
  edicao?: string;
  idioma: string;
  sha256: string;
  paginasPdf: number;
  licenca: LicencaFonte;
};

export type PublicacaoProduto = {
  plataforma: PlataformaAlvo;
  estado: "nao_publicado" | "aprovado_para_publicar" | "publicado" | "retirado";
  versao: string;
  aprovadoPor?: string;
  aprovadoEm?: string;
};

export type UnidadePortatil = {
  id: string;
  fonteId: string;
  fonteVersao: string;
  paginasPdf: number[];
  paginasImpressas?: string[];
  tema: string;
  finalidade: string;
  destinoEditorial: DestinoEditorial;
  plataformasAlvo: PlataformaAlvo[];
  publicacoes: PublicacaoProduto[];
  aplicabilidadeEtaria: AplicabilidadeEtaria;
  skillsExistentes: string[];
  skillCandidataIds: string[];
  publico: string[];
  quandoConsultar: string;
  quandoNaoAplicar: string;
  conteudoParafraseado: string;
  oQueEvitar: string[];
  limitesProfissionais: string[];
  estadoEditorial: EstadoEditorial;
};

export type SkillCandidataPortatil = {
  id: string;
  slug: string;
  nome: string;
  objetivo: string;
  plataformasAlvo: PlataformaAlvo[];
  aplicabilidadesEtarias: AplicabilidadeEtaria[];
  gatilhos: string[];
  quandoNaoUsar: string[];
  contextoNecessario: string[];
  limites: string[];
  fonteIds: string[];
  corpusTesteIds: string[];
  estado: "rascunho" | "em_revisao" | "aprovada_para_teste" | "testada" | "rejeitada";
  /** Exportar uma candidata nunca autoriza ligá-la no catálogo da plataforma. */
  ativacao: "nao_autorizada";
};

export type PacoteBiblioteca = {
  schema: typeof BIBLIOTECA_SCHEMA;
  schemaVersion: typeof BIBLIOTECA_SCHEMA_VERSION;
  pacoteId: string;
  exportadoEm: string;
  fontes: FontePortatil[];
  unidades: UnidadePortatil[];
  skillsCandidatas: SkillCandidataPortatil[];
};

export type ResultadoValidacao = { ok: boolean; erros: string[] };

const ID_ESTAVEL = /^[a-z0-9][a-z0-9._:-]{2,127}$/;
const CHAVES_PROIBIDAS = new Set([
  "arquivoOriginal",
  "pdfBase64",
  "dadosFamilia",
  "conversas",
  "credenciais",
  "segredos",
  "telefone",
  "email",
  "mensagens",
  "historicoConversa",
]);

function idsDuplicados(ids: readonly string[]): string[] {
  const vistos = new Set<string>();
  const duplicados = new Set<string>();
  for (const id of ids) {
    if (vistos.has(id)) duplicados.add(id);
    vistos.add(id);
  }
  return [...duplicados];
}

function encontrarChavesProibidas(valor: unknown, caminho = "pacote"): string[] {
  if (!valor || typeof valor !== "object") return [];
  const erros: string[] = [];
  for (const [chave, filho] of Object.entries(valor as Record<string, unknown>)) {
    const atual = `${caminho}.${chave}`;
    if (CHAVES_PROIBIDAS.has(chave)) erros.push(`${atual} não pode ser exportado`);
    erros.push(...encontrarChavesProibidas(filho, atual));
  }
  return erros;
}

function aplicabilidadeValida(a: AplicabilidadeEtaria): boolean {
  if (a.tipo === "transversal") return a.condicoes.length > 0;
  if (a.tipo === "adulto_cuidador") return a.papeis.length > 0;
  if (a.minMeses != null && a.maxMeses != null && a.minMeses > a.maxMeses) return false;
  return a.minMeses != null || a.maxMeses != null || Boolean(a.rotulo?.trim());
}

function chavePlataforma(p: PlataformaAlvo): string {
  return `${p.tipo}:${p.id}`;
}

/** Valida o pacote canônico antes de qualquer adaptador de plataforma. */
export function validarPacoteBiblioteca(pacote: PacoteBiblioteca): ResultadoValidacao {
  const erros: string[] = [];
  if (pacote.schema !== BIBLIOTECA_SCHEMA) erros.push("schema desconhecido");
  if (pacote.schemaVersion !== BIBLIOTECA_SCHEMA_VERSION) erros.push("versão de schema não suportada");
  if (!ID_ESTAVEL.test(pacote.pacoteId)) erros.push("pacoteId não é estável");
  if (Number.isNaN(Date.parse(pacote.exportadoEm))) erros.push("exportadoEm inválido");

  const fontesPorChave = new Map(
    pacote.fontes.map((fonte) => [`${fonte.id}@${fonte.versao}`, fonte] as const),
  );
  for (const fonte of pacote.fontes) {
    if (!ID_ESTAVEL.test(fonte.id)) erros.push(`fonte ${fonte.id}: id inválido`);
    if (!/^[a-f0-9]{64}$/i.test(fonte.sha256)) erros.push(`fonte ${fonte.id}: sha256 inválido`);
    if (fonte.paginasPdf < 1) erros.push(`fonte ${fonte.id}: páginas do PDF ausentes`);
  }
  for (const id of idsDuplicados(pacote.fontes.map((fonte) => `${fonte.id}@${fonte.versao}`))) {
    erros.push(`fonte duplicada: ${id}`);
  }

  for (const unidade of pacote.unidades) {
    if (!ID_ESTAVEL.test(unidade.id)) erros.push(`unidade ${unidade.id}: id inválido`);
    const fonte = fontesPorChave.get(`${unidade.fonteId}@${unidade.fonteVersao}`);
    if (!fonte) {
      erros.push(`unidade ${unidade.id}: fonte/versão não existe no pacote`);
    } else if (!fonte.licenca.permiteExportarUnidades) {
      erros.push(`unidade ${unidade.id}: licença não permite exportar unidades`);
    }
    if (unidade.paginasPdf.length === 0) erros.push(`unidade ${unidade.id}: sem página rastreável`);
    if (unidade.plataformasAlvo.length === 0) erros.push(`unidade ${unidade.id}: sem plataforma alvo`);
    const alvos = new Set(unidade.plataformasAlvo.map(chavePlataforma));
    for (const publicacao of unidade.publicacoes) {
      if (!alvos.has(chavePlataforma(publicacao.plataforma))) {
        erros.push(`unidade ${unidade.id}: publicação fora das plataformas alvo`);
      }
      if (
        publicacao.estado === "publicado" &&
        (!publicacao.aprovadoPor?.trim() || !publicacao.aprovadoEm || Number.isNaN(Date.parse(publicacao.aprovadoEm)))
      ) {
        erros.push(`unidade ${unidade.id}: publicação sem aprovação rastreável`);
      }
    }
    for (const plataforma of idsDuplicados(unidade.publicacoes.map((p) => chavePlataforma(p.plataforma)))) {
      erros.push(`unidade ${unidade.id}: publicação duplicada para ${plataforma}`);
    }
    if (!aplicabilidadeValida(unidade.aplicabilidadeEtaria)) {
      erros.push(`unidade ${unidade.id}: aplicabilidade etária inconclusiva`);
    }
    if (!unidade.quandoConsultar.trim()) erros.push(`unidade ${unidade.id}: sem quando consultar`);
    if (!unidade.quandoNaoAplicar.trim()) erros.push(`unidade ${unidade.id}: sem quando não aplicar`);
  }
  for (const id of idsDuplicados(pacote.unidades.map((unidade) => unidade.id))) {
    erros.push(`unidade duplicada: ${id}`);
  }

  for (const skill of pacote.skillsCandidatas) {
    if (!ID_ESTAVEL.test(skill.id)) erros.push(`skill ${skill.id}: id inválido`);
    if (skill.ativacao !== "nao_autorizada") {
      erros.push(`skill ${skill.id}: exportação não pode autorizar ativação`);
    }
    if (skill.plataformasAlvo.length === 0) erros.push(`skill ${skill.id}: sem plataforma alvo`);
    if (skill.aplicabilidadesEtarias.length === 0 || !skill.aplicabilidadesEtarias.every(aplicabilidadeValida)) {
      erros.push(`skill ${skill.id}: aplicabilidade etária ausente ou inválida`);
    }
  }
  for (const id of idsDuplicados(pacote.skillsCandidatas.map((skill) => skill.id))) {
    erros.push(`skill duplicada: ${id}`);
  }

  erros.push(...encontrarChavesProibidas(pacote));
  return { ok: erros.length === 0, erros };
}

export type BloqueioPublicacao =
  | "fonte_nao_extraida"
  | "paginas_nao_rastreaveis"
  | "aplicabilidade_etaria_inconclusiva"
  | "curadoria_incompleta"
  | "aprovacao_humana_ausente"
  | "teste_de_conteudo_ausente"
  | "plataforma_alvo_ausente"
  | "skill_candidata_nao_revisada";

/** Publicar é fail-closed: cada pré-condição ausente vira bloqueio explícito. */
export function avaliarPublicacao(args: {
  unidade: UnidadePortatil;
  plataforma: PlataformaAlvo;
  processamento: EstadoProcessamento;
  aprovacaoHumana: boolean;
  testeDeConteudoAprovado: boolean;
  estadosSkillsCandidatas?: Record<string, SkillCandidataPortatil["estado"]>;
}): { podePublicar: boolean; bloqueios: BloqueioPublicacao[] } {
  const bloqueios: BloqueioPublicacao[] = [];
  if (args.processamento !== "extraido") bloqueios.push("fonte_nao_extraida");
  if (args.unidade.paginasPdf.length === 0) bloqueios.push("paginas_nao_rastreaveis");
  if (!aplicabilidadeValida(args.unidade.aplicabilidadeEtaria)) {
    bloqueios.push("aplicabilidade_etaria_inconclusiva");
  }
  if (args.unidade.estadoEditorial !== "testado") bloqueios.push("curadoria_incompleta");
  if (!args.aprovacaoHumana) bloqueios.push("aprovacao_humana_ausente");
  if (!args.testeDeConteudoAprovado) bloqueios.push("teste_de_conteudo_ausente");
  if (!args.unidade.plataformasAlvo.some((p) => chavePlataforma(p) === chavePlataforma(args.plataforma))) {
    bloqueios.push("plataforma_alvo_ausente");
  }
  if (args.unidade.destinoEditorial === "propor_nova_skill") {
    const estados = args.estadosSkillsCandidatas ?? {};
    const pronta =
      args.unidade.skillCandidataIds.length > 0 &&
      args.unidade.skillCandidataIds.every((id) =>
        ["aprovada_para_teste", "testada"].includes(estados[id] ?? ""),
      );
    if (!pronta) bloqueios.push("skill_candidata_nao_revisada");
  }
  return { podePublicar: bloqueios.length === 0, bloqueios };
}

export type EvidenciaUso = {
  fontePublicada: boolean;
  consulta: "nao_executada" | "executada" | "falhou";
  recuperados: string[];
  enviadosAoModelo: string[];
  aplicacao: "nao_avaliada" | "inconclusiva" | "parcial" | "validada" | "incorreta";
};

export type IndicadorUso = {
  cor: "verde" | "amarelo" | "vermelho" | "neutro";
  motivo:
    | "aplicacao_validada"
    | "aplicacao_inconclusiva"
    | "aplicacao_incorreta"
    | "fonte_nao_publicada_enviada"
    | "consulta_falhou"
    | "recuperado_nao_enviado"
    | "sem_conteudo_pertinente"
    | "nao_avaliado";
};

/** Verde exige prova de aplicação, não apenas ausência de erro ou ID no prompt. */
export function avaliarIndicadorUso(evidencia: EvidenciaUso): IndicadorUso {
  if (evidencia.consulta === "falhou") return { cor: "vermelho", motivo: "consulta_falhou" };
  if (evidencia.aplicacao === "incorreta") return { cor: "vermelho", motivo: "aplicacao_incorreta" };
  if (!evidencia.fontePublicada && evidencia.enviadosAoModelo.length > 0) {
    return { cor: "vermelho", motivo: "fonte_nao_publicada_enviada" };
  }
  if (evidencia.recuperados.length > 0 && evidencia.enviadosAoModelo.length === 0) {
    return { cor: "vermelho", motivo: "recuperado_nao_enviado" };
  }
  if (
    evidencia.fontePublicada &&
    evidencia.consulta === "executada" &&
    evidencia.recuperados.length > 0 &&
    evidencia.enviadosAoModelo.length > 0 &&
    evidencia.aplicacao === "validada"
  ) {
    return { cor: "verde", motivo: "aplicacao_validada" };
  }
  if (
    evidencia.enviadosAoModelo.length > 0 &&
    ["nao_avaliada", "inconclusiva", "parcial"].includes(evidencia.aplicacao)
  ) {
    return { cor: "amarelo", motivo: "aplicacao_inconclusiva" };
  }
  if (evidencia.consulta === "executada" && evidencia.recuperados.length === 0) {
    return { cor: "neutro", motivo: "sem_conteudo_pertinente" };
  }
  return { cor: "neutro", motivo: "nao_avaliado" };
}

export type EtapaErroBiblioteca =
  | "upload"
  | "validacao"
  | "extracao"
  | "curadoria"
  | "publicacao"
  | "consulta"
  | "aplicacao"
  | "exportacao";

export type ErroBiblioteca = {
  codigo: string;
  etapa: EtapaErroBiblioteca;
  operacaoId: string;
  ocorridoEm: string;
  mensagemUsuario: string;
  detalheTecnico: string;
  reprocessavel: boolean;
};

/** O detalhe técnico fica separado da mensagem segura exibida no Admin. */
export function criarErroBiblioteca(args: Omit<ErroBiblioteca, "mensagemUsuario">): ErroBiblioteca {
  const acao = args.reprocessavel
    ? "Você pode tentar reprocessar."
    : "Revise o conteúdo ou acione o suporte técnico.";
  return {
    ...args,
    mensagemUsuario: `Não foi possível concluir a etapa ${args.etapa}. Código ${args.codigo}. Operação ${args.operacaoId}. ${acao}`,
  };
}
