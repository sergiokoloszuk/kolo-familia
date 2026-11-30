/**
 * BASE 3 · ADERÊNCIA AO RELATO — a ordem dentro do conjunto elegível.
 *
 * O problema medido (08–09/08/2026): a seleção era `skill → faixa → peso →
 * top-3`, e o peso é o `default` da coluna em 367 de 370 boas práticas. Com o
 * ranqueamento inerte, quem decide os três é a ordem física da tabela — e o
 * subtema não participa.
 *
 * O caso que dói: *"minha filha bate na irmã quando é contrariada"* devolvia
 * "o cérebro tem andares" e "momentos de quietude estruturados", enquanto
 * *"Explosões de raiva — bate, grita, joga coisas: identifique gatilhos"*
 * existia no acervo, era elegível e ficava de fora.
 *
 * ⚠️ ISTO NÃO MUDA O UNIVERSO DE CANDIDATOS. Skill, tags, status e faixa
 * etária continuam decidindo QUEM entra. Aqui só se decide a ORDEM — assim o
 * efeito da mudança pode ser medido isolado.
 *
 * ⚠️ ZERO CHAMADA DE MODELO. É função pura sobre texto que já está em memória.
 *
 * ── POR QUE NÃO É CAÇA-PALAVRA ─────────────────────────────────────────────
 *
 * Um ranking ingênuo faria *"ele bate a porta"* recuperar conteúdo sobre bater
 * em pessoas — mesma palavra, problema oposto. Três defesas, nesta ordem:
 *
 *   1. **um termo sozinho não pontua.** É preciso convergência: dois termos de
 *      conteúdo distintos, ou um termo forte acompanhado de outro sinal.
 *   2. **par de termos vale mais que a soma dos dois.** "bate" + "irmã" no
 *      mesmo texto é evidência; "bate" solto não é.
 *   3. **piso de confiança.** Abaixo dele o ranking se abstém e devolve a
 *      ordem que já viria — errar por omissão aqui é barato, errar por
 *      empurrar conteúdo errado não é.
 */

/** O que o ranking lê de cada boa prática. Só campos que já existem. */
export type ItemRankeavel = {
  id: string;
  titulo?: string | null;
  versao_conversa?: string | null;
  quando_usar?: string | null;
  passos_praticos?: unknown;
  tags?: unknown;
};

export type Aderencia = {
  id: string;
  pontos: number;
  /** Quais termos do relato foram encontrados — é o que explica o ranking. */
  termos: string[];
  /** Evidência em título/quando usar; tag/corpo não definem sozinhos a cena. */
  ancoras: string[];
  /** Dois conceitos distintos convergiram no mesmo campo. */
  convergencia: boolean;
  /** Evidência de indicação, separada do corpo instrucional. */
  porCampo?: { titulo: string[]; quando: string[]; tags: string[]; corpo: string[] };
  convergenciaIndicacao?: boolean;
  /** Motivos determinísticos; não contêm o texto da família. */
  bloqueios?: string[];
};

/**
 * Palavras que aparecem em qualquer relato e não distinguem nada. Sem esta
 * lista, "ele", "que" e "não" casariam com o acervo inteiro.
 */
const VAZIAS = new Set([
  "para", "porque", "quando", "como", "mais", "muito", "todo", "toda", "todos",
  "todas", "isso", "esse", "essa", "este", "esta", "aqui", "ainda", "depois",
  "antes", "sempre", "nunca", "coisa", "coisas", "gente", "pessoa", "vezes",
  "tempo", "hora", "dia", "dias", "meu", "minha", "seu", "sua", "dele", "dela",
  "ele", "ela", "eles", "elas", "nao", "sim", "com", "sem", "por", "que",
  "the", "and", "filho", "filha", "crianca", "menino", "menina", "anos",
  "consegue", "fica", "faz", "fazer", "tem", "ter", "estar", "esta", "muita",
  "acontece", "acaba", "outra", "outro", "algum", "alguma", "sobre", "pouco",
  // Conversa sobre a ajuda não é o problema da criança. Esses termos faziam
  // uma BP de hostilidade verbal vencer uma brincadeira de primeiras palavras.
  "voce", "voces", "comigo", "conosco", "quero", "quer", "queria", "querer",
  "queremos", "ficou", "fiquei", "ficar", "ficando", "ficamos", "pode", "posso",
  "hoje", "ontem", "amanha", "agora", "novo", "nova", "novos", "novas", "novamente",
  "exemplo", "exemplos", "completo", "completa", "conselho", "conselhos", "melhor",
  "melhores", "sugeriu", "sugeri", "sugerido", "sugerida", "sugerir", "experimentei",
  "experimentar", "tentar", "tentarei", "gostei", "gostamos", "ajudar", "rapido", "responder",
  // Circunstância/pedido não é indicação de tarefa, descanso ou atividade.
  "durante", "minuto", "minutos", "preciso", "precisa", "precisamos", "precisava",
  "proximo", "proxima", "proximos", "proximas", "nessa", "nesse", "nessas", "nesses",
  "algo", "costumo", "costuma", "menos", "parte", "continuo", "continuar",
  "gosto", "gosta", "gostar", "gostou", "levar", "levei", "indo",
  "ajustar", "ajuste", "ajustes", "apoiar", "entender",
  // Pedido "como usar neste momento" não descreve condição da criança.
  "momento", "usar", "pela", "pelo",
]);

