import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { resolverCriancaAtivaId } from "@/lib/crianca-ativa";
import { capitalizarNome } from "@/lib/nome";
import { carregarApoios, contagemBem } from "@/lib/ludico/apoio-dados";
import { SeletorCrianca } from "../../seletor-crianca";
import { ConteudoDaCrianca } from "../rotinas/conteudo-crianca";
import { TimerClient } from "./timer-client";
import { Eyebrow } from "@/components/brand/eyebrow";

const TEMAS = ["arco_iris", "lagarta", "piscina"] as const;

export default async function TimerPage({
  searchParams,
}: {
  searchParams: Promise<{ tema?: string; minutos?: string; depois?: string; origem?: string }>;
}) {
  const sp = await searchParams;
  const { supabase, family } = await loadFamilyContext();
  const { data: membros } = await supabase
    .from("membros_atipicos")
    .select("id, nome")
    .eq("family_account_id", family!.id)
    .eq("ativo", true)
    .order("created_at", { ascending: true });
  const criancas = (membros ?? []).map((m) => ({ id: m.id as string, nome: capitalizarNome(m.nome as string) }));
  const ativaId = (await resolverCriancaAtivaId(criancas)) ?? criancas[0]?.id ?? "";
  const apoios = ativaId ? await carregarApoios(supabase, ativaId) : null;
  const tema = TEMAS.find((t) => t === sp.tema) ?? "arco_iris";
  const minutosPedido = Number(sp.minutos);
  const minutos = Number.isFinite(minutosPedido) ? minutosPedido : apoios?.espera.minutos ?? 10;
  const voltar = sp.origem === "kit" ? "/ludico/kit-espera" : sp.origem === "primeiro-depois" ? "/ludico/primeiro-depois" : "/ludico";
  const bens = [3, 5, 10, 15]
    .map((duracaoMin) => ({ duracaoMin, n: apoios ? contagemBem(apoios.relatos, duracaoMin) : 0 }))
    .filter((item) => item.n > 0);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href={voltar} className="flex min-h-11 w-fit items-center gap-1 text-sm text-muted-foreground">
        <ChevronLeft aria-hidden className="size-4" /> {sp.origem === "kit" ? "Kit de espera" : "Lúdico"}
      </Link>
      {criancas.length > 1 && ativaId ? (
        <SeletorCrianca criancas={criancas} ativaId={ativaId} variant="screen" />
      ) : null}
      <header>
        <Eyebrow>Timer lúdico</Eyebrow>
        <h1 className="mt-1 font-heading text-3xl text-foreground md:text-4xl">
          {tema === "lagarta" ? "A lagarta marca o tempo" : <>O tempo vira um <em className="not-italic text-brand-purple">arco-íris</em></>}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          O tempo corre de verdade. No fim, vocês contam como foi a espera. Três vezes bem no mesmo tempo
          só sugerem experimentar um pouco mais — e dá para voltar.
        </p>
      </header>
      <ConteudoDaCrianca membroId={ativaId || null} criancasIds={criancas.map((c) => c.id)}>
        <TimerClient
          key={ativaId || "sem-crianca"}
          temaInicial={tema}
          minutosInicial={minutos}
          depoisInicial={typeof sp.depois === "string" ? sp.depois : ""}
          membroId={ativaId || undefined}
          bens={bens}
          anterior={apoios?.espera.anterior ?? null}
        />
      </ConteudoDaCrianca>
    </div>
  );
}
