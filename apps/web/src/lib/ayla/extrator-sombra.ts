import type { SupabaseClient } from "@supabase/supabase-js";
import { extrairAtualizacoes, type PropostaAtualizacao } from "@/lib/conhecimento/extrair";
import type { FonteFato, FatoAceito, Via } from "@/lib/conhecimento/fato";
import { subcamposDe } from "@/lib/kolo-vivo/subcampos";
import { citacaoCompativelComMembro, janelaFontesConversa } from "@/lib/kolo-vivo/fontes-conversa";
import { logEvent } from "@/lib/log";

/**
 * O EXTRATOR UNIFICADO EM SOMBRA — PEND-194, 10/09/2026.
 *
 * Histórico da fase inicial abaixo. extrairDoTurno é compartilhado pelo
 * escritor e pela sombra; desde C2 a origem vem dos inbounds persistidos.
 *
 * ── por que isto existe ───────────────────────────────────────────────────
 *
 * O WhatsApp aprende com DOIS modelos em sequência: `parseInbound` extrai UM
 * fato por turno, sem ver o perfil e sem dizer em que sub-campo ele mora, e
 * `rotearFatoSubcampo` gasta uma segunda chamada só para descobrir o lugar.
 * Quando o fato não encaixa, o roteador tem fallback declarado: **cai em
 * "Outras observações"**.
 *
 * MEDIDO EM PRODUÇÃO (30 dias até 10/09/2026, 143 incorporações com par
 * anterior para comparar): **16,1% dos fatos caem em `outras`**. E 274 de 274
 * incorporações do período vieram deste caminho — o extrator bom, o da web,
 * rodou 4 vezes.
 *
 * A consequência não é estética. O Gate B lê CAMPO ESTRUTURADO; o que mora em
 * `outras` ele não enxerga. Foi assim que, para uma criança cujo perfil diz
 * "Conversa bem" — dito pela mãe, guardado em `comunicacao.outras` —, o
 * decisor escolheu **contato visual** como a pergunta decisiva, e o Core teve
 * de ignorá-lo (PEND-192, turno real de 10/09 12:27).
 *
 * ── o que esta fase faz, e o que ela NÃO faz ──────────────────────────────
 *
 * ⚠️ ELA NÃO ESCREVE NADA NO PERFIL. Nem em `perfil_vivo_membro`, nem em
 * `sugestao_perfil_vivos`. Roda o extrator unificado sobre o MESMO turno que o
 * caminho atual acabou de processar e publica um evento com o que ele TERIA
 * feito. O caminho de produção continua sendo o de sempre, byte a byte.
 *
 * A razão é o §6 e o tamanho do alvo: este é o único canal por onde 99% do
 * Perfil Vivo cresce. Trocar o cérebro que aprende sobre as crianças sem antes
 * medir a troca no tráfego real seria apostar, não migrar.
 *
 * ⚠️ NENHUMA PALAVRA DA FAMÍLIA VAI PARA O EVENTO. Só chaves de campo,
 * contagens e motivos de recusa. O que a mãe escreveu já está em
 * `ayla_messages`, com o controle de acesso de lá; um evento de telemetria não
 * é lugar para repetir isso.
 *
 * ⚠️ FORA DO CAMINHO CRÍTICO. É chamado do mesmo bloco `void` que já roda
 * DEPOIS da bolha ter sido enviada. A família não espera um milissegundo, e a
 * falha aqui não pode derrubar turno nenhum.
 */

/**
 * A flag. Ausente = desligada, que é o estado em que isto entra no ar.
 *
 * ⚠️ A MESMA LEITURA DE `AYLA_EXPERIMENTAL_TODAS` E `AYLA_POS_TRIAL`, e isso
 * não é estilo: `1` **e** `true`, sem caixa, com `trim`, dentro de `try`. A
 * primeira versão daqui aceitava só `"1"` — inventei uma convenção própria num
 * repositório que já tinha uma, e o custo apareceu na hora: a variável foi
 * configurada em produção, o deploy subiu e o health respondeu `false`, sem
 * ninguém conseguir dizer se o erro era do painel, do nome ou do valor.
 */
