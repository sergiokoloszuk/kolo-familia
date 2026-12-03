import { requireAdmin } from "@/lib/auth/require-admin";
import { enviarTesteRelatorioOperacional } from "./actions";

export const dynamic = "force-dynamic";

export default async function RelatorioOperacionalPage({
  searchParams,
}: {
  searchParams: Promise<{ resultado?: string }>;
}) {
  await requireAdmin();
  const { resultado } = await searchParams;
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-purple">Operação</p>
        <h1 className="mt-2 font-heading text-3xl">Relatório operacional das 10h</h1>
        <p className="mt-2 text-muted-foreground">
          O cron diário envia ao WhatsApp operacional somente números agregados e códigos técnicos.
          Não inclui nomes, telefones, e-mails, falas nem dados de crianças.
        </p>
      </div>
      {resultado && (
        <p role="status" className="rounded-2xl border bg-white p-4">
          {resultado === "aceito"
            ? "Teste aceito pela Z-API."
            : resultado === "repetido"
              ? "Este teste já foi reservado neste minuto."
              : resultado === "config"
                ? "O WhatsApp operacional não está configurado."
                : "O teste falhou; consulte a observabilidade."}
        </p>
      )}
      <form action={enviarTesteRelatorioOperacional} className="rounded-2xl border bg-white p-5">
        <h2 className="font-heading text-xl">Envio real de teste</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Envia todas as seções combinadas ao número configurado em ADMIN_MONITOR_WHATSAPP.
        </p>
        <button
          type="submit"
          accessKey="r"
          aria-keyshortcuts="Alt+Shift+R"
          className="mt-4 rounded-full bg-brand-purple px-5 py-3 font-semibold text-white"
        >
          Enviar teste anonimizado agora
        </button>
      </form>
    </div>
  );
}
