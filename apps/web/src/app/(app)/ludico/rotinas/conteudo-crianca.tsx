"use client";

import { useRouter } from "next/navigation";
import { escopoDasCriancas, useTrocaCrianca } from "../../crianca-em-troca";

/** Um payload anterior não volta a expor a lista/formulário do outro membro. */
export function ConteudoDaCrianca({ membroId, criancasIds, children, aviso = "Carregando as rotinas da criança escolhida…" }: {
  membroId: string | null;
  criancasIds: string[];
  children: React.ReactNode;
  aviso?: string;
}) {
  const troca = useTrocaCrianca();
  const router = useRouter();
  if (troca.escopo === escopoDasCriancas(criancasIds) && troca.destinoId && troca.destinoId !== membroId) {
    return <div role="status" aria-live="polite" className="flex flex-col items-start gap-3 py-6">
      <p className="text-sm text-muted-foreground">{aviso}</p>
      <button type="button" onClick={() => router.refresh()} className="min-h-11 min-w-11 rounded-xl border border-kolo-linha px-4 text-sm font-semibold text-brand-purple">Recarregar</button>
    </div>;
  }
  return children;
}
