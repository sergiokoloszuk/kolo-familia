import { conferirAcessoAoPlano } from "@/lib/plano-v51/acesso";
import { listarPlanosV51 } from "@/lib/plano-v51/repositorio";
import { PlanoConectado } from "./plano-conectado";
import { lerCriancaAtivaId } from "@/lib/crianca-ativa";
import { redirect } from "next/navigation";
import { PLANO_VISIVEL_PARA_FAMILIAS } from "@/lib/plano-visibilidade";

/** Plano da família autenticada, com dados restritos à família da sessão. */
export default async function DesenvolvimentoPage({ searchParams }: { searchParams: Promise<{ plano?: string; membro?: string; tema?: string }> }) {
  if (!PLANO_VISIVEL_PARA_FAMILIAS) redirect("/painel");
  const { family, supabase } = await conferirAcessoAoPlano();
  const [{ data: membros, error }, { data: perfil, error: erroPerfil }, planos] = await Promise.all([
    supabase.from("membros_atipicos").select("id,nome,perfil").eq("family_account_id", family.id).eq("ativo", true).order("created_at", { ascending: true }),
    supabase.from("family_profiles").select("como_chamar,nome_mae").eq("family_account_id", family.id).maybeSingle(),
    listarPlanosV51(supabase, family.id),
  ]);
  if (error || erroPerfil) return <p>Não foi possível carregar o contexto. Tente novamente.</p>;
  const { plano, membro, tema } = await searchParams;
  const solicitado = planos.find(p => p.id === plano)?.membroId || membro || await lerCriancaAtivaId();
  const membroInicialId = solicitado ? membros?.find(m => m.id === solicitado)?.id :
    membros?.length === 1 ? membros[0].id : undefined;
  return <PlanoConectado familyId={family.id} nome={perfil?.como_chamar || perfil?.nome_mae || "vamos conversar"} membros={(membros ?? []).map(m => ({ id: m.id, nome: m.nome, cadastro: m.perfil?.trim() ? [{ texto: m.perfil, origem: "Cadastro do membro" }] : [] }))} planos={planos} planoInicialId={plano} membroInicialId={membroInicialId} temaInicial={tema} />;
}
