import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { avaliarConversa, type ConversaParaAvaliar, type TurnoQualidade } from "./qualidade-conversa";
import { familiasInternas } from "@/lib/analytics/internos";
import { telefoneQaIlimitado } from "@/lib/demo/qa";
import { pagamentoLiberaOnboarding } from "@/lib/auth/onboarding-access";
import {
  CHAVE_POLITICA_TRIAL,
  blackFridayEncerrada,
  politicaTrialDefinitivaConfirmada,
} from "@/lib/billing/travas-sem-trial";
import { CHAVE_ESTADO_BLACK_FRIDAY } from "@/lib/billing/estado-black-friday";

type Linha = Record<string, unknown>;
type EstadoSecao<T> = { ok: true; valor: T } | { ok: false };

export type SnapshotRelatorioOperacional = {
  janelaInicio: string;
  entradas: EstadoSecao<{
    loginsCriados: number; demonstracoesIniciadas: number;
    vindosNovaLanding: number; outrasOrigens: number; origemNaoIdentificada: number;
    aguardandoPagamento: number; checkoutIniciado: number;
    pagaramAguardandoOnboarding: number; onboardingEmAndamento: number;
    onboardingConcluido: number; onboardingSemPagamento: number;
    onboardingConcluidoSemPagamento: number;
    paradasOnboardingSemPagamento: Record<string, number>;
    boasVindasSemPagamento: number; respostasAylaSemPagamento: number;
  }>;
  conversas: EstadoSecao<{
    demo: number; demoConcluidas: number; web: number; whatsapp: number;
    falhasRegra: number; avaliacoesNegativas: number;
  }>;
  avaliacoes: EstadoSecao<{
    especialistaTotal: number; especialistaPositivas: number; especialistaAjuste: number;
    demoAlta: number; demoMedia: number; demoBaixa: number; reclamacoes: number;
  }>;
  pagamentos: EstadoSecao<{
    novosPagantes: number; ativas: number; ativasOitoDias: number; cancelamentos: number;
    falhasPagamento: number; reembolsosRegistrados: number; chargebacksRegistrados: number;
    pessoasComPagamento: number; receitaCentavos: number; receitaCompleta: boolean;
  }>;
  trial: EstadoSecao<{
    politicaDefinitivaConfirmada: boolean;
    blackFridayEncerrada: boolean;
    politicaTrial: string;
    blackFridayEstado: string;
    novosTrials24h: number;
    trialsVigentes: number;
  }>;
  operacao: EstadoSecao<{
    erros: number;
    alertas: number;
    alertasPorTipo: Array<{ tipo: string; total: number }>;
    registrosPorTipo: Array<{ tipo: string; total: number }>;
  }>;
};

/** Warns que existem só para persistir rastro. Não são falha operacional. */
export const KINDS_REGISTRO_OPERACIONAL = new Set([
  "reconciliacao_pulso",
  "ayla_inbound_desconhecido",
  "ayla_desconhecido_respondido",
]);

const ROTULOS_OPERACIONAIS: Record<string, string> = {
  reconciliacao_pulso: "pulso da reconciliação de assinaturas",
  ayla_inbound_desconhecido: "mensagem de número sem cadastro",
  ayla_desconhecido_respondido: "convite enviado a número sem cadastro",
  reconciliacao_alerta_operacional: "família com vínculo no Stripe sem acesso resolvido",
  reconciliacao_divergencia: "divergência de assinatura encontrada ou corrigida",
  ayla_fronteira_regenerou: "resposta da Ayla regenerada por regra de segurança",
  ayla_brincadeira_estrutura_incompleta: "brincadeira da Ayla com estrutura incompleta",
  ayla_forma_disparo: "forma da resposta da Ayla fora do combinado",
  aprendizado_pos_resposta_falhou: "aprendizado depois da resposta falhou",
  resposta_residuo_escrita: "resposta da Ayla com resíduo de escrita",
  historia_objetivo_fallback: "botões de história caíram no texto simples",
  aprofundamento_fallback: "botões de aprofundamento caíram no texto simples",
  otp_falhou: "código de WhatsApp incorreto",
  trial_encerrado_numero_repetido: "teste antigo encerrado por número repetido",
  extrator_sombra_falhou: "medição sombra do extrator falhou",
  imagem_modelo_fallback: "geração de imagem usou modelo reserva",
  demo_limite_global: "freio global de códigos da demonstração",
  demo_emergencia_atual: "demonstração interrompida por urgência",
  demo_resumo_rejeitado: "resumo da demonstração rejeitado",
  bia_recuperacao_falhou: "recuperação da BIA falhou",
  plano_refazer_sem_desafio: "plano incompleto sem desafio para refazer",
  plano_refazer_falhou: "nova tentativa de plano incompleto falhou",
  conta_exclusao_agendada: "exclusão de conta agendada",
  conta_excluida: "conta excluída a pedido",
  conta_excluida_dunning: "conta excluída após falha de pagamento",
  conta_excluida_retencao: "conta excluída pela regra de retenção",
};

type Enviar = (p: { phoneE164: string; texto: string }) => Promise<{ messageId: string | null }>;

const DIA = 86_400_000;