export function extratorSombraLigado(): boolean {
  try {
    const v = (process.env.KOLO_EXTRATOR_SOMBRA ?? "").trim().toLowerCase();
    return v === "1" || v === "true";
  } catch {
    return false;
  }
}

export type TurnoParaSombra = {
  supabase: SupabaseClient;
  familyId: string;
  /**
   * O ID DO TURNO — `RastroTurno.turno` (`tn_<base36>_<rand>`).
   *
   * ⚠️ POR QUE ELE PRECISOU EXISTIR AQUI. Na microprova de 11/09/2026 o
   * pareamento entre a extração da sombra e a do caminho atual foi feito por
   * PROXIMIDADE DE TIMESTAMP. Funcionou com 3 turnos e não escala: o debounce
   * agrupa mensagens, um turno pode levar 36 s e dois turnos consecutivos
   * distam segundos. Com 60 turnos, pareamento por relógio é adivinhação.
   *
   * É o MESMO id que `turno_externo` publica, então uma consulta cruza os dois
   * eventos sem heurística — e por ele se chega ao inbound, às chamadas de
   * modelo e ao desfecho do turno.
   */
  turnoId: string;
  /** Sem criança resolvida não há fato de camada 1 — e não se adivinha dono. */
  membroId: string | null;
  membro: { nome: string; idade: number | null; perfil: string } | null;
  historico: ReadonlyArray<{ de: "mae" | "ayla"; texto: string }>;
  entrada: string;
  via: Via;
  /** IDs dos inbounds realmente persistidos/claimados; turnoId não é fonte. */
  inboundIds?: readonly string[];
  membros?: readonly { id: string; nome: string }[];
  /**
   * O PERFIL COMO ESTAVA ANTES DO APRENDIZADO DESTE TURNO — PEND-200.
   *
   * ⚠️ VEM DE FORA, E É O PONTO INTEIRO. Este módulo montava o resumo por
   * conta própria, e é chamado DEPOIS de `persistirRegistro`: a foto saía com
   * o fato do turno já dentro, escrito segundos antes pelo caminho contra o
   * qual a sombra está sendo comparada. Com a regra de novidade do extrator
   * ("se já está registrado, não proponha"), a resposta certa passava a ser
   * "nada" — e a medição registrava isso como recall perdido.
   *
   * MEDIDO: na bancada do Lucas, produção deu 7/12 turnos com fato; o replay
   * dos mesmos turnos com a foto anterior deu 11/12.
   *
   * Quem tira a foto é o orquestrador, antes da escrita. Aqui só se usa.
   */
  koloVivoResumo: string;
};

/**
 * O sub-campo é o "balde de sobra" do domínio?
 *
 * ⚠️ NÃO É `key === "outras"`. O que faz um campo ser o destino do fallback é
 * ser o ÚLTIMO da lista — é assim que `rotearFatoSubcampo` e `aplicarTextoCampo`
 * decidem. Em `sensorial` esse último se chama `outras`; em outro domínio pode
 * se chamar outra coisa amanhã, e a medição tem de continuar verdadeira.
 */
function ehBaldeDeSobra(campo: string, subcampo: string | null): boolean {
  const subs = subcamposDe(campo);
  if (!subs || subs.length === 0) return false;
  if (!subcampo) return true; // sem sub-campo declarado, cai no último
  return subs[subs.length - 1].key === subcampo;
}

/**
 * AS CONTAGENS QUE OS DOIS CAMINHOS PUBLICAM — PEND-194 Fase 2.
 *
 * ⚠️ UMA CONTA, DOIS CAMINHOS. A sombra e o escritor têm de publicar o MESMO
 * número para a mesma proposta, senão a comparação antes/depois da promoção
 * mede a diferença entre duas contas em vez da diferença entre dois
 * extratores. Por isso o cálculo mora aqui, e não em cada chamador.
 */
export function metricasDaProposta<
  I extends { camada: string; campo: string; subcampo?: string | null },
