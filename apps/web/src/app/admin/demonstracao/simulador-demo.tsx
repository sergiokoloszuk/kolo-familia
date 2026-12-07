"use client";

import { useState, useTransition } from "react";
import { simularDemonstracao } from "./actions";
import type { TipoTurnoDemo } from "@/lib/demo/sugestoes";
import { RespostaMarkdown } from "@/components/resposta-markdown";

type Mensagem = { papel: "pessoa" | "ayla"; texto: string };

export function SimuladorDemo() {
  const [historico, setHistorico] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState("");
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [tipoTurno, setTipoTurno] = useState<TipoTurnoDemo>("orientacao");
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  function enviar() {
    const t = texto.trim();
    if (!t || pendente) return;
    setAviso(null);
    iniciar(async () => {
      const r = await simularDemonstracao({ historico, texto: t });
      if (!r.ok) {
        setAviso(
          "A conversa pública não respondeu agora. Tente de novo.",
        );
        return;
      }
      setHistorico((h) => [...h, { papel: "pessoa", texto: t }, { papel: "ayla", texto: r.resposta }]);
      setTexto("");
      setSugestoes(r.sugestoes ?? []);
      setTipoTurno(r.tipoTurno ?? "orientacao");
      setAviso("Mesma voz e mesmo motor da Demo pública. Este teste não envia WhatsApp nem consome celular.");
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
        <strong>Teste ilimitado do Admin.</strong> Usa a conversa pública atual, mas não pede código,
        não envia WhatsApp e não marca nenhum celular como usado.
      </div>

      <div className="space-y-3 rounded-2xl border bg-white p-4">
        {historico.length === 0 ? (
          <p className="text-sm text-muted-foreground">Escreva como uma mãe escreveria na landing.</p>
        ) : (
          historico.map((m, i) => (
            <div
              key={i}
              className={
                m.papel === "pessoa"
                  ? "ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl bg-brand-purple/10 px-4 py-2 text-sm"
                  : "max-w-[85%] whitespace-pre-wrap rounded-2xl bg-muted px-4 py-2 text-sm"
              }
            >
              {m.papel === "ayla" ? (
                <RespostaMarkdown texto={m.texto} className="flex flex-col gap-3" />
              ) : m.texto}
            </div>
          ))
        )}
      </div>

      {tipoTurno !== "seguranca" && sugestoes.length > 0 ? (
        <div className="space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-900">
            {tipoTurno === "investigacao" ? "Você pode responder por aqui" : "O que você quer aprofundar?"}
          </p>
          <p className="text-sm text-amber-900">Toque em uma opção ou escreva do seu jeito.</p>
          <div className="flex flex-wrap gap-2">{sugestoes.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              disabled={pendente}
              onClick={() => setTexto(sugestao)}
              className="min-h-11 rounded-full border border-amber-300 bg-amber-50 px-4 text-sm"
            >
              {sugestao}
            </button>
          ))}</div>
        </div>
      ) : null}

      {tipoTurno === "seguranca" ? (
        <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50 p-4 text-sm text-purple-950">
          <p>A conversa para aqui para o cuidado imediato.</p>
          <button
            type="button"
            onClick={() => {
              setHistorico([]);
              setSugestoes([]);
              setTipoTurno("orientacao");
              setAviso(null);
            }}
            className="rounded-full border border-purple-300 bg-white px-5 py-2 text-sm font-semibold"
          >
            Recomeçar outro cenário fictício
          </button>
        </div>
      ) : <div className="flex flex-col gap-2 sm:flex-row">
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={3}
          maxLength={1500}
          className="min-w-0 flex-1 rounded-xl border px-4 py-2 text-sm"
          aria-label="Prefere responder com suas palavras?"
          placeholder="Escreva sua resposta para a Ayla."
        />
        <div className="flex gap-2 sm:flex-col">
          <button
            onClick={enviar}
            disabled={pendente || !texto.trim()}
            className="rounded-full bg-brand-purple px-5 py-2 font-semibold text-white disabled:opacity-40"
          >
            {pendente ? "Ayla escrevendo…" : "Enviar"}
          </button>
          <button
            onClick={() => {
              setHistorico([]);
              setSugestoes([]);
              setTipoTurno("orientacao");
              setAviso(null);
            }}
            className="rounded-full border px-5 py-2 text-sm"
          >
            Recomeçar
          </button>
        </div>
      </div>}
      {aviso ? <p className="text-xs text-muted-foreground">{aviso}</p> : null}
    </div>
  );
}
