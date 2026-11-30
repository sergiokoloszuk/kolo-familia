"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createHash, randomUUID } from "node:crypto";
import { resolveFamily } from "@/lib/auth/current-family";
import { aplicarContribuicoesNoMembro } from "@/lib/kolo-vivo/incorporar";
import { COLECOES_INTERESSE, listaInteresses, planejarEdicaoPreferencias } from "@/lib/kolo-vivo/interesses";
import type { FonteFato } from "@/lib/conhecimento/fato";
import type { ContextoEscritaConhecimento } from "@/lib/kolo-vivo/conhecimento";

export type PreferenciasResult = { ok: true } | { ok: false; error: string };

export type Preferencias = {
  temas: string[];
  midia: string[];
  materiais: string[];
  musicas: string[];
};

const schema = z.object({
  membroId: z.string().uuid(),
  temas: z.array(z.string().trim().min(1)).max(30),
  midia: z.array(z.string().trim().min(1)).max(30),
  materiais: z.array(z.string().trim().min(1)).max(30),
  musicas: z.array(z.string().trim().min(1)).max(30),
  operacaoId: z.string().uuid().optional(),
});

export async function salvarPreferencias(
  input: z.infer<typeof schema>,
): Promise<PreferenciasResult> {
  try {
    const data = schema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };

    // Confirma que o membro é da família (defesa dupla com RLS)
    const { data: membro, error: membroErro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", data.membroId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (membroErro || !membro) return { ok: false, error: "Pessoa não encontrada ou indisponível." };

    const listas = { temas: listaInteresses(data.temas), midia: listaInteresses(data.midia), materiais: listaInteresses(data.materiais), musicas: listaInteresses(data.musicas) };
    const alvo = { family_account_id: family.id, membro_atipico_id: data.membroId };
    const instante = new Date().toISOString();
    const operacaoId = `preferencias:${data.operacaoId ?? randomUUID()}:${createHash("sha256").update(JSON.stringify(listas)).digest("hex")}`;
    const fonte: FonteFato = { id: operacaoId, alvo, papel: "familia", em: instante,
      texto: COLECOES_INTERESSE.map(a => `${a}: ${listas[a].join("; ")}`).join("\n") };
    const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante, operacaoId, confirmacao: { fonteId: fonte.id, em: instante } };
    const recibo = await aplicarContribuicoesNoMembro(supabase, alvo, [], { ...contexto,
      planejarMutacao: perfil => planejarEdicaoPreferencias(perfil, listas, { contexto, fonte }) });
    if ("erro" in recibo) return { ok: false, error: recibo.erro };

    revalidatePath("/configuracoes/preferencias");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
