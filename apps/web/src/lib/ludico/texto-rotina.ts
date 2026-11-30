/**
 * O TEXTO QUE A MÃE ESCREVEU VIRA PASSOS.
 *
 * Ela vai colar um bloco — foi o que aconteceu em todos os testes reais:
 * "café, escola, almoço, brincar, banho". Quebra por linha e, quando a linha
 * tem vírgulas, por vírgula. Ponto final não separa: "vou de carro até o
 * dentista." é um passo só.
 */
export function passosDoTexto(texto: string): string[] {
  const passos: string[] = [];
  for (const linha of (texto ?? "").split(/\r?\n/)) {
    const l = linha.trim();
    if (!l) continue;
    // Vírgula só separa quando há mais de uma — "almoço, depois banho" é um
    // passo; "café, escola, almoço" são três.
    const partes = (l.match(/,/g) ?? []).length >= 2 ? l.split(",") : [l];
    for (const p of partes) {
      const t = p
        .trim()
        // numeração que ela pode ter colado junto ("1.", "1)", "- ")
        .replace(/^\s*(\d{1,2}\s*[.)-]|[-•–])\s*/, "")
        .trim();
      if (t) passos.push(t.slice(0, 120));
    }
  }
  return passos;
}

/**
 * UM NOME PRA ROTINA quando a mãe deixou em branco.
 *
 * Sem modelo e sem inventar contexto: usa o primeiro e o último passo, que é o
 * que ela mesma escreveu. "Estou em casa → Volto para casa" vira
 * "Estou em casa até Volto para casa" — literal, e nunca uma história que
 * ninguém contou.
 */
export function nomeAPartirDosPassos(passos: string[]): string {
  const primeiro = passos[0]?.trim();
  const ultimo = passos[passos.length - 1]?.trim();
  if (!primeiro) return "Minha rotina";
  if (!ultimo || ultimo === primeiro) return primeiro.slice(0, 60);
  return `${primeiro} até ${ultimo}`.slice(0, 60);
}
