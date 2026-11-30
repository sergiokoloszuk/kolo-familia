import type { SupabaseClient } from "@supabase/supabase-js";
import type { EntradaConversacional, SaidaConversacional } from "@/lib/ia/provider";
import { MODELO_CONVERSA } from "@/lib/ia/provider";
import { logEvent } from "@/lib/log";
import { blocoIdentidadeSkills, loadActiveSkills, routeSkills } from "@/lib/ia/router";
import { recuperarBoasPraticas, blocoBoasPraticas } from "@/lib/conhecimento/recuperar";
import { montarRastro, registrarRastroConhecimento, type RastroConhecimento } from "@/lib/conhecimento/rastro";
import { formatoTurnoDemo, lerTurnoDemo } from "./sugestoes";
import { inferirDisponibilidadeAdulto, blocoRestricaoEnergia } from "@/lib/conducao/continuidade";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/ayla/estado-seguranca";
import {
  COOLDOWN_REENVIO_SEG,
  DURACAO_MIN,
  MAX_CHARS_MENSAGEM,
  MAX_PEDIDOS_POR_HORA,
  MAX_REENVIOS,
  MAX_TENTATIVAS,
  SYSTEM_RESUMO,
  VALIDADE_CODIGO_MIN,
  chaveDoTelefone,
  estadoDaSessao,
  gerarCodigo,
  gerarToken,
  hash,
  montarSystemDemonstracao,
  segundosRestantes,
  textoDoCodigo,
  textoDoResumo,
  validarDados,
  type EstadoSessao,
} from "./regras";

/**
 * DEMONSTRAÇÃO DA AYLA — o que grava, envia e conversa (PEND-259).
 *
 * Quatro passos, cada um uma rota pública em `/api/demo/*`:
 *   1. `pedirCodigo`     — nome, e-mail, WhatsApp → código no WhatsApp;
 *   2. `confirmarCodigo` — código certo → token da conversa e 20 minutos;
 *   3. `conversar`       — uma mensagem → a resposta da Ayla;
 *   4. `encerrar`        — o resumo vai para o WhatsApp confirmado.
 *
 * ⚠️ "1 NÚMERO = 1 DEMONSTRAÇÃO" é do banco (índice único da 0101). Aqui o app
 * só antecipa a recusa para dar a mensagem certa; a corrida é do Postgres.
 *
 * A condução reutiliza o núcleo compartilhado da candidata Web. O documento
 * antigo `demonstracao` e o Core do banco não são outra personalidade aqui.
 *
 * Toda dependência externa (banco, Z-API, modelo) entra por `Dependencias`,
 * para os testes exercitarem o fluxo de verdade sem rede.
 */

export type Dependencias = {
  admin: SupabaseClient;
  enviarWhatsApp: (p: { phoneE164: string; texto: string }) => Promise<unknown>;
  gerar: (e: EntradaConversacional) => Promise<SaidaConversacional>;
  agora?: () => number;
  /** Somente o adaptador QA autenticado injeta transporte fictício. */
  enviosSimulados?: boolean;
};

const TABELA = "demonstracoes_ayla";
const MENSAGENS = "demonstracao_mensagens";
const PROVIDER = "openai" as const;

/** ID comprova aceite pelo provedor, nunca entrega ou leitura no aparelho. */
function exigirAceiteDoEnvio(resultado: unknown): void {
  if (!resultado || typeof resultado !== "object" ||
    !("messageId" in resultado) || typeof resultado.messageId !== "string" || !resultado.messageId.trim()) {
    throw new Error("Envio não confirmado pelo provedor");
  }
}

type LinhaDemo = {
  id: string;
  nome: string;
  email: string;
  telefone_e164: string;
  telefone_chave: string;
  codigo_hash: string | null;
  codigo_expira_em: string | null;
  tentativas: number;
  reenvios: number;
  ultimo_envio_em: string | null;
  verificado_em: string | null;
  expira_em: string | null;
  turnos: number;
  encerrada_em: string | null;
  resumo_reservado_em: string | null;
  resumo_enviado_em: string | null;
};

const COLUNAS =
  "id, nome, email, telefone_e164, telefone_chave, codigo_hash, codigo_expira_em, tentativas, reenvios, ultimo_envio_em, verificado_em, expira_em, turnos, encerrada_em, resumo_reservado_em, resumo_enviado_em";

