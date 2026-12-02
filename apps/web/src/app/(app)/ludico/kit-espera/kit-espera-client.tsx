"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/track-client";

const CONTEXTOS = ["Consultório", "Restaurante", "Fila", "Viagem de carro"] as const;
const CORES = [
  ["amarelo", "#F5B50E"],
  ["roxo", "#6A1FB0"],
  ["azul", "#6AC6E0"],
  ["verde", "#7BD389"],
  ["rosa", "#E85D75"],
] as const;
const CARTOES = [
  { emoji: "✋", titulo: "Quero uma pausa", curto: "Pausa" },
  { emoji: "💧", titulo: "Quero água", curto: "Água" },
  { emoji: "🚽", titulo: "Preciso ir ao banheiro", curto: "Banheiro" },
  { emoji: "🔇", titulo: "O barulho está demais", curto: "Barulho demais" },
] as const;

type Vista = "kit" | "olhinhos" | "cartoes" | "historia";

export function KitEsperaClient({ nomeCrianca }: { nomeCrianca: string }) {
  const [contexto, setContexto] = useState<(typeof CONTEXTOS)[number]>("Consultório");
  const [vista, setVista] = useState<Vista>("kit");
  const [cor, setCor] = useState(0);
  const [cartao, setCartao] = useState<number | null>(null);
  const [pagina, setPagina] = useState(0);

  useEffect(() => {
    track("kit_espera_aberto", { tela: "kit-espera" });
  }, []);

  function abrir(proxima: Vista) {
    setVista(proxima);
    setCartao(null);
    setPagina(0);
    track("kit_espera_atalho_aberto", { atalho: proxima, contexto });
  }

  if (vista === "olhinhos") {
    return (
      <Ferramenta titulo="Eu vejo com meus olhinhos" subtitulo="Brincadeira sem material" onVoltar={() => setVista("kit")}>
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <span className="text-7xl" aria-hidden>👀</span>
          <div aria-live="polite" className="w-full rounded-3xl bg-[#F7F0E4] px-5 py-8 text-[#1E1433]">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#6A1FB0]">Diga só a cor</p>
            <p className="mt-3 font-heading text-3xl font-semibold">
              “Eu vejo algo <span style={{ color: CORES[cor][1] }}>{CORES[cor][0]}</span>!”
            </p>
          </div>
          <ol className="grid w-full gap-3 text-left sm:grid-cols-3">
            <Passo numero="1">Escolha algo à vista e diga apenas a cor.</Passo>
            <Passo numero="2">A criança pode apontar ou falar. Apontar já vale.</Passo>
            <Passo numero="3">Depois, troquem de papel: a criança escolhe e você adivinha.</Passo>
          </ol>
          <button
            type="button"
            onClick={() => {
              setCor((atual) => (atual + 1) % CORES.length);
              track("kit_espera_brincadeira_rodada", { contexto });
            }}
            className="inline-flex min-h-12 items-center rounded-full bg-[#F5B50E] px-6 font-extrabold text-[#1E1433]"
          >
            Outra cor
          </button>
        </div>
      </Ferramenta>
    );
  }

  if (vista === "cartoes") {
    return (
      <Ferramenta titulo="Cartões para pedir" subtitulo="Tocar ou apontar já é comunicar" onVoltar={() => setVista("kit")}>
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          {cartao === null ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CARTOES.map((item, indice) => (
                <button
                  key={item.titulo}
                  type="button"
                  onClick={() => {
                    setCartao(indice);
                    track("kit_espera_cartao_mostrado", { cartao: item.curto, contexto });
                  }}
                  className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl border border-[#E7D9C6] bg-[#F7F0E4] px-3 py-5 text-center font-bold text-[#1E1433] transition-transform hover:-translate-y-0.5"
                >
                  <span className="text-5xl" aria-hidden>{item.emoji}</span>
                  <span>{item.curto}</span>
                </button>
              ))}
            </div>
          ) : (
            <div aria-live="polite" className="flex min-h-[320px] flex-col items-center justify-center rounded-[36px] border-4 border-[#F5B50E] bg-[#6A1FB0] px-6 py-10 text-center text-white">
              <span className="text-8xl" aria-hidden>{CARTOES[cartao].emoji}</span>
              <p className="mt-5 font-heading text-4xl font-semibold">{CARTOES[cartao].titulo}</p>
              <button type="button" onClick={() => setCartao(null)} className="mt-7 min-h-11 rounded-full bg-white px-5 font-bold text-[#6A1FB0]">
                Ver os cartões
              </button>
            </div>
          )}
          <p className="rounded-2xl border border-[#E7D9C6] bg-[#FFF9EF] px-4 py-3 text-sm leading-relaxed text-[#62586F]">
            Estes cartões são um apoio para casa. Eles não substituem a comunicação alternativa ou a CAA indicada pela fonoaudióloga ou por outros profissionais.
          </p>
        </div>
      </Ferramenta>
    );
  }

  if (vista === "historia") {
    const historia = historiaDoZoologico(nomeCrianca);
    const atual = historia[pagina];
    return (
      <Ferramenta titulo="A espera no zoológico" subtitulo={`Uma mini-história para ${nomeCrianca || "a criança"}`} onVoltar={() => setVista("kit")}>
        <div className="mx-auto max-w-4xl">
          <article className="grid overflow-hidden rounded-[30px] border border-[#E7D9C6] bg-[#FFF9EF] md:grid-cols-[1.2fr_1fr]">
            <div className="relative min-h-[260px] md:min-h-[420px]">
              <Image src={atual.imagem} alt="Ilustração da história no zoológico" fill sizes="(max-width: 768px) 100vw, 55vw" className="object-cover" priority />
            </div>
            <div className="flex flex-col justify-center p-6 text-[#1E1433] md:p-9">
              <small className="font-bold uppercase tracking-[0.14em] text-[#6A1FB0]">Página {pagina + 1} de {historia.length}</small>
              <p className="mt-4 font-heading text-2xl leading-relaxed md:text-3xl">{atual.texto}</p>
            </div>
          </article>
          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} className="min-h-11 rounded-full border border-[#6A1FB0] px-5 font-bold text-[#6A1FB0] disabled:opacity-35">← Anterior</button>
            <div className="flex gap-2" aria-label={`Página ${pagina + 1} de ${historia.length}`}>
              {historia.map((_, indice) => <span key={indice} className={`size-2.5 rounded-full ${indice === pagina ? "bg-[#6A1FB0]" : "bg-[#D9CDE4]"}`} />)}
            </div>
            <button
              type="button"
              disabled={pagina === historia.length - 1}
              onClick={() => {
                setPagina((p) => p + 1);
                if (pagina === historia.length - 2) track("kit_espera_historia_concluida", { contexto });
              }}
              className="min-h-11 rounded-full border border-[#6A1FB0] px-5 font-bold text-[#6A1FB0] disabled:opacity-35"
            >
              Próxima →
            </button>
          </div>
          <p className="mt-4 text-center text-xs text-[#62586F]">História fictícia e ilustrações do protótipo aprovado da Kolo.</p>
        </div>
      </Ferramenta>
    );
  }

  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-[1160px] flex-col px-4 py-3 sm:px-6 md:py-5">
      <header className="flex items-center gap-3">
        <Link href="/ludico" aria-label="Voltar ao Lúdico" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl transition-colors hover:bg-white/25">←</Link>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-semibold leading-tight">Kit de espera</h1>
          <p className="text-[13px] text-white/80">Tudo junto para consultório, fila ou restaurante. Abra no celular na hora.</p>
        </div>
      </header>

      <section className="my-auto rounded-[30px] bg-white p-4 text-[#1E1433] shadow-2xl sm:p-5">
        <div className="flex flex-wrap gap-2" aria-label="Onde será a espera">
          {CONTEXTOS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={contexto === item}
              onClick={() => {
                setContexto(item);
                track("kit_espera_contexto_escolhido", { contexto: item });
              }}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${contexto === item ? "border-[#6A1FB0] text-[#6A1FB0]" : "border-[#E7D9C6] text-[#332A3B]"}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/ludico/timer?tema=lagarta&duracao=5&origem=kit-espera"
            onClick={() => track("kit_espera_atalho_aberto", { atalho: "cronometro", contexto })}
            className="group flex min-h-[238px] flex-col rounded-3xl border border-[#E7D9C6] p-4 transition-transform hover:-translate-y-0.5"
          >
            <TimerPreview />
            <b className="mt-3 text-lg leading-tight">Cronômetro de espera</b>
            <small className="mt-1 text-sm text-[#7A7081]">Lagarta, 5 minutos</small>
          </Link>
          <Atalho emoji="👀" titulo="Eu vejo com meus olhinhos" descricao="Brincadeira sem material" onClick={() => abrir("olhinhos")} />
          <Atalho emoji="✋ 💧 🚽 🔇" titulo="Cartões para pedir" descricao="Pausa, água, banheiro, barulho demais" onClick={() => abrir("cartoes")} compact />
          <button type="button" onClick={() => abrir("historia")} className="group flex min-h-[238px] flex-col rounded-3xl border border-[#E7D9C6] p-4 text-left transition-transform hover:-translate-y-0.5">
            <span className="relative block min-h-[120px] overflow-hidden rounded-2xl bg-[#F7F0E4]">
              <Image src="/ludico/kit-espera/zoologico-3.jpg" alt="Ilustração da história no zoológico" fill sizes="260px" className="object-cover" />
            </span>
            <b className="mt-3 text-lg leading-tight">Mini-história</b>
            <small className="mt-1 text-sm text-[#7A7081]">“A espera no zoológico”</small>
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#7A7081]">A escolha do lugar e o ponto da atividade ficam somente nesta tela e não são guardados ao sair.</p>
      </section>
    </main>
  );
}

