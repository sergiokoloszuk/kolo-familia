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
import { montarKoloVivoResumo } from "@/lib/kolo-vivo/incorporar";
import { janelaFontesConversa, citacaoCompativelComMembro } from "@/lib/kolo-vivo/fontes-conversa";
import { registrarPropostasWeb, type ConteudoPropostaWeb } from "@/lib/kolo-vivo/propostas-web";
import { confirmarPropostasConversa } from "@/lib/kolo-vivo/confirmar-web";
import { idadeAnos } from "@/lib/idade";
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
});

export async function adicionarMensagemUsuario(
  input: z.infer<typeof adicionarMsgSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { conversaId, texto } = adicionarMsgSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return { ok: false, error: "Conversa não encontrada." };

    const { error } = await supabase.from("mensagens_skill").insert({
      conversa_id: conversaId,
      family_account_id: family.id,
      papel: "user",
      conteudo: texto,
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
// desafio). A proposta fica versionada na fila existente; a confirmação
// relê seus IDs e fontes no servidor antes de aplicar a seleção.
// ============================================================

export type PropostaResult =
  | { ok: true; proposta: PropostaAtualizacao; temMembro: boolean; referencias: { grupoId: string; perfil: string[]; conquista?: string; desafio?: string } }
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

    const { data: msgs, error: erroMensagens } = await supabase
      .from("mensagens_skill")
      .select("id, papel, conteudo, created_at")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: false })
      .limit(60);
    if (erroMensagens) return { ok: false, error: "Não consegui consultar a conversa para preparar o registro." };
    const janela = janelaFontesConversa([...(msgs ?? [])].reverse());
    const { data: membrosDaFamilia, error: erroMembros } = await supabase.from("membros_atipicos")
      .select("id, nome, ativo").eq("family_account_id", family.id);
    if (erroMembros || (conversa.membro_atipico_id && !membrosDaFamilia?.some(m => m.id === conversa.membro_atipico_id && m.ativo !== false))) {
      return { ok: false, error: "Não consegui conferir a pessoa desta conversa. O Perfil foi preservado." };
    }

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
      transcript: janela.transcript,
      entradaNormalizada: janela.entradaNormalizada,
      contextoRecente: janela.contextoRecente,
      modo: "estrito",
      fontes: janela.fontes.filter(m => Boolean(m.id)).map(m => ({
        id: `mensagens_skill:${m.id!}`,
        alvo: { family_account_id: family.id, membro_atipico_id: conversa.membro_atipico_id as string | null },
        papel: "familia" as const,
        // O recorte limita o pedido ao modelo, não a evidência original.
        texto: msgs!.find(original => original.id === m.id)!.conteudo,
        em: m.created_at ?? null,
      })),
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
    const compativel = (f?: { citacao?: string | null; fonte?: { id: string } }) => {
      const original = msgs?.find(m => `mensagens_skill:${m.id}` === f?.fonte?.id);
      return Boolean(original) && citacaoCompativelComMembro(f?.citacao, conversa.membro_atipico_id as string | null, membrosDaFamilia ?? [], original!.conteudo);
    };
    proposta.koloVivo = proposta.koloVivo.filter(i => i.camada === "camada2" || compativel(i.fato));
    proposta.fatos = proposta.fatos.filter(f => f.camada === "camada2" || compativel(f));
    const conteudos: ConteudoPropostaWeb[] = proposta.koloVivo.map(item => ({ destino: "perfil", item }));
    const quantidadePerfil = conteudos.length;
    const conquista = conversa.membro_atipico_id && compativel(proposta.registros?.conquista) ? proposta.registros?.conquista : undefined;
    const desafio = conversa.membro_atipico_id && compativel(proposta.registros?.desafio) ? proposta.registros?.desafio : undefined;
    if (conquista) conteudos.push({ destino: "diario", campo: "conquista", registro: conquista });
    if (desafio) conteudos.push({ destino: "diario", campo: "desafio", registro: desafio });
    const referencia = await registrarPropostasWeb(supabase, {
      alvo: { family_account_id: family.id, membro_atipico_id: conversa.membro_atipico_id as string | null },
      via: "web_conversa", referenciaId: conversaId, conteudos,
    });
    return {
      ok: true,
      proposta: { ...proposta, conquista: conquista?.texto ?? null, desafio: desafio?.texto ?? null },
      temMembro: Boolean(conversa.membro_atipico_id),
      referencias: { grupoId: referencia.grupoId, perfil: referencia.ids.slice(0, quantidadePerfil),
        conquista: conquista ? referencia.ids[quantidadePerfil] : undefined,
        desafio: desafio ? referencia.ids[quantidadePerfil + (conquista ? 1 : 0)] : undefined },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const confirmarSchema = z.object({
  conversaId: z.string().uuid(),
  grupoId: z.string().uuid().optional(),
  ids: z.array(z.string().uuid()).min(1).max(40).optional(),
  // Clientes antigos recebem uma orientação de recarregar; seus textos não são aplicados.
  koloVivo: z.array(z.unknown()).optional(),
  conquista: z.string().nullable().optional(),
  desafio: z.string().nullable().optional(),
});

export async function confirmarAtualizacao(
  input: z.infer<typeof confirmarSchema>,
): Promise<{ ok: true; resumo: string } | { ok: false; error: string }> {
  try {
    const data = confirmarSchema.parse(input);
    const { supabase, family } = await requireFamily();
    await requireActiveWrite(family.id);
    if (!data.grupoId || !data.ids?.length) return { ok: false, error: 'Prepare novamente a proposta antes de salvar. O Perfil foi preservado.' };
    const resumo = await confirmarPropostasConversa(supabase, {
      familyId: family.id, conversaId: data.conversaId, grupoId: data.grupoId, ids: data.ids,
    });
    revalidatePath(`/conversar/${data.conversaId}`);
    revalidatePath('/kolo-vivo');
    revalidatePath('/painel');
    return { ok: true, resumo };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Erro inesperado' };
  }
}
