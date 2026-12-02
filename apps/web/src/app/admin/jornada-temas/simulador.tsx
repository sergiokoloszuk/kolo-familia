"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  LockKeyhole,
  MessageCircleHeart,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Sprout,
} from "lucide-react";

type Tela = "temas" | "tema" | "conquistas";
type Resultado = "ajudou" | "parcial" | "nao_mudou" | "incerto";

type Cenario = {
  id: string;
  cuidadora: string;
  crianca: string;
  idade: number;
  prioridades: Array<{ nome: string; cor: string; pista: string }>;
  depois: string[];
};

const CENARIOS: Cenario[] = [
  {
    id: "familia-girassol",
    cuidadora: "Paula",
    crianca: "Lia",
    idade: 6,
    prioridades: [
      { nome: "Comunicação", cor: "bg-pink-500", pista: "Responde melhor quando pode escolher entre duas opções." },
      { nome: "Sensorial", cor: "bg-sky-500", pista: "Calor e muitas vozes juntos parecem aumentar o desconforto." },
    ],
    depois: ["Autonomia", "Aprendizado"],
  },
  {
    id: "familia-ipe",
    cuidadora: "Renata",
    crianca: "Caio",
    idade: 5,
    prioridades: [
      { nome: "Socialização", cor: "bg-emerald-500", pista: "Consegue dizer quando não quer, mas ainda precisa de apoio para sustentar o limite." },
      { nome: "Emocional", cor: "bg-violet-500", pista: "Retoma melhor quando o adulto primeiro reconhece que foi difícil." },
    ],
    depois: ["Comunicação", "Rotina"],
  },
];

const EXPERIMENTOS: Record<string, { titulo: string; instrucao: string; fala: string; porque: string; observar: string }> = {
  Comunicação: {
    titulo: "Dar duas formas de responder",
    instrucao: "Em um pedido simples, mostre duas opções e espere alguns segundos antes de repetir.",
    fala: "Você pode falar, apontar ou me mostrar.",
    porque: "Diminui a pressão e mostra que a comunicação produz efeito.",
    observar: "Ela escolhe, aponta, olha ou tenta uma palavra?",
  },
  Sensorial: {
    titulo: "Mudar um estímulo de cada vez",
    instrucao: "Na próxima chegada, reduza primeiro apenas o estímulo que parece pesar mais e observe antes de acrescentar outro ajuste.",
    fala: "Vamos resolver uma coisa de cada vez. Primeiro procuramos um lugar mais confortável.",
    porque: "Ajuda a descobrir qual apoio realmente muda a experiência, sem transformar tudo numa única recusa.",
    observar: "A entrada fica mais fácil, igual ou mais difícil depois desse único ajuste?",
  },
  Socialização: {
    titulo: "Preparar uma frase de saída",
    instrucao: "Antes de uma brincadeira, combine uma frase curta que Caio possa usar quando quiser recuperar espaço.",
    fala: "Agora eu quero brincar sozinho. Depois eu volto.",
    porque: "Transforma o afastamento em comunicação e preserva o limite sem exigir uma longa explicação.",
    observar: "Ele usa a frase, procura o adulto ou consegue sair sem aumentar o conflito?",
  },
  Emocional: {
    titulo: "Acolher antes de ensinar",
    instrucao: "Na próxima frustração, use uma frase curta e espere a intensidade diminuir antes de explicar o que fazer.",
    fala: "Foi difícil. Eu estou aqui. Depois a gente pensa no próximo passo.",
    porque: "Quando a emoção está alta, uma explicação longa pode virar mais uma exigência.",
    observar: "Ele aceita sua presença, recupera o contato ou precisa de mais espaço?",
  },
};

const RESULTADOS: Array<{ id: Resultado; texto: string }> = [
  { id: "ajudou", texto: "Ajudou" },
  { id: "parcial", texto: "Ajudou em parte" },
  { id: "nao_mudou", texto: "Não mudou desta vez" },
  { id: "incerto", texto: "Ainda não sei" },
];

function progresso(resultado: Resultado | null, conquista: string) {
  if (conquista) return 100;
  if (resultado) return 78;
  return 48;
}

