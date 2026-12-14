import type { TipoTurnoDemo } from "./sugestoes";

export type ProblemaFormatoDemo =
  | "resposta_acima_300_palavras"
  | "paragrafo_acima_100_palavras"
  | "resposta_sem_titulo"
  | "resposta_sem_respiro";

const palavras = (texto: string) => texto.trim().split(/\s+/u).filter(Boolean);

function blocosDeProsa(texto: string): string[] {
  return texto
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/u)
    .map((bloco) => bloco.trim())
    .filter(Boolean)
    .filter((bloco) => !bloco.split("\n").every((linha) => /^\s*(?:[-*•]|\d+[.)])\s+/u.test(linha)));
}

export function problemasFormatoRespostaDemo(
  texto: string,
  tipo: TipoTurnoDemo,
): ProblemaFormatoDemo[] {
  if (tipo === "investigacao" || tipo === "quero_tudo") return [];

  const total = palavras(texto).length;
  const blocos = texto.replace(/\r\n/g, "\n").split(/\n\s*\n/u).filter((b) => b.trim());
  const maiorParagrafo = Math.max(0, ...blocosDeProsa(texto).map((b) => palavras(b).length));
  const temTitulo = /(?:^|\n)\s*(?:#{1,3}\s+\S|\*\*[^*\n]{3,80}\*\*)/u.test(texto);
  const problemas: ProblemaFormatoDemo[] = [];

  if (total > 300) problemas.push("resposta_acima_300_palavras");
  if (maiorParagrafo > 100) problemas.push("paragrafo_acima_100_palavras");
  if (total > 100 && !temTitulo) problemas.push("resposta_sem_titulo");
  if (total > 150 && blocos.length < 3) problemas.push("resposta_sem_respiro");
  return problemas;
}

export function instrucaoReformularFormatoDemo(problemas: ProblemaFormatoDemo[]): string {
  return `<reformular_formato_demo>
A resposta anterior foi rejeitada somente pelo formato editorial: ${problemas.join(", ")}.
Reescreva preservando o ensinamento, a personalização, os limites de segurança e as falas úteis, sem mencionar esta revisão.
- Resposta comum: 160 a 240 palavras; nunca ultrapasse 300. Somente "Quero tudo" pode ser longo.
- Abra com uma leitura curta da cena. Em seguida use um título curto em **negrito**.
- Separe cada ideia com linha em branco. Nenhum parágrafo pode passar de 80 palavras.
- Se houver sequência, use 2 a 4 passos numerados com chamada curta em **negrito**.
- Entregue uma ideia central, uma fala literal e o que observar. Não repita a mesma orientação.
- Não acrescente menu, pergunta de avaliação, nova brincadeira nem novo encaminhamento.
Retorne o mesmo JSON exigido pelo turno.
</reformular_formato_demo>`;
}

/** Preserva as palavras e apenas abre espaço quando ainda vier um parágrafo grande. */
export function arejarRespostaDemo(texto: string): string {
  return texto
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/u)
    .flatMap((bloco) => {
      const limpo = bloco.trim();
      if (!limpo || palavras(limpo).length <= 80 || /^(?:[-*•]|\d+[.)])\s+/u.test(limpo)) return [limpo];
      const frases = limpo.split(/(?<=[.!?])\s+/u);
      if (frases.length < 2) return [limpo];
      const grupos: string[] = [];
      let atual = "";
      for (const frase of frases) {
        const candidata = atual ? `${atual} ${frase}` : frase;
        if (atual && palavras(candidata).length > 70) {
          grupos.push(atual);
          atual = frase;
        } else atual = candidata;
      }
      if (atual) grupos.push(atual);
      return grupos;
    })
    .filter(Boolean)
    .join("\n\n");
}

/**
 * Título, respiro e comprimento de parágrafo são defeitos mecânicos. Corrigi-los
 * localmente evita uma segunda chamada ao modelo sem resumir nem trocar o
 * ensinamento. Só o excesso total de palavras continua exigindo reescrita.
 */
export function repararFormatoMecanicoDemo(
  resposta: string,
  tipoTurno: TipoTurnoDemo,
): string {
  if (tipoTurno === "investigacao" || tipoTurno === "quero_tudo") return resposta.trim();
  const problemas = problemasFormatoRespostaDemo(resposta, tipoTurno);
  let reparada = problemas.some((problema) => problema === "paragrafo_acima_100_palavras" || problema === "resposta_sem_respiro")
    ? arejarRespostaDemo(resposta)
    : resposta.trim();
  if (problemas.includes("resposta_sem_titulo")) {
    reparada = `**Um caminho para testar**\n\n${reparada}`;
  }
  return reparada.trim();
}
