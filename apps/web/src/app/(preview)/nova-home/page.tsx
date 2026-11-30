import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ambienteLandingPreview } from "@/lib/demo/previa";

export const dynamic = "force-dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  HeartHandshake,
  Lightbulb,
  Mail,
  MessageCircle,
  Radio,
  ShieldCheck,
  Shapes,
  Sparkles,
  Youtube,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import styles from "./nova-home.module.css";
import { AUTISMO_EM_SINTONIA_SPOTIFY_URL, PRECO_MENSAL_PREVIEW } from "./constants";

export const metadata: Metadata = {
  title: "Prévia da nova home",
  description: "Prévia interna da nova experiência Kolo Família.",
  robots: { index: false, follow: false },
};

const desafios = [
  {
    titulo: "Você traz o desafio.",
    texto: "Foco, socialização, sono, alimentação, autonomia ou comunicação.",
    icon: MessageCircle,
  },
  {
    titulo: "Brincadeiras com intenção.",
    texto: "Propostas adaptadas à rotina, aos interesses e às necessidades informadas pela família.",
    icon: Shapes,
  },
  {
    titulo: "O desenvolvimento acontece todos os dias.",
    texto: "Não apenas nas terapias.",
    icon: Lightbulb,
  },
  {
    titulo: "Estratégias personalizadas.",
    texto: "Considerando interesses, habilidades, desafios e rotina.",
    icon: Sparkles,
    destaque: true,
  },
  {
    titulo: "Potencialize o que já está sendo construído.",
    texto: "Apoio complementar ao trabalho dos profissionais.",
    icon: ShieldCheck,
  },
  {
    titulo: "Evolução que você consegue enxergar.",
    texto: "Registre conquistas e acompanhe avanços.",
    icon: HeartHandshake,
  },
];

const temas = [
  ["💬", "Comunicação", "Falas, gestos, expressão e compreensão."],
  ["🫂", "Socialização", "Vínculos, amizades e participação em grupo."],
  ["🎯", "Foco", "Interesse, transições, agitação e tempo de tela."],
  ["🌙", "Sono", "Hora de dormir, despertares e rotina noturna."],
  ["🍽️", "Alimentação", "Seletividade, experiências e rotina das refeições."],
  ["🎒", "Aprendizado", "Interesses, autonomia e habilidades do dia a dia."],
] as const;

function HeroOriginalEvoluida() {
  return (
    <section className="relative isolate min-h-[710px] overflow-hidden bg-brand-purple-deep text-white lg:min-h-[760px]">
      <Image
        src="/nova-home/hero-original-central.png"
        alt="Mãe e filho exploram juntos um globo em uma mesa"
        fill
        priority
        sizes="100vw"
        className={`${styles.heroImage} object-cover object-center`}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(31,7,50,0.72)_0%,rgba(31,7,50,0.55)_38%,rgba(31,7,50,0.22)_70%,rgba(31,7,50,0.10)_100%)] max-lg:bg-[linear-gradient(0deg,rgba(31,7,50,0.86)_0%,rgba(31,7,50,0.64)_52%,rgba(31,7,50,0.16)_100%)]" />
      <div className="absolute inset-0 bg-brand-purple/8" />

      <div className="relative z-10 mx-auto flex min-h-[710px] w-full max-w-7xl items-end px-5 pb-16 pt-24 md:px-8 lg:min-h-[760px] lg:items-center lg:pb-20 lg:pt-20">
        <div className="max-w-[650px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-brand-purple-deep/65 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-yellow backdrop-blur-md">
            <span className="size-2 rounded-full bg-brand-yellow" />
            Para famílias atípicas
          </div>
          <h1 className="text-[46px] leading-[1.02] tracking-[-0.035em] text-white sm:text-6xl lg:text-[76px]">
            Menos dúvidas. <em className="text-brand-yellow">Mais direção.</em>
          </h1>
          <p className="mt-6 max-w-[600px] text-lg leading-relaxed text-white md:text-2xl">
            Diga qual é o desafio que você gostaria de trabalhar hoje.
          </p>
          <p className="mt-3 max-w-[610px] text-base leading-relaxed text-white/78 md:text-lg">
            A Kolo transforma o que você compartilha sobre o seu filho em orientações personalizadas para o seu dia a dia.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/nova-home/demonstracao"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand-yellow px-8 text-base font-bold text-brand-purple-deep shadow-xl shadow-black/15 transition hover:-translate-y-0.5 hover:bg-brand-yellow-light"
            >
              Conversar com a Ayla · até 20 min <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a
              href="#como-ajuda"
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/35 bg-white/8 px-7 font-semibold text-white backdrop-blur-sm transition hover:bg-white/14"
            >
              Como a Kolo ajuda
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Sem cartão</span>
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Um uso por número confirmado</span>
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Resumo no WhatsApp e por e-mail</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-28 left-[-5%] h-32 w-[110%] rounded-[50%_50%_0_0] bg-kolo-lilas-bg-2" />
    </section>
  );
}

