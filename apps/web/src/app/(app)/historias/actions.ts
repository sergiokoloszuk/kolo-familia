"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { idadeAnos } from "@/lib/idade";
import { gerarRoteiro, ilustrarPaginas, ilustrarPaginasSemAvatar, ilustrarComRetryPublico } from "@/lib/historias/gerar";
import { AVATAR_ESTILOS, AVATAR_ESTILO_VALUES, coerceEstilo } from "@/lib/imagem/avatar-prompt";
import { pathDeImagem } from "@/lib/storage/imagens";
import { resolveFamily } from "@/lib/auth/current-family";
import { trackFeature } from "@/lib/analytics/track";
import { atualizarIntencaoLudico } from "@/lib/ludico/intencao";
import { createHash, randomUUID } from "node:crypto";
import { aplicarContribuicoesNoMembro } from "@/lib/kolo-vivo/incorporar";
import { contextoInteressesPerfil, lerInteressesPerfil, planejarEnriquecimentoInteresse } from "@/lib/kolo-vivo/interesses";
import { qualificarPerfilParaModelo } from "@/lib/kolo-vivo/contexto-conhecimento";
import type { FonteFato } from "@/lib/conhecimento/fato";
import type { ContextoEscritaConhecimento } from "@/lib/kolo-vivo/conhecimento";

/**
 * Busca os bytes do avatar com retry. O bucket é PRIVADO, então baixa via
 * Storage (download por path), não por URL pública — esta dava 400. Retry com
 * backoff pros 5xx transitórios do Storage; fallback de fetch só pra valores
 * que não são do nosso bucket (legado). Service role: roda em background.
 */
async function fetchAvatarBytes(url: string): Promise<Buffer> {
  const path = pathDeImagem(url);
  const storage = createServiceRoleClient().storage.from("imagens");
  let ultimoErro = "";
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      if (path) {
        const { data, error } = await storage.download(path);
        if (!error && data) return Buffer.from(await data.arrayBuffer());
        ultimoErro = error?.message ?? "download vazio";
      } else {
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) return Buffer.from(await res.arrayBuffer());
        ultimoErro = `status ${res.status}`;
      }
    } catch (e) {
      ultimoErro = e instanceof Error ? e.message : String(e);
    }
    if (tentativa < 3) await new Promise((r) => setTimeout(r, 1200 * tentativa));
  }
  throw new Error(
    `Não consegui carregar o avatar (${ultimoErro}). Tente criar de novo; se persistir, recrie o avatar em Configurações → Avatar.`,
  );
}

/**
 * Compreensão ativa (Fatia 3.2): depois de criar a história, a Ayla faz UMA
 * perguntinha de leve pra enriquecer os Gostos da área mais vazia. `area` é a
 * chave em categorias_extras.preferencias; `opcoes` são sugestões de 1 toque.
 */
export type Enriquecimento = {
  area: "materiais" | "temas";
  pergunta: string;
  opcoes: string[];
};

export type CriarHistoriaResult =
  | { ok: true; id: string; enriquecimento?: Enriquecimento | null }
  | { ok: false; error: string };

const schema = z.object({
  membroId: z.string().uuid(),
  descricao: z.string().trim().min(5, "Descreva um pouco mais a história").max(1500),
  nPaginas: z.coerce.number().int().min(3).max(6).default(5),
  // Avatar escolhido pra ESTA história. Se ausente/ inválido, cai no "em uso".
  avatarId: z.string().uuid().optional(),
  personagem: z.enum(["avatar", "animais_floresta", "criancas", "dinossauros", "robos"]).default("avatar"),
  estiloVisual: z.enum(AVATAR_ESTILO_VALUES).default("animacao_3d"),
  intencaoId: z.string().uuid().optional(),
});

const CAMPOS_KV: Record<string, string> = {
  essencial: "O essencial",
  como_e: "Como é / interesses",
  corpo_rotina: "Corpo e rotina",
  desafios_regulacao: "Desafios e regulação",
  sensorial: "Sensorial",
};

