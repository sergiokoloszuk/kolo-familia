import { notFound } from "next/navigation";
import { CriarRotinaVisual } from "../(app)/ludico/rotinas/criar-rotina-visual";

/** Só para captura visual local. Sem a variável, a rota não existe. */
export default function PreviaVisualLudico() {
  if (process.env.LUDICO_VISUAL_QA !== "1" || process.env.VERCEL_ENV === "production") notFound();
  const nome = "QA-GROK";
  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#4A2A78] px-4 py-6 text-white">
      <CriarRotinaVisual membroId="00000000-0000-4000-8000-0000000000aa" nomeMembro={nome} interesses={["Animais"]} temAvatar avatarUrl={null} />
    </main>
  );
}
