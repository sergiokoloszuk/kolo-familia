import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { metricasDemo, metricasEncantamentoDemo } from "@/lib/analytics/demo-conversao";
import { DURACAO_MIN, MAX_TURNOS } from "@/lib/demo/regras";
import { demoHabilitada } from "@/lib/demo/http";
import { SimuladorDemo } from "./simulador-demo";

export const dynamic = "force-dynamic";

/**
 * SIMULADOR DA DEMONSTRAÇÃO DA LANDING (PEND-259).
 *
 * Mesma Ayla e mesma montagem de prompt que a visitante vai encontrar. A
 * condução é o documento “Demonstração (landing)” de `/admin/documentos`:
 * editar e ativar continua lá; aqui só se experimenta, sem limite e sem gravar.
 */
export default async function DemonstracaoAdminPage() {
  await requireAdmin();
  const ligada = demoHabilitada();
  const db = createServiceRoleClient();
  const [base, encanto] = await Promise.all([
    metricasDemo(db, "nova"),
    metricasEncantamentoDemo(db, "nova"),
  ]);
  const valor = (n: number | "erro") => n === "erro" ? "—" : n.toLocaleString("pt-BR");
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-purple">Comercial</p>
        <h1 className="mt-2 font-heading text-3xl">Demonstração da Ayla (landing)</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Na landing, cada WhatsApp confirmado faz uma única demonstração de até {DURACAO_MIN} minutos
          ({MAX_TURNOS} mensagens no máximo) e recebe o resumo no fim. Aqui você conversa à vontade:
          nada é gravado, nenhum código é pedido e nenhuma mensagem sai.
        </p>
        <p className="mt-2 text-sm">
          A condução é editada em{" "}
          <Link href="/admin/documentos" className="underline">
            /admin/documentos → Demonstração (landing)
          </Link>
          . Salve como rascunho, teste aqui e ative quando estiver bom.
        </p>
      </div>

      <div className="rounded-2xl border bg-white p-4 text-sm">
        <span className="font-semibold">Demonstração na landing: </span>
        {ligada ? "ligada (DEMO_AYLA_HABILITADA=1)." : "desligada — a landing recebe “indisponível” até a variável DEMO_AYLA_HABILITADA=1 existir na Vercel."}
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="font-heading text-2xl">Sinais de encantamento</h2>
          <p className="text-sm text-muted-foreground">Demonstrações únicas desde 1º/12. O funil separa uso, satisfação, resumo, indicação e intenção de assinatura.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Iniciaram", base.iniciadas],
            ["Receberam resposta", base.usadas],
            ["Concluíram o contexto", encanto.demo_contexto_concluido],
            ["Disseram “é isso”", encanto.demo_avaliacao_compreensao_positiva],
            ["Pediram ajuste da leitura", encanto.demo_avaliacao_compreensao_ajuste],
            ["Disseram “cabe na rotina”", encanto.demo_avaliacao_rotina_positiva],
            ["Pediram versão mais viável", encanto.demo_avaliacao_rotina_ajuste],
            ["Abriram o fechamento", encanto.demo_encerramento_aberto],
            ["Encerraram satisfeitas", encanto.demo_encerrada_satisfeita],
            ["Viram o resumo", encanto.demo_resumo_preparado],
            ["Receberam no WhatsApp", encanto.demo_resumo_enviado],
            ["Abriram a indicação", encanto.demo_indicacao_aberta],
            ["Clicaram para assinar", encanto.demo_assinatura_aberta],
          ].map(([rotulo, total]) => <div key={String(rotulo)} className="rounded-2xl border bg-white p-4"><p className="text-sm text-muted-foreground">{rotulo}</p><p className="mt-1 text-2xl font-semibold">{valor(total as number | "erro")}</p></div>)}
        </div>
      </section>

      <SimuladorDemo />
    </div>
  );
}
