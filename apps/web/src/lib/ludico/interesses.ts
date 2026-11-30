import type { SupabaseClient } from "@supabase/supabase-js";
import { chaveInteresse, lerInteressesPerfil } from "@/lib/kolo-vivo/interesses";

/**
 * OS INTERESSES DA CRIANÇA, pra virar chip de tema.
 *
 * Mesma leitura que o condutor da Ayla já fazia (`carregarInteresses` em
 * rotina-guiada) — trazida pra cá porque agora o app também precisa dela, e
 * duas leituras do mesmo campo divergiriam no primeiro ajuste.
 *
 * ⚠️ SEMPRE filtrado por membro E por família. Um chip de tema que vaza de
 * outra criança é o mesmo erro que pôs a rotina da Manu no Mario, só que mais
 * silencioso: ninguém repara que o dinossauro era do irmão.
 */
export async function interessesDaCrianca(
  supabase: SupabaseClient,
  params: { membroId: string; familyId: string },
): Promise<string[]> {
  try {
    // O vínculo com a família é conferido no MEMBRO — `perfil_vivo_membro` é
    // por membro, e confiar só nele deixaria passar um id de outra conta.
    const { data: membro, error: erroMembro } = await supabase
      .from("membros_atipicos")
      .select("id")
      .eq("id", params.membroId)
      .eq("family_account_id", params.familyId)
      .maybeSingle();
    if (erroMembro || !membro) return [];

    const { data, error } = await supabase
      .from("perfil_vivo_membro")
      .select("family_account_id, membro_atipico_id, como_e, categorias_extras")
      .eq("membro_atipico_id", params.membroId)
      .eq("family_account_id", params.familyId)
      .maybeSingle();
    if (error || !data) return [];
    const estado = lerInteressesPerfil(data, { alvo: params });
    // Chips de tema usam fatos atuais da coleção de temas. Legado/incerteza
    // continuam na memória, sem virarem preferência atual pela edição da gaveta.
    const evitados = new Set(estado.evitados.map(i => chaveInteresse(i.valor)));
    const bruto = estado.atuaisConfirmados.filter(i => i.colecao === "temas" && !evitados.has(chaveInteresse(i.valor))).map(i => i.valor);

    const vistos = new Set<string>();
    const limpos: string[] = [];
    for (const item of bruto) {
      const t = item.trim().replace(/^["'\s]+|["'\s.]+$/g, "");
      // Um chip é uma palavra ou duas. Frase inteira não vira botão.
      if (t.length < 3 || t.length > 24) continue;
      const chave = t.toLowerCase();
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      limpos.push(t.charAt(0).toUpperCase() + t.slice(1));
      if (limpos.length === 4) break;
    }
    return limpos;
  } catch {
    return [];
  }
}

/**
 * A criança tem avatar? Devolve a imagem do que está em uso, pra oferecer como
 * PERSONAGEM dos cartões — que é coisa diferente de tema (o tema é o cenário).
 *
 * Filtrado por família pelo mesmo motivo dos interesses.
 */
export async function avatarDaCrianca(
  supabase: SupabaseClient,
  params: { membroId: string; familyId: string },
): Promise<string | null> {
  try {
    const { data } = await supabase
      .from("avatares_membros_atipicos")
      .select("imagem_url")
      .eq("membro_atipico_id", params.membroId)
      .eq("family_account_id", params.familyId)
      .order("selecionado", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data?.imagem_url as string | null) ?? null;
  } catch {
    return null;
  }
}

export { passosDoTexto, nomeAPartirDosPassos } from "./texto-rotina";
