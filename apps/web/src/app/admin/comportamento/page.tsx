import { comportamentoAtual } from "@/lib/analytics/uso-comportamento-admin";
import { rotulosTrafego } from "@/lib/analytics/rotulos-trafego";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { capitalizarNome } from "@/lib/nome";
import { carregarComportamento, FUNIL_ASSINATURA, type FamRow } from "@/lib/analytics/dashboard";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Bloco, BarList, Stat, TabelaFamilias, Vazio } from "@/components/dashboard/blocos";

/**
 * Dashboard de COMPORTAMENTO (admin) — visão completa, com nomes e drill-down.
 * A versão anônima pro analista de tráfego vive em /dashboards.
 */
export const dynamic = "force-dynamic";

export default async function AdminComportamentoPage({ searchParams }: { searchParams?: Promise<{ testes?: string }> } = {}) {
  await requireAdmin();
  const preview = process.env.VERCEL_ENV === "preview";
  const incluirTestes = preview && (await searchParams)?.testes === "1";
  const db = createServiceRoleClient();
  const [d, uso] = await Promise.all([carregarComportamento(db, { incluirTestes }), comportamentoAtual(db, new Date(), { incluirTestes })]);
  const labelFam = (f: FamRow) => (f.nome ? capitalizarNome(f.nome) : `${f.id.slice(0, 8)}…`);

  return (
    <div className="flex flex-col gap-8">
      <header>
        <Eyebrow>Console institucional</Eyebrow>
        <h1 className="mt-1 font-heading text-3xl text-foreground md:text-4xl">
          Comportamento <em className="not-italic text-brand-purple">das famílias</em>
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Como as famílias usam o produto. Telas e features (user_events) enchem a partir do deploy
          do tracking; o resto é histórico (90 dias onde aplicável).
        </p>
      </header>
      <div className="rounded-xl border p-3 text-sm">
        <p>{incluirTestes ? "Inclui contas internas e de teste deste banco de prévia." : "Contas internas e de teste excluídas."}</p>
        {preview && <a className="mt-2 inline-block min-h-11 underline" href={incluirTestes ? "/admin/comportamento" : "?testes=1"}>{incluirTestes ? "Excluir contas de teste" : "Incluir contas de teste"}</a>}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Famílias" value={d.totalFamilias} />
        <Stat label="Ativas 7 dias" value={d.ativas7} sub={`${d.ativas30} em 30 dias`} />
        <Stat label="Completude média do Kolo Vivo" value={`${d.completudeMedia}%`} />
        {/* A janela é a mesma dos eventos (90 dias); o rótulo dizia 30 e não era. */}
        <Stat label="Contas com sessão de checkout (90d)" value={d.checkoutFamilias} sub="checkout_iniciado" />
      </section>

      <Bloco
        titulo="Funil de assinatura"
        desc="Distribuição das famílias. O trial não expira sozinho no banco: quem passou da data aparece em “trial vencido”, não em “trialing”."
      >
        <div className="flex flex-wrap gap-3">
          {FUNIL_ASSINATURA.map(({ chave, rotulo, definicao }) => (
            <div key={chave} className="rounded-xl border border-foreground/[0.08] bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{rotulo}</p>
              <p className="font-heading text-2xl text-foreground">{d.statusCount[chave] ?? 0}</p>
              <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{definicao}</p>
            </div>
          ))}
        </div>
      </Bloco>

      <Bloco titulo="Ayla × Web" desc="Mensagens da mãe no WhatsApp vs conversas na web (90d).">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-foreground/[0.08] bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Ayla (WhatsApp)</p>
            <p className="font-heading text-3xl text-foreground">{d.aylaInbound}</p>
          </div>
          <div className="rounded-xl border border-foreground/[0.08] bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Web — conversas</p>
            <p className="font-heading text-3xl text-foreground">{d.webConversas}</p>
          </div>
        </div>
      </Bloco>

      <Bloco titulo="Uso e retorno" desc="Mesmo filtro de contas do restante da página, exceto demos: sessões de visitantes sem vínculo familiar. Retorno = visitas autenticadas em dois dias distintos, em Brasília.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Voltaram à Web (90 dias)" value={uso.retorno.voltaram} sub={`De ${uso.retorno.visitaram} famílias com visita registrada`} />
          <Stat label="Timer iniciado (90 dias)" value={uso.timer} sub="Partidas registradas desde a instrumentação do botão Iniciar" />
          <Stat label="Avatares com imagem" value={uso.avatares} sub="Avatares salvos neste momento" />
          <Stat label="Demonstrações iniciadas (90 dias)" value={uso.demos} sub="Código verificado e sessão iniciada" />
          <Stat label="Planos V5.1 salvos" value={uso.v51} />
          <Stat label="Planos anteriores salvos" value={uso.antigos} />
          <Stat label="Planos V5.1 com combinado confirmado" value={uso.combinados} sub="Confirmado pela família, inclusive em planos já encerrados" />
        </div>
      </Bloco>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Kolo Vivo — temas preenchidos" desc="Quantos membros têm cada domínio com conteúdo.">
          <BarList items={d.domRank} />
        </Bloco>
        <Bloco titulo="Desafios do Diário · histórico" desc="Áreas dos desafios registrados no diário (90d).">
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
        <Bloco titulo="Planos por tema" desc="Sobre o que as famílias pedem plano.">
          <BarList items={d.planoRank} />
        </Bloco>
        <Bloco titulo="Telas mais visitadas" desc="Do tracking novo — enche a partir do deploy.">
          {d.telaRank.length ? <BarList items={rotulosTrafego(d.telaRank)} /> : <Vazio texto="Sem visitas registradas neste recorte; não representa uso anterior ao tracking." />}
        </Bloco>
        <Bloco titulo="Features mais usadas" desc="Eventos de feature (registro, conversa, lúdico, plano…).">
          {d.featureRank.length ? <BarList items={rotulosTrafego(d.featureRank)} /> : <Vazio texto="Sem eventos registrados neste recorte; não comprova ausência de uso." />}
        </Bloco>
      </div>

      <Bloco titulo="Famílias mais engajadas" desc="Top 20 por volume combinado.">
        <TabelaFamilias linhas={d.topEngajadas} labelFam={labelFam} />
      </Bloco>

      <Bloco titulo="Risco de abandono" desc="Sem atividade há mais de 7 dias (pra reengajar).">
        {d.risco.length ? (
          <TabelaFamilias linhas={d.risco} labelFam={labelFam} />
        ) : (
          <Vazio texto="Nenhuma família inativa há +7 dias." />
        )}
      </Bloco>
    </div>
  );
}
