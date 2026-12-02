"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { respondAsOutputType } from "@/lib/ia/engine";
import { gerarSecoesPlanoMultiCall, PlanoIncompletoError } from "@/lib/ia/plano";
import { gerarTituloConversa } from "@/lib/ia/titulo";
import { trackFeature } from "@/lib/analytics/track";
import { extrairAtualizacoes, type PropostaAtualizacao } from "@/lib/ia/atualizar";
import { objetivoDaConversa, enquadrarObjetivo } from "@/lib/conducao/objetivo";
import { ofereceuPlano } from "@/lib/ia/marcadores";
import { extrairESalvarEventos } from "@/lib/ayla/eventos";
import {
  OPCOES_CHECAGEM_ESPECIALISTA,
  feedbackEspecialistaRequerResposta,
  type EtapaChecagemEspecialista,
} from "@/lib/ayla/ayla-por-tema";
import {
  MEMBRO_CAMPOS_TOPLEVEL,
  MEMBRO_CAMPOS_EXTRAS,
  membroCampoStorage,
} from "@/lib/kolo-vivo/campos";
import { appendFato, aplicarTextoCampo } from "@/lib/kolo-vivo/incorporar";
import { idadeAnos, hojeLocalISO } from "@/lib/idade";
import { requireActiveWrite, SubscriptionBlockedError } from "@/lib/auth/require-active-write";
import { resolveFamily } from "@/lib/auth/current-family";

/**
 * Em background (after()), gera um título curto e bem-escrito pra conversa e
 * substitui o placeholder cru. Graceful: se a IA falhar, o placeholder fica.
 */
function agendarTituloConversa(familyId: string, conversaId: string, texto: string) {
  after(async () => {
    try {
      const admin = createServiceRoleClient();
      const titulo = await gerarTituloConversa(admin, familyId, texto);
      if (titulo) {
        await admin.from("conversas").update({ titulo }).eq("id", conversaId);
      }
    } catch {
      // título é cosmético — nunca derruba o fluxo da conversa
    }
  });
}

async function requireFamily() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não inicializada");
  return { supabase, user, family };
}

// `enviarMensagem` e o seu `enviarSchema` foram removidos em 06/08/2026: era
// o único caller de `respond()`, e nenhum componente os chamava desde que a
// conversa migrou pro streaming. A conversa viva entra por `criarConversa` /
// `adicionarMensagemUsuario` + `/api/conversar/stream`.

// ============================================================
// Streaming — cria conversa / adiciona mensagem do usuário (a resposta
// da Kolo vem via /api/conversar/stream).
// ============================================================

const criarConversaSchema = z.object({
  membroAtipicoId: z.string().uuid().nullable(),
  texto: z.string().trim().min(1, "Mensagem vazia").max(2000),
  // Opcional para clientes anteriores. O formulário atual preserva o ID no retry.
  requisicaoId: z.string().uuid().optional(),
});

