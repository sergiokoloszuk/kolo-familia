"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resolveFamily } from "@/lib/auth/current-family";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { temaAylaPorKey, resolverSkillDoTema } from "@/lib/ayla/ayla-por-tema";

const iniciarSchema = z.object({
  tema: z.string().min(1).max(40),
  membroId: z.string().uuid(),
});

export type IniciarEspecialistaResultado =
  | { ok: true; conversaId: string }
  | { ok: false; error: string };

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
    const opcoes = tema.atalhos
      .map((atalho, indice) => `${indice + 1}. **${atalho}**`)
      .join("\n");
    const abertura = `${saudacao} Aqui a gente olha para **${tema.subtitulo.toLowerCase()} de ${membro.nome}**.\n\nPara começar, você pode:\n\n${opcoes}\n\nO que faz mais sentido agora?`;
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
