/**
 * Idade dita pela família na conversa prevalece sobre o cadastro.
 *
 * O perfil pode estar desatualizado ou ter sido preenchido errado. Quando a
 * mãe afirma a idade ("A Manu tem 4 anos"), a orientação usa essa idade
 * imediatamente. O cadastro continua existindo; atualizá-lo é oferta, nunca
 * condição para ajudar.
 */

const IDADE_MAXIMA = 120;

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

function primeiroNome(nome: string | null | undefined): string | null {
  const bruto = nome?.trim();
  if (!bruto) return null;
  return normalizar(bruto.split(/\s+/)[0] ?? bruto);
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function idadeValida(valor: number): boolean {
  return Number.isInteger(valor) && valor >= 0 && valor <= IDADE_MAXIMA;
}

function trechoAnteriorSuspeito(textoNormalizado: string, indice: number): boolean {
  const antes = textoNormalizado.slice(Math.max(0, indice - 24), indice);
  return /\b(?:ha|faz|daqui(?:\s+a)?|quando(?:\s+\w+){0,3}|tinha|quase|aproximadamente|por volta(?:\s+de)?|acho(?:\s+que)?|talvez|nao)\s*$/.test(
    antes,
  );
}

function idadeNoTrecho(texto: string, padrao: RegExp): number | null {
  const normal = normalizar(texto);
  let ultima: number | null = null;
  for (const match of normal.matchAll(padrao)) {
    const idade = Number(match[1] ?? match[2]);
    const indice = match.index ?? 0;
    if (!idadeValida(idade)) continue;
    if (trechoAnteriorSuspeito(normal, indice)) continue;
    ultima = idade;
  }
  return ultima;
}

/**
 * Última idade explícita da pessoa em foco. Confirmações curtas
 * ("A Manu tem 4 anos.") contam. "Há 4 anos" e idade de outra pessoa não.
 */
export function idadeDeclaradaNaConversa(params: {
  textos: readonly string[];
  nome?: string | null;
}): number | null {
  const nome = primeiroNome(params.nome);
  let ultima: number | null = null;

  for (const texto of params.textos) {
    if (!texto?.trim()) continue;

    if (nome) {
      const comNome = idadeNoTrecho(
        texto,
        new RegExp(
          String.raw`\b(?:a|o)?\s*${escaparRegex(nome)}\s+tem\s+(\d{1,3})\s+anos\b`,
          "giu",
        ),
      );
      if (comNome != null) {
        ultima = comNome;
        continue;
      }
      const outro = normalizar(texto).match(
        /\b(?:a|o)\s+([\p{L}'-]+)\s+tem\s+\d{1,3}\s+anos\b/u,
      );
      if (outro && outro[1] !== nome) continue;
    }

    const comPronome = idadeNoTrecho(
      texto,
      /\b(?:ele|ela)\s+tem\s+(\d{1,3})\s+anos\b/giu,
    );
    if (comPronome != null) {
      ultima = comPronome;
      continue;
    }

    const temAnos = idadeNoTrecho(texto, /\btem\s+(\d{1,3})\s+anos\b/giu);
    if (temAnos != null) {
      ultima = temAnos;
      continue;
    }

    const soIdade = normalizar(texto).trim();
    const confirmacao = soIdade.match(
      /^(?:(?:a|o)\s+)?(?:[\p{L}'-]+\s+)?(?:tem\s+)?(\d{1,3})\s+anos\.?$/u,
    );
    if (confirmacao) {
      const idade = Number(confirmacao[1]);
      if (idadeValida(idade)) ultima = idade;
    }
  }

  return ultima;
}

export function idadeEfetivaDaConversa(
  idadePerfil: number | null,
  idadeDeclarada: number | null,
): number | null {
  return idadeDeclarada ?? idadePerfil;
}

export function notaIdadeDaConversa(params: {
  nome: string;
  idadeEfetiva: number | null;
  idadePerfil: number | null;
}): string | null {
  if (
    params.idadeEfetiva == null ||
    params.idadePerfil == null ||
    params.idadeEfetiva === params.idadePerfil
  ) {
    return null;
  }
  return `idade_na_conversa: a família afirmou que ${params.nome} tem ${params.idadeEfetiva} anos. Use ${params.idadeEfetiva} anos AGORA para orientar, com linguagem e exemplos dessa idade. Não recuse, não adie e não bloqueie a orientação por causa da idade cadastrada (${params.idadePerfil} anos). No máximo, ofereça em uma frase atualizar o perfil depois, sem transformar isso em pergunta obrigatória.`;
}
