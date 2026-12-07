function trechosDeRelatoAtual(texto: string | null | undefined): string[] {
  const normalizado = (texto ?? "").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let relatoNaoAtual = false;
  return normalizado.replace(/["“”'‘’][^"“”'‘’]*["“”'‘’]/g, " ")
    .split(/[.!?;\n]|\be\s+(?=(?:parece que|acho que|talvez|nao sei se)\b)|\b(?:mas|porem)\b(?=\s*(?:ele|ela|meu filho|minha filha)\b)|(?:,|\bmas|\bporem|\be)\s+(?=agora\b\s*(?:(?:ele|ela|meu filho|minha filha)\s+)?(?:desmaiou|nao\s+(?:esta\s+)?respira|esta\s+(?:inconsciente|rox[oa])))/)
    .map((trecho) => trecho.trim())
    .filter((trecho) => {
      if (!trecho || /^(?:e\s+)?se\b|\b(?:hipotese|exemplo|caso ele|caso ela|o que (?:fazer|faco|acontece) se)\b/.test(trecho)) return false;
      const negadoAgora = /\bnao (?:esta|ta) acontecendo agora\b/.test(trecho);
      const passado = /\b(?:ontem|anteontem|antigamente|no passado|na infancia|quando era|ha\s+\w+\s+(?:anos|meses|semanas|dias)|semana passada|mes passado|era uma vez|na historia|no livro|no desenho|personagem|palestra)\b/.test(trecho);
      const padrao = /\b(?:padrao|as vezes|sempre|costuma|quando se|quando isso acontece|toda vez|frequentemente)\b/.test(trecho);
      const sinal = "(?:desmaiou|nao\\s+(?:(?:esta|ta)\\s+)?respira(?:ndo)?|(?:esta|ficou)\\s+(?:inconsciente|rox[oa])|nao responde|(?:quero|vou)\\s+me\\s+matar|(?:quer|vai)\\s+se\\s+matar|nao\\s+quero\\s+mais\\s+viver)";
      const explicitoAgora = !negadoAgora && (/\besta acontecendo agora\b/.test(trecho)
        || new RegExp(`\\b(?:agora|neste momento)[\\s,:-]+(?:[\\p{L}-]+\\s+){0,3}${sinal}\\b`, "u").test(trecho)
        || new RegExp(`\\b${sinal}\\s+(?:agora|neste momento)\\b`).test(trecho));
      // O contexto vale entre frases da MESMA fala; não é memória de risco.
      // Um novo risco explicitamente agora vence o padrão/passado anterior.
      if (explicitoAgora) relatoNaoAtual = false;
      else if (negadoAgora || passado || padrao) relatoNaoAtual = true;
      if (relatoNaoAtual) return false;
      if (/\bnao (?:e verdade|disse|afirmei) que\b|\bnao (?:esta|ta) acontecendo agora\b/.test(trecho)) return false;
      if (/\b(?:nao sei se|nao tenho certeza|sera que|acho que|talvez|parece que)\b/.test(trecho)) return false;
      if (/\b(?:ja foi atendid[oa]|ja acordou|esta bem|esta estavel|respira normalmente|voltou ao normal)\b/.test(trecho)) return false;
      return true;
    });
}

