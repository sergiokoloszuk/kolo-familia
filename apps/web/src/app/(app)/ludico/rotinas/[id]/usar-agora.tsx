"use client";

import Link from "next/link";
import { progressoDaRotina } from "@/lib/ludico/rotina-progresso";

type Passo = { id: string; texto: string; concluida: boolean; imagemUrl: string | null };

/** Um cartão por vez, como a tela de uso do ludico5. A lista inteira continua em Organizar. */
export function UsarAgora({
  nome,
  tarefas,
  onFeito,
  onOrganizar,
  onRecomecar,
}: {
  nome: string;
  tarefas: Passo[];
  onFeito: (id: string) => void;
  onOrganizar: () => void;
  onRecomecar: () => void;
}) {
  const progresso = progressoDaRotina(tarefas);
  const atual = tarefas.find((t) => t.id === progresso.agoraId) ?? null;
  const indice = atual ? tarefas.findIndex((t) => t.id === atual.id) : tarefas.length - 1;
  const seguinte = indice >= 0 && indice < tarefas.length - 1 ? tarefas[indice + 1] : null;

  return (
    <div className="fixed inset-0 z-[120] overflow-y-auto bg-[#4A2A78] p-4 text-white print:hidden md:p-6">
      <div className="mx-auto flex min-h-full w-full max-w-[640px] flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/ludico/rotinas"
              aria-label="Voltar às rotinas guardadas"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl transition-colors hover:bg-white/25"
            >
              ←
            </Link>
            <div className="min-w-0">
              <b className="block truncate font-heading text-xl">{nome}</b>
              <span className="text-[13px] text-white/80">
                {progresso.completa ? `${progresso.total} de ${progresso.total}` : `Passo ${indice + 1} de ${progresso.total}`}
              </span>
            </div>
          </div>
          <button type="button" onClick={onOrganizar} className="inline-flex min-h-11 items-center rounded-full border border-white/50 px-4 text-sm font-bold">
            Organizar
          </button>
        </div>

        {progresso.completa || !atual ? (
          <div className="my-auto rounded-[30px] bg-white p-8 text-center text-[#1E1433]">
            <h2 className="font-heading text-3xl">Tudo feito!</h2>
            <p className="mt-2 text-sm text-[#62586F]">{progresso.total} de {progresso.total} passos.</p>
            <button type="button" onClick={onRecomecar} className="mt-6 min-h-[60px] w-full rounded-full bg-[#F5B50E] px-6 text-[18px] font-extrabold">
              Começar de novo
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-2" aria-label="Progresso da rotina">
              {tarefas.map((t, i) => (
                <span
                  key={t.id}
                  aria-current={t.id === atual.id ? "step" : undefined}
                  className={`relative grid size-14 place-items-center overflow-hidden rounded-2xl border-4 text-xs font-bold ${t.id === atual.id ? "scale-110 border-[#F5B50E] bg-white text-[#1E1433]" : t.concluida ? "border-[#7BD389] bg-[#7BD389] text-[#1E1433]" : "border-white/25 bg-white/20"}`}
                >
                  {t.imagemUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.imagemUrl} alt="" className="size-full object-cover" />
                  ) : i + 1}
                  {t.concluida && <i className="absolute inset-0 grid place-items-center bg-[#7BD389]/85 not-italic">✓</i>}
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
            <div className="min-h-24 rounded-2xl bg-white/15 px-4 py-3 text-sm">
              <span className="block text-white/70">Depois</span>
              <b className="font-heading text-xl">{seguinte ? seguinte.texto : "É o último passo"}</b>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
