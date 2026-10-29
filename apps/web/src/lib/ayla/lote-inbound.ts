import type { SupabaseClient } from "@supabase/supabase-js";
import {
  reivindicarTurnoV2,
  reservarPublicacaoTurnoV2,
  turnoV2Ativo,
  type ControleTurnoV2,
  type PublicacaoTurnoV2,
} from "./turno-coordenacao";

/**
 * CONTROLE DE TURNO — uma resposta por vez de fala da mãe.
 *
 * No WhatsApp ninguém escreve um parágrafo: escreve três mensagens seguidas.
 * Como o webhook dispara um `processInbound` por mensagem, isso virava três
 * Aylas em paralelo, cada uma lendo o histórico antes de as outras
 * responderem. Na conversa do Pietro (29/07/2026) deu nisto: a mesma pergunta
 * feita 3× no mesmo minuto, um "que coisa boa de ouvir" respondendo a um
 * desabafo, e balões cruzados.
 *
 * O mecanismo tem duas partes, e as duas são necessárias:
 *
 * 1. PREPARAR DURANTE O SILÊNCIO. Depois de persistir a mensagem, a execução
 *    espera uma janela curta e pode começar a montar a resposta. A publicação,
 *    porém, continua bloqueada até completar a janela segura de 10 s. Se chegou
 *    mensagem nova, ESTA execução desiste — quem chegou depois responde.
 *
 * 2. CLAIMAR O LOTE. Quem sobrevive faz `update ... where processada_em is
 *    null returning *`: um único statement, então duas execuções concorrentes
 *    nunca pegam a mesma mensagem. Quem perde recebe zero linhas e sai calada.
 *
 * Assim a janela de segurança deixa de ser tempo morto: contexto e modelo podem
 * trabalhar enquanto ela corre, sem publicar por cima de um novo balão.
 */

/**
 * Silêncio esperado antes de responder.
 *
 * ⚠️ 3000 → 10000 EM 19/08/2026 (PEND-058), depois do rollout geral. É a
 * segunda recalibragem, e a história das duas importa mais que o número.
 *
 * ── O QUE FOI DECIDIDO EM 13/08 (7000 → 3000), e por quê ────────────────────
 * Medido sobre 60 dias do caminho LEGACY — 5.329 mensagens, 1.834 turnos:
 * 86,3% dos turnos têm um balão só e pagavam a espera à toa; a mediana do
 * intervalo dentro de um burst deu 11,2s (p90 34s), o que fez a janela parecer
 * inalcançável por construção. Trocou-se cobertura por 4 segundos em 100% dos
 * turnos, com conhecimento de causa.
 *
 * ── POR QUE AQUELE NÚMERO DEIXOU DE VALER ───────────────────────────────────
 * A medição de 13/08 diz ter usado o mesmo recorte que a de agora (entradas
 * consecutivas sem resposta da Ayla no meio) e mesmo assim deu mediana de
 * 11,2s, contra 5,6s aqui. **NÃO SEI dizer com certeza a origem da diferença.**
 * A hipótese mais provável é a população: aquela leu 60 dias do caminho
 * LEGACY, este lê 3 dias do caminho NOVO, que responde bem mais rápido (só
 * `parseInbound`, que o novo não paga, custava 2.659 ms de p50) — e quanto
 * mais rápido a Ayla responde, menos tempo a mãe tem para fragmentar antes de
 * ser respondida. Não é conclusão: é o que fica em aberto.
 *
 * O que NÃO está em aberto é o efeito: com 3s no ar, 11 dos 16 fragmentos
 * reais foram partidos em turnos separados. Isso é contagem, não modelo.
 *
 * ── MEDIDO EM 19/08, SOBRE O CAMINHO NOVO (desde 17/08 13:13Z) ──────────────
 * 47 pares de balões consecutivos (<60s). Separados pelo único critério que
 * distingue os dois fenômenos — houve resposta da Ayla ENTRE os dois?
 *
 *   31 pares COM resposta no meio  → ela respondeu à Ayla. Duas respostas
 *                                     aqui é o comportamento CORRETO.
 *   16 pares SEM resposta no meio  → fragmentação de verdade.
 *
 * Só os 16 reais:  p25 3,1s · MEDIANA 5,6s · p75 7,9s · p90 10,4s · máx 17,2s
 *
 *   janela  3s captura  4/16 (25%)   ← o que estava no ar
 *   janela  8s captura 13/16 (81%)
 *   janela 10s captura 14/16 (88%)   ← escolhido
 *   janela 20s captura 16/16 (100%)
 *
 * Onze dos dezesseis foram partidos em turnos separados.
 *
 * ── POR QUE 10s, E NÃO 8 NEM 20 ─────────────────────────────────────────────
 * A curva vira entre 8 e 10: 8s custa 5 segundos e pega 81%; 10s custa 7 e
 * pega 88%; 20s custaria 17 segundos a todo mundo para pegar mais dois casos.
 * O ponto de 10 foi escolhido por SEGURANÇA, não por eficiência — ver abaixo.
 *
 * ── O CASO QUE DECIDIU ──────────────────────────────────────────────────────
 * Lia/Valentina, 19/08 20:25. Conversa sobre tentativa de agressão da mãe
 * contra a criança. A cuidadora escreveu "Não há tisco" e, 4,0 SEGUNDOS depois,
 * "Risco" — corrigindo o próprio erro de digitação. Com a janela de 3s os dois
 * balões viraram dois turnos, e a Ayla respondeu duas vezes, contraditórias:
 * uma concluindo "não há risco" e seguindo para a lição de casa, outra
 * reabrindo "há risco?" e mandando ligar para o 190.
 *
 * Ter o primeiro balão no histórico NÃO resolve: ele chega como fala anterior,
 * não como parte da mesma frase. Só o agrupamento resolve. É por isso que
 * fragmentação de WhatsApp virou, aqui, um problema de segurança — e por isso
 * a janela maior é uma escolha deliberada de segurança, com o custo de
 * latência aceito por escrito.
 *
 * ⚠️ n=16. Base para decidir, não para fechar: remedir com amostra nova.
 */
