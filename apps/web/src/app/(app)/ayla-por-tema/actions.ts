"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resolveFamily } from "@/lib/auth/current-family";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { temaAylaPorKey, resolverSkillDoTema } from "@/lib/ayla/ayla-por-tema";
import {
  CAMPO_PERFIL_POR_TEMA,
  lerPerfilEssencialEspecialistas,
  textoDoPerfilEssencial,
} from "@/lib/ayla/perfil-essencial-especialistas";

const iniciarSchema = z.object({
  tema: z.string().min(1).max(40),
  membroId: z.string().uuid(),
});

export type IniciarEspecialistaResultado =
  | { ok: true; conversaId: string }
  | { ok: false; error: string };

const listaCurtaSchema = z.array(z.string().trim().min(1).max(120)).min(1).max(8);
// A tela oferece 12 categorias de interesse e permite marcar todas. Este campo
// não pode herdar o limite 8 das perguntas anteriores.
const listaInteressesSchema = z
  .array(z.string().trim().min(1).max(120))
  .min(1)
  .max(12);
const salvarPerfilEssencialSchema = z.discriminatedUnion("campo", [
  z.object({
    membroId: z.string().uuid(),
    campo: z.literal("comunicacao"),
    valores: listaCurtaSchema,
  }),
  z.object({
    membroId: z.string().uuid(),
    campo: z.literal("compreensao"),
    valores: listaCurtaSchema,
  }),
  z.object({
    membroId: z.string().uuid(),
    campo: z.literal("interacao"),
    valores: listaCurtaSchema,
  }),
  z.object({
    membroId: z.string().uuid(),
    campo: z.literal("interesses"),
    valores: listaInteressesSchema,
    outroInteresse: z.string().trim().max(120).default(""),
    interessePrincipal: z.string().trim().max(120).default(""),
    comoAjuda: z.array(z.string().trim().min(1).max(120)).max(8).default([]),
  }),
]);

const atualizarRetratoTemaSchema = z.object({
  membroId: z.string().uuid(),
  tema: z.string().min(1).max(40),
  texto: z.string().trim().max(5000),
});

type ResultadoEscrita =
  | { ok: true; atualizadoEm: string }
  | { ok: false; error: string };

async function contextoDeEscrita() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado.");
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não inicializada.");
  await requireActiveWrite(family.id);
  return { supabase, family };
}

export async function salvarPerfilEssencialEspecialistas(
  input: z.infer<typeof salvarPerfilEssencialSchema>,
): Promise<ResultadoEscrita> {
  try {
    const valor = salvarPerfilEssencialSchema.parse(input);
    const { supabase, family } = await contextoDeEscrita();
    const [membroResult, perfilResult] = await Promise.all([
      supabase
        .from("membros_atipicos")
        .select("id")
        .eq("id", valor.membroId)
        .eq("family_account_id", family.id)
        .eq("ativo", true)
        .maybeSingle(),
      supabase
        .from("perfil_vivo_membro")
        .select("categorias_extras")
        .eq("membro_atipico_id", valor.membroId)
        .eq("family_account_id", family.id)
        .maybeSingle(),
    ]);
    if (membroResult.error || perfilResult.error) {
      return { ok: false, error: "Não consegui carregar o Perfil agora." };
    }
    if (!membroResult.data) return { ok: false, error: "Perfil não encontrado." };

    const extras = {
      ...((perfilResult.data?.categorias_extras as Record<string, unknown> | null) ?? {}),
    };
    const atual = lerPerfilEssencialEspecialistas(extras);
    const agora = new Date().toISOString();
    const proximo = {
      ...atual,
      atualizado_em: agora,
      ...(valor.campo === "interesses"
        ? {
            interesses: valor.valores,
            outro_interesse: valor.outroInteresse,
            interesse_principal: valor.interessePrincipal,
            como_interesse_ajuda: valor.comoAjuda,
          }
        : { [valor.campo]: valor.valores }),
    };
    extras.especialistas_essencial = {
      ...proximo,
      texto: textoDoPerfilEssencial(proximo),
    };

    const { error } = await supabase.from("perfil_vivo_membro").upsert(
      {
        membro_atipico_id: valor.membroId,
        family_account_id: family.id,
        categorias_extras: extras,
      },
      { onConflict: "membro_atipico_id" },
    );
    if (error) return { ok: false, error: "Não consegui salvar essa resposta." };

    revalidatePath("/ayla-por-tema");
    return { ok: true, atualizadoEm: agora };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof z.ZodError
          ? "Revise as opções marcadas e tente novamente."
          : error instanceof Error
            ? error.message
            : "Erro inesperado.",
    };
  }
}