>(proposta: {
  // Genérica de propósito: `camada1` sai com o tipo COMPLETO do item, não com
  // a fatia que esta função precisa ler. Quem escreve o Perfil Vivo precisa de
  // `texto` e `operacao`, e não deve ter de refiltrar a proposta para tê-los.
  koloVivo: ReadonlyArray<I>;
  rejeitados: ReadonlyArray<{ motivo: string }>;
}) {
  const camada1 = proposta.koloVivo.filter((i) => i.camada === "camada1");
  const emBalde = camada1.filter((i) => ehBaldeDeSobra(i.campo, i.subcampo ?? null));
  const motivos: Record<string, number> = {};
  for (const r of proposta.rejeitados) motivos[r.motivo] = (motivos[r.motivo] ?? 0) + 1;
  return {
    camada1,
    n_itens: proposta.koloVivo.length,
    n_camada1: camada1.length,
    chaves: camada1.map((i) => `${i.campo}.${i.subcampo ?? "(sem_subcampo)"}`),
    n_balde_de_sobra: emBalde.length,
    n_sem_subcampo: camada1.filter((i) => !i.subcampo).length,
    n_rejeitados: proposta.rejeitados.length,
    motivos_rejeicao: motivos,
  };
}

/**
 * A EXTRAÇÃO — exatamente a configuração que a bancada aprovou.
 *
 * ⚠️ ELA ESTÁ AQUI, E SÓ AQUI, PARA NÃO EXISTIR DUAS VEZES. Na Fase 2 o mesmo
 * extrator passa a escrever em algumas famílias e a observar nas outras. Se a
 * configuração fosse copiada para o caminho escritor, a primeira divergência
 * entre as cópias — um `modo` diferente, um `entradaNormalizada` esquecido —
 * seria invisível e destruiria a comparação. O que muda entre os dois é o
 * `meta`, para o custo ser separável; o resto é literalmente o mesmo código.
 *
 * Preserva, por construção: fotografia pré-escrita (`t.koloVivoResumo`),
 * `transcript` = turno atual, contexto anterior em bloco próprio, modo estrito
 * com proveniência conferida contra a fala de agora.
 */
