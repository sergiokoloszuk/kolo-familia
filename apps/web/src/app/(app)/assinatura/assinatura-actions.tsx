"use client";

import { useState, useTransition } from "react";
import { track } from "@/lib/analytics/track-client";
import { Button } from "@/components/ui/button";
import { abrirPortal } from "./actions";
import { DadosFiscaisForm } from "./dados-fiscais-form";

export function AssinaturaActions({
  status,
  temCustomerId,
  precoMensal = null,
  precoAnual = null,
  emailFiscalInicial = "",
  mostrarAnual = true,
  temAssinatura = false,
}: {
  status: string;
  temCustomerId: boolean;
  /** Valor já formatado (ex.: "R$ 54,90"). Entra no rótulo do botão pra a
   *  pessoa saber o que vai pagar ANTES de abrir o checkout — antes o botão
   *  dizia só "Assinar mensal" e o preço só aparecia na página de assinatura,
   *  que é inalcançável pra quem está no bloqueio. */
  precoMensal?: string | null;
  precoAnual?: string | null;
  emailFiscalInicial?: string;
  mostrarAnual?: boolean;
  temAssinatura?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [pendingAcao, setPendingAcao] = useState<string | null>(null);

  const [planoFiscal, setPlanoFiscal] = useState<"mensal" | "anual" | null>(null);

  function escolherPlano(plano: "mensal" | "anual") {
    setPlanoFiscal(plano);
    track("clicou_assinar", { tela: "assinatura", plano });
  }

  function portal() {
    setErro(null);
    setPendingAcao("portal");
    startTransition(async () => {
      const r = await abrirPortal();
      if (!r.ok) {
        setErro(traduzirErro(r.error));
        setPendingAcao(null);
        return;
      }
      window.location.assign(r.url);
    });
  }

  const podeAssinar = status !== "active" && !temAssinatura;
  const podeGerenciar = temCustomerId;

  return (
    <div className="flex flex-col gap-3">
      {erro && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </div>
      )}

      {podeAssinar && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => escolherPlano("mensal")} disabled={pending}>
            {precoMensal
                ? `Assinar mensal — ${precoMensal}/mês`
                : "Assinar mensal"}
          </Button>
          {mostrarAnual && <Button variant="outline" onClick={() => escolherPlano("anual")} disabled={pending}>
            {precoAnual
                ? `Assinar anual — ${precoAnual}/ano`
                : "Assinar anual (com desconto)"}
          </Button>}
        </div>
      )}

      {planoFiscal && (
        <DadosFiscaisForm plano={planoFiscal} emailFiscalInicial={emailFiscalInicial} />
      )}

      {podeGerenciar && (
        <div>
          <Button variant="outline" onClick={portal} disabled={pending}>
            {pendingAcao === "portal" ? "Abrindo..." : "Gerenciar assinatura"}
          </Button>
        </div>
      )}

      {!podeGerenciar && !podeAssinar && (
        <p className="text-xs text-muted-foreground">Sem ações disponíveis no momento.</p>
      )}
    </div>
  );
}

function traduzirErro(msg: string): string {
  if (msg.toLowerCase().includes("stripe_secret_key"))
    return "A chave do Stripe não está configurada no servidor.";
  if (msg.toLowerCase().includes("stripe_price_id"))
    return "Os preços do Stripe não estão configurados (PRICE_ID_MENSAL/ANUAL).";
  if (msg.toLowerCase().includes("não tem assinatura paga"))
    return "Você ainda não tem assinatura paga. Use 'Assinar' primeiro.";
  return msg;
}
