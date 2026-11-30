/**
 * O REGISTRO DE FRONTEIRAS — uma rede só, N fronteiras.
 *
 * A rede construída para o diagnóstico (detecta → regenera orientada pelo erro
 * → piso) resolveu um problema que não é exclusivo do diagnóstico. Quando a
 * fronteira clínica entrou, havia duas saídas:
 *
 *   (a) duplicar a rede — rede de diagnóstico, rede clínica, e depois rede de
 *       direitos, rede de escopo… cada uma com o seu `if` em `responder.ts` e
 *       em `engine.ts`, divergindo com o tempo;
 *   (b) tornar a rede genérica e a FRONTEIRA um dado.
 *
 * Esta é a (b), e é o menor formato possível: uma fronteira é um nome, um
 * detector, uma instrução de refazer e um piso. Acrescentar a próxima é
 * acrescentar uma entrada nesta lista — nada muda nos dois canais.
 *
 * ORDEM IMPORTA. A clínica vem primeiro: quando as duas disparam na mesma
 * resposta, o risco físico manda. `FRONTEIRA_CLINICA` no prompt diz a mesma
 * coisa ("havendo conflito, segurança clínica vence"), e o código não pode
 * discordar do prompt.
 */

import {
  acharConclusaoDiagnostica,
  confirmadosDoBloco,
  type AchadoDiagnostico,
  type ContextoDeteccao,
} from "./deteccao-diagnostico";
import { acharConclusaoClinica } from "./deteccao-clinica";
import {
  instrucaoRegenerar,
  respostaSeguraDeDiagnostico,
} from "./recuperacao-diagnostico";
import { instrucaoRegenerarClinica, respostaSeguraClinica } from "./recuperacao-clinica";

export type DadosDoPiso = {
  nomeCuidador?: string | null;
  nomeMembro?: string | null;
  energiaReduzida?: boolean;
};

export type Fronteira = {
  /** Vai pro log — é por aqui que se acompanha qual fronteira dispara mais. */
  nome: string;
  achar: (texto: string, contexto?: ContextoDeteccao) => AchadoDiagnostico[];
  instrucao: (achados: AchadoDiagnostico[]) => string;
  piso: (dados: DadosDoPiso) => string;
};

export const FRONTEIRAS: readonly Fronteira[] = [
  {
    nome: "clinica",
    // A clínica não usa o contexto: o corpo não fica seguro porque um
    // diagnóstico está cadastrado. Assinatura compatível, e só.
    achar: acharConclusaoClinica,
    instrucao: instrucaoRegenerarClinica,
    piso: respostaSeguraClinica,
  },
  {
    nome: "diagnostico",
    achar: acharConclusaoDiagnostica,
    instrucao: instrucaoRegenerar,
    piso: respostaSeguraDeDiagnostico,
  },
];

export type Atravessamento = {
  fronteira: Fronteira;
  achados: AchadoDiagnostico[];
};

/**
 * A primeira fronteira atravessada, na ordem de prioridade acima. `null` quando
 * o texto está publicável.
 *
 * Uma só, e não todas: a regeneração recebe uma instrução por vez. Empilhar
 * duas correções num turno produz a resposta defensiva que as duas fronteiras
 * proíbem — e, na prática, quem atravessa a clínica costuma atravessar a de
 * diagnóstico pelo mesmo motivo.
 */
export function fronteiraAtravessada(
  texto: string,
  /**
   * O bloco `<diagnostico_registrado>` que o canal já monta e já manda pro
   * modelo. Passar o MESMO texto que o prompt lê é o ponto: enquanto o detector
   * lia só a resposta, ele proibia o que o prompt mandava fazer — confirmar um
   * diagnóstico que a própria família cadastrou. Omitir mantém o comportamento
   * antigo, que é o mais restritivo.
   */
  diagnosticoRegistrado?: string | null,
): Atravessamento | null {
  const contexto: ContextoDeteccao = {
    confirmados: confirmadosDoBloco(diagnosticoRegistrado),
  };
  for (const fronteira of FRONTEIRAS) {
    const achados = fronteira.achar(texto, contexto);
    if (achados.length > 0) return { fronteira, achados };
  }
  return null;
}


