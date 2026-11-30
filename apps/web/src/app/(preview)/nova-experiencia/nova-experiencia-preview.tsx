"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BellRing,
  BookHeart,
  CalendarClock,
  Check,
  Clock3,
  HeartHandshake,
  History,
  MessageCircle,
  Palette,
  Pause,
  Pencil,
  Play,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";

type Caminho = "desafio" | "criar" | "combinados" | "acompanhar";
type Frequencia = "Uma vez" | "Todos os dias" | "Dias da semana";

const caminhos: Array<{
  id: Caminho;
  titulo: string;
  descricao: string;
  Icone: LucideIcon;
  tom: string;
}> = [
  {
    id: "desafio",
    titulo: "Ajuda com um desafio",
    descricao: "Conte o que está acontecendo agora.",
    Icone: MessageCircle,
    tom: "bg-brand-purple text-white",
  },
  {
    id: "criar",
    titulo: "Criar algo para meu filho",
    descricao: "Brincadeira, história ou rotina visual.",
    Icone: Sparkles,
    tom: "bg-brand-yellow text-brand-purple-deep",
  },
  {
    id: "combinados",
    titulo: "Combinados e lembretes",
    descricao: "Escolha o que a Ayla deve lembrar.",
    Icone: BellRing,
    tom: "bg-[#e8ddff] text-brand-purple",
  },
  {
    id: "acompanhar",
    titulo: "Acompanhar o que já fizemos",
    descricao: "Retome tentativas, avanços e combinados.",
    Icone: History,
    tom: "bg-[#fff0c6] text-brand-purple-deep",
  },
];

