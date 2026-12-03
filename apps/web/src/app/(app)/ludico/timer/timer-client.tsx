"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Expand, Minimize, Pause, Play, RotateCcw, Settings2, X } from "lucide-react";
import { track } from "@/lib/analytics/track-client";
import { cn } from "@/lib/utils";
import {
  TIMER_THEME_BY_KEY,
  TIMER_THEMES,
  TimerScene,
  type TimerThemeKey,
} from "./timer-scenes";
import motion from "./timer-animations.module.css";

const DURACOES = [3, 5, 10, 15] as const;
const DEPOIS_SUGESTOES = ["ir para a mesa", "tomar banho", "sair de casa", "dormir", "brincar"];
const ROTULOS_DURACAO: Record<number, string> = {
  3: "Comece aqui",
  5: "Comece aqui",
  10: "Quando já espera bem",
  15: "Depois do 10",
};

type Fase = "pronto" | "rodando" | "pausado" | "fim";
type HistoricoLocal = {
  sucessos: Partial<Record<string, number>>;
  avaliacoes: Partial<Record<string, number[]>>;
};

function lerHistorico(chave: string): HistoricoLocal {
  if (typeof window === "undefined" || !chave) return { sucessos: {}, avaliacoes: {} };
  try {
    const salvo = window.localStorage.getItem(chave);
    if (!salvo) return { sucessos: {}, avaliacoes: {} };
    const lido = JSON.parse(salvo) as HistoricoLocal;
    return lido && typeof lido === "object" && lido.sucessos
      ? { sucessos: lido.sucessos, avaliacoes: lido.avaliacoes ?? {} }
      : { sucessos: {}, avaliacoes: {} };
  } catch {
    return { sucessos: {}, avaliacoes: {} };
  }
}

function proximaDuracao(atual: number) {
  const indice = DURACOES.indexOf(atual as (typeof DURACOES)[number]);
  return indice >= 0 ? DURACOES[indice + 1] : undefined;
}

