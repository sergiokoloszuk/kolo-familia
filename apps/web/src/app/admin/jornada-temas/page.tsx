import { requireAdmin } from "@/lib/auth/require-admin";
import { SimuladorJornadaTemas } from "./simulador";

export const dynamic = "force-dynamic";

export default async function JornadaTemasAdminPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-purple">Produto · protótipo isolado</p>
        <h1 className="mt-2 font-heading text-3xl">Jornada por temas e conquistas</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Teste a organização progressiva da Web sem usar uma família real. As prioridades já vêm do onboarding;
          a Ayla continua livre para aprofundar qualquer tema a qualquer momento.
        </p>
      </header>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
        <strong>Ambiente seguro de decisão.</strong> Personagens fictícios, estado somente nesta tela, sem IA,
        banco, Perfil, mensagem, notificação ou alteração no acesso das famílias.
      </div>

      <details className="rounded-2xl border bg-white p-4" open>
        <summary className="cursor-pointer font-semibold">Primeira rodada de teste · cerca de 5 minutos</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Confira se as prioridades parecem ter vindo do onboarding, sem novo interrogatório.</li>
          <li>Abra um tema e veja se o experimento é pequeno, claro e fácil de levar para a rotina.</li>
          <li>Registre “Não mudou desta vez” e confirme que o sistema não inventa uma conquista.</li>
          <li>Use <strong>Recomeçar</strong>, registre “Ajudou” e confirme uma melhoria real.</li>
          <li>Abra <strong>Conquistas</strong> e avalie se a memória ficou gostosa de ler e útil para continuar.</li>
        </ol>
      </details>

      <SimuladorJornadaTemas />
    </div>
  );
}