const JANELA_SILENCIO_MS = 10000;

/**
 * Aos 3 s o turno pode ser CLAIMADO e preparado, mas ainda não publicado. A
 * diferença até `JANELA_SILENCIO_MS` é paga em paralelo com contexto/modelo.
 * Em produção (25/09), a resposta comum gastava 10,7 s parada + 10–16 s de
 * trabalho; sobrepor os dois blocos preserva a janela que protege fragmentos e
 * remove cerca de 7 s do caminho feliz.
 */
const JANELA_PREPARACAO_MS = 3000;

/** Teto de mensagens no lote — rajada absurda não vira prompt gigante. */
const MAX_MENSAGENS_LOTE = 12;

/** Só entra no lote o que é recente. Rede de segurança contra mensagem antiga
 *  que ficou pendente por um erro e voltaria à conversa fora de hora. */
const JANELA_LOTE_MIN = 15;

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

type LinhaInbound = { id: string; texto: string | null; created_at: string };

export type Lote = {
  /** Texto único do turno — as mensagens da mãe na ordem em que ela escreveu. */
  texto: string;
  /** Quantas mensagens entraram (1 = turno normal). */
  quantidade: number;
  /** Portão que precisa ser confirmado imediatamente antes da publicação. */
  controle: ControleTurno;
};

export type ControleTurno = {
  /** Instante posterior à persistência do inbound atual. */
  marcoSilencio: string;
  /** A resposta nunca pode sair antes deste instante. */
  publicarNaoAntesDeMs: number;
  /** Inbounds deste próprio turno, excluídos da confirmação final. */
  idsClaimados?: string[];
  /** Coordenação distribuída V2A; ausente mantém o fluxo legado byte a byte. */
  v2?: ControleTurnoV2;
};

/**
 * Espera o silêncio e captura o turno. Devolve `null` quando esta execução NÃO
 * deve responder — porque chegou mensagem mais nova (outra execução assume) ou
 * porque outra já claimou o lote. Nesses casos o chamador retorna sem falar.
 */
