import { notFound } from "next/navigation";
import { CriarRotinaVisual } from "../(app)/ludico/rotinas/criar-rotina-visual";
import { PrimeiroDepoisClient } from "../(app)/ludico/primeiro-depois/primeiro-depois-client";
import { KitEsperaClient } from "../(app)/ludico/kit-espera/kit-espera-client";

/** Só para captura visual local. Sem a variável, a rota não existe. */
export default async function PreviaVisualLudico({
  searchParams,
}: {
  searchParams: Promise<{ tela?: string }>;
}) {
  if (process.env.LUDICO_VISUAL_QA !== "1" || process.env.VERCEL_ENV === "production") notFound();
  const { tela } = await searchParams;
  const nome = "QA-GROK";
  const imersiva = tela === "primeiro-depois" || tela === "kit";
  return (
    <main className={imersiva ? "min-h-screen bg-[#F4EEE4] px-6 py-8" : "min-h-screen bg-[#4A2A78] px-4 py-6 text-white"}>
      {tela === "primeiro-depois" ? (
        <PrimeiroDepoisClient membroId="00000000-0000-4000-8000-0000000000aa" nomeCrianca={nome} primeiroInicial="Lição" depoisInicial="Princesa" persistencia />
      ) : tela === "kit" ? (
        <KitEsperaClient membroId="00000000-0000-4000-8000-0000000000aa" nomeCrianca={nome} lugarInicial="consultorio" minutos={5} persistencia />
      ) : (
        <CriarRotinaVisual membroId="00000000-0000-4000-8000-0000000000aa" nomeMembro={nome} interesses={["Animais"]} temAvatar={false} />
      )}
    </main>
  );
}