function dataBRT(d: Date): string {
  return d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

function horaBRT(d: Date): string {
  return d.toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

function uuidDeterministico(chave: string): string {
  const h = createHash("sha256").update(chave).digest("hex").slice(0, 32).split("");
  h[12] = "4";
  h[16] = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  const s = h.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}

function codigoSeguroDoErro(erro: unknown): string {
  if (!(erro instanceof Error)) return "provider_error";
  const http = erro.message.match(/Z-API\s+(\d{3})/i)?.[1];
  if (http) return `zapi_http_${http}`;
  if (/timeout|timed out|abort/i.test(erro.message)) return "provider_timeout";
  return "provider_error";
}

function podeRepetirFalhaDefinitiva(kind: unknown, payload: unknown): boolean {
  if (kind !== "relatorio_operacional_falhou" || !payload || typeof payload !== "object") return false;
  return /^zapi_http_\d{3}$/.test(String((payload as Linha).erro ?? ""));
}

async function ler<T extends Linha>(consulta: PromiseLike<{ data: T[] | null; error: { message?: string } | null }>): Promise<T[]> {
  const { data, error } = await consulta;
  if (error) throw new Error("consulta operacional falhou");
  return data ?? [];
}

function gruposQualidade(
  linhas: Linha[],
  params: { canal: ConversaParaAvaliar["canal"]; id: (l: Linha) => string; papel: (l: Linha) => "mae" | "ayla"; texto: (l: Linha) => string; skills?: (l: Linha) => string[] | null },
): ConversaParaAvaliar[] {
  const grupos = new Map<string, TurnoQualidade[]>();
  for (const linha of [...linhas].reverse()) {
    const id = params.id(linha);
    const turnos = grupos.get(id) ?? [];
    turnos.push({ papel: params.papel(linha), texto: params.texto(linha), skills: params.skills?.(linha) });
    grupos.set(id, turnos);
  }
  return [...grupos.entries()].map(([id, turnos]) => ({ id, canal: params.canal, turnos }));
}

function idsSkills(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.flatMap((item) => {
    if (typeof item === "string" && item.trim()) return [item.trim()];
    if (!item || typeof item !== "object") return [];
    const r = item as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id : typeof r.name === "string" ? r.name : null;
    return id?.trim() ? [id.trim()] : [];
  });
}

async function coletarEntradas(admin: SupabaseClient, desde: string, internas: Set<string>) {
  try {
    const [contas, demos, acessos, eventos, mensagens] = await Promise.all([
      ler(admin.from("family_accounts").select(
        "id,created_at,utm_source,utm_campaign,onboarding_step,onboarding_completed",
      ).gte("created_at", desde)),
      ler(admin.from("demonstracoes_ayla").select("id,is_qa,iniciada_em").gte("iniciada_em", desde)),
      ler(admin.from("subscription_accesses").select(
        "family_account_id,status,trial_ends_at,cortesia,cortesia_ate,pagamento_falhou_em,stripe_subscription_id",
      )),
      ler(admin.from("user_events").select("family_account_id,evento,created_at")
        .in("evento", ["checkout_iniciado", "pagamento_confirmado"]).gte("created_at", desde)),
      ler(admin.from("ayla_messages").select("family_account_id,direcao,tipo,created_at")
        .eq("direcao", "outbound").gte("created_at", desde)),
    ]);

    const novas = contas.filter((c) => !internas.has(String(c.id)));
    const acessoPorFamilia = new Map(
      acessos.map((a) => [String(a.family_account_id), a]),
    );
    const checkoutIds = new Set(
      eventos.filter((e) => e.evento === "checkout_iniciado")
        .map((e) => String(e.family_account_id)),
    );

    let aguardandoPagamento = 0;
    let checkoutIniciado = 0;
    let pagaramAguardandoOnboarding = 0;
    let onboardingEmAndamento = 0;
    let onboardingConcluido = 0;
    let onboardingSemPagamento = 0;
    let onboardingConcluidoSemPagamento = 0;
    const paradasOnboardingSemPagamento: Record<string, number> = {};
    const semPagamento = new Set<string>();

    for (const conta of novas) {
      const id = String(conta.id);
      const pagou = pagamentoLiberaOnboarding(acessoPorFamilia.get(id));
      const passo = typeof conta.onboarding_step === "number" ? conta.onboarding_step : 1;
      const concluiu = conta.onboarding_completed === true;

      if (pagou) {
        if (concluiu) onboardingConcluido++;
        else if (passo > 1) onboardingEmAndamento++;
        else pagaramAguardandoOnboarding++;
        continue;
      }

      semPagamento.add(id);
      if (concluiu || passo > 1) {
        onboardingSemPagamento++;
        if (concluiu) onboardingConcluidoSemPagamento++;
        const chave = concluiu ? "concluido" : `passo_${passo}`;
        paradasOnboardingSemPagamento[chave] =
          (paradasOnboardingSemPagamento[chave] ?? 0) + 1;
      } else if (checkoutIds.has(id)) {
        checkoutIniciado++;
      } else {
        aguardandoPagamento++;
      }
    }

    const boasVindasSemPagamento = new Set<string>();
    const respostasAylaSemPagamento = new Set<string>();
    const permitidasSemPagamento = new Set(["assinatura_nudge", "seguranca"]);
    for (const mensagem of mensagens) {
      const id = String(mensagem.family_account_id ?? "");
      if (!semPagamento.has(id)) continue;
      const tipo = typeof mensagem.tipo === "string" ? mensagem.tipo : "";
      if (tipo === "boas_vindas") boasVindasSemPagamento.add(id);
      else if (!permitidasSemPagamento.has(tipo)) respostasAylaSemPagamento.add(id);
    }

    const vindosNovaLanding = novas.filter((c) => c.utm_source === "nova_home").length;
    const origemNaoIdentificada = novas.filter((c) => !String(c.utm_source ?? "").trim()).length;
    return { ok: true, valor: {
      loginsCriados: novas.length,
      demonstracoesIniciadas: demos.filter((d) => d.is_qa !== true && Boolean(d.iniciada_em)).length,
      vindosNovaLanding,
      outrasOrigens: novas.length - vindosNovaLanding - origemNaoIdentificada,
      origemNaoIdentificada,
      aguardandoPagamento,
      checkoutIniciado,
      pagaramAguardandoOnboarding,
      onboardingEmAndamento,
      onboardingConcluido,
      onboardingSemPagamento,
      onboardingConcluidoSemPagamento,
      paradasOnboardingSemPagamento,
      boasVindasSemPagamento: boasVindasSemPagamento.size,
      respostasAylaSemPagamento: respostasAylaSemPagamento.size,
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

async function coletarConversas(admin: SupabaseClient, desde: string, internas: Set<string>) {
  try {
    const [demos, demoMsgs, webMsgs, waMsgs] = await Promise.all([
      ler(admin.from("demonstracoes_ayla").select("id,telefone_e164,is_qa,status,encerrada_em").not("verificado_em", "is", null)),
      ler(admin.from("demonstracao_mensagens").select("demonstracao_id,papel,texto,created_at").gte("created_at", desde).order("created_at")),
      ler(admin.from("mensagens_skill").select("conversa_id,family_account_id,papel,conteudo,skills_acionadas,created_at").gte("created_at", desde).order("created_at")),
      ler(admin.from("ayla_messages").select("family_account_id,membro_atipico_id,direcao,texto,created_at").gte("created_at", desde).order("created_at")),
    ]);
    const qaIds = new Set(demos.filter((d) => d.is_qa === true || telefoneQaIlimitado(d.telefone_e164)).map((d) => String(d.id)));
    const conversas = [
      ...gruposQualidade(demoMsgs.filter((m) => !qaIds.has(String(m.demonstracao_id))), {
        canal: "demonstracao", id: (l) => String(l.demonstracao_id),
        papel: (l) => l.papel === "ayla" ? "ayla" : "mae", texto: (l) => String(l.texto ?? ""),
      }),
      ...gruposQualidade(webMsgs.filter((m) => !internas.has(String(m.family_account_id))), {
        canal: "web", id: (l) => String(l.conversa_id),
        papel: (l) => l.papel === "assistant" ? "ayla" : "mae", texto: (l) => String(l.conteudo ?? ""),
        skills: (l) => idsSkills(l.skills_acionadas),
      }),
      ...gruposQualidade(waMsgs.filter((m) => !internas.has(String(m.family_account_id))), {
        canal: "whatsapp", id: (l) => `${String(l.family_account_id)}/${String(l.membro_atipico_id ?? "s")}`,
        papel: (l) => l.direcao === "outbound" ? "ayla" : "mae", texto: (l) => String(l.texto ?? ""),
      }),
    ];
    let falhasRegra = 0;
    let avaliacoesNegativas = 0;
    for (const conversa of conversas) {
      const itens = avaliarConversa(conversa);
      if (itens.some((i) => (i.pilar === "Voz" || i.pilar === "Segurança") && i.estado === "falha")) falhasRegra++;
      if (itens.some((i) => i.pilar === "Resposta da mãe" && i.estado === "falha")) avaliacoesNegativas++;
    }
    return { ok: true, valor: {
      demo: new Set(demoMsgs.filter((m) => !qaIds.has(String(m.demonstracao_id))).map((m) => String(m.demonstracao_id))).size,
      demoConcluidas: demos.filter((d) =>
        !qaIds.has(String(d.id)) && d.status === "concluida" && String(d.encerrada_em ?? "") >= desde,
      ).length,
      web: new Set(webMsgs.filter((m) => !internas.has(String(m.family_account_id))).map((m) => String(m.conversa_id))).size,
      whatsapp: new Set(waMsgs.filter((m) => !internas.has(String(m.family_account_id))).map((m) => String(m.family_account_id))).size,
      falhasRegra, avaliacoesNegativas,
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

async function coletarAvaliacoes(admin: SupabaseClient, desde: string, internas: Set<string>) {
  try {
    const [web, eventosDemo, feedbacks, demos] = await Promise.all([
      ler(admin.from("mensagens_skill").select("family_account_id,metadata").gte("created_at", desde)),
      ler(admin.from("eventos_app").select("kind,payload").in("kind", [
        "demo_avaliacao_utilidade_alta", "demo_avaliacao_utilidade_media", "demo_avaliacao_utilidade_baixa",
      ]).gte("created_at", desde)),
      ler(admin.from("feedbacks").select("family_account_id,tipo").gte("created_at", desde)),
      ler(admin.from("demonstracoes_ayla").select("id,telefone_e164").not("verificado_em", "is", null)),
    ]);
    const qaIds = new Set(demos.filter((d) => telefoneQaIlimitado(d.telefone_e164)).map((d) => String(d.id)));
    let especialistaTotal = 0, especialistaPositivas = 0, especialistaAjuste = 0;
    for (const linha of web) {
      if (internas.has(String(linha.family_account_id))) continue;
      const metadata = linha.metadata && typeof linha.metadata === "object" ? linha.metadata as Linha : null;
      const f = metadata?.especialista_feedback;
      if (!f || typeof f !== "object") continue;
      especialistaTotal++;
      const escolha = String((f as Linha).escolha ?? "");
      if (escolha === "Fez bastante sentido" || escolha === "Sim, consigo testar") especialistaPositivas++;
      else especialistaAjuste++;
    }
    const demoKinds = eventosDemo.filter((e) => {
      const payload = e.payload && typeof e.payload === "object" ? e.payload as Linha : null;
      return !qaIds.has(String(payload?.demo_id ?? ""));
    }).map((e) => String(e.kind));
    return { ok: true, valor: {
      especialistaTotal, especialistaPositivas, especialistaAjuste,
      demoAlta: demoKinds.filter((k) => k.endsWith("_alta")).length,
      demoMedia: demoKinds.filter((k) => k.endsWith("_media")).length,
      demoBaixa: demoKinds.filter((k) => k.endsWith("_baixa")).length,
      reclamacoes: feedbacks.filter((f) => f.tipo === "reclamacao" && !internas.has(String(f.family_account_id))).length,
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

async function coletarPagamentos(admin: SupabaseClient, desde: string, agora: Date, internas: Set<string>) {
  try {
    const [pagamentos, acessos, eventosStripe] = await Promise.all([
      ler(admin.from("user_events").select("family_account_id,created_at,detalhe").eq("evento", "pagamento_confirmado").order("created_at")),
      ler(admin.from("subscription_accesses").select("family_account_id,status,cortesia,stripe_subscription_id")),
      ler(admin.from("assinaturas").select("family_account_id,evento,created_at").order("created_at")),
    ]);
    const primeiro = new Map<string, string>();
    for (const p of pagamentos) {
      const id = String(p.family_account_id ?? "");
      if (!id || internas.has(id) || primeiro.has(id)) continue;
      primeiro.set(id, String(p.created_at));
    }
    for (const e of eventosStripe) {
      if (e.evento !== "invoice.payment_succeeded") continue;
      const id = String(e.family_account_id ?? "");
      if (!id || internas.has(id)) continue;
      const data = String(e.created_at);
      const atual = primeiro.get(id);
      if (!atual || data < atual) primeiro.set(id, data);
    }
    const pagantesAtivos = acessos.filter((a) =>
      a.status === "active" && a.cortesia !== true && Boolean(a.stripe_subscription_id) && !internas.has(String(a.family_account_id)),
    );
    const corte8 = agora.getTime() - 8 * DIA;
    const reaisStripe = eventosStripe.filter((e) =>
      String(e.created_at) >= desde && !internas.has(String(e.family_account_id)),
    );
    const pagamentos24h = pagamentos.filter((p) =>
      String(p.created_at) >= desde && !internas.has(String(p.family_account_id)),
    );
    const valores = pagamentos24h.map((p) => {
      const detalhe = p.detalhe && typeof p.detalhe === "object" ? p.detalhe as Linha : null;
      return typeof detalhe?.valor_centavos === "number" ? detalhe.valor_centavos : null;
    });
    const faturasPagas24h = reaisStripe.filter((e) => e.evento === "invoice.payment_succeeded");
    return { ok: true, valor: {
      novosPagantes: [...primeiro.values()].filter((d) => d >= desde).length,
      ativas: pagantesAtivos.length,
      ativasOitoDias: pagantesAtivos.filter((a) => {
        const data = primeiro.get(String(a.family_account_id));
        return data ? Date.parse(data) <= corte8 : false;
      }).length,
      cancelamentos: reaisStripe.filter((e) => e.evento === "customer.subscription.deleted").length,
      falhasPagamento: reaisStripe.filter((e) => e.evento === "invoice.payment_failed").length,
      reembolsosRegistrados: reaisStripe.filter((e) => ["charge.refunded", "refund.created"].includes(String(e.evento))).length,
      chargebacksRegistrados: reaisStripe.filter((e) => String(e.evento).includes("dispute")).length,
      pessoasComPagamento: new Set(pagamentos24h.map((p) => String(p.family_account_id))).size,
      receitaCentavos: valores.reduce<number>((total, valor) => total + (valor ?? 0), 0),
      receitaCompleta: valores.every((v) => v !== null) && pagamentos24h.length === faturasPagas24h.length,
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

function agruparPorTipo(eventos: Linha[]): Array<{ tipo: string; total: number }> {
  const contagem = new Map<string, number>();
  for (const evento of eventos) {
    const tipo = String(evento.kind ?? "sem_tipo").trim() || "sem_tipo";
    contagem.set(tipo, (contagem.get(tipo) ?? 0) + 1);
  }
  return [...contagem.entries()]
    .map(([tipo, total]) => ({ tipo, total }))
    .sort((a, b) => b.total - a.total || a.tipo.localeCompare(b.tipo));
}

function rotuloOperacional(tipo: string): string {
  return ROTULOS_OPERACIONAIS[tipo] ?? tipo;
}

function descreverGrupos(grupos: Array<{ tipo: string; total: number }>): string {
  return grupos
    .map((g) => `${g.total} ${rotuloOperacional(g.tipo)}`)
    .join("; ");
}

async function coletarOperacao(admin: SupabaseClient, desde: string) {
  try {
    const eventos = await ler(admin.from("eventos_app").select("severity,kind").gte("created_at", desde).in("severity", ["warn", "error", "fatal"]));
    const warns = eventos.filter((e) => e.severity === "warn");
    const registros = warns.filter((e) => KINDS_REGISTRO_OPERACIONAL.has(String(e.kind ?? "")));
    const alertas = warns.filter((e) => !KINDS_REGISTRO_OPERACIONAL.has(String(e.kind ?? "")));
    return { ok: true, valor: {
      erros: eventos.filter((e) => e.severity === "error" || e.severity === "fatal").length,
      alertas: alertas.length,
      alertasPorTipo: agruparPorTipo(alertas),
      registrosPorTipo: agruparPorTipo(registros),
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

async function coletarRiscoTrial(
  admin: SupabaseClient,
  desde: string,
  agora: Date,
  internas: Set<string>,
) {
  try {
    const [configs, acessos] = await Promise.all([
      ler(admin.from("configuracao_geral").select("chave,valor").in(
        "chave",
        [CHAVE_POLITICA_TRIAL, CHAVE_ESTADO_BLACK_FRIDAY],
      )),
      ler(admin.from("subscription_accesses").select(
        "family_account_id,status,trial_ends_at,created_at",
      ).eq("status", "trialing")),
    ]);
    const valor = (chave: string) => String(configs.find((c) => c.chave === chave)?.valor ?? "");
    const politicaTrial = valor(CHAVE_POLITICA_TRIAL);
    const blackFridayEstado = valor(CHAVE_ESTADO_BLACK_FRIDAY);
    const externos = acessos.filter((a) => !internas.has(String(a.family_account_id)));
    return { ok: true, valor: {
      politicaDefinitivaConfirmada: politicaTrialDefinitivaConfirmada(politicaTrial),
      blackFridayEncerrada: blackFridayEncerrada(blackFridayEstado),
      politicaTrial,
      blackFridayEstado,
      novosTrials24h: externos.filter((a) => String(a.created_at ?? "") >= desde).length,
      trialsVigentes: externos.filter((a) => {
        const fim = Date.parse(String(a.trial_ends_at ?? ""));
        return Number.isFinite(fim) && fim > agora.getTime();
      }).length,
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

export async function coletarSnapshotRelatorioOperacional(
  admin: SupabaseClient,
  agora: Date = new Date(),
): Promise<SnapshotRelatorioOperacional> {
  const desde = new Date(agora.getTime() - DIA).toISOString();
  let internas: Set<string>;
  try {
    internas = await familiasInternas(admin);
  } catch {
    return {
      janelaInicio: desde, entradas: { ok: false }, conversas: { ok: false },
      avaliacoes: { ok: false }, pagamentos: { ok: false }, trial: { ok: false },
      operacao: { ok: false },
    };
  }
  const [entradas, conversas, avaliacoes, pagamentos, trial, operacao] = await Promise.all([
    coletarEntradas(admin, desde, internas), coletarConversas(admin, desde, internas), coletarAvaliacoes(admin, desde, internas),
    coletarPagamentos(admin, desde, agora, internas), coletarRiscoTrial(admin, desde, agora, internas),
    coletarOperacao(admin, desde),
  ]);
  return { janelaInicio: desde, entradas, conversas, avaliacoes, pagamentos, trial, operacao };
}

function quantidade(valor: number, singular: string, plural: string): string {
  return `${valor} ${valor === 1 ? singular : plural}`;
}

function quantidadeResumo(valor: number, singular: string, plural: string, zero: string): string {
  return valor === 0 ? zero : quantidade(valor, singular, plural);
}

function dinheiro(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);
}

function descreverParadasOnboarding(paradas: Record<string, number>): string {
  const rotulos: Record<string, string> = {
    passo_2: "passo 2",
    passo_3: "passo 3",
    passo_4: "passo 4",
    passo_5: "passo 5",
    passo_6: "passo 6",
    concluido: "onboarding concluído",
  };
  return Object.entries(paradas)
    .filter(([, total]) => total > 0)
    .map(([chave, total]) => `${total} em ${rotulos[chave] ?? chave}`)
    .join("; ");
}

export function formatarRelatorioOperacional(params: {
  snapshot: SnapshotRelatorioOperacional; agora: Date; zapiConectada: boolean; teste?: boolean;
}): string {
  const { snapshot: s } = params;
  const linhas = [
    `${params.teste ? "🧪 Kolo · RELATÓRIO DE TESTE" : "📋 Kolo · resumo das últimas 24 horas"}`,
    `${dataBRT(params.agora)} às ${horaBRT(params.agora)} · somente números totais`,
    "",
    "🤖 Funcionamento",
    params.zapiConectada
      ? "✅ WhatsApp conectado, Ayla disponível e relatório automático executado."
      : "⚠️ WhatsApp desconectado; a Ayla pode não estar respondendo.",
    "",
    "👥 Pessoas que chegaram",
  ];

  if (s.entradas.ok) {
    const e = s.entradas.valor;
    linhas.push(
      e.loginsCriados === 0
        ? "• Ninguém criou login na Kolo Família."
        : `• ${quantidade(e.loginsCriados, "pessoa criou", "pessoas criaram")} login. Isso ainda não significa pagamento.`,
      e.loginsCriados === 0
        ? "• Origem dos novos logins: nenhuma."
        : `• Origem dos novos logins: ${e.vindosNovaLanding} pela nova landing, ${e.outrasOrigens} por outras origens e ${e.origemNaoIdentificada} sem origem identificada.`,
      e.demonstracoesIniciadas === 0
        ? "• Ninguém iniciou a demonstração pública da Ayla."
        : `• ${quantidade(e.demonstracoesIniciadas, "pessoa iniciou", "pessoas iniciaram")} a demonstração pública da Ayla.`,
      "• A demonstração de 20 minutos é separada: não cria login e não é Trial.",
    );
  } else {
    linhas.push("• Dado incompleto: não foi possível contar novas contas e demonstrações.");
  }

  linhas.push("", "🧭 Onde pararam os novos logins");
  if (s.entradas.ok) {
    const e = s.entradas.valor;
    linhas.push(
      `• Antes do checkout: ${e.aguardandoPagamento}.`,
      `• Checkout iniciado, sem pagamento confirmado: ${e.checkoutIniciado}.`,
      `• Pagaram e ainda não começaram o onboarding: ${e.pagaramAguardandoOnboarding}.`,
      `• Onboarding em andamento depois do pagamento: ${e.onboardingEmAndamento}.`,
      `• Onboarding concluído depois do pagamento: ${e.onboardingConcluido}.`,
    );
    if (e.onboardingSemPagamento > 0) {
      linhas.push(
        `• ⚠️ Falha do fluxo: ${quantidade(e.onboardingSemPagamento, "pessoa entrou", "pessoas entraram")} no onboarding sem pagamento (${descreverParadasOnboarding(e.paradasOnboardingSemPagamento)}).`,
      );
    } else {
      linhas.push("• Ninguém entrou no onboarding sem pagamento.");
    }
    if (e.boasVindasSemPagamento > 0 || e.respostasAylaSemPagamento > 0) {
      linhas.push(
        `• ⚠️ Sem pagamento: ${e.boasVindasSemPagamento} receberam boas-vindas e ${e.respostasAylaSemPagamento} receberam resposta da Ayla além do aviso de assinatura/segurança.`,
      );
    } else {
      linhas.push("• Ninguém sem pagamento recebeu boas-vindas ou atendimento da Ayla.");
    }
  } else {
    linhas.push("• Dado incompleto: não foi possível localizar as etapas dos novos logins.");
  }

  linhas.push("", "💬 Conversas com a Ayla");
  if (s.conversas.ok) {
    const c = s.conversas.valor;
    linhas.push(
      `• Demonstração: ${quantidade(c.demo, "conversa", "conversas")}; ${quantidade(c.demoConcluidas, "demonstração concluída", "demonstrações concluídas")}.`,
      `• Site/app: ${quantidade(c.web, "conversa", "conversas")}.`,
      `• WhatsApp: ${quantidade(c.whatsapp, "família conversou", "famílias conversaram")} com a Ayla.`,
      c.avaliacoesNegativas === 0
        ? "• Nenhuma conversa teve sinal de resposta negativa."
        : `• ${quantidade(c.avaliacoesNegativas, "conversa teve", "conversas tiveram")} sinal de resposta negativa.`,
    );
  } else {
    linhas.push("• Dado incompleto: não foi possível contar as conversas.");
  }

  linhas.push("", "⭐ Avaliações");
  if (s.avaliacoes.ok) {
    const a = s.avaliacoes.valor;
    linhas.push(
      `• Especialistas: ${quantidade(a.especialistaTotal, "avaliação", "avaliações")} — ${a.especialistaPositivas} positivas e ${a.especialistaAjuste} pedindo ajuste.`,
      `• Demonstração: ${a.demoAlta} boas, ${a.demoMedia} médias e ${a.demoBaixa} ruins.`,
      a.reclamacoes === 0
        ? "• Nenhuma reclamação foi registrada."
        : `• ${quantidade(a.reclamacoes, "reclamação foi registrada", "reclamações foram registradas")}.`,
    );
  } else {
    linhas.push("• Dado incompleto: não foi possível ler as avaliações.");
  }

  linhas.push("", "💳 Assinaturas e pagamentos");
  if (s.pagamentos.ok) {
    const p = s.pagamentos.valor;
    linhas.push(
      p.novosPagantes === 0
        ? "• Nenhuma nova assinatura paga foi confirmada."
        : `• ${quantidade(p.novosPagantes, "nova assinatura paga foi confirmada", "novas assinaturas pagas foram confirmadas")}.`,
      p.pessoasComPagamento === 0
        ? "• Nenhuma pessoa teve pagamento confirmado nas últimas 24 horas."
        : `• ${quantidade(p.pessoasComPagamento, "pessoa teve", "pessoas tiveram")} pagamento confirmado nas últimas 24 horas.`,
      `• Valor recebido registrado: ${dinheiro(p.receitaCentavos)}${p.receitaCompleta ? "." : " — dado incompleto: há pagamento sem valor ou sem vínculo completo."}`,
      `• Hoje existem ${quantidade(p.ativas, "assinatura paga ativa", "assinaturas pagas ativas")}; ${p.ativasOitoDias} estão ativas há pelo menos 8 dias.`,
      p.cancelamentos === 0 ? "• Nenhum cancelamento foi registrado." : `• ${quantidade(p.cancelamentos, "cancelamento foi registrado", "cancelamentos foram registrados")}.`,
      p.falhasPagamento === 0 ? "• Nenhuma falha de pagamento foi registrada." : `• ${quantidade(p.falhasPagamento, "falha de pagamento foi registrada", "falhas de pagamento foram registradas")}.`,
      `• Reembolsos registrados: ${p.reembolsosRegistrados}; contestações registradas: ${p.chargebacksRegistrados}. Dado incompleto: depende dos eventos do Stripe vinculados à família.`,
    );
  } else {
    linhas.push("• Dado incompleto: não foi possível ler assinaturas e pagamentos.");
  }

  linhas.push("", "🔒 Risco de Trial de 7 ou 15 dias");
  if (s.trial.ok) {
    const t = s.trial.valor;
    if (t.politicaDefinitivaConfirmada && t.blackFridayEncerrada) {
      linhas.push("✅ As portas de Trial estão marcadas como definitivamente fechadas no banco.");
    } else {
      const politica = t.politicaDefinitivaConfirmada
        ? "confirmada"
        : (t.politicaTrial ? `não confirmada (${t.politicaTrial})` : "não confirmada (chave ausente)");
      const blackFriday = t.blackFridayEncerrada
        ? "encerrada"
        : (t.blackFridayEstado ? `ainda não encerrada (${t.blackFridayEstado})` : "ainda não encerrada (chave ausente)");
      linhas.push(
        `🚨 RISCO: o banco não confirmou todas as travas definitivas (política sem Trial: ${politica}; Black Friday: ${blackFriday}).`,
      );
      linhas.push("• Para confirmar no banco, falta aplicar a migração 0105 (política definitiva sem Trial e Black Friday encerrada).");
    }
    linhas.push(
      t.novosTrials24h === 0
        ? "• Nenhum novo registro de Trial apareceu nas últimas 24 horas."
        : `🚨 RISCO: ${quantidade(t.novosTrials24h, "novo registro de Trial apareceu", "novos registros de Trial apareceram")} nas últimas 24 horas.`,
      t.trialsVigentes === 0
        ? "• Não existe Trial vigente concedendo prazo futuro."
        : `🚨 RISCO: existem ${quantidade(t.trialsVigentes, "registro de Trial com prazo futuro", "registros de Trial com prazo futuro")}.`,
      "• A demonstração pública de 20 minutos não é Trial e não libera o app.",
    );
  } else {
    linhas.push("🚨 RISCO: não foi possível conferir as travas de Trial no banco.");
  }

  const atencoes: string[] = [];
  if (!params.zapiConectada) atencoes.push("WhatsApp desconectado");
  if (!s.entradas.ok || !s.conversas.ok || !s.avaliacoes.ok || !s.pagamentos.ok || !s.trial.ok || !s.operacao.ok) {
    atencoes.push("uma ou mais partes do relatório ficaram incompletas");
  }
  if (s.conversas.ok && s.conversas.valor.falhasRegra > 0) {
    atencoes.push(`${s.conversas.valor.falhasRegra} conversa(s) com possível falha de linguagem ou segurança`);
  }
  if (s.avaliacoes.ok && s.avaliacoes.valor.reclamacoes > 0) {
    atencoes.push(`${s.avaliacoes.valor.reclamacoes} reclamação(ões)`);
  }
  if (s.pagamentos.ok && s.pagamentos.valor.falhasPagamento > 0) {
    atencoes.push(`${s.pagamentos.valor.falhasPagamento} falha(s) de pagamento`);
  }
  if (!s.trial.ok) {
    atencoes.push("não foi possível auditar as portas de Trial");
  } else {
    if (!s.trial.valor.politicaDefinitivaConfirmada || !s.trial.valor.blackFridayEncerrada) {
      atencoes.push("as travas definitivas de Trial não foram confirmadas no banco");
    }
    if (s.trial.valor.novosTrials24h > 0 || s.trial.valor.trialsVigentes > 0) {
      atencoes.push(`${s.trial.valor.novosTrials24h} novo(s) Trial(s) em 24h e ${s.trial.valor.trialsVigentes} com prazo futuro`);
    }
  }
  if (s.entradas.ok && s.entradas.valor.onboardingSemPagamento > 0) {
    atencoes.push(`${s.entradas.valor.onboardingSemPagamento} pessoa(s) entrou(aram) no onboarding sem pagamento`);
  }
  if (s.entradas.ok && s.entradas.valor.boasVindasSemPagamento > 0) {
    atencoes.push(`${s.entradas.valor.boasVindasSemPagamento} boas-vindas enviada(s) antes do pagamento`);
  }
  if (s.entradas.ok && s.entradas.valor.respostasAylaSemPagamento > 0) {
    atencoes.push(`${s.entradas.valor.respostasAylaSemPagamento} pessoa(s) recebeu(ram) atendimento da Ayla sem pagamento`);
  }
  if (s.entradas.ok && s.entradas.valor.origemNaoIdentificada > 0) {
    atencoes.push(`${s.entradas.valor.origemNaoIdentificada} novo(s) login(s) sem origem identificada`);
  }
  if (s.operacao.ok && (s.operacao.valor.erros > 0 || s.operacao.valor.alertas > 0)) {
    atencoes.push(`${s.operacao.valor.erros} erro(s) e ${s.operacao.valor.alertas} alerta(s) operacionais`);
  }

  linhas.push("", "🛠️ Operação");
  if (s.operacao.ok) {
    const o = s.operacao.valor;
    linhas.push(
      o.erros === 0 ? "• Nenhum erro operacional nas últimas 24 horas." : `• ${quantidade(o.erros, "erro operacional", "erros operacionais")} nas últimas 24 horas.`,
      o.alertas === 0
        ? "• Nenhum alerta operacional nas últimas 24 horas."
        : `• ${quantidade(o.alertas, "alerta operacional", "alertas operacionais")}: ${descreverGrupos(o.alertasPorTipo)}.`,
    );
    if (o.registrosPorTipo.length > 0) {
      linhas.push(`• Registros que não são falha: ${descreverGrupos(o.registrosPorTipo)}.`);
    }
  } else {
    linhas.push("• Dado incompleto: não foi possível ler erros e alertas operacionais.");
  }

  linhas.push("", atencoes.length > 0
    ? `⚠️ Atenção: ${atencoes.join("; ")}.`
    : "✅ Nenhuma falha operacional exige atenção agora.");

  if (s.entradas.ok && s.conversas.ok && s.pagamentos.ok) {
    const totalConversas = s.conversas.valor.demo + s.conversas.valor.web + s.conversas.valor.whatsapp;
    linhas.push(
      "",
      `Resumo do dia: ${quantidadeResumo(s.entradas.valor.loginsCriados, "novo login", "novos logins", "nenhum novo login")}, ${quantidadeResumo(totalConversas, "conversa", "conversas", "nenhuma conversa")} no total dos três canais, ${quantidadeResumo(s.pagamentos.valor.novosPagantes, "nova assinatura paga", "novas assinaturas pagas", "nenhuma nova assinatura paga")} e ${dinheiro(s.pagamentos.valor.receitaCentavos)} registrados.`,
    );
  } else {
    linhas.push("", "Resumo do dia: alguns dados ficaram incompletos e precisam de conferência.");
  }

  return linhas.join("\n");
}

export async function enviarRelatorioOperacional(params: {
  admin: SupabaseClient;
  enviar: Enviar;
  telefone: string;
  zapiConectada: boolean;
  agora?: Date;
  teste?: boolean;
}): Promise<{ ok: boolean; pulado?: boolean; aceitoPeloProvedor?: boolean; observabilidade?: boolean }> {
  const agora = params.agora ?? new Date();
  const periodo = params.teste ? `${dataBRT(agora)}T${horaBRT(agora)}` : dataBRT(agora);
  const id = uuidDeterministico(`relatorio-operacional:${params.teste ? "teste" : "diario"}:${periodo}`);
  const { data: existente, error: erroLeitura } = await params.admin
    .from("eventos_app").select("id,kind,payload").eq("id", id).maybeSingle();
  if (erroLeitura) return { ok: false, observabilidade: false };
  if (existente && !podeRepetirFalhaDefinitiva(existente.kind, existente.payload)) {
    return { ok: true, pulado: true };
  }
  const reserva = {
    kind: "relatorio_operacional_reservado", severity: "info",
    message: params.teste ? "R10 teste reservado" : "R10 diário reservado",
    payload: { periodo, teste: Boolean(params.teste) },
  };
  if (existente) {
    const { data, error } = await params.admin.from("eventos_app").update(reserva).eq("id", id).select("id");
    if (error || !Array.isArray(data) || data.length !== 1) return { ok: false, observabilidade: false };
  } else {
    const { error: erroReserva } = await params.admin.from("eventos_app").insert({ id, ...reserva });
    if (erroReserva) {
      if ((erroReserva as { code?: string }).code === "23505") return { ok: true, pulado: true };
      return { ok: false, observabilidade: false };
    }
  }

  const snapshot = await coletarSnapshotRelatorioOperacional(params.admin, agora);
  const texto = formatarRelatorioOperacional({ snapshot, agora, zapiConectada: params.zapiConectada, teste: params.teste });
  if (!params.zapiConectada) {
    const { error } = await params.admin.from("eventos_app").update({
      kind: "relatorio_operacional_falhou", severity: "error",
      message: "R10 não enviado: Z-API desconectada",
      payload: { periodo, teste: Boolean(params.teste), erro: "zapi_desconectada" },
    }).eq("id", id).select("id");
    return { ok: false, aceitoPeloProvedor: false, observabilidade: !error };
  }
  let retorno: { messageId: string | null };
  try {
    retorno = await params.enviar({ phoneE164: params.telefone, texto });
  } catch (erro) {
    const { error } = await params.admin.from("eventos_app").update({
      kind: "relatorio_operacional_falhou", severity: "error",
      message: "R10 falhou no provedor", payload: { periodo, teste: Boolean(params.teste), erro: codigoSeguroDoErro(erro) },
    }).eq("id", id).select("id");
    return { ok: false, aceitoPeloProvedor: false, observabilidade: !error };
  }

  const idHash = retorno.messageId ? createHash("sha256").update(retorno.messageId).digest("hex").slice(0, 16) : null;
  const { data, error } = await params.admin.from("eventos_app").update({
    kind: "relatorio_operacional_enviado", severity: "info",
    message: "R10 aceito pelo provedor",
    payload: { periodo, teste: Boolean(params.teste), provider_id_hash: idHash, provider_id_presente: Boolean(retorno.messageId) },
  }).eq("id", id).select("id");
  return { ok: true, aceitoPeloProvedor: true, observabilidade: !error && Array.isArray(data) && data.length === 1 };
}