export function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * Reduz variações que a mãe escreve e o acervo não: plural, gênero e algumas
 * flexões verbais frequentes. Rústico de propósito — um stemmer de verdade
 * traria dependência nova para resolver um problema que três regras resolvem.
 */
function raiz(t: string): string {
  let r = t;
  if (r.length > 5) r = r.replace(/(ndo|ram|rem|va|ndo)$/, "");
  if (r.length > 4) r = r.replace(/(s|es)$/, "");
  if (r.length > 4) r = r.replace(/(a|o)$/, "");
  return r;
}

const RAIZES_VAZIAS = new Set([...VAZIAS].map(raiz));

/** Só a circunstância explicitamente atribuída ao cuidador é removida. */
function semSolidaoDoCuidador(relato: string): string {
  return relato.replace(
    /\b(?:(?:eu\s+)?(?:estou|estava|estarei|fico|fiquei|ficarei|vou(?:\s+estar)?|fui|irei|continuo(?:\s+indo)?|continuarei(?:\s+indo)?)|(?:a\s+)?(?:mae|pai|cuidadora?)(?:\s+(?:esta|estava|fica|ficou|vai))?)\s+sozinh[oa]\b/g,
    trecho => trecho.replace(/\bsozinh[oa]\b/g, " "),
  );
}

/**
 * Exclusões explícitas de uma hipótese não são sinal positivo dela. Não é um
 * analisador geral de negação: "não fala"/"não consegue iniciar" são queixas
 * legítimas e permanecem. Só retira a condição expressamente negada, até uma
 * fronteira de frase ou contraste, sem apagar o restante do relato.
 */
function semCondicoesNegadas(relato: string): string {
  return relato.replace(
    /\bnao\s+(?:(?:esta|estava|estao|estavam)\s+recus\w*|recus\w*|(?:ha|tem|teve|existe)\s+(?:isolamento|dificuldade|problema|conflito)\b|(?:e|era|foi)\s+(?:uma?\s+)?(?:recusa|falta|dificuldade|problema|isolamento)\b)[^.;,:!?]*?(?=[.;,:!?]|\bmas\b|\bporem\b|\be sim\b|$)/g,
    " ",
  );
}