function Ferramenta({ titulo, subtitulo, onVoltar, children }: { titulo: string; subtitulo: string; onVoltar: () => void; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-[1100px] flex-col px-4 py-3 sm:px-6 md:py-5">
      <header className="flex items-center gap-3">
        <button type="button" onClick={onVoltar} aria-label="Voltar ao Kit de espera" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl transition-colors hover:bg-white/25">←</button>
        <div><h1 className="font-heading text-2xl font-semibold leading-tight">{titulo}</h1><p className="text-[13px] text-white/80">{subtitulo}</p></div>
      </header>
      <section className="my-auto rounded-[30px] bg-white p-5 text-[#1E1433] shadow-2xl sm:p-7">{children}</section>
    </main>
  );
}

function Atalho({ emoji, titulo, descricao, onClick, compact = false }: { emoji: string; titulo: string; descricao: string; onClick: () => void; compact?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="group flex min-h-[238px] flex-col rounded-3xl border border-[#E7D9C6] p-4 text-left transition-transform hover:-translate-y-0.5">
      <span className={`grid min-h-[120px] place-items-center rounded-2xl bg-[#F7F0E4] ${compact ? "px-2 text-3xl" : "text-6xl"}`} aria-hidden>{emoji}</span>
      <b className="mt-3 text-lg leading-tight">{titulo}</b>
      <small className="mt-1 text-sm leading-relaxed text-[#7A7081]">{descricao}</small>
    </button>
  );
}