const UNIQUE = "23505";

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

async function registrar(kind: string, severity: "info" | "warn" | "error", message: string, payload: Record<string, unknown> = {}) {
  // ⚠️ Nada de telefone, e-mail, código ou texto da conversa no log.
  await logEvent({ kind, severity, persistir: true, message, payload });
}

// ─── 1. pedir o código ──────────────────────────────────────────────────

export type ResultadoPedido =
  | { ok: true; demoId: string; simulado?: boolean }
  | { ok: false; motivo: "dados_invalidos"; campo: string }
  | { ok: false; motivo: "cooldown"; segundosRestantes: number }
  | { ok: false; motivo: "ja_usou" | "max_reenvios" | "limite_global" | "envio_falhou" | "concorrente" | "erro" };

export async function pedirCodigo(
  deps: Dependencias,
  entrada: { nome?: unknown; email?: unknown; whatsapp?: unknown; aceite?: unknown },
): Promise<ResultadoPedido> {
  const agora = deps.agora?.() ?? Date.now();
  const v = validarDados(entrada);
  if (!v.ok) return { ok: false, motivo: "dados_invalidos", campo: v.campo };
  const { nome, email, telefoneE164 } = v.dados;
  const chave = chaveDoTelefone(telefoneE164);
  const { admin } = deps;

  try {
    const { data: usada, error: erroUsada } = await admin
      .from(TABELA)
      .select("id")
      .eq("telefone_chave", chave)
      .not("verificado_em", "is", null)
      .maybeSingle();
    if (erroUsada) throw erroUsada;
    if (usada) return { ok: false, motivo: "ja_usou" };

    const { count, error: erroCount } = await admin
      .from(TABELA)
      .select("id", { count: "exact", head: true })
      .gte("created_at", iso(agora - 60 * 60 * 1000));
    if (erroCount) throw erroCount;
    if ((count ?? 0) >= MAX_PEDIDOS_POR_HORA) {
      await registrar("demo_limite_global", "warn", "freio global de pedidos de código acionado", { count });
      return { ok: false, motivo: "limite_global" };
    }

    const { data: pendente, error: erroPendente } = await admin
      .from(TABELA)
      .select(COLUNAS)
      .eq("telefone_chave", chave)
      .is("verificado_em", null)
      .maybeSingle();
    if (erroPendente) throw erroPendente;

    const codigo = gerarCodigo();
    const comum = {
      nome,
      email,
      telefone_e164: telefoneE164,
      codigo_hash: hash(codigo),
      codigo_expira_em: iso(agora + VALIDADE_CODIGO_MIN * 60 * 1000),
      tentativas: 0,
      ultimo_envio_em: iso(agora),
    };

    let demoId: string;
    const linha = pendente as LinhaDemo | null;
    if (linha) {
      const desde = linha.ultimo_envio_em ? (agora - Date.parse(linha.ultimo_envio_em)) / 1000 : Infinity;
      if (desde < COOLDOWN_REENVIO_SEG) {
        return { ok: false, motivo: "cooldown", segundosRestantes: Math.ceil(COOLDOWN_REENVIO_SEG - desde) };
      }
      if (linha.reenvios >= MAX_REENVIOS) return { ok: false, motivo: "max_reenvios" };
      const { data: upd, error } = await admin
        .from(TABELA)
        .update({ ...comum, reenvios: linha.reenvios + 1 })
        .eq("id", linha.id)
        .eq("reenvios", linha.reenvios)
        .eq("tentativas", linha.tentativas)
        .eq("codigo_hash", linha.codigo_hash)
        .eq("codigo_expira_em", linha.codigo_expira_em)
        .is("verificado_em", null)
        .select("id");
      if (error) throw error;
      if (!Array.isArray(upd) || upd.length === 0) return { ok: false, motivo: "concorrente" };
      demoId = linha.id;
    } else {
      const { data: ins, error } = await admin
        .from(TABELA)
        .insert({
          ...comum,
          telefone_chave: chave,
          reenvios: 0,
          turnos: 0,
          verificado_em: null,
          encerrada_em: null,
          resumo_reservado_em: null,
          resumo_enviado_em: null,
        })
        .select("id")
        .single();
      if (error) {
        // Duplo clique: o outro pedido criou a linha pendente primeiro.
        if (error.code === UNIQUE) return { ok: false, motivo: "cooldown", segundosRestantes: COOLDOWN_REENVIO_SEG };
        throw error;
      }
      demoId = (ins as { id: string }).id;
    }

    try {
      exigirAceiteDoEnvio(await deps.enviarWhatsApp({ phoneE164: telefoneE164, texto: textoDoCodigo(codigo) }));
    } catch (e) {
      await registrar("demo_codigo_envio_falhou", "error", "código da demonstração não saiu pela Z-API", {
        demo_id: demoId,
        erro: e instanceof Error ? e.message : "erro",
      });
      return { ok: false, motivo: "envio_falhou" };
    }
    await registrar(deps.enviosSimulados ? "demo_codigo_simulado" : "demo_codigo_enviado", "info", deps.enviosSimulados ? "código da demonstração capturado pelo transporte QA" : "código da demonstração enviado", { demo_id: demoId });
    return { ok: true, demoId, ...(deps.enviosSimulados ? { simulado: true } : {}) };
  } catch (e) {
    await registrar("demo_pedido_erro", "error", "falha ao pedir código da demonstração", {
      erro: e instanceof Error ? e.message : "erro",
    });
    return { ok: false, motivo: "erro" };
  }
}

