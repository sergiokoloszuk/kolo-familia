import Link from "next/link";
import { requireDashboard } from "@/lib/auth/require-dashboard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { coorteDe, VIRADA } from "@/lib/analytics/demo-conversao";
import { Bloco, Stat } from "@/components/dashboard/blocos";

export const dynamic = "force-dynamic";

export default async function ResumoCrm({ searchParams }: { searchParams: Promise<{ coorte?: string }> }) {
  const { isAdmin } = await requireDashboard();
  const db = createServiceRoleClient();
  const coorte = coorteDe((await searchParams).coorte);
  const etapas = [
    { label: "Aguardando a equipe", aguardando: true },
    { label: "Em abordagem", aguardando: false, emAbordagem: true },
    { label: "Sem abordagem em andamento", aguardando: false, emAbordagem: false },
  ];
  const totais = await Promise.all(etapas.map(async etapa => {
    let consulta = db.from("crm_leads")
      .select("family_account_id,family_accounts!inner(id)", { count: "exact", head: true })
      .eq("excluido", false).eq("aguardando_resposta", etapa.aguardando);
    if (etapa.emAbordagem !== undefined) consulta = consulta.eq("em_abordagem", etapa.emAbordagem);
    if (coorte === "nova") consulta = consulta.gte("family_accounts.created_at", VIRADA);
    if (coorte === "historico") consulta = consulta.lt("family_accounts.created_at", VIRADA);
    const { count, error } = await consulta;
    return error || count === null ? "Erro na consulta" : count;
  }));
  return <Bloco titulo="CRM · acompanhamento dos leads" desc="Leads com registro no CRM, por situação atual. Cada lead conta uma vez. O período considera a criação da conta.">
    <nav aria-label="Coorte do CRM" className="mb-4 flex flex-wrap gap-4">
      {Object.entries({ nova: "A partir de 1º/12", historico: "Histórico anterior", tudo: "Tudo" }).map(([id, label]) =>
        <Link key={id} aria-current={coorte === id ? "page" : undefined} className="text-brand-purple underline" href={"/dashboards/crm?coorte=" + id}>{label}</Link>)}
    </nav>
    <div className="grid gap-4 sm:grid-cols-3">{etapas.map((etapa, i) =>
      <Stat key={etapa.label} label={etapa.label} value={totais[i]} />)}</div>
    {isAdmin && <Link className="mt-4 inline-block text-brand-purple underline" href="/admin/crm">Abrir acompanhamento individual no Admin</Link>}
  </Bloco>;
}