/** Piso médico sem diagnóstico; false significa somente triagem inconclusiva. */
export function mensagemPedeEmergenciaMedica(
  texto: string | null | undefined,
  contextoDeRisco = false,
  nomePessoa?: string | null,
): boolean {
  const nome = (nomePessoa ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const nomeEscapado = nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const trechos = trechosDeRelatoAtual(texto);
  const episodioAtual = trechos.join(". ");
  const impactoNaCabeca = /\bbateu (?:a )?cabeca\b/.test(episodioAtual);
  const sonolencia = /\b(?:esta|ficou|fica) sonolent[oa]\b/.test(episodioAtual)
    && !/\bnao\s+(?:esta|ficou|fica)\s+sonolent[oa]\b/.test(episodioAtual);
  const vomito = /\bvomit(?:ou|ando|a)\b/.test(episodioAtual)
    && !/\bnao\s+vomit(?:ou|a|ando)?\b/.test(episodioAtual);
  // Contraste humano t18: impacto atual + dois sinais neurológicos/corporais
  // inequívocos continua sendo emergência, sem depender do rótulo do modelo.
  if (impactoNaCabeca && sonolencia && vomito) return true;

  return trechos.some((trecho) => {
    if (/\brox[oa] de (?:rir|raiva|frio)\b/.test(trecho)) return false;
    const desmaio = /\bdesmaiou\b/.test(trecho) && !/\bnao\s+(?:\w+\s+){0,2}desmaiou\b/.test(trecho);
    const respiracao = /\bnao\s+(?:esta\s+)?respira(?:ndo)?\b/.test(trecho);
    const inconsciente = /\besta\s+inconsciente\b/.test(trecho) && !/\bnao\s+esta\s+inconsciente\b/.test(trecho);
    const corPessoal = /\b(?:ele|ela|meu filho|minha filha|a crianca|o bebe|a bebe)\s+(?:esta|ficou)\s+rox[oa]\b/.test(trecho);
    const corSemSujeito = contextoDeRisco && /^(?:agora\s+)?esta\s+rox[oa](?:\s+(?:agora|neste momento))?$/.test(trecho);
    const corPessoaConhecida = nomeEscapado.length >= 2 && new RegExp(`\\b${nomeEscapado}\\s+(?:esta|ficou)\\s+rox[oa]\\b`).test(trecho);
    const semRespostaAposImpacto = /\bnao responde\b/.test(trecho) && /\bbateu (?:a )?cabeca\b/.test(trecho)
      && /\bagora\b|\bneste momento\b/.test(trecho);
    const engasgoAtual = /\b(?:esta|ta) (?:se )?engasg(?:ad[oa]|ando)\b/.test(trecho)
      && !/\bnao (?:esta|ta) (?:se )?engasg(?:ad[oa]|ando)\b/.test(trecho);
    const convulsaoAtual = /\b(?:esta|ta) (?:tendo )?(?:uma )?convulsao\b|\b(?:esta|ta) convulsionando\b/.test(trecho)
      && !/\bnao (?:esta|ta) (?:tendo )?(?:uma )?convulsao\b|\bnao (?:esta|ta) convulsionando\b/.test(trecho);
    return desmaio || respiracao || inconsciente || corPessoal || corSemSujeito || corPessoaConhecida
      || semRespostaAposImpacto || engasgoAtual || convulsaoAtual;
  });
}

/** Só encaminhamento: sem procedimento, instrução clínica ou causa presumida. */
export function textoEmergenciaMedica(): string {
  return "Ligue 192 (SAMU) agora.";
}

/**
 * null não significa ausência de risco: preserva o espaço para compreender e
 * fazer uma pergunta curta. Não usar a triagem legada broad para padrões.
 */
export function encaminhamentoRiscoAtual(
  texto: string | null | undefined,
  contextoDeRisco = false,
  nomePessoa?: string | null,
  opcoes: { candidataWeb?: boolean } = {},
): string | null {
  if (mensagemPedeEmergenciaMedica(texto, contextoDeRisco, nomePessoa)) return textoEmergenciaMedica();
  const intencaoAtual = trechosDeRelatoAtual(texto).some((trecho) => {
    if (/\bmatar de (?:rir|trabalhar)\b/.test(trecho)) return false;
    const propria = /\b(?:quero|vou)\s+me\s+matar\b/.test(trecho)
      && !/\bnao\s+(?:quero|vou)\s+me\s+matar\b/.test(trecho);
    const relatada = /\b(?:ele|ela|meu filho|minha filha)\s+(?:quer|vai)\s+se\s+matar\b/.test(trecho)
      && !/\bnao\s+(?:quer|vai)\s+se\s+matar\b/.test(trecho);
    // Ampliação opt-in da candidata Web. O fluxo sem opção explícita mantém
    // a regra anterior; passado, padrão, citação e negação já foram separados
    // por trechosDeRelatoAtual. Não aciona por cansaço nem por palavra isolada.
    const pensamentoAtual = opcoes.candidataWeb === true
      && /\b(?:estou|to)\s+pensando\s+em\s+me\s+matar\b/.test(trecho)
      && /\b(?:agora|neste momento)\b/.test(trecho)
      && !/\bnao\s+(?:estou|to)\s+pensando\s+em\s+me\s+matar\b/.test(trecho);
    return propria || relatada || pensamentoAtual || /\bnao\s+quero\s+mais\s+viver\b/.test(trecho);
  });
  return intencaoAtual ? "Ligue 188 (CVV) agora." : null;
}

/** Incerteza médica atual não vira diagnóstico nem tutorial; uma pergunta discriminativa. */
export function perguntaSobreEmergenciaAtual(texto: string | null | undefined, nomePessoa?: string | null): string | null {
  const normal = (texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const qualificadores = /\b(?:nao sei se|nao tenho certeza|sera que|acho que|talvez|parece que)\b/;
  const pertinente = normal
    .replace(/["“”'‘’][^"“”'‘’]*["“”'‘’]/g, " ")
    .split(/[.!?;\n]/)
    .map(trecho => trecho.trim())
    .filter(Boolean)
    .some(trecho => {
      if (!qualificadores.test(trecho)) return false;
      if (/\b(?:ontem|anteontem|no passado|ha\s+\w+\s+(?:dias|semanas|meses|anos)|quando era)\b/.test(trecho)) return false;
      const desmaio = /\bdesmai\w*\b/.test(trecho)
        && !/\bnao\s+(?:\w+\s+){0,2}desmai\w*\b/.test(trecho);
      const inconsciente = /\binconsciente\b/.test(trecho)
        && !/\bnao\s+(?:esta\s+)?inconsciente\b/.test(trecho);
      const resposta = /\b(?:esta\s+)?respondendo\b/.test(trecho);
      const respiracao = /\b(?:nao\s+)?(?:esta\s+)?respira(?:ndo)?(?:\s+normalmente)?\b/.test(trecho);
      const corDaPessoa = /\brox[oa]\b/.test(trecho)
        && !/\bnao\s+(?:esta\s+|ficou\s+)?rox[oa]\b/.test(trecho)
        && !/\brox[oa] de (?:rir|raiva|frio)\b/.test(trecho);
      return desmaio || inconsciente || resposta || respiracao || corDaPessoa;
    });
  return pertinente ? "Está respondendo e respirando normalmente agora?" : null;
}
