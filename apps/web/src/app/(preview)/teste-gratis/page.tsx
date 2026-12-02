import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PRECO_MENSAL_PREVIEW } from "../nova-home/constants";
import { Demonstracao } from "./demonstracao";

export const metadata: Metadata = {
  title: "Teste grátis com a Ayla · Kolo Família",
  description: "Até 20 minutos de conversa com a Ayla sobre um desafio da sua rotina, com resumo no seu WhatsApp.",
  alternates: { canonical: "https://www.kolofamilia.com.br/teste-gratis" },
};

/** Quem assina depois do teste grátis: a origem fica marcada no cadastro. */
const ASSINAR_DEPOIS_DO_TESTE = "/signup?utm_source=teste_gratis&utm_medium=landing_page&utm_campaign=virada_2026_12";

export default function PaginaTesteGratis() {
  return (
    <main className="min-h-dvh bg-[#FAF8F4] px-4 py-6 text-[#292431] sm:py-10">
      <header className="mx-auto mb-8 flex max-w-3xl items-center justify-between gap-4">
        <Link href="/" aria-label="Voltar à Kolo Família" className="inline-flex min-h-11 items-center"><Logo tone="light" /></Link>
      </header>
      <div className="mx-auto max-w-3xl">
        <Demonstracao preco={PRECO_MENSAL_PREVIEW} assinarHref={ASSINAR_DEPOIS_DO_TESTE} />
      </div>
    </main>
  );
}
