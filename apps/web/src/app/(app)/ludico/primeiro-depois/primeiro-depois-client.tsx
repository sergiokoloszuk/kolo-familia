"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics/track-client";
import {
  ATIVIDADES_PRIMEIRO_DEPOIS,
  atividadePrimeiroDepois,
  type NomeAtividadePrimeiroDepois,
} from "@/lib/ludico/atividades-ludico";

const PRIMEIRO_INICIAL: NomeAtividadePrimeiroDepois = "Lição";
const DEPOIS_INICIAL: NomeAtividadePrimeiroDepois = "Princesa";

export function PrimeiroDepoisClient({ nomeCrianca }: { nomeCrianca: string }) {
  const [primeiro, setPrimeiro] = useState<NomeAtividadePrimeiroDepois>(PRIMEIRO_INICIAL);
  const [depois, setDepois] = useState<NomeAtividadePrimeiroDepois>(DEPOIS_INICIAL);
  const [feito, setFeito] = useState(false);
  const [trocando, setTrocando] = useState(false);
  const fecharRef = useRef<HTMLButtonElement>(null);

  const atividadePrimeiro = atividadePrimeiroDepois(primeiro);
  const atividadeDepois = atividadePrimeiroDepois(depois);

  useEffect(() => {
    track("primeiro_depois_aberto", { tela: "primeiro-depois" });
  }, []);

  useEffect(() => {
    if (!trocando) return;
    fecharRef.current?.focus();
    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") setTrocando(false);
    }
    document.addEventListener("keydown", fecharComEscape);
    return () => document.removeEventListener("keydown", fecharComEscape);
  }, [trocando]);

  function escolherPrimeiro(nome: NomeAtividadePrimeiroDepois) {
    setPrimeiro(nome);
    setFeito(false);
  }

  function escolherDepois(nome: NomeAtividadePrimeiroDepois) {
    setDepois(nome);
    setFeito(false);
  }

  return (
    <main className="pd-screen mx-auto flex min-h-[100svh] w-full max-w-[1160px] flex-col gap-4 px-4 py-3 sm:px-6 md:py-5">
      <header className="flex items-center gap-3 print:hidden">
        <Link
          href="/ludico"
          aria-label="Voltar ao Lúdico"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-heading text-xl font-semibold leading-tight">Primeiro e depois</h1>
          <p className="text-[13px] text-white/80">
            {nomeCrianca ? `Para ${nomeCrianca} ver o que vem agora` : "Para a criança ver o que vem agora"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTrocando(true)}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/50 px-4 font-bold transition-colors hover:bg-white/10"
        >
          Trocar
        </button>
      </header>

      <p className="mx-auto w-fit rounded-full bg-white/10 px-3 py-1 text-center text-xs text-white/75 print:hidden">
        As escolhas ficam nesta tela e não são guardadas ao sair.
      </p>

      <section aria-label="Sequência primeiro e depois" className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-2 py-2 md:flex-row md:gap-3">
        <Cartao
          etiqueta="Primeiro"
          nome={atividadePrimeiro.nome}
          emoji={atividadePrimeiro.emoji}
          agora={!feito}
          feito={feito}
          variante="primeiro"
        />
        <span className="text-3xl font-extrabold text-[#F5B50E] md:-rotate-90" aria-hidden>
          {feito ? "" : "↓"}
        </span>
        <Cartao
          etiqueta={feito ? "Agora" : "Depois"}
          nome={atividadeDepois.nome}
          emoji={atividadeDepois.emoji}
          agora={feito}
          variante="depois"
        />
      </section>

      <div className="mx-auto mt-auto flex w-full max-w-4xl flex-col gap-2 pb-2 print:hidden">
        {feito ? (
          <button
            type="button"
            onClick={() => setFeito(false)}
            className="min-h-[60px] w-full rounded-full bg-[#F5B50E] px-6 text-[19px] font-extrabold text-[#1E1433]"
          >
            ↺ Recomeçar
          </button>
        ) : (
          <>
            <button
              type="button"
            onClick={() => {
              setFeito(true);
              track("primeiro_depois_concluido", { primeiro: atividadePrimeiro.nome, depois: atividadeDepois.nome });
            }}
              className="min-h-[60px] w-full rounded-full bg-[#F5B50E] px-6 text-[19px] font-extrabold text-[#1E1433]"
            >
              ✓ {atividadePrimeiro.nome}: feito!
            </button>
            <Link
              href={`/ludico/timer?depois=${encodeURIComponent(atividadeDepois.nome.toLowerCase())}&origem=primeiro-depois`}
              onClick={() => track("primeiro_depois_cronometro", { depois: atividadeDepois.nome })}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-white font-bold text-[#6A1FB0]"
            >
              Usar o cronômetro
            </Link>
          </>
        )}
      </div>

      <section className="pd-print-sheet hidden" aria-hidden="true">
        <p>Primeiro</p>
        <div><span>{atividadePrimeiro.emoji}</span><strong>{atividadePrimeiro.nome}</strong></div>
        <p>Depois</p>
        <div><span>{atividadeDepois.emoji}</span><strong>{atividadeDepois.nome}</strong></div>
      </section>

      {trocando ? (
        <div className="fixed inset-0 z-[130] grid place-items-end bg-black/45 p-3 print:hidden md:place-items-center" onMouseDown={(evento) => {
          if (evento.target === evento.currentTarget) setTrocando(false);
        }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="pd-trocar-titulo"
            className="max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-[30px] bg-white p-5 text-[#1E1433] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="pd-trocar-titulo" className="font-heading text-2xl font-semibold">Trocar as figuras</h2>
              <button ref={fecharRef} type="button" onClick={() => setTrocando(false)} aria-label="Fechar" className="grid size-11 place-items-center rounded-full text-xl text-[#62586F]">×</button>
            </div>
            <p className="mt-3 text-sm font-bold uppercase tracking-wide text-[#62586F]">Primeiro</p>
            <Grade atual={primeiro} onEscolher={escolherPrimeiro} />
            <p className="mt-5 text-sm font-bold uppercase tracking-wide text-[#62586F]">Depois</p>
            <Grade atual={depois} onEscolher={escolherDepois} />
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => {
                track("primeiro_depois_impresso", { primeiro: atividadePrimeiro.nome, depois: atividadeDepois.nome });
                window.print();
              }} className="min-h-12 flex-1 rounded-full border-2 border-[#6A1FB0] px-4 font-bold text-[#6A1FB0]">
                Imprimir os cartões
              </button>
              <button type="button" onClick={() => setTrocando(false)} className="min-h-12 flex-1 rounded-full bg-[#6A1FB0] px-4 font-bold text-white">
                Pronto
              </button>
            </div>
          </section>
        </div>
      ) : null}

      <style jsx global>{`
        @media print {
          @page { size: A4 portrait; margin: 14mm; }
          body { background: white !important; }
          body * { visibility: hidden !important; }
          .pd-print-sheet, .pd-print-sheet * { visibility: visible !important; }
          .pd-print-sheet {
            position: fixed;
            inset: 0;
            display: grid !important;
            grid-template-columns: 1fr 1fr;
            gap: 12mm;
            align-items: center;
            padding: 16mm;
            color: #1e1433;
            background: white;
          }
          .pd-print-sheet > p { display: none; }
          .pd-print-sheet > div {
            min-height: 145mm;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8mm;
            border: 4px solid #6a1fb0;
            border-radius: 12mm;
            text-align: center;
          }
          .pd-print-sheet > div::before {
            content: "Primeiro";
            font-size: 15pt;
            font-weight: 800;
            text-transform: uppercase;
          }
          .pd-print-sheet > div:last-child { border-color: #f5b50e; }
          .pd-print-sheet > div:last-child::before { content: "Depois"; }
          .pd-print-sheet span { font-size: 70pt; }
          .pd-print-sheet strong { font-size: 28pt; font-family: Georgia, serif; }
        }
      `}</style>
    </main>
  );
}