/** Termos de conteúdo afirmados, sem repetição e já reduzidos à raiz. */
export function termosDoRelato(relato: string): string[] {
  const afirmado = semSolidaoDoCuidador(semCondicoesNegadas(normalizar(relato)))
    // Uma entrega escolar ou apontar um erro não descrevem gesto de pedido.
    .replace(/\b(?:apont\w*\s+(?:(?:um|uma|o|a)\s+)?(?:problema|erro)|entreg\w*\s+(?:(?:um|uma|o|a)\s+)?(?:tarefa|trabalho|relatorio))\b/g, " ")
    // Negação da forma comunicativa não é sua presença. Não apaga "não fala".
    .replace(/\bsem\s+(?:gest\w*|objet\w*)(?:\s+(?:ou|nem|e)\s+(?:gest\w*|objet\w*))?/g, " ")
    .replace(/\bnao\s+(?:(?:usa|faz)\s+gest\w*|apont\w*|entreg\w*(?:\s+(?:um|uma|o|a))?\s+objet\w*)\b/g, " ");
  const poucasPalavras = /\bpouc[ao]s?\s+palavr/.test(afirmado);
  const brutos = afirmado
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 4 && (!VAZIAS.has(t) || (poucasPalavras && /^pouc[ao]s?$/.test(t))));
  const vistos = new Set<string>();
  const out: string[] = [];
  const tarefaNoRelato = brutos.some(t => /^(?:taref|licao|dever|atividad|aprend|escrev|leitur)/.test(t));
  for (const [indice, t] of brutos.entries()) {
    // "Começou a chorar/falar" não evidencia dificuldade de começar tarefa.
    if (/^(?:comec|inici|arranc|partida)/.test(t)
      && (!tarefaNoRelato || /^(?:chor|fal|grit)/.test(brutos[indice + 1] ?? ""))) continue;
    const r = raiz(t);
    if (r.length < 3 || (RAIZES_VAZIAS.has(r) && !(poucasPalavras && /^pouc[ao]s?$/.test(t))) || vistos.has(r)) continue;
    vistos.add(r);
    out.push(r);
  }
  // Forma concreta de pedir já descrita no acervo como gesto. Não transforma
  // "levei pela mão" (ação do adulto) nem "apontou um problema" em comunicação.
  const conduzAdulto = /\b(?:pai|mae|adult[oa]|cuidador[ao]?)\s+(?:me\s+)?lev(?:a|ou|ava)\s+pela\s+mao\b/;
  const maoComoPedido = afirmado.split(/[.!?;\n]|\bmas\b|\bporem\b/).some(trecho => {
    if (/\bnao\s+(?:me\s+)?lev(?:a|ou|ava)\s+pela\s+mao\b/.test(trecho) || conduzAdulto.test(trecho)) return false;
    return /\bme\s+lev(?:a|ou|ava)\s+pela\s+mao\b/.test(trecho)
      || /\b(?:ela|ele|crianca|filh[oa])\s+lev(?:a|ou|ava)\s+pela\s+mao\b/.test(trecho);
  });
  if (maoComoPedido && !vistos.has("gest")) out.push("gest");
  return out;
}

/**
 * CONCEITOS DA KOLO — o vocabulário da mãe e o do acervo não são o mesmo.
 *
 * Descoberto medindo o caso A em 09/08/2026. A mãe escreve *"bate na irmã
 * quando é contrariada"*; a boa prática certa diz *"Explosões de raiva — bate,
 * grita"* e *"durante crises de raiva, agressão, transições, após recusas"*.
 * Só a palavra **bate** coincide — e um termo sozinho não passa a convergência,
 * então o conteúdo mais aderente do acervo pontuava ZERO.
 *
 * O problema não era o corte de candidatos (a BP estava na posição 17 de 75,
 * elegível): era a distância entre "contrariada" e "recusas".
 *
 * ⚠️ ISTO É DECISÃO EDITORIAL, não técnica. Cada grupo diz que duas palavras
 * significam a mesma coisa **para a Kolo** — e ampliar demais traz de volta o
 * falso positivo que o piso existe para barrar. Grupos pequenos, e só onde a
 * equivalência é evidente para quem lê.
 */
const CONCEITOS: ReadonlyArray<readonly string[]> = [
  // Bater, morder, empurrar: a família descreve o ato; o acervo costuma
  // escrever "agressão" ou "agressividade".
  ["bate", "bater", "batia", "morde", "morder", "agress", "chuta", "empurr", "belisc", "tapa"],
  // "Contrariar" quase nunca aparece no acervo — lá é "recusa", "negar", "não
  // pode", "frustração".
  ["contrari", "recus", "neg", "frustr", "nao pode", "recusas"],
  // Entrar na tarefa.
  // "Entrar na brincadeira" não é sinônimo de início de tarefa/transição.
  ["comec", "inici", "arranc", "partida"],
  // Permanecer nela.
  ["mant", "sustent", "termin", "conclu", "acab", "finaliz"],
  // Quem está do outro lado do conflito em casa.
  ["irma", "irmao", "irmaos", "irmas"],
  // Ler.
  // Palavra falada não autoriza conteúdo de alfabetização por si só.
  ["ler", "leitur", "silab", "decodific", "alfabetiz"],
  ["grit"],
  // Brincar/brincadeira descrevem a mesma atividade, não início de tarefa.
  ["brinc"],
  // Flexões do MESMO ato, sem equiparar apontar a entregar ou falar.
  ["apont"],
  ["entreg"],
  // Dormir.
  ["dorm", "sono", "adormec", "madrugad", "noturn"],
  // Modalidades distintas não são sinônimos só por serem sensoriais.
  ["barulh", "som", "sons", "ruid"],
  ["textur", "toqu"],
  ["cheir"],
  ["luz"],
];

