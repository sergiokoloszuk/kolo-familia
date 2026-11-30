"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { rodarProvaVoz, type ResultadoProva } from "./actions";
import type { ItemProva } from "@/lib/qualidade/prova-voz";

const PROVAS = ["Compreensao", "Transformacao", "Comunicacao", "Viabilidade", "Continuidade"] as const;

function Transcricao({ itens }: { itens: ItemProva[] }) {
  const casos = [...new Set(itens.map((item) => item.caso))];
  return (
    <div className="flex flex-col gap-6">
      {casos.map((caso) => (
        <section key={caso} className="rounded-xl border border-kolo-linha bg-white p-4">
          <h2 className="font-heading text-lg">{caso}</h2>
          {itens.filter((item) => item.caso === caso).map((item, indice) => (
            <article key={`${item.modo}-${indice}`} className="mt-4 border-t border-kolo-linha pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.modo} · {item.perfil}</p>
              <p className="mt-2 text-sm"><b>Mãe:</b> {item.mae}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm"><b>Ayla:</b> {item.ayla}</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                {PROVAS.map((nome) => (
                  <li key={nome} className={item.provas[nome] ? "text-emerald-700" : "text-destructive"}>
                    {nome}: {item.provas[nome] ? "sim" : "não"}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

export function ProvaVozClient({ permitido }: { permitido: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<ResultadoProva | null>(null);

  function rodar() {
    if (!permitido || pending) return;
    startTransition(async () => {
      const resposta = await rodarProvaVoz();
      setResultado(resposta);
      if (resposta.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Button type="button" disabled={!permitido || pending} onClick={rodar}>
        {pending ? "Rodando a prova no Preview…" : "Rodar a prova"}
      </Button>
      <p className="text-sm text-muted-foreground">
        Uma execução faz no máximo 24 chamadas ao modelo já configurado neste Preview. O dia para em 48 chamadas ou US$ 3. Não envia WhatsApp, e-mail nem cobrança. A chave não aparece aqui.
      </p>
      {resultado && !resultado.ok && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{resultado.error}</p>
      )}
      {resultado?.ok && (
        <p className="text-sm">
          {resultado.gravados} registros gravados no banco QA, origem {`prova-voz-preview`}, custo desta execução US$ {resultado.custoUsd.toFixed(4)}.
          {resultado.interrompido ? ` ${resultado.interrompido}` : ""}
        </p>
      )}
      {resultado && resultado.itens.length > 0 && <Transcricao itens={resultado.itens} />}
    </div>
  );
}