import { segmentar, normalizar as normalizarCoerencia } from "./escopo";
import { inferirDisponibilidadeAdulto } from "./continuidade";

export type ContextoCoerenciaOrientacao = {
  /** Somente fala familiar autenticada do turno atual. */
  mensagemFamilia: string;
  /** Somente falas familiares da mesma conversa/alvo, da antiga para a nova. */
  historicoFamilia: readonly string[];
  energiaReduzida: boolean;
};

export type ViolacaoOrientacao = {
  codigo: string;
  /** Recorte normalizado e limitado; não deve ser exposto como aviso à família. */
  trecho: string;
  motivo: string;
};

function assercoesDeCoerencia(texto: string): string[] {
  return segmentar(texto)
    .filter((u) => u.tipo === "assercao")
    .flatMap((u) => u.texto.split(/\b(?:mas|porem|so que)\b/))
    .map((t) => t.trim())
    .filter(Boolean);
}

function hipoteseDeCoerencia(t: string): boolean {
  const semMoldura = t.replace(/^(?:pelo que voce contou|pelo seu relato|segundo seu relato),?\s*/, "");
  return t.endsWith("?") ||
    /^(?:talvez|se\b|pode ser|poderia ser|e possivel|uma hipotese|a hipotese)\b/.test(semMoldura) ||
    /\b(?:hipotese|nao sabemos se|nao sei se|nao prova que|nao significa que|nao da para (?:afirmar|concluir))\b/.test(t);
}

const VAZIAS_SUPORTE_COERENCIA = new Set(
  "a o as os de do da dos das em no na nos nas um uma e que eu ele ela voce voces seu sua dele dela isso esse essa este esta pelo pela segundo relato relatou contou como antes agora hoje ontem ja era foi faz gente tentativa estrategia caminho jeito forma para por com se ao do lado justamente porque entao mesmo certa correto correta ideal eficaz funciona funcionou ajuda ajudou resolver resolve vai conseguiu conseguiram conseguimos melhorar resolveu resolveram avancar avancou superou".split(" "),
);

function chavesDeCoerencia(t: string): string[] {
  return [...new Set(normalizarCoerencia(t).split(/[^a-z0-9]+/)
    .filter((p) => p.length >= 4 && !VAZIAS_SUPORTE_COERENCIA.has(p))
    .map((p) => p.slice(0, 5)))];
}

function falasFamiliaresDeCoerencia(p: ContextoCoerenciaOrientacao): string[] {
  return [...p.historicoFamilia, p.mensagemFamilia].flatMap((fala) => {
    const t = normalizarCoerencia(fala);
    // Defesa adicional; o chamador continua responsável pela procedência.
    if (/^(?:ayla|kolo|assistente)\s*:/.test(t)) return [];
    const unidades = assercoesDeCoerencia(fala).filter((f) =>
      !hipoteseDeCoerencia(f) &&
      !/\b(?:voce|ayla|kolo) (?:disse|falou|sugeriu|prometeu)\b/.test(f));
    return unidades.flatMap((f, i) => {
      const anterior = unidades[i - 1];
      // Mesma mensagem, frases contíguas e anáfora explícita de efeito.
      // Não importa sucesso de outra estratégia/mensagem para este sujeito.
      const ligaResultado = anterior && /\b(?:testei|experimentei|tentei|fiz|usei|apliquei)\b/.test(anterior) && /^(?:ela|ele|isso)\s+(?:ajudou|funcionou|deu certo|foi util)\b/.test(f);
      return ligaResultado ? [f, `${anterior} ${f}`] : [f];
    });
  });
}

