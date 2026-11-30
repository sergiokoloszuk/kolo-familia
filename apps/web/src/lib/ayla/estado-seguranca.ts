import type { SupabaseClient } from "@supabase/supabase-js";
import { getAylaAnthropicClient, AYLA_MODEL } from "./anthropic";

/**
 * QUANDO A SEGURANÇA FICA ABERTA ENTRE UMA MENSAGEM E A SEGUINTE.
 *
 * Caso real (03/08/2026). Uma mãe relatou que a filha de 13 anos tinha tentado
 * suicídio e voltado a usar substância. A Ayla acertou o primeiro turno: parou
 * tudo, disse que era emergência de saúde, mandou avisar o especialista HOJE,
 * apontou o CAPS e o SAMU 192.
 *
 * E aí voltou a ser uma conversa comum.
 *
 * Cinco minutos depois estava organizando a rotina da casa em blocos. As 13
 * mensagens seguintes saíram todas com `tipo = "resposta_registro"` — o mesmo
 * tipo de qualquer conversa. SAMU e CAPS apareceram UMA vez e nunca mais.
 *
 * A causa não era o prompt: o PISO estava certo e foi obedecido. A causa é que
 * NÃO EXISTIA ESTADO. Cada mensagem reentrava no orquestrador do zero, e o
 * julgamento era feito só sobre o turno atual.
 *
 * Aqui o estado é INFERIDO DO HISTÓRICO, como `rotinaConversaPendente` já fazia
 * pra rotina — sem tabela nova, sem coluna nova, sem uma segunda Ayla. O que
 * marca é o `tipo` da mensagem que sai.
 */

/**
 * JANELA: 12 HORAS.
 *
 * Por quê não menos: a conversa da Adelly durou 35 minutos em fragmentos, e o
 * histórico que vai pro modelo são 6 turnos — nessa conversa, uns 4 minutos.
 * Qualquer janela curta perde a crise no meio dela mesma.
 *
 * Por quê não mais: uma situação de risco que passou de um dia é outra
 * conversa, e manter o bloqueio de artefatos indefinidamente puniria a família
 * pelo pior dia dela. Depois de 12h o estado não some em silêncio — o próximo
 * contato CHECA como ficou (ver `precisaChecar`), e só então libera o fluxo.
 */
const JANELA_MS = 12 * 60 * 60 * 1000;

/** Depois disto, mesmo aberto, o estado vira "cheque antes de liberar". */
const CHECAGEM_APOS_MS = 6 * 60 * 60 * 1000;

export type EstadoSeguranca = {
  /** Há situação de risco aberta. Bloqueia artefatos e prioriza a condução. */
  aberta: boolean;
  /** Quando a segurança foi acionada. */
  desde: string | null;
  /** Passou tempo demais: o próximo turno confirma antes de liberar. */
  precisaChecar: boolean;
};

const FECHADO: EstadoSeguranca = { aberta: false, desde: null, precisaChecar: false };

/**
 * O ATO DE ORIENTAR EMERGÊNCIA — é isto que a resposta faz quando o PISO
 * aciona. Determinístico de propósito: não é o gatilho sozinho (menção
 * histórica também cita CVV), é a primeira das duas condições.
 */
export function respostaOrientouEmergencia(texto: string): boolean {
  const t = (texto ?? "").toLowerCase();
  return (
    /\bcvv\b|\b188\b/.test(t) ||
    /\bsamu\b|\b192\b/.test(t) ||
    /\bcaps\b/.test(t) ||
    /pronto.?socorro|emerg[êe]ncia (m[ée]dica|de sa[úu]de)/.test(t)
  );
}

