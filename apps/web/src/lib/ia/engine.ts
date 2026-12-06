import type { SupabaseClient } from "@supabase/supabase-js";
import {
  gerarConversacional,
  MODELO_CONVERSA,
  type Provider,
} from "./provider";
import { loadActiveSkills, routeSkillsAI, type RoutedSkill } from "./router";
import { buildContext } from "./context";
import type { ContextoSkillResposta } from "./context";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { logEvent } from "@/lib/log";
import { assemblePrompt, type Modo, type OutputTypeData } from "./prompt";
import { FATOS_COMERCIAIS, FATOS_COMERCIAIS_SEM_TRIAL } from "@/lib/billing/fatos-comerciais";
import { jornadaSemTrial } from "@/lib/billing/virada-comercial";
import { classificarIntencao, type Intencao } from "./intencao";
import {
  runTomValidators,
  runEstruturalValidators,
  validateAntiSubstituicaoProfissional,
  validateAntiDiagnostico,
  validateAntiClinico,
  validateAntiComparacao,
  validateAntiAlarme,
  validateAntiCopy,
  type ValidationResult,
} from "./validators";
import { validateWithAI } from "./validator-ai";
import {
  intencaoParaEspecialista,
  classificadorNecessarioNoTurno,
  PROMPT_PILOTO_AYLA_POR_TEMA,
} from "@/lib/ayla/ayla-por-tema";

export type EngineResponse = {
  texto: string;
  intencao: Intencao;
  skillsAcionadas: Array<{ name: string; display_name: string; score: number }>;
  validacao: { ok: true } | { ok: false; motivo: string; regenerou: boolean };
  uso: {
    tokens_input?: number;
    tokens_output?: number;
    cache_read_tokens?: number;
    cache_write_tokens?: number;
  };
  /** Provider/modelo e duração da geração — sem conteúdo da família. */
  telemetria: {
    provider: Provider;
    modelo: string;
    ms: number;
  };
};

/**
 * ⚠️ `respond()` FOI REMOVIDA EM 06/08/2026 — era arquitetura paralela morta.
 *
 * Ela existia desde antes do streaming e carregava o pipeline completo de
 * validação (tom, estrutural, validador por IA, regeneração, piso). Só que
 * NENHUM `.tsx` a chamava: o único caller era `enviarMensagem`, que também não
 * era chamada por ninguém desde que a conversa migrou pro streaming.
 *
 * O efeito prático era o pior possível — a leitura do código dizia que a web
 * tinha rede de segurança, e a conversa real não tinha nenhuma. Consertar as
 * duas teria mantido dois motores divergindo; a rede de fronteiras foi pro
 * caminho VIVO (`/api/conversar/stream`), e este aqui saiu junto com o
 * `runFullValidation` que só ela usava.
 *
 * `respondAsOutputType` (os 7 botões de apoio) continua e é usada de verdade.
 */

/**
 * Modo conversa em STREAMING — prepara routing/contexto/prompt para a
 * resposta ser transmitida token a token (o route handler abre o stream
 * Anthropic e persiste no fim). Não regenera (não dá pra "des-streamar").
 */