function Cartao({
  etiqueta,
  nome,
  emoji,
  agora,
  feito,
  variante,
}: {
  etiqueta: string;
  nome: string;
  emoji: string;
  agora: boolean;
  feito?: boolean;
  variante: "primeiro" | "depois";
}) {
  const primeiro = variante === "primeiro";
  return (
    <article
      className={`relative flex min-h-[220px] w-full flex-col items-center justify-center rounded-[30px] border-[5px] px-4 py-4 text-center transition-all md:min-h-[320px] md:max-w-[420px] ${
        primeiro ? "bg-[#6A1FB0] text-white" : "bg-[#F5B50E] text-[#1E1433]"
      } ${agora ? "scale-[1.01] border-[#F5B50E] shadow-[0_0_0_6px_rgba(245,181,14,0.28)]" : "border-transparent"} ${feito ? "scale-95 opacity-45" : ""}`}
    >
      <small className="block text-sm font-extrabold uppercase tracking-wide opacity-75 md:text-base">{etiqueta}</small>
      <span className="mt-2 grid size-28 place-items-center rounded-full bg-white text-6xl md:size-40 md:text-7xl" aria-hidden>{emoji}</span>
      <strong className="mt-2 block font-heading text-3xl font-semibold md:text-4xl">{nome}</strong>
      {feito ? <span aria-label="Feito" className="absolute right-3.5 top-3.5 grid size-12 place-items-center rounded-full bg-[#4E9A3F] text-2xl font-extrabold text-white">✓</span> : null}
    </article>
  );
}

function Grade({
  atual,
  onEscolher,
}: {
  atual: NomeAtividadePrimeiroDepois;
  onEscolher: (nome: NomeAtividadePrimeiroDepois) => void;
}) {
  return (
    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
      {ATIVIDADES_PRIMEIRO_DEPOIS.map((atividade) => {
        const selecionada = atual === atividade.nome;
        return (
          <button
            key={atividade.nome}
            type="button"
            aria-pressed={selecionada}
            onClick={() => onEscolher(atividade.nome)}
            className={`min-h-16 rounded-2xl px-1 py-2 text-center text-xs font-semibold ${selecionada ? "bg-[#6A1FB0] text-white ring-2 ring-[#F5B50E]" : "text-[#1E1433]"}`}
            style={selecionada ? undefined : { background: atividade.cor }}
          >
            <span className="block text-2xl" aria-hidden>{atividade.emoji}</span>
            {atividade.nome}
          </button>
        );
      })}
    </div>
  );
}