/**
 * Expande um termo nos conceitos a que ele pertence. Termo sem conceito
 * continua valendo por si — a maior parte do vocabulário não precisa de mapa.
 */
function conceitosDe(termo: string): string[] {
  // O prefixo só expande uma família explicitamente declarada. O inverso
  // transformava "chei" (cheio) em "cheir" e depois em sons/texturas.
  const grupos = CONCEITOS.filter((g) => g.some((p) => termo.startsWith(p)));
  return grupos.length ? grupos.map((g) => `#${g[0]}`) : [termo];
}

/**
 * O termo aparece como palavra da mesma raiz ou família editorial explícita?
 *
 * `includes` puro não serve, e o caso negativo provou: "porta" vira o radical
 * "port", que casa dentro de **importante**, portanto, suporte, oportunidade.
 * Num relato sobre bater a porta, isso fazia subir conteúdo de crise emocional
 * por causa da palavra "importante" no meio do texto.
 *
 * Palavras comuns comparam raízes dos dois lados: "compr" não é
 * "compreender". Só famílias editoriais mantêm prefixo para flexões como
 * "dorm" → dormir/dorme/dormindo, com fronteira e limite de radicais curtos.
 */
type CampoTokenizado = { palavras: string[]; raizes: ReadonlySet<string> };

function apareceComoPalavra(campo: CampoTokenizado, termo: string, familiaExplicita = false): boolean {
  if (termo.length < 3) return false;
  if (!familiaExplicita) return campo.raizes.has(termo);
  return campo.palavras.some(palavra => {
    // Radicais prefixais só nos conceitos editoriais, nunca para toda palavra:
    // compra/compreender não são a mesma família. "som" continua fechado.
    return palavra.startsWith(termo) && (termo.length > 3 || ["", "s", "es"].includes(palavra.slice(termo.length)));
  });
}

/** Um campo satisfaz o conceito se qualquer palavra do grupo aparecer nele. */
function campoTem(campo: CampoTokenizado, chave: string): boolean {
  if (!chave.startsWith("#")) return apareceComoPalavra(campo, chave);
  const grupo = CONCEITOS.find((g) => `#${g[0]}` === chave);
  return grupo ? grupo.some((p) => apareceComoPalavra(campo, p, true)) : false;
}

/** Peso de cada campo. Título e "quando usar" dizem do que a BP trata. */
const PESO_CAMPO = { titulo: 5, quando: 4, tags: 3, corpo: 2 } as const;

function campos(item: ItemRankeavel) {
  const lista = (v: unknown) => (Array.isArray(v) ? v.map(String).join(" ") : "");
  return [
    [normalizar(item.titulo ?? ""), PESO_CAMPO.titulo],
    [normalizar(item.quando_usar ?? ""), PESO_CAMPO.quando],
    [normalizar(lista(item.tags)), PESO_CAMPO.tags],
    [normalizar(`${item.versao_conversa ?? ""} ${lista(item.passos_praticos)}`), PESO_CAMPO.corpo],
  ] as const;
}

/**
 * Abaixo disto o ranking não interfere.
 *
 * Calibrado contra os casos NEGATIVOS de 09/08/2026, não escolhido no papel.
 * Com piso 8, "ele bate a porta quando sai do quarto" subia um conteúdo sobre
 * MEDO — porque "porta" e "quarto" convergiam num texto que fala de outra
 * coisa. Dois termos fracos convergindo é ruído; o piso precisa exigir mais do
 * que a soma mínima. Em 10, o falso positivo cai e os casos que melhoraram de
 * verdade (12 e 25 pontos) continuam passando.
 */
export const PISO_ADERENCIA = 10;

/** Primeiro teste não é a etapa de uma mesma mudança já feita. */
function etapaJaExperimentada(item: ItemRankeavel, relato?: string): boolean {
  const titulo = normalizar(item.titulo ?? "");
  if (!relato || !/\bprimeir[oa]\s+(?:teste|tentativa)\b/.test(titulo)) return false;
  const indicacao = normalizar(`${item.titulo ?? ""} ${item.quando_usar ?? ""} ${item.versao_conversa ?? ""}`);
  const contextos = [...titulo.matchAll(/\b(?:no|na|em)\s+([a-z0-9]+)/g)]
    .map(m => m[1]).filter(t => !/^(?:primeir|um\b|uma\b)/.test(t));
  // Ações ambientais presentes na própria fonte; aviso sem efeito não é uma delas.
  const acoes = ["horario", "ambiente", "barulh", "luz", "estimul"].filter(a => indicacao.includes(a));
  return normalizar(relato).split(/[.!?;\n]/).some(trecho => {
    if (/\b(?:nao|nunca)\s+(?:fiz|fizemos|testei|testamos|experimentei|experimentamos|fui|fomos)\b/.test(trecho)) return false;
    if (contextos.length && !contextos.some(c => new RegExp(`\\b${c}\\b`).test(trecho))) return false;
    return /\b(?:fiz|fizemos|testei|testamos|experimentei|experimentamos|fui|fomos)\b/.test(trecho)
      && acoes.some(a => new RegExp(`\\b${a}`).test(trecho));
  });
}

