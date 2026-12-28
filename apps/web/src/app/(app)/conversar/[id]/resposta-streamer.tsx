"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Mic, RefreshCw, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RespostaMarkdown, limparRespostaKolo } from "@/components/resposta-markdown";
import type { ChecagemEspecialista } from "@/lib/ayla/ayla-por-tema";
import { adicionarMensagemUsuario, registrarFeedbackEspecialista } from "../actions";
import { ConversaAcoes } from "./conversa-acoes";

/**
 * Resposta da Kolo em streaming + caixa de "continuar". Auto-responde a
 * última mensagem do usuário quando ela ainda não tem resposta (conversa
 * recém-criada). Mostra as ações (mais ajuda / Atualizar) quando não está
 * transmitindo.
 */
export function RespostaStreamer({
  conversaId,
  precisaResposta,
  temResposta,
  assistantCount,
  planoOferecido,
  assistantLabel = "Kolo",
  atalhos = [],
  opcoesResposta = [],
  situacoesIniciais = [],
  checagem = null,
  especialistaVisual = false,
  ultimaMensagemUsuario = null,
}: {
  conversaId: string;
  precisaResposta: boolean;
  temResposta: boolean;
  /** Nº de respostas persistidas. Mensagem da família não pode encerrar o
   * handoff do texto temporário para a resposta salva. */
  assistantCount: number;
  /** A Kolo ofereceu o plano na última resposta? Só então mostra o botão. */
  planoOferecido: boolean;
  assistantLabel?: string;
  atalhos?: string[];
  opcoesResposta?: string[];
  situacoesIniciais?: string[];
  checagem?: ChecagemEspecialista | null;
  especialistaVisual?: boolean;
  ultimaMensagemUsuario?: string | null;
}) {
  const router = useRouter();
  const [streaming, setStreaming] = useState(false);
  const [parcial, setParcial] = useState("");
  const [pendingUser, setPendingUser] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [situacoesSelecionadas, setSituacoesSelecionadas] = useState<string[]>([]);
  const [prioridade, setPrioridade] = useState<string | null>(null);
  const [mostrarTodasSituacoes, setMostrarTodasSituacoes] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [transcrevendo, setTranscrevendo] = useState(false);
  const [avisoAudio, setAvisoAudio] = useState<string | null>(null);
  const [feedbackEnviando, setFeedbackEnviando] = useState(false);
  const jaIniciou = useRef(false);
  const streamAtivo = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const limiteAudioRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const desmontandoRef = useRef(false);
  // Quantas respostas da Ayla existiam quando o stream atual começou. A
  // mensagem recém-salva da família não pode ser confundida com a resposta.
  const baselineAssistantRef = useRef(assistantCount);
  // A resposta salva "chegou" quando assistantCount passa do baseline. Os gates de
  // exibição usam isso pra esconder o transmitido sem buraco; o parcial em si
  // é sobrescrito no início do próximo stream (setParcial("")).
  const respostaChegou = assistantCount > baselineAssistantRef.current;
  const pendingJaNaLista =
    Boolean(pendingUser) &&
    Boolean(ultimaMensagemUsuario) &&
    pendingUser!.trim() === ultimaMensagemUsuario!.trim();
  const opcoesDisponiveis =
    opcoesResposta.length > 0
      ? opcoesResposta
      : situacoesIniciais.length > 0
        ? []
        : atalhos;

  useEffect(() => {
    return () => {
      desmontandoRef.current = true;
      if (limiteAudioRef.current) clearTimeout(limiteAudioRef.current);
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function stream() {
    if (streamAtivo.current) return;
    streamAtivo.current = true;
    setErro(null);
    setParcial("");
    setStreaming(true);
    baselineAssistantRef.current = assistantCount;
    try {
      const res = await fetch("/api/conversar/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversaId }),
      });
      if (!res.ok || !res.body) {
        setErro("Não consegui responder agora. Tente de novo.");
        setStreaming(false);
        streamAtivo.current = false;
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setParcial(acc);
      }
      // Mantém o texto transmitido na tela e pede o refresh. O parcial só some
      // quando a versão salva entra na lista (via assistantCount), sem flash.
      setStreaming(false);
      streamAtivo.current = false;
      router.refresh();
    } catch {
      setErro("A resposta foi interrompida. Tente de novo.");
      setStreaming(false);
      streamAtivo.current = false;
    }
  }

  // Auto-responde a conversa recém-criada (última msg é do usuário, sem resposta).
  useEffect(() => {
    if (precisaResposta && !jaIniciou.current) {
      jaIniciou.current = true;
      void stream();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [precisaResposta]);

  async function enviar(
    textoDireto?: string,
    especialistaSituacoes?: { selecionadas: string[]; prioridade: string },
    especialistaAcao?: "situacoes" | "atalho",
  ) {
    const t = (textoDireto ?? texto).trim();
    if (!t || streaming) return;
    setErro(null);
    jaIniciou.current = true;
    setTexto("");
    setPendingUser(t);
    // Entra em "Pensando..." JÁ — assim o bloco de ações da resposta anterior
    // não pisca no intervalo entre salvar a mensagem e começar o streaming.
    setParcial("");
    setStreaming(true);
    const r = await adicionarMensagemUsuario({
      conversaId,
      texto: t,
      especialistaSituacoes,
      especialistaAcao,
    });
    if (!r.ok) {
      setErro(r.error);
      setPendingUser(null);
      setStreaming(false);
      return;
    }
    void stream();
  }

  async function enviarFeedback(opcao: string) {
    if (!checagem || feedbackEnviando || streaming) return;
    setFeedbackEnviando(true);
    setErro(null);
    const r = await registrarFeedbackEspecialista({
      conversaId,
      etapa: checagem.etapa,
      escolha: opcao,
    });
    if (!r.ok) {
      setErro(r.error);
      setFeedbackEnviando(false);
      return;
    }
    jaIniciou.current = true;
    if (r.requerResposta) {
      setPendingUser(opcao);
      setFeedbackEnviando(false);
      void stream();
      return;
    }
    // Confirmação positiva só avança a etapa. Não há nova geração e
    // portanto não existe orientação repetida.
    setPendingUser(null);
    setFeedbackEnviando(false);
    router.refresh();
  }

  function alternarSituacao(situacao: string) {
    setSituacoesSelecionadas((atuais) => {
      if (atuais.includes(situacao)) {
        const proximas = atuais.filter((item) => item !== situacao);
        if (prioridade === situacao) setPrioridade(proximas[0] ?? null);
        return proximas;
      }
      if (!prioridade) setPrioridade(situacao);
      return [...atuais, situacao];
    });
  }

  function enviarSituacoes() {
    if (!prioridade || situacoesSelecionadas.length === 0) return;
    const lista = situacoesSelecionadas.map((item) => `- ${item}`).join("\n");
    void enviar(
      `Estas situações fazem sentido por aqui:\n${lista}\n\nA que mais precisa de ajuda agora é: ${prioridade}.`,
      { selecionadas: situacoesSelecionadas, prioridade },
      "situacoes",
    );
  }

  async function transcreverGravacao(blob: Blob) {
    if (blob.size === 0) {
      setAvisoAudio("Não consegui captar o áudio. Tente novamente.");
      return;
    }
    setTranscrevendo(true);
    setAvisoAudio("Transcrevendo seu áudio…");
    try {
      const form = new FormData();
      const extensao = blob.type.includes("ogg") ? "ogg" : "webm";
      form.append("audio", blob, `mensagem.${extensao}`);
      form.append("conversaId", conversaId);
      const resposta = await fetch("/api/conversar/transcrever", {
        method: "POST",
        body: form,
      });
      const resultado = (await resposta.json().catch(() => null)) as
        | { texto?: string; error?: string }
        | null;
      if (!resposta.ok || !resultado?.texto) {
        setAvisoAudio(resultado?.error ?? "Não consegui transcrever. Tente novamente.");
        return;
      }
      setTexto((atual) => [atual.trim(), resultado.texto!.trim()].filter(Boolean).join(" "));
      setAvisoAudio("Áudio transcrito. Revise o texto antes de enviar.");
      requestAnimationFrame(() => textareaRef.current?.focus());
    } catch {
      setAvisoAudio("A transcrição falhou. Você pode tentar novamente ou digitar.");
    } finally {
      setTranscrevendo(false);
    }
  }

  async function iniciarGravacao() {
    setAvisoAudio(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setAvisoAudio("O microfone não está disponível neste navegador.");
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = mediaStream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(mediaStream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (evento) => {
        if (evento.data.size > 0) audioChunksRef.current.push(evento.data);
      };
      recorder.onstop = () => {
        if (limiteAudioRef.current) clearTimeout(limiteAudioRef.current);
        mediaStream.getTracks().forEach((track) => track.stop());
        audioStreamRef.current = null;
        if (desmontandoRef.current) return;
        setGravando(false);
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        void transcreverGravacao(blob);
      };
      recorder.start();
      setGravando(true);
      setAvisoAudio("Gravando… toque no quadrado para finalizar.");
      limiteAudioRef.current = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 90_000);
    } catch {
      setAvisoAudio("Não consegui acessar o microfone. Confira a permissão do navegador.");
    }
  }

  function pararGravacao() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }


  return (
    <div className="flex flex-col gap-8">
      {/* Mensagem do usuário otimista (enquanto persiste/transmite no continuar) */}
      {pendingUser && !respostaChegou && !pendingJaNaLista && (
        <div className={especialistaVisual ? "ml-auto max-w-[88%] rounded-3xl bg-brand-purple px-5 py-4 text-white shadow-sm" : undefined}>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Você
          </span>
          <p className={`mt-2 whitespace-pre-wrap text-base leading-relaxed ${especialistaVisual ? "text-white/95" : "text-foreground/75"}`}>
            {pendingUser}
          </p>
        </div>
      )}

      {/* Resposta da Kolo: transmitindo OU já transmitida e ainda não salva na lista */}
      {(streaming || (parcial && !respostaChegou)) && (
        <div className={especialistaVisual ? "rounded-3xl border border-white/70 bg-white px-5 py-5 shadow-sm md:px-7 md:py-6" : undefined}>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple">
            {assistantLabel}
          </span>
          {parcial ? (
            <RespostaMarkdown
              texto={limparRespostaKolo(parcial)}
              className="mt-3 flex flex-col gap-5 text-[17px] leading-8 text-foreground"
            />
          ) : (
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="size-4 animate-spin" aria-hidden />
              Pensando...
            </p>
          )}
        </div>
      )}

      {erro && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <span>{erro}</span>
          <button
            type="button"
            onClick={() => void stream()}
            className="font-semibold underline underline-offset-2"
          >
            Tentar de novo
          </button>
        </div>
      )}

      {situacoesIniciais.length > 0 &&
        !streaming &&
        (!pendingUser || respostaChegou) && (
          <section className="rounded-3xl border border-brand-purple/10 bg-white p-5 shadow-sm md:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-brand-purple">
              Para começar
            </p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">
              Quais dessas situações acontecem por aí?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Marque todas as que fizerem sentido. Isso ajuda a Ayla a não começar do zero.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(mostrarTodasSituacoes ? situacoesIniciais : situacoesIniciais.slice(0, 6)).map((situacao) => {
                const selecionada = situacoesSelecionadas.includes(situacao);
                return (
                  <button
                    key={situacao}
                    type="button"
                    aria-pressed={selecionada}
                    onClick={() => alternarSituacao(situacao)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-left text-sm font-medium transition ${
                      selecionada
                        ? "border-brand-purple bg-brand-purple text-white shadow-sm"
                        : "border-foreground/10 bg-white text-foreground hover:border-brand-purple/35 hover:bg-brand-purple/[0.04]"
                    }`}
                  >
                    {selecionada && <Check className="size-3.5" aria-hidden />}
                    {situacao}
                  </button>
                );
              })}
            </div>
            {situacoesIniciais.length > 6 && (
              <button
                type="button"
                onClick={() => setMostrarTodasSituacoes((valor) => !valor)}
                className="mt-3 text-sm font-bold text-brand-purple underline-offset-4 hover:underline"
              >
                {mostrarTodasSituacoes ? "Mostrar menos" : `Mostrar mais ${situacoesIniciais.length - 6}`}
              </button>
            )}

            {situacoesSelecionadas.length > 0 && (
              <div className="mt-6 border-t border-foreground/[0.07] pt-5">
                <p className="text-sm font-semibold text-foreground">
                  Qual delas mais precisa de ajuda agora?
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {situacoesSelecionadas.map((situacao) => (
                    <button
                      key={situacao}
                      type="button"
                      aria-pressed={prioridade === situacao}
                      onClick={() => setPrioridade(situacao)}
                      className={`rounded-full border px-4 py-2 text-left text-sm transition ${
                        prioridade === situacao
                          ? "border-brand-yellow-dark bg-brand-yellow/15 font-semibold text-foreground"
                          : "border-foreground/10 bg-white text-foreground"
                      }`}
                    >
                      {situacao}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button type="button" onClick={enviarSituacoes} disabled={!prioridade}>
                Conversar sobre isso
                <ArrowRight className="size-4" aria-hidden />
              </Button>
              <button
                type="button"
                onClick={() => textareaRef.current?.focus()}
                className="text-sm font-semibold text-brand-purple underline-offset-4 hover:underline"
              >
                Quero contar com minhas palavras
              </button>
            </div>
          </section>
        )}

      {checagem && !streaming && (!pendingUser || respostaChegou) && (
        <section className="rounded-2xl border border-brand-purple/10 bg-brand-purple/[0.035] px-5 py-4">
          <p className="text-sm font-semibold text-foreground">{checagem.pergunta}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {checagem.opcoes.map((opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => void enviarFeedback(opcao)}
                disabled={feedbackEnviando}
                className="rounded-full border border-brand-purple/15 bg-white px-4 py-2 text-sm text-foreground shadow-sm transition hover:border-brand-purple/35 hover:bg-brand-purple/[0.04]"
              >
                {opcao}
              </button>
            ))}
          </div>
        </section>
      )}

      {opcoesDisponiveis.length > 0 &&
        !checagem &&
        !streaming &&
        (!pendingUser || respostaChegou) && (
        <section className="relative overflow-hidden rounded-3xl border border-brand-yellow/55 bg-gradient-to-br from-white via-white to-brand-yellow/[0.12] p-5 shadow-md md:p-6">
          <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-yellow" />
          <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-brand-purple">
            Sua próxima escolha
          </p>
          <h2 className="mt-2 font-heading text-xl font-medium text-foreground">
            {opcoesResposta.length > 0
              ? "O que você quer aprofundar agora?"
              : "Por onde você quer começar?"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Escolha uma porta e a Ayla continua por ela, sem recomeçar a conversa.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {opcoesDisponiveis.map((atalho) => (
              <Button
                key={atalho}
                type="button"
                variant="outline"
                onClick={() => void enviar(atalho, undefined, "atalho")}
                className="h-auto min-h-11 rounded-full border-brand-yellow-dark/25 bg-brand-yellow/[0.16] px-4 py-2.5 text-left font-semibold text-brand-purple-dark shadow-sm hover:border-brand-yellow-dark/45 hover:bg-brand-yellow/30"
              >
                {atalho}
              </Button>
            ))}
          </div>
        </section>
      )}

      {/* Caixa de resposta — logo após a conversa, nunca cortada/empurrada. */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
        className={especialistaVisual ? "flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm" : "flex flex-col gap-3"}
      >
        <textarea
          ref={textareaRef}
          rows={3}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void enviar();
            }
          }}
          placeholder="Continuar conversando..."
          disabled={streaming || feedbackEnviando || gravando || transcrevendo}
          className="w-full resize-none rounded-2xl border border-foreground/[0.08] bg-white/70 px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-foreground/10 disabled:opacity-60"
        />
        <div className={`flex flex-wrap items-center gap-3 ${especialistaVisual ? "justify-between" : "justify-end"}`}>
          {especialistaVisual && (
            <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={gravando ? "Parar gravação" : "Responder por áudio"}
              title={gravando ? "Parar gravação" : "Responder por áudio"}
              onClick={gravando ? pararGravacao : () => void iniciarGravacao()}
              disabled={streaming || transcrevendo}
              className={gravando ? "border-destructive text-destructive" : undefined}
            >
              {gravando ? <Square className="size-4 fill-current" aria-hidden /> : <Mic className="size-4" aria-hidden />}
            </Button>
            {avisoAudio && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" role="status">
                {avisoAudio}
                {!gravando && !transcrevendo && (
                  <button
                    type="button"
                    onClick={() => setAvisoAudio(null)}
                    aria-label="Fechar aviso do áudio"
                    className="rounded-full p-0.5 hover:bg-foreground/5"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                )}
              </span>
            )}
            </div>
          )}
          <Button
            type="submit"
            size="lg"
            disabled={streaming || gravando || transcrevendo || !texto.trim()}
          >
            {streaming ? "Pensando..." : "Continuar"}
            {!streaming && <ArrowRight className="size-4" aria-hidden />}
          </Button>
        </div>
      </form>

      {/* Abaixo da caixa: "Guardar no Kolo Vivo" SEMPRE disponível (a mãe pode
          guardar info a qualquer momento) + "Montar plano" só quando a Kolo
          ofereceu. */}
      {temResposta && !streaming && !especialistaVisual && (
        <ConversaAcoes conversaId={conversaId} planoOferecido={planoOferecido} />
      )}
    </div>
  );
}