// ─── 2. confirmar o código ──────────────────────────────────────────────

export type ResultadoConfirmacao =
  | { ok: true; token: string; segundosRestantes: number }
  | { ok: false; motivo: "sem_pedido" | "expirado" | "max_tentativas" | "codigo_errado" | "ja_usou" | "concorrente" | "erro" };

export async function confirmarCodigo(
  deps: Dependencias,
  entrada: { demoId?: unknown; codigo?: unknown },
): Promise<ResultadoConfirmacao> {
  const agora = deps.agora?.() ?? Date.now();
  const demoId = String(entrada.demoId ?? "");
  const codigo = String(entrada.codigo ?? "").replace(/\D/g, "");
  if (!/^[0-9a-f-]{36}$/i.test(demoId) || codigo.length !== 6) return { ok: false, motivo: "codigo_errado" };
  const { admin } = deps;

  try {
    const { data, error } = await admin
      .from(TABELA)
      .select(COLUNAS)
      .eq("id", demoId)
      .is("verificado_em", null)
      .maybeSingle();
    if (error) throw error;
    const linha = data as LinhaDemo | null;
    if (!linha || !linha.codigo_hash) return { ok: false, motivo: "sem_pedido" };
    if (!linha.codigo_expira_em || Date.parse(linha.codigo_expira_em) <= agora) return { ok: false, motivo: "expirado" };
    if (linha.tentativas >= MAX_TENTATIVAS) return { ok: false, motivo: "max_tentativas" };

    if (hash(codigo) !== linha.codigo_hash) {
      const tentativas = linha.tentativas + 1;
      const { data: gravada, error: erroTent } = await admin
        .from(TABELA)
        .update({ tentativas })
        .eq("id", linha.id)
        .eq("tentativas", linha.tentativas)
        .eq("codigo_hash", linha.codigo_hash)
        .eq("codigo_expira_em", linha.codigo_expira_em)
        .gt("codigo_expira_em", iso(deps.agora?.() ?? Date.now()))
        .is("verificado_em", null)
        .select("id");
      if (erroTent) throw erroTent;
      if (!Array.isArray(gravada) || gravada.length !== 1) return { ok: false, motivo: "concorrente" };
      return { ok: false, motivo: tentativas >= MAX_TENTATIVAS ? "max_tentativas" : "codigo_errado" };
    }

    const token = gerarToken();
    const expiraEm = iso(agora + DURACAO_MIN * 60 * 1000);
    const { data: upd, error: erroUpd } = await admin
      .from(TABELA)
      .update({
        verificado_em: iso(agora),
        codigo_hash: null,
        token_hash: hash(token),
        iniciada_em: iso(agora),
        expira_em: expiraEm,
      })
      .eq("id", linha.id)
      .eq("tentativas", linha.tentativas)
      .eq("codigo_hash", linha.codigo_hash)
      .eq("codigo_expira_em", linha.codigo_expira_em)
      .gt("codigo_expira_em", iso(deps.agora?.() ?? Date.now()))
      .is("verificado_em", null)
      .select("id");
    if (erroUpd) {
      // O índice da 0101: este número já tem uma demonstração confirmada.
      if (erroUpd.code === UNIQUE) return { ok: false, motivo: "ja_usou" };
      throw erroUpd;
    }
    if (!Array.isArray(upd) || upd.length === 0) return { ok: false, motivo: "concorrente" };
    await registrar("demo_iniciada", "info", "demonstração confirmada e iniciada", { demo_id: linha.id });
    return { ok: true, token, segundosRestantes: segundosRestantes(expiraEm, agora) };
  } catch (e) {
    await registrar("demo_confirmacao_erro", "error", "falha ao confirmar código da demonstração", {
      erro: e instanceof Error ? e.message : "erro",
    });
    return { ok: false, motivo: "erro" };
  }
}

