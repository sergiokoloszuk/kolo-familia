import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { avaliarConversa, type ConversaParaAvaliar, type TurnoQualidade } from "./qualidade-conversa";
import { familiasInternas } from "@/lib/analytics/internos";
import { telefoneQaIlimitado } from "@/lib/demo/qa";

type Linha = Record<string, unknown>;
type EstadoSecao<T> = { ok: true; valor: T } | { ok: false };

export type SnapshotRelatorioOperacional = {
  janelaInicio: string;
  conversas: EstadoSecao<{
    demo: number; web: number; whatsapp: number; falhasRegra: number; avaliacoesNegativas: number;
  }>;
  avaliacoes: EstadoSecao<{
    especialistaTotal: number; especialistaPositivas: number; especialistaAjuste: number;
    demoAlta: number; demoMedia: number; demoBaixa: number; reclamacoes: number;
  }>;
  pagamentos: EstadoSecao<{
    novosPagantes: number; ativas: number; ativasOitoDias: number; cancelamentos: number;
    falhasPagamento: number; reembolsosRegistrados: number; chargebacksRegistrados: number;
  }>;
  operacao: EstadoSecao<{ erros: number; alertas: number }>;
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

async function coletarConversas(admin: SupabaseClient, desde: string, internas: Set<string>) {
  try {
    const [demos, demoMsgs, webMsgs, waMsgs] = await Promise.all([
      ler(admin.from("demonstracoes_ayla").select("id,telefone_e164").not("verificado_em", "is", null)),
      ler(admin.from("demonstracao_mensagens").select("demonstracao_id,papel,texto,created_at").gte("created_at", desde).order("created_at")),
      ler(admin.from("mensagens_skill").select("conversa_id,family_account_id,papel,conteudo,skills_acionadas,created_at").gte("created_at", desde).order("created_at")),
      ler(admin.from("ayla_messages").select("family_account_id,membro_atipico_id,direcao,texto,created_at").gte("created_at", desde).order("created_at")),
    ]);
    const qaIds = new Set(demos.filter((d) => telefoneQaIlimitado(d.telefone_e164)).map((d) => String(d.id)));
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
      ler(admin.from("user_events").select("family_account_id,created_at").eq("evento", "pagamento_confirmado").order("created_at")),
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
    } } as const;
  } catch {
    return { ok: false } as const;
  }
}

async function coletarOperacao(admin: SupabaseClient, desde: string) {
  try {
    const eventos = await ler(admin.from("eventos_app").select("severity").gte("created_at", desde).in("severity", ["warn", "error", "fatal"]));
    return { ok: true, valor: {
      erros: eventos.filter((e) => e.severity === "error" || e.severity === "fatal").length,
      alertas: eventos.filter((e) => e.severity === "warn").length,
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
    return { janelaInicio: desde, conversas: { ok: false }, avaliacoes: { ok: false }, pagamentos: { ok: false }, operacao: { ok: false } };
  }
  const [conversas, avaliacoes, pagamentos, operacao] = await Promise.all([
    coletarConversas(admin, desde, internas), coletarAvaliacoes(admin, desde, internas),
    coletarPagamentos(admin, desde, agora, internas), coletarOperacao(admin, desde),
  ]);
  return { janelaInicio: desde, conversas, avaliacoes, pagamentos, operacao };
}

function linha<T>(secao: EstadoSecao<T>, montar: (v: T) => string): string {
  return secao.ok ? montar(secao.valor) : "ERRO";
}

export function formatarRelatorioOperacional(params: {
  snapshot: SnapshotRelatorioOperacional; agora: Date; zapiConectada: boolean; teste?: boolean;
}): string {
  const { snapshot: s } = params;
  const cabecalho = params.teste ? "🧪 Kolo · R10-TESTE" : "📋 Kolo · R10";
  return [
    `${cabecalho} · ${dataBRT(params.agora)} ${horaBRT(params.agora)}`,
    "Janela móvel: 24h · somente agregados",
    "",
    "SAÚDE",
    `S01 ZAPI ${params.zapiConectada ? "OK" : "ERRO"}`,
    "S02 CRON10 OK",
    "",
    "CONVERSAS",
    `C01 ${linha(s.conversas, (v) => `D${v.demo} W${v.web} A${v.whatsapp}`)}`,
    `C02 ${linha(s.conversas, (v) => String(v.falhasRegra))}`,
    `C03 ${linha(s.conversas, (v) => String(v.avaliacoesNegativas))}`,
    "",
    "AVALIAÇÕES",
    `V01 ${linha(s.avaliacoes, (v) => `T${v.especialistaTotal} P${v.especialistaPositivas} J${v.especialistaAjuste}`)}`,
    `V02 ${linha(s.avaliacoes, (v) => `A${v.demoAlta} M${v.demoMedia} B${v.demoBaixa}`)}`,
    `V03 ${linha(s.avaliacoes, (v) => String(v.reclamacoes))}`,
    "",
    "ASSINATURAS",
    `P01 ${linha(s.pagamentos, (v) => String(v.novosPagantes))}`,
    `P02 ${linha(s.pagamentos, (v) => String(v.ativas))}`,
    `P03 ${linha(s.pagamentos, (v) => String(v.ativasOitoDias))}`,
    `P04 ${linha(s.pagamentos, (v) => String(v.cancelamentos))}`,
    `P05 ${linha(s.pagamentos, (v) => String(v.falhasPagamento))}`,
    `P06 ${linha(s.pagamentos, (v) => `${v.reembolsosRegistrados} PARCIAL`)}`,
    `P07 ${linha(s.pagamentos, (v) => `${v.chargebacksRegistrados} PARCIAL`)}`,
    "",
    "OPERAÇÃO",
    `O01 ${linha(s.operacao, (v) => String(v.erros))}`,
    `O02 ${linha(s.operacao, (v) => String(v.alertas))}`,
    "",
    "Códigos: C02 regra · C03 avaliação negativa · V01 especialista (T/P/J) · V02 demo (A/M/B) · P03 ativas ≥8d · P06/P07 cobertura parcial.",
  ].join("\n");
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
