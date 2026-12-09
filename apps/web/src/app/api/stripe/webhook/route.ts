import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe/client";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { logEvent, logServerError } from "@/lib/log";
import { talvezReceberComoAssinante } from "@/lib/assinatura/boas-vindas";
import {
  mapStripeStatus,
  isoFromUnix,
  getSubPeriodEnd,
  forcaDaEvidencia,
} from "@/lib/stripe/status";
import {
  conferirEscrita,
  gravarAcessoDaFamilia,
  exigirFamiliaResolvida,
  avisarFamiliaNaoResolvida,
} from "@/lib/stripe/acesso";
import { BLACK_FRIDAY_2026 } from "@/lib/billing/black-friday-2026";
import { trackEventServer } from "@/lib/analytics/track";

/**
 * Webhook do Stripe — recebe eventos de assinatura e atualiza
 * subscription_accesses. Usa service role pra bypassar RLS, já que o
 * Stripe não tem sessão de usuário.
 *
 * Eventos tratados (PRD §5.2):
 *   - checkout.session.completed       → primeira ativação
 *   - customer.subscription.created    → reforço (idempotente com o anterior)
 *   - customer.subscription.updated    → mudanças de plano, cancel scheduled
 *   - customer.subscription.deleted    → status=canceled
 *   - invoice.payment_succeeded        → status=active, atualiza period_end
 *   - invoice.payment_failed           → status=past_due
 *
 * DUAS REGRAS GOVERNAM TUDO AQUI:
 *
 * 1. **Escrita crítica é conferida** (`conferirEscrita`, §7 do protocolo). O
 *    cliente Supabase devolve o erro em vez de lançar; sem conferir, a falha
 *    vira 2xx e o Stripe nunca reenvia.
 * 2. **Autoridade da evidência** (`forcaDaEvidencia`). Quem decide sobre acesso
 *    é a força do que o Stripe afirma, não o último evento que escreveu.
 *    Evidência neutra (`incomplete`) atualiza vínculos e NÃO mexe no status.
 *
 * Configurar no Stripe Dashboard → Developers → Webhooks com a URL
 * https://seu-dominio/api/stripe/webhook e o STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing signature" }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[stripe webhook] STRIPE_WEBHOOK_SECRET não configurado");
    return NextResponse.json({ error: "webhook secret missing" }, { status: 500 });
  }

  const body = await request.text();

  const stripe = getStripeClient();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    console.error(`[stripe webhook] verificação falhou: ${message}`);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const admin = createServiceRoleClient();

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await onCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session,
          admin,
          stripe,
          event,
        );
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await onSubscriptionChanged(event.data.object as Stripe.Subscription, admin, event);
        break;
      case "customer.subscription.deleted":
        await onSubscriptionDeleted(event.data.object as Stripe.Subscription, admin, event);
        break;
      case "invoice.payment_succeeded":
        await onInvoiceSucceeded(event.data.object as Stripe.Invoice, admin, stripe, event);
        break;
      case "invoice.payment_failed":
        await onInvoiceFailed(event.data.object as Stripe.Invoice, admin, event);
        break;
      default:
        // Não-tratado, mas reconhecido. Stripe espera 2xx pra parar de retentar.
        break;
    }

    // Auditoria — registra todos os eventos relevantes em assinaturas
    await registrarEvento(event, admin);
  } catch (err) {
    await logServerError("stripe_webhook", err, {
      payload: { event_type: event.type, event_id: event.id },
    });
    const message = err instanceof Error ? err.message : "unknown";
    // 500 faz Stripe retentar. Útil pra falhas transitórias — e agora também
    // pra falha de persistência, que antes terminava como sucesso.
    return NextResponse.json({ error: message }, { status: 500 });
  }

  await logEvent({
    kind: "stripe_webhook",
    severity: "info",
    message: `processed ${event.type}`,
    payload: { event_type: event.type, event_id: event.id },
  });
  return NextResponse.json({ received: true });
}

// ---------- handlers ----------

type AdminClient = ReturnType<typeof createServiceRoleClient>;

async function onCheckoutSessionCompleted(
  session: Stripe.Checkout.Session,
  admin: AdminClient,
  stripe: Stripe,
  event: Stripe.Event,
) {
  // Evento de DINHEIRO: sem família resolvível, falha visível. Antes era um
  // `console.warn` + `return` — pagamento entrava e ninguém ficava sabendo.
  const familyId = await exigirFamiliaResolvida(
    pickFamilyId(session.metadata, session.client_reference_id),
    { kind: "stripe_checkout_sem_familia", eventId: event.id, eventType: event.type },
  );

  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id ?? null;

  let currentPeriodEnd: string | null = null;
  let subscription: Stripe.Subscription | null = null;
  if (subscriptionId) {
    subscription = await stripe.subscriptions.retrieve(subscriptionId);
    currentPeriodEnd = isoFromUnix(getSubPeriodEnd(subscription));
  }

  const blackFriday = session.metadata?.campanha === BLACK_FRIDAY_2026.chave;
  if (blackFriday) {
    const { data: participacao, error: participacaoError } = await admin
      .from("black_friday_2026_participacoes")
      .select("family_account_id, checkout_expira_em")
      .eq("family_account_id", familyId)
      .eq("checkout_session_id", session.id)
      .maybeSingle();
    if (participacaoError || !participacao) {
      throw participacaoError ?? new Error("BF2026_CHECKOUT_NAO_REGISTRADO");
    }
  }

  // Sessão concluída SEM pagamento (fluxo assíncrono ainda pendente) não
  // concede acesso — quem concede é o `async_payment_succeeded` ou o
  // `invoice.payment_succeeded` que vêm depois. Grava só o vínculo.
  // `no_payment_required` NÃO é dinheiro: é o status normal de checkout com
  // Trial. Só a campanha BF registrada abaixo pode transformar isso em acesso.
  const pago = session.payment_status === "paid";
  const emTrialPromocional = blackFriday && subscription?.status === "trialing";

  const patch: Record<string, unknown> = {
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    current_period_end: currentPeriodEnd,
    cancel_at_period_end: false,
  };
  if (emTrialPromocional) {
    patch.status = "trialing";
    patch.trial_ends_at = isoFromUnix(subscription?.trial_end ?? null);
  } else if (pago) {
    patch.status = "active";
    // Regularizou pagando de novo → limpa o carimbo de dunning, senão a linha
    // fica active com carimbo antigo e o cron de exclusão pode encontrá-la
    // depois de um cancelamento futuro.
    patch.pagamento_falhou_em = null;
  }

  // Família da jornada sem teste chega aqui SEM linha — ver
  // `gravarAcessoDaFamilia`.
  await gravarAcessoDaFamilia(
    admin,
    familyId,
    patch,
    {
      kind: "stripe_checkout_completed",
      familyId,
      eventId: event.id,
      eventType: event.type,
      decisao: pago ? "concede" : "vinculo",
      campos: Object.keys(patch),
      stripeStatus: session.payment_status ?? null,
    },
  );

  if (blackFriday) {
    const concluidoEm = new Date(event.created * 1000).toISOString();
    await conferirEscrita(
      admin
        .from("black_friday_2026_participacoes")
        .update({ checkout_concluido_em: concluidoEm, convertido_em: concluidoEm })
        .eq("family_account_id", familyId)
        .eq("checkout_session_id", session.id)
        .select("family_account_id"),
      {
        kind: "black_friday_checkout_concluido",
        familyId,
        eventId: event.id,
        eventType: event.type,
        decisao: emTrialPromocional ? "preserva_trial" : "converte",
        campos: ["checkout_concluido_em", "convertido_em"],
      },
    );
  }

  // FUNIL (29/11/2026): "acesso liberado" para o dashboard, ao lado do
  // `checkout_iniciado`. Só depois da escrita conferida. O Stripe reenvia
  // eventos: conte por `stripe_event_id` ou por família, nunca por linha.
  if (pago || emTrialPromocional) {
    await trackEventServer(admin, {
      familyId,
      evento: "acesso_liberado",
      detalhe: {
        stripe_event_id: event.id,
        status: emTrialPromocional ? "trialing" : "active",
        black_friday_2026: blackFriday,
      },
    });
  }

  // ⚠️ A AYLA RECEBE A FAMÍLIA — 27/08/2026. Depois da escrita CONFERIDA, e
  // nunca antes: mandar a mensagem sobre uma escrita que não pegou seria dizer
  // "sua assinatura já está ativa" para quem continua bloqueada.
  //
  // A função é segura de chamar sempre: ela mesma confere se está `active` e
  // se a família já foi recebida alguma vez. Não existe regra aqui — a regra
  // mora num lugar só, e o reconciliador chama a MESMA.
  if (pago && !emTrialPromocional) await talvezReceberComoAssinante(admin, familyId);
}

async function onSubscriptionChanged(
  sub: Stripe.Subscription,
  admin: AdminClient,
  event: Stripe.Event,
) {
  const familyId = pickFamilyId(sub.metadata);
  if (!familyId) {
    // Ciclo de vida, não dinheiro: retry não faria a metadata aparecer.
    // Fica observável e o processamento segue.
    await avisarFamiliaNaoResolvida({
      kind: "stripe_subscription_sem_familia",
      eventId: event.id,
      eventType: event.type,
    });
    return;
  }

  const forca = forcaDaEvidencia(sub.status);
  const patch: Record<string, unknown> = {
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    current_period_end: isoFromUnix(getSubPeriodEnd(sub)),
    cancel_at_period_end: sub.cancel_at_period_end,
  };

  const { data: atual } = await admin
    .from("subscription_accesses")
    .select("status")
    .eq("family_account_id", familyId)
    .maybeSingle();
  const statusAnterior = (atual?.status as string | null) ?? null;

  let decisao = "vinculo";
  const statusMapeado = mapStripeStatus(sub.status);
  if (forca === "paga" && statusMapeado === "trialing" && statusAnterior === "active") {
    // `trialing` é evidência positiva, mas MAIS FRACA que `active`: trocar um
    // pelo outro tiraria o acesso de quem pagou, porque o trial interno vale
    // até `trial_ends_at` — que pode estar no passado. Mantém.
    decisao = "mantem";
  } else if (forca === "paga") {
    patch.status = statusMapeado;
    if (patch.status === "active") patch.pagamento_falhou_em = null;
    decisao = "concede";
  } else if (forca === "negativa" && statusAnterior !== "active") {
    patch.status = statusMapeado;
    decisao = "remove";
  } else if (forca === "negativa") {
    // Sincronização de ciclo de vida NÃO rebaixa quem já tem evidência
    // positiva aplicada. Quem tira o acesso de um pagante é o
    // `invoice.payment_failed` (que carimba a falha e abre a graça) ou o
    // `subscription.deleted` — os dois têm autoridade total logo abaixo.
    decisao = "mantem";
  }
  // forca === "neutra" → decisao segue "vinculo": grava os ids e o período,
  // não toca no status. É aqui que a classe Rochelle morre.

  await gravarAcessoDaFamilia(
    admin,
    familyId,
    patch,
    {
      kind: "stripe_subscription_changed",
      familyId,
      eventId: event.id,
      eventType: event.type,
      decisao,
      campos: Object.keys(patch),
      statusAnterior,
      stripeStatus: sub.status,
    },
  );

}

async function onSubscriptionDeleted(
  sub: Stripe.Subscription,
  admin: AdminClient,
  event: Stripe.Event,
) {
  const familyId = pickFamilyId(sub.metadata);
  if (!familyId) {
    await avisarFamiliaNaoResolvida({
      kind: "stripe_subscription_sem_familia",
      eventId: event.id,
      eventType: event.type,
    });
    return;
  }

  // Na Black Friday a assinatura pode ser criada ainda durante os 15 dias
  // gratuitos. Se a família cancelar antes da primeira cobrança, o Stripe
  // apaga a assinatura — mas isso não pode apagar os dias gratuitos que ela
  // já ganhou. A participação registrada no banco é a fonte dessa data.
  if (sub.metadata?.campanha === BLACK_FRIDAY_2026.chave) {
    const { data: participacao, error: participacaoError } = await admin
      .from("black_friday_2026_participacoes")
      .select("trial_fim_em")
      .eq("family_account_id", familyId)
      .maybeSingle();
    if (participacaoError) throw participacaoError;

    const trialFim = participacao?.trial_fim_em as string | null | undefined;
    if (trialFim && new Date(trialFim).getTime() > Date.now()) {
      const patch = {
        status: "trialing",
        trial_ends_at: trialFim,
        stripe_subscription_id: null,
        current_period_end: null,
        cancel_at_period_end: false,
      };
      await conferirEscrita(
        admin
          .from("subscription_accesses")
          .update(patch)
          .eq("family_account_id", familyId)
          .select("family_account_id"),
        {
          kind: "stripe_subscription_deleted_trial_black_friday_preservado",
          familyId,
          eventId: event.id,
          eventType: event.type,
          decisao: "preserva_trial",
          campos: Object.keys(patch),
          stripeStatus: sub.status,
        },
      );
      return;
    }
  }

  // Cancelamento real: autoridade total, rebaixa inclusive quem está active.
  await conferirEscrita(
    admin
      .from("subscription_accesses")
      .update({ status: "canceled", cancel_at_period_end: false })
      .eq("family_account_id", familyId)
      .select("family_account_id"),
    {
      kind: "stripe_subscription_deleted",
      familyId,
      eventId: event.id,
      eventType: event.type,
      decisao: "remove",
      campos: ["status", "cancel_at_period_end"],
      stripeStatus: sub.status,
    },
  );
}

async function onInvoiceSucceeded(
  invoice: Stripe.Invoice,
  admin: AdminClient,
  stripe: Stripe,
  event: Stripe.Event,
) {
  // A abertura de uma assinatura com trial gera uma Invoice "paga" de R$ 0.
  // Ela não é evidência de dinheiro: não ativa a conta e não entra na fila de
  // nota fiscal. O checkout/subscription.updated preservam o trial e o vínculo.
  if (invoice.amount_paid <= 0) {
    await logEvent({
      kind: "stripe_invoice_sem_valor_ignorada",
      severity: "info",
      persistir: true,
      message: "Invoice sem valor pago não ativa acesso nem gera alerta fiscal",
      payload: {
        event_id: event.id,
        invoice_id: invoice.id,
        amount_paid: invoice.amount_paid,
      },
    });
    return;
  }
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  // Evento de DINHEIRO: sem família resolvível, falha visível.
  const familyId = await exigirFamiliaResolvida(pickFamilyId(sub.metadata), {
    kind: "stripe_invoice_sem_familia",
    eventId: event.id,
    eventType: event.type,
  });
  await gravarAcessoDaFamilia(
    admin,
    familyId,
    {
      status: "active",
      current_period_end: isoFromUnix(getSubPeriodEnd(sub)),
      pagamento_falhou_em: null, // regularizou → limpa o carimbo (não apaga dados)
    },
    {
      kind: "stripe_invoice_succeeded",
      familyId,
      eventId: event.id,
      eventType: event.type,
      decisao: "concede",
      campos: ["status", "current_period_end", "pagamento_falhou_em"],
      stripeStatus: sub.status,
    },
  );

  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const { error: alertaError } = await admin.from("fiscal_alertas").upsert(
    {
      stripe_invoice_id: invoice.id,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscriptionId,
      family_account_id: familyId,
      status: "pendente",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_invoice_id", ignoreDuplicates: true },
  );
  // Escrita crítica: sem a pendência, uma cobrança paga some da emissão.
  // Falhar faz o Stripe reenviar o evento idempotente.
  if (alertaError) throw alertaError;

  // FUNIL: "pagou" = fatura com valor efetivamente paga (a primeira e as
  // renovações; `billing_reason` separa as duas no dashboard).
  await trackEventServer(admin, {
    familyId,
    evento: "pagamento_confirmado",
    detalhe: {
      stripe_event_id: event.id,
      invoice_id: invoice.id,
      valor_centavos: invoice.amount_paid,
      billing_reason: invoice.billing_reason ?? null,
    },
  });
}

async function onInvoiceFailed(
  invoice: Stripe.Invoice,
  admin: AdminClient,
  event: Stripe.Event,
) {
  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  if (!customerId) return;
  // Evidência negativa REAL — dunning. Casa por cliente porque a fatura não
  // carrega a metadata da família. Zero linhas aqui significa cliente do
  // Stripe sem linha na Kolo (conta já excluída, por exemplo): fica
  // registrado, mas não adianta o Stripe retentar — por isso não lança.
  await conferirEscrita(
    admin
      .from("subscription_accesses")
      .update({ status: "past_due" })
      .eq("stripe_customer_id", customerId)
      .select("family_account_id"),
    {
      kind: "stripe_invoice_failed",
      eventId: event.id,
      eventType: event.type,
      decisao: "remove",
      campos: ["status"],
      exigirLinha: false,
    },
  );
  // Carimba a 1ª falha (só se ainda não houver) — inicia a contagem dos 7 dias
  // de graça/retenção. Não sobrescreve numa 2ª retentativa que também falha —
  // e por isso zero linhas aqui é resultado esperado, não falha.
  await conferirEscrita(
    admin
      .from("subscription_accesses")
      .update({ pagamento_falhou_em: new Date().toISOString() })
      .eq("stripe_customer_id", customerId)
      .is("pagamento_falhou_em", null)
      .select("family_account_id"),
    {
      kind: "stripe_invoice_failed_carimbo",
      eventId: event.id,
      eventType: event.type,
      decisao: "remove",
      campos: ["pagamento_falhou_em"],
      exigirLinha: false,
    },
  );
}

async function registrarEvento(event: Stripe.Event, admin: AdminClient) {
  // Tenta extrair family_account_id; se não conseguir, ainda registra
  // (legítimos eventos como customer.created não têm esse vínculo).
  const obj = event.data.object as { metadata?: Record<string, string> | null };
  const familyId = pickFamilyId(obj.metadata ?? null);
  if (!familyId) return;
  // `stripe_event_id` é UNIQUE: o reenvio do mesmo evento bate na constraint e
  // é tratado como replay, não como falha.
  await conferirEscrita(
    admin
      .from("assinaturas")
      .insert({
        family_account_id: familyId,
        stripe_event_id: event.id,
        evento: event.type,
        payload: event as unknown as Record<string, unknown>,
      })
      .select("id"),
    {
      kind: "stripe_evento_registrado",
      familyId,
      eventId: event.id,
      eventType: event.type,
      exigirLinha: false,
      tolerarDuplicata: true,
    },
  );
}

// ---------- helpers ----------

function pickFamilyId(
  metadata: Stripe.Metadata | null | undefined,
  clientReferenceId?: string | null,
): string | null {
  if (metadata && typeof metadata.family_account_id === "string") {
    return metadata.family_account_id;
  }
  return clientReferenceId ?? null;
}

function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  // Stripe API: subscription pode vir como string ou objeto, dependendo da
  // versão.
  const sub = (invoice as unknown as { subscription?: string | { id: string } }).subscription;
  if (typeof sub === "string") return sub;
  if (sub && typeof sub === "object" && "id" in sub) return sub.id;
  return null;
}
