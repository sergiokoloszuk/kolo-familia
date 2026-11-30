import { requireDashboard } from "@/lib/auth/require-dashboard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { totaisFeedbackAjuda } from "@/lib/analytics/demo-conversao";
import { Bloco } from "@/components/dashboard/blocos";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  await requireDashboard();
  const totais = await totaisFeedbackAjuda(createServiceRoleClient());
  return <Bloco titulo="Feedback das famílias" desc="Contagens da área de Ajuda, em todo o histórico. Inclui registros arquivados.">
    {totais.some(t => t.total === "erro") && <p role="alert">Erro ao consultar o feedback da Ajuda. Recarregue para tentar novamente.</p>}
    {totais.every(t => t.total === 0) ? <p>A Ajuda ainda não registrou feedback.</p> :
      <dl>{totais.map(t => <div key={t.label} className="flex justify-between border-b py-2"><dt>{t.label}</dt><dd>{t.total === "erro" ? "Erro na consulta" : t.total}</dd></div>)}</dl>}
  </Bloco>;
}