export async function atualizarRetratoTema(
  input: z.infer<typeof atualizarRetratoTemaSchema>,
): Promise<ResultadoEscrita> {
  try {
    const valor = atualizarRetratoTemaSchema.parse(input);
    const tema = temaAylaPorKey(valor.tema);
    const campo = tema ? CAMPO_PERFIL_POR_TEMA[tema.key] : null;
    if (!tema || !campo) return { ok: false, error: "Tema não encontrado." };

    const { supabase, family } = await contextoDeEscrita();
    const [membroResult, perfilResult] = await Promise.all([
      supabase
        .from("membros_atipicos")
        .select("id")
        .eq("id", valor.membroId)
        .eq("family_account_id", family.id)
        .eq("ativo", true)
        .maybeSingle(),
      supabase
        .from("perfil_vivo_membro")
        .select("sensorial, categorias_extras")
        .eq("membro_atipico_id", valor.membroId)
        .eq("family_account_id", family.id)
        .maybeSingle(),
    ]);
    if (membroResult.error || perfilResult.error) {
      return { ok: false, error: "Não consegui carregar o retrato agora." };
    }
    if (!membroResult.data) return { ok: false, error: "Perfil não encontrado." };

    const agora = new Date().toISOString();
    const patch: Record<string, unknown> = {
      membro_atipico_id: valor.membroId,
      family_account_id: family.id,
    };
    if (campo === "sensorial") {
      patch.sensorial = {
        ...((perfilResult.data?.sensorial as Record<string, unknown> | null) ?? {}),
        texto: valor.texto,
        atualizado_em: agora,
      };
    } else {
      const extras = {
        ...((perfilResult.data?.categorias_extras as Record<string, unknown> | null) ?? {}),
      };
      extras[campo] = {
        ...((extras[campo] as Record<string, unknown> | null) ?? {}),
        texto: valor.texto,
        atualizado_em: agora,
      };
      patch.categorias_extras = extras;
    }

    const { error } = await supabase
      .from("perfil_vivo_membro")
      .upsert(patch, { onConflict: "membro_atipico_id" });
    if (error) return { ok: false, error: "Não consegui atualizar esse retrato." };

    revalidatePath("/ayla-por-tema");
    return { ok: true, atualizadoEm: agora };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof z.ZodError
          ? "Revise as informações e tente novamente."
          : error instanceof Error
            ? error.message
            : "Erro inesperado.",
    };
  }
}

export async function iniciarConversaEspecialista(
  input: z.infer<typeof iniciarSchema>,
): Promise<IniciarEspecialistaResultado> {
  try {
    const { tema: temaKey, membroId } = iniciarSchema.parse(input);
    const tema = temaAylaPorKey(temaKey);
    if (!tema) return { ok: false, error: "Tema não encontrado." };

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };

    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };
    await requireActiveWrite(family.id);

    const [membroResult, skillsResult] = await Promise.all([
      supabase
        .from("membros_atipicos")
        .select("id, nome")
        .eq("id", membroId)
        .eq("family_account_id", family.id)
        .eq("ativo", true)
        .maybeSingle(),
      supabase
        .from("specialist_prompt_templates")
        .select("name")
        .eq("ativo", true),
    ]);

    if (membroResult.error || skillsResult.error) {
      return { ok: false, error: "Não consegui carregar o especialista agora." };
    }
    const membro = membroResult.data;
    const skills = skillsResult.data;

    if (!membro) return { ok: false, error: "Perfil não encontrado." };
    const skill = resolverSkillDoTema(
      tema,
      (skills ?? []).map((row) => String(row.name)),
    );
    if (!skill) {
      return {
        ok: false,
        error: `A skill de ${tema.nome} ainda não está ativa.`,
      };
    }

    const { data: conversa, error: conversaError } = await supabase
      .from("conversas")
      .insert({
        family_account_id: family.id,
        membro_atipico_id: membro.id,
        titulo: `Ayla · ${tema.nome}`,
        contexto_inicial: {
          origem: "ayla_por_tema",
          tema: tema.key,
          skill,
          prompt_version: "piloto_v1",
        },
      })
      .select("id")
      .single();

    if (conversaError || !conversa) {
      return { ok: false, error: "Não consegui abrir a conversa agora." };
    }

    const primeiroNomeCuidador = String(
      user.user_metadata?.full_name ?? user.user_metadata?.name ?? "",
    )
      .trim()
      .split(/\s+/)[0];
    const saudacao = primeiroNomeCuidador ? `Oi, ${primeiroNomeCuidador}.` : "Oi!";
    const abertura = `${saudacao} Aqui a gente olha para **${tema.subtitulo.toLowerCase()} de ${membro.nome}**.\n\nPara eu não começar do zero, marque abaixo as situações que fazem sentido por aí e escolha qual mais precisa de ajuda agora. Se preferir, você também pode contar com suas palavras.`;
    const { error: mensagemError } = await supabase.from("mensagens_skill").insert({
      conversa_id: conversa.id,
      family_account_id: family.id,
      papel: "assistant",
      conteudo: abertura,
      skills_acionadas: [{ name: skill, display_name: tema.nome, score: 100 }],
      metadata: {
        intencao: "abertura",
        tema: tema.key,
        especialista_tema: tema.key,
        especialista_skill: skill,
        piloto_ayla_por_tema: true,
      },
    });

    if (mensagemError) {
      // A conversa sem abertura é órfã e não serve ao piloto. A remoção é
      // conferida; se falhar, devolvemos erro sem fingir sucesso.
      const { error: rollbackError } = await supabase
        .from("conversas")
        .delete()
        .eq("id", conversa.id)
        .eq("family_account_id", family.id);
      if (rollbackError) {
        console.error("[ayla-por-tema] rollback falhou", rollbackError.message);
      }
      return { ok: false, error: "Não consegui preparar a conversa agora." };
    }

    return { ok: true, conversaId: conversa.id as string };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Erro inesperado.",
    };
  }
}