export async function criarConversa(
  input: z.infer<typeof criarConversaSchema>,
): Promise<{ conversaId: string } | { erro: string; assinatura?: boolean }> {
  const { membroAtipicoId, texto, requisicaoId } = criarConversaSchema.parse(input);
  const { supabase, family, user } = await requireFamily();
  // Assinatura: em vez de dar throw (o Next MASCARA a mensagem de server action
  // que sobe sem tratamento → vira "Server Components render error" genérico),
  // devolvemos um sinal pra UI mostrar "quer assinar?" + botão pra /assinatura.
  try {
    await requireActiveWrite(family.id);
  } catch (e) {
    if (e instanceof SubscriptionBlockedError) return { erro: e.message, assinatura: true };
    throw e;
  }

  try {
    if (membroAtipicoId) {
      const { data: membro, error } = await supabase.from("membros_atipicos").select("id")
        .eq("id", membroAtipicoId).eq("family_account_id", family.id).eq("ativo", true).maybeSingle();
      if (error) return { erro: "Não consegui conferir sobre quem é a conversa. Tente novamente." };
      if (!membro) return { erro: "Escolha uma pessoa ativa da sua família ou converse sobre a família em geral." };
    }
    const id = requisicaoId ?? randomUUID();
    // Marca de criação parcial, não um recibo de mensagem nem outra memória.
    // O servidor vincula a operação ao ator/alvo/conteúdo; o hash não vem da UI.
    const assinatura = createHash("sha256").update(JSON.stringify([family.id, user.id, membroAtipicoId, texto])).digest("hex");
    const marca = { versao: 1, assinatura, autor_user_id: user.id };
    const colunasConversa = "id, family_account_id, membro_atipico_id, contexto_inicial";
    const criada = await supabase.from("conversas").insert({
      id, family_account_id: family.id, membro_atipico_id: membroAtipicoId,
      titulo: texto.slice(0, 80), contexto_inicial: { entrada_web_v1: marca },
    }).select(colunasConversa).maybeSingle();
    let conversa = criada.data;
    if (criada.error?.code === "23505") {
      const existente = await supabase.from("conversas").select(colunasConversa)
        .eq("id", id).eq("family_account_id", family.id).maybeSingle();
      if (existente.error) return { erro: "Não consegui conferir o envio anterior. Tente novamente sem alterar o relato." };
      conversa = existente.data;
    } else if (criada.error || !conversa) {
      return { erro: "Não consegui iniciar a conversa. Seu relato ainda não foi confirmado; tente novamente." };
    }
    const anterior = (conversa?.contexto_inicial as { entrada_web_v1?: typeof marca } | null)?.entrada_web_v1;
    if (!conversa || conversa.id !== id || conversa.family_account_id !== family.id
      || conversa.membro_atipico_id !== membroAtipicoId || anterior?.versao !== 1
      || anterior.assinatura !== assinatura || anterior.autor_user_id !== user.id) {
      return { erro: "Este envio não corresponde à conversa anterior. Envie novamente a partir do formulário." };
    }
    const colunasMensagem = "id, conversa_id, family_account_id, papel, conteudo, metadata";
    const inserida = await supabase.from("mensagens_skill").insert({
      id, conversa_id: id, family_account_id: family.id, papel: "user", conteudo: texto,
      metadata: { entrada_web_v1: marca },
    }).select(colunasMensagem).maybeSingle();
    let mensagem = inserida.data;
    const novaMensagem = !inserida.error && Boolean(mensagem);
    if (inserida.error?.code === "23505") {
      const existente = await supabase.from("mensagens_skill").select(colunasMensagem)
        .eq("id", id).eq("conversa_id", id).eq("family_account_id", family.id).maybeSingle();
      if (existente.error) return { erro: "Não consegui conferir sua mensagem anterior. Tente novamente sem alterar o relato." };
      mensagem = existente.data;
    } else if (inserida.error || !mensagem) {
      return { erro: "A conversa foi iniciada, mas não confirmei sua mensagem. Tente novamente sem alterar o relato." };
    }
    const origem = (mensagem?.metadata as { entrada_web_v1?: typeof marca } | null)?.entrada_web_v1;
    if (!mensagem || mensagem.id !== id || mensagem.conversa_id !== id || mensagem.family_account_id !== family.id
      || mensagem.papel !== "user" || mensagem.conteudo !== texto || origem?.assinatura !== assinatura
      || origem.versao !== 1 || origem.autor_user_id !== user.id) {
      return { erro: "Não consegui confirmar o conteúdo da mensagem. O envio não será tratado como concluído." };
    }
    if (novaMensagem) {
      agendarTituloConversa(family.id, id, texto);
      after(() => trackFeature({ familyId: family.id, evento: "conversa_mensagem", detalhe: { nova: true } }));
    }
    return { conversaId: id };
  } catch {
    return { erro: "Não consegui confirmar o envio. Tente novamente sem alterar o relato." };
  }
}

const adicionarMsgSchema = z.object({
  conversaId: z.string().uuid(),
  texto: z.string().trim().min(1, "Mensagem vazia").max(2000),
  especialistaAcao: z.enum(["situacoes", "atalho"]).optional(),
  especialistaSituacoes: z
    .object({
      selecionadas: z.array(z.string().trim().min(1).max(140)).min(1).max(8),
      prioridade: z.string().trim().min(1).max(140),
    })
    .optional(),
});

