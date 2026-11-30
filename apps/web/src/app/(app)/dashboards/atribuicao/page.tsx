import { createHash } from "node:crypto";
import { requireDashboard } from "@/lib/auth/require-dashboard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { carregarJornadaTrial } from "@/lib/analytics/jornada";
import { AtribuicaoAgregada } from "@/components/dashboard/atribuicao";

export default async function Atribuicao() {
  await requireDashboard();
  const j = await carregarJornadaTrial(createServiceRoleClient());
  // Campanhas e criativos são UTMs livres. No tráfego, referências estáveis
  // preservam a comparação sem publicar o conteúdo digitado nesses campos.
  const grupos = (linhas: typeof j.porCampanha, tipo: string) => linhas.map(l => ({
    ...l, label: tipo + " " + createHash("sha256").update(l.label).digest("hex").slice(0, 12),
  }));
  return <div className="grid gap-6"><p>Histórico de aquisição das contas, em todo o período.</p>
    <AtribuicaoAgregada j={{ ...j, porCampanha: grupos(j.porCampanha, "Campanha"), porCriativo: grupos(j.porCriativo, "Criativo") }} />
  </div>;
}
