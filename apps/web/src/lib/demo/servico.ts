import type { SupabaseClient } from "@supabase/supabase-js";
import type { TipoTurnoDemo } from "./sugestoes";
import type { EntradaConversacional, SaidaConversacional } from "@/lib/ia/provider";
import { MODELO_CONVERSA } from "@/lib/ia/provider";
import { resolverDocumento, lerRascunho } from "@/lib/ayla/documentos";
import { logEvent } from "@/lib/log";
import {
  consumoAtivoAceitavel,
  etapaDemoValida,
  podeAvancarEtapa,
  tempoRestanteAtivo,
  type EtapaDemo,
} from "./estado";
import {
  normalizarContextoDemo,
  type ContextoDemo,
} from "./contexto";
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
  whatsappParaE164,
} from "./regras";
import {
  instrucaoReformularResumoDemo,
  normalizarResumoFinalDemo,
  problemasQualidadeResumoDemo,
} from "./qualidade-resposta";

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
 * ⚠️ A CONDUÇÃO É DA RESPONSÁVEL. O texto que orienta a demonstração é o
 * documento `demonstracao` do Admin (versionado, ativar/voltar como o Core).
 * Sem documento ativo, a demonstração NÃO abre: não existe condução de reserva
 * no código, porque ela viraria uma segunda fonte para a mesma decisão.
 *
 * Toda dependência externa (banco, Z-API, modelo) entra por `Dependencias`,
 * para os testes exercitarem o fluxo de verdade sem rede.
 */

export type Dependencias = {
  admin: SupabaseClient;
  enviarWhatsApp: (p: { phoneE164: string; texto: string }) => Promise<unknown>;
  gerar: (e: EntradaConversacional) => Promise<SaidaConversacional>;
  /** Celulares internos de QA podem reiniciar a landing real sem limite. */
  qaIlimitado?: (phoneE164: string) => boolean;
  protegerTelefone: (phoneE164: string) => { hash: string; cifrado: string };
  revelarTelefone: (cifrado: string) => string;
  assinarResumo: (demoId: string, resumo: string) => string;
  validarResumo: (demoId: string, resumo: string, assinatura: string) => boolean;
  /**
   * A voz da demonstração pública (`candidata-publica.ts`). Presente, ela
   * responde o turno e dispensa o documento `demonstracao` do Admin; ausente
   * (testes, simulação do Admin), vale a montagem antiga com o documento.
   */
  responder?: (p: {
    admin: SupabaseClient; demoId: string; turno: number;
    nome: string; historico: MensagemHistorico[]; texto: string; segundos: number;
    contexto: ContextoDemo | null;
  }) => Promise<{ resposta: string; sugestoes: string[]; tipoTurno: TipoTurnoDemo }>;
  agora?: () => number;
};

const TABELA = "demonstracoes_ayla";
const MENSAGENS = "demonstracao_mensagens";
const PROVIDER = "openai" as const;

type LinhaDemo = {
  id: string;
  nome: string;
  email: string | null;
  telefone_e164: string;
  telefone_chave: string;
  telefone_cifrado?: string | null;
  telefone_hash?: string | null;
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
  etapa_servidor?: string | null;
  tempo_usado_segundos?: number | null;
  ultima_atividade_em?: string | null;
  finalidade_codigo?: "conversa" | "lembrete";
  lembrete_quando?: string | null;
  status?: "codigo_pendente" | "lembrete_agendado" | "em_andamento" | "interrompida" | "concluida";
};

const COLUNAS =
  "id, nome, email, telefone_e164, telefone_chave, telefone_cifrado, telefone_hash, codigo_hash, codigo_expira_em, tentativas, reenvios, ultimo_envio_em, verificado_em, expira_em, turnos, encerrada_em, resumo_reservado_em, resumo_enviado_em, etapa_servidor, tempo_usado_segundos, ultima_atividade_em, finalidade_codigo, lembrete_quando, status";

const UNIQUE = "23505";

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

async function registrar(kind: string, severity: "info" | "warn" | "error", message: string, payload: Record<string, unknown> = {}) {
  // ⚠️ Nada de telefone, e-mail, código ou texto da conversa no log.
  await logEvent({ kind, severity, persistir: true, message, payload });
}

function erroSeguroParaLog(erro: unknown): Record<string, string> {
  if (erro instanceof Error) {
    return { tipo: erro.name, mensagem: erro.message.slice(0, 300) };
  }
  if (erro && typeof erro === "object") {
    const e = erro as Record<string, unknown>;
    const seguro: Record<string, string> = { tipo: "erro_externo" };
    // `details` pode conter valores do registro rejeitado. Não entra no log.
    if (typeof e.code === "string") seguro.codigo = e.code.slice(0, 40);
    if (typeof e.message === "string") seguro.mensagem = e.message.slice(0, 300);
    return seguro;
  }
  return { tipo: typeof erro };
}