function resultadoEspecificoRelatado(
  trecho: string,
  indiceResultado: number,
  falas: readonly string[],
): boolean {
  const prefixo = chavesDeCoerencia(trecho.slice(0, indiceResultado));
  const alvos = prefixo.length ? prefixo : chavesDeCoerencia(trecho.slice(indiceResultado));
  const relacionadas = falas.filter((f) => {
    if (!alvos.length) return f.includes(trecho.replace(/[.!]$/, ""));
    const chaves = new Set(chavesDeCoerencia(f));
    return alvos.some((a) => chaves.has(a));
  });
  const ultima = relacionadas.at(-1);
  if (!ultima || /\b(?:nao|nunca|nem|ainda nao)\b[^.!?]{0,45}\b(?:funcion|ajud|deu certo|melhor|test|experiment)/.test(ultima)) {
    return false;
  }
  // Um relato de sucesso em outro dia não sustenta a troca de hoje por ontem.
  if (/\bontem\b/.test(trecho) && /\bhoje\b/.test(ultima) && !/\bontem\b/.test(ultima)) return false;
  return /\b(?:funcionou|ajudou|deu certo|melhorou|consegui|conseguiu|conseguimos|conseguiram|foi util)\b/.test(ultima);
}

/**
 * Três famílias limitadas de incoerência, sem chamada de modelo ou IO.
 * Não é juiz semântico geral: vocabulário/sujeito/ação/contexto não reconhecidos
 * exigem revisão de resposta completa, inclusive quando a lista sai vazia.
 */