export async function adicionarMensagemUsuario(
  input: z.infer<typeof adicionarMsgSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { conversaId, texto, especialistaSituacoes, especialistaAcao } = adicionarMsgSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, contexto_inicial")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };
    const contexto = conversa.contexto_inicial as { origem?: string } | null;
    if (especialistaSituacoes || especialistaAcao) {
      if (contexto?.origem !== "ayla_por_tema") {
        return { ok: false, error: "Seleção temática inválida para esta conversa." };
      }
    }
    if (especialistaSituacoes) {
      if (!especialistaSituacoes.selecionadas.includes(especialistaSituacoes.prioridade)) {
        return { ok: false, error: "A prioridade precisa estar entre as situações marcadas." };
      }
    }

    const { error } = await supabase.from("mensagens_skill").insert({
      conversa_id: conversaId,
      family_account_id: family.id,
      papel: "user",
      conteudo: texto,
      metadata:
        especialistaSituacoes || especialistaAcao
          ? {
            especialista_acao: especialistaAcao
              ? { versao: 1, tipo: especialistaAcao }
              : { versao: 1, tipo: "situacoes" },
            ...(especialistaSituacoes ? {
            especialista_situacoes: {
              versao: 1,
              selecionadas: [...new Set(especialistaSituacoes.selecionadas)],
              prioridade: especialistaSituacoes.prioridade,
            },
            } : {}),
          }
        : undefined,
    });
    if (error) return { ok: false, error: `Falha ao enviar: ${error.message}` };

    after(() =>
      trackFeature({ familyId: family.id, evento: "conversa_mensagem", detalhe: { nova: false } }),
    );
    revalidatePath(`/conversar/${conversaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const feedbackEspecialistaSchema = z.object({
  conversaId: z.string().uuid(),
  etapa: z.enum(["compreensao", "viabilidade"]),
  escolha: z.string().trim().min(1).max(80),
});

/**
 * Registra uma checagem do especialista sem tratá-la automaticamente como um
 * novo pedido. Resposta positiva só avança a interface; resposta que pede
 * ajuste continua a conversa e recebe uma nova fala da Ayla.
 */
export async function registrarFeedbackEspecialista(
  input: z.infer<typeof feedbackEspecialistaSchema>,
): Promise<{ ok: true; requerResposta: boolean } | { ok: false; error: string }> {
  try {
    const { conversaId, etapa, escolha } = feedbackEspecialistaSchema.parse(input);
    const permitidas = OPCOES_CHECAGEM_ESPECIALISTA[etapa] as readonly string[];
    if (!permitidas.includes(escolha)) {
      return { ok: false, error: "Opção de avaliação inválida." };
    }

    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);
    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, contexto_inicial")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    const contexto = conversa?.contexto_inicial as { origem?: string; tema?: string } | null;
    if (!conversa || contexto?.origem !== "ayla_por_tema") {
      return { ok: false, error: "Conversa de especialista não encontrada." };
    }

    const requerResposta = feedbackEspecialistaRequerResposta(
      etapa as EtapaChecagemEspecialista,
      escolha,
    );
    const { error } = await supabase.from("mensagens_skill").insert({
      conversa_id: conversaId,
      family_account_id: family.id,
      papel: "user",
      conteudo: escolha,
      metadata: {
        especialista_feedback: {
          versao: 1,
          etapa,
          escolha,
          requer_resposta: requerResposta,
        },
      },
    });
    if (error) return { ok: false, error: `Falha ao registrar avaliação: ${error.message}` };

    after(() =>
      trackFeature({
        familyId: family.id,
        evento: "especialista_feedback",
        detalhe: { etapa, escolha, tema: contexto.tema ?? null },
      }),
    );
    revalidatePath(`/conversar/${conversaId}`);
    return { ok: true, requerResposta };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ============================================================
// Mais ajuda na conversa — gera um output_type sobre o MESMO tema,
// sem o usuário redigitar o problema. Vira uma nova mensagem da Kolo.
// ============================================================

export type AcaoResult = { ok: true } | { ok: false; error: string };

/**
 * Apaga uma conversa da família (cascata leva as mensagens). Ação da
 * própria usuária na lista de conversas anteriores.
 */
export async function deletarConversa(
  input: { conversaId: string },
): Promise<AcaoResult> {
  try {
    const { conversaId } = z.object({ conversaId: z.string().uuid() }).parse(input);
    const { supabase, family } = await requireFamily();
    const { error } = await supabase
      .from("conversas")
      .delete()
      .eq("id", conversaId)
      .eq("family_account_id", family.id);
    if (error) return { ok: false, error: `Falha ao apagar: ${error.message}` };
    revalidatePath("/estrategias");
    revalidatePath("/conversar");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const apoioSchema = z.object({
  conversaId: z.string().uuid(),
  outputTypeKey: z.string().min(1),
});

export async function pedirApoioNaConversa(
  input: z.infer<typeof apoioSchema>,
): Promise<AcaoResult> {
  try {
    const { conversaId, outputTypeKey } = apoioSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };

    const { data: tipo } = await supabase
      .from("output_types")
      .select("key, label, prompt_template")
      .eq("key", outputTypeKey)
      .eq("ativo", true)
      .maybeSingle();
    if (!tipo) return { ok: false, error: "Tipo de ajuda não encontrado." };

    // Reaproveita o contexto: o "pedido" é o que o adulto já contou na conversa.
    const { data: msgs } = await supabase
      .from("mensagens_skill")
      .select("papel, conteudo")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: true });
    const pedido =
      (msgs ?? [])
        .filter((m) => m.papel === "user")
        .map((m) => m.conteudo as string)
        .join("\n")
        .slice(0, 1800) || "Sobre o tema desta conversa.";

    const resposta = await respondAsOutputType({
      supabase,
      familyId: family.id,
      membroAtipicoId: conversa.membro_atipico_id as string | null,
      outputType: {
        key: tipo.key,
        label: tipo.label,
        prompt_template: tipo.prompt_template,
      },
      pedido,
    });

    const { error } = await supabase.from("mensagens_skill").insert({
      conversa_id: conversaId,
      family_account_id: family.id,
      papel: "assistant",
      conteudo: resposta.texto,
      skills_acionadas: resposta.skillsAcionadas,
      output_type: tipo.key,
      tokens_input: resposta.uso.tokens_input,
      tokens_output: resposta.uso.tokens_output,
    });
    if (error) return { ok: false, error: `Falha ao salvar: ${error.message}` };

    revalidatePath(`/conversar/${conversaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ============================================================
// Plano completo — monta UM plano (por seções) sobre o tema da conversa,
// numa única chamada. Salvo em `planos`; a tela /planos/[id] renderiza.
// ============================================================

export async function criarPlanoDaConversa(
  input: { conversaId: string },
): Promise<{ ok: true; planoId: string } | { ok: false; error: string }> {
  try {
    const { conversaId } = z.object({ conversaId: z.string().uuid() }).parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };

    const { data: msgs } = await supabase
      .from("mensagens_skill")
      .select("papel, conteudo")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: true });

    // ⚠️ ATÉ 11/08/2026 ISTO ERA `.filter(papel === "user").join().slice(0,1800)`.
    //
    // Três coisas se perdiam, e a auditoria de PEND-027 mediu as três: o
    // REFINAMENTO construído na conversa (a frase que nomeia o problema real
    // costuma ser da Ayla), o peso do ACEITE ("sim" entrava com o mesmo peso de
    // tudo) e a MUDANÇA DE DIREÇÃO (objetivo antigo e novo competiam sem
    // hierarquia). Numa conversa longa, o corte de 1.800 ainda podia decapitar
    // justamente a última decisão da família.
    //
    // A regra agora está em `lib/conducao/objetivo.ts`, e o enquadramento —
    // objetivo em destaque, resto subordinado — é a semântica que o WhatsApp já
    // usa desde 03/08. A SELEÇÃO das mensagens continua sendo de cada canal.
    const turnos = (msgs ?? [])
      .map((m) => ({
        de: (m.papel === "user" ? "familia" : "ayla") as "familia" | "ayla",
        texto: (m.conteudo as string) ?? "",
        ofereceuPlano: m.papel === "assistant" && ofereceuPlano(m.conteudo as string),
      }))
      .filter((t) => t.texto.trim());
    const alvo = objetivoDaConversa(turnos);
    const desafio = alvo ? enquadrarObjetivo(alvo) : "Sobre o tema desta conversa.";

    const membroAtipicoId = conversa.membro_atipico_id as string | null;

    // Cria o plano VAZIO na hora (secoes=[]) e devolve o id em <1s. A geração
    // pesada (Sonnet) roda em segundo plano (after) e preenche via UPDATE; a
    // tela /planos/[id] mostra "montando…" e atualiza sozinha quando fica
    // pronto. Sem espera travada no clique, sem risco de timeout no usuário.
    const { data: row, error: insErr } = await supabase
      .from("planos")
      .insert({
        family_account_id: family.id,
        membro_atipico_id: membroAtipicoId,
        conversa_id: conversaId,
        titulo: "Montando seu plano…",
        secoes: [],
        origem: "estrategias",
      })
      .select("id")
      .single();
    if (insErr || !row) {
      return { ok: false, error: `Não consegui iniciar o plano: ${insErr?.message}` };
    }
    const planoId = row.id as string;
    after(() =>
      trackFeature({ familyId: family.id, evento: "plano_solicitado", detalhe: { origem: "estrategias" } }),
    );

    after(async () => {
      const admin = createServiceRoleClient();
      try {
        const { titulo, tema, secoes } = await gerarSecoesPlanoMultiCall({
          supabase: admin,
          familyId: family.id,
          membroAtipicoId,
          desafio,
        });
        await admin.from("planos").update({ titulo, tema, secoes }).eq("id", planoId);
      } catch (e) {
        console.error("[plano.after]", e);
        // Plano incompleto não é "erro genérico": as seções práticas não vieram
        // e a gente preferiu não entregar pela metade. Vale dizer isso.
        const incompleto = e instanceof PlanoIncompletoError;
        await admin
          .from("planos")
          .update({
            titulo: "Não consegui montar o plano",
            secoes: [
              {
                tipo: "__erro__",
                titulo: "",
                conteudo_markdown: incompleto
                  ? "A parte prática do plano — o que fazer no dia a dia — não veio desta vez, e eu não quis te entregar pela metade. Peça de novo nas Estratégias: costuma sair completo na segunda tentativa."
                  : "Tive um problema ao montar este plano. Volte às Estratégias e tente gerar de novo em instantes.",
              },
            ],
          })
          .eq("id", planoId);
      }
    });

    revalidatePath("/planos");
    return { ok: true, planoId };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

// ============================================================
// Atualizar — a IA propõe o que registrar (Kolo Vivo / conquista /
// desafio). proporAtualizacao só LÊ; confirmarAtualizacao grava o que
// o usuário deixou marcado no preview.
// ============================================================

export type PropostaResult =
  | { ok: true; proposta: PropostaAtualizacao; temMembro: boolean }
  | { ok: false; error: string };

const conversaIdSchema = z.object({ conversaId: z.string().uuid() });

export async function proporAtualizacao(
  input: z.infer<typeof conversaIdSchema>,
): Promise<PropostaResult> {
  try {
    const { conversaId } = conversaIdSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id, membros_atipicos(nome, data_nascimento, perfil)")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };

    const { data: msgs } = await supabase
      .from("mensagens_skill")
      .select("papel, conteudo")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: true });
    const transcript = (msgs ?? [])
      .map((m) => `${m.papel === "user" ? "Responsável" : "Kolo"}: ${m.conteudo}`)
      .join("\n\n")
      .slice(0, 8000);

    const rel = conversa.membros_atipicos as
      | { nome: string; data_nascimento: string | null; perfil: string }
      | { nome: string; data_nascimento: string | null; perfil: string }[]
      | null;
    const membroRow = rel ? (Array.isArray(rel) ? rel[0] : rel) : null;
    const membro = membroRow
      ? {
          nome: membroRow.nome,
          idade: idadeAnos(membroRow.data_nascimento),
          perfil: membroRow.perfil,
        }
      : null;

    const koloVivoResumo = await montarKoloVivoResumo(
      supabase,
      family.id,
      conversa.membro_atipico_id as string | null,
    );

    const proposta = await extrairAtualizacoes({
      transcript,
      koloVivoResumo,
      membro,
      // ⚠️ SERVICE ROLE, e só pra medir. `api_calls` é auditoria: a RLS recusa
      // o INSERT da sessão da família. Foi exatamente assim que `conversa_web`
      // ficou com ZERO registros por meses (ver `stream/route.ts`). Todo o
      // resto desta action continua passando pela RLS da família.
      supabase: createServiceRoleClient(),
      familyId: family.id,
      via: "web_conversa",
      meta: { conversa_id: conversaId },
    });
    return {
      ok: true,
      proposta,
      temMembro: Boolean(conversa.membro_atipico_id),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const confirmarSchema = z.object({
  conversaId: z.string().uuid(),
  koloVivo: z
    .array(
      z.object({
        camada: z.enum(["camada1", "camada2"]),
        campo: z.string().min(1),
        subcampo: z.string().trim().nullable().optional(),
        texto: z.string().trim().min(1),
        operacao: z.enum(["adicionar", "reescrever"]).default("adicionar"),
      }),
    )
    .default([]),
  conquista: z.string().trim().min(1).nullable().default(null),
  desafio: z.string().trim().min(1).nullable().default(null),
});

const FAMILIA_CAMPOS = ["composicao", "rotina", "recursos", "dinamica"] as const;

/**
 * ⚠️ `appendFato` e `aplicarTextoCampo` MORAVAM AQUI, copiados de
 * `lib/kolo-vivo/incorporar.ts`.
 *
 * As duas cópias eram idênticas — conferido removendo comentários e espaços:
 * a única diferença era a palavra `export`. Não havia divergência de
 * comportamento a resolver; havia duas verdades esperando para divergir na
 * primeira correção feita de um lado só. O merge do Kolo Vivo é UM.
 */

export async function confirmarAtualizacao(
  input: z.infer<typeof confirmarSchema>,
): Promise<{ ok: true; resumo: string } | { ok: false; error: string }> {
  try {
    const data = confirmarSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id")
      .eq("id", data.conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };
    const membroId = conversa.membro_atipico_id as string | null;

    const partes: string[] = [];
    const now = new Date().toISOString();

    const membroItens = data.koloVivo.filter(
      (it) => it.camada === "camada1" && membroCampoStorage(it.campo) !== null,
    );
    const familiaItens = data.koloVivo.filter(
      (it) => it.camada === "camada2" && (FAMILIA_CAMPOS as readonly string[]).includes(it.campo),
    );

    // Kolo Vivo do membro — aplica DIRETO (já revisado no preview), anexando ao
    // texto existente. Campos legados vão em colunas; os domínios novos
    // (nutricional, sono, comunicacao…) em categorias_extras.
    if (membroItens.length > 0 && membroId) {
      const { data: atual } = await supabase
        .from("perfil_vivo_membro")
        .select(
          "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
        )
        .eq("membro_atipico_id", membroId)
        .maybeSingle();

      const toplevel: Record<string, Record<string, unknown>> = {};
      for (const campo of MEMBRO_CAMPOS_TOPLEVEL) {
        toplevel[campo] = (atual?.[campo] as Record<string, unknown>) ?? {};
      }
      const extras: Record<string, unknown> =
        (atual?.categorias_extras as Record<string, unknown>) ?? {};

      for (const it of membroItens) {
        const onde = membroCampoStorage(it.campo);
        if (onde === "toplevel") {
          const prev = (toplevel[it.campo].texto as string) ?? "";
          toplevel[it.campo] = {
            ...toplevel[it.campo],
            texto: aplicarTextoCampo(it.campo, prev, it),
            atualizado_em: now,
          };
        } else if (onde === "extras") {
          const atualCampo = (extras[it.campo] as Record<string, unknown>) ?? {};
          const prev = (atualCampo.texto as string) ?? "";
          extras[it.campo] = {
            ...atualCampo,
            texto: aplicarTextoCampo(it.campo, prev, it),
            atualizado_em: now,
          };
        }
      }

      const { error } = await supabase
        .from("perfil_vivo_membro")
        .upsert(
          {
            membro_atipico_id: membroId,
            family_account_id: family.id,
            ...toplevel,
            categorias_extras: extras,
          },
          { onConflict: "membro_atipico_id" },
        );
      if (error) return { ok: false, error: `Falha ao salvar no Perfil: ${error.message}` };
      partes.push(`${membroItens.length} ${membroItens.length === 1 ? "item" : "itens"} no Perfil`);

      // Linha do tempo (Livro Vivo): a WEB também alimenta a Evolução/relatório —
      // se um fato confirmado for uma evolução, grava um marco DATADO (mesmo
      // extrator do WhatsApp). Em after() + service-role: não trava o "confirmar"
      // e é bônus (nunca quebra o salvamento).
      const fatosConfirmados = membroItens.map((it) => it.texto).join("\n");
      after(async () => {
        try {
          await extrairESalvarEventos(
            createServiceRoleClient(),
            family.id,
            membroId,
            fatosConfirmados,
          );
        } catch {
          /* linha do tempo é bônus */
        }
      });
    }

    // Kolo Vivo da família — mesma lógica de anexar.
    if (familiaItens.length > 0) {
      const { data: atual } = await supabase
        .from("perfil_vivo_familia")
        .select("composicao, rotina, recursos, dinamica")
        .eq("family_account_id", family.id)
        .maybeSingle();
      const secoes: Record<string, Record<string, unknown>> = {};
      for (const campo of FAMILIA_CAMPOS) {
        secoes[campo] = (atual?.[campo] as Record<string, unknown>) ?? {};
      }
      for (const it of familiaItens) {
        const prev = (secoes[it.campo].texto as string) ?? "";
        const novoTexto = it.operacao === "reescrever" ? it.texto : appendFato(prev, it.texto);
        secoes[it.campo] = { ...secoes[it.campo], texto: novoTexto, atualizado_em: now };
      }
      const { error } = await supabase
        .from("perfil_vivo_familia")
        .upsert({ family_account_id: family.id, ...secoes });
      if (error) return { ok: false, error: `Falha ao salvar no Perfil da família: ${error.message}` };
      partes.push(`${familiaItens.length} ${familiaItens.length === 1 ? "item" : "itens"} no Perfil da família`);
    }

    // Conquista/desafio → diário (precisa de criança vinculada).
    if (membroId && (data.conquista || data.desafio)) {
      const { error } = await supabase.from("diarios").insert({
        family_account_id: family.id,
        membro_atipico_id: membroId,
        data: hojeLocalISO(),
        conquista: data.conquista ?? null,
        desafio: data.desafio ?? null,
        origem: "app",
        incompleto: true,
      });
      if (error) return { ok: false, error: `Falha ao registrar no diário: ${error.message}` };
      if (data.conquista) partes.push("conquista registrada");
      if (data.desafio) partes.push("desafio registrado");
    }

    if (partes.length === 0) {
      return { ok: false, error: "Nada selecionado pra registrar." };
    }

    revalidatePath(`/conversar/${data.conversaId}`);
    revalidatePath("/kolo-vivo");
    revalidatePath("/painel");
    return { ok: true, resumo: partes.join(" · ") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

/**
 * Resumo compacto do Kolo Vivo atual — dado à IA pra ela não re-sugerir o
 * que já está registrado.
 */
async function montarKoloVivoResumo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  familyId: string,
  membroId: string | null,
): Promise<string> {
  const linhas: string[] = [];

  if (membroId) {
    const { data: pvm } = await supabase
      .from("perfil_vivo_membro")
      .select(
        "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
      )
      .eq("membro_atipico_id", membroId)
      .maybeSingle();
    if (pvm) {
      // Toplevel legados.
      for (const campo of MEMBRO_CAMPOS_TOPLEVEL) {
        const resumo = resumoCampo((pvm as Record<string, unknown>)[campo]);
        if (resumo) linhas.push(`[criança/${campo}] ${resumo}`);
      }
      // Domínios novos (categorias_extras) — sem isto, o extrator não enxerga
      // o que já existe nesses domínios e acaba propondo duplicado.
      const extras = (pvm.categorias_extras as Record<string, unknown> | null) ?? {};
      for (const campo of MEMBRO_CAMPOS_EXTRAS) {
        const resumo = resumoCampo(extras[campo]);
        if (resumo) linhas.push(`[criança/${campo}] ${resumo}`);
      }
    }
  }

  const { data: pvf } = await supabase
    .from("perfil_vivo_familia")
    .select("composicao, rotina, recursos, dinamica")
    .eq("family_account_id", familyId)
    .maybeSingle();
  if (pvf) {
    for (const campo of ["composicao", "rotina", "recursos", "dinamica"] as const) {
      const resumo = resumoCampo(pvf[campo]);
      if (resumo) linhas.push(`[família/${campo}] ${resumo}`);
    }
  }

  return linhas.join("\n");
}

function resumoCampo(json: unknown): string {
  if (!json || typeof json !== "object") return "";
  const obj = json as Record<string, unknown>;
  if (typeof obj.texto === "string" && obj.texto.trim()) return obj.texto.trim();
  // Onboarding rápido grava listas (interesses, desafios_iniciais, etc.).
  const partes: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k === "atualizado_em") continue;
    if (typeof v === "string" && v.trim()) partes.push(v.trim());
    else if (Array.isArray(v)) partes.push(v.filter((x) => typeof x === "string").join("; "));
  }
  return partes.filter(Boolean).join(" · ");
}