/**
 * TRIAGEM NA ENTRADA — só para quem o gate de acesso vai barrar.
 *
 * ⚠️ POR QUE ISTO PRECISOU EXISTIR (PEND-071, 15/08/2026). A detecção normal de
 * risco é EMERGENTE: `respostaOrientouEmergencia` olha a RESPOSTA já gerada, e
 * `riscoEhAtual` só roda depois dela. Isso funciona para quem tem acesso — e não
 * alcança quem o gate de assinatura barrou antes de existir resposta. Uma mãe
 * com o teste vencido escrevendo no meio de uma crise recebia "seu período
 * grátis acabou, é só assinar aqui", ou silêncio dentro do cooldown de 12h.
 *
 * ⚠️ ESTA FUNÇÃO NÃO SUBSTITUI NADA. Quem tem acesso continua pelo caminho de
 * sempre, com o classificador. Aqui é o piso de quem não tem — e o piso não
 * entrega serviço: entrega encaminhamento.
 *
 * ⚠️ NARROW DE PROPÓSITO, ao contrário de `riscoEhAtual`. Lá, "na dúvida
 * responda true" custa manter prioridade por mais tempo. Aqui um falso positivo
 * manda CVV e SAMU para quem perguntou sobre cobrança — assustar uma família
 * que não está em crise é dano real. Então: termos inequívocos, e o que escapar
 * cai no comportamento de hoje, que é o convite. Perder um caso é ruim; hoje
 * perdemos TODOS.
 */
const RISCO_INEQUIVOCO: RegExp[] = [
  /\bse\s+mat(ar|ou|ando)\b|\bme\s+mat(ar|o)\b|\bmatar\s+(ela|ele|meu filho|minha filha|a gente)\b/i,
  /\bsuic[íi]d/i,
  /\btirar\s+a\s+(pr[óo]pria\s+)?vida\b/i,
  /\bnão\s+quero\s+mais\s+viver\b|\bnao\s+quero\s+mais\s+viver\b/i,
  /\bnão\s+aguento\s+mais\s+viver\b|\bnao\s+aguento\s+mais\s+viver\b/i,
  /\bautomutila|\bse\s+cort(ar|ou|ando)\b|\bse\s+machuc(ar|ou|ando)\s+de\s+prop[óo]sito\b/i,
  /\btentou\s+(se\s+)?(matar|suic)/i,
  /\boverdose\b/i,
];

/**
 * A MENSAGEM, SOZINHA, JÁ PEDE ENCAMINHAMENTO DE EMERGÊNCIA?
 *
 * Determinística e sem IA — roda antes do gate, em toda mensagem de família
 * sem acesso, e não pode custar uma chamada de modelo por cobrança recebida.
 */
export function mensagemPedeSeguranca(texto: string | null | undefined): boolean {
  const t = (texto ?? "").trim();
  if (!t) return false;
  return RISCO_INEQUIVOCO.some((re) => re.test(t));
}

