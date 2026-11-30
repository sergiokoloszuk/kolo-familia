"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ATIVIDADES, atividadePorNome, type NomeAtividade } from "@/lib/ludico/atividades-ludico";
import { salvarPrimeiroDepois } from "../apoio-actions";
import { CascaLudica } from "@/components/ludico/casca";

export function PrimeiroDepoisClient({
  membroId,
  nomeCrianca,
  primeiroInicial,
  depoisInicial,
  persistencia,
}: {
  membroId: string;
  nomeCrianca: string;
  primeiroInicial: NomeAtividade;
  depoisInicial: NomeAtividade;
  persistencia: boolean;
}) {
  const [primeiro, setPrimeiro] = useState(primeiroInicial);
  const [depois, setDepois] = useState(depoisInicial);
  const [feito, setFeito] = useState(false);
  const [trocando, setTrocando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(persistencia ? null : "Ainda não consigo guardar entre visitas.");
  const [, start] = useTransition();

  const a = atividadePorNome(primeiro) ?? ATIVIDADES[0];
  const b = atividadePorNome(depois) ?? ATIVIDADES[12];

  function guardar(proxPrimeiro: NomeAtividade, proxDepois: NomeAtividade) {
    if (!persistencia) return;
    setAviso(null);
    start(async () => {
      const r = await salvarPrimeiroDepois({ membroId, primeiro: proxPrimeiro, depois: proxDepois });
      if (!r.ok) setAviso(r.error);
    });
  }

  return (
    <CascaLudica
      fundo="#3D2A6E"
      voltar={{ href: "/ludico", rotulo: "Voltar ao Lúdico" }}
      titulo="Primeiro e depois"
      subtitulo={nomeCrianca ? `Para ${nomeCrianca} ver o que vem agora` : "Para ela ver o que vem agora"}
      acao={
        <button type="button" onClick={() => setTrocando(true)} className="inline-flex min-h-11 items-center rounded-full border border-white/50 px-4 font-bold">
          Trocar
        </button>
      }
      rodape={
        <div className="flex flex-col gap-2 pb-4">
          {aviso ? <p role="status" className="text-center text-sm text-[#F5B50E]">{aviso}</p> : null}
          {feito ? (
            <button type="button" onClick={() => setFeito(false)} className="min-h-[60px] w-full rounded-full bg-[#F5B50E] text-[19px] font-extrabold text-[#1E1433]">
              ↺ Recomeçar
            </button>
          ) : (
            <>
              <button type="button" onClick={() => setFeito(true)} className="min-h-[60px] w-full rounded-full bg-[#F5B50E] text-[19px] font-extrabold text-[#1E1433]">
                ✓ {a.nome}: feito!
              </button>
              <Link
                href={`/ludico/timer?depois=${encodeURIComponent(b.nome.toLowerCase())}&origem=primeiro-depois`}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-white font-bold text-[#6A1FB0]"
              >
                Usar o cronômetro
              </Link>
            </>
          )}
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-1.5 md:flex-row md:gap-2">
        <Cartao etiqueta={feito ? "Primeiro" : "Primeiro"} nome={a.nome} emoji={a.emoji} agora={!feito} feito={feito} roxo />
        <div className="text-3xl font-extrabold text-[#F5B50E] md:-rotate-90" aria-hidden>{feito ? "" : "↓"}</div>
        <Cartao etiqueta={feito ? "Agora" : "Depois"} nome={b.nome} emoji={b.emoji} agora={feito} roxo={false} />
      </div>
      {trocando ? (
        <div className="fixed inset-0 z-40 grid place-items-end bg-black/40 p-3 md:place-items-center">
          <div className="max-h-[90svh] w-full max-w-lg overflow-auto rounded-3xl bg-white p-5 text-[#1E1433]">
            <h2 className="font-heading text-2xl">Trocar as figuras</h2>
            <p className="mt-3 text-sm font-bold uppercase tracking-wide text-[#62586F]">Primeiro</p>
            <Grade atual={primeiro} onEscolher={(nome) => { setPrimeiro(nome); setFeito(false); guardar(nome, depois); }} />
            <p className="mt-4 text-sm font-bold uppercase tracking-wide text-[#62586F]">Depois</p>
            <Grade atual={depois} onEscolher={(nome) => { setDepois(nome); setFeito(false); guardar(primeiro, nome); }} />
            <button type="button" onClick={() => setTrocando(false)} className="mt-4 min-h-11 w-full rounded-full bg-[#6A1FB0] font-bold text-white">
              Pronto
            </button>
          </div>
        </div>
      ) : null}
    </CascaLudica>
  );
}

function Cartao({
  etiqueta,
  nome,
  emoji,
  agora,
  feito,
  roxo,
}: {
  etiqueta: string;
  nome: string;
  emoji: string;
  agora: boolean;
  feito?: boolean;
  roxo: boolean;
}) {
  return (
    <div
      className={`relative w-full rounded-[30px] px-4 py-4 text-center ${roxo ? "bg-[#6A1FB0] text-white" : "bg-[#F5B50E] text-[#1E1433]"} ${agora ? "scale-[1.02] border-[5px] border-[#F5B50E] shadow-[0_0_0_6px_rgba(245,181,14,0.35)]" : "border-[5px] border-transparent"} ${feito ? "scale-95 opacity-45" : ""}`}
    >
      <small className="block text-base font-extrabold uppercase tracking-wide opacity-70">{etiqueta}</small>
      <span className="mx-auto mt-1.5 grid size-32 place-items-center rounded-full bg-white text-6xl md:size-40" aria-hidden>{emoji}</span>
      <b className="mt-2 block font-heading text-3xl font-semibold md:text-4xl">{nome}</b>
      {feito ? <i className="absolute right-3.5 top-3.5 grid size-12 place-items-center rounded-full bg-[#4E9A3F] text-2xl font-extrabold not-italic text-white">✓</i> : null}
    </div>
  );
}

function Grade({ atual, onEscolher }: { atual: string; onEscolher: (nome: NomeAtividade) => void }) {
  return (
    <div className="mt-2 grid grid-cols-4 gap-2">
      {ATIVIDADES.map((item) => (
        <button
          key={item.nome}
          type="button"
          aria-pressed={atual === item.nome}
          onClick={() => onEscolher(item.nome)}
          className={`min-h-11 rounded-2xl px-1 py-2 text-center text-xs font-semibold ${atual === item.nome ? "bg-[#6A1FB0] text-white" : ""}`}
          style={atual === item.nome ? undefined : { background: item.cor }}
        >
          <span className="block text-2xl" aria-hidden>{item.emoji}</span>
          {item.nome}
        </button>
      ))}
    </div>
  );
}
