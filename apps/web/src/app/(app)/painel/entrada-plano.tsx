import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listarPlanosV51 } from "@/lib/plano-v51/repositorio";
import { entradaDoPlano } from "@/lib/plano-v51/entrada";
import type { PlanoV51 } from "@/lib/plano-v51/dominio";

export async function EntradaPlano({ db, familyId, membroId }: { db: SupabaseClient; familyId: string; membroId: string | null }) {
  let planos: PlanoV51[] = [];
  let falhou = false;
  try { planos = membroId ? await listarPlanosV51(db, familyId) : []; }
  catch { falhou = true; }
  if (falhou) return <section className="rounded-3xl border p-6"><h2 className="font-heading text-xl">Seu Plano</h2><p role="alert">Não foi possível confirmar seus planos agora. Tente abrir novamente.</p><Link className="inline-flex min-h-11 items-center underline" href="/planos/desenvolvimento">Abrir o Plano</Link></section>;
  const entrada = entradaDoPlano(planos, familyId, membroId);
    return <section className="rounded-3xl border border-brand-purple/15 bg-white p-6">
      <h2 className="font-heading text-xl">Seu Plano</h2>
      <p className="mt-2 text-sm text-muted-foreground">{entrada.plano ? entrada.plano.titulo : "Conte o que está pesando hoje, escolha o que faz sentido e volte para contar como foi."}</p>
      <Link className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-purple px-4 text-sm font-semibold text-white" href={entrada.href}>{entrada.titulo}</Link>
      <p className="mt-3 text-sm"><Link className="inline-flex min-h-11 items-center underline" href={`/evolucao/registros${membroId ? `?membro=${encodeURIComponent(membroId)}` : ""}`}>Ver registros anteriores</Link></p>
    </section>;
}
