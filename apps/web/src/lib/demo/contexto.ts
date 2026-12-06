import * as CatalogoAyla from "@/lib/ayla/ayla-por-tema";
import * as PerfilEssencial from "@/lib/ayla/perfil-essencial-especialistas";

export const SITUACOES_DIAGNOSTICAS_DEMO = [
  { value: "confirmado", label: "Tem diagnóstico fechado" },
  { value: "investigacao", label: "Está em investigação" },
  { value: "sem_diagnostico", label: "Não tem diagnóstico" },
  { value: "prefiro_nao_informar", label: "Prefiro não informar" },
] as const;

export const DIAGNOSTICOS_DEMO = [
  { value: "autismo", label: "Autismo" },
  { value: "tdah", label: "TDAH" },
  { value: "superdotacao", label: "Superdotação/altas habilidades" },
  { value: "outro", label: "Outro" },
] as const;

export const VINCULOS_DEMO = [
  { value: "filho", label: "Filho ou filha" },
  { value: "neto", label: "Neto ou neta" },
  { value: "sobrinho", label: "Sobrinho ou sobrinha" },
  { value: "outro", label: "Outro vínculo" },
] as const;

export const GENEROS_DEMO = [
  { value: "feminino", label: "Ela · feminino" },
  { value: "masculino", label: "Ele · masculino" },
] as const;

export const OPCOES_COMUNICACAO_DEMO = [
  ...PerfilEssencial.OPCOES_COMUNICACAO_ESSENCIAL,
];
export const OPCOES_COMPREENSAO_DEMO = [
  ...PerfilEssencial.OPCOES_COMPREENSAO_ESSENCIAL,
];
export const OPCOES_INTERACAO_DEMO = [
  ...PerfilEssencial.OPCOES_INTERACAO_ESSENCIAL,
];

export type SituacaoDiagnosticaDemo =
  (typeof SITUACOES_DIAGNOSTICAS_DEMO)[number]["value"];
export type VinculoDemo = (typeof VINCULOS_DEMO)[number]["value"];
export type GeneroDemo = (typeof GENEROS_DEMO)[number]["value"];

export type ContextoDemo = {
  versao: 1;
  vinculo: VinculoDemo;
  nomeCrianca: string;
  idade: number;
  genero: GeneroDemo;
  situacaoDiagnostica: SituacaoDiagnosticaDemo;
  diagnosticos: string[];
  outroDiagnostico: string;
  comunicacao: string;
  compreensao: string;
  interacao: string;
  temas: string[];
  situacoes: string[];
  prioridade: string;
  questaoLivre: string;
};

const situacoesDiagnosticas = new Set(
  SITUACOES_DIAGNOSTICAS_DEMO.map((item) => item.value),
);
const diagnosticos = new Set(DIAGNOSTICOS_DEMO.map((item) => item.value));
const vinculos = new Set(VINCULOS_DEMO.map((item) => item.value));
const generos = new Set(GENEROS_DEMO.map((item) => item.value));
const comunicacoes = new Set<string>(OPCOES_COMUNICACAO_DEMO);
const compreensoes = new Set<string>(OPCOES_COMPREENSAO_DEMO);
const interacoes = new Set<string>(OPCOES_INTERACAO_DEMO);
const temas = new Set([
  ...CatalogoAyla.TEMAS_AYLA.map((tema) => tema.key),
  "nao_sei",
]);

function texto(valor: unknown, maximo: number): string {
  return typeof valor === "string" ? valor.trim().slice(0, maximo) : "";
}

function listaPermitida(
  valor: unknown,
  permitidos: ReadonlySet<string>,
  maximo: number,
): string[] {
  if (!Array.isArray(valor)) return [];
  return [
    ...new Set(
      valor.filter(
        (item): item is string => typeof item === "string" && permitidos.has(item),
      ),
    ),
  ].slice(0, maximo);
}

function listaTextos(valor: unknown, maximo: number, maximoItem: number): string[] {
  if (!Array.isArray(valor)) return [];
  return [
    ...new Set(
      valor
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, maximoItem))
        .filter(Boolean),
    ),
  ].slice(0, maximo);
}