// ─── 1. pedir o código ──────────────────────────────────────────────────

export type ResultadoPedido =
  | { ok: true; demoId: string }
  | { ok: false; motivo: "dados_invalidos"; campo: string }
  | { ok: false; motivo: "cooldown"; segundosRestantes: number }
  | { ok: false; motivo: "ja_usou" | "max_reenvios" | "limite_global" | "envio_falhou" | "configuracao_insegura" | "erro" };

export async function pedirCodigo(
  deps: Dependencias,
  entrada: { nome?: unknown; email?: unknown; whatsapp?: unknown; aceite?: unknown; finalidade?: unknown; lembreteQuando?: unknown },
): Promise<ResultadoPedido> {
  const agora = deps.agora?.() ?? Date.now();
  const finalidade = entrada.finalidade === "lembrete" ? "lembrete" : "conversa";
  let nome: string;
  let email: string | null;
  let telefoneE164: string;
  let lembreteQuando: string | null = null;
  if (finalidade === "lembrete") {
    const telefone = whatsappParaE164(String(entrada.whatsapp ?? ""));
    if (!telefone) return { ok: false, motivo: "dados_invalidos", campo: "whatsapp" };
    if (entrada.aceite !== true) return { ok: false, motivo: "dados_invalidos", campo: "aceite" };
    const quando = Date.parse(String(entrada.lembreteQuando ?? ""));
    if (!Number.isFinite(quando) || quando <= agora || quando > agora + 30 * 24 * 60 * 60 * 1000) {
      return { ok: false, motivo: "dados_invalidos", campo: "lembrete" };
    }
    nome = "Visitante";
    email = null;
    telefoneE164 = telefone;
    lembreteQuando = iso(quando);
  } else {
    const v = validarDados(entrada);
    if (!v.ok) return { ok: false, motivo: "dados_invalidos", campo: v.campo };
    ({ nome, telefoneE164 } = v.dados);
    // Mesmo que a tela legada ainda envie e-mail, a Demo não o persiste.
    email = null;
  }
  let protegido: { hash: string; cifrado: string };
  try {
    protegido = deps.protegerTelefone(telefoneE164);
  } catch {
    return { ok: false, motivo: "configuracao_insegura" };
  }
  const chave = protegido.hash;
  const chaveLegada = chaveDoTelefone(telefoneE164);
  const chavesAceitas = [chave, chaveLegada];
  const { admin } = deps;
  let etapaBanco = "consultar_consumo";

  try {
    const { data: usada, error: erroUsada } = await admin
      .from(TABELA)
      .select("id")
      .in("telefone_chave", chavesAceitas)
      .eq("finalidade_codigo", "conversa")
      .not("verificado_em", "is", null)
      .maybeSingle();
    if (erroUsada) throw erroUsada;
    if (usada) {
      if (!deps.qaIlimitado?.(telefoneE164)) return { ok: false, motivo: "ja_usou" };
      // Eventos não têm FK para a demo. Remover somente os eventos de funil
      // impede que a sessão apagada reapareça nas métricas sem destruir o
      // diagnóstico técnico que explica uma falha observada no QA.
      etapaBanco = "limpar_eventos_qa";
      const { error: erroEventos } = await admin
        .from("eventos_app")
        .delete()
        .eq("payload->>demo_id", usada.id)
        .in("kind", [...EVENTOS_DEMO].map((evento) => `demo_${evento}`));
      if (erroEventos) throw erroEventos;
      // O novo pedido é o reset explícito do QA. A FK das mensagens usa
      // `on delete cascade`, então não sobra conversa órfã. As escritas
      // críticas são conferidas antes de qualquer novo código ser enviado.
      etapaBanco = "remover_demo_qa";
      const { data: removidas, error: erroRemocao } = await admin
        .from(TABELA)
        .delete()
        .in("telefone_chave", chavesAceitas)
        .select("id");
      if (erroRemocao) throw erroRemocao;
      if (!Array.isArray(removidas) || removidas.length === 0) {
        throw new Error("reset de QA não removeu a demonstração anterior");
      }
      await registrar("demo_qa_reiniciada", "info", "demonstração anterior de QA removida", {
        quantidade: removidas.length,
      });
    }

    etapaBanco = "contar_pedidos";
    const { count, error: erroCount } = await admin
      .from(TABELA)
      .select("id", { count: "exact", head: true })
      .gte("created_at", iso(agora - 60 * 60 * 1000));
    if (erroCount) throw erroCount;
    if ((count ?? 0) >= MAX_PEDIDOS_POR_HORA) {
      await registrar("demo_limite_global", "warn", "freio global de pedidos de código acionado", { count });
      return { ok: false, motivo: "limite_global" };
    }

    etapaBanco = "consultar_pendente";
    const { data: pendente, error: erroPendente } = await admin
      .from(TABELA)
      .select(COLUNAS)
      .in("telefone_chave", chavesAceitas)
      .eq("finalidade_codigo", finalidade)
      .is("verificado_em", null)
      .maybeSingle();
    if (erroPendente) throw erroPendente;

    const codigo = gerarCodigo();
    const comum = {
      nome,
      email,
      // A coluna histórica continua existindo para migração sem perda, mas
      // deixa de conter texto puro. Novas leituras usam telefone_cifrado.
      telefone_e164: protegido.cifrado,
      telefone_cifrado: protegido.cifrado,
      telefone_hash: protegido.hash,
      telefone_chave: protegido.hash,
      codigo_hash: hash(codigo),
      codigo_expira_em: iso(agora + VALIDADE_CODIGO_MIN * 60 * 1000),
      tentativas: 0,
      ultimo_envio_em: iso(agora),
      aceite_termos_em: iso(agora),
      aceite_privacidade_em: iso(agora),
      status: "codigo_pendente",
      etapa_servidor: "codigo",
      ultima_atividade_em: iso(agora),
      is_qa: deps.qaIlimitado?.(telefoneE164) === true,
      finalidade_codigo: finalidade,
      lembrete_quando: lembreteQuando,
    };

    let demoId: string;
    const linha = pendente as LinhaDemo | null;
    if (linha) {
      const desde = linha.ultimo_envio_em ? (agora - Date.parse(linha.ultimo_envio_em)) / 1000 : Infinity;
      if (desde < COOLDOWN_REENVIO_SEG) {
        return { ok: false, motivo: "cooldown", segundosRestantes: Math.ceil(COOLDOWN_REENVIO_SEG - desde) };
      }
      if (linha.reenvios >= MAX_REENVIOS) return { ok: false, motivo: "max_reenvios" };
      etapaBanco = "atualizar_pendente";
      const { data: upd, error } = await admin
        .from(TABELA)
        .update({ ...comum, reenvios: linha.reenvios + 1 })
        .eq("id", linha.id)
        .is("verificado_em", null)
        .select("id");
      if (error) throw error;
      if (!Array.isArray(upd) || upd.length === 0) return { ok: false, motivo: "ja_usou" };
      demoId = linha.id;
    } else {
      etapaBanco = "criar_pendente";
      const { data: ins, error } = await admin
        .from(TABELA)
        .insert({
          ...comum,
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
      await deps.enviarWhatsApp({ phoneE164: telefoneE164, texto: textoDoCodigo(codigo) });
    } catch (e) {
      await registrar("demo_codigo_envio_falhou", "error", "código da demonstração não saiu pela Z-API", {
        demo_id: demoId,
        ...erroSeguroParaLog(e),
      });
      return { ok: false, motivo: "envio_falhou" };
    }
    await registrar("demo_codigo_enviado", "info", "código da demonstração enviado", { demo_id: demoId });
    return { ok: true, demoId };
  } catch (e) {
    await registrar("demo_pedido_erro", "error", "falha ao pedir código da demonstração", {
      etapa: etapaBanco,
      ...erroSeguroParaLog(e),
    });
    return { ok: false, motivo: "erro" };
  }
}

// ─── 2. confirmar o código ──────────────────────────────────────────────

export type ResultadoConfirmacao =
  | { ok: true; token: string; segundosRestantes: number }
  | { ok: true; lembreteAgendado: true }
  | { ok: false; motivo: "sem_pedido" | "expirado" | "max_tentativas" | "codigo_errado" | "ja_usou" | "erro" };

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
      const { error: erroTent } = await admin
        .from(TABELA)
        .update({ tentativas })
        .eq("id", linha.id);
      if (erroTent) throw erroTent;
      return { ok: false, motivo: tentativas >= MAX_TENTATIVAS ? "max_tentativas" : "codigo_errado" };
    }

    if (linha.finalidade_codigo === "lembrete") {
      const { data: upd, error: erroUpd } = await admin
        .from(TABELA)
        .update({
          verificado_em: iso(agora),
          whatsapp_verificado_em: iso(agora),
          codigo_hash: null,
          lembrete_aceito_em: iso(agora),
          status: "lembrete_agendado",
          etapa_servidor: "lembrete_confirmado",
          ultima_atividade_em: iso(agora),
        })
        .eq("id", linha.id)
        .is("verificado_em", null)
        .select("id");
      if (erroUpd) throw erroUpd;
      if (!Array.isArray(upd) || upd.length !== 1) return { ok: false, motivo: "sem_pedido" };
      await registrar("demo_lembrete_agendado", "info", "lembrete confirmado após validar o WhatsApp", {
        demo_id: linha.id,
      });
      return { ok: true, lembreteAgendado: true };
    }

    const token = gerarToken();
    const expiraEm = iso(agora + DURACAO_MIN * 60 * 1000);
    const { data: upd, error: erroUpd } = await admin
      .from(TABELA)
      .update({
        verificado_em: iso(agora),
        whatsapp_verificado_em: iso(agora),
        codigo_hash: null,
        token_hash: hash(token),
        iniciada_em: iso(agora),
        expira_em: expiraEm,
        retomar_ate: iso(agora + 24 * 60 * 60 * 1000),
        tempo_usado_segundos: 0,
        status: "em_andamento",
        etapa_servidor: "relato",
        ultima_atividade_em: iso(agora),
      })
      .eq("id", linha.id)
      .is("verificado_em", null)
      .select("id");
    if (erroUpd) {
      // O índice da 0101: este número já tem uma demonstração confirmada.
      if (erroUpd.code === UNIQUE) return { ok: false, motivo: "ja_usou" };
      throw erroUpd;
    }
    if (!Array.isArray(upd) || upd.length === 0) return { ok: false, motivo: "sem_pedido" };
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

export type ResultadoConversa =
  | { ok: true; resposta: string; sugestoes?: string[]; tipoTurno?: TipoTurnoDemo; segundosRestantes: number; estado: EstadoSessao }
  | { ok: false; motivo: "token_invalido" | "mensagem_invalida" | "indisponivel" | "concorrente" | "erro" }
  | { ok: false; motivo: "encerrada" | "tempo_esgotado" | "turnos_esgotados" };

async function lerSessao(admin: SupabaseClient, token: unknown): Promise<LinhaDemo | null> {
  const t = String(token ?? "");
  if (t.length < 20 || t.length > 100) return null;
  const { data, error } = await admin.from(TABELA).select(COLUNAS).eq("token_hash", hash(t)).maybeSingle();
  if (error) throw error;
  return (data as LinhaDemo | null) ?? null;
}

export type ResultadoRetomada =
  | {
      ok: true;
      nome: string;
      historico: MensagemHistorico[];
      segundosRestantes: number;
      estado: EstadoSessao;
      tipoTurno?: TipoTurnoDemo;
    }
  | { ok: false; motivo: "token_invalido" | "erro" };

/**
 * Reabre a mesma demonstração depois de um refresh. O token continua sendo
 * bearer e fica somente na sessão do navegador; esta porta nunca cria uma
 * segunda demonstração nem altera o banco.
 */
export async function retomar(
  deps: Pick<Dependencias, "admin" | "agora">,
  entrada: { token?: unknown },
): Promise<ResultadoRetomada> {
  const agora = deps.agora?.() ?? Date.now();
  try {
    const linha = await lerSessao(deps.admin, entrada.token);
    if (!linha || !linha.verificado_em) {
      return { ok: false, motivo: "token_invalido" };
    }
    const { data, error } = await deps.admin
      .from(MENSAGENS)
      .select("papel, texto, etapa")
      .eq("demonstracao_id", linha.id)
      .order("created_at", { ascending: true })
      .order("papel", { ascending: false })
      .order("id", { ascending: true });
    if (error) throw error;
    const historico = (data ?? []) as Array<MensagemHistorico & { etapa?: string | null }>;
    const ultimoTurnoAyla = [...historico].reverse().find((mensagem) => mensagem.papel === "ayla");
    const interrompidaPorUrgencia = linha.status === "interrompida" || ultimoTurnoAyla?.etapa === "seguranca";
    return {
      ok: true,
      nome: linha.nome,
      historico: historico.map(({ papel, texto }) => ({ papel, texto })),
      segundosRestantes: segundosRestantes(linha.expira_em, agora),
      estado: estadoDaSessao(linha, agora),
      ...(interrompidaPorUrgencia ? { tipoTurno: "seguranca" as const } : {}),
    };
  } catch {
    return { ok: false, motivo: "erro" };
  }
}

export type ResultadoEtapa =
  | { ok: true; etapa: EtapaDemo; segundosRestantes: number }
  | { ok: false; motivo: "token_invalido" | "etapa_invalida" | "transicao_invalida" | "concorrente" | "erro" };

/** O navegador pede; o servidor valida e grava cada avanço da jornada. */
export async function avancarEtapaDemo(
  deps: Pick<Dependencias, "admin" | "agora">,
  entrada: { token?: unknown; proxima?: unknown; segundosAtivos?: unknown },
): Promise<ResultadoEtapa> {
  const agora = deps.agora?.() ?? Date.now();
  if (!etapaDemoValida(entrada.proxima)) return { ok: false, motivo: "etapa_invalida" };
  try {
    const linha = await lerSessao(deps.admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };
    const atual = linha.etapa_servidor;
    if (!etapaDemoValida(atual) || !podeAvancarEtapa(atual, entrada.proxima)) {
      return { ok: false, motivo: "transicao_invalida" };
    }
    const usadoAntes = Math.max(0, linha.tempo_usado_segundos ?? 0);
    const restanteAntes = tempoRestanteAtivo({
      tempo_usado_segundos: usadoAntes,
      retomar_ate: null,
      encerrada_em: linha.encerrada_em,
    });
    const ultima = linha.ultima_atividade_em ? Date.parse(linha.ultima_atividade_em) : agora;
    const consumido = consumoAtivoAceitavel({
      informado: Number(entrada.segundosAtivos ?? 0),
      desdeUltimaAtividadeSegundos: Math.max(0, Math.floor((agora - ultima) / 1000)),
      restante: restanteAntes,
    });
    const usado = usadoAntes + consumido;
    const { data, error } = await deps.admin
      .from(TABELA)
      .update({
        etapa_servidor: entrada.proxima,
        tempo_usado_segundos: usado,
        ultima_atividade_em: iso(agora),
        ...(entrada.proxima === "encerrada" ? { status: "concluida", encerrada_em: iso(agora) } : {}),
      })
      .eq("id", linha.id)
      .eq("etapa_servidor", atual)
      .select("id");
    if (error) throw error;
    if (!Array.isArray(data) || data.length !== 1) return { ok: false, motivo: "concorrente" };
    return { ok: true, etapa: entrada.proxima, segundosRestantes: Math.max(0, 1200 - usado) };
  } catch {
    return { ok: false, motivo: "erro" };
  }
}

/**
 * O system e as mensagens de um turno — compartilhado entre a demonstração
 * real e a simulação do Admin, para o Admin testar EXATAMENTE o que a pessoa
 * vai viver.
 */
async function gerarResposta(
  deps: Dependencias,
  params: { conducao: string; nome: string; historico: MensagemHistorico[]; texto: string; segundos: number },
): Promise<string> {
  const core = await resolverDocumento(deps.admin, "core");
  const saida = await deps.gerar({
    provider: PROVIDER,
    model: MODELO_CONVERSA[PROVIDER],
    system: montarSystemDemonstracao({
      core: core.conteudo,
      conducao: params.conducao,
      nomePessoa: params.nome,
      segundosRestantes: params.segundos,
    }),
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
  const resposta = (saida.texto ?? "").trim();
  if (!resposta) throw new Error("resposta vazia do modelo");
  return resposta;
}

export async function conversar(
  deps: Dependencias,
  entrada: { token?: unknown; texto?: unknown; contexto?: unknown },
): Promise<ResultadoConversa> {
  const agora = deps.agora?.() ?? Date.now();
  const texto = String(entrada.texto ?? "").trim();
  if (!texto || texto.length > MAX_CHARS_MENSAGEM) return { ok: false, motivo: "mensagem_invalida" };
  const contexto = entrada.contexto == null
    ? null
    : normalizarContextoDemo(entrada.contexto);
  if (entrada.contexto != null && !contexto) {
    return { ok: false, motivo: "mensagem_invalida" };
  }
  const { admin } = deps;

  try {
    const linha = await lerSessao(admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };
    if (linha.status === "interrompida") return { ok: false, motivo: "encerrada" };
    const estado = estadoDaSessao(linha, agora);
    if (estado !== "ativa") return { ok: false, motivo: estado };

    const conducao = deps.responder
      ? { conteudo: "", versao: null }
      : await resolverDocumento(admin, "demonstracao");
    if (!deps.responder && !conducao.conteudo.trim()) {
      await registrar("demo_sem_documento", "error", "demonstração sem documento `demonstracao` ativo no Admin");
      return { ok: false, motivo: "indisponivel" };
    }

    // Reserva o turno ANTES de gastar o modelo: duas mensagens ao mesmo tempo
    // não podem passar do teto (a segunda perde a corrida e é avisada).
    const turnosAntes = linha.turnos;
    const { data: reservado, error: erroReserva } = await admin
      .from(TABELA)
      .update({ turnos: turnosAntes + 1, documento_versao: conducao.versao })
      .eq("id", linha.id)
      .eq("turnos", turnosAntes)
      .select("id");
    if (erroReserva) throw erroReserva;
    if (!Array.isArray(reservado) || reservado.length === 0) return { ok: false, motivo: "concorrente" };

    const { data: hist, error: erroHist } = await admin
      .from(MENSAGENS)
      .select("papel, texto")
      .eq("demonstracao_id", linha.id)
      // O par é inserido junto: created_at pode empatar; pessoa vem antes de Ayla.
      .order("created_at", { ascending: true }).order("papel", { ascending: false }).order("id", { ascending: true });
    if (erroHist) throw erroHist;

    const segundos = segundosRestantes(linha.expira_em, agora);
    const inicioGeracao = Date.now();
    let resposta: string;
    let sugestoes: string[] = [];
    let tipoTurno: TipoTurnoDemo = "orientacao";
    try {
      if (deps.responder) {
        ({ resposta, sugestoes, tipoTurno } = await deps.responder({
          admin, demoId: linha.id, turno: turnosAntes + 1, nome: linha.nome,
          historico: (hist ?? []) as MensagemHistorico[], texto, segundos,
          contexto,
        }));
      } else resposta = await gerarResposta(deps, {
        conducao: conducao.conteudo,
        nome: linha.nome,
        historico: (hist ?? []) as MensagemHistorico[],
        texto,
        segundos,
      });
    } catch (e) {
      // A reserva não pode transformar uma falha técnica/editorial em um
      // turno consumido. O CAS mantém a proteção contra concorrência e torna
      // segura uma nova tentativa da mesma mensagem.
      const { data: liberada, error: erroLiberacao } = await admin
        .from(TABELA)
        .update({ turnos: turnosAntes })
        .eq("id", linha.id)
        .eq("turnos", turnosAntes + 1)
        .select("id");
      const reservaLiberada = !erroLiberacao && Array.isArray(liberada) && liberada.length === 1;
      await registrar("demo_modelo_falhou", "error", "modelo indisponível na demonstração", {
        demo_id: linha.id,
        turno: turnosAntes + 1,
        duracao_ms: Date.now() - inicioGeracao,
        reserva_liberada: reservaLiberada,
        erro: erroSeguroParaLog(e),
        ...(erroLiberacao ? { erro_liberacao: erroSeguroParaLog(erroLiberacao) } : {}),
      });
      return { ok: false, motivo: "indisponivel" };
    }

    if (deps.responder && tipoTurno === "seguranca") {
      await registrar("demo_emergencia_atual", "warn", "demonstração interrompida por urgência atual", {
        demo_id: linha.id,
        turno: turnosAntes + 1,
      });
    }

    const { error: erroMsgs } = await admin.from(MENSAGENS).insert([
      { demonstracao_id: linha.id, papel: "pessoa", texto },
      { demonstracao_id: linha.id, papel: "ayla", texto: resposta, etapa: tipoTurno },
    ]);
    if (erroMsgs) throw erroMsgs;

    if (deps.responder && tipoTurno === "seguranca") {
      const { data: interrompida, error: erroInterrupcao } = await admin
        .from(TABELA)
        .update({
          status: "interrompida",
          etapa_servidor: "encerrada",
          encerrada_em: iso(agora),
          ultima_atividade_em: iso(agora),
        })
        .eq("id", linha.id)
        .eq("status", "em_andamento")
        .select("id");
      if (erroInterrupcao) throw erroInterrupcao;
      if (!Array.isArray(interrompida) || interrompida.length !== 1) {
        throw new Error("estado terminal de segurança não foi persistido");
      }
    }

    return {
      ok: true,
      resposta,
      ...(deps.responder ? { sugestoes, tipoTurno } : {}),
      segundosRestantes: segundos,
      estado: estadoDaSessao({
        ...linha,
        turnos: turnosAntes + 1,
        encerrada_em: tipoTurno === "seguranca" ? iso(agora) : linha.encerrada_em,
      }, agora),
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
  | { ok: true; resumoEnviado: boolean; linkCadastro: string; resumo?: string; resumoAssinatura?: string }
  | { ok: false; motivo: "token_invalido" | "encerrada" | "resumo_invalido" | "envio_falhou" | "erro" };

export async function encerrar(
  deps: Dependencias,
  entrada: {
    token?: unknown;
    linkCadastro: string;
    enviarResumo?: boolean;
    motivoSatisfacao?: unknown;
    resumo?: unknown;
    resumoAssinatura?: unknown;
  },
): Promise<ResultadoEncerramento> {
  const agora = deps.agora?.() ?? Date.now();
  const { admin } = deps;
  const linkCadastro = entrada.linkCadastro;

  try {
    const linha = await lerSessao(admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };
    if (linha.status === "interrompida") return { ok: false, motivo: "encerrada" };

    const encerradaAntes = Boolean(linha.encerrada_em);
    if (!encerradaAntes) {
      const { error } = await admin
        .from(TABELA)
        .update({ encerrada_em: iso(agora) })
        .eq("id", linha.id)
        .is("encerrada_em", null);
      if (error) throw error;
    }
    if (!encerradaAntes) {
      const motivoSatisfacao = String(entrada.motivoSatisfacao ?? "").trim().slice(0, 120);
      await registrar("demo_encerrada_satisfeita", "info", "visitante encerrou a Demo satisfeita", {
        demo_id: linha.id,
        motivo: motivoSatisfacao || null,
        turnos: linha.turnos,
      });
    }
    const { data: hist, error: erroHist } = await admin
      .from(MENSAGENS)
      .select("papel, texto")
      .eq("demonstracao_id", linha.id)
      // O par é inserido junto: created_at pode empatar; pessoa vem antes de Ayla.
      .order("created_at", { ascending: true }).order("papel", { ascending: false }).order("id", { ascending: true });
    if (erroHist) throw erroHist;
    const mensagens = (hist ?? []) as MensagemHistorico[];
    // Sem conversa não há o que resumir — e nada é enviado nem gerado.
    if (!mensagens.some((m) => m.papel === "pessoa")) return { ok: true, resumoEnviado: false, linkCadastro };

    const gerarResumo = async () => {
      const transcricao = mensagens
        .map((m) => `${m.papel === "pessoa" ? "Você" : "Ayla"}: ${m.texto}`)
        .join("\n\n");
      let problemas: ReturnType<typeof problemasQualidadeResumoDemo> = [];
      let resumo = "";
      for (let tentativa = 0; tentativa < 2; tentativa++) {
        const saida = await deps.gerar({
          provider: PROVIDER,
          model: MODELO_CONVERSA[PROVIDER],
          system: tentativa === 0
            ? SYSTEM_RESUMO
            : `${SYSTEM_RESUMO}\n\n${instrucaoReformularResumoDemo(problemas)}`,
          messages: [{ role: "user", content: `<conversa>\n${transcricao}\n</conversa>` }],
          maxTokens: 1500,
          esforcoRaciocinio: "low",
        });
        resumo = normalizarResumoFinalDemo((saida.texto ?? "").trim(), linha.nome);
        if (!resumo) throw new Error("resumo vazio");
        problemas = problemasQualidadeResumoDemo(resumo);
        if (problemas.length === 0) return resumo;
        await registrar("demo_resumo_reformulado", "info", "resumo rejeitado pela auditoria editorial", {
          demo_id: linha.id,
          problemas,
          tentativa: tentativa + 1,
        });
      }
      throw new Error(`resumo com desvio editorial: ${problemas.join(",")}`);
    };

    // Primeiro a pessoa vê o resumo na tela; só depois escolhe se quer enviar.
    if (entrada.enviarResumo === false) {
      const resumo = await gerarResumo();
      const resumoAssinatura = deps.assinarResumo(linha.id, resumo);
      await registrar("demo_resumo_preparado", "info", "resumo exibido antes da escolha de envio", {
        demo_id: linha.id,
      });
      return { ok: true, resumoEnviado: false, linkCadastro, resumo, resumoAssinatura };
    }
    if (linha.resumo_enviado_em) return { ok: true, resumoEnviado: true, linkCadastro };

    const resumo = String(entrada.resumo ?? "").trim();
    const resumoAssinatura = String(entrada.resumoAssinatura ?? "");
    if (!deps.validarResumo(linha.id, resumo, resumoAssinatura)) {
      await registrar("demo_resumo_rejeitado", "warn", "resumo não corresponde à versão exibida", {
        demo_id: linha.id,
      });
      return { ok: false, motivo: "resumo_invalido" };
    }

    // Reserva primeiro: dois "enviar no WhatsApp" ao mesmo tempo mandam UM resumo.
    const { data: reserva, error: erroReserva } = await admin
      .from(TABELA)
      .update({ resumo_reservado_em: iso(agora) })
      .eq("id", linha.id)
      .is("resumo_reservado_em", null)
      .select("id");
    if (erroReserva) throw erroReserva;
    if (!Array.isArray(reserva) || reserva.length === 0) return { ok: true, resumoEnviado: true, linkCadastro };

    const liberarReserva = () =>
      admin.from(TABELA).update({ resumo_reservado_em: null }).eq("id", linha.id);

    try {
      const telefone = deps.revelarTelefone(linha.telefone_cifrado ?? linha.telefone_e164);
      await deps.enviarWhatsApp({
        phoneE164: telefone,
        texto: textoDoResumo({ resumo }),
      });
    } catch (e) {
      // Devolve a reserva: um novo "encerrar" pode tentar de novo.
      await liberarReserva();
      await registrar("demo_resumo_falhou", "error", "resumo da demonstração não foi enviado", {
        demo_id: linha.id,
        erro: e instanceof Error ? e.message : "erro",
      });
      return { ok: false, motivo: "envio_falhou" };
    }

    const { error: erroEnviado } = await admin
      .from(TABELA)
      .update({ resumo_enviado_em: iso(deps.agora?.() ?? Date.now()) })
      .eq("id", linha.id);
    if (erroEnviado) throw erroEnviado;
    await registrar("demo_resumo_enviado", "info", "resumo da demonstração enviado", { demo_id: linha.id });
    return { ok: true, resumoEnviado: true, linkCadastro, resumo, resumoAssinatura };
  } catch (e) {
    await registrar("demo_encerramento_erro", "error", "falha ao encerrar a demonstração", {
      erro: e instanceof Error ? e.message : "erro",
    });
    return { ok: false, motivo: "erro" };
  }
}

const EVENTOS_DEMO = new Set([
  "contexto_concluido",
  "avaliacao_compreensao_positiva",
  "avaliacao_compreensao_ajuste",
  "avaliacao_rotina_positiva",
  "avaliacao_rotina_ajuste",
  "avaliacao_utilidade_alta",
  "avaliacao_utilidade_media",
  "avaliacao_utilidade_baixa",
  "encerramento_aberto",
  "link_copiado",
  "indicacao_aberta",
  "assinatura_aberta",
]);

export async function registrarEventoDemo(
  deps: Pick<Dependencias, "admin">,
  entrada: { token?: unknown; evento?: unknown },
): Promise<{ ok: true } | { ok: false; motivo: "token_invalido" | "mensagem_invalida" | "erro" }> {
  const evento = String(entrada.evento ?? "");
  if (!EVENTOS_DEMO.has(evento)) return { ok: false, motivo: "mensagem_invalida" };
  try {
    const linha = await lerSessao(deps.admin, entrada.token);
    if (!linha || !linha.verificado_em) return { ok: false, motivo: "token_invalido" };
    await registrar(`demo_${evento}`, "info", "ação na jornada da demonstração", {
      demo_id: linha.id,
      turnos: linha.turnos,
    });
    return { ok: true };
  } catch {
    return { ok: false, motivo: "erro" };
  }
}

// ─── Admin: simular sem gravar nada ─────────────────────────────────────

/**
 * A simulação do Admin: mesma montagem de prompt da demonstração real, sem
 * linha no banco, sem código, sem limite por número e sem WhatsApp. Usa o
 * RASCUNHO do documento `demonstracao` quando existir — é assim que a
 * responsável testa a condução antes de ativar.
 */
export async function simularNoAdmin(
  deps: Dependencias,
  entrada: { historico: MensagemHistorico[]; texto: string; nome?: string; usarRascunho?: boolean },
): Promise<{ ok: true; resposta: string; versao: number | null; origem: "rascunho" | "ativo" } | { ok: false; motivo: "sem_documento" | "indisponivel" }> {
  const rascunho = entrada.usarRascunho !== false ? await lerRascunho(deps.admin, "demonstracao") : null;
  const doc = await resolverDocumento(deps.admin, "demonstracao", rascunho);
  if (!doc.conteudo.trim()) return { ok: false, motivo: "sem_documento" };
  try {
    const resposta = await gerarResposta(deps, {
      conducao: doc.conteudo,
      nome: entrada.nome?.trim() || "Visitante",
      historico: entrada.historico.slice(-40),
      texto: entrada.texto.slice(0, MAX_CHARS_MENSAGEM),
      segundos: DURACAO_MIN * 60,
    });
    return { ok: true, resposta, versao: doc.versao, origem: rascunho ? "rascunho" : "ativo" };
  } catch {
    return { ok: false, motivo: "indisponivel" };
  }
}
