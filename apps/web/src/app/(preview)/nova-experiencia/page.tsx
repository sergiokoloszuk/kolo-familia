import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { NovaExperienciaPreview } from "./nova-experiencia-preview";

export const metadata: Metadata = {
  title: "Prévia da nova experiência Kolo Família",
  description: "Menu e combinados da futura experiência assinada.",
  robots: { index: false, follow: false },
};

export default function NovaExperienciaPage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(145deg,#f7f2ff_0%,#ffffff_46%,#fff8e8_100%)]">
      <header className="sticky top-0 z-20 border-b border-brand-purple/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo size={27} tone="light" />
          <Link
            href="/nova-home"
            className="rounded-full border border-brand-purple/15 px-4 py-2 text-sm font-semibold text-brand-purple"
          >
            Ver nova home
          </Link>
        </div>
      </header>
      <NovaExperienciaPreview />
    </div>
  );
}