export function SimuladorJornadaTemas() {
  const [cenarioId, setCenarioId] = useState(CENARIOS[0].id);
  const [tela, setTela] = useState<Tela>("temas");
  const [tema, setTema] = useState(CENARIOS[0].prioridades[0].nome);
  const [formulario, setFormulario] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [relato, setRelato] = useState("");
  const [melhoria, setMelhoria] = useState("");
  const [confirma, setConfirma] = useState(false);
  const [conquista, setConquista] = useState("");
  const [aviso, setAviso] = useState("");

  const cenario = CENARIOS.find((item) => item.id === cenarioId) ?? CENARIOS[0];
  const prioridade = cenario.prioridades.find((item) => item.nome === tema) ?? cenario.prioridades[0];
  const experimento = EXPERIMENTOS[prioridade.nome] ?? EXPERIMENTOS.Comunicação;
  const permiteConquista = resultado === "ajudou" || resultado === "parcial";

  function limparJornada(proximo = cenario) {
    setTela("temas");
    setTema(proximo.prioridades[0].nome);
    setFormulario(false);
    setResultado(null);
    setRelato("");
    setMelhoria("");
    setConfirma(false);
    setConquista("");
    setAviso("");
  }

  function trocarCenario(id: string) {
    const proximo = CENARIOS.find((item) => item.id === id) ?? CENARIOS[0];
    setCenarioId(proximo.id);
    limparJornada(proximo);
  }

  function abrirTema(nome: string) {
    setTema(nome);
    setTela("tema");
    setFormulario(false);
    setAviso("");
  }

  function registrarTentativa() {
    if (!resultado || !relato.trim()) return;
    setFormulario(false);
    setAviso(
      permiteConquista
        ? "Resultado observado nesta sessão. Agora confira se existe uma melhoria real para celebrar."
        : "Resultado observado nesta sessão. Isso vira aprendizado, não conquista automática.",
    );
  }

  function confirmarConquista() {
    if (!permiteConquista || !melhoria.trim() || !confirma) return;
    setConquista(melhoria.trim());
    setAviso("Conquista confirmada somente nesta sessão fictícia.");
  }

  return (
    <div className="overflow-hidden rounded-3xl border bg-kolo-creme shadow-sm" data-testid="simulador-jornada-temas">
      <div className="flex flex-col gap-4 border-b bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-purple">Família fictícia</p>
          <p className="mt-1 font-semibold">{cenario.cuidadora} · {cenario.crianca}, {cenario.idade} anos</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Cenário para testar
            <select
              aria-label="Cenário fictício"
              value={cenarioId}
              onChange={(event) => trocarCenario(event.target.value)}
              className="min-h-11 rounded-xl border bg-white px-3 text-sm text-foreground"
            >
              {CENARIOS.map((item) => <option key={item.id} value={item.id}>{item.cuidadora} e {item.crianca}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => limparJornada()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-semibold">
            <RotateCcw className="size-4" aria-hidden /> Recomeçar
          </button>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-7">
        <section className="grid gap-3 rounded-2xl bg-brand-purple/10 p-4 md:grid-cols-[auto_1fr_auto] md:items-center">
          <span className="grid size-11 place-items-center rounded-full bg-brand-purple text-white"><MessageCircleHeart className="size-5" aria-hidden /></span>
          <div>
            <h2 className="font-semibold">Com a Ayla, nenhum assunto fica trancado</h2>
            <p className="mt-1 text-sm text-muted-foreground">A progressão organiza a Web. A família pode aprofundar qualquer tema imediatamente com a Ayla.</p>
          </div>
          <button type="button" onClick={() => setAviso("No produto final, este botão abre a Ayla livre. Neste protótipo não chamamos IA.")} className="min-h-11 rounded-xl bg-brand-purple px-4 font-semibold text-white">
            Conversar com a Ayla
          </button>
        </section>

        <nav aria-label="Telas do protótipo" className="flex flex-wrap gap-2 border-b pb-4">
          {([
            ["temas", "Temas"],
            ["tema", tema],
            ["conquistas", "Conquistas"],
          ] as const).map(([id, rotulo]) => (
            <button key={id} type="button" onClick={() => setTela(id)} aria-current={tela === id ? "page" : undefined} className={tela === id ? "min-h-11 rounded-full bg-brand-yellow px-4 text-sm font-semibold text-brand-purple-dark" : "min-h-11 rounded-full border bg-white px-4 text-sm"}>
              {rotulo}
            </button>
          ))}
        </nav>

        {aviso ? <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">{aviso}</p> : null}

        {tela === "temas" ? (
          <div className="space-y-6">
            <header>
              <h2 className="font-heading text-2xl">O que importa agora para {cenario.crianca}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Estas prioridades já vieram do onboarding. A Web não pergunta tudo novamente.</p>
            </header>
            <div className="grid gap-4 md:grid-cols-2">
              {cenario.prioridades.map((item) => (
                <article key={item.nome} className="space-y-4 rounded-2xl border bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3"><span className={`size-3 rounded-full ${item.cor}`} /><h3 className="font-heading text-xl">{item.nome}</h3></div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Em foco</span>
                  </div>
                  <p className="text-sm leading-relaxed">{item.pista}</p>
                  <div className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-brand-purple" style={{ width: item.nome === tema ? `${progresso(resultado, conquista)}%` : "32%" }} /></div>
                  <button type="button" onClick={() => abrirTema(item.nome)} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-yellow px-4 font-semibold text-brand-purple-dark">
                    Continuar em {item.nome} <ChevronRight className="size-4" aria-hidden />
                  </button>
                </article>
              ))}
            </div>
            <div>
              <h2 className="font-heading text-xl">Depois, no tempo de vocês</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {cenario.depois.map((item, index) => (
                  <article key={item} className="rounded-2xl border bg-white/70 p-4">
                    <div className="flex items-center gap-3"><LockKeyhole className="size-4 text-muted-foreground" aria-hidden /><strong>{item}</strong></div>
                    <p className="mt-2 text-sm text-muted-foreground">{index === 0 ? "Próximo aprofundamento sugerido na Web." : "Visível para a família, sem criar sobrecarga agora."}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tela === "tema" ? (
          <div className="space-y-5">
            <button type="button" onClick={() => setTela("temas")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-purple"><ArrowLeft className="size-4" aria-hidden /> Voltar aos temas</button>
            <header>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-purple">Tema em foco</p>
              <h2 className="mt-2 font-heading text-3xl">{prioridade.nome} de {cenario.crianca}</h2>
              <p className="mt-2 text-muted-foreground">{prioridade.pista}</p>
            </header>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Percurso do tema">
              {["Compreender", "Escolher", "Experimentar", "Registrar", "Celebrar"].map((etapa, index) => (
                <div key={etapa} className={index < 2 ? "rounded-xl bg-emerald-100 p-3 text-sm text-emerald-950" : index === 2 ? "rounded-xl border-2 border-brand-yellow bg-amber-50 p-3 text-sm" : "rounded-xl border bg-white p-3 text-sm text-muted-foreground"}>
                  {index < 2 ? <Check className="mb-2 size-4" aria-hidden /> : <span className="mb-2 block text-xs font-semibold">{index + 1}</span>}
                  {etapa}
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.4fr_.8fr]">
              <section className="rounded-2xl border bg-white p-5">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Experimento desta semana</span>
                <h3 className="mt-4 font-heading text-2xl">{experimento.titulo}</h3>
                <p className="mt-2 leading-relaxed">{experimento.instrucao}</p>
                <div className="mt-4 space-y-3 border-t pt-4 text-sm">
                  <p><strong>Fala pronta:</strong> “{experimento.fala}”</p>
                  <p><strong>Por que testar:</strong> {experimento.porque}</p>
                  <p><strong>O que observar:</strong> {experimento.observar}</p>
                </div>
                {!formulario ? (
                  <button type="button" onClick={() => { setFormulario(true); setAviso(""); }} className="mt-5 min-h-11 w-full rounded-xl bg-brand-yellow px-4 font-semibold text-brand-purple-dark">Já testamos · contar como foi</button>
                ) : (
                  <div className="mt-5 space-y-4 rounded-2xl bg-muted/40 p-4">
                    <fieldset>
                      <legend className="font-semibold">E o resultado?</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {RESULTADOS.map((item) => <button key={item.id} type="button" aria-pressed={resultado === item.id} onClick={() => setResultado(item.id)} className={resultado === item.id ? "min-h-11 rounded-full bg-brand-purple px-4 text-sm font-semibold text-white" : "min-h-11 rounded-full border bg-white px-4 text-sm"}>{item.texto}</button>)}
                      </div>
                    </fieldset>
                    <label className="grid gap-2 text-sm font-semibold">O que aconteceu?<textarea value={relato} onChange={(event) => setRelato(event.target.value)} rows={3} className="rounded-xl border bg-white p-3 font-normal" placeholder="Conte somente o que aconteceu nesta tentativa." /></label>
                    <button type="button" disabled={!resultado || !relato.trim()} onClick={registrarTentativa} className="min-h-11 rounded-xl bg-brand-purple px-4 font-semibold text-white disabled:opacity-40">Registrar nesta sessão</button>
                  </div>
                )}
              </section>

              <aside className="space-y-4 rounded-2xl border bg-gradient-to-br from-amber-50 to-purple-50 p-5">
                <PartyPopper className="size-6 text-brand-purple" aria-hidden />
                <h3 className="font-heading text-2xl">Cada pista também é avanço.</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">Se funcionou, confirmamos o que melhorou. Se não funcionou, guardamos o aprendizado e diminuímos o próximo passo.</p>
                {resultado && !permiteConquista ? <p className="rounded-xl bg-white p-3 text-sm"><strong>Sem conquista automática.</strong> O relato continua valioso para ajustar a orientação.</p> : null}
                {resultado && permiteConquista && !conquista ? (
                  <div className="space-y-3 rounded-xl bg-white p-4">
                    <label className="grid gap-2 text-sm font-semibold">O que realmente melhorou?<textarea value={melhoria} onChange={(event) => setMelhoria(event.target.value)} rows={3} className="rounded-xl border p-3 font-normal" /></label>
                    <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirma} onChange={(event) => setConfirma(event.target.checked)} className="mt-1" /> Confirmo que essa melhoria aconteceu.</label>
                    <button type="button" disabled={!melhoria.trim() || !confirma} onClick={confirmarConquista} className="min-h-11 w-full rounded-xl bg-emerald-600 px-4 font-semibold text-white disabled:opacity-40">Confirmar conquista</button>
                  </div>
                ) : null}
                {conquista ? <div className="rounded-xl bg-emerald-100 p-4 text-emerald-950"><Sprout className="mb-2 size-5" aria-hidden /><strong>Conquista confirmada</strong><p className="mt-1 text-sm">{conquista}</p></div> : null}
              </aside>
            </div>
          </div>
        ) : null}

        {tela === "conquistas" ? (
          <div className="space-y-5">
            <header>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-purple">Memória entre temas</p>
              <h2 className="mt-2 font-heading text-3xl">O que vocês estão construindo</h2>
              <p className="mt-2 text-muted-foreground">Só fatos trazidos e confirmados pela família. O protótipo não grava nada.</p>
            </header>
            <div className="grid gap-4 md:grid-cols-2">
              <article className="rounded-2xl border bg-white p-5">
                <div className="flex items-center gap-3"><span className={`size-3 rounded-full ${cenario.prioridades[0].cor}`} /><h3 className="font-heading text-xl">{cenario.prioridades[0].nome}</h3></div>
                {conquista ? <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950"><Sprout className="mb-2 size-5" aria-hidden /><strong>{conquista}</strong><p className="mt-1">Confirmada nesta sessão fictícia.</p></div> : <p className="mt-4 text-sm text-muted-foreground">Nenhuma conquista confirmada nesta sessão. E tudo bem.</p>}
              </article>
              <article className="rounded-2xl border bg-white p-5">
                <div className="flex items-center gap-3"><span className={`size-3 rounded-full ${cenario.prioridades[1].cor}`} /><h3 className="font-heading text-xl">{cenario.prioridades[1].nome}</h3></div>
                <div className="mt-4 rounded-xl bg-purple-50 p-4 text-sm"><Sparkles className="mb-2 size-5 text-brand-purple" aria-hidden /><strong>Descoberta do onboarding</strong><p className="mt-1 text-muted-foreground">{cenario.prioridades[1].pista}</p></div>
              </article>
            </div>
            <p className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">Na versão futura, esta memória poderá orientar a Ayla e os temas. Nesta etapa ela existe apenas para avaliarmos a experiência.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
