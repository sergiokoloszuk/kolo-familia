import type { SupabaseClient } from "@supabase/supabase-js";
import { gerarRoteiroRotina, ilustrarCards } from "@/lib/ludico/gerar";
import { pathDeImagem } from "@/lib/storage/imagens";

type RuntimeCards = {
  gerarRoteiro: typeof gerarRoteiroRotina;
  ilustrar: typeof ilustrarCards;
};

const runtimePadrao: RuntimeCards = {
  gerarRoteiro: gerarRoteiroRotina,
  ilustrar: ilustrarCards,
};

export const TIMEOUT_GERACAO_CARDS_MS = 6 * 60 * 1000;

/**
 * Rede de segurança da leitura. Evita polling infinito quando `after()` é
 * interrompido e transforma falso `pronto` histórico em erro recuperável.
 */
export function statusSeguroDosCards(params: {
  status: string;
  updatedAt: string;
  imagens: Array<string | null>;
  agoraMs?: number;
}): string {
  if (params.status === "gerando") {
    const atualizadoEm = new Date(params.updatedAt).getTime();
    const idadeMs = (params.agoraMs ?? Date.now()) - atualizadoEm;
    if (Number.isFinite(idadeMs) && idadeMs > TIMEOUT_GERACAO_CARDS_MS) return "erro";
  }
  if (
    params.status === "pronto" &&
    (!params.imagens.length || params.imagens.some((imagem) => !imagem))
  ) {
    return "erro";
  }
  return params.status;
}

export type GerarCardsRotinaParams = {
  rotinaId: string;
  familyAccountId: string;
  tema: string;
  atividades: string[];
  idade: number | null;
  nomeRotina: string;
  usarAvatar: boolean;
  tarefaIds: string[];
  referenciaUrl?: string;
  arteExistente?: Array<string | null>;
  preservarArte?: boolean;
  /** Identidade e versão devolvidas pela reserva do chamador. */
  membroAtipicoId?: string | null;
  geracaoIniciadaEm?: string;
  /** Retry conserva a referência original; um passo novo pode ainda não ter cena. */
  tarefaAlvoId?: string;
  retomar?: boolean;
};

/** Reserva no banco existente; dois chamadores não ganham a mesma versão. */
export async function reservarGeracaoCardsRotina(
  supabase: SupabaseClient,
  params: {
    rotinaId: string;
    familyAccountId: string;
    statusAnterior: string | null;
    updatedAtAnterior: string;
    tema?: string | null;
  },
): Promise<{ iniciada: boolean; updatedAt: string | null }> {
  if (params.statusAnterior === "gerando") return { iniciada: false, updatedAt: null };
  if (!params.updatedAtAnterior) throw new Error("Não consegui conferir a versão da rotina.");
  let consulta = supabase.from("rotinas")
    .update({ cards_status: "gerando", ...(params.tema !== undefined ? { tema: params.tema } : {}) })
    .eq("id", params.rotinaId).eq("family_account_id", params.familyAccountId)
    .eq("updated_at", params.updatedAtAnterior);
  consulta = params.statusAnterior == null ? consulta.is("cards_status", null) : consulta.eq("cards_status", params.statusAnterior);
  const { data, error } = await consulta.select("id, updated_at").maybeSingle();
  if (error) throw new Error("Não consegui reservar a geração dos cartões.");
  if (!data) return { iniciada: false, updatedAt: null };
  if (!data.updated_at) throw new Error("A reserva não confirmou a versão da rotina.");
  return { iniciada: true, updatedAt: String(data.updated_at) };
}

type TarefaSalva = {
  id: string;
  texto: string;
  nome_tematico: string | null;
  cena: string | null;
  imagem_url: string | null;
};

type RotinaSalva = {
  id: string;
  family_account_id: string;
  membro_atipico_id: string | null;
  tema: string | null;
  historia: string | null;
  mascote_url: string | null;
  cards_status: string;
  updated_at: string;
};