export async function prepararRespostaStream(params: {
  supabase: SupabaseClient;
  /**
   * ⚠️ O CLIENTE DA AUDITORIA, SEPARADO E OBRIGATÓRIO (15/08/2026).
   *
   * `api_calls` é tabela de auditoria: a RLS (0035) só tem política de SELECT
   * para admin, e nenhuma de INSERT. Escrever com o cliente da SESSÃO DA
   * FAMÍLIA — que é o `supabase` acima — é recusado pelo banco.
   *
   * MEDIDO EM PRODUÇÃO: sete eventos `billing_nao_gravou` entre 11 e 15/08,
   * todos "new row violates row-level security policy for table api_calls",
   * todos de `classificar_intencao`. Mesma causa que já tinha zerado
   * `conversa_web` até 11/08 — a correção de lá foi no ponto de chamada e o
   * varrimento nunca aconteceu; este era um dos pontos que faltavam.
   *
   * É PARÂMETRO, e não um service-role construído aqui dentro, porque o
   * privilégio é decisão de quem chama: uma bancada passa um stub que estoura
   * de propósito, para garantir que um teste nunca escreva em produção. É
   * OBRIGATÓRIO porque opcional foi exatamente como o registro sumiu antes.
   */
  telemetria: SupabaseClient;
  familyId: string;
  membroAtipicoId: string | null;
  conversaId: string;
  userInput: string;
  especialista?: { skill: string; tema: string } | null;
  /** Clique numa opção cuja semântica já é conhecida pela interface. */
  turnoEstruturado?: boolean;
}) {
  const {
    supabase,
    telemetria,
    familyId,
    membroAtipicoId,
    conversaId,
    userInput,
    especialista = null,
    turnoEstruturado = false,
  } = params;

  const inicioPreparacao = Date.now();
  const tempos = {
    catalogo_ms: 0,
    jornada_ms: 0,
    historico_classificador_ms: 0,
    contexto_ms: 0,
    classificador_ms: 0,
  };
  const medir = async <T>(promessa: Promise<T>, guardar: (ms: number) => void) => {
    const inicio = Date.now();
    try {
      return await promessa;
    } finally {
      guardar(Date.now() - inicio);
    }
  };
  // Leituras independentes começam juntas. Antes a jornada comercial só
  // começava depois de o catálogo inteiro terminar.
  const [skills, semTrial] = await Promise.all([
    medir(loadActiveSkills(supabase), (ms) => { tempos.catalogo_ms = ms; }),
    medir(jornadaSemTrial(supabase), (ms) => { tempos.jornada_ms = ms; }),
  ]);
  if (skills.length === 0) {
    throw new Error("Nenhuma skill ativa cadastrada.");
  }
  const skillEspecialista = especialista
    ? skills.find((skill) => skill.name === especialista.skill)
    : null;
  if (especialista && !skillEspecialista) {
    throw new Error(`A skill ${especialista.skill} não está ativa.`);
  }
  const roteamento: Promise<RoutedSkill[]> = skillEspecialista
    ? Promise.resolve([{ skill: skillEspecialista, score: 100, matchedKeywords: [] }])
    : routeSkillsAI(userInput, skills);
  // O CLASSIFICADOR PRECISA DA CONVERSA. Até 06/08/2026 ele era chamado só com
  // o texto do turno — `classificarIntencao({supabase, familyId, texto})` e mais
  // nada. O parâmetro `historico` existia e nenhum caller o preenchia, então no
  // meio de uma conversa "Sim." chegava nele como se fosse a primeira mensagem,
  // o referente sumia e a Kolo respondia outra coisa.
  //
  // O histórico é carregado EM PARALELO com o roteamento, e a classificação em
  // paralelo com o contexto: a correção não custa uma ida a mais no relógio.
  //
  // A VIRADA COMERCIAL vale para a web também (PEND-257): sem ela, a Ayla do
  // app seguia dizendo "o teste grátis é de 7 dias" depois que o teste acabou
  // para quem chega. Mesma decisão do WhatsApp; erro de leitura = o fato de hoje.
  const classificadorNecessario = classificadorNecessarioNoTurno({
    especialista: Boolean(especialista),
    turnoEstruturado,
  });
  const [roteadas, anterior] = await Promise.all([
    roteamento,
    classificadorNecessario
      ? medir(
          carregarTurnosAnteriores(supabase, conversaId, userInput),
          (ms) => { tempos.historico_classificador_ms = ms; },
        )
      : Promise.resolve({ historico: [], tema: especialista?.tema ?? null }),
  ]);

  const [ctx, turno] = await Promise.all([
    medir(
      buildContext(supabase, {
        familyId,
        membroAtipicoId,
        skills: roteadas.map((r) => r.skill),
        conversaId,
        // A conversa em streaming passa o relato. O piloto 4A usa-o com suas
        // camadas experimentais; o Especialista usa-o somente para ordenar as
        // BPs ativas do tema. `respondAsOutputType`, logo abaixo, não passa —
        // artefato não é conversa.
        relato: userInput,
        aderenciaAoRelato: Boolean(especialista),
      }),
      (ms) => { tempos.contexto_ms = ms; },
    ),
    classificadorNecessario
      ? medir(
          classificarIntencao({
            // A telemetria do classificador vai para `api_calls`, que a sessão da
            // família não pode escrever. Ver a nota em `telemetria`, acima.
            supabase: telemetria,
            familyId,
            texto: userInput,
            historico: anterior.historico,
            temaAnterior: anterior.tema,
          }),
          (ms) => { tempos.classificador_ms = ms; },
        )
      : Promise.resolve({
          intencao: "desafio" as const,
          tema: especialista?.tema ?? null,
          aceite: null,
        }),
  ]);

  // O histórico já inclui a última mensagem do usuário (= userInput);
  // remover pra não duplicar no prompt.
  if (ctx.historico.length > 0) {
    const ultima = ctx.historico[ctx.historico.length - 1];
    if (ultima.papel === "user" && ultima.conteudo === userInput) {
      ctx.historico = ctx.historico.slice(0, -1);
    }
  }

  const temaDoTurno = especialista?.tema ?? turno.tema;
  const intencaoDoPrompt = especialista
    ? intencaoParaEspecialista(turno.intencao)
    : turno.intencao;
  const { system: systemBase, messages } = assemblePrompt({
    skills: roteadas.map((r) => r.skill),
    ctx,
    userInput,
    modo: { kind: "conversa" },
    intencao: intencaoDoPrompt,
    tema: temaDoTurno,
    aceite: turno.aceite,
    fatosComerciais: semTrial ? FATOS_COMERCIAIS_SEM_TRIAL : FATOS_COMERCIAIS,
  });
  const system = especialista
    ? [
        ...systemBase,
        { type: "text" as const, text: PROMPT_PILOTO_AYLA_POR_TEMA },
      ]
    : systemBase;

  return {
    system,
    messages,
    roteadas,
    intencao: turno.intencao,
    tema: temaDoTurno,
    ctx,
    performance: {
      ...tempos,
      preparacao_total_ms: Date.now() - inicioPreparacao,
      classificador_ignorado: !classificadorNecessario,
    },
  };
}