/**
 * Fluxo async: insere a história com status='gerando' e retorna o id na hora.
 * O trabalho pesado (Sonnet + N imagens) roda em after() pra escapar do
 * timeout de 60s do Vercel — o leitor mostra skeleton e revalida sozinho.
 */
export async function criarHistoria(
  input: z.infer<typeof schema>,
): Promise<CriarHistoriaResult> {
  try {
    const data = schema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };
    await requireActiveWrite(family.id);

    const { data: membro } = await supabase
      .from("membros_atipicos")
      .select("id, nome, data_nascimento, perfil")
      .eq("id", data.membroId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!membro) return { ok: false, error: "Pessoa não encontrada." };

    // Avatar escolhido pra esta história (se veio avatarId válido do membro);
    // senão, o "em uso". RLS já escopa por família.
    let avatar: { estilo: string | null; imagem_url: string | null } | null = null;
    if (data.avatarId) {
      const r = await supabase
        .from("avatares_membros_atipicos")
        .select("estilo, imagem_url")
        .eq("membro_atipico_id", data.membroId)
        .eq("id", data.avatarId)
        .maybeSingle();
      avatar = r.data;
    }
    if (!avatar) {
      const r = await supabase
        .from("avatares_membros_atipicos")
        .select("estilo, imagem_url")
        .eq("membro_atipico_id", data.membroId)
        .eq("selecionado", true)
        .maybeSingle();
      avatar = r.data;
    }
    if (data.personagem === "avatar" && !avatar?.imagem_url) {
      return {
        ok: false,
        error:
          "Escolha um personagem fictício ou crie o avatar para usar a própria criança na história.",
      };
    }

    // Insert imediato com status='gerando' pra liberar o cliente em <1s.
    const { data: row, error: errInsert } = await supabase
      .from("historias")
      .insert({
        family_account_id: family.id,
        membro_atipico_id: data.membroId,
        titulo: "Criando…",
        conteudo: "",
        imagens: [],
        descricao_input: data.descricao,
        estilo: data.estiloVisual,
        status: "gerando",
      })
      .select("id")
      .single();
    if (errInsert || !row) {
      return { ok: false, error: `Falha ao iniciar a história: ${errInsert?.message}` };
    }
    const historiaId = row.id as string;
    if (data.intencaoId) {
      try {
        await atualizarIntencaoLudico(supabase, {
          id: data.intencaoId,
          familyId: family.id,
          membroId: data.membroId,
          etapa: "gerando",
          avatarId: data.avatarId ?? null,
          artefatoId: historiaId,
        });
      } catch (e) {
        const { error: limparError } = await supabase.from("historias").delete().eq("id", historiaId);
        return {
          ok: false,
          error: `Não consegui preservar o andamento desta história: ${e instanceof Error ? e.message : "erro inesperado"}${limparError ? `; limpeza: ${limparError.message}` : ""}`,
        };
      }
    }
    after(() =>
      trackFeature({ familyId: family.id, evento: "ludico_gerado", detalhe: { tipo: "historia" } }),
    );

    // Pré-carrega o que precisa pro background (não dá pra usar `supabase`
    // dentro do after() porque o request handler já foi fechado).
    const membroSnap = {
      nome: membro.nome as string,
      idade: idadeAnos(membro.data_nascimento as string | null),
      perfil: membro.perfil as string,
    };
    const avatarUrl = avatar?.imagem_url as string | undefined;
    const avatarEstilo = coerceEstilo(data.estiloVisual || avatar?.estilo);
    const personagemDescricao: Record<typeof data.personagem, string> = {
      avatar: `A própria criança ${membroSnap.nome}, representada pelo avatar de referência.`,
      animais_floresta: "Um grupo original de animais da floresta: uma raposa pequena cor de cobre, um coelho cinza de orelhas longas e uma coruja dourada gentil.",
      criancas: `Um pequeno grupo diverso de pessoas fictícias, acolhedoras, com aproximadamente ${membroSnap.idade ?? "a mesma faixa etária da pessoa"} anos, sem representar uma pessoa real específica.`,
      dinossauros: "Três dinossauros infantis originais e amigáveis: um tricerátopo verde, um braquiossauro azul e um tiranossauro pequeno cor de laranja.",
      robos: "Dois robôs infantis originais e amigáveis: um arredondado azul e outro pequeno amarelo, ambos muito expressivos.",
    };

    // Lê Kolo Vivo (resumo + gostos) já aqui — o cliente do user ainda está vivo.
    const { data: kv, error: erroPerfil } = await supabase
      .from("perfil_vivo_membro")
      .select("family_account_id, membro_atipico_id, essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras")
      .eq("membro_atipico_id", data.membroId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    const perfilQualificado = erroPerfil ? null : qualificarPerfilParaModelo(kv, { family_account_id: family.id, membro_atipico_id: data.membroId });
    const resumo = erroPerfil ? "Perfil indisponível nesta leitura; não concluir ausência de informações nem inventar preferências."
      : perfilQualificado
      ? Object.entries(CAMPOS_KV)
          .map(([campo, label]) => {
            const t = ((perfilQualificado as Record<string, { texto?: string } | null>)[campo]?.texto ?? "").trim();
            return t ? `${label}: ${t}` : "";
          })
          .filter(Boolean)
          .join("\n")
      : "";
    const pref =
      ((erroPerfil ? null : kv?.categorias_extras) as { preferencias?: Record<string, unknown> } | null)
        ?.preferencias ?? {};
    const gostos = erroPerfil ? "Interesses indisponíveis nesta leitura."
      : contextoInteressesPerfil(lerInteressesPerfil(kv, { alvo: { familyId: family.id, membroId: data.membroId } }));

    after(async () => {
      const admin = createServiceRoleClient();
      try {
        const avatarBytes = avatarUrl ? await fetchAvatarBytes(avatarUrl) : null;

        const roteiro = await gerarRoteiro(
          {
            membro: membroSnap,
            koloVivoResumo: resumo,
            gostos,
            descricao: data.descricao,
            nPaginas: data.nPaginas,
            personagem: personagemDescricao[data.personagem],
          },
          { supabase: admin, family_account_id: family.id },
        );

        const paginas = avatarBytes
          ? await ilustrarPaginas(admin, roteiro.paginas, {
              familyAccountId: family.id,
              avatarBytes,
              avatarEstilo,
            })
          : await ilustrarPaginasSemAvatar(admin, roteiro.paginas, {
              familyAccountId: family.id,
              personagem: personagemDescricao[data.personagem],
              avatarEstilo,
            });

        const conteudo = paginas.map((p) => p.texto).join("\n\n");
        const imagens = paginas.map((p) => p.imagem_url).filter(Boolean);
        const capa = paginas.find((p) => p.imagem_url)?.imagem_url ?? null;
        const falhasImg = paginas.filter((p) => !p.imagem_url).length;
        const todasFalharam = falhasImg === paginas.length;

        const { error: errPag } = await admin.from("historia_paginas").insert(
          paginas.map((p) => ({
            historia_id: historiaId,
            ordem: p.ordem,
            texto: p.texto,
            fala: p.fala,
            cena: p.cena,
            imagem_url: p.imagem_url,
          })),
        );
        if (errPag) throw new Error(`páginas: ${errPag.message}`);

        const { data: finalizada, error: finalError } = await admin
          .from("historias")
          .update({
            titulo: roteiro.titulo,
            conteudo,
            imagens,
            capa_url: capa,
            status: todasFalharam ? "erro" : "pronta",
            erro: todasFalharam
              ? "Nenhuma ilustração saiu — tente criar de novo."
              : falhasImg > 0
                ? `${falhasImg} ilustraç${falhasImg === 1 ? "ão" : "ões"} falhou — você pode regerar.`
                : null,
          })
          .eq("id", historiaId)
          .select("id")
          .maybeSingle();
        if (finalError || !finalizada) throw new Error(`finalização: ${finalError?.message ?? "história não encontrada"}`);
        if (data.intencaoId) {
          await atualizarIntencaoLudico(admin, {
            id: data.intencaoId,
            familyId: family.id,
            membroId: data.membroId,
            etapa: "concluida",
            avatarId: data.avatarId ?? null,
            artefatoId: historiaId,
          });
        }
      } catch (e) {
        console.error("[historia.after]", e);
        const { error: erroStatus } = await admin
          .from("historias")
          .update({
            status: "erro",
            erro: e instanceof Error ? e.message : "Erro inesperado",
          })
          .eq("id", historiaId);
        if (erroStatus) console.error("[historia.after] falha ao persistir erro", erroStatus);
        if (data.intencaoId) {
          await atualizarIntencaoLudico(admin, {
            id: data.intencaoId,
            familyId: family.id,
            membroId: data.membroId,
            etapa: "erro",
            avatarId: data.avatarId ?? null,
            artefatoId: historiaId,
          }).catch((err) => console.error("[historia.after] falha ao marcar intenção", err));
        }
      } finally {
        revalidatePath("/historias");
        revalidatePath(`/historias/${historiaId}`);
      }
    });

    revalidatePath("/historias");
    return {
      ok: true,
      id: historiaId,
      enriquecimento: erroPerfil ? null : proximoEnriquecimento(membroSnap.nome, pref),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

/**
 * Escolhe a próxima perguntinha de enriquecimento pela área de Gostos mais
 * vazia. Retorna null quando já temos materiais e temas (não fica insistindo).
 */
function proximoEnriquecimento(
  nome: string,
  pref: Record<string, unknown>,
): Enriquecimento | null {
  const temItens = (v: unknown) =>
    Array.isArray(v) && v.some((x) => typeof x === "string" && x.trim().length > 0);

  if (!temItens(pref.materiais)) {
    return {
      area: "materiais",
      pergunta: `Quando ${nome} senta pra criar, o que costuma escolher?`,
      opcoes: ["giz de cera", "guache", "massinha", "lápis de cor"],
    };
  }
  if (!temItens(pref.temas)) {
    return {
      area: "temas",
      pergunta: `Que mundo encanta ${nome} agora?`,
      opcoes: ["dinossauros", "animais", "espaço", "carrinhos", "contos e princesas"],
    };
  }
  return null;
}

const enriquecimentoSchema = z.object({
  membroId: z.string().uuid(),
  area: z.enum(["materiais", "temas"]),
  valor: z.string().trim().min(1).max(60),
  finalidade: z.enum(["tema_historia", "informar_preferencia_atual"]).default("tema_historia"),
  operacaoId: z.string().uuid().optional(),
});

export type EnriquecimentoResult = { ok: true } | { ok: false; error: string };

/**
 * Sem ato explícito de informar gosto, tema pontual é sugestão. Nenhum
 * chamador UI desta action foi localizado na revisão C2 de 23/11/2026.
 */
export async function responderEnriquecimento(
  input: z.input<typeof enriquecimentoSchema>,
): Promise<EnriquecimentoResult> {
  try {
    const data = enriquecimentoSchema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };

    const { data: membro, error: membroErro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", data.membroId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (membroErro || !membro) return { ok: false, error: "Pessoa não encontrada ou indisponível." };

    const alvo = { family_account_id: family.id, membro_atipico_id: data.membroId };
    const instante = new Date().toISOString();
    const operacaoId = `historia-enriquecimento:${data.operacaoId ?? randomUUID()}:${createHash("sha256").update(JSON.stringify([data.area, data.valor, data.finalidade])).digest("hex")}`;
    const fonte: FonteFato = { id: operacaoId, alvo, papel: "familia", em: instante,
      texto: `Área: ${data.area}\nFinalidade: ${data.finalidade}\nValor: ${data.valor}` };
    const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante, operacaoId,
      confirmacao: data.finalidade === "informar_preferencia_atual" ? { fonteId: fonte.id, em: instante } : undefined };
    const recibo = await aplicarContribuicoesNoMembro(supabase, alvo, [], { ...contexto,
      planejarMutacao: perfil => planejarEnriquecimentoInteresse(perfil, data, { contexto, fonte }) });
    if ("erro" in recibo) return { ok: false, error: recibo.erro };

    revalidatePath("/configuracoes/preferencias");
    revalidatePath("/kolo-vivo");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

/* ============================================================
 * Operações no leitor
 * ============================================================ */

export type AcaoResult = { ok: true } | { ok: false; error: string };

const idSchema = z.object({ id: z.string().uuid() });

export async function excluirHistoria(input: { id: string }): Promise<AcaoResult> {
  try {
    const { id } = idSchema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };

    const { error } = await supabase
      .from("historias")
      .delete()
      .eq("id", id)
      .eq("family_account_id", family.id);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/historias");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

export async function incrementarLeituras(input: { id: string }): Promise<void> {
  try {
    const { id } = idSchema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data: family } = await resolveFamily(supabase);
    if (!family) return;

    // Lê + escreve (sem RPC) — chamada infrequente, não vale uma migração.
    const { data } = await supabase
      .from("historias")
      .select("leituras")
      .eq("id", id)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!data) return;
    await supabase
      .from("historias")
      .update({ leituras: (Number(data.leituras) || 0) + 1 })
      .eq("id", id)
      .eq("family_account_id", family.id);
  } catch {
    // métricas não devem travar o leitor
  }
}

const regenSchema = z.object({
  historiaId: z.string().uuid(),
  ordem: z.number().int().min(1).max(6),
});

export async function regenerarPagina(
  input: z.infer<typeof regenSchema>,
): Promise<AcaoResult> {
  try {
    const data = regenSchema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };
    await requireActiveWrite(family.id);

    const { data: historia } = await supabase
      .from("historias")
      .select("id, membro_atipico_id, estilo")
      .eq("id", data.historiaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!historia) return { ok: false, error: "História não encontrada." };

    const { data: pagina } = await supabase
      .from("historia_paginas")
      .select("id, cena")
      .eq("historia_id", data.historiaId)
      .eq("ordem", data.ordem)
      .maybeSingle();
    if (!pagina) return { ok: false, error: "Página não encontrada." };
    const cena = (pagina.cena as string | null) ?? "";
    if (!cena.trim()) {
      return { ok: false, error: "Essa página não tem descrição de cena salva — refaça a história inteira." };
    }

    const { data: avatar } = await supabase
      .from("avatares_membros_atipicos")
      .select("estilo, imagem_url")
      .eq("membro_atipico_id", historia.membro_atipico_id as string)
      .eq("selecionado", true)
      .maybeSingle();
    if (!avatar?.imagem_url) return { ok: false, error: "Avatar não encontrado." };

    let avatarBytes: Buffer;
    try {
      avatarBytes = await fetchAvatarBytes(avatar.imagem_url as string);
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Falha ao carregar avatar." };
    }

    const estilo = coerceEstilo(historia.estilo ?? avatar.estilo);
    const estiloPrompt =
      AVATAR_ESTILOS.find((e) => e.value === estilo)?.prompt ?? AVATAR_ESTILOS[0].prompt;

    const admin = createServiceRoleClient();
    const r = await ilustrarComRetryPublico(admin, {
      cena,
      estiloPrompt,
      avatarBytes,
      familyAccountId: family.id,
    });
    if (!r.url) return { ok: false, error: r.erro ?? "Falha ao gerar imagem." };

    const { error } = await admin
      .from("historia_paginas")
      .update({ imagem_url: r.url })
      .eq("id", pagina.id as string);
    if (error) return { ok: false, error: error.message };

    // Se a história tinha erro de ilustrações, reavalia o status.
    const { data: paginasAtuais } = await admin
      .from("historia_paginas")
      .select("imagem_url")
      .eq("historia_id", data.historiaId);
    const aindaFalta = (paginasAtuais ?? []).some((p) => !p.imagem_url);
    await admin
      .from("historias")
      .update({
        capa_url: r.url,
        status: aindaFalta ? "pronta" : "pronta",
        erro: aindaFalta
          ? `${(paginasAtuais ?? []).filter((p) => !p.imagem_url).length} ilustrações ainda faltam.`
          : null,
      })
      .eq("id", data.historiaId);

    revalidatePath(`/historias/${data.historiaId}`);
    revalidatePath("/historias");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
