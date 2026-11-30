import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PRECO_MENSAL_PREVIEW } from "../constants";
import { Demonstracao } from "./demonstracao";
import { notFound } from "next/navigation";
import { ambienteLandingPreview } from "@/lib/demo/previa";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Converse com a Ayla · Prévia Kolo Família",
  description: "Demonstração da Ayla por até 20 minutos.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function PaginaDemonstracao() {
  if (!ambienteLandingPreview()) notFound();
  return (
    <main className="min-h-dvh bg-[#FAF8F4] px-4 py-6 text-[#292431] sm:py-10">
      <header className="mx-auto mb-8 flex max-w-3xl items-center justify-between gap-4">
        <Link href="/nova-home" aria-label="Voltar à Kolo Família" className="inline-flex min-h-11 items-center"><Logo tone="light" /></Link>
        <span className="rounded-full bg-purple-100 px-3 py-2 text-xs text-purple-900">Candidata QA · voz em avaliação</span>
      </header>
      <div className="mx-auto max-w-3xl">
        <Demonstracao preco={PRECO_MENSAL_PREVIEW} simulacaoQA />
      </div>
    </main>
  );
}
