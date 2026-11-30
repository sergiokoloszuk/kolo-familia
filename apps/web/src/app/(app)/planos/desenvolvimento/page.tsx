import { conferirAcessoAoPlano } from "@/lib/plano-v51/acesso";
import { listarPlanosV51 } from "@/lib/plano-v51/repositorio";
import { PlanoConectado } from "./plano-conectado";
import { lerCriancaAtivaId } from "@/lib/crianca-ativa";
import { interessesAtuais, type LinhaPerfilVivo } from "@/lib/ayla/experimental-contexto";

/** Plano da família autenticada, com dados restritos à família da sessão. */
export default async function DesenvolvimentoPage({ searchParams }: { searchParams: Promise<{ plano?: string; membro?: string; tema?: string }> }) {
  const { family, supabase } = await conferirAcessoAoPlano();
  const [{ data: membros, error }, { data: perfil, error: erroPerfil }, planos, { data: vivos }] = await Promise.all([
    supabase.from("membros_atipicos").select("id,nome,perfil").eq("family_account_id", family.id).eq("ativo", true).order("created_at", { ascending: true }),
    supabase.from("family_profiles").select("como_chamar,nome_mae").eq("family_account_id", family.id).maybeSingle(),
    listarPlanosV51(supabase, family.id),
    supabase.from("perfil_vivo_membro").select("membro_atipico_id, como_e, categorias_extras").eq("family_account_id", family.id),
  ]);
  if (error || erroPerfil) return <p>Não foi possível carregar o contexto. Tente novamente.</p>;
  const interessesPorMembro = new Map<string, string[]>();
  for (const vivo of vivos ?? []) {
    interessesPorMembro.set(String(vivo.membro_atipico_id), interessesAtuais(vivo as LinhaPerfilVivo));
  }
  const { plano, membro, tema } = await searchParams;
  const solicitado = planos.find(p => p.id === plano)?.membroId || membro || await lerCriancaAtivaId();
  const membroInicialId = solicitado ? membros?.find(m => m.id === solicitado)?.id :
    membros?.length === 1 ? membros[0].id : undefined;
  return <PlanoConectado familyId={family.id} nome={perfil?.como_chamar || perfil?.nome_mae || "vamos conversar"} membros={(membros ?? []).map(m => ({ id: m.id, nome: m.nome, cadastro: [
    ...(m.perfil?.trim() ? [{ texto: m.perfil, origem: "Cadastro do membro" }] : []),
    ...(interessesPorMembro.get(m.id) ?? []).map(texto => ({ texto, origem: "Interesse no perfil" })),
  ] }))} planos={planos} planoInicialId={plano} membroInicialId={membroInicialId} temaInicial={tema} />;
}
