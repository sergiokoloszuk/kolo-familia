"use client";

import { progressoDaRotina } from "@/lib/ludico/rotina-progresso";

type Passo = { id: string; texto: string; concluida: boolean; imagemUrl: string | null };

/** Um cartão por vez, como a tela de uso do ludico5. A lista inteira continua em Organizar. */
export function UsarAgora({
  nome,
  tarefas,
  onFeito,
  onOrganizar,
}: {
  nome: string;
  tarefas: Passo[];
  onFeito: (id: string) => void;
  onOrganizar: () => void;
}) {
  const progresso = progressoDaRotina(tarefas);
  const atual = tarefas.find((t) => t.id === progresso.agoraId) ?? null;
  const indice = atual ? tarefas.findIndex((t) => t.id === atual.id) : tarefas.length - 1;
  const seguinte = indice >= 0 && indice < tarefas.length - 1 ? tarefas[indice + 1] : null;

  return (
    <div className="flex flex-col gap-3 rounded-[28px] bg-[#4A2A78] p-4 text-white print:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <b className="block truncate font-heading text-xl">{nome}</b>
          <span className="text-[13px] text-white/80">
            {progresso.completa ? `${progresso.total} de ${progresso.total}` : `Passo ${indice + 1} de ${progresso.total}`}
          </span>
        </div>
        <button type="button" onClick={onOrganizar} className="inline-flex min-h-11 items-center rounded-full border border-white/50 px-4 text-sm font-bold">
          Organizar
        </button>
      </div>
      {progresso.completa || !atual ? (
        <div className="rounded-[28px] bg-white p-6 text-center text-[#1E1433]">
          <h2 className="font-heading text-3xl">Tudo feito</h2>
          <p className="mt-2 text-sm text-[#62586F]">{progresso.total} de {progresso.total} passos.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-2">
            {tarefas.map((t, i) => (
              <span
                key={t.id}
                className={`grid size-11 place-items-center rounded-2xl text-xs font-bold ${t.concluida ? "bg-[#7BD389] text-[#1E1433]" : t.id === atual.id ? "scale-110 bg-[#F5B50E] text-[#1E1433]" : "bg-white/20"}`}
              >
                {t.concluida ? "✓" : i + 1}
              </span>
            ))}
          </div>
          <div className="flex flex-col items-center gap-3 rounded-[30px] border-[6px] border-[#F5B50E] bg-white p-4 text-[#1E1433]">
            <span className="rounded-full bg-[#6A1FB0] px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white">Agora</span>
            {atual.imagemUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={atual.imagemUrl} alt="" className="aspect-square w-full max-w-[340px] rounded-[22px] object-cover" />
            ) : (
              <span className="grid aspect-square w-full max-w-[220px] place-items-center rounded-[22px] bg-[#F6F1E8] text-sm text-[#62586F]">Cartão em texto</span>
            )}
            <b className="text-center font-heading text-3xl font-semibold md:text-4xl">{atual.texto}</b>
          </div>
          <button type="button" onClick={() => onFeito(atual.id)} className="min-h-[60px] w-full rounded-full bg-[#F5B50E] text-[19px] font-extrabold text-[#1E1433]">
            ✓ Feito!
          </button>
          <p className="text-center text-sm">
            <span className="text-white/70">Depois </span>
            <b>{seguinte ? seguinte.texto : "É o último passo"}</b>
          </p>
        </>
      )}
    </div>
  );
}
