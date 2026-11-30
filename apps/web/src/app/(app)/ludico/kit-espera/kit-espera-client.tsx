"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AVISO_CAA,
  CARTOES_DO_KIT,
  hrefDoCronometroDoKit,
  LUGARES_KIT,
  textoDaBrincadeiraDeEspera,
  type LugarKit,
} from "@/lib/ludico/atividades-ludico";
import { salvarKitEspera } from "../apoio-actions";
import { CascaLudica } from "@/components/ludico/casca";

export function KitEsperaClient({
  membroId,
  nomeCrianca,
  lugarInicial,
  minutos,
  persistencia,
}: {
  membroId: string;
  nomeCrianca: string;
  lugarInicial: LugarKit;
  minutos: number;
  persistencia: boolean;
}) {
  const [lugar, setLugar] = useState(lugarInicial);
  const [painel, setPainel] = useState<null | "brincadeira" | "cartoes">(null);
  const [aviso, setAviso] = useState<string | null>(persistencia ? null : "Ainda não consigo guardar entre visitas.");
  const [, start] = useTransition();
  const brincadeira = textoDaBrincadeiraDeEspera(nomeCrianca);

  function escolherLugar(id: LugarKit) {
    setLugar(id);
    if (!persistencia) return;
    setAviso(null);
    start(async () => {
      const r = await salvarKitEspera({ membroId, lugar: id, minutos });
      if (!r.ok) setAviso(r.error);
    });
  }

  return (
    <CascaLudica
      fundo="#4A2A78"
      voltar={{ href: "/ludico", rotulo: "Voltar ao Lúdico" }}
      titulo="Kit de espera"
      subtitulo="Tudo junto para consultório, fila ou restaurante."
    >
      <div className="mx-auto w-full max-w-4xl rounded-[28px] bg-white p-4 text-[#1E1433] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]">
        <div className="mb-4 flex flex-wrap gap-2">
          {LUGARES_KIT.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={lugar === item.id}
              onClick={() => escolherLugar(item.id)}
              className={lugar === item.id ? "min-h-11 rounded-full bg-[#6A1FB0] px-4 font-semibold text-white" : "min-h-11 rounded-full border border-[#E8DFD1] bg-white px-4"}
            >
              {item.nome}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Link href={hrefDoCronometroDoKit(minutos)} className="flex min-h-11 flex-col rounded-3xl border border-[#E8DFD1] p-4 text-left">
            <span className="mb-2 grid h-[120px] place-items-center rounded-2xl bg-[#F6F1E8] text-5xl" aria-hidden>🐛</span>
            <b>Cronômetro de espera</b>
            <small className="text-[#62586F]">Lagarta, {minutos} minutos</small>
          </Link>
          <button type="button" onClick={() => setPainel("brincadeira")} className="flex min-h-11 flex-col rounded-3xl border border-[#E8DFD1] p-4 text-left">
            <span className="mb-2 grid h-[120px] place-items-center rounded-2xl bg-[#F6F1E8] text-5xl" aria-hidden>👀</span>
            <b>{brincadeira.titulo}</b>
            <small className="text-[#62586F]">Brincadeira sem material</small>
          </button>
          <button type="button" onClick={() => setPainel("cartoes")} className="flex min-h-11 flex-col rounded-3xl border border-[#E8DFD1] p-4 text-left">
            <span className="mb-2 grid h-[120px] place-items-center rounded-2xl bg-[#F6F1E8] text-3xl" aria-hidden>✋💧🚽🔇</span>
            <b>Cartões para pedir</b>
            <small className="text-[#62586F]">Pausa, água, banheiro, barulho demais</small>
          </button>
          <Link href="/historias" className="flex min-h-11 flex-col rounded-3xl border border-[#E8DFD1] p-4 text-left">
            <span className="mb-2 grid h-[120px] place-items-center rounded-2xl bg-[#F6F1E8] text-5xl" aria-hidden>📖</span>
            <b>Mini-história</b>
            <small className="text-[#62586F]">Uma história para a hora de esperar</small>
          </Link>
        </div>
        <p className="mt-4 text-sm text-[#62586F]">
          O kit fica desta criança. A história abre a ferramenta de histórias, sem um texto pronto no lugar do que vocês pedirem.
        </p>
        {aviso ? <p role="status" className="mt-2 text-sm font-semibold text-[#6A1FB0]">{aviso}</p> : null}
      </div>

      {painel ? (
        <div className="fixed inset-0 z-40 grid place-items-end bg-black/45 p-3 md:place-items-center">
          <div className="max-h-[90svh] w-full max-w-lg overflow-auto rounded-3xl bg-white p-5 text-[#1E1433]">
            {painel === "brincadeira" ? (
              <>
                <h2 className="font-heading text-2xl">{brincadeira.titulo}</h2>
                <ol className="mt-3 flex flex-col gap-2 text-[15px]">
                  <li><b className="text-[#6A1FB0]">Como começa. </b>{brincadeira.como}</li>
                  <li><b className="text-[#6A1FB0]">Durante. </b>{brincadeira.durante}</li>
                  <li><b className="text-[#6A1FB0]">Para fechar. </b>{brincadeira.fim}</li>
                </ol>
              </>
            ) : (
              <>
                <h2 className="font-heading text-2xl">Cartões para pedir</h2>
                <p className="mt-2 rounded-2xl bg-[#F3EBFC] p-3 text-sm font-semibold">{AVISO_CAA}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CARTOES_DO_KIT.map((c) => (
                    <div key={c.nome} className="flex min-h-11 flex-col items-center rounded-3xl bg-[#6A1FB0] p-4 text-center text-white even:bg-[#F5B50E] even:text-[#1E1433]">
                      <span className="grid size-16 place-items-center rounded-full bg-white text-3xl" aria-hidden>{c.emoji}</span>
                      <b className="mt-2">{c.nome}</b>
                    </div>
                  ))}
                </div>
              </>
            )}
            <button type="button" onClick={() => setPainel(null)} className="mt-4 min-h-11 w-full rounded-full bg-[#6A1FB0] font-bold text-white">
              Voltar ao kit
            </button>
          </div>
        </div>
      ) : null}
    </CascaLudica>
  );
}