export async function extrairDoTurno(
  t: TurnoParaSombra,
  opts: { escrita: boolean },
) {
  const vazio = (estado: string): PropostaAtualizacao & { fontesConsultadas: FonteFato[]; diagnosticoFontes: { estado: string; n_ids: number; n_fontes: number } } => ({
    koloVivo: [], fatos: [], rejeitados: [], conquista: null, desafio: null, registros: {}, fontesConsultadas: [],
    diagnosticoFontes: { estado, n_ids: t.inboundIds?.length ?? 0, n_fontes: 0 },
  });
  const ids = t.inboundIds;
  if (!ids?.length) return vazio("sem_ids");
  if (ids.length > 12 || ids.some(id => typeof id !== "string" || !id.trim() || id !== id.trim())
    || new Set(ids).size !== ids.length) return vazio("ids_invalidos");
  // Uma leitura para sombra/escrita. Sem vínculo persistido, não há extração factual.
  let linhas: Array<{ id: string; texto: string; recebida_em: string | null; created_at: string | null }>;
  try {
    const { data, error } = await t.supabase.from("ayla_messages")
      .select("id, texto, recebida_em, created_at").in("id", [...ids])
      .eq("family_account_id", t.familyId).eq("direcao", "inbound");
    if (error) return vazio("falha_consulta");
    if (!data || data.length !== ids.length || ids.some(id => !data.some(m => m.id === id))) return vazio("ids_nao_conferidos");
    linhas = data;
  } catch { return vazio("falha_consulta"); }
  const dataValida = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
  const textos = linhas.filter(m => typeof m.texto === "string" && m.texto.trim()).map(m => ({
    ...m, em: dataValida(m.recebida_em) ? m.recebida_em : dataValida(m.created_at) ? m.created_at : null,
  }));
  if (textos.some(m => !m.em)) return vazio("data_nao_conferida");
  textos.sort((a, b) => Date.parse(a.em!) - Date.parse(b.em!) || ids.indexOf(a.id) - ids.indexOf(b.id));
  const janela = janelaFontesConversa(textos.map(m => ({ id: m.id, papel: "user", conteudo: m.texto, created_at: m.em })), 8000);
  const originais = new Map(textos.map(m => [m.id, m]));
  const fontesConsultadas: FonteFato[] = janela.fontes.map(m => ({
    id: `ayla_messages:${m.id}`, alvo: { family_account_id: t.familyId, membro_atipico_id: t.membroId },
    // O pedido tem orçamento; a autoridade retém o RAW inteiro já consultado.
    papel: "familia", texto: originais.get(m.id!)!.texto, em: m.created_at ?? null,
  }));
  if (!fontesConsultadas.length) return vazio("sem_texto_persistido");
  const transcript = janela.transcript;

  /**
   * O histórico continua indo — como CONTEXTO, em bloco próprio. Sem ele,
   * resposta curta ("sim", "já está na letra f") perde o sentido, e o caminho
   * atual saberia interpretá-la: `parseInbound` recebe `<conversa_recente>`
   * exatamente para isso. Tirar seria trocar um defeito por outro.
   */
  const contextoRecente = t.historico
    .filter((m) => m.texto?.trim())
    .map((m) => `${m.de === "mae" ? "Responsável" : "Kolo"}: ${m.texto}`)
    .join("\n\n")
    .slice(0, 6000);

  const proposta = await extrairAtualizacoes({
    transcript,
    contextoRecente,
    // ⚠️ NÃO RELER O PERFIL AQUI — PEND-200. Ver `koloVivoResumo` no tipo.
    koloVivoResumo: t.koloVivoResumo,
    membro: t.membroId ? t.membro : null,
    supabase: t.supabase,
    familyId: t.familyId,
    via: t.via,
    // ⚠️ É CONTRA ISTO que cada citação é conferida — e é o turno atual.
    entradaNormalizada: janela.entradaNormalizada,
    fontes: fontesConsultadas,
    /**
     * ⚠️ A ÂNCORA LIGADA, E É ELA QUE TORNA O VAZAMENTO IMPOSSÍVEL.
     *
     * Separar os blocos ORIENTA o modelo; `estrito` VERIFICA. Ele exige
     * `citacao` literal em cada item e `avaliarFatos` confere a citação contra
     * `entradaNormalizada` por substring normalizada (`citacaoConfere`). Um
     * fato lido do `<contexto_anterior>` não consegue citar a fala de agora:
     * sai como `citacao_nao_comprovada` ou `citacao_ausente`, e não como fato.
     *
     * Na bancada do Pedro `n_rejeitados` foi ZERO nos 12 turnos — a guarda
     * existia, estava testada, e nunca tinha sido exercida porque o modo
     * `compativel` não pede citação.
     *
     * O chamador de cada canal fornece suas fontes; não há fallback de origem
     * para transcript, histórico ou identificador técnico do turno.
     */
    modo: "estrito",
    // ⚠️ O CUSTO TEM DE SER SEPARÁVEL. `sombra` marca a medição inofensiva;
    // `escrita` marca a chamada que virou o dono do Perfil Vivo. Sem isto, o
    // relatório de custo da Fase 2 não distingue observar de escrever.
    meta: opts.escrita ? { escrita: true } : { sombra: true },
  });
  const membros = [...(t.membros ?? (t.membroId && t.membro ? [{ id: t.membroId, nome: t.membro.nome }] : []))];
  const compativel = (f: FatoAceito | undefined) => Boolean(f?.fonte && fontesConsultadas.some(s => s.id === f.fonte!.id)
    && (f.camada !== "camada1" || citacaoCompativelComMembro(f.citacao_contexto ?? f.citacao, t.membroId, membros,
      fontesConsultadas.find(s => s.id === f.fonte!.id)!.texto)));
  const recusados = proposta.koloVivo.filter(i => !compativel(i.fato));
  const koloVivo = proposta.koloVivo.filter(i => compativel(i.fato));
  const conquista = proposta.registros?.conquista;
  const desafio = proposta.registros?.desafio;
  const registroCompativel = (r: typeof conquista) => r && fontesConsultadas.some(s => s.id === r.fonte.id)
    && citacaoCompativelComMembro(r.citacao_contexto ?? r.citacao, t.membroId, membros,
      fontesConsultadas.find(s => s.id === r.fonte.id)!.texto);
  const registros = {
    ...(registroCompativel(conquista) ? { conquista } : {}),
    ...(registroCompativel(desafio) ? { desafio } : {}),
  };
  return {
    ...proposta, koloVivo, fatos: koloVivo.map(i => i.fato!), registros,
    conquista: registros.conquista?.texto ?? null, desafio: registros.desafio?.texto ?? null,
    rejeitados: [...proposta.rejeitados, ...recusados.map(i => ({
      candidato: { camada: i.camada, campo: i.campo, subcampo: i.subcampo, valor: i.texto, operacao: i.operacao, citacao: i.fato?.citacao, inferido: i.fato?.inferido },
      motivo: "citacao_nao_comprovada" as const, detalhe: "Fonte ou membro da cláusula não corresponde ao alvo.",
    }))],
    fontesConsultadas,
    diagnosticoFontes: { estado: "ok", n_ids: ids.length, n_fontes: fontesConsultadas.length },
  };
}

