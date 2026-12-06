import { requireAdmin } from "@/lib/auth/require-admin";
import { SimuladorEspecialistas } from "./simulador";

export default async function EspecialistasTestePage() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-purple">Bancada sintética</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight">Testar Ayla por Tema</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Executa o motor, a skill, as boas práticas e o portão v5 que estão em produção,
          usando somente pessoas fictícias. <strong>Não grava conversa, Perfil ou aprendizado;
          não envia WhatsApp, e-mail ou cobrança.</strong>
        </p>
      </header>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>Não cole relato de família real.</strong> Esta tela existe para testes sintéticos reproduzíveis.
      </div>
      <SimuladorEspecialistas />
    </div>
  );
}
