import Link from "next/link";
import { VideoAjuda } from "@/components/video-guia";
import {
  ArrowRight,
  ArrowRightLeft,
  Backpack,
  BookOpen,
  CalendarDays,
  Palette,
  Smile,
  Timer,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { cn } from "@/lib/utils";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { resolverCriancaAtivaId } from "@/lib/crianca-ativa";
import { SeletorCrianca } from "../seletor-crianca";

/** Entrada por necessidade, com destinos reais e as rotas anteriores preservadas. */

type Card = {
  titulo: string;
  ferramenta: string;
  desc: string;
  icone: LucideIcon;
  href?: string;
  tone: { bar: string; chip: string };
  status?: "em breve";
  /** Selo de destaque (ex.: "comece por aqui"). */
  destaque?: string;
  /** Mostra a etiqueta "Usa o avatar escolhido". */
  usaAvatar?: boolean;
};

const CARDS: Card[] = [
  {
    titulo: "Organizar o dia",
    ferramenta: "Rotina Visual",
    desc: "Coloque os próximos passos em cartões ou lista. Você pode montar uma sequência nova ou voltar às suas rotinas.",
    icone: CalendarDays,
    href: "/ludico/rotinas",
    tone: { bar: "bg-cat-foco", chip: "bg-cat-foco-soft text-cat-foco" },
    destaque: "monte ou retome",
  },
  {
    titulo: "Preparar um momento",
    ferramenta: "Primeiro e depois",
    desc: "Mostre em dois cartões o que acontece agora e o que vem em seguida.",
    icone: ArrowRightLeft,
    href: "/ludico/primeiro-depois",
    tone: { bar: "bg-brand-yellow", chip: "bg-brand-yellow/15 text-brand-purple" },
    destaque: "Dois cartões",
  },
  {
    titulo: "Atravessar uma espera",
    ferramenta: "Kit de espera",
    desc: "Tenha cronômetro, brincadeira, cartões para pedir e uma mini-história juntos no celular.",
    icone: Backpack,
    href: "/ludico/kit-espera",
    tone: { bar: "bg-brand-purple", chip: "bg-kolo-lilas-bg-2 text-brand-purple" },
    destaque: "Consultório, fila ou viagem",
  },
  {
    titulo: "Preparar um momento",
    ferramenta: "Histórias",
    desc: "Uma história ilustrada para conversar sobre uma situação, antecipar o que vai acontecer ou imaginar juntos.",
    icone: BookOpen,
    href: "/historias",
    tone: { bar: "bg-cat-sensorial", chip: "bg-cat-sensorial-soft text-cat-sensorial" },
    usaAvatar: true,
  },
  {
    titulo: "Criar um personagem",
    ferramenta: "Avatar",
    desc: "Escolha o personagem que poderá acompanhar as histórias e as rotinas. Usar um avatar é opcional.",
    icone: Smile,
    href: "/configuracoes/avatar",
    tone: { bar: "bg-cat-social", chip: "bg-cat-social-soft text-cat-social" },
  },
  {
    titulo: "Explorar um desenho",
    ferramenta: "Desenhos",
    desc: "Guarde o desenho e converse sobre o que a criança contou. O significado vem dela; não é um diagnóstico.",
    icone: Palette,
    href: "/ludico/desenhos",
    tone: { bar: "bg-cat-emocao", chip: "bg-cat-emocao-soft text-cat-emocao" },
  },
  {
    titulo: "Acompanhar o tempo",
    ferramenta: "Timer",
    desc: "Escolha uma duração e o que vem depois. Você pode pausar e recomeçar; a contagem não fica salva ao sair.",
    icone: Timer,
    href: "/ludico/timer",
    tone: { bar: "bg-cat-foco", chip: "bg-cat-foco-soft text-cat-foco" },
    destaque: "Versão simples",
  },
  {
    titulo: "Ler uma pausa juntos",
    ferramenta: "Meditação",
    desc: "Um roteiro em texto para ler em voz alta e reencontrar depois. Escolha para quem é o roteiro dentro desta ferramenta.",
    icone: Wind,
    href: "/ludico/meditacao",
    tone: { bar: "bg-cat-emocao", chip: "bg-cat-emocao-soft text-cat-emocao" },
    destaque: "Versão simples",
  },
];

export default async function LudicoPage() {
  const { supabase, family } = await loadFamilyContext();
  const { data: membros } = await supabase
    .from("membros_atipicos")
    .select("id, nome")
    .eq("family_account_id", family!.id)
    .eq("ativo", true)
    .order("created_at", { ascending: true });
  const criancas = (membros ?? []).map((m) => ({ id: m.id as string, nome: m.nome as string }));
  const ativaId = (await resolverCriancaAtivaId(criancas)) ?? "";

  return (
    <div className="flex min-w-0 flex-col gap-8 [&_button]:min-h-11 [&_button]:min-w-11">
      <header className="rounded-3xl bg-brand-purple px-5 py-7 text-white sm:px-8 sm:py-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Lúdico · brincar e imaginar</p>
        <h1 className="mt-3 max-w-xl font-heading text-3xl leading-tight md:text-4xl">
          Do que vocês precisam agora?
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85">
          Escolha o que faz sentido para este momento. As rotinas e histórias que vocês já criaram continuam aqui.
        </p>
      </header>

      <div>
        {criancas.length > 1 && (
          <div className="w-fit max-w-full">
            <SeletorCrianca criancas={criancas} ativaId={ativaId} variant="screen" />
          </div>
        )}
      </div>

      {/* Ajuda contextual — invisível enquanto não houver URL em lib/video-ajuda. */}
      <VideoAjuda area="ludico" />

      <ul className="grid gap-4 md:grid-cols-2">
        {CARDS.map((c) => {
          const Icon = c.icone;
          const inner = (
            <>
              <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", c.tone.bar)} />
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-xl",
                    c.tone.chip,
                  )}
                >
                  <Icon className="size-[20px]" strokeWidth={1.8} />
                </span>
                {c.destaque && (
                  <span className="rounded-full bg-brand-purple/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-purple">
                    {c.destaque}
                  </span>
                )}
                {c.status && (
                  <span className="rounded-full bg-foreground/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Em breve
                  </span>
                )}
              </div>
              <Eyebrow className="mt-4">{c.ferramenta}</Eyebrow>
              <h2 className="mt-1 font-heading text-xl font-medium leading-snug text-foreground">
                {c.titulo}
              </h2>
              <div className="mt-2 flex flex-1 flex-col gap-2">
                <p className="text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
                {c.usaAvatar && (
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-cat-social-soft px-2 py-0.5 text-[11px] font-medium text-cat-social">
                    <Smile className="size-3" aria-hidden /> Avatar opcional
                  </span>
                )}
              </div>
              {c.href && (
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-purple transition-all group-hover:gap-2.5">
                  Abrir
                  <ArrowRight className="size-3" aria-hidden />
                </span>
              )}
            </>
          );
          const base =
            "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white px-6 pb-6 pt-7 shadow-[0_1px_2px_rgba(46,10,82,0.04),_0_4px_12px_rgba(46,10,82,0.03)]";
          return (
            <li key={c.titulo}>
              {c.href ? (
                <Link
                  href={c.href}
                  className={cn(
                    base,
                    "transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(46,10,82,0.06),_0_12px_28px_rgba(46,10,82,0.06)]",
                  )}
                >
                  {inner}
                </Link>
              ) : (
                <div className={cn(base, "opacity-75")}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