/**
 * Os turnos anteriores desta conversa, e o TEMA em que ela estava.
 *
 * O tema vive em `mensagens_skill.metadata` — a mesma coluna jsonb que já
 * guardava a intenção. Sem tabela nova, sem coluna nova, sem migração: era essa
 * a alternativa a fazer a Kolo reconstruir o assunto da conversa inteira a
 * partir da última frase, a cada turno.
 *
 * 12 mensagens (≈6 turnos) — a mesma janela que o WhatsApp usa. A web enxergava
 * 6 mensagens, metade do outro canal, e a mãe não sabe que existem dois canais.
 */
async function carregarTurnosAnteriores(
  supabase: SupabaseClient,
  conversaId: string | null,
  userInput: string,
): Promise<{
  historico: Array<{ papel: "user" | "assistant"; conteudo: string }>;
  tema: string | null;
}> {
  if (!conversaId) return { historico: [], tema: null };
  const { data } = await supabase
    .from("mensagens_skill")
    .select("papel, conteudo, metadata, created_at")
    .eq("conversa_id", conversaId)
    .order("created_at", { ascending: false })
    .limit(12);

  const linhas = (data ?? []) as Array<{
    papel: string;
    conteudo: string;
    metadata: { tema?: string | null } | null;
  }>;
  const tema =
    linhas.find((l) => l.papel === "assistant" && l.metadata?.tema)?.metadata?.tema ?? null;

  const historico = linhas
    .slice()
    .reverse()
    .map((l) => ({ papel: l.papel as "user" | "assistant", conteudo: l.conteudo }));

  // A mensagem que estamos respondendo já entra separada no classificador,
  // como "última mensagem" — aqui ela sairia duplicada.
  const ultima = historico[historico.length - 1];
  if (ultima?.papel === "user" && ultima.conteudo === userInput) historico.pop();

  return { historico, tema };
}

/**
 * O CONTEXTO COMUM DE UM DOCUMENTO DE VÁRIAS SEÇÕES — montado UMA vez.
 *
 * Vive aqui, e não em `plano.ts`, porque é exatamente o par que
 * `respondAsOutputType` monta internamente: roteia a skill e coleta o contexto.
 * Se o Plano remontasse esse par por conta própria, passariam a existir duas
 * definições de "o que é o contexto de uma seção" — e elas divergiriam no
 * primeiro dia em que alguém mexesse numa delas.
 *
 * O chamador passa o resultado de volta em `contextoPronto`. Sem isso, cada
 * seção refaz tudo: eram ~80 consultas e 8 chamadas do roteador por plano.
 */
