import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DemonstracaoPreview } from "./demonstracao-preview";

export const metadata: Metadata = {
  title: "Prévia da demonstração",
  description: "Fluxo em validação da conversa gratuita com a Ayla.",
  robots: { index: false, follow: false },
};

export default function DemonstracaoPage() {
  return (
    <div className="min-h-[calc(100vh-33px)] bg-[linear-gradient(135deg,#FAF5FE_0%,#FFFFFF_52%,#FAF6EE_100%)]">
      <header className="border-b border-kolo-linha bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:px-8">
          <Logo size={27} tone="light" />
          <Link href="/nova-home" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-brand-purple">
            <ArrowLeft className="size-4" aria-hidden /> Voltar para a nova home
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8 md:py-14">
        <DemonstracaoPreview modoReal={process.env.NOVA_HOME_DEMO_REAL_ENABLED === "true"} />
      </main>
    </div>
  );
}