/** A palavra brincadeira não substitui participantes/condição da indicação. */
function bloqueiosDeSujeito(item: ItemRankeavel, relato?: string): string[] {
  if (!relato) return [];
  const quando = normalizar(item.quando_usar ?? "");
  if (!/\b(?:pares|recreio|grupo)\b/.test(quando)) return [];
  const cena = semSolidaoDoCuidador(semCondicoesNegadas(normalizar(relato)));
  const temPares = /\b(?:pares|coleg\w*|amig\w*|irma(?:o|os|s)?|grupo|recreio)\b|\boutr[ao]s?\s+crianc/.test(cena);
  if (!temPares) return ["contexto_de_pares_nao_relatado"];
  if (/isolament|dificuldad|conflit/.test(quando)
    && !/\b(?:sozinh[oa]|isol\w*|dific\w*|conflit\w*)\b|\bnao\s+(?:consegue|entra|brinca|participa)\b/.test(cena)) {
    return ["dificuldade_com_pares_nao_relatada"];
  }
  return [];
}

/** Brincar em casa não demonstra fim/mudança de atividade. */
function bloqueiosDeObjetivo(item: ItemRankeavel, relato?: string): string[] {
  // A transição precisa ser o assunto da unidade, não um contexto secundário
  // numa indicação de exploração sensorial, por exemplo.
  if (!relato || !/\btransic\w*/.test(normalizar(item.titulo ?? ""))) return [];
  const cena = normalizar(relato).replace(/\b(?:nao\s+(?:ha|houve|e)|sem)\s+(?:uma\s+)?transic\w*/g, " ");
  const evento = /\btransic\w*\b/.test(cena)
    || /\b(?:fim|final)\s+d[ao]\s+(?:brinc\w*|atividad\w*)\b/.test(cena)
    || /\b(?:termin\w*|acab\w*|encerr\w*|parar)\s+(?:(?:a|o|uma|um|de)\s+)?(?:brinc\w*|atividad\w*)\b/.test(cena)
    || /\b(?:muda\w*|troc\w*)\s+(?:de\s+)?atividad\w*\b/.test(cena)
    || /\b(?:entrar|entrada|sair|saida)\s+(?:de|da|do|na|no)\s+(?:casa|escola|carro|mercado)\b/.test(cena);
  return evento ? [] : ["objetivo_de_transicao_nao_relatado"];
}