function HeroImagemCapa() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fff_0%,#fbf7fe_100%)] px-5 pb-16 pt-6 md:px-8 md:pb-24 md:pt-8">
      <div className="relative mx-auto w-full max-w-7xl">
        <div className="relative min-h-[690px] overflow-hidden rounded-[30px] border border-white/70 bg-kolo-creme shadow-[0_30px_90px_rgba(46,10,82,0.16)] md:rounded-[42px] lg:min-h-[720px]">
          <Image
            src="/nova-home/hero-original-central.png"
            alt="Mãe e filho exploram juntos um globo em uma mesa"
            fill
            priority
            sizes="(max-width: 1280px) 96vw, 1240px"
            className={`${styles.heroImage} object-cover object-center`}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.90)_34%,rgba(255,255,255,0.35)_53%,rgba(255,255,255,0.02)_72%)] max-lg:bg-[linear-gradient(0deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.92)_42%,rgba(255,255,255,0.05)_72%)]" />

          <div className="relative z-10 flex min-h-[690px] items-end p-6 sm:p-9 lg:min-h-[720px] lg:items-center lg:p-14 xl:p-16">
            <div className="max-w-[610px] text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-purple/10 bg-white/82 px-4 py-2 text-xs font-semibold text-brand-purple shadow-sm backdrop-blur-md sm:text-sm">
                <Sparkles className="size-4" aria-hidden />
                Uma conversa gratuita. Um desafio real.
              </div>
              <h1 className="text-[38px] leading-[1.02] tracking-[-0.035em] text-brand-purple-deep sm:text-5xl lg:text-[58px]">
                Você conta o que está difícil. A Ayla ajuda a encontrar um{" "}
                <em className="text-brand-purple">próximo passo possível.</em>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-brand-purple-deep/72 sm:text-base lg:text-lg">
                Reserve até 20 minutos para conversar com a inteligência artificial da Kolo
                sobre uma situação concreta da sua criança. A Ayla entende o contexto e
                organiza uma orientação possível para o dia a dia.
              </p>
              <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/nova-home/demonstracao"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand-purple px-7 text-base font-bold text-white shadow-xl shadow-brand-purple/20 transition hover:-translate-y-0.5 hover:bg-brand-purple-dark"
                >
                  Conversar com a Ayla · até 20 min <ArrowRight className="size-4" aria-hidden />
                </Link>
                <span className="text-xs text-brand-purple-deep/58 sm:text-sm">Sem cartão. Sem criar conta agora.</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-brand-purple-deep/65">
                <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5 text-brand-purple" /> até 20 minutos</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-brand-purple" /> um uso por número</span>
                <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5 text-brand-purple" /> resumo no WhatsApp e por e-mail</span>
              </div>
            </div>
          </div>

          <div className={`${styles.floatingCardPrimary} absolute right-6 top-6 hidden max-w-[285px] rounded-3xl border border-white/70 bg-white/90 p-4 text-brand-purple-deep shadow-2xl backdrop-blur-xl xl:block`}>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-purple">Ayla · IA da Kolo</p>
            <p className="mt-2 text-sm leading-relaxed">“Quero entender o que vocês já perceberam antes de pensar no que fazer.”</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function NovaHomePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string | string[] }>;
}) {
  if (!ambienteLandingPreview()) notFound();
  const params = await searchParams;
  const recebido = Array.isArray(params.layout) ? params.layout[0] : params.layout;
  const layout = recebido === "capa" || recebido === "respiro" ? recebido : "original";
  const original = layout === "original";

  return (
    <>
      <header className={`relative z-30 border-b backdrop-blur-xl ${original ? "border-white/10 bg-brand-purple-deep text-white" : "border-brand-purple/8 bg-white/92"}`}>
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/nova-home" aria-label="Início da prévia Kolo Família">
            <Logo size={29} tone={original ? "dark" : "light"} />
          </Link>
          <nav className={`hidden items-center gap-7 text-sm md:flex ${original ? "text-white/82" : "text-brand-purple-deep/65"}`}>
            <a href="#como-ajuda" className={`transition-colors ${original ? "hover:text-brand-yellow" : "hover:text-brand-purple"}`}>
              Como a Kolo ajuda
            </a>
            <a href="#ludico" className={`transition-colors ${original ? "hover:text-brand-yellow" : "hover:text-brand-purple"}`}>
              Lúdico
            </a>
            <a href="#depois" className={`transition-colors ${original ? "hover:text-brand-yellow" : "hover:text-brand-purple"}`}>
              Depois da conversa
            </a>
          </nav>
          <Link
            href="/nova-home/demonstracao"
            className={`rounded-full px-4 py-2.5 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 ${original ? "bg-brand-yellow text-brand-purple-deep shadow-black/10 hover:bg-brand-yellow-light" : "bg-brand-purple text-white shadow-brand-purple/15 hover:bg-brand-purple-dark"}`}
          >
            Demonstração · até 20 min
          </Link>
        </div>
      </header>

      <main>
        {layout === "original" ? <HeroOriginalEvoluida /> : layout === "capa" ? <HeroImagemCapa /> : (
        <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fff_0%,#fbf7fe_100%)] px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
          <div
            className={`${styles.heroGlow} absolute left-1/2 top-10 size-[520px] -translate-x-1/2 rounded-full bg-brand-purple-light/10 blur-3xl`}
          />
          <div className="relative mx-auto w-full max-w-7xl">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-purple/10 bg-white/75 px-4 py-2 text-sm font-semibold text-brand-purple shadow-sm backdrop-blur-md">
                <Sparkles className="size-4" aria-hidden />
                Uma conversa gratuita. Um desafio real.
              </div>
              <h1 className="text-4xl leading-[1.05] tracking-[-0.03em] text-brand-purple-deep sm:text-5xl md:text-6xl lg:text-[68px]">
                Você conta o que está difícil. A Ayla ajuda a encontrar um{" "}
                <em className="text-brand-purple">próximo passo possível.</em>
              </h1>
              <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-brand-purple-deep/70 md:text-lg">
                Reserve até 20 minutos para conversar com a inteligência artificial da Kolo
                sobre uma situação concreta da sua criança. A Ayla faz as perguntas
                necessárias, ajuda você a olhar por outros ângulos e organiza uma orientação
                prática para o dia a dia.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/nova-home/demonstracao"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand-purple px-7 text-base font-bold text-white shadow-xl shadow-brand-purple/20 transition hover:-translate-y-0.5 hover:bg-brand-purple-dark"
                >
                  Conversar com a Ayla · até 20 min <ArrowRight className="size-4" aria-hidden />
                </Link>
                <span className="text-sm text-brand-purple-deep/55">Sem cartão. Sem criar conta agora.</span>
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-brand-purple-deep/60 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="size-4 text-brand-purple" aria-hidden /> até 20 minutos
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-brand-purple" aria-hidden /> uma conversa por número confirmado
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mail className="size-4 text-brand-purple" aria-hidden /> resumo no WhatsApp e por e-mail
                </span>
              </div>
            </div>

            <div className="relative mx-auto mt-12 max-w-[1180px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] border border-white/70 bg-kolo-creme shadow-[0_30px_90px_rgba(46,10,82,0.16)] sm:aspect-[46/21] md:rounded-[42px]">
                <Image
                  src="/nova-home/hero-original-central.png"
                  alt="Mãe e filho exploram juntos um globo em uma mesa"
                  fill
                  priority
                  sizes="(max-width: 640px) 94vw, 1180px"
                  className={`${styles.heroImage} object-cover object-center`}
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-purple-deep/18 to-transparent" />
              </div>
              <div
                className={`${styles.floatingCardPrimary} absolute bottom-5 left-4 max-w-[285px] rounded-3xl border border-white/70 bg-white/92 p-4 text-left text-brand-purple-deep shadow-2xl backdrop-blur-xl sm:bottom-7 sm:left-7 md:p-5`}
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-purple sm:text-xs">
                  Ayla · IA da Kolo
                </p>
                <p className="mt-2 text-xs leading-relaxed sm:text-sm">
                  “Antes de pensar no que fazer, quero entender o que vocês já perceberam.”
                </p>
              </div>
              <div
                className={`${styles.floatingCardSecondary} absolute -bottom-5 right-5 hidden rounded-2xl border border-brand-purple/10 bg-white/94 px-4 py-3 text-sm text-brand-purple-deep shadow-xl backdrop-blur-lg sm:block md:right-9`}
              >
                <span className={`${styles.spark} mr-2 inline-block size-2 rounded-full bg-brand-yellow`} />
                uma ideia possível para experimentar hoje
              </div>
            </div>
          </div>
        </section>
        )}

        <section id="como-ajuda" className="bg-kolo-lilas-bg-2 px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex rounded-full border border-brand-purple/10 bg-white/55 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-purple">
                Como podemos ajudar
              </p>
              <h2 className="mt-4 text-3xl leading-tight text-brand-purple-deep md:text-5xl">
                Como a Kolo Família <em className="text-brand-purple">pode te ajudar</em>
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {desafios.map(({ titulo, texto, icon: Icon, destaque }) => (
                <article
                  key={titulo}
                  className={`group rounded-3xl border p-6 transition hover:-translate-y-1 hover:shadow-xl ${destaque ? "border-brand-purple bg-[linear-gradient(145deg,#7b35df,#5420a8)] text-white shadow-xl shadow-brand-purple/12" : "border-brand-purple/8 bg-white text-brand-purple-deep hover:border-brand-purple/20 hover:shadow-brand-purple/5"}`}
                >
                  <span className={`flex size-11 items-center justify-center rounded-2xl shadow-sm ${destaque ? "bg-white/14 text-brand-yellow" : "bg-kolo-lilas-bg text-brand-purple"}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className={`mt-6 text-xl leading-snug ${destaque ? "text-white" : "text-brand-purple-deep"}`}>{titulo}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${destaque ? "text-white/76" : "text-muted-foreground"}`}>{texto}</p>
                </article>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-[28px] bg-brand-yellow p-6 text-brand-purple-deep shadow-xl shadow-brand-yellow/15 md:flex-row md:items-center md:p-8">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/28">
                <MessageCircle className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-xl">Ayla — Sua parceira no WhatsApp</h3>
                <p className="mt-1 text-sm leading-relaxed text-brand-purple-deep/72">
                  Tire dúvidas, receba orientações e registre momentos — sem precisar abrir o aplicativo.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex rounded-full border border-brand-purple/10 bg-kolo-lilas-bg px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-purple">
                Desafios reais
              </p>
              <h2 className="mt-4 text-3xl leading-tight text-brand-purple-deep md:text-5xl">
                O que está pesando <em className="text-brand-purple">hoje?</em>
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                São exemplos. A conversa combina os temas que fizerem sentido.
              </p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {temas.map(([emoji, titulo, texto]) => (
                <article key={titulo} className="rounded-3xl border border-brand-purple/10 bg-kolo-lilas-bg-2 p-6 transition hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-brand-purple/7">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,#9857f7,#6b1fa8)] text-xl shadow-lg shadow-brand-purple/15" aria-hidden>
                    {emoji}
                  </span>
                  <h3 className="mt-4 text-xl text-brand-purple-deep">{titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="ludico" className="overflow-hidden bg-kolo-lilas-bg-2 px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-6xl text-center">
            <p className="inline-flex rounded-full border border-brand-purple/10 bg-white/55 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-purple">
              A Kolo no dia a dia
            </p>
            <h2 className="mt-4 text-3xl leading-tight text-brand-purple-deep md:text-5xl">
              Momentos simples. <em className="text-brand-purple">Desenvolvimento real.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
              Pequenas ações, grandes oportunidades para aprender, crescer e se conectar.
            </p>

            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-7">
              {[
                ["object-left", "Histórias que conectam", "Momentos que viram vínculo e aprendizado."],
                ["object-center", "Criatividade com propósito", "Brincadeiras que desenvolvem habilidades."],
                ["object-right", "Rotina com previsibilidade", "Cards com o avatar da criança para o dia a dia."],
              ].map(([position, titulo, texto]) => (
                <article key={titulo} className="text-center">
                  <div className="relative mx-auto size-56 rounded-[38px] bg-brand-purple/10 after:absolute after:-bottom-3 after:-right-3 after:-z-10 after:size-20 after:rounded-[28px] after:bg-brand-purple/12 md:size-60">
                    <div className="relative size-full overflow-hidden rounded-[34px] border-4 border-brand-yellow bg-white shadow-xl shadow-brand-purple/12">
                      <Image
                        src="/nova-home/momentos-kolo-triplo.png"
                        alt=""
                        fill
                        sizes="(max-width: 767px) 672px, 720px"
                        className={`object-cover ${position}`}
                      />
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl text-brand-purple-deep">{titulo}</h3>
                  <p className="mx-auto mt-2 max-w-[250px] text-sm leading-relaxed text-muted-foreground">{texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-purple-deep px-5 py-14 text-center text-white md:px-8 md:py-20">
          <h2 className="mx-auto max-w-4xl text-2xl leading-snug text-white md:text-4xl">
            O desenvolvimento acontece <em className="text-brand-yellow">todos os dias.</em>{" "}
            Quando respeitamos quem a criança é, ampliamos seu potencial e sua autonomia.
          </h2>
        </section>

        <section id="depois" className="bg-[radial-gradient(circle_at_72%_30%,#51208b_0%,#25073f_46%,#160326_100%)] px-5 py-14 text-white md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-5xl text-center">
            <p className="inline-flex rounded-full border border-white/12 bg-white/8 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-yellow">
              Depois da demonstração
            </p>
            <h2 className="mx-auto mt-5 max-w-3xl text-3xl leading-tight text-white md:text-5xl">
              Gostou da conversa? <em className="text-brand-yellow">Continue com a Ayla.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/68">
              Apoio no WhatsApp para outros desafios do dia a dia.
            </p>

            <div className="mx-auto mt-10 grid max-w-4xl overflow-hidden rounded-[32px] border border-white/12 bg-white/8 text-left shadow-2xl shadow-black/20 backdrop-blur-sm md:grid-cols-[1.1fr_0.9fr]">
              <div className="p-7 md:p-10">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/52">Kolo Família</p>
                <ul className="mt-6 grid gap-3 text-sm text-white/82 sm:grid-cols-2 md:grid-cols-1">
                  {["Ayla no WhatsApp", "Brincadeiras e histórias", "Rotinas e materiais", "Histórico e combinados"].map((item) => (
                    <li key={item} className="flex items-center gap-3"><Check className="size-4 text-brand-yellow" /> {item}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between bg-[linear-gradient(145deg,#7d36e2,#5b1eb1)] p-7 md:p-10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-yellow">Assinatura mensal</p>
                  <p className="mt-3 font-heading text-5xl leading-tight text-white">{PRECO_MENSAL_PREVIEW}</p>
                  <p className="mt-1 text-sm text-white/66">por mês · cancele quando quiser</p>
                </div>
                <div className="mt-9">
                  <Link href="/nova-home/demonstracao" className="inline-flex w-full items-center justify-center rounded-full bg-brand-yellow px-6 py-4 font-bold text-brand-purple-deep transition hover:bg-brand-yellow-light">
                    Fazer a conversa gratuita
                  </Link>
                  <p className="mt-3 text-center text-xs text-white/55">Sem cobrança na demonstração. A assinatura só começa após sua confirmação.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="midias" className="relative overflow-hidden bg-kolo-lilas-bg-2 px-5 py-12 md:px-8 md:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-55"
            aria-hidden
            style={{
              backgroundImage: "radial-gradient(circle, rgba(126,48,225,0.16) 1.25px, transparent 1.25px)",
              backgroundSize: "18px 18px",
              maskImage: "linear-gradient(90deg, transparent, black 24%, black 76%, transparent)",
            }}
          />

          <div className="relative mx-auto w-full max-w-6xl">
            <div className="rounded-[32px] border border-dashed border-brand-purple/26 bg-white/90 p-6 shadow-[0_18px_55px_rgba(72,24,116,0.09)] backdrop-blur-sm md:p-9">
              <div className="grid gap-7 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                <div>
                  <p className="inline-flex rounded-full bg-brand-yellow/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-brand-purple">
                    Conteúdos da Kolo
                  </p>
                  <h2 className="mt-4 text-3xl leading-tight text-brand-purple-deep md:text-4xl">
                    Continue perto da Kolo.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                    Acompanhe ideias, conversas e recursos para o dia a dia.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <a href="https://instagram.com/kolo.inclusao" target="_blank" rel="noreferrer" className="flex min-h-24 flex-col justify-between rounded-2xl bg-[linear-gradient(135deg,#7b35df,#c22c86,#f3a900)] p-4 text-white shadow-lg shadow-brand-purple/10 transition hover:-translate-y-0.5">
                    <span className="text-lg font-bold" aria-hidden>@</span>
                    <span className="text-sm font-semibold">Seguir no Instagram</span>
                  </a>
                  <a href="https://www.youtube.com/@kolo.inclusao" target="_blank" rel="noreferrer" className="flex min-h-24 flex-col justify-between rounded-2xl bg-brand-purple p-4 text-white shadow-lg shadow-brand-purple/12 transition hover:-translate-y-0.5 hover:bg-brand-purple-dark">
                    <Youtube className="size-5" aria-hidden />
                    <span className="text-sm font-semibold">Assistir no YouTube</span>
                  </a>
                  <a href={AUTISMO_EM_SINTONIA_SPOTIFY_URL} target="_blank" rel="noreferrer" className="flex min-h-24 flex-col justify-between rounded-2xl bg-[#1ED760] p-4 text-[#102718] shadow-lg shadow-[#1ED760]/15 transition hover:-translate-y-0.5 hover:bg-[#22e568]">
                    <Radio className="size-5" aria-hidden />
                    <span className="text-sm font-semibold">Ouvir no Spotify</span>
                  </a>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-dashed border-brand-purple/18 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep">
                    <Radio className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-lg text-brand-purple-deep">Autismo em Sintonia</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Programa da Rádio Vibe Mundial com Karina Koloszuk.</p>
                  </div>
                </div>
                <a href="https://www.youtube.com/channel/UCwBOlAk4MNpIjCvwfbSF6qw/search?query=autismo%20em%20sintonia" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-purple/20 px-5 text-sm font-semibold text-brand-purple transition hover:bg-kolo-lilas-bg">
                  Ver episódios
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="ecossistema" className="bg-white px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex rounded-full border border-dashed border-brand-purple/28 bg-kolo-lilas-bg px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-purple">Conheça a Kolo</p>
              <h2 className="mt-4 text-3xl leading-tight text-brand-purple-deep md:text-5xl">Um ecossistema. <em className="text-brand-purple">Três formas de apoiar.</em></h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">Família, escola e profissionais conectados por uma mesma direção.</p>
            </div>

            <div className="relative mt-10 grid gap-4 md:grid-cols-3">
              <div className="pointer-events-none absolute left-[16%] right-[16%] top-10 hidden border-t-2 border-dashed border-brand-purple/18 md:block" aria-hidden />

              <article className="relative rounded-[28px] border border-brand-purple/12 bg-kolo-lilas-bg-2 p-6 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-purple text-white"><HeartHandshake className="size-5" aria-hidden /></span>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">Para responsáveis</p>
                <h3 className="mt-2 text-2xl text-brand-purple-deep">Kolo Família</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Direção prática para os desafios do dia a dia.</p>
                <span className="mt-5 inline-flex rounded-full bg-brand-purple/10 px-4 py-2 text-xs font-semibold text-brand-purple">Você está aqui</span>
              </article>

              <article className="relative rounded-[28px] border border-brand-yellow/50 bg-[linear-gradient(145deg,#fff8df,#ffffff)] p-6 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep"><BookOpen className="size-5" aria-hidden /></span>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">Para instituições</p>
                <h3 className="mt-2 text-2xl text-brand-purple-deep">Kolo Escola</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Método e continuidade para fortalecer a inclusão.</p>
                <a href="https://koloescola.com.br/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold text-brand-purple-deep">Conhecer</a>
              </article>

              <article className="relative rounded-[28px] border border-dashed border-brand-purple/24 bg-white p-6 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-purple-deep text-brand-yellow"><Sparkles className="size-5" aria-hidden /></span>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">Para profissionais</p>
                <h3 className="mt-2 text-2xl text-brand-purple-deep">Kolo Terapeuta</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Uma nova frente pensada para apoiar terapeutas.</p>
                <span aria-disabled="true" className="mt-5 inline-flex rounded-full bg-brand-purple-deep px-4 py-2 text-xs font-semibold text-white">Em breve</span>
              </article>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-4xl">
            <div className="text-center">
              <p className="inline-flex rounded-full border border-brand-purple/10 bg-kolo-lilas-bg px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-purple">Perguntas frequentes</p>
              <h2 className="mt-4 text-3xl text-brand-purple-deep md:text-5xl">Tire suas <em className="text-brand-purple">dúvidas.</em></h2>
            </div>
            <div className="mt-10 divide-y divide-kolo-linha rounded-3xl border border-kolo-linha px-6 md:px-8">
              {[
                ["A conversa é com uma pessoa?", "Não. A Ayla é a inteligência artificial da Kolo Família. A interface deixa essa informação visível durante toda a experiência."],
                ["A Kolo substitui profissionais?", "Não. A Kolo oferece apoio informativo e organizacional para o dia a dia e não substitui avaliação, diagnóstico, terapia ou acompanhamento médico."],
                ["Por que preciso confirmar o WhatsApp?", "Para provar que o número é seu, evitar enviar informações ao contato errado e entregar o resumo. Novidades e ofertas só serão enviadas se você marcar a opção separada."],
                ["O que acontece com o que eu contar?", "Nesta prévia nada é enviado. Antes da demonstração real, a política de retenção, exclusão e eventual transferência para uma conta será apresentada com clareza."],
              ].map(([pergunta, resposta]) => (
                <details key={pergunta} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center gap-4 font-semibold text-brand-purple-deep">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-yellow text-xs font-bold text-brand-purple-deep">?</span>
                    <span className="flex-1">{pergunta}</span>
                    <span className="text-brand-purple transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl pb-2 pt-3 text-sm leading-relaxed text-muted-foreground">{resposta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-purple-deep px-5 py-16 text-white md:px-8 md:py-20">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <Logo size={32} tone="dark" />
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/55">
                Apoio para transformar desafios do dia a dia em próximos passos possíveis.
                Não substitui profissionais de saúde.
              </p>
            </div>
            <div className="flex flex-wrap gap-5 text-sm text-white/60">
              <span className="inline-flex items-center gap-2"><BookOpen className="size-4" /> Termos</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4" /> Privacidade</span>
            </div>
          </div>
        </section>
      </main>

    </>
  );
}