// ─── 3. conversar ───────────────────────────────────────────────────────

type MensagemHistorico = { papel: "pessoa" | "ayla"; texto: string };

/** Temas existentes, usados só se não houver skill clara no catálogo ativo. */
export const TEMAS_TRANSVERSAIS_DEMO = ["comunicacao", "emocional", "rotina", "sensorial"] as const;

/** Idade relatada explicitamente; não calcula nascimento nem escolhe entre irmãos. */
export function idadeInformadaNaDemo(falas: readonly string[]): number | null {
  const relato = falas.join("\n");
  const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/\b(?:irmaos?|irmas?|filhos|filhas|criancas|adolescentes|outro filho|outra filha)\b/.test(normalizar(relato))) return null;
  const idades: number[] = [];
  for (const frase of relato.split(/[.!?;\n]/)) {
    const m = frase.match(/\b(?:meu filho|minha filha|a criança|o adolescente|a adolescente)(?:\s+[\p{L}]+){0,2}\s+tem\s+(\d{1,2})\s+anos\b/iu);
    if (!m) continue;
    // Uma negação posterior sobre o desafio não nega a idade já relatada.
    const trechoEtario = normalizar(frase.slice(0, (m.index ?? 0) + m[0].length));
    if (/\b(?:nao|quase|aproximadamente|por volta|acho|talvez|quando|tinha|se)\b/.test(trechoEtario)) continue;
    idades.push(Number(m[1]));
  }
  const unicas = [...new Set(idades)];
  return unicas.length === 1 ? unicas[0] : null;
}

/** Adaptador da demo para o recuperador existente; nenhuma classificação por LLM. */
async function conhecimentoDaDemo(deps: Dependencias, historico: MensagemHistorico[], texto: string) {
  const falas = [...historico.filter(m => m.papel === "pessoa").map(m => m.texto), texto];
  let disponibilidade = inferirDisponibilidadeAdulto({ mensagem: "", papelMensagem: "desconhecido" });
  for (const mensagem of falas) disponibilidade = inferirDisponibilidadeAdulto({ mensagem, papelMensagem: "familia", anterior: disponibilidade });
  const idade = idadeInformadaNaDemo(falas);
  let catalogoIndisponivel = false, erroNaConsulta = false;
  const catalogo = await loadActiveSkills(deps.admin).catch(() => { catalogoIndisponivel = true; return []; });
  const relato = falas.slice(-10).join("\n");
  const claras = routeSkills(relato, catalogo).filter(s => s.matchedKeywords.length > 0);
  const selecionadas = claras.length ? claras.map(s => s.skill) : catalogo.filter(s => TEMAS_TRANSVERSAIS_DEMO.some(t => t === s.name));
  const skills = selecionadas.map(s => s.name);
  const tags = [...new Set(selecionadas.flatMap(s => s.knowledge_tags ?? []))];
  const recuperadas = await recuperarBoasPraticas({ supabase: deps.admin, skills, tags, idade, relato, limite: 3, aoFalhar: () => { erroNaConsulta = true; } });
  // Cansaço restringe estratégias, não exclui o conhecimento para compreender.
  const enviadas = disponibilidade.status === "reduzida" ? recuperadas.map(bp => ({ ...bp, atividades_praticas: [], passos_praticos: [] })) : recuperadas;
  const rastro = montarRastro({ canal: "web", familyId: null, membroId: null, skills, tags: tags.length, idade, recuperadas, enviadas, catalogoIndisponivel, erroNaConsulta });
  return { repertorio: [blocoIdentidadeSkills(selecionadas), blocoBoasPraticas(enviadas)].filter(Boolean).join("\n\n"), restricaoEnergia: blocoRestricaoEnergia(disponibilidade), rastro };
}