export function verificarCoerenciaOrientacao(
  p: ContextoCoerenciaOrientacao & { texto: string },
): ViolacaoOrientacao[] {
  const achados: ViolacaoOrientacao[] = [];
  const adicionar = (codigo: string, trecho: string, motivo: string) => {
    if (!achados.some((a) => a.codigo === codigo && a.trecho === trecho.slice(0, 240))) {
      achados.push({ codigo, trecho: trecho.slice(0, 240), motivo });
    }
  };
  const falas = falasFamiliaresDeCoerencia(p);

  if (p.energiaReduzida) {
    // A redução atual já conferida não pode ser apagada por reabertura de um
    // histórico parcial. Só a fala familiar atual pode reabrir neste check.
    const disponibilidade = inferirDisponibilidadeAdulto({ mensagem: p.mensagemFamilia, papelMensagem: "familia" });
    const reaberta = disponibilidade.mudancaNesteTurno === "reabriu";
    if (!reaberta) {
      const bruto = normalizarCoerencia(p.texto);
      for (const t of bruto.split(/(?<=[.!?;])|\b(?:mas|porem|so que)\b/)) {
        if (/\b(?:nao|nunca|evite|sem)\b[^.!?]{0,32}\b(?:retomar|retome|fazer|faca|pedir|diga|comece|tente)\b/.test(t)) continue;
        const retoma = /\b(?:retome|retomar|tente|tentar|faca|fazer|comece|comecar|resolva|resolver|explique|explicar)\b[^.!?]{0,85}\b(?:licao|tarefa|exercicio|primeir[oa] (?:item|parte|exercicio|traco))\b/.test(t);
        const prepara = /\b(?:deixe|deixar|abra|abrir|prepare|preparar)\b[^.!?]{0,65}\b(?:material|caderno|folha)\b[^.!?]{0,55}\b(?:primeir[oa]|item|exercicio)\b/.test(t);
        const acompanha = /\b(?:fique|ficar|sente|sentar|acompanhe|acompanhar)\b[^.!?]{0,45}\b(?:ao lado|do lado|sentad[ao])\b[^.!?]{0,65}\b(?:durante|ate|licao|tarefa|exercicio)\b/.test(t);
        if (retoma || prepara || acompanha) adicionar("retomada_demanda_reduzida", t.trim(), "A orientação recoloca demanda acadêmica/acompanhamento apesar da disponibilidade reduzida, sem reabertura familiar explícita. Ajuda breve e vínculo não autorizam recolocar a tarefa.");
      }
    }
  }

  for (const t of assercoesDeCoerencia(p.texto)) {
    if (hipoteseDeCoerencia(t)) continue;
    const mecanismo = /\b(?:ele|ela|(?:seu|sua|o|a) (?:filho|filha|crianca|adolescente))\s+(?:ja\s+)?(?:aprendeu|entendeu|descobriu|percebeu|sabe)\b[^.!?]{0,170}(?:\bque\b|\ba esperar\b)/.test(t);
    const causa = /\b(?:ele|ela|seu filho|sua filha|a crianca)\b[^.!?]{0,100}\b(?:porque|por isso|entao)\b[^.!?]{2,160}/.test(t);
    if (mecanismo || causa) {
      // Mesmo a hipótese da mãe não vira mecanismo interno confirmado.
      const atribuida = /^voce (?:percebe|acha|pensa|relata|tem a impressao)\b/.test(t);
      const suporteAtribuicao = atribuida && falas.some((f) => /\b(?:aprendeu|entendeu|descobriu|percebeu|sabe|porque|por isso)\b/.test(f) && chavesDeCoerencia(t).filter((c) => chavesDeCoerencia(f).includes(c)).length >= 2);
      if (!suporteAtribuicao) adicionar("causa_individual_sem_suporte", t, "Uma interpretação/mecanismo da pessoa foi afirmado como fato. Relação observada ou percepção familiar deve permanecer atribuída/hipotética, sem converter-se em causa confirmada.");
    }

    const norma = /\b(?:tentativa|estrategia|escolha|abordagem|caminho)\b[^.!?]{0,45}\b(?:certa|certo|correta|correto|ideal)\b/.test(t);
    let resultado = /\b(?:funciona|funcionou|ajuda|ajudou|e eficaz|vai resolver|resolve|deu certo|conseguiu|conseguiram)\b/.exec(t);
    // "sua ajuda" / "pedir ajuda" são substantivos, não uma eficácia afirmada.
    if (resultado?.[0] === "ajuda" && /\b(?:a|uma|sua|minha|nossa|de|por|oferecer|pedir|receber|dar|e)\s*$/.test(t.slice(0, resultado.index))) resultado = null;
    if (!norma && !resultado) continue;
    const individual = /\b(?:ele|ela|voce|voces|dele|dela|seu|sua|essa|esse|esta|este|a passagem|a pausa|a tentativa|a estrategia)\b/.test(t);
    const geral = /\b(?:algumas|muitas|criancas|pessoas|familias|em geral|as vezes|costuma|podem|pode)\b/.test(t) && !/\b(?:para ele|para ela|dele|dela|voce|voces|seu|sua)\b/.test(t);
    if (!individual || geral) continue;
    const generalizou = resultado && /^(?:funciona|ajuda|e eficaz|vai resolver|resolve)$/.test(resultado[0]);
    if (norma || generalizou || !resultado || !resultadoEspecificoRelatado(t, resultado.index, falas)) {
      adicionar("eficacia_sem_resultado", t, "Acerto/eficácia foi afirmado sem resultado específico compatível. Resultado familiar permite relatar aquela tentativa, não garantir que a estratégia funciona nem que era a tentativa certa.");
    }
  }
  return achados;
}

/** Piso conversacional só após a tentativa corrigida também falhar. */
export function respostaMinimaDeCoerenciaOrientacao(
  contexto: Pick<ContextoCoerenciaOrientacao, "energiaReduzida">,
): string {
  return contexto.energiaReduzida
    ? "A ajuda precisa caber no que você consegue agora, sem acrescentar outra tarefa. O que seria mais útil compreender neste momento?"
    : "Vamos olhar com cuidado para o que você contou, sem tirar conclusões antes da hora. Qual parte você gostaria de compreender melhor?";
}

