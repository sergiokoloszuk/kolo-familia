"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Apple,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Copy,
  Focus,
  HeartHandshake,
  MessageCircle,
  MoonStar,
  PersonStanding,
  Sparkles,
  Sprout,
  Users,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { TEMAS_AYLA, type TemaAyla } from "@/lib/ayla/ayla-por-tema";
import { iniciarConversaEspecialista } from "./actions";

const ICONES: Record<string, LucideIcon> = {
  apple: Apple,
  "book-open": BookOpen,
  "calendar-days": CalendarDays,
  copy: Copy,
  focus: Focus,
  "heart-handshake": HeartHandshake,
  "message-circle": MessageCircle,
  "moon-star": MoonStar,
  "person-standing": PersonStanding,
  sprout: Sprout,
  users: Users,
  waves: Waves,
};

type CardInfo = {
  tema: TemaAyla;
  disponivel: boolean;
  conversaId: string | null;
};

export function AylaPorTemaClient({
  membroId,
  cards,
}: {
  membroId: string | null;
  cards: CardInfo[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [temaPendente, setTemaPendente] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function abrir(card: CardInfo) {
    if (!membroId || pending || !card.disponivel) return;
    if (card.conversaId) {
      router.push(`/conversar/${card.conversaId}`);
      return;
    }
    setErro(null);
    setTemaPendente(card.tema.key);
    startTransition(async () => {
      const resultado = await iniciarConversaEspecialista({
        tema: card.tema.key,
        membroId,
      });
      if (!resultado.ok) {
        setErro(resultado.error);
        setTemaPendente(null);
        return;
      }
      router.push(`/conversar/${resultado.conversaId}`);
    });
  }

  const desenvolvimento = cards.filter((card) => card.tema.grupo === "desenvolvimento");
  const bemEstar = cards.filter((card) => card.tema.grupo === "bem_estar");

  return (
    <div className="flex flex-col gap-10">
      {erro && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {erro}
        </p>
      )}
      {!membroId && (
        <p className="rounded-2xl border border-brand-yellow/40 bg-brand-yellow/10 px-4 py-3 text-sm text-brand-purple-dark">
          Cadastre uma pessoa no Perfil para começar uma conversa por tema.
        </p>
      )}
      <GrupoCards titulo="Desenvolvimento e habilidades" cards={desenvolvimento} abrir={abrir} membroId={membroId} pending={pending} temaPendente={temaPendente} />
      <GrupoCards titulo="Regulação e bem-estar" cards={bemEstar} abrir={abrir} membroId={membroId} pending={pending} temaPendente={temaPendente} />
    </div>
  );
}

function GrupoCards({
  titulo,
  cards,
  abrir,
  membroId,
  pending,
  temaPendente,
}: {
  titulo: string;
  cards: CardInfo[];
  abrir: (card: CardInfo) => void;
  membroId: string | null;
  pending: boolean;
  temaPendente: string | null;
}) {
  return (
    <section aria-labelledby={`grupo-${titulo}`}>
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-brand-yellow" />
        <h2 id={`grupo-${titulo}`} className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {titulo}
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = ICONES[card.tema.icone] ?? Sparkles;
          const carregando = pending && temaPendente === card.tema.key;
          const disabled = !membroId || !card.disponivel || pending;
          return (
            <li key={card.tema.key}>
              <button
                type="button"
                onClick={() => abrir(card)}
                disabled={disabled}
                className="group relative flex min-h-56 w-full flex-col overflow-hidden rounded-[28px] p-6 text-left text-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
                style={{ backgroundColor: card.tema.cor }}
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-white/18 ring-1 ring-white/25">
                  <Icon className="size-6" strokeWidth={1.8} aria-hidden />
                </span>
                <span className="mt-5 font-heading text-2xl leading-none">{card.tema.nome}</span>
                <span className="mt-1 text-sm font-semibold text-white/90">{card.tema.subtitulo}</span>
                <span className="mt-3 max-w-[28ch] text-sm leading-relaxed text-white/82">{card.tema.ajuda}</span>
                <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs font-bold uppercase tracking-[0.11em]">
                  <span>
                    {!card.disponivel
                      ? "Skill ainda não ativa"
                      : card.conversaId
                        ? "Conversa em andamento"
                        : carregando
                          ? "Abrindo…"
                          : "Conversar"}
                  </span>
                  {card.disponivel && (
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function cardsAylaPorTemaVazios(): CardInfo[] {
  return TEMAS_AYLA.map((tema) => ({ tema, disponivel: false, conversaId: null }));
}