function TimerPreview() {
  return (
    <span className="flex min-h-[120px] flex-col items-center justify-center rounded-2xl bg-[#F7F0E4]" aria-hidden>
      <small className="text-[10px] text-[#7A7081]">6 folhas</small>
      <span className="mt-5 flex items-center gap-1 text-lg"><i className="not-italic">🟣</i>{Array.from({ length: 6 }, (_, i) => <i key={i} className="size-3 rounded-full bg-[#78B95B]" />)}</span>
    </span>
  );
}

function Passo({ numero, children }: { numero: string; children: React.ReactNode }) {
  return <li className="flex min-h-28 gap-3 rounded-2xl border border-[#E7D9C6] p-4 text-sm leading-relaxed text-[#332A3B]"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#6A1FB0] font-bold text-white">{numero}</span><span>{children}</span></li>;
}

function historiaDoZoologico(nome: string) {
  const crianca = nome || "a criança";
  return [
    { imagem: "/ludico/kit-espera/zoologico-1.jpg", texto: `Era uma vez uma criança chamada ${crianca}, que gostava de passeios e de bichos de todos os tamanhos.` },
    { imagem: "/ludico/kit-espera/zoologico-2.jpg", texto: `Num sábado de sol, ${crianca} e sua família foram ao zoológico. Havia uma fila na entrada, e dava para observar tudo ao redor enquanto esperavam.` },
    { imagem: "/ludico/kit-espera/zoologico-3.jpg", texto: `${crianca} queria ver a cobra. O vidro era grande, e a cobra estava quietinha, enrolada como um caracol.` },
    { imagem: "/ludico/kit-espera/zoologico-4.jpg", texto: `Quando o barulho ficou alto, ${crianca} ficou perto de quem estava junto e respirou devagar, como um balão.` },
    { imagem: "/ludico/kit-espera/zoologico-5.jpg", texto: `No caminho de casa, ${crianca} contou: “Eu vi a cobra!” E a família relembrou o passeio.` },
  ];
}
