import { rotulosTrafego } from "@/lib/analytics/rotulos-trafego";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { carregarComportamento } from "@/lib/analytics/dashboard";
import { Bloco, BarList, Stat, Vazio } from "@/components/dashboard/blocos";
import { requireDashboard } from "@/lib/auth/require-dashboard";
import { comportamentoAtual } from "@/lib/analytics/uso-comportamento-admin";

/**
 * Dashboard 2 — Comportamento & Uso. Responde: "o que as famílias mais fazem?"
 * — pra a equipe de tráfego dar ênfase no anúncio. O acesso e o cabeçalho ficam
 * no layout. Anônimo (agregado, sem conteúdo de criança).
 */
export const dynamic = "force-dynamic";

export default async function ComportamentoUsoPage({ searchParams }: { searchParams?: Promise<{ testes?: string }> } = {}) {
  // Guarda AQUI, antes de qualquer consulta: o layout roda em paralelo e não
  // impede esta página de buscar dados (ver lib/auth/require-dashboard.ts).
  await requireDashboard();
  const preview = process.env.VERCEL_ENV === "preview";
  const incluirTestes = preview && (await searchParams)?.testes === "1";
  const db = createServiceRoleClient();
  const [d, uso] = await Promise.all([
    carregarComportamento(db, { incluirTestes, agregado: true }),
    comportamentoAtual(db, new Date(), { incluirTestes }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <p className="-mt-2 text-sm text-muted-foreground">
        O que as famílias mais fazem — pra dar ênfase no anúncio.
      </p>
      <div className="rounded-xl border p-3 text-sm">
        <p>{incluirTestes ? "Inclui contas internas e de teste deste banco de prévia." : "Contas internas e de teste excluídas. O uso de QA não representa famílias reais."}</p>
        {preview && <a className="mt-2 inline-block min-h-11 underline" href={incluirTestes ? "/dashboards/comportamento" : "?testes=1"}>{incluirTestes ? "Excluir contas de teste" : "Incluir contas de teste"}</a>}
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Famílias" value={d.totalFamilias} sub="Contas no recorte selecionado" />
        <Stat label="Ativas 7 dias" value={d.ativas7} sub={`${d.ativas30} em 30 dias · atividade registrada`} />
        <Stat label="Completude média do Kolo Vivo" value={`${d.completudeMedia}%`} />
        <Stat label="Ayla (WhatsApp)" value={d.aylaInbound} sub="mensagens (90d)" />
        <Stat label="Web — conversas" value={d.webConversas} sub="90 dias" />
      </section>
      <Bloco titulo="Uso e retorno" desc="Contagens do recorte selecionado. Retorno = visita autenticada em dois dias de Brasília. Sem evento registrado não comprova ausência de uso.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Voltaram à Web (90d)" value={uso.retorno.voltaram} sub={`De ${uso.retorno.visitaram} famílias com visita registrada`} />
          <Stat label="Timer iniciado (90d)" value={uso.timer} sub="Somente partidas registradas pelo botão Iniciar" />
          <Stat label="Avatares com imagem salva" value={uso.avatares} />
          <Stat label="Planos V5.1 salvos" value={uso.v51} />
          <Stat label="Planos anteriores salvos" value={uso.antigos} />
          <Stat label="Combinados V5.1 confirmados" value={uso.combinados} />
        </div>
      </Bloco>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Features mais usadas" desc="Registro, conversa, lúdico, plano…">
          {d.featureRank.length ? <BarList items={rotulosTrafego(d.featureRank)} /> : <Vazio texto="Sem eventos de uso registrados neste recorte. Isso não comprova ausência de uso anterior ao tracking." />}
        </Bloco>
        <Bloco titulo="Telas mais visitadas" desc="Do tracking — enche com o uso.">
          {d.telaRank.length ? <BarList items={rotulosTrafego(d.telaRank)} /> : <Vazio texto="Sem visitas registradas neste recorte. Só medimos visitas captadas pelo tracking." />}
        </Bloco>
        <Bloco titulo="Kolo Vivo — temas preenchidos" desc="Domínios com conteúdo (agregado).">
          <BarList items={d.domRank} />
        </Bloco>
        <Bloco titulo="Desafios mais recorrentes" desc="Áreas dos desafios registrados (90d).">
          <BarList items={d.desafioRank} />
        </Bloco>
        <Bloco titulo="Lúdico — o que e quanto" desc="Total gerado e quantas famílias usaram.">
          <ul className="flex flex-col gap-2">
            {d.ludico.map((l) => (
              <li key={l.label} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{l.label}</span>
                <span className="text-muted-foreground">
                  <strong className="text-foreground">{l.n}</strong> · {l.fam} família(s)
                </span>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>

    </div>
  );
}