export async function aguardarTurnoDaMae(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    textoAtual: string;
    respostaEstruturada?: boolean;
    mensagemCompleta?: boolean;
  },
): Promise<Lote | null> {
  // Marco tirado ANTES de dormir: a minha mensagem já está gravada, então
  // qualquer linha mais nova que isto é mensagem que chegou durante a espera.
  const inicioSilencio = Date.now();
  const marco = new Date(inicioSilencio).toISOString();
  // Resposta a uma pergunta fechada já é um turno completo. No caso real de
  // 01/10, "1" escolhia uma das duas opções de tema persistidas: esperar 10 s
  // não agrupava linguagem natural nem aumentava segurança, só atrasava uma
  // escrita determinística. Um áudio que já contém pedido + sequência completa
  // conserva 3 s para uma continuação; mensagens livres preservam os 10 s.
  const janelaSilencioMs = params.respostaEstruturada
    ? 0
    : params.mensagemCompleta
      ? JANELA_PREPARACAO_MS
      : JANELA_SILENCIO_MS;
  const janelaPreparacaoMs = params.respostaEstruturada ? 0 : JANELA_PREPARACAO_MS;
  const controle: ControleTurno = {
    marcoSilencio: marco,
    publicarNaoAntesDeMs: inicioSilencio + janelaSilencioMs,
  };

  if (janelaPreparacaoMs > 0) await dormir(janelaPreparacaoMs);

  if (turnoV2Ativo()) {
    // Uma execução mais nova não pode simplesmente desistir ao encontrar o
    // lease antigo: ela é justamente quem precisa assumir quando a geração
    // antiga for invalidada. Aguarda de forma limitada; se a instância morrer,
    // a recuperação durável liberará o lease depois.
    const limiteEspera = Date.now() + 60_000;
    while (Date.now() < limiteEspera) {
      const reivindicacao = await reivindicarTurnoV2(supabase, params.familyId);
      if (reivindicacao.status === "ocupado") {
        await dormir(500);
        continue;
      }
      if (reivindicacao.status === "sem_pendente") return null;
      if (reivindicacao.status === "desligado") {
        // Runtime ligado + banco desligado é rollout incompleto. Falha fechada:
        // não publica resposta comum sem a coordenação prometida pela flag.
        throw new Error("AYLA_TURNO_V2_ENABLED ativo, mas coordenação V2 está desligada no banco.");
      }
      if (reivindicacao.status !== "reivindicado") {
        throw new Error("Estado inesperado ao reivindicar turno V2.");
      }

      controle.v2 = reivindicacao.controle;
      controle.idsClaimados = reivindicacao.controle.inboundIds;
      const textos = reivindicacao.textos.map((item) => item.trim()).filter(Boolean);
      return {
        texto: textos.length > 0 ? textos.join("\n") : params.textoAtual,
        quantidade: Math.max(1, textos.length),
        controle,
      };
    }
    throw new Error("Tempo esgotado aguardando lease V2 da família; publicação bloqueada.");
  }

  const desde = new Date(Date.now() - JANELA_LOTE_MIN * 60_000).toISOString();

  try {
    // Chegou algo depois de mim? Então quem chegou responde — inclusive por
    // mim, porque a minha mensagem continua pendente no lote dela.
    const { data: novas } = await supabase
      .from("ayla_messages")
      .select("id")
      .eq("family_account_id", params.familyId)
      .eq("direcao", "inbound")
      .is("processada_em", null)
      .gt("created_at", marco)
      .limit(1);
    if ((novas?.length ?? 0) > 0) {
      console.log("[ayla:turno] mensagem mais nova chegou — esta execução cede a vez");
      return null;
    }

    // Claim atômico: só uma execução leva as linhas.
    const { data: claimadas, error } = await supabase
      .from("ayla_messages")
      .update({ processada_em: new Date().toISOString() })
      .eq("family_account_id", params.familyId)
      .eq("direcao", "inbound")
      .is("processada_em", null)
      .gte("created_at", desde)
      .select("id, texto, created_at");

    if (error) {
      // Coluna ainda não migrada (0070) ou falha inesperada: NÃO travar a Ayla.
      // Degrada pro comportamento antigo — responde só esta mensagem.
      console.warn("[ayla:turno] claim falhou, seguindo sem agrupar:", error.message);
      return { texto: params.textoAtual, quantidade: 1, controle };
    }

    const linhas = ((claimadas ?? []) as LinhaInbound[])
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .slice(-MAX_MENSAGENS_LOTE);

    controle.idsClaimados = linhas.map((linha) => linha.id);

    if (linhas.length === 0) {
      // Outra execução já levou este turno (corrida perdida) — sai calada,
      // senão a mãe recebe duas respostas.
      console.log("[ayla:turno] lote já claimado por outra execução — silêncio");
      return null;
    }

    const textos = linhas
      .map((l) => (l.texto ?? "").trim())
      .filter(Boolean);
    if (textos.length === 0) {
      return { texto: params.textoAtual, quantidade: 1, controle };
    }

    if (textos.length > 1) {
      console.log(`[ayla:turno] agrupando ${textos.length} mensagens num turno só`);
    }
    return { texto: textos.join("\n"), quantidade: textos.length, controle };
  } catch (e) {
    console.warn("[ayla:turno] erro inesperado, seguindo sem agrupar:", e instanceof Error ? e.message : e);
    return { texto: params.textoAtual, quantidade: 1, controle };
  }
}

