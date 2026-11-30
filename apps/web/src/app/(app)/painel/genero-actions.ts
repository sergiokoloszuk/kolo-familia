"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resolveFamily } from "@/lib/auth/current-family";
import { atualizarIdentidadeMembro, atoIdentidadeAutenticado } from "@/lib/identidade/proveniencia";

/**
 * Salva o gênero de um membro a partir do banner do painel. Usado quando
 * algum membro tem `genero = NULL` e a mãe responde direto na home.
 */
const schema = z.object({
  membroId: z.string().uuid(),
  genero: z.enum(["masculino", "feminino", "neutro"]),
});

export type SalvarGeneroResult = { ok: true } | { ok: false; error: string };

export async function salvarGeneroMembro(
  input: z.infer<typeof schema>,
): Promise<SalvarGeneroResult> {
  try {
    const data = schema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Não autenticado." };
    const { data: family } = await resolveFamily(supabase);
    if (!family) return { ok: false, error: "Família não inicializada." };

    const recibo = await atualizarIdentidadeMembro(supabase, family.id, data.membroId, { genero: data.genero }, atoIdentidadeAutenticado(user.id, "painel/genero", true));
    if ("erro" in recibo) return { ok: false, error: recibo.erro };

    revalidatePath("/painel");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