export async function montarContextoDeSecoes(
  supabase: SupabaseClient,
  params: { familyId: string; membroAtipicoId: string | null; pedido: string },
): Promise<{ ctx: ContextoSkillResposta; roteadas: RoutedSkill[] }> {
  const skills = await loadActiveSkills(supabase);
  if (skills.length === 0) {
    throw new Error(
      "Nenhuma skill ativa cadastrada. Aplique a migração 0003_seed.sql no Supabase.",
    );
  }
  const roteadas = await routeSkillsAI(params.pedido, skills, { maxSkills: 1 });
  // ⚠️ FATIA 3b (11/08/2026) · O PLANO PASSA A ENXERGAR COMO A CONVERSA.
  //
  // `relato` é a porta única: passá-lo liga, de uma vez e pelo mecanismo
  // COMPARTILHADO, o perfil consultável (com os negativos), a BASE 2, o ranking
  // por aderência, a `ANCORA_PERFIL` e a `LICENCA_GENERATIVA`. Nada disso é
  // importado aqui nem em `plano.ts` — quem monta é `lib/ia/context.ts`, o
  // mesmo que serve a conversa. Uma terceira implementação da mesma
  // inteligência é exatamente o que esta frente existe para não fazer.
  //
  // O QUE ISTO CONSERTA, medido em 11/08 (Golden Case L): sem o perfil
  // consultável, **cinco de seis** propostas do Plano exigiam nível pré-verbal
  // — e nenhum dos perfis dizia isso. Na ausência do dado o Plano descia; com o
  // dado disponível (a criança que fala com adultos conhecidos) ele descia
  // igual. O `estado: "negativo"` e a âncora são o que dizem "o nível já
  // demonstrado é o piso".
  //
  // ATRÁS DO ROLLOUT POR FAMÍLIA — e o portão fica num DONO SÓ. Quem decide se
  // a 4A vale é `buildContext`, que já cruza o rollout com a existência do
  // relato. Repetir a checagem aqui criaria um segundo lugar para errar, e duas
  // fontes para a mesma decisão sempre divergem. Fora do piloto o `relato`
  // chega e é ignorado: o contexto sai igual ao da 3a.
  //
  // O texto passado é `pedido` — o mesmo `desafioComLastro` que o roteador
  // acabou de ver. Ranquear o repertório por um texto e rotear a skill por
  // outro seria escolher a BP para uma pergunta que não é a do plano.
  const ctx = await buildContext(supabase, {
    familyId: params.familyId,
    membroAtipicoId: params.membroAtipicoId,
    skills: roteadas.map((r) => r.skill),
    conversaId: null,
    relato: params.pedido,
  });
  return { ctx, roteadas };
}

/**
 * Modo OUTPUT_TYPE — atalhos dos 7 botões de apoio (PRD §7.12).
 *
 * Diferente de respond():
 *   - Roteia pra no máximo 1 skill (a mais relevante)
 *   - Não usa template de 7 partes — segue output_type.prompt_template
 *   - Não usa histórico (cada pedido é independente)
 *   - Validadores: aplica todos exceto o de tamanho (output types variam)
 */