/** Contexto enviado de novo a cada turno, mas não persistido como Perfil. */
export function normalizarContextoDemo(valor: unknown): ContextoDemo | null {
  if (!valor || typeof valor !== "object") return null;
  const bruto = valor as Record<string, unknown>;
  const vinculo = String(bruto.vinculo ?? "");
  const nomeCrianca = texto(bruto.nomeCrianca, 60);
  const idade = Number(bruto.idade);
  const genero = String(bruto.genero ?? "");
  const situacaoDiagnostica = String(bruto.situacaoDiagnostica ?? "");
  const comunicacao = String(bruto.comunicacao ?? "");
  const compreensao = String(bruto.compreensao ?? "");
  const interacao = String(bruto.interacao ?? "");
  const temasSelecionados = listaPermitida(bruto.temas, temas, 3);
  const situacoes = listaTextos(bruto.situacoes, 6, 160);
  const prioridade = texto(bruto.prioridade, 200);
  const questaoLivre = texto(bruto.questaoLivre, 600);
  const selecionados = listaPermitida(bruto.diagnosticos, diagnosticos, 4);

  if (
    !vinculos.has(vinculo as VinculoDemo) ||
    !nomeCrianca ||
    !Number.isInteger(idade) ||
    idade < 0 ||
    idade > 120 ||
    !generos.has(genero as GeneroDemo) ||
    !situacoesDiagnosticas.has(situacaoDiagnostica as SituacaoDiagnosticaDemo) ||
    !comunicacoes.has(comunicacao) ||
    !compreensoes.has(compreensao) ||
    !interacoes.has(interacao) ||
    temasSelecionados.length === 0 ||
    (!prioridade && !questaoLivre)
  ) {
    return null;
  }
  if (situacaoDiagnostica === "confirmado" && selecionados.length === 0) {
    return null;
  }

  return {
    versao: 1,
    vinculo: vinculo as VinculoDemo,
    nomeCrianca,
    idade,
    genero: genero as GeneroDemo,
    situacaoDiagnostica: situacaoDiagnostica as SituacaoDiagnosticaDemo,
    diagnosticos: selecionados,
    outroDiagnostico: texto(bruto.outroDiagnostico, 120),
    comunicacao,
    compreensao,
    interacao,
    temas: temasSelecionados,
    situacoes,
    prioridade,
    questaoLivre,
  };
}

export function situacoesParaContextoDemo(
  temasSelecionados: readonly string[],
  idade: number | null,
): string[] {
  const listas = temasSelecionados
    .slice(0, 3)
    .map((tema) => CatalogoAyla.situacoesComunsDoTema(tema, idade));
  const resultado: string[] = [];
  for (let indice = 0; resultado.length < 6; indice += 1) {
    let adicionou = false;
    for (const lista of listas) {
      const item = lista[indice];
      if (item && !resultado.includes(item)) {
        resultado.push(item);
        adicionou = true;
        if (resultado.length === 6) break;
      }
    }
    if (!adicionou) break;
  }
  return resultado;
}

function rotuloDiagnostico(contexto: ContextoDemo): string {
  const situacao = SITUACOES_DIAGNOSTICAS_DEMO.find(
    (item) => item.value === contexto.situacaoDiagnostica,
  )?.label;
  if (contexto.situacaoDiagnostica !== "confirmado") return situacao ?? "";
  const nomes = contexto.diagnosticos.map(
    (valor) => DIAGNOSTICOS_DEMO.find((item) => item.value === valor)?.label ?? valor,
  );
  if (contexto.outroDiagnostico) nomes.push(contexto.outroDiagnostico);
  return `${situacao}: ${nomes.join(", ")}`;
}

export function textoContextoDemo(contexto: ContextoDemo): string {
  const nomesTemas = contexto.temas
    .filter((key) => key !== "nao_sei")
    .map((key) => CatalogoAyla.temaAylaPorKey(key)?.nome ?? key);
  return [
    `Pessoa: ${contexto.nomeCrianca}, ${contexto.idade} ano(s).`,
    `Vínculo com quem conversa: ${VINCULOS_DEMO.find((item) => item.value === contexto.vinculo)?.label ?? contexto.vinculo}.`,
    `Use pronomes ${contexto.genero === "feminino" ? "ela/dela" : "ele/dele"}.`,
    `Situação diagnóstica informada pelo responsável: ${rotuloDiagnostico(contexto)}.`,
    `Como se comunica hoje: ${contexto.comunicacao}.`,
    `Como compreende melhor: ${contexto.compreensao}.`,
    `Como costuma entrar ou responder à interação: ${contexto.interacao}.`,
    nomesTemas.length
      ? `Temas internos já identificados: ${nomesTemas.join("; ")}.`
      : "",
    contexto.situacoes.length
      ? `Situações reconhecidas: ${contexto.situacoes.join("; ")}.`
      : "",
    contexto.prioridade ? `Prioridade agora: ${contexto.prioridade}.` : "",
    contexto.questaoLivre ? `Relato livre: ${contexto.questaoLivre}.` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function mensagemInicialContextoDemo(contexto: ContextoDemo): string {
  const diagnostico = rotuloDiagnostico(contexto);
  const pedido = contexto.questaoLivre || `Quero ajuda com: ${contexto.prioridade}.`;
  return [
    pedido,
    `Pessoa sobre quem vamos conversar: ${contexto.nomeCrianca}, ${contexto.idade} ano(s); ${diagnostico}.`,
    `Meu vínculo: ${VINCULOS_DEMO.find((item) => item.value === contexto.vinculo)?.label ?? contexto.vinculo}. Use pronomes ${contexto.genero === "feminino" ? "ela/dela" : "ele/dele"}.`,
    `Hoje se comunica assim: ${contexto.comunicacao}. Compreende melhor assim: ${contexto.compreensao}.`,
  ].join("\n\n");
}

export function aliasesDeSkillsDoContexto(contexto: ContextoDemo): string[] {
  return contexto.temas
    .flatMap((key) => CatalogoAyla.temaAylaPorKey(key)?.skillAliases ?? [])
    .slice(0, 3);
}