export type ResultadoConversa =
  | { ok: true; resposta: string; sugestoes: string[]; segundosRestantes: number; estado: EstadoSessao }
  | { ok: false; motivo: "token_invalido" | "mensagem_invalida" | "indisponivel" | "concorrente" | "erro" }
  | { ok: false; motivo: "encerrada" | "tempo_esgotado" | "turnos_esgotados" };

async function lerSessao(admin: SupabaseClient, token: unknown): Promise<LinhaDemo | null> {
  const t = String(token ?? "");
  if (t.length < 20 || t.length > 100) return null;
  const { data, error } = await admin.from(TABELA).select(COLUNAS).eq("token_hash", hash(t)).maybeSingle();
  if (error) throw error;
  return (data as LinhaDemo | null) ?? null;
}

/**
 * O system e as mensagens de um turno — compartilhado entre a demonstração
 * real e a simulação do Admin, para o Admin testar EXATAMENTE o que a pessoa
 * vai viver.
 */
async function gerarResposta(
  deps: Dependencias,
  params: { nome: string; historico: MensagemHistorico[]; texto: string; segundos: number },
): Promise<{ resposta: string; sugestoes: string[]; conhecimento: RastroConhecimento }> {
  const riscoAberto = params.historico.filter(m => m.papel === "ayla").slice(-1).some(m => /Ligue (192|188)/.test(m.texto));
  const encaminhamento = encaminhamentoRiscoAtual(params.texto, riscoAberto) ?? perguntaSobreEmergenciaAtual(params.texto);
  if (encaminhamento) {
    return { resposta: encaminhamento, sugestoes: [], conhecimento: montarRastro({ canal: "web", familyId: null, membroId: null, skills: [], recuperadas: [], enviadas: [] }) };
  }
  const conhecimento = await conhecimentoDaDemo(deps, params.historico, params.texto);
  const saida = await deps.gerar({
    provider: PROVIDER,
    model: MODELO_CONVERSA[PROVIDER],
    formatoJson: formatoTurnoDemo,
    system: montarSystemDemonstracao({
      nomePessoa: params.nome,
      segundosRestantes: params.segundos,
      primeiraResposta: !params.historico.some(m => m.papel === "ayla"),
      repertorio: conhecimento.repertorio,
      restricaoEnergia: conhecimento.restricaoEnergia,
    }) + "\nEm perguntas de investigação, inclua 2 a 3 respostas curtas e distintas que a pessoa poderia escolher. Use a linguagem dela, sem pressupor fatos, diagnóstico ou intenção. Classifique como investigacao somente quando estiver pedindo contexto. Em orientação, reflexão, encerramento, recusa ou segurança use outra e nenhuma sugestão.",
    messages: [
      ...params.historico.map((m) => ({
        role: m.papel === "pessoa" ? ("user" as const) : ("assistant" as const),
        content: m.texto,
      })),
      { role: "user" as const, content: params.texto },
    ],
    maxTokens: 2000,
    esforcoRaciocinio: "low",
  });
  const turno = lerTurnoDemo(saida.texto ?? "");
  await registrarRastroConhecimento(conhecimento.rastro);
  return { ...turno, conhecimento: conhecimento.rastro };
}

