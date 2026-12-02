import type { Metadata } from "next";

export const dynamic = "force-dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  HeartHandshake,
  Lightbulb,
  MessageCircle,
  Radio,
  ShieldCheck,
  Shapes,
  Sparkles,
  Youtube,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import styles from "./nova-home.module.css";
import { ASSINAR_HREF, AUTISMO_EM_SINTONIA_SPOTIFY_URL, PRECO_MENSAL_PREVIEW, TESTE_GRATIS_HREF } from "./constants";

export const metadata: Metadata = {
  title: "Kolo Família",
  description: "Orientações personalizadas para o dia a dia de famílias atípicas, com a Ayla no WhatsApp.",
  // Endereço oficial: a raiz do domínio principal (ver rewrites no next.config).
  alternates: { canonical: "https://www.kolofamilia.com.br/" },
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
              href={TESTE_GRATIS_HREF}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand-yellow px-8 text-base font-bold text-brand-purple-deep shadow-xl shadow-black/15 transition hover:-translate-y-0.5 hover:bg-brand-yellow-light"
            >
              Teste grátis · 20 min <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={ASSINAR_HREF}
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/35 bg-white/8 px-7 font-semibold text-white backdrop-blur-sm transition hover:bg-white/14"
            >
              Assinar por {PRECO_MENSAL_PREVIEW}/mês
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Teste grátis uma vez, sem cartão</span>
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Ayla no WhatsApp e no app</span>
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-brand-yellow" /> Cancele quando quiser</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-28 left-[-5%] h-32 w-[110%] rounded-[50%_50%_0_0] bg-kolo-lilas-bg-2" />
    </section>
  );
}

export default function NovaHomePage() {

  return (
    <>
      <header className={`relative z-30 border-b backdrop-blur-xl border-white/10 bg-brand-purple-deep text-white`}>
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/nova-home" aria-label="Início Kolo Família">
            <Logo size={29} tone="dark" />
          </Link>
          <nav className={`hidden items-center gap-7 text-sm md:flex text-white/82`}>
            <a href="#como-ajuda" className={`transition-colors hover:text-brand-yellow`}>
              Como a Kolo ajuda
            </a>
            <a href="#ludico" className={`transition-colors hover:text-brand-yellow`}>
              Lúdico
            </a>
            <a href="#depois" className={`transition-colors hover:text-brand-yellow`}>
              Assinatura
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href={TESTE_GRATIS_HREF}
              className="rounded-full border border-white/35 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Teste grátis
            </Link>
            <Link
              href={ASSINAR_HREF}
              className={`rounded-full px-4 py-2.5 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 bg-brand-yellow text-brand-purple-deep shadow-black/10 hover:bg-brand-yellow-light`}
            >
              Assinar
            </Link>
          </div>
        </div>
      </header>

      <main>
        <HeroOriginalEvoluida />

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
              Assinatura
            </p>
            <h2 className="mx-auto mt-5 max-w-3xl text-3xl leading-tight text-white md:text-5xl">
              Comece hoje. <em className="text-brand-yellow">Conte com a Ayla.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/68">
              Apoio no WhatsApp e no app para os desafios do dia a dia.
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
                  <Link href={ASSINAR_HREF} className="inline-flex w-full items-center justify-center rounded-full bg-brand-yellow px-6 py-4 font-bold text-brand-purple-deep transition hover:bg-brand-yellow-light">
                    Assinar agora
                  </Link>
                  <p className="mt-3 text-center text-xs text-white/55">Acesso liberado assim que o pagamento é confirmado.</p>
                  <Link href={TESTE_GRATIS_HREF} className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                    Antes, fazer o teste grátis de 20 min
                  </Link>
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
                ["Como funciona o teste grátis?", "Você conversa com a Ayla por até 20 minutos sobre um desafio real da sua rotina. É gratuito, sem cartão, e vale uma vez por número de celular. Confirmamos o seu WhatsApp com um código e, no fim, enviamos o resumo da conversa para ele."],
                ["Como funciona a assinatura?", `Você cria sua conta e assina por ${PRECO_MENSAL_PREVIEW} por mês, com acesso imediato à Ayla no app e no WhatsApp. Pode cancelar quando quiser.`],
                ["O que acontece com o que eu contar?", "O que você conta fica na sua conta e é usado para personalizar as orientações. Os detalhes estão na nossa Política de Privacidade."],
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
              <Link href="/termos" className="inline-flex items-center gap-2 hover:text-white"><BookOpen className="size-4" /> Termos</Link>
              <Link href="/privacidade" className="inline-flex items-center gap-2 hover:text-white"><ShieldCheck className="size-4" /> Privacidade</Link>
            </div>
          </div>
        </section>
      </main>

    </>
  );
}
