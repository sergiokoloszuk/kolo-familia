import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { metricasDemo, metricasEncantamentoDemo } from "@/lib/analytics/demo-conversao";
import { DURACAO_MIN, MAX_TURNOS } from "@/lib/demo/regras";
import { demoHabilitada } from "@/lib/demo/http";
import { SimuladorDemo } from "./simulador-demo";

export const dynamic = "force-dynamic";

function telefoneLegivel(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  const nacional = digitos.startsWith("55") ? digitos.slice(2) : digitos;
  if (nacional.length !== 11) return valor;
  return `+55 (${nacional.slice(0, 2)}) ${nacional.slice(2, 7)}-${nacional.slice(7)}`;
}

function dataLegivel(valor: string | null): string {
  if (!valor) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(valor));
}

/**
 * SIMULADOR DA DEMONSTRAÇÃO DA LANDING (PEND-259).
 *
 * Mesma Ayla e mesmo responder que a visitante encontra. Aqui se experimenta
 * sem limite, sem OTP, sem WhatsApp e sem gravar uma demonstração.
 */
export default async function DemonstracaoAdminPage() {
  await requireAdmin();
  const ligada = demoHabilitada();
  const db = createServiceRoleClient();
  const [base, encanto, celulares] = await Promise.all([
    metricasDemo(db, "nova"),
    metricasEncantamentoDemo(db, "nova"),
    db
      .from("demonstracoes_ayla")
      .select("id,nome,telefone_e164,verificado_em,encerrada_em,turnos", { count: "exact" })
      .not("verificado_em", "is", null)
      .order("verificado_em", { ascending: false })
      .limit(200),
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
          O teste ilimitado fica nesta mesma página, abaixo dos indicadores. Para conferir se Rosangela também
          pode entrar, abra{" "}
          <Link href="/admin/admins" className="underline">
            Admin → Admins
          </Link>{" "}
          e confirme que <strong>roteixeira3003@gmail.com</strong> aparece como ativa. Se ainda não estiver, use
          “Adicionar admin” nessa tela; ela precisa ter feito o cadastro antes.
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
            ["Disseram “seria útil”", encanto.demo_avaliacao_utilidade_alta],
            ["Querem conhecer melhor", encanto.demo_avaliacao_utilidade_media],
            ["Disseram “não agora”", encanto.demo_avaliacao_utilidade_baixa],
            ["Abriram o fechamento", encanto.demo_encerramento_aberto],
            ["Encerraram satisfeitas", encanto.demo_encerrada_satisfeita],
            ["Viram o resumo", encanto.demo_resumo_preparado],
            ["Receberam no WhatsApp", encanto.demo_resumo_enviado],
            ["Abriram a indicação", encanto.demo_indicacao_aberta],
            ["Copiaram o link", encanto.demo_link_copiado],
            ["Clicaram para assinar", encanto.demo_assinatura_aberta],
          ].map(([rotulo, total]) => <div key={String(rotulo)} className="rounded-2xl border bg-white p-4"><p className="text-sm text-muted-foreground">{rotulo}</p><p className="mt-1 text-2xl font-semibold">{valor(total as number | "erro")}</p></div>)}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-heading text-2xl">Celulares que já usaram a Demo</h2>
          <p className="text-sm text-muted-foreground">
            Confirmar o código consome a única demonstração desse celular. A trava usa o número normalizado,
            então variações com +55, máscara ou sem o nono dígito não liberam uma segunda tentativa.
            {typeof celulares.count === "number" ? ` Total confirmado: ${celulares.count.toLocaleString("pt-BR")}.` : ""}
          </p>
        </div>
        {celulares.error ? (
          <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            Não foi possível carregar os celulares agora. A trava da Demo continua ativa.
          </p>
        ) : celulares.data && celulares.data.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Celular</th>
                  <th className="px-4 py-3 font-medium">Pessoa</th>
                  <th className="px-4 py-3 font-medium">Confirmou em</th>
                  <th className="px-4 py-3 font-medium">Conversa</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {celulares.data.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{telefoneLegivel(item.telefone_e164)}</td>
                    <td className="px-4 py-3">{item.nome}</td>
                    <td className="whitespace-nowrap px-4 py-3">{dataLegivel(item.verificado_em)}</td>
                    <td className="px-4 py-3">
                      {item.encerrada_em ? "Encerrada" : `${item.turnos} turno${item.turnos === 1 ? "" : "s"}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-2xl border bg-white p-4 text-sm text-muted-foreground">
            Nenhum celular confirmou a demonstração ainda.
          </p>
        )}
        {typeof celulares.count === "number" && celulares.count > 200 && (
          <p className="text-xs text-muted-foreground">Mostrando os 200 usos confirmados mais recentes.</p>
        )}
      </section>

      <SimuladorDemo />
    </div>
  );
}
