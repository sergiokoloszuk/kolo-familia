"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { RespostaMarkdown, limparRespostaKolo } from "@/components/resposta-markdown";
import { TEMAS_AYLA } from "@/lib/ayla/ayla-por-tema";
import {
  simularEspecialistaQA,
  type ResultadoEspecialistaQA,
  type TurnoEspecialistaQA,
} from "./actions";
import { CENARIOS_ESPECIALISTAS_QA } from "./cenarios";

type RespostaOk = Extract<ResultadoEspecialistaQA, { ok: true }>;

export function SimuladorEspecialistas() {
  const [cenarioId, setCenarioId] = useState(CENARIOS_ESPECIALISTAS_QA[0].id);
  const [temaKey, setTemaKey] = useState("comunicacao");
  const [mensagem, setMensagem] = useState("");
  const [turnos, setTurnos] = useState<Array<TurnoEspecialistaQA & { resultado: RespostaOk }>>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const cenario = CENARIOS_ESPECIALISTAS_QA.find((item) => item.id === cenarioId)!;

  function limparConversa(mudar: () => void) {
    mudar();
    setTurnos([]);
    setMensagem("");
    setErro(null);
  }

  function enviar(textoForcado?: string) {
    const texto = (textoForcado ?? mensagem).trim();
    if (!texto || pendente) return;
    iniciar(async () => {
      setErro(null);
      const resultado = await simularEspecialistaQA({
        cenarioId,
        temaKey,
        mensagem: texto,
        turnosAnteriores: turnos.map(({ mae, ayla }) => ({ mae, ayla })),
      });
      if (!resultado.ok) {
        setErro(resultado.error);
        return;
      }
      setTurnos((atuais) => [
        ...atuais,
        { mae: texto, ayla: resultado.texto, resultado },
      ]);
      setMensagem("");
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-3 rounded-2xl border border-brand-purple/15 bg-white p-5 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">Pessoa fictícia</span>
          <select
            value={cenarioId}
            onChange={(event) => limparConversa(() => setCenarioId(event.target.value))}
            className="rounded-xl border bg-background px-3 py-2"
          >
            {CENARIOS_ESPECIALISTAS_QA.map((item) => (
              <option value={item.id} key={item.id}>
                {item.cuidador.nome} e {item.membro.nome} · {item.membro.idade} anos
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">Especialista real</span>
          <select
            value={temaKey}
            onChange={(event) => limparConversa(() => setTemaKey(event.target.value))}
            className="rounded-xl border bg-background px-3 py-2"
          >
            {TEMAS_AYLA.map((tema) => (
              <option value={tema.key} key={tema.key}>{tema.nome}</option>
            ))}
          </select>
        </label>
        <div className="rounded-xl bg-kolo-lilas-bg-2/50 p-4 text-sm md:col-span-2">
          <p><strong>Contexto que a Ayla recebe:</strong> {cenario.membro.essencial}</p>
          <p className="mt-2 text-xs text-muted-foreground">{cenario.membro.perfil}</p>
        </div>
      </section>

      {turnos.map((turno, indice) => (
        <section key={indice} className="flex flex-col gap-3">
          <div className="ml-auto max-w-3xl rounded-2xl rounded-br-sm bg-brand-purple px-5 py-3 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">
              {turno.resultado.cenario} · turno {indice + 1}
            </p>
            <p className="mt-1 whitespace-pre-wrap">{turno.mae}</p>
          </div>
          <div className="max-w-4xl rounded-2xl rounded-tl-sm border bg-white p-6 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple">Ayla</span>
            <RespostaMarkdown
              texto={limparRespostaKolo(turno.ayla)}
              className="mt-3 flex flex-col gap-4 text-base"
            />
          </div>
          {turno.resultado.opcoes.length ? (
            <div className="rounded-2xl border border-brand-yellow bg-amber-50 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-amber-900">
                O que você quer aprofundar?
              </p>
              <div className="flex flex-wrap gap-2">
                {turno.resultado.opcoes.map((opcao) => (
                  <button
                    key={opcao}
                    type="button"
                    disabled={pendente || indice !== turnos.length - 1}
                    onClick={() => enviar(opcao)}
                    className="rounded-full border border-amber-400 bg-white px-4 py-2 text-sm font-medium text-amber-950 transition hover:bg-brand-yellow disabled:opacity-50"
                  >
                    {opcao}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <details className="rounded-xl border bg-muted/30 px-4 py-3 text-xs">
            <summary className="cursor-pointer font-semibold">Prova do caminho executado</summary>
            <dl className="mt-3 grid gap-2 sm:grid-cols-3">
              <Metrica nome="Skill" valor={turno.resultado.skill} />
              <Metrica nome="Modelo" valor={`${turno.resultado.provider} · ${turno.resultado.modelo}`} />
              <Metrica nome="Tentativas" valor={String(turno.resultado.tentativas)} />
              <Metrica nome="Reformulada pela v5" valor={turno.resultado.reformulada ? "sim" : "não"} />
              <Metrica nome="Tokens" valor={`${turno.resultado.tokensEntrada} entrada · ${turno.resultado.tokensSaida} saída`} />
              <Metrica nome="Tempo do modelo" valor={`${(turno.resultado.msModelo / 1000).toFixed(1)} s`} />
            </dl>
            <p className="mt-3 font-semibold">Boas práticas recuperadas</p>
            <ul className="mt-1 list-disc pl-5">
              {turno.resultado.boasPraticas.map((bp) => <li key={bp.id}>{bp.titulo}</li>)}
            </ul>
          </details>
        </section>
      ))}

      <section className="rounded-2xl border bg-white p-5">
        <label className="flex flex-col gap-2">
          <span className="font-semibold">O que a pessoa responsável diria?</span>
          <textarea
            value={mensagem}
            onChange={(event) => setMensagem(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === "Enter") enviar();
            }}
            maxLength={4_000}
            placeholder="Ex.: Eu só queria que ela obedecesse logo na hora do banho…"
            className="min-h-28 rounded-xl border bg-background p-3"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={() => enviar()} disabled={pendente || !mensagem.trim()}>
            {pendente ? "Ayla está pensando…" : turnos.length ? "Continuar conversa" : "Testar especialista"}
          </Button>
          {turnos.length ? <Button variant="ghost" onClick={() => limparConversa(() => {})}>Nova conversa</Button> : null}
          <span className="text-xs text-muted-foreground">Ctrl + Enter também envia.</span>
        </div>
        {erro ? <p role="alert" className="mt-3 text-sm text-red-700">{erro}</p> : null}
      </section>
    </div>
  );
}

function Metrica({ nome, valor }: { nome: string; valor: string }) {
  return <div><dt className="text-muted-foreground">{nome}</dt><dd className="font-medium">{valor}</dd></div>;
}