export function pontuarItem(item: ItemRankeavel, termos: readonly string[], relato?: string): Aderencia {
  if (termos.length === 0) return { id: item.id, pontos: 0, termos: [], ancoras: [], convergencia: false };
  let pontos = 0;
  const achados = new Set<string>();
  const ancoras = new Set<string>();
  let convergencia = false;
  const porCampo = { titulo: [] as string[], quando: [] as string[], tags: [] as string[], corpo: [] as string[] };
  let convergenciaIndicacao = false;
  // Conceitos, não palavras: a convergência conta ideias distintas, senão
  // "bate" e "bater" no mesmo texto passariam por duas evidências.
  const chaves = [...new Set(termos.flatMap(conceitosDe))];

  for (const [texto, peso] of campos(item)) {
    if (!texto) continue;
    // Tokenize cada campo uma vez, não uma vez por termo/candidato.
    const palavras = texto.match(/[a-z0-9]+/g) ?? [];
    const campo = { palavras, raizes: new Set(palavras.map(raiz)) };
    const noCampo: string[] = [];
    for (const t of chaves) {
      if (campoTem(campo, t)) {
        noCampo.push(t);
        achados.add(t);
        // Tag de domínio (ex.: fala/brincar) não descreve sozinha a situação.
        if (peso === PESO_CAMPO.titulo || peso === PESO_CAMPO.quando) ancoras.add(t);
      }
    }
    pontos += noCampo.length * peso;
    const nome = peso === PESO_CAMPO.titulo ? "titulo" : peso === PESO_CAMPO.quando ? "quando" : peso === PESO_CAMPO.tags ? "tags" : "corpo";
    porCampo[nome] = noCampo;
    if ((nome === "titulo" || nome === "quando") && noCampo.length >= 2) convergenciaIndicacao = true;
    // CONVERGÊNCIA: dois termos distintos no MESMO campo é o que separa
    // "bate na irmã" de "bate a porta". O bônus é deliberadamente grande.
    if (noCampo.length >= 2) {
      convergencia = true;
      pontos += peso * (noCampo.length - 1) * 2;
    }
  }

  // UM TERMO SOZINHO NÃO SUSTENTA ESCOLHA — e zera, não é aparado.
  //
  // A versão anterior fazia `Math.min(pontos, PISO - 1)`, o que amarrava esta
  // regra ao valor do piso: com piso 0 a pontuação virava −1 e a sabotagem do
  // piso passava despercebida. Duas regras independentes não podem depender
  // uma da outra — foi o teste de sabotagem que expôs isso, não a leitura.
  //
  // Zerar também é mais honesto: uma palavra repetida em quatro campos somaria
  // 14 pontos e passaria o piso sem que houvesse convergência nenhuma.
  // Um objetivo curto também pode ser corroborado por título E indicação;
  // exemplo: fala em ambos, e a brincadeira como meio descrita no corpo.
  convergenciaIndicacao ||= porCampo.titulo.some(t => porCampo.quando.includes(t));
  const bloqueios: string[] = [...bloqueiosDeSujeito(item, relato), ...bloqueiosDeObjetivo(item, relato)];
  if (!convergenciaIndicacao) bloqueios.push("sem_convergencia_na_indicacao");
  if (etapaJaExperimentada(item, relato)) bloqueios.push("primeira_etapa_ja_experimentada");
  if (achados.size < 2) return { id: item.id, pontos: 0, termos: [...achados], ancoras: [...ancoras], convergencia: false, porCampo, convergenciaIndicacao, bloqueios };

  return { id: item.id, pontos, termos: [...achados], ancoras: [...ancoras], convergencia, porCampo, convergenciaIndicacao, bloqueios };
}

/** Peso sem evidência do assunto nos metadados não basta para oferecer a BP. */
export function aderenciaSuficiente(a: Aderencia): boolean {
  return a.pontos >= PISO_ADERENCIA && a.ancoras.length > 0 && a.convergencia && !a.bloqueios?.length;
}

export type ResultadoRanking<T> = {
  /** Na ordem final. */
  itens: T[];
  /** Por id, para o rastro: quanto pontuou e por quais termos. */
  aderencias: Map<string, Aderencia>;
  /** O ranking chegou a interferir, ou a ordem é a de antes? */
  interferiu: boolean;
};

/**
 * Reordena o conjunto ELEGÍVEL pela aderência ao relato.
 *
 * Estável: quem empata mantém a ordem que já tinha. Sem relato, ou com
 * aderência abaixo do piso em todo mundo, devolve exatamente a lista original
 * — a abstenção é o comportamento correto quando não há sinal.
 */
export function ordenarPorAderencia<T extends ItemRankeavel>(
  itens: readonly T[],
  relato: string | null | undefined,
): ResultadoRanking<T> {
  const aderencias = new Map<string, Aderencia>();
  const termos = relato ? termosDoRelato(relato) : [];
  if (termos.length === 0 || itens.length === 0) {
    return { itens: [...itens], aderencias, interferiu: false };
  }

  const comPeso = itens.map((item, i) => {
    const a = pontuarItem(item, termos, relato ?? undefined);
    aderencias.set(item.id, a);
    return { item, a, i };
  });

  const algumAcima = comPeso.some((x) => aderenciaSuficiente(x.a));
  if (!algumAcima) return { itens: [...itens], aderencias, interferiu: false };

  const ordenado = [...comPeso].sort((x, y) => {
    const px = aderenciaSuficiente(x.a) ? x.a.pontos : 0;
    const py = aderenciaSuficiente(y.a) ? y.a.pontos : 0;
    return py - px || x.i - y.i;
  });

  return {
    itens: ordenado.map((x) => x.item),
    aderencias,
    interferiu: ordenado.some((x, i) => x.i !== i),
  };
}
