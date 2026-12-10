import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { verificarStatusZapi } from "@/lib/ayla/whatsappSender";
import { enviarTesteMonitorOitoHoras, enviarTesteRelatorioOperacional } from "./actions";
import { destinoOperacionalValido } from "@/lib/admin/destino-operacional";

export const dynamic = "force-dynamic";

export default async function RelatorioOperacionalPage({
  searchParams,
}: {
  searchParams: Promise<{ resultado?: string }>;
}) {
  await requireAdmin();
  const { resultado } = await searchParams;
  const admin = createServiceRoleClient();
  const [zapi, eventos] = await Promise.all([
    verificarStatusZapi(),
    admin
      .from("eventos_app")
      .select("kind,created_at")
      .in("kind", ["monitor_8h_enviado", "monitor_8h_falhou", "relatorio_operacional_enviado", "relatorio_operacional_falhou"])
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  const destinoConfigurado = destinoOperacionalValido(process.env.ADMIN_MONITOR_WHATSAPP);
  const ultimo = (prefixo: string) => eventos.data?.find((evento) => String(evento.kind).startsWith(prefixo));
  const ultimoR08 = ultimo("monitor_8h_");
  const ultimoR10 = ultimo("relatorio_operacional_");
  const mensagemResultado = resultado === "r08-aceito"
    ? "Teste das 8h aceito pela Z-API."
    : resultado === "r08-repetido"
      ? "O teste das 8h já foi reservado neste minuto."
      : resultado === "r08-falhou"
        ? "O teste das 8h falhou; consulte o estado abaixo."
        : resultado === "aceito"
          ? "Teste das 10h aceito pela Z-API."
          : resultado === "repetido"
            ? "O teste das 10h já foi reservado neste minuto."
            : resultado === "config"
              ? "O WhatsApp operacional não está configurado."
              : resultado === "destino-invalido"
                ? "O WhatsApp operacional está em formato inválido."
              : resultado
                ? "O teste das 10h falhou; consulte o estado abaixo."
                : null;
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-purple">Operação</p>
        <h1 className="mt-2 font-heading text-3xl">Relatórios operacionais das 8h e 10h</h1>
        <p className="mt-2 text-muted-foreground">
          O cron diário envia ao WhatsApp operacional números agregados em português claro.
          Não inclui nomes, telefones, e-mails, falas nem dados de crianças.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-4">
          <p className="text-sm font-semibold">Configuração</p>
          <p className="mt-1 text-sm">Destino: {destinoConfigurado ? "configurado" : "ausente"}</p>
          <p className="text-sm">Z-API: {zapi.connected ? "conectada" : `desconectada (${zapi.code})`}</p>
        </div>
        <div className="rounded-2xl border bg-white p-4">
          <p className="text-sm font-semibold">Últimos eventos registrados</p>
          <p className="mt-1 text-sm">8h: {ultimoR08?.kind ?? "sem evento novo"}</p>
          <p className="text-sm">10h: {ultimoR10?.kind ?? "sem evento novo"}</p>
        </div>
      </div>
      {mensagemResultado && (
        <p role="status" className="rounded-2xl border bg-white p-4">
          {mensagemResultado}
        </p>
      )}
      <form action={enviarTesteMonitorOitoHoras} className="rounded-2xl border bg-white p-5">
        <h2 className="font-heading text-xl">Relatório das 8h</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Testa conexão, contas criadas na Kolo e preços, usando o mesmo destino e a mesma observabilidade do cron.
        </p>
        <button type="submit" className="mt-4 rounded-full bg-brand-purple px-5 py-3 font-semibold text-white">
          Enviar teste das 8h agora
        </button>
      </form>
      <form action={enviarTesteRelatorioOperacional} className="rounded-2xl border bg-white p-5">
        <h2 className="font-heading text-xl">Envio real de teste</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Envia todas as seções combinadas ao número configurado em ADMIN_MONITOR_WHATSAPP.
        </p>
        <button
          type="submit"
          accessKey="y"
          aria-keyshortcuts="Alt+Y"
          className="mt-4 rounded-full bg-brand-purple px-5 py-3 font-semibold text-white"
        >
          Enviar teste das 10h agora
        </button>
      </form>
    </div>
  );
}
