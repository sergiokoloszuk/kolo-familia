import { createServiceRoleClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { formatarBRL, lerPlanosParaExibir } from "@/lib/billing/planos";
import { BLACK_FRIDAY_2026 } from "@/lib/billing/black-friday-2026";
import { lerVirada } from "@/lib/billing/virada-comercial";

export const dynamic = "force-dynamic";

function dataBrasilia(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "full",
    timeStyle: "short",
  });
}

export default async function ViradaAdminPage() {
  await requireAdmin();
  const admin = createServiceRoleClient();
  const [virada, planos] = await Promise.all([lerVirada(admin), lerPlanosParaExibir(admin)]);
  const fimBlackFriday = BLACK_FRIDAY_2026.fimPublicoExclusivo;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-purple">Comercial</p>
        <h1 className="mt-2 font-heading text-3xl">Virada: sem teste grátis para novas contas</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          A política agora é definitiva: novas contas escolhem e pagam um plano antes do onboarding.
          A demonstração pública de 20 minutos é separada e não cria conta, Trial ou acesso ao app.
        </p>
      </div>

      <p role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm">Política definitiva: não existe controle neste Admin capaz de reativar qualquer período gratuito. A data abaixo é apenas memória histórica.</p>
      <div className="rounded-3xl bg-brand-purple-dark p-6 text-white">
        <p className="text-sm text-white/70">Estado atual</p>
        <p className="mt-1 text-3xl font-bold">
          Sem Trial — definitivo
        </p>
        <p className="mt-2 text-sm text-white/75">
          {virada.programadaPara
            ? `Referência histórica registrada em ${dataBrasilia(virada.programadaPara)}.`
            : "A ausência da configuração antiga não reabre Trial."}
        </p>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        <li className="rounded-2xl border bg-white p-4">
          <p className="font-semibold">Preço que novas contas verão</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Mensal {formatarBRL(planos.mensal.centavos) ?? "indisponível"} · Anual{" "}
            {formatarBRL(planos.anual.centavos) ?? "indisponível"} — lido do Stripe pela mesma
            fonte do checkout.
          </p>
        </li>
        <li className="rounded-2xl border bg-white p-4">
          <p className="font-semibold">Black Friday</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Campanha encerrada em {dataBrasilia(fimBlackFriday)}. Condições de preço já registradas
            podem ser preservadas, mas não concedem dias gratuitos nem acesso antes do pagamento.
          </p>
        </li>
      </ul>

      <section className="rounded-3xl border bg-white p-6">
        <h2 className="font-heading text-xl">O que o relatório diário confere</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Às 10h, o relatório informa se a política definitiva está confirmada no banco, se a Black Friday continua encerrada e se algum novo registro de Trial apareceu nas últimas 24 horas.
        </p>
      </section>
    </div>
  );
}
