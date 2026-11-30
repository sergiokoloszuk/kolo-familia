import Link from "next/link";
import { requireDashboard } from "@/lib/auth/require-dashboard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { coorteDe, metricasDemo, percentual, SEM_MEDICAO } from "@/lib/analytics/demo-conversao";
import { Bloco } from "@/components/dashboard/blocos";

export const dynamic = "force-dynamic";
const coortes = { nova: "A partir de 1º/12/2026", historico: "Histórico anterior", tudo: "Tudo" };

export default async function Aquisicao({ searchParams }: { searchParams: Promise<{ coorte?: string }> }) {
  const { isAdmin } = await requireDashboard();
  const coorte = coorteDe((await searchParams).coorte);
  const { iniciadas, usadas, cliquesNaAssinatura } = await metricasDemo(createServiceRoleClient(), coorte);
  const etapas = [
    ["Entrou na demo", iniciadas], ["Criou conta", null], ["Usou a demo", usadas],
    ["Clicou em Assinar", null], ["Abriu o checkout", null], ["Pagou", null], ["Acesso liberado", null],
  ] as const;
  return <div className="flex flex-col gap-6">
    <nav aria-label="Coorte da demonstração" className="flex flex-wrap gap-3">{Object.entries(coortes).map(([id, nome]) =>
      <Link key={id} href={id === "nova" ? "/dashboards" : "/dashboards?coorte=" + id} aria-current={coorte === id ? "page" : undefined}
        className={coorte === id ? "rounded-full bg-brand-purple px-4 py-2 text-white" : "rounded-full border px-4 py-2"}>{nome}</Link>)}</nav>
    <Bloco titulo="Conversão demo → pago" desc="Denominador fixo: demonstrações verificadas e iniciadas na coorte. Cada demonstração conta uma vez.">
      <p>Base da conversão: <strong>{iniciadas === "erro" ? "Erro ao consultar as demonstrações" : iniciadas}</strong></p>
      <p>Pagamento atribuível à demonstração: {SEM_MEDICAO}.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm">
        <thead><tr><th>Etapa</th><th>Total</th><th>% da anterior</th><th>% da base</th></tr></thead>
        <tbody>{etapas.map(([label, n], i) => <tr key={label} className="border-t">
          <th scope="row" className="py-3 pr-3">{label}</th><td>{n === null ? SEM_MEDICAO : n === "erro" ? "Erro na consulta" : n}</td>
          <td>{i === 0 ? "—" : percentual(n, etapas[i-1][1])}</td><td>{percentual(n, iniciadas)}</td>
        </tr>)}</tbody>
      </table></div>
      <p className="mt-3 text-sm">Uso conta demonstrações com pelo menos uma resposta salva da Ayla. O recorte usa a data de início da demonstração, no horário de Brasília.</p>
    </Bloco>
    <Bloco titulo="Cliques na tela de assinatura" desc="Eventos registrados no período da coorte. Uma pessoa pode clicar mais de uma vez.">
      <strong>{cliquesNaAssinatura === "erro" ? "Erro ao consultar os cliques" : cliquesNaAssinatura}</strong>
      <p className="text-sm">Ainda falta o vínculo entre esse clique e a demonstração de origem. A abertura do checkout exige confirmação da página de destino.</p>
    </Bloco>
    <Link href="/dashboards/atribuicao" className="text-brand-purple underline">Ver atribuição por canal, campanha e criativo</Link>
    {isAdmin && <nav className="flex flex-wrap gap-4" aria-label="Análise individual no Admin">
      <Link href="/admin/aquisicao">Aquisição individual no Admin</Link><Link href="/admin/crm">CRM no Admin</Link><Link href="/admin/feedback">Feedback no Admin</Link>
    </nav>}
  </div>;
}
