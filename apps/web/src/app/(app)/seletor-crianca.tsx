"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { selecionarCriancaAtiva } from "./crianca-actions";
import { cancelarTrocaCrianca, confirmarCookieDaTroca, confirmarTelaDaCrianca, escopoDasCriancas, iniciarTrocaCrianca, useTrocaCrianca } from "./crianca-em-troca";

type Crianca = { id: string; nome: string };

/**
 * Seletor de criança ativa — MESMO componente na sidebar e no topo das telas.
 * Troca o cookie (via selecionarCriancaAtiva) e dá refresh, então a plataforma
 * inteira passa a falar da criança escolhida. Com 1 filho, não aparece.
 *
 * `variant`:
 *  - "screen": pílula clara pro topo das páginas ("Sobre: Manu ▾").
 *  - "sidebar": card lavado, encaixa no menu lateral.
 */
export function SeletorCrianca({
  criancas,
  ativaId,
  variant = "screen",
}: {
  criancas: Crianca[];
  ativaId: string;
  variant?: "screen" | "sidebar";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const troca = useTrocaCrianca();
  const escopo = escopoDasCriancas(criancas.map((c) => c.id));

  useEffect(() => {
    confirmarTelaDaCrianca(escopo, ativaId);
  }, [escopo, ativaId, troca.versao, troca.gravada]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (criancas.length <= 1) return null;
  const ativa = criancas.find((c) => c.id === ativaId) ?? criancas[0];

  function escolher(id: string) {
    setOpen(false);
    if (id === ativa.id) return;
    const versao = iniciarTrocaCrianca(escopo, id);
    if (versao == null) return;
    setErro(null);
    start(async () => {
      try {
        await selecionarCriancaAtiva(id);
        if (/^\/ludico\/rotinas\/[\da-f-]{36}\/?$/i.test(pathname)) {
          router.replace("/ludico/rotinas");
        } else {
          router.refresh();
        }
        confirmarCookieDaTroca(versao);
      } catch {
        cancelarTrocaCrianca(versao, ativa.id);
        setErro("Não foi possível trocar agora. Tente novamente.");
      }
    });
  }

  const isSidebar = variant === "sidebar";
  const carregando = pending || (troca.pendente && troca.escopo === escopo);
  const destino = troca.escopo === escopo ? criancas.find((c) => c.id === troca.destinoId) : null;

  return (
    <div ref={ref} className="relative min-w-0 max-w-full">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={carregando}
        aria-busy={carregando}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex min-h-11 min-w-11 w-full items-center gap-2.5 rounded-2xl transition-colors disabled:opacity-60",
          isSidebar
            ? "bg-kolo-lilas-bg-2/60 px-3 py-2.5 hover:bg-kolo-lilas-bg-2"
            : "border border-brand-purple/20 bg-white px-3 py-1.5 hover:border-brand-purple/40",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-yellow to-brand-yellow-dark font-heading font-semibold text-brand-purple-dark",
            isSidebar ? "size-9 text-[15px]" : "size-6 text-xs",
          )}
        >
          {ativa.nome[0]?.toUpperCase() ?? "?"}
        </span>
        <span className="min-w-0 flex-1 text-left">
          {!isSidebar && (
            <span className="mr-1 text-xs text-muted-foreground">Sobre:</span>
          )}
          <span className="whitespace-normal break-words text-sm font-semibold text-foreground">
            {ativa.nome}
          </span>
        </span>
        {carregando
          ? <LoaderCircle className="size-4 shrink-0 animate-spin text-brand-purple motion-reduce:animate-none" aria-hidden />
          : <ChevronDown className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden />}
      </button>
      {carregando && <p role="status" aria-live="polite" className="mt-1 whitespace-normal break-words text-xs text-brand-purple">
        {destino ? `Carregando ${destino.nome}…` : "Carregando…"}
      </p>}

      {open && (
        <div
          role="listbox"
          className="absolute left-0 z-30 mt-1 w-full min-w-[180px] overflow-hidden rounded-xl border border-foreground/10 bg-white py-1 shadow-lg"
        >
          {criancas.map((c) => {
            const ativo = c.id === ativa.id;
            return (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={ativo}
                disabled={carregando}
                onClick={() => escolher(c.id)}
                className={cn(
                  "flex min-h-11 min-w-11 w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-kolo-lilas-bg-2/60",
                  ativo ? "font-semibold text-brand-purple" : "text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-yellow to-brand-yellow-dark text-xs font-semibold text-brand-purple-dark"
                >
                  {c.nome[0]?.toUpperCase() ?? "?"}
                </span>
                <span className="min-w-0 flex-1 whitespace-normal break-words">{c.nome}</span>
                {ativo && <Check className="size-4 text-brand-purple" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
      {erro && <p role="alert" className="mt-2 text-sm text-destructive">{erro}</p>}
    </div>
  );
}