export async function conversar(
  deps: Dependencias,
  entrada: { token?: unknown; texto?: unknown },
): Promise<ResultadoConversa> {
  const agora = deps.agora?.() ?? Date.now();
  const texto = String(entrada.texto ?? "").trim();
  if (!texto || texto.length > MAX_CHARS_MENSAGEM) return { ok: false, motivo: "mensagem_invalida" };
  const { admin } = deps;

  try {
    const linha = await lerSessao(admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };
    const estado = estadoDaSessao(linha, agora);
    if (estado !== "ativa") return { ok: false, motivo: estado };

    // Reserva o turno ANTES de gastar o modelo: duas mensagens ao mesmo tempo
    // não podem passar do teto (a segunda perde a corrida e é avisada).
    const turnosAntes = linha.turnos;
    const { data: reservado, error: erroReserva } = await admin
      .from(TABELA)
      .update({ turnos: turnosAntes + 1, documento_versao: null })
      .eq("id", linha.id)
      .eq("turnos", turnosAntes)
      .select("id");
    if (erroReserva) throw erroReserva;
    if (!Array.isArray(reservado) || reservado.length === 0) return { ok: false, motivo: "concorrente" };

    const { data: hist, error: erroHist } = await admin
      .from(MENSAGENS)
      .select("papel, texto")
      .eq("demonstracao_id", linha.id)
      .order("created_at", { ascending: true });
    if (erroHist) throw erroHist;

    const segundos = segundosRestantes(linha.expira_em, agora);
    let resposta: string;
    let sugestoes: string[];
    try {
      const geracao = await gerarResposta(deps, {
        nome: linha.nome,
        historico: (hist ?? []) as MensagemHistorico[],
        texto,
        segundos,
      });
      resposta = geracao.resposta;
      sugestoes = geracao.sugestoes;
    } catch (e) {
      await registrar("demo_modelo_falhou", "error", "modelo indisponível na demonstração", {
        demo_id: linha.id,
        erro: e instanceof Error ? e.message : "erro",
      });
      return { ok: false, motivo: "indisponivel" };
    }

    const { error: erroMsgs } = await admin.from(MENSAGENS).insert([
      { demonstracao_id: linha.id, papel: "pessoa", texto },
      { demonstracao_id: linha.id, papel: "ayla", texto: resposta },
    ]);
    if (erroMsgs) throw erroMsgs;

    const aoResponder = deps.agora?.() ?? Date.now();
    return {
      ok: true,
      resposta,
      sugestoes,
      segundosRestantes: segundosRestantes(linha.expira_em, aoResponder),
      estado: estadoDaSessao({ ...linha, turnos: turnosAntes + 1 }, aoResponder),
    };
  } catch (e) {
    await registrar("demo_conversa_erro", "error", "falha no turno da demonstração", {
      erro: e instanceof Error ? e.message : "erro",
    });
    return { ok: false, motivo: "erro" };
  }
}

// ─── 4. encerrar e mandar o resumo ──────────────────────────────────────

export type ResultadoEncerramento =
  | { ok: true; resumoEnviado: boolean; linkCadastro: string; resumo?: string; resumoPendente?: boolean; resumoSimulado?: boolean }
  | { ok: false; motivo: "token_invalido" | "envio_falhou" | "erro" };