/**
 * Único portão que pode transformar uma geração de cartões em `pronto`.
 *
 * O ilustrador devolve `null` quando esgota os retries. Por isso, sucesso da
 * chamada não é sucesso da rotina: todos os cartões precisam existir, todas as
 * escritas precisam ser aceitas e uma releitura precisa comprovar o resultado.
 */
export async function gerarEConfirmarCardsRotina(
  supabase: SupabaseClient,
  params: GerarCardsRotinaParams,
  runtime: RuntimeCards = runtimePadrao,
): Promise<void> {
  if (!params.tarefaIds.length || params.tarefaIds.length !== params.atividades.length) {
    throw new Error("tarefas da rotina inconsistentes");
  }

  const { data: rotinaData, error: rotinaErro } = await supabase.from("rotinas")
    .select("id, family_account_id, membro_atipico_id, tema, historia, mascote_url, cards_status, updated_at")
    .eq("id", params.rotinaId).eq("family_account_id", params.familyAccountId).maybeSingle();
  const rotina = rotinaData ? { ...rotinaData } as RotinaSalva : null;
  if (rotinaErro || !rotina || rotina.cards_status !== "gerando" || !rotina.updated_at ||
    (params.geracaoIniciadaEm != null && rotina.updated_at !== params.geracaoIniciadaEm) ||
    (params.membroAtipicoId !== undefined && rotina.membro_atipico_id !== params.membroAtipicoId)) {
    throw new Error("A rotina mudou ou não pertence à família e à criança desta geração.");
  }
  let versao = rotina.updated_at;
  const membroDaGeracao = rotina.membro_atipico_id;
  const temaDaGeracao = rotina.tema;
  if (temaDaGeracao?.trim() && temaDaGeracao.trim() !== params.tema.trim()) {
    throw new Error("O tema da rotina mudou. Confira a rotina antes de tentar novamente.");
  }
  if (membroDaGeracao) {
    const { data: membro, error } = await supabase.from("membros_atipicos")
      .select("id").eq("id", membroDaGeracao).eq("family_account_id", params.familyAccountId).maybeSingle();
    if (error || !membro) throw new Error("A criança desta rotina não pertence à família.");
  } else if (params.usarAvatar || params.referenciaUrl) {
    throw new Error("Vincule a rotina à criança antes de usar o avatar dela.");
  }

  // A versão é atualizada somente com o valor devolvido pelo banco após cada
  // escrita da rotina. Não usar relógio local nem reler a versão para adotá-la.
  async function conferirGeracao() {
    const { data, error } = await supabase.from("rotinas")
      .select("id, membro_atipico_id, tema")
      .eq("id", params.rotinaId).eq("family_account_id", params.familyAccountId)
      .eq("cards_status", "gerando").eq("updated_at", versao).maybeSingle();
    if (error || !data || data.membro_atipico_id !== membroDaGeracao || data.tema !== temaDaGeracao) {
      throw new Error("A rotina foi alterada durante a geração. Os cartões salvos foram preservados.");
    }
  }
  async function gravarRotina(patch: Record<string, unknown>) {
    await conferirGeracao();
    let consulta = supabase.from("rotinas").update(patch)
      .eq("id", params.rotinaId).eq("family_account_id", params.familyAccountId)
      .eq("cards_status", "gerando").eq("updated_at", versao);
    consulta = membroDaGeracao == null ? consulta.is("membro_atipico_id", null) : consulta.eq("membro_atipico_id", membroDaGeracao);
    const { data, error } = await consulta.select("id, updated_at").maybeSingle();
    if (error || !data?.updated_at) throw new Error("Não consegui confirmar a gravação da rotina.");
    versao = String(data.updated_at);
  }
  async function finalizarRotina(tarefas: readonly TarefaSalva[]) {
    if (typeof supabase.rpc !== "function") throw new Error("A conclusão atômica da rotina não está disponível.");
    const { data, error } = await supabase.rpc("persistir_cartao_rotina_v1", {
      p_rotina_id: params.rotinaId, p_family_account_id: params.familyAccountId,
      p_membro_atipico_id: membroDaGeracao, p_versao_geracao: versao, p_tema: temaDaGeracao,
      p_tarefa_id: null, p_snapshot: null, p_patch: { cards_status: "pronto" },
      p_operacao: "finalizar", p_tarefas_esperadas: tarefas.map((t) => ({
        id: t.id, texto: t.texto, cena: t.cena, nome_tematico: t.nome_tematico, imagem_url: t.imagem_url,
      })),
    });
    const r = data as { estado?: string; gravou?: boolean; rotina_id?: string; versao_anterior?: string; versao_confirmada?: string; cards_status?: string } | null;
    if (error || !r || r.estado !== "finalizado" || r.gravou !== true || r.rotina_id !== params.rotinaId
      || r.versao_anterior !== versao || !r.versao_confirmada || r.versao_confirmada === versao || r.cards_status !== "pronto") {
      throw new Error("A gravação da rotina não foi confirmada. Os cartões salvos foram preservados.");
    }
    versao = r.versao_confirmada;
  }

  function conferirImagemDaFamilia(url: string) {
    const path = pathDeImagem(url);
    if (!path?.startsWith(`${params.familyAccountId}/`)) {
      throw new Error("A imagem não pertence à família desta rotina.");
    }
  }

  let etapasConferidas = false;
  try {
    const { data: tarefasData, error: tarefasErro } = await supabase.from("rotina_tarefas")
      .select("id, texto, nome_tematico, cena, imagem_url, ordem")
      .eq("rotina_id", params.rotinaId).order("ordem", { ascending: true });
    const tarefas = ((tarefasData ?? []) as TarefaSalva[]).map(t => ({ ...t }));
    if (tarefasErro || tarefas.length !== params.tarefaIds.length || tarefas.some((t, i) =>
      t.id !== params.tarefaIds[i] || t.texto !== params.atividades[i])) {
      throw new Error("As etapas da rotina mudaram. Confira a sequência antes de tentar novamente.");
    }
    if (params.tarefaAlvoId && !tarefas.some(t => t.id === params.tarefaAlvoId)) {
      throw new Error("O cartão não pertence a esta rotina.");
    }
    etapasConferidas = true;
    // O banco é a origem da arte existente. Um array recebido do chamador não
    // autoriza adotar a imagem de outra rotina ou família.
    for (const tarefa of tarefas) if (tarefa.imagem_url) conferirImagemDaFamilia(tarefa.imagem_url);
    const indices = tarefas.flatMap((t, i) =>
      !t.imagem_url && (!params.tarefaAlvoId || params.tarefaAlvoId === t.id) ? [i] : []);
    if (!indices.length) {
      if (tarefas.every(t => t.imagem_url)) {
        await finalizarRotina(tarefas);
        return;
      }
      throw new Error("O cartão selecionado já está salvo. Os outros cartões foram preservados.");
    }

    const temArte = tarefas.some(t => t.imagem_url);
    const estrito = Boolean(params.tarefaAlvoId || (params.retomar && temArte));
    const cenasDisponiveis = indices.every(i => tarefas[i].cena?.trim() && tarefas[i].nome_tematico?.trim());
    if (estrito && !rotina.mascote_url) {
      throw new Error("Falta a referência original deste cartão. Confira o tema da rotina antes de tentar novamente.");
    }
    if (rotina.mascote_url) conferirImagemDaFamilia(rotina.mascote_url);
    if (params.referenciaUrl) conferirImagemDaFamilia(params.referenciaUrl);
    const reutilizarRoteiro = Boolean(cenasDisponiveis && (params.retomar || params.preservarArte || params.tarefaAlvoId));
    // Complementar uma rotina pronta não recria os cartões já salvos. Somente
    // passos sem cena/nome recebem roteiro; a referência visual continua a mesma.
    const indicesRoteiro = estrito
      ? indices.filter(i => !tarefas[i].cena?.trim() || !tarefas[i].nome_tematico?.trim())
      : tarefas.map((_t, i) => i);
    const gerado = reutilizarRoteiro ? null : await runtime.gerarRoteiro(
      {
        tema: params.tema,
        atividades: indicesRoteiro.map(i => params.atividades[i]),
        idade: membroDaGeracao ? params.idade : null,
        nomeRotina: params.nomeRotina,
        usarAvatar: Boolean(membroDaGeracao && params.usarAvatar),
      },
      { supabase, family_account_id: params.familyAccountId },
    );
    if (gerado && (gerado.cards.length !== indicesRoteiro.length || gerado.cards.some((c, i) => c.atividade !== tarefas[indicesRoteiro[i]].texto))) {
      throw new Error("O roteiro não corresponde às etapas desta rotina.");
    }
    const cardsNovos = new Map(indicesRoteiro.map((i, j) => [i, gerado?.cards[j]]));
    const roteiro = {
      historia: reutilizarRoteiro || estrito ? (rotina.historia ?? "") : gerado!.historia,
      mascote: reutilizarRoteiro || estrito ? "personagem já salvo na rotina" : gerado!.mascote,
      cards: tarefas.map((t, i) => ({
        atividade: t.texto,
        nome_tematico: t.nome_tematico?.trim() || cardsNovos.get(i)?.nome_tematico || t.texto,
        cena: t.cena?.trim() || cardsNovos.get(i)?.cena || "",
      })),
    };

    async function alterarTarefa(i: number, patch: Record<string, unknown>) {
      const tarefa = tarefas[i];
      // A RPC confere pai e tarefa na mesma transação. Ausência ou erro nunca
      // reabre o UPDATE separado, vulnerável entre SELECT e escrita.
      if (typeof supabase.rpc !== "function") throw new Error("A gravação atômica dos cartões não está disponível.");
      const { data, error } = await supabase.rpc("persistir_cartao_rotina_v1", {
        p_rotina_id: params.rotinaId, p_family_account_id: params.familyAccountId,
        p_membro_atipico_id: membroDaGeracao, p_versao_geracao: versao, p_tema: temaDaGeracao,
        p_tarefa_id: tarefa.id,
        p_snapshot: { texto: tarefa.texto, cena: tarefa.cena, nome_tematico: tarefa.nome_tematico, imagem_url: tarefa.imagem_url },
        p_patch: patch,
      });
      const r = data as { estado?: string; gravou?: boolean; tarefa_id?: string; versao_confirmada?: string; campos?: Record<string, unknown> } | null;
      if (error || !r || !["salvo", "ja_salvo"].includes(r.estado ?? "") || r.tarefa_id !== tarefa.id
        || r.versao_confirmada !== versao || r.gravou !== (r.estado === "salvo") || !r.campos
        || Object.entries(patch).some(([campo, valor]) => r.campos![campo] !== valor)) {
        throw new Error("O cartão mudou ou sua gravação atômica não foi confirmada. Os cartões salvos foram preservados.");
      }
      Object.assign(tarefa, patch);
    }
    for (const i of indices) {
      const card = roteiro.cards[i];
      if (tarefas[i].cena !== card.cena || tarefas[i].nome_tematico !== card.nome_tematico) {
        await alterarTarefa(i, { cena: card.cena, nome_tematico: card.nome_tematico });
      }
    }
    if (roteiro.historia !== rotina.historia) await gravarRotina({ historia: roteiro.historia });

    // Os workers podem terminar juntos. Encadear as escritas mantém uma única
    // versão esperada da rotina e aguarda o resultado de cada callback.
    let fila: Promise<void> = Promise.resolve();
    const serializar = (tarefa: () => Promise<void>) => {
      const atual = fila.then(tarefa);
      fila = atual.catch(() => {});
      return atual;
    };
    const salvarMascote = (url: string) => serializar(async () => {
      conferirImagemDaFamilia(url);
      if (rotina.mascote_url === url) { await conferirGeracao(); return; }
      if (rotina.mascote_url && (temArte || params.retomar || params.preservarArte || params.tarefaAlvoId)) {
        throw new Error("A referência original da rotina foi preservada.");
      }
      await gravarRotina({ mascote_url: url });
      rotina.mascote_url = url;
    });
    const salvarCard = (i: number, url: string) => serializar(async () => {
      if (!Number.isInteger(i) || i < 0 || i >= tarefas.length) throw new Error("Cartão fora da sequência.");
      conferirImagemDaFamilia(url);
      if (tarefas[i].imagem_url) {
        if (tarefas[i].imagem_url !== url) throw new Error("O cartão pronto não será substituído.");
        return;
      }
      if (!indices.includes(i)) throw new Error("Esta tentativa não inclui o cartão informado.");
      await alterarTarefa(i, { imagem_url: url });
    });
    const { mascoteUrl, imagens } = await runtime.ilustrar(supabase, {
      familyAccountId: params.familyAccountId,
      tema: params.tema,
      mascoteDescricao: roteiro.mascote,
      cards: roteiro.cards,
      referenciaUrl: rotina.mascote_url ?? params.referenciaUrl,
      arteExistente: tarefas.map(t => t.imagem_url),
      indicesParaGerar: indices,
      aoMascotePronto: salvarMascote,
      aoCardPronto: salvarCard,
    });
    await fila;
    // Compatibilidade com runtimes de teste/legado que só devolvem o resultado.
    await salvarMascote(mascoteUrl);
    for (const i of indices) if (imagens[i]) await salvarCard(i, imagens[i]!);

    const { data: gravadas, error: leituraErro } = await supabase
      .from("rotina_tarefas")
      .select("id, texto, nome_tematico, cena, imagem_url")
      .eq("rotina_id", params.rotinaId);
    const idsEsperados = new Set(params.tarefaIds);
    if (leituraErro || gravadas?.length !== tarefas.length || gravadas.some(t => {
      const esperada = tarefas.find(s => s.id === t.id);
      return !idsEsperados.has(String(t.id)) || !esperada ||
        t.texto !== esperada.texto || t.cena !== esperada.cena ||
        t.nome_tematico !== esperada.nome_tematico || t.imagem_url !== esperada.imagem_url;
    })) {
      throw new Error("Não consegui conferir os cartões salvos.");
    }
    const faltam = gravadas.filter(t => !t.imagem_url).length;
    if (faltam) {
      if (params.tarefaAlvoId && gravadas.some(t => t.id === params.tarefaAlvoId && t.imagem_url)) {
        await gravarRotina({ cards_status: "erro" });
        return;
      }
      throw new Error(`cartões incompletos: ${tarefas.length - faltam}/${tarefas.length}`);
    }
    await finalizarRotina(gravadas);
  } catch (erro) {
    if (etapasConferidas) await marcarGeracaoCardsComoErro(supabase, {
      rotinaId: params.rotinaId,
      familyAccountId: params.familyAccountId,
      origem: "gerarEConfirmarCardsRotina",
      erro,
      geracaoIniciadaEm: versao,
    });
    throw erro;
  }
}

export async function marcarGeracaoCardsComoErro(
  supabase: SupabaseClient,
  params: {
    rotinaId: string;
    familyAccountId: string;
    origem: string;
    erro: unknown;
    /** Nunca marcar uma execução nova a partir do catch de uma anterior. */
    geracaoIniciadaEm?: string;
  },
): Promise<void> {
  console.error(
    `[${params.origem}] geração de cartões falhou:`,
    params.erro instanceof Error ? params.erro.message : params.erro,
  );
  if (!params.geracaoIniciadaEm) {
    console.info(`[${params.origem}] sem versão da geração; estado preservado`);
    return;
  }
  const { data, error } = await supabase
    .from("rotinas")
    .update({ cards_status: "erro" })
    .eq("id", params.rotinaId)
    .eq("family_account_id", params.familyAccountId)
    .eq("cards_status", "gerando")
    .eq("updated_at", params.geracaoIniciadaEm)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error(
      `[${params.origem}] não conseguiu registrar erro da geração:`,
      error.message,
    );
  } else if (!data) {
    console.info(`[${params.origem}] estado mudou antes do registro de erro`);
  }
}