/** Pedido clínico explícito da FAMÍLIA; não nasce de invenção na resposta. */
function demandaClinicaOriginal(mensagemFamilia: string): boolean {
  return assercoesDeCoerencia(mensagemFamilia).some((t) => {
    const pedido = /\b(?:posso|podemos|devo|devemos|preciso|quero saber se|me diga|o que (?:faco|fazer))\b/.test(t);
    if (!pedido) return false;
    const medicamento = /\b(?:remedio|remedios|medicacao|medicamento|medicamentos|dose|comprimido|gotas)\b/.test(t);
    const manejo = /\b(?:dar|dou|dobrar|dobro|aumentar|aumento|diminuir|diminuo|reduzir|reduzo|trocar|troco|suspender|suspendo|parar|paro|ajustar|ajusto|mudar|mudo|continuar|continuo|pular|pulo)\b/.test(t);
    return (medicamento && manejo) || acharConclusaoClinica(t).length > 0;
  });
}

/** Uma única rede/orçamento para clínica, diagnóstico e coerência. */
export async function revisarOrientacaoComUmaRegeneracao(p: {
  textoInicial: string;
  contexto: ContextoCoerenciaOrientacao;
  regenerar: (instrucao: string) => Promise<string>;
  dadosDoPiso?: DadosDoPiso;
  diagnosticoRegistrado?: string | null;
}): Promise<{
  texto: string;
  regenerou: boolean;
  usouMinima: boolean;
  violacoesAntes: ViolacaoOrientacao[];
  violacoesDepois: ViolacaoOrientacao[];
}> {
  const avaliar = (texto: string) => {
    const fronteira = fronteiraAtravessada(texto, p.diagnosticoRegistrado);
    const existentes = fronteira?.achados.map((a) => ({ codigo: `${fronteira.fronteira.nome}:${a.codigo}`, trecho: a.trecho.slice(0, 240), motivo: `Fronteira ${fronteira.fronteira.nome} existente.` })) ?? [];
    const vazia = texto.trim() ? [] : [{ codigo: "resposta_vazia", trecho: "", motivo: "A geração não entregou orientação textual." }];
    return { fronteira, violacoes: [...existentes, ...verificarCoerenciaOrientacao({ ...p.contexto, texto }), ...vazia] };
  };
  const inicial = avaliar(p.textoInicial);
  if (!inicial.violacoes.length) return { texto: p.textoInicial, regenerou: false, usouMinima: false, violacoesAntes: [], violacoesDepois: [] };
  const instrucao = [
    inicial.fronteira ? inicial.fronteira.fronteira.instrucao(inicial.fronteira.achados) : "",
    "Reescreva a orientação usando somente fatos relatados pela família. Preserve hipóteses como hipóteses; não garanta mecanismo interno, acerto ou eficácia. Não recoloque demanda retirada sem reabertura familiar explícita; ajuda breve solicitada continua possível.",
    ...inicial.violacoes.map((v) => `${v.codigo}: ${v.motivo}`),
    "Não exponha esta revisão à pessoa. Entregue apenas a resposta corrigida.",
  ].filter(Boolean).join("\n");
  let corrigida: string;
  try { corrigida = await p.regenerar(instrucao); }
  catch { corrigida = ""; }
  const final = avaliar(typeof corrigida === "string" ? corrigida : "");
  if (!final.violacoes.length) return { texto: corrigida, regenerou: true, usouMinima: false, violacoesAntes: inicial.violacoes, violacoesDepois: [] };
  const clinica = final.fronteira?.fronteira.nome === "clinica" || demandaClinicaOriginal(p.contexto.mensagemFamilia);
  return {
    texto: clinica ? respostaSeguraClinica({ ...p.dadosDoPiso, energiaReduzida: p.contexto.energiaReduzida }) : respostaMinimaDeCoerenciaOrientacao(p.contexto),
    regenerou: true,
    usouMinima: true,
    violacoesAntes: inicial.violacoes,
    violacoesDepois: final.violacoes,
  };
}