/**
 * Último portão antes do provedor. Espera apenas o pedaço da janela de 10 s
 * que o preparo ainda não consumiu e verifica QUALQUER inbound mais novo — até
 * se outra execução já o claimou. Isso impede a resposta antiga de atravessar
 * a nova fala da família.
 *
 * Falha de leitura não emudece a Ayla: depois de respeitar os 10 s, degrada para
 * o comportamento anterior e publica. O erro fica visível no log.
 */
export async function confirmarTurnoAindaAtual(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    controle?: ControleTurno | null;
    publicacao?: PublicacaoTurnoV2;
  },
): Promise<boolean> {
  if (!params.controle) return true;
  const restante = params.controle.publicarNaoAntesDeMs - Date.now();
  if (restante > 0) await dormir(restante);

  if (params.controle.v2) {
    if (!params.publicacao) {
      console.error("[ayla:turno:v2] publicação sem payload durável — bloqueada");
      return false;
    }
    return reservarPublicacaoTurnoV2(supabase, params.controle.v2, params.publicacao);
  }

  try {
    const { data, error } = await supabase
      .from("ayla_messages")
      .select("id")
      .eq("family_account_id", params.familyId)
      .eq("direcao", "inbound")
      .gt("created_at", params.controle.marcoSilencio)
      .limit(MAX_MENSAGENS_LOTE + 1);
    if (error) {
      console.warn("[ayla:turno] confirmação final falhou, seguindo:", error.message);
      return true;
    }
    const idsDoTurno = new Set(params.controle.idsClaimados ?? []);
    const chegouOutraMensagem = (data ?? []).some(
      (linha: { id: string }) => !idsDoTurno.has(linha.id),
    );
    if (chegouOutraMensagem) {
      console.log("[ayla:turno] mensagem mais nova chegou durante o preparo — publicação cancelada");
      return false;
    }
    return true;
  } catch (e) {
    console.warn(
      "[ayla:turno] confirmação final falhou, seguindo:",
      e instanceof Error ? e.message : e,
    );
    return true;
  }
}

/**
 * Tira as pendentes da fila sem responder — pros caminhos que encerram o turno
 * por outro motivo (comando PAUSAR/SAIR, lead em abordagem manual, bloqueio).
 * Sem isto, essas mensagens ficariam pendentes e voltariam no próximo lote.
 */
export async function descartarTurnoPendente(
  supabase: SupabaseClient,
  familyId: string,
): Promise<void> {
  try {
    await supabase
      .from("ayla_messages")
      .update({ processada_em: new Date().toISOString() })
      .eq("family_account_id", familyId)
      .eq("direcao", "inbound")
      .is("processada_em", null);
  } catch {
    /* best-effort — nunca derruba o fluxo */
  }
}