export async function medirExtratorEmSombra(t: TurnoParaSombra): Promise<void> {
  if (!extratorSombraLigado()) return;
  // Sem criança o extrator só produziria camada 2, que não é o que esta
  // medição investiga — e o turno sem membro não alimenta o Gate B.
  if (!t.membroId || !t.membro) return;

  const t0 = Date.now();
  try {
    const proposta = await extrairDoTurno(t, { escrita: false });
    const m = metricasDaProposta(proposta);

    await logEvent({
      kind: "extrator_sombra",
      family_account_id: t.familyId,
      persistir: true,
      message: `sombra: ${m.n_camada1} fato(s), ${m.n_balde_de_sobra} no balde de sobra`,
      payload: {
        // ⚠️ PRIMEIRO CAMPO, de proposito: e a chave de cruzamento.
        turno: t.turnoId,
        via: t.via,
        // ⚠️ PEND-200 — distingue a execução ancorada da anterior sem depender
        // de saber de cabeça qual SHA servia o quê na hora da medição.
        modo: "estrito",
        escopo: "turno",
        fontes: proposta.diagnosticoFontes,
        /**
         * ⚠️ PEND-194 FASE 2 — QUEM ESCREVEU O PERFIL NESTE TURNO.
         *
         * Aqui é sempre `atual`, e não por comodidade: este evento só é
         * emitido quando a sombra OBSERVA. Quando o extrator vira dono, o
         * evento é `extrator_escreveu`. Dois `kind` diferentes para dois donos
         * diferentes é o que impede uma consulta de somar as duas populações
         * sem perceber.
         */
        escritor: "atual",
        membro_atipico_id: t.membroId,
        n_itens: m.n_itens,
        n_camada1: m.n_camada1,
        // ⚠️ CHAVES, NUNCA VALORES. `campo.subcampo` diz onde o fato moraria;
        // o que ele diz sobre a criança fica fora daqui.
        chaves: m.chaves,
        n_balde_de_sobra: m.n_balde_de_sobra,
        n_sem_subcampo: m.n_sem_subcampo,
        n_rejeitados: m.n_rejeitados,
        motivos_rejeicao: m.motivos_rejeicao,
        ms: Date.now() - t0,
      },
    });
  } catch (e) {
    // ⚠️ MEDIÇÃO NÃO DERRUBA TURNO. E a falha fica visível: uma sombra que
    // falha em silêncio produziria uma amostra enviesada sem ninguém saber.
    await logEvent({
      kind: "extrator_sombra_falhou",
      family_account_id: t.familyId,
      severity: "warn",
      persistir: true,
      message: e instanceof Error ? e.message : "erro desconhecido",
      payload: { turno: t.turnoId, via: t.via, ms: Date.now() - t0 },
    });
  }
}
