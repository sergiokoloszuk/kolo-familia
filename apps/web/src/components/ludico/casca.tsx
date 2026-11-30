import type { ReactNode } from "react";
import Link from "next/link";

/** Casca roxa das jornadas de tela cheia do ludico5. A barra do app continua: Ayla, Plano e Perfil são rotas de verdade. */
export function CascaLudica({
  fundo = "#4A2A78",
  voltar,
  titulo,
  subtitulo,
  acao,
  children,
  rodape,
}: {
  fundo?: string;
  voltar: { href: string; rotulo: string };
  titulo: string;
  subtitulo?: string;
  acao?: ReactNode;
  children: ReactNode;
  rodape?: ReactNode;
}) {
  return (
    <div
      className="-mx-6 -mt-8 flex min-h-[100svh] flex-col gap-3 px-4 py-3 text-white lg:-mx-10"
      style={{ background: `radial-gradient(120% 70% at 50% 0%, color-mix(in srgb, ${fundo} 70%, white), ${fundo})` }}
    >
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2.5">
        <Link
          href={voltar.href}
          aria-label={voltar.rotulo}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-[22px]"
        >
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <b className="block truncate font-heading text-xl font-semibold leading-tight">{titulo}</b>
          {subtitulo ? <span className="text-[13px] text-white/80">{subtitulo}</span> : null}
        </div>
        {acao}
      </div>
      {children}
      {rodape ? <div className="mx-auto mt-auto w-full max-w-3xl">{rodape}</div> : null}
    </div>
  );
}

export function BotaoAmarelo({
  children,
  disabled,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="min-h-[60px] w-full rounded-full bg-[#F5B50E] px-6 text-[19px] font-extrabold text-[#1E1433] disabled:opacity-45"
    >
      {children}
    </button>
  );
}