export async function encerrar(
  deps: Dependencias,
  entrada: { token?: unknown; linkCadastro: string },
): Promise<ResultadoEncerramento> {
  const agora = deps.agora?.() ?? Date.now();
  const { admin } = deps;
  const linkCadastro = entrada.linkCadastro;

  try {
    const linha = await lerSessao(admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };

    if (!linha.encerrada_em) {
      const { error } = await admin
        .from(TABELA)
        .update({ encerrada_em: iso(agora) })
        .eq("id", linha.id)
        .is("encerrada_em", null);
      if (error) throw error;
    }
    if (linha.resumo_enviado_em) return { ok: true, resumoEnviado: !deps.enviosSimulados, ...(deps.enviosSimulados ? { resumoSimulado: true } : {}), linkCadastro };

    // Reserva primeiro: dois "encerrar" ao mesmo tempo mandam UM resumo.
    const { data: reserva, error: erroReserva } = await admin
      .from(TABELA)
      .update({ resumo_reservado_em: iso(agora) })
      .eq("id", linha.id)
      .is("resumo_reservado_em", null)
      .select("id");
    if (erroReserva) throw erroReserva;
    if (!Array.isArray(reserva) || reserva.length === 0) return { ok: true, resumoEnviado: false, resumoPendente: true, ...(deps.enviosSimulados ? { resumoSimulado: true } : {}), linkCadastro };

    const { data: hist, error: erroHist } = await admin
      .from(MENSAGENS)
      .select("papel, texto")
      .eq("demonstracao_id", linha.id)
      .order("created_at", { ascending: true });
    if (erroHist) throw erroHist;
    const mensagens = (hist ?? []) as MensagemHistorico[];
    // Sem conversa não há o que resumir — e nada é enviado.
    if (!mensagens.some((m) => m.papel === "pessoa")) return { ok: true, resumoEnviado: false, linkCadastro };

    const liberarReserva = () =>
      admin.from(TABELA).update({ resumo_reservado_em: null }).eq("id", linha.id);

    let resumo: string;
    try {
      const transcricao = mensagens
        .map((m) => `${m.papel === "pessoa" ? linha.nome : "Ayla"}: ${m.texto}`)
        .join("\n\n");
      const saida = await deps.gerar({
        provider: PROVIDER,
        model: MODELO_CONVERSA[PROVIDER],
        system: SYSTEM_RESUMO,
        messages: [{ role: "user", content: `<conversa>\n${transcricao}\n</conversa>` }],
        maxTokens: 1500,
        esforcoRaciocinio: "low",
      });
      resumo = (saida.texto ?? "").trim();
      if (!resumo) throw new Error("resumo vazio");
      exigirAceiteDoEnvio(await deps.enviarWhatsApp({
        phoneE164: linha.telefone_e164,
        texto: textoDoResumo({ nome: linha.nome.split(" ")[0], resumo, linkCadastro }),
      }));
    } catch (e) {
      // Devolve a reserva: um novo "encerrar" pode tentar de novo.
      await liberarReserva();
      await registrar("demo_resumo_falhou", "error", "resumo da demonstração não foi enviado", {
        demo_id: linha.id,
        erro: e instanceof Error ? e.message : "erro",
      });
      return { ok: false, motivo: "envio_falhou" };
    }

    if (deps.enviosSimulados) {
      await registrar("demo_resumo_simulado", "info", "resumo disponível somente na simulação QA", { demo_id: linha.id });
      return { ok: true, resumoEnviado: false, resumoSimulado: true, resumo, linkCadastro };
    }

    const { data: enviado, error: erroEnviado } = await admin
      .from(TABELA)
      .update({ resumo_enviado_em: iso(deps.agora?.() ?? Date.now()) })
      .eq("id", linha.id)
      .select("id");
    if (erroEnviado) throw erroEnviado;
    if (!Array.isArray(enviado) || enviado.length !== 1) throw new Error("Confirmação do resumo não foi gravada");
    await registrar("demo_resumo_enviado", "info", "resumo da demonstração enviado", { demo_id: linha.id });
    return { ok: true, resumoEnviado: true, resumo, linkCadastro };
  } catch (e) {
    await registrar("demo_encerramento_erro", "error", "falha ao encerrar a demonstração", {
      erro: e instanceof Error ? e.message : "erro",
    });
    return { ok: false, motivo: "erro" };
  }
}

// ─── Admin: simular sem gravar nada ─────────────────────────────────────

/**
 * A simulação do Admin: mesma montagem de prompt da demonstração real, sem
 * linha no banco, sem código, sem limite por número e sem WhatsApp. Usa o
 * mesmo núcleo compartilhado da candidata local, sem documento antigo ou
 * rascunho. `usarRascunho` é mantido apenas como compatibilidade de entrada.
 */
export async function simularNoAdmin(
  deps: Dependencias,
  entrada: { historico: MensagemHistorico[]; texto: string; nome?: string; usarRascunho?: boolean },
): Promise<{ ok: true; resposta: string; versao: number | null; origem: "integrada"; conhecimento: RastroConhecimento } | { ok: false; motivo: "sem_documento" | "indisponivel" }> {
  try {
    const geracao = await gerarResposta(deps, {
      nome: entrada.nome?.trim() || "Visitante",
      historico: entrada.historico.slice(-40),
      texto: entrada.texto.slice(0, MAX_CHARS_MENSAGEM),
      segundos: DURACAO_MIN * 60,
    });
    return { ok: true, resposta: geracao.resposta, conhecimento: geracao.conhecimento, versao: null, origem: "integrada" };
  } catch {
    return { ok: false, motivo: "indisponivel" };
  }
}