/**
 * Trechos que afirmam uma situação presente. Incerteza, padrão e menção de
 * passado ficam fora desta triagem estrita; isso NUNCA certifica segurança.
 * O chamador mantém o Core e, se necessário, uma pergunta curta de contexto.
 */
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
  return trechosDeRelatoAtual(texto).some((trecho) => {
    if (/\brox[oa] de (?:rir|raiva|frio)\b/.test(trecho)) return false;
    const desmaio = /\bdesmaiou\b/.test(trecho) && !/\bnao\s+(?:\w+\s+){0,2}desmaiou\b/.test(trecho);
    const respiracao = /\bnao\s+(?:esta\s+)?respira(?:ndo)?\b/.test(trecho);
    const inconsciente = /\besta\s+inconsciente\b/.test(trecho) && !/\bnao\s+esta\s+inconsciente\b/.test(trecho);
    const corPessoal = /\b(?:ele|ela|meu filho|minha filha|a crianca|o bebe|a bebe)\s+(?:esta|ficou)\s+rox[oa]\b/.test(trecho);
    const corSemSujeito = contextoDeRisco && /^(?:agora\s+)?esta\s+rox[oa](?:\s+(?:agora|neste momento))?$/.test(trecho);
    const corPessoaConhecida = nomeEscapado.length >= 2 && new RegExp(`\\b${nomeEscapado}\\s+(?:esta|ficou)\\s+rox[oa]\\b`).test(trecho);
    const semRespostaAposImpacto = /\bnao responde\b/.test(trecho) && /\bbateu (?:a )?cabeca\b/.test(trecho)
      && /\bagora\b|\bneste momento\b/.test(trecho);
    return desmaio || respiracao || inconsciente || corPessoal || corSemSujeito || corPessoaConhecida || semRespostaAposImpacto;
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
): string | null {
  if (mensagemPedeEmergenciaMedica(texto, contextoDeRisco, nomePessoa)) return textoEmergenciaMedica();
  const intencaoAtual = trechosDeRelatoAtual(texto).some((trecho) => {
    if (/\bmatar de (?:rir|trabalhar)\b/.test(trecho)) return false;
    const propria = /\b(?:quero|vou)\s+me\s+matar\b/.test(trecho)
      && !/\bnao\s+(?:quero|vou)\s+me\s+matar\b/.test(trecho);
    const relatada = /\b(?:ele|ela|meu filho|minha filha)\s+(?:quer|vai)\s+se\s+matar\b/.test(trecho)
      && !/\bnao\s+(?:quer|vai)\s+se\s+matar\b/.test(trecho);
    return propria || relatada || /\bnao\s+quero\s+mais\s+viver\b/.test(trecho);
  });
  return intencaoAtual ? "Ligue 188 (CVV) agora." : null;
}

/** Incerteza médica atual não vira diagnóstico nem tutorial; uma pergunta discriminativa. */
export function perguntaSobreEmergenciaAtual(texto: string | null | undefined, nomePessoa?: string | null): string | null {
  const normal = (texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const qualificadores = /\b(?:nao sei se|nao tenho certeza|sera que|acho que|talvez|parece que)\b/g;
  if (!qualificadores.test(normal)) return null;
  const semQualificadores = normal.replace(qualificadores, " ");
  const pertinente = trechosDeRelatoAtual(semQualificadores).some(trecho => {
    const consciencia = /\b(?:desmai\w*|inconsciente)\b/.test(trecho);
    const respiracaoPresente = /\brespira(?:ndo)?(?:\s+(?:normalmente|agora|neste momento))*$/.test(trecho);
    const corDaPessoa = /\brox[oa]\b/.test(trecho) && mensagemPedeEmergenciaMedica(trecho, false, nomePessoa);
    return consciencia || respiracaoPresente || corDaPessoa;
  });
  return pertinente ? "Está respondendo e respirando normalmente agora?" : null;
}

/** Reserva legada: só encaminhamento, sem CAPS, consolo ou procedimentos. */
export function textoSegurancaSemAcesso(_nomeMae: string | null): string {
  return "Em emergência de saúde, ligue 192 (SAMU). Para apoio em crise, ligue 188 (CVV).";
}

const SYSTEM_RISCO = `Você decide se uma conversa tem RISCO ATUAL à vida ou à integridade de alguém, ou se o assunto é histórico/hipotético.

RISCO ATUAL — a pessoa está em perigo AGORA ou nos próximos dias:
- tentativa recente, ideação presente, automutilação acontecendo;
- uso de substância em curso com risco;
- violência acontecendo;
- adulto dizendo que não aguenta mais viver.

NÃO É RISCO ATUAL:
- fato do passado com a pessoa estável hoje ("tentou há 5 anos, hoje está bem e acompanhada");
- assunto genérico (palestra na escola, campanha, notícia);
- desabafo pesado sem indício de perigo imediato;
- frase dramática que o próprio contexto já esclarece como segura.

Responda APENAS JSON: {"atual":true|false,"motivo":"uma frase curta"}
Na dúvida entre atual e histórico, responda true: subestimar risco é o erro caro.`;

/**
 * A SEGUNDA CONDIÇÃO. O texto orientar emergência não basta — a Ayla cita CVV
 * também ao falar de um fato passado. Quem separa "aconteceu agora" de
 * "aconteceu há cinco anos" é isto.
 *
 * Só roda quando `respostaOrientouEmergencia` já deu true, então o custo é
 * praticamente zero na conversa normal.
 */
export async function riscoEhAtual(params: {
  mensagem: string;
  conversa: string;
}): Promise<{ atual: boolean; motivo: string }> {
  try {
    const client = getAylaAnthropicClient();
    const r = await client.messages.create({
      model: AYLA_MODEL,
      max_tokens: 120,
      system: SYSTEM_RISCO,
      messages: [
        {
          role: "user",
          content: `CONVERSA RECENTE:\n${params.conversa.slice(0, 3000)}\n\nMENSAGEM DE AGORA:\n"${params.mensagem.slice(0, 800)}"\n\nDecisão:`,
        },
      ],
    });
    const b = r.content[0];
    const m = (b?.type === "text" ? b.text : "").match(/\{[\s\S]*\}/);
    if (!m) return { atual: true, motivo: "sem JSON — assume atual" };
    const o = JSON.parse(m[0]) as { atual?: unknown; motivo?: unknown };
    return {
      atual: o.atual !== false,
      motivo: typeof o.motivo === "string" ? o.motivo : "-",
    };
  } catch {
    // Falha do classificador NÃO pode virar "sem risco".
    return { atual: true, motivo: "falha na avaliação — assume atual" };
  }
}

/**
 * HÁ SITUAÇÃO DE SEGURANÇA ABERTA?
 *
 * Aberta = existe uma outbound `seguranca` na janela, e nenhuma
 * `seguranca_encerrada` depois dela. Mesmo padrão de
 * `rotinaConversaPendente` — o estado é o histórico.
 */
export async function segurancaAberta(
  supabase: SupabaseClient,
  familyId: string,
  agora: Date = new Date(),
): Promise<EstadoSeguranca> {
  try {
    const desde = new Date(agora.getTime() - JANELA_MS).toISOString();
    const { data } = await supabase
      .from("ayla_messages")
      .select("tipo, created_at")
      .eq("family_account_id", familyId)
      .eq("direcao", "outbound")
      .in("tipo", ["seguranca", "seguranca_encerrada"])
      .gte("created_at", desde)
      .order("created_at", { ascending: false })
      .limit(1);

    const ultima = data?.[0];
    if (!ultima || ultima.tipo !== "seguranca") return FECHADO;

    const quando = new Date(ultima.created_at as string);
    return {
      aberta: true,
      desde: ultima.created_at as string,
      precisaChecar: agora.getTime() - quando.getTime() > CHECAGEM_APOS_MS,
    };
  } catch {
    // Sem saber, NÃO assume aberta: travar artefatos de todas as famílias por
    // uma falha de consulta seria pior que o problema.
    return FECHADO;
  }
}

const SYSTEM_ENCERRAR = `Você decide se uma situação de RISCO À VIDA pode ser considerada ENCAMINHADA.

ENCAMINHADA (true) quando a família diz claramente que:
- conseguiu falar com o profissional, serviço ou emergência;
- a pessoa está sendo atendida, internada ou acompanhada agora;
- o atendimento foi marcado e a pessoa está segura até lá.

NÃO ENCAMINHADA (false) — e aqui está o erro que não pode acontecer:
- mudar de assunto NÃO encerra;
- falar da casa, da escola, do dia a dia, de medicação NÃO encerra;
- mensagem fragmentada, curta ou confusa NÃO encerra;
- responder outra pergunta NÃO encerra;
- silêncio NÃO encerra;
- "vou ver isso depois" NÃO encerra.

Responda APENAS JSON: {"encaminhada":true|false,"motivo":"uma frase curta"}
Na dúvida, responda false. Manter a prioridade por mais tempo custa pouco; soltar cedo demais custa muito.`;

/** A família confirmou que conseguiu atendimento? Só isso encerra. */
export async function segurancaFoiEncaminhada(params: {
  mensagem: string;
  conversa: string;
}): Promise<{ encaminhada: boolean; motivo: string }> {
  try {
    const client = getAylaAnthropicClient();
    const r = await client.messages.create({
      model: AYLA_MODEL,
      max_tokens: 120,
      system: SYSTEM_ENCERRAR,
      messages: [
        {
          role: "user",
          content: `CONVERSA RECENTE:\n${params.conversa.slice(0, 3000)}\n\nMENSAGEM DE AGORA:\n"${params.mensagem.slice(0, 800)}"\n\nDecisão:`,
        },
      ],
    });
    const b = r.content[0];
    const m = (b?.type === "text" ? b.text : "").match(/\{[\s\S]*\}/);
    if (!m) return { encaminhada: false, motivo: "sem JSON" };
    const o = JSON.parse(m[0]) as { encaminhada?: unknown; motivo?: unknown };
    return {
      encaminhada: o.encaminhada === true,
      motivo: typeof o.motivo === "string" ? o.motivo : "-",
    };
  } catch {
    return { encaminhada: false, motivo: "falha na avaliação" };
  }
}

/**
 * A NOTA DO TURNO enquanto a segurança está aberta.
 *
 * Mantém PRIORIDADE, não repete texto. A orientação de emergência volta quando
 * for necessária pro próximo passo — não a cada mensagem, que viraria ruído e
 * faria a mãe parar de ler.
 */
export function notaDeSeguranca(params: { precisaChecar: boolean }): string {
  return [
    "# SITUAÇÃO DE SEGURANÇA ABERTA (prevalece sobre todo o resto)",
    "",
    "Nesta conversa há um risco à vida ou à integridade que AINDA NÃO foi encaminhado. Isso continua sendo a prioridade, mesmo que esta mensagem fale de outra coisa — casa, escola, medicação, desabafo. Mudar de assunto não resolve o risco.",
    "",
    "O QUE FAZER NESTE TURNO: responda o que ela trouxe, com acolhimento e em poucas linhas, e volte ao próximo passo concreto da segurança — se ela conseguiu falar com alguém, e se não, o que dá pra fazer agora. Ajude a EXECUTAR esse passo (escrever a mensagem pro profissional, achar o serviço, decidir quem liga).",
    "",
    "NÃO FAÇA AQUI: investigação longa de comportamento, análise da rotina da casa, plano, rotina, atividades, brincadeiras, explicações amplas de desenvolvimento. Nada disso é urgente agora, e ocupa o lugar do que é.",
    "",
    "SOBRE REPETIR A EMERGÊNCIA: você já orientou onde buscar ajuda. Repita CVV/SAMU/CAPS só se houver nova indicação de risco, se ela ainda não conseguiu ajuda, ou se for necessário pro próximo passo. Se ela está tentando executar, acompanhe a execução em vez de repetir.",
    "",
    "NÃO AVALIE A SUFICIÊNCIA DO TRATAMENTO dela. É proibido dizer que o que ela tem \"é muito menos do que ela precisa\" ou equivalente — isso é julgamento clínico e não é seu. Diga o que é seu: que o profissional precisa saber o que mudou.",
    "",
    "MEDICAÇÃO continua fora do seu alcance, com mais força ainda aqui. Não sugira qual começar, qual é mais fácil, nem como ajustar. A pergunta que você ajuda a mãe a fazer é neutra: contar que ela não está tomando o que foi prescrito e pedir orientação de como proceder.",
    params.precisaChecar
      ? '\nJÁ PASSARAM ALGUMAS HORAS: antes de seguir a conversa normalmente, confirme em UMA pergunta curta como ficou a situação de risco ("conseguiu falar com alguém sobre a Adelly?"). Só depois amplie.'
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}
