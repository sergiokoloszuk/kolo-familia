import type { SupabaseClient } from "@supabase/supabase-js";
import { webV5InternaPermitida } from "./rollout";

export type MembroHomeV5 = { id: string; nome: string; ativo: boolean | null };
export type PlanoHomeV5 = {
  id: string;
  titulo: string | null;
  tema: string | null;
  resultado: string | null;
  created_at: string;
  membro_atipico_id: string | null;
};

/** Somente leitura. Ainda sem rota ou UI: aguarda o protótipo atualizado. */
export async function carregarHomeV5Interna(params: {
  supabase: SupabaseClient;
  userId: string;
  familyId: string | null;
  alvo?: string | null;
  familias?: string | null;
}) {
  const { supabase, familyId } = params;
  if (!familyId || !["admin", "teste"].includes(params.alvo?.trim() ?? "")) {
    return { estado: "oculta" as const };
  }
  const { data: staff, error: staffError } = await supabase
    .from("controle_acessos")
    .select("ativo")
    .eq("user_id", params.userId)
    .maybeSingle();
  if (staffError || !webV5InternaPermitida({
    alvo: params.alvo, familias: params.familias, familyId,
    isStaff: staff?.ativo === true,
  })) return { estado: "oculta" as const };

  const [perfil, membros, planos] = await Promise.all([
    supabase.from("family_profiles").select("como_chamar, nome_mae")
      .eq("family_account_id", familyId).maybeSingle(),
    supabase.from("membros_atipicos").select("id, nome, ativo")
      .eq("family_account_id", familyId).order("created_at", { ascending: true }),
    supabase.from("planos").select("id, titulo, tema, resultado, created_at, membro_atipico_id")
      .eq("family_account_id", familyId).order("created_at", { ascending: false }).limit(6),
  ]);
  if (perfil.error || membros.error || planos.error) return { estado: "falha_leitura" as const };
  const elenco = (membros.data ?? []) as MembroHomeV5[];
  const ids = new Set(elenco.map(m => m.id));
  const guardados = ((planos.data ?? []) as PlanoHomeV5[])
    .filter(p => p.membro_atipico_id == null || ids.has(p.membro_atipico_id));
  return {
    estado: "disponivel" as const,
    nome: perfil.data?.como_chamar?.trim() || perfil.data?.nome_mae?.trim() || null,
    membros: elenco,
    planos: guardados,
    // Sem status ativo, prioridade, próxima conversa ou conquista inventados.
  };
}