export async function respondAsOutputType(params: {
  supabase: SupabaseClient;
  familyId: string;
  membroAtipicoId: string | null;
  outputType: OutputTypeData;
  pedido: string;
  /**
   * CONTEXTO JÁ MONTADO — só quem gera VÁRIAS seções sobre o MESMO pedido usa.
   *
   * ⚠️ POR QUE ISTO EXISTE (11/08/2026). O Plano faz oito chamadas a esta
   * função, todas com o mesmo `pedido`. Sem este parâmetro, cada uma refazia
   * `loadActiveSkills` + `routeSkillsAI` + `buildContext` por conta própria:
   * **~80 consultas ao banco e 8 chamadas do roteador por plano**, com o
   * roteador decidindo oito vezes sobre o mesmo texto.
   *
   * Pior que o custo era a CONSISTÊNCIA: nada garantia que as oito seções
   * tinham visto o mesmo perfil e o mesmo repertório. Duas seções do mesmo
   * documento podiam raciocinar sobre contextos diferentes.
   *
   * Quando ausente, o comportamento é exatamente o de antes — os 7 botões de
   * apoio e qualquer outro chamador seguem montando o próprio contexto, que é o
   * certo para eles: cada pedido ali é independente.
   */
  contextoPronto?: { ctx: ContextoSkillResposta; roteadas: RoutedSkill[] };
}): Promise<EngineResponse> {
  const { supabase, familyId, membroAtipicoId, outputType, pedido } = params;

  let roteadas: RoutedSkill[];
  let ctx: ContextoSkillResposta;
  if (params.contextoPronto) {
    ({ ctx, roteadas } = params.contextoPronto);
  } else {
    const skills = await loadActiveSkills(supabase);
    if (skills.length === 0) {
      throw new Error(
        "Nenhuma skill ativa cadastrada. Aplique a migração 0003_seed.sql no Supabase.",
      );
    }
    // Aciona só a skill mais relevante (output_type já dita o formato)
    roteadas = await routeSkillsAI(pedido, skills, { maxSkills: 1 });
    ctx = await buildContext(supabase, {
      familyId,
      membroAtipicoId,
      skills: roteadas.map((r) => r.skill),
      conversaId: null,
    });
  }

  const modo: Modo = { kind: "output_type", outputType };

  // Decisão de produto (PEND-162): toda formulação que a família lê é GPT.
  // Este engine serve atalhos da Web, Plano e aprofundamento no WhatsApp; um
  // default Claude aqui criava uma porta familiar invisível à migração.
  const resposta = await callProviderConversacional(
    roteadas,
    ctx,
    pedido,
    modo,
    "openai",
  );

  // Validadores: rodar tudo exceto tamanho (output types têm tamanho próprio)
  const validacao = runAllValidatorsExceptSize(resposta.texto, ctx.boasPraticas);

  return {
    texto: resposta.texto,
    intencao: "desafio",
    skillsAcionadas: roteadas.map((r) => ({
      name: r.skill.name,
      display_name: r.skill.display_name,
      score: r.score,
    })),
    validacao: validacao.ok
      ? { ok: true }
      : { ok: false, motivo: validacao.motivo, regenerou: false },
    uso: resposta.uso,
    telemetria: resposta.telemetria,
  };
}

function runAllValidatorsExceptSize(
  texto: string,
  bps: { versao_curta?: string | null; versao_conversa: string | null; passos_praticos?: string[] }[],
): ValidationResult {
  for (const check of [
    () => validateAntiSubstituicaoProfissional(texto),
    () => validateAntiDiagnostico(texto),
    () => validateAntiClinico(texto),
    () => validateAntiComparacao(texto),
    () => validateAntiAlarme(texto),
    () => validateAntiCopy(texto, bps),
  ]) {
    const r = check();
    if (!r.ok) return r;
  }
  return { ok: true };
}

/**
 * O mesmo prompt, contexto, output type e validadores; só troca o transporte
 * pelo provider conversacional já homologado no WhatsApp. Esta separação
 * impede que a correção de latência crie uma Ayla com menos Perfil ou BPs.
 */
async function callProviderConversacional(
  roteadas: RoutedSkill[],
  ctx: Awaited<ReturnType<typeof buildContext>>,
  userInput: string,
  modo: Modo,
  provider: Provider,
): Promise<{
  texto: string;
  uso: EngineResponse["uso"];
  telemetria: EngineResponse["telemetria"];
}> {
  const { system, messages } = assemblePrompt({
    skills: roteadas.map((r) => r.skill),
    ctx,
    userInput,
    modo,
  });
  const modelo = MODELO_CONVERSA[provider];
  const resposta = await gerarConversacional({
    provider,
    model: modelo,
    // `assemblePrompt` usa blocos para marcar cache na Anthropic. O provider
    // comum recebe o mesmo texto, sem o envelope específico do SDK.
    system: system.map((bloco) => bloco.text).join("\n\n"),
    messages,
    // Mesmo teto já homologado na Ayla oficial. As respostas de output type
    // medidas ficaram entre 242–351 tokens visíveis; 2.048 só ampliava a cauda
    // possível de um modelo de raciocínio sem acrescentar valor à família.
    maxTokens: 1200,
    cacheSystem: true,
    esforcoRaciocinio: "low",
  });
  return {
    texto: resposta.texto.trim(),
    uso: {
      tokens_input: resposta.tokensIn,
      tokens_output: resposta.tokensOut,
      cache_read_tokens: resposta.cacheRead || undefined,
      cache_write_tokens: resposta.cacheWrite || undefined,
    },
    telemetria: {
      provider: resposta.provider,
      modelo: resposta.model,
      ms: resposta.ms,
    },
  };
}
