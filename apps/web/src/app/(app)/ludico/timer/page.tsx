import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TimerClient } from "./timer-client";
import { Eyebrow } from "@/components/brand/eyebrow";

export default async function TimerPage({
  searchParams,
}: {
  searchParams: Promise<{
    depois?: string | string[];
    tema?: string | string[];
    duracao?: string | string[];
    origem?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const depoisInicial = typeof params.depois === "string" ? params.depois.slice(0, 80) : "";
  const temaInicial = params.tema === "lagarta" || params.tema === "piscina" ? params.tema : "arco_iris";
  const duracaoRecebida = typeof params.duracao === "string" ? Number(params.duracao) : 10;
  const duracaoInicial = [1, 2, 3, 5, 10, 15, 20, 30].includes(duracaoRecebida)
    ? duracaoRecebida
    : 10;
  const veioDoKit = params.origem === "kit-espera";
  const retornoHref = veioDoKit ? "/ludico/kit-espera" : "/ludico";
  const retornoLabel = veioDoKit ? "Kit de espera" : "Lúdico";
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <Link
        href={retornoHref}
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft aria-hidden className="size-3" /> {retornoLabel}
      </Link>

      <header>
        <Eyebrow>Timer lúdico</Eyebrow>
        <h1 className="mt-1 font-heading text-3xl text-foreground md:text-4xl">
          O tempo vira um <em className="not-italic text-brand-purple">arco-íris</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Escolha quanto tempo e o que vem depois. As cores do arco-íris vão chegando uma por
          uma — quando ele fica completo, o tempo acabou. A criança vê o fim se formar e sabe,
          desde o começo, o que vem na sequência. Previsibilidade pra transições sem susto.
        </p>
      </header>

      <TimerClient
        depoisInicial={depoisInicial}
        temaInicial={temaInicial}
        duracaoInicial={duracaoInicial}
      />
    </div>
  );
}