export function NovaExperienciaPreview() {
  const [caminho, setCaminho] = useState<Caminho | null>(null);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-purple/25 bg-white/75 px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">Prévia visual</p>
          <p className="mt-1 text-sm text-muted-foreground">Nada aqui é salvo ou enviado.</p>
        </div>
        <span className="rounded-full bg-brand-yellow/30 px-3 py-1.5 text-xs font-semibold text-brand-purple-deep">
          Primeiro no celular
        </span>
      </div>

      <section className="overflow-hidden rounded-[30px] border border-brand-purple/10 bg-white shadow-xl shadow-brand-purple/8">
        <div className="bg-brand-purple-deep px-5 py-7 text-white sm:px-8 sm:py-9">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-yellow">
            <HeartHandshake className="size-4" aria-hidden /> Sua Kolo
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl leading-tight text-white sm:text-5xl">
            Oi, Karina. O que você quer fazer agora?
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-white/72">
            Você escolhe o caminho. A Ayla ajuda a executar.
          </p>
        </div>

        <div className="grid md:grid-cols-[330px_1fr]">
          <nav className="border-b border-brand-purple/10 bg-kolo-lilas-bg-2 p-4 md:border-b-0 md:border-r md:p-5" aria-label="Escolha o que fazer">
            <p className="mb-3 px-1 text-sm font-semibold text-brand-purple-deep">Escolha uma opção</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
              {caminhos.map(({ id, titulo, descricao, Icone, tom }) => {
                const selecionado = caminho === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCaminho(id)}
                    aria-pressed={selecionado}
                    className={`min-h-[138px] rounded-2xl border p-4 text-left transition md:min-h-0 ${
                      selecionado
                        ? "border-brand-purple bg-white shadow-lg shadow-brand-purple/10"
                        : "border-transparent bg-white/70 hover:border-brand-purple/20"
                    }`}
                  >
                    <span className={`flex size-10 items-center justify-center rounded-xl ${tom}`}>
                      <Icone className="size-5" aria-hidden />
                    </span>
                    <span className="mt-3 block text-base font-semibold leading-snug text-brand-purple-deep">{titulo}</span>
                    <span className="mt-1 hidden text-sm leading-relaxed text-muted-foreground sm:block">{descricao}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="min-h-[520px] p-5 sm:p-8">
            {caminho === null ? <EstadoInicial onEscolher={setCaminho} /> : null}
            {caminho === "desafio" ? <AjudaDesafio /> : null}
            {caminho === "criar" ? <CriarAlgo /> : null}
            {caminho === "combinados" ? <Combinados /> : null}
            {caminho === "acompanhar" ? <Acompanhar /> : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function EstadoInicial({ onEscolher }: { onEscolher: (caminho: Caminho) => void }) {
  return (
    <div className="flex min-h-[470px] flex-col justify-between">
      <div>
        <p className="text-sm font-semibold text-brand-purple">Seu dia, do seu jeito</p>
        <h2 className="mt-2 text-3xl leading-tight text-brand-purple-deep sm:text-4xl">A Ayla começa pelo que você precisa.</h2>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
          Sem tarefa padrão. Você pode conversar, criar algo, fazer um combinado ou retomar o que já começou.
        </p>
      </div>

      <button
        type="button"
        onClick={() => onEscolher("combinados")}
        className="mt-8 rounded-3xl border border-brand-yellow/50 bg-[linear-gradient(135deg,#fff8df,#ffffff)] p-5 text-left shadow-sm"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep">
            <BellRing className="size-5" aria-hidden />
          </span>
          <span>
            <strong className="block text-base text-brand-purple-deep">Experimente criar um combinado</strong>
            <span className="mt-1 block text-sm text-muted-foreground">Ex.: Todo dia às 10h, me lembre de registrar como foi a manhã.</span>
          </span>
        </span>
      </button>
    </div>
  );
}

function AjudaDesafio() {
  const [tema, setTema] = useState("");
  const [texto, setTexto] = useState("");
  return (
    <div>
      <Cabecalho icon={MessageCircle} selo="Conversa" titulo="O que está mais difícil hoje?" descricao="Escolha um foco e conte do seu jeito." />
      <div className="mt-7 flex flex-wrap gap-2">
        {["Comunicação", "Socialização", "Sono", "Alimentação", "Foco", "Outro"].map((item) => (
          <button key={item} type="button" onClick={() => setTema(item)} className={`rounded-full border px-4 py-2.5 text-sm font-semibold ${tema === item ? "border-brand-purple bg-brand-purple text-white" : "border-brand-purple/15 text-brand-purple"}`}>{item}</button>
        ))}
      </div>
      <label className="mt-6 grid gap-2 text-sm font-semibold text-brand-purple-deep">
        Conte o que aconteceu
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={5} placeholder="Ex.: Hoje ele ficou muito irritado quando precisamos sair…" className="resize-none rounded-2xl border border-brand-purple/15 bg-kolo-lilas-bg-2 p-4 text-base font-normal leading-relaxed outline-none focus:border-brand-purple/50" />
      </label>
      <button type="button" disabled={!tema || !texto.trim()} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-purple px-6 py-4 font-semibold text-white disabled:opacity-40"><Send className="size-4" aria-hidden /> Conversar com a Ayla</button>
    </div>
  );
}

function CriarAlgo() {
  return (
    <div>
      <Cabecalho icon={Sparkles} selo="Criar" titulo="O que ajudaria sua criança hoje?" descricao="A Ayla adapta ao desafio, aos interesses e à rotina." />
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {[
          [BookHeart, "História personalizada", "Uma história criada e ilustrada com a criança como protagonista."],
          [Palette, "Brincadeira com intenção", "Para falar, socializar, ensaiar situações ou desenvolver habilidades."],
          [CalendarClock, "Rotina visual", "Avatar e cartões para tornar uma sequência mais previsível."],
        ].map(([Icone, titulo, descricao]) => {
          const I = Icone as LucideIcon;
          return <button key={String(titulo)} type="button" className="rounded-2xl border border-brand-purple/12 bg-white p-5 text-left transition hover:border-brand-purple/35"><span className="flex size-10 items-center justify-center rounded-xl bg-kolo-lilas-bg text-brand-purple"><I className="size-5" aria-hidden /></span><strong className="mt-4 block text-base text-brand-purple-deep">{String(titulo)}</strong><span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{String(descricao)}</span></button>;
        })}
      </div>
    </div>
  );
}

function Combinados() {
  const [pedido, setPedido] = useState("");
  const [organizado, setOrganizado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [frequencia, setFrequencia] = useState<Frequencia>("Todos os dias");
  const [horario, setHorario] = useState("10:00");

  const pedidoLimpo = pedido.trim();
  const horarioSugerido = useMemo(() => pedidoLimpo.match(/(?:às|as)\s*(\d{1,2})(?::(\d{2}))?h?/i), [pedidoLimpo]);

  function organizar() {
    if (!pedidoLimpo) return;
    if (/todo\s+dia/i.test(pedidoLimpo)) setFrequencia("Todos os dias");
    if (horarioSugerido) {
      const hora = String(Math.min(Number(horarioSugerido[1]), 23)).padStart(2, "0");
      const minuto = String(Math.min(Number(horarioSugerido[2] ?? "0"), 59)).padStart(2, "0");
      setHorario(`${hora}:${minuto}`);
    }
    setOrganizado(true);
    setConfirmado(false);
  }

  if (confirmado) {
    return (
      <div>
        <Cabecalho icon={Check} selo="Combinado organizado" titulo="É isso que a Ayla fará." descricao="Você continua no controle e pode ajustar, pausar ou cancelar." />
        <div className="mt-7 rounded-[26px] border border-brand-purple/15 bg-kolo-lilas-bg-2 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">Lembrete da família</p>
          <p className="mt-3 text-lg font-semibold leading-relaxed text-brand-purple-deep">{pedidoLimpo}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <ResumoItem rotulo="Quando" valor={`${frequencia} · ${horario}`} />
            <ResumoItem rotulo="Canal" valor="WhatsApp" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 px-4 py-2.5 text-sm font-semibold text-brand-purple"><Pencil className="size-4" aria-hidden /> Ajustar</button>
            <button type="button" className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 px-4 py-2.5 text-sm font-semibold text-brand-purple"><Pause className="size-4" aria-hidden /> Pausar</button>
            <button type="button" className="inline-flex items-center gap-2 rounded-full border border-destructive/20 px-4 py-2.5 text-sm font-semibold text-destructive"><Trash2 className="size-4" aria-hidden /> Cancelar</button>
          </div>
        </div>
        <p className="mt-4 rounded-2xl bg-brand-yellow/15 px-4 py-3 text-sm leading-relaxed text-brand-purple-deep">Na versão real, esta confirmação só aparece depois que o agendamento for salvo e conferido.</p>
      </div>
    );
  }

  return (
    <div>
      <Cabecalho icon={BellRing} selo="Combinados e lembretes" titulo="O que você quer que a Ayla lembre?" descricao="Escreva do jeito que você falaria com ela." />
      <label className="mt-7 grid gap-2 text-sm font-semibold text-brand-purple-deep">
        Seu pedido
        <textarea value={pedido} onChange={(e) => { setPedido(e.target.value); setOrganizado(false); }} rows={4} placeholder="Ex.: Todo dia às 10h, me lembre de registrar como foi a manhã." className="resize-none rounded-2xl border border-brand-purple/15 bg-kolo-lilas-bg-2 p-4 text-base font-normal leading-relaxed outline-none focus:border-brand-purple/50" />
      </label>

      {!organizado ? (
        <button type="button" onClick={organizar} disabled={!pedidoLimpo} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-purple px-6 py-4 font-semibold text-white disabled:opacity-40"><Target className="size-4" aria-hidden /> Organizar combinado</button>
      ) : (
        <div className="mt-6 rounded-[26px] border border-brand-purple/12 bg-white p-5 shadow-lg shadow-brand-purple/8">
          <p className="text-sm font-semibold text-brand-purple-deep">Confira antes de ativar</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-brand-purple-deep">Frequência<select value={frequencia} onChange={(e) => setFrequencia(e.target.value as Frequencia)} className="appearance-none rounded-2xl border border-brand-purple/15 bg-kolo-lilas-bg-2 px-4 py-3 text-base font-normal"><option>Uma vez</option><option>Todos os dias</option><option>Dias da semana</option></select></label>
            <label className="grid gap-2 text-sm font-medium text-brand-purple-deep">Horário<input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} className="rounded-2xl border border-brand-purple/15 bg-kolo-lilas-bg-2 px-4 py-3 text-base font-normal" /></label>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-kolo-lilas-bg-2 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-brand-yellow text-brand-purple-deep"><MessageCircle className="size-5" aria-hidden /></span><span><strong className="block text-sm text-brand-purple-deep">Canal: WhatsApp</strong><span className="text-sm text-muted-foreground">A pessoa pode pausar ou cancelar depois.</span></span></div>
          <button type="button" onClick={() => setConfirmado(true)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 py-4 font-bold text-brand-purple-deep"><Check className="size-5" aria-hidden /> Confirmar combinado</button>
        </div>
      )}
    </div>
  );
}

function Acompanhar() {
  return (
    <div>
      <Cabecalho icon={History} selo="Continuidade" titulo="O que já estamos construindo?" descricao="Um lugar simples para retomar sem começar tudo de novo." />
      <div className="mt-7 grid gap-3">
        <LinhaHistorico icon={Clock3} titulo="Combinados ativos" detalhe="Nenhum combinado ativo nesta prévia." acao="Criar combinado" />
        <LinhaHistorico icon={Play} titulo="Tentativas em andamento" detalhe="Veja o que você decidiu experimentar e conte como foi." acao="Ver tentativas" />
        <LinhaHistorico icon={History} titulo="Conquistas e evolução" detalhe="Registros organizados por tema e por criança." acao="Abrir evolução" />
      </div>
    </div>
  );
}

function Cabecalho({ icon: Icone, selo, titulo, descricao }: { icon: LucideIcon; selo: string; titulo: string; descricao: string }) {
  return <header><span className="flex size-11 items-center justify-center rounded-2xl bg-brand-purple text-white"><Icone className="size-5" aria-hidden /></span><p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-brand-purple">{selo}</p><h2 className="mt-2 text-3xl leading-tight text-brand-purple-deep sm:text-4xl">{titulo}</h2><p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">{descricao}</p></header>;
}

function ResumoItem({ rotulo, valor }: { rotulo: string; valor: string }) {
  return <div className="rounded-2xl bg-white p-4"><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{rotulo}</span><strong className="mt-1 block text-brand-purple-deep">{valor}</strong></div>;
}

function LinhaHistorico({ icon: Icone, titulo, detalhe, acao }: { icon: LucideIcon; titulo: string; detalhe: string; acao: string }) {
  return <article className="flex items-start gap-4 rounded-2xl border border-brand-purple/10 bg-white p-5"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-kolo-lilas-bg text-brand-purple"><Icone className="size-5" aria-hidden /></span><div className="min-w-0 flex-1"><h3 className="font-semibold text-brand-purple-deep">{titulo}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detalhe}</p><button type="button" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-purple"><Plus className="size-4" aria-hidden /> {acao}</button></div></article>;
}