export function TimerClient({
  depoisInicial = "ir para a mesa",
  temaInicial = "sapinho",
  duracaoInicial = 5,
  retornoHref = "/ludico",
  retornoLabel = "Lúdico",
  nomeCrianca = "",
  avatarUrl = null,
  avatarHref = null,
  storageScope = "",
}: {
  depoisInicial?: string;
  temaInicial?: TimerThemeKey;
  duracaoInicial?: number;
  retornoHref?: string;
  retornoLabel?: string;
  nomeCrianca?: string;
  avatarUrl?: string | null;
  avatarHref?: string | null;
  storageScope?: string;
}) {
  const [fase, setFase] = useState<Fase>("pronto");
  const [duracaoMin, setDuracaoMin] = useState(duracaoInicial);
  const [depois, setDepois] = useState(depoisInicial);
  const [tema, setTema] = useState<TimerThemeKey>(temaInicial);
  const [elapsed, setElapsed] = useState(0);
  const [ajustando, setAjustando] = useState(false);
  const [telaCheia, setTelaCheia] = useState(false);
  const [sugestao, setSugestao] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const chaveHistorico = storageScope ? `kolo:timer:${storageScope}:v1` : "";
  const historicoRef = useRef<HistoricoLocal>(lerHistorico(chaveHistorico));
  const inicioRef = useRef<number | null>(null);
  const baseRef = useRef(0);
  const totalMs = duracaoMin * 60 * 1000;

  useEffect(() => {
    if (fase !== "rodando") return;
    const atualizar = () => {
      const agora = Date.now();
      const inicio = inicioRef.current ?? agora;
      const novoElapsed = baseRef.current + (agora - inicio);
      if (novoElapsed >= totalMs) {
        setElapsed(totalMs);
        baseRef.current = totalMs;
        inicioRef.current = null;
        setFase("fim");
      } else {
        setElapsed(novoElapsed);
      }
    };
    atualizar();
    const id = window.setInterval(atualizar, 200);
    return () => window.clearInterval(id);
  }, [fase, totalMs]);

  const metadata = TIMER_THEME_BY_KEY[tema];
  const progresso = Math.min(elapsed / totalMs, 1);
  const restanteMs = Math.max(totalMs - elapsed, 0);
  const depoisTxt = depois.trim() || "o próximo passo";
  const partes = duracaoMin >= 15 ? 3 : duracaoMin >= 10 ? 2 : 1;
  const itensPorParte = duracaoMin === 3 ? 6 : 5;
  const itensTotais = partes * itensPorParte;
  const itensConcluidos = Math.min(itensTotais, Math.floor(progresso * itensTotais + .0001));
  const parteAtual = Math.min(partes - 1, Math.floor(itensConcluidos / itensPorParte));
  const concluidosNaParte = fase === "fim" ? itensPorParte : itensConcluidos % itensPorParte;
  const faltam = fase === "fim" ? 0 : Math.max(1, itensPorParte - concluidosNaParte);
  const unidade = faltam === 1 ? metadata.unidade[0] : metadata.unidade[1];
  const faltaPouco = restanteMs > 0 && restanteMs <= Math.min(60_000, totalMs * .2);
  const contagemNaCena = tema === "bananas" || tema === "caleidoscopio";

  const fundo = {
    background: `radial-gradient(110% 75% at 50% 0%, ${metadata.fundo}CC, ${metadata.fundo})`,
  };

  function iniciarOuContinuar() {
    if (fase === "pronto") {
      track("timer_iniciado", { tela: "timer", tema, duracao_min: duracaoMin });
      setElapsed(0);
      baseRef.current = 0;
    }
    inicioRef.current = Date.now();
    setFase("rodando");
  }

  function pausar() {
    const agora = Date.now();
    baseRef.current += agora - (inicioRef.current ?? agora);
    inicioRef.current = null;
    setElapsed(Math.min(baseRef.current, totalMs));
    setFase("pausado");
  }

  function recomecar() {
    setElapsed(0);
    baseRef.current = 0;
    inicioRef.current = null;
    setFase("pronto");
    setSugestao(null);
    setAviso("");
  }

  function abrirAjustes() {
    if (fase === "rodando") pausar();
    setAjustando(true);
  }

  function alterarDuracao(nova: number) {
    setDuracaoMin(nova);
    setElapsed(0);
    baseRef.current = 0;
    inicioRef.current = null;
    setFase("pronto");
  }

  function alterarTema(novo: TimerThemeKey) {
    setTema(novo);
    setElapsed(0);
    baseRef.current = 0;
    inicioRef.current = null;
    setFase("pronto");
  }

  function avaliar(indice: number) {
    setFase("pronto");
    setElapsed(0);
    baseRef.current = 0;
    const chave = String(duracaoMin);
    const avaliacoes = [...(historicoRef.current.avaliacoes[chave] ?? []), indice].slice(-20);
    historicoRef.current = {
      ...historicoRef.current,
      avaliacoes: { ...historicoRef.current.avaliacoes, [chave]: avaliacoes },
    };
    if (indice === 0) {
      const sucessos = (historicoRef.current.sucessos[chave] ?? 0) + 1;
      historicoRef.current = {
        ...historicoRef.current,
        sucessos: { ...historicoRef.current.sucessos, [chave]: sucessos },
      };
      const proxima = proximaDuracao(duracaoMin);
      if (proxima && sucessos >= 3) setSugestao(proxima);
      else setAviso("Anotado! Isso ajuda a escolher um tempo confortável neste aparelho.");
    } else if (indice === 1) {
      setAviso("Anotado. Esperar com ajuda também é uma conquista.");
    } else {
      setAviso("Anotado. Dias difíceis acontecem. Tentem novamente com calma e, se ajudar, com menos tempo.");
    }
    if (chaveHistorico) {
      try { window.localStorage.setItem(chaveHistorico, JSON.stringify(historicoRef.current)); } catch {}
    }
  }

  async function alternarTelaCheia() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setTelaCheia(true);
      } else {
        await document.exitFullscreen();
        setTelaCheia(false);
      }
    } catch {
      setAviso("A tela cheia não está disponível neste aparelho.");
    }
  }

  return (
    <div className="relative min-h-[100svh] overflow-x-hidden text-white" style={fundo}>
      <div className="mx-auto flex min-h-[100svh] w-full max-w-[1180px] flex-col px-4 pb-5 pt-4 sm:px-6 lg:px-8">
        <header className="flex min-h-12 items-center gap-3">
          <Link
            href={retornoHref}
            aria-label={`Voltar para ${retornoLabel}`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B50E]"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-heading text-xl font-semibold sm:text-2xl">{metadata.label}</h1>
            <p className="text-sm text-white/75">{duracaoMin} minutos{partes > 1 ? ` · ${partes} partes` : ""}</p>
          </div>
          <button
            type="button"
            data-action="timer-ajustar"
            onClick={abrirAjustes}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 px-4 text-sm font-bold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B50E]"
          >
            <Settings2 className="size-4" aria-hidden /> <span className="hidden sm:inline">Ajustar</span>
          </button>
        </header>

        {!avatarUrl && avatarHref ? (
          <aside className="mt-3 flex flex-wrap items-center gap-3 rounded-[22px] border border-white/25 bg-white/12 px-4 py-3 shadow-lg backdrop-blur-sm">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-2xl" aria-hidden>✦</span>
            <p className="min-w-48 flex-1 text-sm leading-snug text-white/90">
              <strong className="block text-white">Quer {nomeCrianca || "a criança"} esperando junto?</strong>
              Crie o personagem uma vez; ele aparece aqui, nas Rotinas e nas Histórias.
            </p>
            <Link href={avatarHref} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#F5B50E] px-4 text-sm font-extrabold text-[#1E1433] shadow-md transition hover:-translate-y-0.5">
              Criar avatar{nomeCrianca ? ` de ${nomeCrianca}` : ""}
            </Link>
          </aside>
        ) : null}

        {contagemNaCena ? (
          <div className="mt-3 flex justify-end" data-visual-countdown={tema}>
            <span className="rounded-full bg-black/20 px-3 py-2 text-xs font-bold tabular-nums text-white/90" aria-label={`Tempo restante: ${formatar(restanteMs)}`}>
              {formatar(restanteMs)}
            </span>
            <span className="sr-only" aria-live="polite">{formatar(restanteMs)} restantes</span>
          </div>
        ) : (
          <>
            <section className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-4 rounded-[26px] bg-white px-5 py-3 text-[#1E1433] shadow-[0_18px_40px_rgba(15,10,35,.2)] sm:px-7 sm:py-4">
              <strong className="row-span-2 font-heading text-5xl font-medium tabular-nums sm:text-6xl">{faltam}</strong>
              <span className="self-end text-lg font-extrabold leading-none">{faltam === 1 ? "falta" : "faltam"}</span>
              <div className="flex flex-wrap items-center gap-x-3 self-start">
                <span className="text-sm text-[#62586F] sm:text-base">{unidade}</span>
                {faltaPouco ? <span className="rounded-full bg-[#FFF0BC] px-2.5 py-1 text-xs font-extrabold text-[#6B4C00]">Falta pouquinho</span> : null}
                {partes > 1 ? <span className="text-xs font-bold text-[#6A1FB0]">Parte {parteAtual + 1} de {partes}</span> : null}
              </div>
            </section>

            <div className="mt-3 flex h-11 items-center gap-2 rounded-full bg-black/20 px-3" aria-label={`${Math.round(progresso * 100)}% do tempo concluído`}>
              {Array.from({ length: itensPorParte }).map((_, indice) => (
                <span key={indice} className="h-3 flex-1 overflow-hidden rounded-full bg-white/25">
                  <span className={cn("block h-full rounded-full bg-white transition-all duration-500", indice < concluidosNaParte ? "w-full" : indice === concluidosNaParte && fase !== "fim" ? "w-1/3" : "w-0")} />
                </span>
              ))}
              <span className="ml-1 min-w-12 text-right text-xs font-bold tabular-nums text-white/90">{formatar(restanteMs)}</span>
            </div>
          </>
        )}

        <div className="mt-3 overflow-hidden rounded-[28px] bg-white/10 shadow-[0_24px_70px_rgba(8,5,24,.28)] ring-1 ring-white/15">
          <div className="relative aspect-[800/460] w-full">
            <TimerScene tema={tema} progresso={progresso} duracaoSegundos={duracaoMin * 60} avatarUrl={avatarUrl} />
            {tema !== "caleidoscopio" ? <div className={cn("absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/90 p-1.5 pr-3 text-[#1E1433] shadow-lg ring-2 ring-white/70 sm:left-5 sm:top-5", motion.avatarBob)}>
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EEE5F5] sm:size-16">
                {avatarUrl ? (
                  // URL assinada do bucket privado, já autorizada para esta família.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt={`Avatar de ${nomeCrianca || "esta criança"}`} className="h-full w-full object-cover" />
                ) : (
                  <RobotAvatar />
                )}
              </span>
              <span className="hidden max-w-32 sm:block">
                <small className="block text-[10px] font-black uppercase tracking-wide text-[#6A1FB0]">Esperando junto</small>
                <strong className="block truncate text-sm">{nomeCrianca || "Personagem Kolo"}</strong>
              </span>
            </div> : null}
          </div>
        </div>

        <footer className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-h-16 flex-1 rounded-2xl bg-white/15 px-5 py-3 ring-1 ring-white/10">
            <span className="block text-xs font-bold uppercase tracking-wide text-white/65">Depois</span>
            <strong className="font-heading text-xl sm:text-2xl">{depoisTxt}</strong>
          </div>
          <div className="flex items-center justify-center gap-2 sm:justify-end">
            {fase === "rodando" ? (
              <button type="button" onClick={pausar} className="inline-flex min-h-14 min-w-36 items-center justify-center gap-2 rounded-full bg-[#F5B50E] px-6 text-lg font-extrabold text-[#1E1433] shadow-lg transition hover:bg-[#FFD052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <Pause className="size-5" aria-hidden /> Pausar
              </button>
            ) : (
              <button type="button" onClick={iniciarOuContinuar} className="inline-flex min-h-14 min-w-36 items-center justify-center gap-2 rounded-full bg-[#F5B50E] px-6 text-lg font-extrabold text-[#1E1433] shadow-lg transition hover:bg-[#FFD052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <Play className="size-5 fill-current" aria-hidden /> {fase === "pausado" ? "Continuar" : "Começar"}
              </button>
            )}
            <button type="button" onClick={recomecar} aria-label="Recomeçar" className="inline-flex size-12 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B50E]"><RotateCcw className="size-5" aria-hidden /></button>
            <button type="button" onClick={alternarTelaCheia} aria-label={telaCheia ? "Sair da tela cheia" : "Usar tela cheia"} className="inline-flex size-12 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B50E]">{telaCheia ? <Minimize className="size-5" aria-hidden /> : <Expand className="size-5" aria-hidden />}</button>
          </div>
        </footer>
        {aviso ? <button type="button" onClick={() => setAviso("")} className="mx-auto mt-3 min-h-11 rounded-full bg-white/15 px-5 text-sm font-semibold text-white/90">{aviso}</button> : null}
      </div>

      {ajustando ? (
        <div className="fixed inset-0 z-[130] flex items-end justify-center bg-[#130B28]/75 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="ajustar-timer">
          <div className="max-h-[94svh] w-full max-w-4xl overflow-y-auto rounded-t-[30px] bg-[#FFF9F0] px-5 pb-8 pt-5 text-[#1E1433] shadow-2xl sm:rounded-[30px] sm:px-7">
            <div className="flex items-center justify-between gap-4">
              <h2 id="ajustar-timer" className="font-heading text-3xl font-semibold">Ajustar o cronômetro</h2>
              <button type="button" onClick={() => setAjustando(false)} aria-label="Fechar ajustes" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#EEE5F3] text-[#4A2A78]"><X className="size-5" aria-hidden /></button>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-3 flex items-center gap-2 text-sm font-extrabold"><span className="h-1 w-6 rounded-full bg-[#F5B50E]" /> Bichinho ou cena</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {TIMER_THEMES.map((opcao) => (
                  <button key={opcao.key} type="button" onClick={() => alterarTema(opcao.key)} className={cn("overflow-hidden rounded-2xl border-2 bg-white text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A1FB0]", tema === opcao.key ? "border-[#6A1FB0] shadow-[0_0_0_3px_rgba(106,31,176,.12)]" : "border-[#E4D8C8] hover:border-[#B99BD2]")}>
                    <span className="relative block aspect-[800/300] overflow-hidden bg-[#EEE6F2]"><TimerScene tema={opcao.key} progresso={.36} duracaoSegundos={180} avatarUrl={opcao.key === "caleidoscopio" ? avatarUrl : null} />{nomeCrianca ? <span className="absolute left-2 top-2 rounded-full bg-[#F5B50E] px-2 py-1 text-[11px] font-black text-[#1E1433]">♥ {nomeCrianca}</span> : null}</span>
                    <span className="flex items-start justify-between gap-2 px-3 py-2.5"><span><strong className="block text-sm leading-tight">{opcao.label}</strong><small className="mt-1 block text-xs text-[#716879]">{opcao.descricao}</small></span>{tema === opcao.key ? <Check className="mt-1 size-5 shrink-0 text-[#6A1FB0]" aria-label="Selecionado" /> : null}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="mb-3 flex items-center gap-2 text-sm font-extrabold"><span className="h-1 w-6 rounded-full bg-[#F5B50E]" /> Quanto tempo</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DURACOES.map((duracao) => <button key={duracao} type="button" onClick={() => alterarDuracao(duracao)} className={cn("min-h-16 rounded-2xl border-2 px-3 py-2 text-left", duracaoMin === duracao ? "border-[#6A1FB0] bg-[#F1E7F8] text-[#4A1577]" : "border-[#E4D8C8] bg-white")}><strong className="block text-lg">{duracao} min</strong><small className="text-xs text-[#716879]">{ROTULOS_DURACAO[duracao]}</small></button>)}
              </div>
              <p className="mt-3 rounded-2xl bg-[#F3EEE6] px-4 py-3 text-sm leading-relaxed text-[#62586F]">Comece com até 5 minutos, brincando, numa hora tranquila. Quando a criança já esperar a cena terminar, passe para 10 e depois 15. Ir direto para um tempo longo pode frustrar vocês duas.</p>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="mb-3 flex items-center gap-2 text-sm font-extrabold"><span className="h-1 w-6 rounded-full bg-[#F5B50E]" /> O que vem depois</legend>
              <div className="flex flex-wrap gap-2">{DEPOIS_SUGESTOES.map((opcao) => <button key={opcao} type="button" onClick={() => setDepois(opcao)} className={cn("min-h-11 rounded-full border px-4 text-sm font-semibold", depois === opcao ? "border-[#6A1FB0] bg-[#F1E7F8] text-[#4A1577]" : "border-[#D8CCBE] bg-white")}>{opcao}</button>)}</div>
              <label className="mt-3 block"><span className="sr-only">Outro combinado</span><input value={depois} onChange={(event) => setDepois(event.target.value.slice(0, 80))} placeholder="Ou escreva outro combinado" className="min-h-12 w-full rounded-xl border border-[#D8CCBE] bg-white px-4 text-base outline-none focus:border-[#6A1FB0] focus:ring-2 focus:ring-[#6A1FB0]/15" /></label>
            </fieldset>
            <button type="button" onClick={() => setAjustando(false)} className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#6A1FB0] px-6 font-extrabold text-white transition hover:bg-[#4A1577]">Pronto</button>
          </div>
        </div>
      ) : null}

      {fase === "fim" ? (
        <div className="fixed inset-0 z-[140] flex items-center justify-center bg-[#130B28]/80 p-5 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="timer-acabou">
          <div className="w-full max-w-lg rounded-[30px] bg-[#FFF9F0] p-6 text-center text-[#1E1433] shadow-2xl sm:p-8">
            <span className="mx-auto inline-flex size-20 items-center justify-center rounded-full bg-[#F5B50E] text-4xl font-black text-[#4A1577]">✓</span>
            <h2 id="timer-acabou" className="mt-4 font-heading text-4xl font-semibold">Acabou!</h2>
            <p className="mt-2 text-xl">Agora: <strong>{depoisTxt}</strong></p>
            <p className="mt-6 text-sm font-extrabold uppercase tracking-wide text-[#62586F]">Como foi a espera?</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">{["Esperou bem", "Esperou com ajuda", "Foi difícil hoje"].map((rotulo, indice) => <button key={rotulo} type="button" onClick={() => avaliar(indice)} className="min-h-14 rounded-2xl border-2 border-[#DED2C3] bg-white px-3 text-sm font-bold transition hover:border-[#6A1FB0] hover:bg-[#F4EBFA]">{rotulo}</button>)}</div>
            <button type="button" onClick={recomecar} className="mt-4 min-h-11 px-5 text-sm font-semibold text-[#6A1FB0] underline-offset-4 hover:underline">Pular</button>
            <p className="mt-2 text-xs text-[#716879]">A resposta fica somente neste aparelho, separada para esta criança, e ajuda a sugerir o próximo tempo.</p>
          </div>
        </div>
      ) : null}

      {sugestao ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#130B28]/80 p-5 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="sugestao-tempo">
          <div className="w-full max-w-md rounded-[30px] bg-[#FFF9F0] p-7 text-center text-[#1E1433] shadow-2xl">
            <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-[#6A1FB0] text-3xl text-white">★</span>
            <h2 id="sugestao-tempo" className="mt-4 font-heading text-3xl font-semibold">{nomeCrianca || "A criança"} pode estar pronta para mais tempo</h2>
            <p className="mt-3 leading-relaxed text-[#62586F]">Foram três esperas tranquilas com {duracaoMin} minutos. Quer experimentar <strong>{sugestao} minutos</strong> da próxima vez?</p>
            <button type="button" onClick={() => { alterarDuracao(sugestao); setSugestao(null); setAviso(`Pronto: o cronômetro agora começa com ${sugestao} minutos.`); }} className="mt-6 min-h-12 w-full rounded-full bg-[#F5B50E] px-5 font-extrabold text-[#1E1433]">Sim, experimentar {sugestao} minutos</button>
            <button type="button" onClick={() => setSugestao(null)} className="mt-2 min-h-12 w-full rounded-full border-2 border-[#D8CCBE] px-5 font-bold text-[#4A1577]">Continuar com {duracaoMin} por enquanto</button>
            <p className="mt-3 text-xs text-[#716879]">Você decide. Se ficar difícil, é só voltar para o tempo anterior.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RobotAvatar() {
  return (
    <svg viewBox="0 0 80 80" role="img" aria-label="Robô neutro da Kolo" className="h-full w-full">
      <circle cx="40" cy="40" r="38" fill="#E6D8F4" />
      <path d="M40 15v-7" stroke="#6A1FB0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="40" cy="8" r="4" fill="#F5B50E" />
      <rect x="17" y="19" width="46" height="39" rx="15" fill="#FFFFFF" stroke="#6A1FB0" strokeWidth="4" />
      <circle cx="31" cy="36" r="5" fill="#1E1433" />
      <circle cx="49" cy="36" r="5" fill="#1E1433" />
      <path d="M30 47q10 9 20 0" fill="none" stroke="#6A1FB0" strokeWidth="4" strokeLinecap="round" />
      <path d="M25 60v8M55 60v8" stroke="#6A1FB0" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function formatar(ms: number): string {
  const segundos = Math.ceil(ms / 1000);
  const minutos = Math.floor(segundos / 60);
  return `${minutos}:${String(segundos % 60).padStart(2, "0")}`;
}
