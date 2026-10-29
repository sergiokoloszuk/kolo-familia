import type { SupabaseClient } from "@supabase/supabase-js";
import { hojeLocalISO, idadeAnos } from "@/lib/idade";
import { chaveTelefoneBR } from "@/lib/telefone";
import {
  ErroEnvioZapi,
  enviarListaBotoes,
  enviarTexto,
  type InboundWhatsApp,
} from "./whatsappSender";
import { podeEnviarProativa } from "./rules";
import { parseInbound, detectarComando } from "./parser";
import {
  membroCampoStorage,
  MEMBRO_CAMPOS_TODOS,
  MEMBRO_CAMPO_LABEL,
} from "@/lib/kolo-vivo/campos";
import {
  subcamposDe,
  parsearSubcampos,
  serializarSubcampos,
} from "@/lib/kolo-vivo/subcampos";
// ⚠️ MESMA FUNÇÃO que o Registro Diário e o editor da web já usam. Um segundo
// detector de transição divergiria do primeiro — e história divergente é pior
// que história ausente.
import { detectarMarcos, type Marco } from "@/lib/kolo-vivo/incorporar";
import { detectarConflitoCrossCampo } from "./conflito-kolo-vivo";
import { rotearFatoSubcampo } from "./incorporar-subcampo";
import { gerarRespostaAyla, type RespostaParams } from "./responder";
import { blocoDiagnosticoRegistrado } from "@/lib/onboarding/diagnostico";
import {
  reservarEnvioProativo,
  proativaIsentaDeCadencia,
  podeIniciarConversa,
} from "./cadencia";
import { logEvent, logServerError } from "@/lib/log";
import { descricaoCuidador, type CuidadorDescrito, type Genero } from "./pronomes";
import { gerarSugestaoRepertorio } from "./repertorio";
import { decidirDedup } from "./dedup-kolo-vivo";
import { decidirDedupDiario } from "./dedup-diario";
import {
  limparNomeAusente,
  templateBoasVindas,
  templateClarificacaoMembro,
  templateBoasVindasComDesafio,
  templateRotinaDiaria,
  templateEngajamento,
  templateComandoAjuda,
  templateComandoPausada,
  templateComandoHorarioMudado,
  templateComandoSair,
  templateTrial,
  templateEmocionalStreak,
  templateInsight,
} from "./messageTemplates";
import { gerarMensagemEspontanea } from "./mensagemEspontanea";
import { traduzirProativa } from "./traduzir";
import { montarPonteWhatsApp, gerarMagicLink, montarPlanoFimDeSemana } from "./ponte";
import { fechamentoReativoRecente } from "@/lib/trial/jornada";
import {
  aguardarTurnoDaMae,
  confirmarTurnoAindaAtual,
  descartarTurnoPendente,
  type ControleTurno,
} from "./lote-inbound";
import {
  novoRastroTurno,
  registrarRastroTurno,
  marco,
  registrarDetalhe,
  registrarLLM,
  registrarPrimeiraResposta,
  type RastroTurno,
} from "./turno-rastro";
import {
  concluirTurnoV2,
  executarPublicacaoTurnoV2,
  finalizarEnvioTurnoV2,
  iniciarEnvioTurnoV2,
  type ControleTurnoV2,
  type ResultadoEnvioTurnoV2,
} from "./turno-coordenacao";
import { pedeUmPlano } from "@/lib/ia/pedido-plano";
import { abreFluxoDeArtefato, atoSobreArtefato } from "@/lib/conducao/ato-artefato";
import {
  etapasDitadasEmLinhas,
  rotinaConversaPendente,
  pediuRotinaExplicitamente,
  portaoDeterministicoDeRotina,
} from "./rotina-guiada";
import { lacunaSugeridaDoTurno } from "./lacuna-decisiva";
import {
  conduzirRotina,
  pedeRotina,
  pedeRotinaDeUmDia,
  pedirRotinaDoDia,
  pedeListaDeRotinas,
  pedeTrazerRotinaExistente,
  listarRotinasDaCrianca,
  trazerRotinaExistente,
  pedeEditarRotina,
  entregarArtefatoImprimivel,
  lerFeedbackDaRotina,
  editarRotina,
} from "./rotina-guiada";
import { classificarIntencao } from "./intent";
import { decidirTurno } from "@/lib/conducao/decisao-do-turno";
import { apurarEstadoDoTurno, blocoDeEstado } from "@/lib/conducao/estado-do-turno";
import { carregarCatalogoSkills, registrarFalhaCatalogoSkills } from "./catalogo-skills";
import { recuperarBoasPraticas, blocoBoasPraticas } from "@/lib/conhecimento/recuperar";
// FASE 4A NO WHATSAPP (10/08/2026) — os MESMOS módulos que a web usa, chamados
// daqui. Nenhum deles é web-only: `carregarPerfilConsultavel`, `secoesDe` e as
// duas constantes de composição vivem em módulos neutros, exatamente como
// `recuperarBoasPraticas` acima, que o WhatsApp já compartilha desde 06/08.
// O que NÃO se reusa é `lib/ia/context.ts` — aquele é o montador da web, com
// dependências (linhas de `skills`, `mensagens_skill`, diários, check-in) que
// este canal não tem. Montador é de cada canal; inteligência é compartilhada.
import { pilotoQuatroA } from "@/lib/conducao/piloto";
import { carregarPerfilConsultavel } from "@/lib/kolo-vivo/consultar";
import { secoesDe, temMaterial } from "@/lib/conducao/base2";
import { montarRastro, registrarRastroConhecimento } from "@/lib/conhecimento/rastro";
import { dividirEmBolhas, ritmoDasBolhas, TETO_ESPERA_SEGUNDOS } from "./bolhas";
import { paraWhatsApp, residuoDeEscrita } from "./apresentacao";
import { decidirConfirmacaoCurta, ehFechamentoSocial, textoFechamentoCurto } from "./confirmacao-curta";
import { semOutrosMembros } from "./membro-escopo";
import { ehFamiliaExperimental, responderExperimental, posTrialAtivo } from "./experimental";
import { atenderDesconhecido } from "./desconhecido";
import { classificarFeedbackRotina } from "./rotina-feedback";
import { apontaParaPendente } from "./rotina-retomada";
import { dispararGeracao } from "./rotina-guiada";
import { resolverRotinaOrfa, rotinaOrfaDaFamilia } from "./rotina-reconciliacao";
import { pedeArtefatoImprimivel, apontaProRecente } from "./rotina-pdf-rota";
import { resolverMembroAlvo, textoDoTurnoSemResposta } from "./membro-alvo";
import {
  segurancaAberta,
  mensagemPedeSeguranca,
  textoSegurancaSemAcesso,
  notaDeSeguranca,
  respostaOrientouEmergencia,
  riscoEhAtual,
  segurancaFoiEncaminhada,
} from "./estado-seguranca";
import { primeiroNomeConfiavel, primeiroNomeCriancaConfiavel } from "./crianca-nome";
import { criarOuReusarIntencaoLudico } from "@/lib/ludico/intencao";
import { TEMAS } from "@/lib/conducao/temas";
import {
  deveMostrarMenu,
  escolhaDoMenu,
  montarTextoDoMenu,
  TIPO_ENTRADA_GUIADA,
} from "./entrada-guiada-estado";
import { criarLinkAcesso, pedeAcessoAoApp } from "@/lib/auth/acesso-link";
import {
  criancaPendente,
  resolverCriancaPendente,
  templateConviteCriancaEspecifica,
} from "./crianca-especifica";
import { extrairESalvarEventos } from "./eventos";
import {
  medirExtratorEmSombra,
  extratorSombraLigado,
  extrairDoTurno,
  metricasDaProposta,
  type TurnoParaSombra,
} from "./extrator-sombra";
import type { Via } from "@/lib/conhecimento/fato";
import {
  decidirConviteDePerfil,
  destinoDoConvite,
  fraseDoConvite,
  TIPO_CONVITE_PERFIL,
} from "./convite-perfil";
import {
  escritorDoPerfil,
  planejarEscritaDeFatos,
  type FatoParaEscrever,
} from "./extrator-escrita";
import { montarKoloVivoResumo } from "@/lib/kolo-vivo/incorporar";
import { acessoLiberado } from "@/lib/auth/acesso";
import { classificarAreasDiario } from "@/lib/ia/classificar-area";
import type { AylaTipoProativa, AylaTipoReativa, ParserResult } from "./types";
import {
  aprofundamentoGlobalLigado,
  atualizarOferta,
  buscarFallbackPendente,
  criarOferta,
  decidirAprofundamento,
  escolhasDaOferta,
  existeOfertaRecente,
  gerarRespostaAprofundada,
  idDoBotao,
  labelDaEscolha,
  lerIdDoBotao,
  ramoDoFallback,
  ramosDaEscolha,
  registrarSeguimentoAprofundamento,
  respostaPedeRetornoDaFamilia,
  reivindicarOferta,
  textoDaOferta,
  textoDoFallback,
  type RamoAprofundamento,
} from "./aprofundamento";
import {
  OBJETIVOS_HISTORIA,
  OBJETIVO_ESCOLHA_AYLA,
  detectarEntregaHistoria,
  guiaHistoriaNoLudico,
  idDoBotaoObjetivoHistoria,
  lerIdDoBotaoObjetivoHistoria,
  objetivoDaHistoriaExplicito,
  objetivoHistoriaDoFallback,
  respostaPareceHistoria,
  type EscolhaObjetivoHistoria,
} from "./historia-whatsapp";
import { planosWhatsappLigados } from "./plano-disponibilidade";

/**
 * Orchestrator da Ayla — PRD §12.4. Os dois pontos de entrada:
 *
 *   - sendRotinaDiaria(supabase, familyId): chamado pelo cron diário
 *   - processInbound(supabase, inbound): chamado pelo webhook quando
 *     uma mensagem é recebida
 *
 * Esta camada:
 *   1. Aplica as regras de não-colisão (rules.ts)
 *   2. Despacha pra Z-API via whatsappSender
 *   3. Persiste em ayla_messages (todos os turnos, in/out)
 *   4. Atualiza ayla_daily_checkins quando inbound vira registro
 *   5. Cria sugestao_perfil_vivos quando parser sugere
 *   6. Cria diarios quando parser tem confiança suficiente
 */

export type EnvioResultado =
  /**
   * `enviada: true` = a Z-API ACEITOU (HTTP 200). Não é entrega, não é
   * recebimento e não é leitura — ver `whatsappSender.enviarTexto`. E
   * `messageId` pode ser null: 200 sem id acontece, e inventar um id ("unknown")
   * é pior que assumir que não veio.
   */
  | {
      enviada: true;
      messageId: string | null;
      aylaMessageId?: string | null;
      metrica?: { aceitoEmMs: number; provedorMs: number; persistenciaMs: number };
    }
  | { enviada: false; motivo: string };

// ============================================================
// PROATIVA: Boas-vindas — primeira mensagem após onboarding
// ============================================================

/** O guia da plataforma. Mesmo vídeo do app — uma URL só no produto. */
const LINK_GUIA_KOLO = "https://www.tella.tv/video/como-usar-a-kolo-familia-guia-completo-gy18";

/**
 * A família CLICOU pra ver o guia no app? Só o clique conta, e vale nas DUAS
 * portas: o card do fim do cadastro e o da Home. Considerar só a Home deixaria
 * de fora justamente quem viu no onboarding e nunca voltou lá.
 *
 * `onboarding_video_exibido` NÃO entra: ele só prova que a tela carregou.
 *
 * Em falha, assume que SIM — mandar o link de novo pra quem já viu incomoda
 * mais do que deixar de mandar pra quem não viu.
 */
async function abriuGuiaNoApp(supabase: SupabaseClient, familyId: string): Promise<boolean> {
  try {
    const { data } = await supabase
      .from("user_events")
      .select("id")
      .eq("family_account_id", familyId)
      .in("evento", ["home_video_aberto", "onboarding_video_aberto"])
      .limit(1);
    return (data?.length ?? 0) > 0;
  } catch {
    return true;
  }
}

export async function sendBoasVindas(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  console.log("[ayla:boas_vindas] start family=", familyAccountId);
  // Consentimento + não desativada + não pausada + limite diário —
  // todas as regras universais. Como é a primeira mensagem, não há
  // conflito com comercial/engajamento.
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "boas_vindas",
  );
  console.log("[ayla:boas_vindas] gate podeEnviarProativa =", podeRes);
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  // Idempotência: se já enviou boas-vindas pra essa família, não repete.
  const { data: jaEnviada } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "boas_vindas")
    .eq("direcao", "outbound")
    .limit(1);
  console.log("[ayla:boas_vindas] gate idempotencia rows=", jaEnviada?.length ?? 0);
  if ((jaEnviada?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Boas-vindas já enviada." };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  console.log("[ayla:boas_vindas] ctx loaded:", ctx ? {
    whatsapp: ctx.whatsapp_e164,
    nomeMae: ctx.nomeMae,
    membros: ctx.membros.length,
  } : null);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };
  if (ctx.membros.length === 0) {
    return { enviada: false, motivo: "Sem membros atípicos cadastrados." };
  }

  const membroFoco = ctx.membros[0];

  // Desafio que a pessoa marcou no cadastro → boas-vindas PERSONALIZADA (cita o
  // problema + pergunta fácil + oferece áudio), pra puxar a resposta no WhatsApp
  // e cair no plano guiado. Sem desafio → template comum.
  // A lista INTEIRA. Antes era so o [0]: a familia marcava tres coisas e a Ayla
  // se apresentava falando de uma - parecia que nao tinha lido o cadastro.
  const desafios = await carregarDesafiosOnboarding(supabase, membroFoco.id);

  /**
   * O GUIA EM VÍDEO — segunda chance de onboarding, UMA vez.
   *
   * Quem já abriu o vídeo no app não precisa receber o link de novo. Quem não
   * abriu recebe aqui — e só aqui: a boas-vindas é enviada uma única vez por
   * família (a idempotência acima garante), então "oferecer uma vez" sai de
   * graça, sem coluna nova e sem estado novo.
   *
   * ⚠️ O QUE CADA EVENTO PROVA. `onboarding_video_exibido` só diz que o
   * player esteve na tela — não que ela assistiu. `home_video_aberto` diz que
   * ela CLICOU pra ver. Só o segundo conta como "já teve o vídeo nas mãos";
   * tratar o primeiro como "assistiu" seria inventar um dado que não temos.
   */
  const jaAbriuVideo = await abriuGuiaNoApp(supabase, familyAccountId);

  const texto = desafios.length
    ? templateBoasVindasComDesafio({
        nomeMae: ctx.nomeMae,
        nomeMembro: membroFoco.nome,
        genero: membroFoco.genero,
        desafios,
        linkGuia: jaAbriuVideo ? null : LINK_GUIA_KOLO,
      })
    : await templateBoasVindas(supabase, {
        nomeMae: ctx.nomeMae,
        nomeMembro: membroFoco.nome,
        genero: membroFoco.genero,
        seed: `${familyAccountId}-boas-vindas`,
      });

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco.id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "boas_vindas",
  });
}

// ============================================================
// PROATIVA: convite pra definir UMA criança específica
// ============================================================

/** Quantas vezes a Ayla convida antes de deixar em paz, e o intervalo. */
const CONVITE_MAX = 3;
const CONVITE_INTERVALO_DIAS = 3;

/**
 * O campo do nome veio com recado em vez de nome ("Cuido de Várias Crianças.
 * Sou Terapeuta!")? Então nenhuma proativa de engajamento faz sentido — a Ayla
 * explica como funciona e convida a pessoa a escolher UMA criança (nome +
 * idade), inclusive uma que ela atenda ou um caso simulado.
 *
 * Devolve null quando NÃO há pendência (a rotina normal segue), ou o resultado
 * do envio/bloqueio quando há. Convida no máximo CONVITE_MAX vezes, a cada
 * CONVITE_INTERVALO_DIAS — se ela não quer responder, a Ayla não insiste.
 */
async function sendConviteCriancaEspecifica(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date,
): Promise<EnvioResultado | null> {
  const pendente = await criancaPendente(supabase, familyAccountId);
  if (!pendente) return null;

  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "crianca_especifica",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const { data: jaEnviados } = await supabase
    .from("ayla_messages")
    .select("created_at")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "crianca_especifica")
    .order("created_at", { ascending: false });
  const convites = jaEnviados ?? [];
  if (convites.length >= CONVITE_MAX) {
    return { enviada: false, motivo: "Já convidou 3x a definir a criança — não insiste." };
  }
  const ultimo = convites[0]?.created_at as string | undefined;
  if (ultimo) {
    const dias = (agora.getTime() - new Date(ultimo).getTime()) / (24 * 60 * 60 * 1000);
    if (dias < CONVITE_INTERVALO_DIAS) {
      return { enviada: false, motivo: `Convite enviado há ${dias.toFixed(1)} dia(s) — aguardando.` };
    }
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  return await enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: pendente.membroId,
    phone: ctx.whatsapp_e164,
    texto: templateConviteCriancaEspecifica({ nomeMae: ctx.nomeMae, motivo: pendente.motivo }),
    category: "proativa",
    tipo: "crianca_especifica",
    meta: { motivo: pendente.motivo, nome_cru: pendente.nomeCru, tentativa: convites.length + 1 },
  });
}

// ============================================================
// PROATIVA: Rotina diária
// ============================================================

export async function sendRotinaDiaria(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  // Antes de qualquer engajamento: existe uma criança específica pra falar? Se o
  // campo do nome veio com recado, a Ayla PERCEBE e conduz — explica como ela
  // funciona e convida a escolher uma criança (nome + idade). Vai no lugar da
  // rotina do dia, no mesmo horário que já roda.
  const convite = await sendConviteCriancaEspecifica(supabase, familyAccountId, agora);
  if (convite) return convite;

  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "rotina",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };
  if (ctx.membros.length === 0) {
    return { enviada: false, motivo: "Sem membros atípicos cadastrados." };
  }

  // Já enviou rotina hoje? — idempotência por dia
  const inicio = startOfDay(agora);
  const { data: rotinasHoje } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "rotina")
    .gte("created_at", inicio.toISOString())
    .limit(1);
  if ((rotinasHoje?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Rotina já enviada hoje." };
  }

  // Round-robin entre membros: usa data + lista pra escolher
  const idx = Math.abs(hashSeed(`${familyAccountId}-${agora.toDateString()}`)) % ctx.membros.length;
  const membroFoco = ctx.membros[idx];

  // Tenta a Ayla-IA primeiro (3 intenções: acolhimento, voce_sabia,
  // completar_perfil). Se a chamada falhar (rede, modelo, vazio), cai no
  // templateRotinaDiaria estático — rede de segurança preservada.
  let texto: string;
  let intent: string;
  try {
    const ai = await gerarMensagemEspontanea(supabase, {
      familyId: familyAccountId,
      agora,
      membroFocoId: membroFoco.id,
    });
    texto = ai.texto;
    intent = `ai:${ai.intent}`;
  } catch (e) {
    console.warn(
      "[ayla:rotina] gerador IA falhou, caindo no template estático:",
      e instanceof Error ? e.message : e,
    );
    texto = await templateRotinaDiaria(supabase, {
      nomeMae: ctx.nomeMae,
      nomeMembro: membroFoco.nome,
      genero: membroFoco.genero,
      seed: `${familyAccountId}-${agora.toDateString()}`,
    });
    intent = "fallback:template";
  }

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco.id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "rotina",
    meta: { intent },
  });
}

// ============================================================
// PROATIVA: Follow-up de plano (Fase 4 — ciclo de aprendizado)
// ============================================================

/**
 * Alguns dias depois de um plano, a Ayla pergunta se a mãe testou e como
 * foi — com um magic-link que abre o plano no app, onde ela marca o
 * resultado num toque (captura confiável; sem depender de texto livre).
 * O que ela responde lá realimenta os próximos planos.
 *
 * Respeita todas as regras de proativa (janela, cap diário, consentimento).
 * Idempotência por plano: marca `seguimento_enviado_em` ao enviar.
 */
export async function sendPlanoSeguimento(
  supabase: SupabaseClient,
  familyAccountId: string,
  plano: { id: string; tema: string | null; membro_atipico_id: string | null },
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  if (!planosWhatsappLigados()) {
    return { enviada: false, motivo: "Planos no WhatsApp estão suspensos." };
  }
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "plano_seguimento",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const link = await gerarMagicLink(supabase, {
    familyId: familyAccountId,
    next: `/planos/${plano.id}`,
  });
  if (!link) return { enviada: false, motivo: "Não consegui gerar o link do plano." };

  const membro = plano.membro_atipico_id
    ? ctx.membros.find((m) => m.id === plano.membro_atipico_id)
    : null;
  const tema = (plano.tema ?? "").trim();
  const refTema = tema ? ` sobre ${tema}` : "";
  const refMembro = citarCrianca(membro, "para");
  const texto = `Oi, ${ctx.nomeMae}! Lembra do plano${refTema} que montei${refMembro}? Você chegou a testar? Me conta rapidinho como foi — assim eu deixo os próximos cada vez mais certeiros. É só tocar aqui, você já entra direto:\n${link}`;

  const r = await enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: plano.membro_atipico_id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "plano_seguimento",
    meta: { plano_id: plano.id },
  });

  if (r.enviada) {
    await supabase
      .from("planos")
      .update({ seguimento_enviado_em: agora.toISOString() })
      .eq("id", plano.id);
  }
  return r;
}

/**
 * PROATIVA: a sequência ajudou? — UMA vez, e só uma.
 *
 * Irmã de `sendPlanoSeguimento`, e de propósito: a rotina virou artefato tanto
 * quanto o plano (vira linhas, cartões e um PDF que a família cola na parede)
 * e não tinha nenhuma volta. A família montava a sequência e nunca mais se
 * falava nela — nem quando parava de ser necessária.
 *
 * A garantia de "no máximo uma retomada" é `seguimento_enviado_em` (0075),
 * marcado no envio. Quem já contou espontaneamente que funcionou tem
 * `resultado` preenchido e sai da fila antes de chegar aqui — é assim que a
 * mãe não recebe "você chegou a testar?" no dia seguinte a ter dito que deu
 * certo.
 */
export async function sendRotinaSeguimento(
  supabase: SupabaseClient,
  familyAccountId: string,
  rotina: { id: string; nome: string | null; membro_atipico_id: string | null },
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "rotina_seguimento",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const link = await gerarMagicLink(supabase, {
    familyId: familyAccountId,
    next: `/ludico/rotinas/${rotina.id}`,
  });
  // Sem link não se manda: a pergunta pede que ela olhe a sequência, e mandar
  // sem o caminho pra ela vira cobrança.
  if (!link) return { enviada: false, motivo: "Não consegui gerar o link da rotina." };

  const membro = rotina.membro_atipico_id
    ? ctx.membros.find((m) => m.id === rotina.membro_atipico_id)
    : null;
  const nome = (rotina.nome ?? "").trim();
  const refRotina = nome ? ` de ${nome.toLowerCase()}` : "";
  const refMembro = citarCrianca(membro, "de");
  // Pergunta o que MUDOU, não se gostou: é isso que muda a próxima orientação.
  const texto = `Oi, ${ctx.nomeMae}! Vocês chegaram a usar aquela sequência${refRotina}${refMembro}? Queria saber se ela facilitou alguma parte — ou se tem algum trecho que a gente precisa ajustar. É só tocar aqui:
${link}

E, quando outro momento do dia estiver difícil, pode me contar do seu jeito. Eu também posso ajudar a transformar essa situação em uma sequência.`;

  const r = await enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: rotina.membro_atipico_id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "rotina_seguimento",
    meta: { rotina_id: rotina.id },
  });

  if (r.enviada) {
    await supabase
      .from("rotinas")
      .update({ seguimento_enviado_em: agora.toISOString() })
      .eq("id", rotina.id);
  }
  return r;
}

// ============================================================
// PROATIVA: Recuperação pós-plano — reabre a conversa que morreu
// ============================================================

/**
 * Quem recebeu um plano e ficou no vácuo: a Ayla reabre a conversa, pergunta se
 * foi ÚTIL (deu direção), oferece continuar o tema, e traz o link caso o PDF não
 * tenha chegado. NÃO cobra execução ("testou?") — o plano pode ser só inspiração.
 * Base do toque de 3 min e do disparo one-off de recuperação. Idempotente (24h).
 */
export async function sendRecuperacaoPlano(
  supabase: SupabaseClient,
  familyAccountId: string,
  plano: { id: string; tema: string | null; membro_atipico_id: string | null },
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  if (!planosWhatsappLigados()) {
    return { enviada: false, motivo: "Planos no WhatsApp estão suspensos." };
  }
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "recuperacao_plano",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  // Idempotência: no máx 1 recuperação por família a cada 24h.
  const desde = new Date(agora.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const { data: ja } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "recuperacao_plano")
    .gte("created_at", desde)
    .limit(1);
  if ((ja?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Recuperação já enviada nas últimas 24h." };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const membro = plano.membro_atipico_id
    ? ctx.membros.find((m) => m.id === plano.membro_atipico_id)
    : null;
  const tema = (plano.tema ?? "").trim();
  const refTema = tema ? ` sobre ${tema}` : "";
  const refMembro = citarCrianca(membro, "para");
  const link = await gerarMagicLink(supabase, {
    familyId: familyAccountId,
    next: `/planos/${plano.id}`,
  });
  const linhaLink = link ? `\n\n(Se não tiver chegado, é só abrir aqui 👉 ${link})` : "";
  const texto = `Oi, ${ctx.nomeMae} 🌿 Montei o plano estratégico${refTema}${refMembro} hoje. Conseguiu abrir? Me conta: você gostou? Acha que vai ajudar no dia a dia de vocês? Se tiver algo que não encaixou, a gente ajusta — e se quiser, seguimos conversando sobre isso sem pressa. 💛${linhaLink}`;

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: plano.membro_atipico_id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "recuperacao_plano",
    meta: { plano_id: plano.id },
  });
}

/**
 * Recuperação pós-ROTINA VISUAL — espelha a do plano.
 *
 * Receber a rotina em cartões ilustrados é o outro momento que ENCANTA (Sérgio,
 * 29/07) — e o encanto se perde se ela abre sozinha e a conversa morre. Ainda
 * por cima os cartões demoram a ser gerados: quando ficam prontos, a mãe já
 * saiu do WhatsApp. Este toque traz ela de volta pra ver o resultado.
 */
export async function sendRecuperacaoRotina(
  supabase: SupabaseClient,
  familyAccountId: string,
  rotina: { id: string; nome: string | null; membro_atipico_id: string | null },
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "recuperacao_rotina",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  // Idempotência 24h — e não empilha com a recuperação do plano no mesmo dia
  // (duas cobranças de feedback seguidas viram chateação).
  const desde = new Date(agora.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const { data: ja } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .in("tipo", ["recuperacao_rotina", "recuperacao_plano"])
    .gte("created_at", desde)
    .limit(1);
  if ((ja?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Já pedi feedback de material nas últimas 24h." };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const membro = rotina.membro_atipico_id
    ? ctx.membros.find((m) => m.id === rotina.membro_atipico_id)
    : null;
  const refNome = (rotina.nome ?? "").trim();
  const refRotina = refNome ? ` "${refNome}"` : "";
  const refMembro = citarCrianca(membro, "de");
  const link = await gerarMagicLink(supabase, {
    familyId: familyAccountId,
    next: `/ludico/rotinas/${rotina.id}`,
  });
  const linhaLink = link ? `\n\n(Pra abrir os cartões: ${link})` : "";
  // "Gostou?" não devolve nada aproveitável. O que a gente precisa saber é ONDE
  // funcionou e ONDE ainda travou — é isso que preserva o que deu certo e muda
  // só o ponto necessário, e é isso que o campo `transicoes[].funcionou` espera.
  const texto = `Oi, ${ctx.nomeMae} 🌿 Conseguiram usar a rotina${refRotina}${refMembro}? Me conta duas coisas: onde funcionou, e onde ainda travou. O que estiver bom eu mantenho, e a gente mexe só no ponto que precisa. 💛${linhaLink}`;

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: rotina.membro_atipico_id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "recuperacao_rotina",
    meta: { rotina_id: rotina.id },
  });
}

// ============================================================
// PROATIVA: Oferta de plano de fim de semana (Fase 5)
// ============================================================

/**
 * Sexta-feira: a Ayla pergunta se a mãe quer um roteiro leve pro fim de
 * semana e convida a contar o que já tá no radar + o que queria que
 * rolasse. A geração em si acontece quando ela responde (ver o gancho no
 * processInbound → montarPlanoFimDeSemana). Idempotente por dia.
 */
export async function sendOfertaFimDeSemana(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  if (!planosWhatsappLigados()) {
    return { enviada: false, motivo: "Planos no WhatsApp estão suspensos." };
  }
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "fim_de_semana",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };
  if (ctx.membros.length === 0) {
    return { enviada: false, motivo: "Sem membros atípicos cadastrados." };
  }

  // Idempotência: no máx 1 oferta de fim de semana por dia.
  const inicio = startOfDay(agora);
  const { data: jaHoje } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "fim_de_semana")
    .gte("created_at", inicio.toISOString())
    .limit(1);
  if ((jaHoje?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Oferta de fim de semana já enviada hoje." };
  }

  // Round-robin entre membros (igual à rotina), pra famílias 2+.
  const idx =
    Math.abs(hashSeed(`${familyAccountId}-fds-${agora.toDateString()}`)) % ctx.membros.length;
  const membroFoco = ctx.membros[idx];

  const texto = `Sexta chegou 🌿 Quer que eu monte um roteiro leve pro fim de semana${membroFoco.nome ? ` com ${membroFoco.nome}` : ""}? Sem grade rígida — só algumas ideias pra encaixar no que rolar. Me conta o que já tá no radar (passeio, casa, nada planejado?) e o que você queria que acontecesse. Ou responde "pode ser" que eu já mando uma sugestão.`;

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco.id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "fim_de_semana",
  });
}

/**
 * Há uma oferta de fim de semana esperando resposta? True quando: existe
 * uma oferta `fim_de_semana` nas últimas 48h, a mãe AINDA não respondeu a
 * ela (nenhum inbound depois) e nenhum plano de fim de semana foi gerado
 * desde então. Calcular ANTES de persistir o inbound atual.
 */
async function ofertaFimDeSemanaPendente(
  supabase: SupabaseClient,
  familyId: string,
  agora: Date,
): Promise<{ membroId: string | null } | null> {
  if (!planosWhatsappLigados()) return null;
  const limite = new Date(agora.getTime() - 48 * 60 * 60 * 1000);
  const { data: ofertas } = await supabase
    .from("ayla_messages")
    .select("created_at, membro_atipico_id")
    .eq("family_account_id", familyId)
    .eq("tipo", "fim_de_semana")
    .eq("direcao", "outbound")
    .gte("created_at", limite.toISOString())
    .order("created_at", { ascending: false })
    .limit(1);
  const oferta = ofertas?.[0];
  if (!oferta) return null;

  const ofertaEm = oferta.created_at as string;

  const { data: respostas } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyId)
    .eq("direcao", "inbound")
    .gt("created_at", ofertaEm)
    .limit(1);
  if ((respostas?.length ?? 0) > 0) return null;

  const { data: planos } = await supabase
    .from("planos")
    .select("id")
    .eq("family_account_id", familyId)
    .eq("origem", "fim_de_semana")
    .gte("created_at", ofertaEm)
    .limit(1);
  if ((planos?.length ?? 0) > 0) return null;

  return { membroId: (oferta.membro_atipico_id as string | null) ?? null };
}

/** Resposta curta e claramente negativa à oferta de fim de semana. */
function ehRecusaFimDeSemana(texto: string): boolean {
  const t = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
  if (t.length > 40) return false; // resposta longa = ela contou algo → gerar
  return /\b(nao|agora nao|hoje nao|nao quero|nao da|nao precisa|depois|talvez depois|fica pra proxima|deixa pra depois)\b/.test(
    t,
  );
}

// ============================================================
// PROATIVA: Engajamento por inatividade
// ============================================================

export async function sendEngajamento(
  supabase: SupabaseClient,
  familyAccountId: string,
  diasInativos: number,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const tipo: AylaTipoProativa =
    diasInativos >= 5 ? "engajamento_5dias" : "engajamento_2dias";

  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    tipo,
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const membroFoco = ctx.membros[0];
  const texto = await templateEngajamento(supabase, {
    diasInativos,
    nomeMae: ctx.nomeMae,
    nomeMembro: membroFoco?.nome ?? "seu filho/sua filha",
    genero: membroFoco?.genero ?? null,
    seed: `${familyAccountId}-eng-${diasInativos}`,
  });

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco?.id ?? null,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo,
  });
}

// ============================================================
// PROATIVA: Trial D-3 e D-0
// ============================================================

/**
 * O FECHAMENTO DO TESTE NÃO PODE SUMIR EM SILÊNCIO — 26/08/2026.
 *
 * ⚠️ O QUE FOI MEDIDO. **223 trials venceram; 11 receberam `trial_d0` (5%).**
 * Das 129 famílias que passavam por consentimento, WhatsApp e desativação,
 * **115 (89%) morriam num portão só: a JANELA PREFERIDA.**
 *
 * A causa é aritmética, não conceitual. O cron comercial roda **uma vez por
 * dia, às 15:00 UTC = 12:00 BRT**, e `podeEnviarProativa` cala fora da janela
 * que a família escolheu. As janelas configuradas na base são quatro, e MEDI a
 * distribuição:
 *
 *   19:00-21:00 .... 134 famílias   ← 12:00 está fora
 *   08:00-10:00 ..... 61 famílias   ← fora
 *   15:00-17:00 ..... 26 famílias   ← fora
 *   12:00-14:00 ..... 15 famílias   ← a ÚNICA que inclui 12:00
 *
 * Ou seja: o fechamento do teste só alcançava **6% da base**, e alcançava por
 * coincidência de horário. A `rotina` funciona porque roda **4× por dia**
 * (11, 15, 18, 22 UTC = 08h, 12h, 15h, 19h BRT) — e essas quatro batidas
 * cobrem exatamente as quatro janelas. O comercial rodava uma vez.
 *
 * ⚠️ A CORREÇÃO NÃO É REMOVER A JANELA. A preferência de horário é da família e
 * existe por um motivo; atropelá-la para vender seria trocar um defeito por
 * outro. A correção é o cron comercial passar a bater nas MESMAS quatro horas
 * da rotina — aí a janela é respeitada E o fechamento acontece.
 *
 * ⚠️ O QUE ISSO EXIGE, E É O RESTO DESTA FUNÇÃO: com quatro tentativas por dia,
 * a idempotência deixa de ser detalhe. `jaEnviouTipoHoje` é a trava, e ela
 * pergunta ao registro do que DE FATO saiu (`ayla_messages`), não a uma
 * reserva — o mesmo princípio do §8 do protocolo.
 *
 * ⚠️ E A TENTATIVA PASSA A DEIXAR RASTRO. Antes, o resultado do cron só existia
 * no JSON da resposta HTTP, que ninguém guarda — foi por isso que "22 podiam
 * receber, 2 receberam" ficou sem explicação por semanas. Agora toda tentativa
 * persiste em `eventos_app`, com o motivo do não-envio.
 */
async function jaEnviouTipoHoje(
  supabase: SupabaseClient,
  familyAccountId: string,
  tipo: string,
  agora: Date,
): Promise<boolean> {
  const inicio = new Date(agora);
  inicio.setHours(0, 0, 0, 0);
  const { data, error } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("direcao", "outbound")
    .eq("tipo", tipo)
    .gte("created_at", inicio.toISOString())
    .limit(1);
  // ⚠️ ERRO NA CONSULTA VIRA "JÁ ENVIOU". Numa dúvida entre calar e repetir, o
  // silêncio de um dia é recuperável na batida seguinte; uma segunda mensagem
  // comercial no mesmo dia não é.
  if (error) return true;
  return (data?.length ?? 0) > 0;
}

/** Toda tentativa de fechamento deixa rastro — enviada ou não, e por quê. */
async function registrarTentativaTrial(p: {
  familyAccountId: string;
  tipo: string;
  diasRestantes: number;
  enviada: boolean;
  motivo?: string;
  erro?: string | null;
}): Promise<void> {
  await logEvent({
    kind: "trial_fechamento_tentativa",
    // `warn` para PERSISTIR: `info` só vai para stdout e some com a retenção da
    // Vercel — que é exatamente como esta cobertura ficou invisível.
    severity: p.enviada ? "warn" : "error",
    persistir: true,
    family_account_id: p.familyAccountId,
    message: `${p.tipo}: ${p.enviada ? "enviada" : `nao enviada — ${p.motivo ?? "?"}`}`.slice(0, 200),
    payload: {
      tipo: p.tipo,
      dia_trial: p.diasRestantes,
      enviada: p.enviada,
      motivo: p.enviada ? null : (p.motivo ?? null),
      canal: "whatsapp",
      erro: p.erro ?? null,
    },
  }).catch(() => {
    /* telemetria nunca derruba o envio */
  });
}

export async function sendTrial(
  supabase: SupabaseClient,
  familyAccountId: string,
  diasRestantes: 3 | 1 | 0,
  agora: Date = new Date(),
  /**
   * O INSTANTE EM QUE O TESTE TERMINA — para o texto não mentir sobre o prazo.
   *
   * ⚠️ O DEFEITO QUE ISTO CORRIGE (28/08/2026, caso Nicole). `runComercial`
   * seleciona o D-0 por DIA DE CALENDÁRIO (`trial_ends_at` entre 00h e 24h de
   * hoje) e nunca compara com o agora. O cron bate às 11, 15, 18 e 22 UTC.
   * Quem vence às 01h29 é selecionada às 11h — nove horas e meia DEPOIS de já
   * estar bloqueada — e recebia "Hoje é o último dia do seu período grátis".
   *
   * MEDI em produção: 86 das 237 contas com teste (36%) vencem antes da
   * primeira batida, e 11 das 15 `trial_d0` já enviadas mentiram sobre o prazo.
   *
   * ⚠️ NÃO É FUSO HORÁRIO. O instante já tinha passado em qualquer fuso: a
   * comparação que faltava é `trial_ends_at > agora`, não uma conversão.
   *
   * ⚠️ POR QUE NÃO DEIXAR DE ENVIAR. Tirar essas famílias da seleção resolveria
   * a mentira e abriria um buraco: 36% da base deixaria de receber QUALQUER
   * fechamento — a regressão exata que a correção de 26/08 acabou de fechar
   * (223 venceram, 11 receberam). Então a família continua sendo alcançada; o
   * que muda é o tempo verbal.
   *
   * Ausente ou nulo → comportamento de sempre. Quem não passa não regride.
   */
  trialEndsAt?: string | null,
): Promise<EnvioResultado> {
  const tipo: AylaTipoProativa =
    diasRestantes === 3 ? "trial_d3" : diasRestantes === 1 ? "trial_d1" : "trial_d0";
  // ⚠️ SÓ AFIRMA A EXPIRAÇÃO COM DATA NA MÃO. Sem `trialEndsAt` legível, o
  // texto continua o de hoje: dizer "acabou" para quem ainda tem horas custaria
  // uma conversão, e a dúvida não é evidência.
  const fim = trialEndsAt ? new Date(trialEndsAt) : null;
  const jaExpirou =
    diasRestantes === 0 && fim !== null && !Number.isNaN(fim.getTime()) && fim <= agora;
  const terminaEm =
    fim !== null && !Number.isNaN(fim.getTime())
      ? new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Sao_Paulo",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(fim)
      : undefined;

  // ⚠️ A TRAVA VEM PRIMEIRO, e antes de qualquer consulta cara. Com quatro
  // batidas por dia, este é o único ponto que impede a família de receber o
  // mesmo fechamento quatro vezes.
  if (await jaEnviouTipoHoje(supabase, familyAccountId, tipo, agora)) {
    // Não registra evento: com quatro batidas por dia, três delas cairiam aqui
    // todo dia para toda família já atendida, e o rastro viraria ruído.
    return { enviada: false, motivo: "ja enviada hoje" };
  }

  // ⚠️ CONVIVÊNCIA COM A JORNADA REATIVA (15/08/2026). O pior resultado desta
  // frente seria a família conversar sobre continuar no D6 e receber, logo
  // depois, uma automática perguntando quase a mesma coisa. Se a conversa já
  // cumpriu a função comercial nas últimas horas, a proativa cala — a família
  // que NÃO conversa continua recebendo, que é a razão de a proativa existir.
  if (await fechamentoReativoRecente(supabase, familyAccountId, agora)) {
    console.log(`[ayla:trial] ${tipo} calado — a conversa já fez o fechamento hoje`);
    const motivo = "fechamento reativo recente";
    await registrarTentativaTrial({ familyAccountId, tipo, diasRestantes, enviada: false, motivo });
    return { enviada: false, motivo };
  }

  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    tipo,
  );
  if (!podeRes.permitido) {
    await registrarTentativaTrial({
      familyAccountId,
      tipo,
      diasRestantes,
      enviada: false,
      motivo: podeRes.motivo,
    });
    return { enviada: false, motivo: podeRes.motivo };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) {
    const motivo = "Sem contexto da família.";
    await registrarTentativaTrial({ familyAccountId, tipo, diasRestantes, enviada: false, motivo });
    return { enviada: false, motivo };
  }

  const texto = await templateTrial(supabase, {
    diasRestantes,
    jaExpirou,
    terminaEm,
    nomeMae: ctx.nomeMae,
    seed: `${familyAccountId}-trial-${diasRestantes}`,
    // ⚠️ SEM `familyId` O LINK CHEGA DESLOGADO — e `/assinatura` é rota
    // autenticada, então ela pararia no `/login`. Com ele, o template gera um
    // link de acesso e a família cai direto no checkout. Ver `linkDeFimDeTeste`.
    familyId: familyAccountId,
  });

  const res = await enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: null,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo,
  });
  await registrarTentativaTrial({
    familyAccountId,
    tipo,
    diasRestantes,
    enviada: res.enviada,
    // `motivo` só existe no ramo de falha — a união é discriminada de propósito.
    motivo: res.enviada ? undefined : res.motivo,
    erro: res.enviada ? null : res.motivo,
  });
  return res;
}

// ============================================================
// CAMPANHA ÚNICA: o vídeo institucional
// ============================================================

/**
 * ESTA FAMÍLIA JÁ RECEBEU O LINK DO GUIA PELO WHATSAPP?
 *
 * A prova sai do PRÓPRIO TEXTO já enviado. O link institucional é literal e
 * único no produto, então procurá-lo em `ayla_messages` responde a pergunta
 * sem coluna nova, sem tabela nova e sem migração — e cobre também quem
 * recebeu pela boas-vindas, que manda o mesmo link por outro caminho.
 *
 * Em falha da consulta devolve `true` (não envia). Repetir para quem já viu
 * incomoda mais do que deixar de mandar para quem não viu.
 */
async function jaRecebeuVideoGuia(
  supabase: SupabaseClient,
  familyAccountId: string,
): Promise<boolean> {
  try {
    const { data } = await supabase
      .from("ayla_messages")
      .select("id")
      .eq("family_account_id", familyAccountId)
      .eq("direcao", "outbound")
      .ilike("texto", "%tella.tv/video/como-usar-a-kolo%")
      .limit(1);
    return (data?.length ?? 0) > 0;
  } catch {
    return true;
  }
}

/**
 * COMO CITAR A CRIANÇA NUMA PROATIVA — nome e concordância, com as duas
 * dúvidas resolvidas no mesmo lugar.
 *
 * ⚠️ POR QUE EXISTE (17/08/2026, caso Paula). As proativas escritas à mão aqui
 * no orquestrador montavam a citação sozinhas, e erravam de dois jeitos:
 *
 *   1. NOME CRU. O campo do nome aceita recado, e `"Meu Filhos"` saiu numa
 *      mensagem como se fosse o nome da criança — noventa segundos antes de
 *      outra mensagem dizer que o nome não tinha vindo no cadastro.
 *   2. GÊNERO ADIVINHADO PELO NOME. Uma delas fazia
 *      `d${nome.endsWith("a") ? "a" : "o"}` — ou seja, decidia o gênero da
 *      criança pela última letra. Todo Nicolas virava menina; todo nome que
 *      não termina em "a" virava menino.
 *
 * A regra: nome só quando É nome (`primeiroNomeCriancaConfiavel`),
 * concordância só quando o gênero está REGISTRADO, e neutro em qualquer
 * dúvida. Nunca bloqueia a mensagem — sem nome utilizável a citação some e a
 * frase segue de pé.
 */
function citarCrianca(
  membro: { nome?: string | null; genero?: string | null } | undefined | null,
  preposicao: "de" | "para",
): string {
  const nome = primeiroNomeCriancaConfiavel(membro?.nome);
  if (!nome) return "";
  if (preposicao === "para") return ` pra ${nome}`;
  // "de" com concordância: "da Manu" / "do Pedro" quando o gênero é dado
  // REGISTRADO; "de Manu" quando não é — correto em português e sem palpite.
  const g = (membro?.genero ?? "").trim().toLowerCase();
  if (g === "feminino") return ` da ${nome}`;
  if (g === "masculino") return ` do ${nome}`;
  return ` de ${nome}`;
}

/**
 * O texto da campanha. É ATIVAÇÃO, não lembrete de trial: nada de preço, nada
 * de "seu teste acaba em X dias", e sem pergunta no fim — se ela responder, a
 * Ayla conversa; se não responder, o vídeo trabalha sozinho.
 *
 * ⚠️ GÊNERO: a frase sobre a evolução é NEUTRA de propósito ("acompanhar a
 * evolução", nunca "a evolução dele"). O nome da criança só entra quando
 * existe, e sem pronome — assim a mensagem não erra o gênero de ninguém,
 * inclusive nas famílias onde o campo não está preenchido.
 */
export function textoVideoGuia(params: {
  nomeMae: string | null;
  nomeMembro: string | null;
}): string {
  const ola = params.nomeMae?.trim() ? `Oi, ${params.nomeMae.trim()} 💛` : "Oi 💛";
  // ⚠️ NOME SÓ QUANDO É NOME (17/08/2026). Aqui saía o campo cru: a família da
  // Paula recebeu "montar histórias do Meu Filhos" e, 90 segundos depois, a
  // mensagem que pede o nome verdadeiro. Sem nome utilizável a frase segue
  // inteira, só sem a citação — a campanha nunca deixa de sair por isso.
  //
  // `nomeMae` NÃO precisa do mesmo tratamento: `loadFamiliaParaEnvio` já o
  // passa por `primeiroNomeConfiavel`. Filtrar de novo seria a segunda fonte.
  const nomeCrianca = primeiroNomeCriancaConfiavel(params.nomeMembro);
  const daCrianca = nomeCrianca ? ` de ${nomeCrianca}` : "";
  const aCrianca = nomeCrianca ? ` sobre ${nomeCrianca}` : "";
  return `${ola}

Quero te mostrar uma coisa rápida que pode ajudar nesses dias de teste.

Gravamos um vídeo curto mostrando a Kolo por dentro: como conversar comigo, criar planos e rotinas visuais, montar histórias${daCrianca}, registrar o que acontece no dia e acompanhar a evolução.

🎥 ${LINK_GUIA_KOLO}

E o mais importante: você não precisa saber qual ferramenta usar. Me conta uma situação que está acontecendo${aCrianca} — por texto ou por áudio, do jeito que for mais fácil — que eu te ajudo a achar um caminho.`;
}

/**
 * Envia a campanha do vídeo institucional para UMA família.
 *
 * Ordem das guardas, e cada uma existe por um motivo:
 *   1. `podeEnviarProativa` — consentimento, desativada, pausada, limite
 *      diário, estado de segurança aberto e cadência. É o funil único.
 *   2. `abriuGuiaNoApp` — quem já CLICOU no vídeo (onboarding ou Home) não
 *      precisa do link. `onboarding_video_exibido` NÃO conta: a página ter
 *      carregado não diz que a pessoa assistiu.
 *   3. `jaRecebeuVideoGuia` — a dedup que faz o cron poder rodar 4× por dia
 *      sem mandar 4 mensagens.
 *
 * A 3 é verificada IMEDIATAMENTE antes do envio, e não só na seleção: entre
 * montar a lista e despachar existe uma janela em que a boas-vindas de uma
 * família nova pode ter mandado o mesmo link.
 */
export async function sendVideoGuia(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "video_guia",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  if (await abriuGuiaNoApp(supabase, familyAccountId)) {
    return { enviada: false, motivo: "já abriu o vídeo no app" };
  }
  if (await jaRecebeuVideoGuia(supabase, familyAccountId)) {
    return { enviada: false, motivo: "já recebeu o link por WhatsApp" };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };
  if (!ctx.whatsapp_e164) return { enviada: false, motivo: "sem WhatsApp" };

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: null,
    phone: ctx.whatsapp_e164,
    texto: textoVideoGuia({
      nomeMae: ctx.nomeMae,
      nomeMembro: ctx.membros?.[0]?.nome ?? null,
    }),
    category: "proativa",
    tipo: "video_guia",
  });
}

// ============================================================
// PROATIVA: Emocional streak 7 dias
// ============================================================

export async function sendEmocionalStreak(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "emocional_streak",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const membroFoco = ctx.membros[0];
  const texto = await templateEmocionalStreak(supabase, {
    nomeMae: ctx.nomeMae,
    nomeMembro: membroFoco?.nome ?? "seu filho/sua filha",
    genero: membroFoco?.genero ?? null,
    seed: `${familyAccountId}-streak-${agora.toDateString()}`,
  });

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco?.id ?? null,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "emocional_streak",
  });
}

// ============================================================
// PROATIVA: Insight (lê próximo pendente de ayla_insights)
// ============================================================

export async function sendProximoInsight(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "insight",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  const { data: insight } = await supabase
    .from("ayla_insights")
    .select("id, mensagem_proposta, membro_atipico_id")
    .eq("family_account_id", familyAccountId)
    .eq("enviado", false)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!insight || !insight.mensagem_proposta) {
    return { enviada: false, motivo: "Nenhum insight pendente." };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  const resp = await enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: insight.membro_atipico_id,
    phone: ctx.whatsapp_e164,
    texto: templateInsight(insight.mensagem_proposta),
    category: "proativa",
    tipo: "insight",
  });

  if (resp.enviada) {
    await supabase
      .from("ayla_insights")
      .update({ enviado: true, enviado_em: agora.toISOString() })
      .eq("id", insight.id);
  }
  return resp;
}

// ============================================================
// PROATIVA: Expansão de repertório — Fatia 3.3b
//
// 1×/semana, propõe UMA experiência nova adjacente aos interesses da
// criança. Respeita todas as regras da Ayla (consentimento, pausa, limite
// 2/dia, silêncio>10d) + cadência semanal + nunca repete o que ela recusou.
// ============================================================

export async function sendRepertorioSugestao(
  supabase: SupabaseClient,
  familyAccountId: string,
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: familyAccountId, agora },
    "repertorio_sugestao",
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  // Cadência: no máximo 1 sugestão de repertório a cada 7 dias.
  const seteDiasAtras = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
  const { data: recente } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyAccountId)
    .eq("tipo", "repertorio_sugestao")
    .gte("created_at", seteDiasAtras.toISOString())
    .limit(1);
  if ((recente?.length ?? 0) > 0) {
    return { enviada: false, motivo: "Sugestão de repertório já enviada esta semana." };
  }

  const ctx = await loadFamiliaParaEnvio(supabase, familyAccountId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };
  if (ctx.membros.length === 0) {
    return { enviada: false, motivo: "Sem membros atípicos cadastrados." };
  }

  // Round-robin por semana entre os membros.
  const semana = Math.floor(agora.getTime() / (7 * 24 * 60 * 60 * 1000));
  const membroFoco = ctx.membros[Math.abs(hashSeed(`${familyAccountId}-${semana}`)) % ctx.membros.length];

  const { data: perfil } = await supabase
    .from("perfil_vivo_membro")
    .select("categorias_extras")
    .eq("membro_atipico_id", membroFoco.id)
    .maybeSingle();

  const pref =
    ((perfil?.categorias_extras as { preferencias?: Record<string, unknown> } | null)
      ?.preferencias as Record<string, unknown>) ?? {};
  const lista = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];

  const interesses = [
    ...lista(pref.temas),
    ...lista(pref.midia),
    ...lista(pref.materiais),
  ];
  if (interesses.length === 0) {
    return { enviada: false, motivo: "Sem interesses cadastrados pra sugerir." };
  }
  const evitar = lista(pref.evitar);
  const jaTentados = Array.isArray(pref.experimentos)
    ? pref.experimentos
        .map((e) => (e && typeof e === "object" ? (e as { item?: unknown }).item : null))
        .filter((x): x is string => typeof x === "string")
    : [];

  const texto = await gerarSugestaoRepertorio(
    {
      nomeMae: ctx.nomeMae,
      nomeMembro: membroFoco.nome,
      idadeMembro: idadeAnos(membroFoco.data_nascimento ?? null),
      perfilMembro: membroFoco.perfil ?? null,
      interesses,
      evitar,
      jaTentados,
    },
    { supabase, family_account_id: familyAccountId, feature: "ayla_repertorio" },
  );

  return enviarEPersistir(supabase, {
    family_account_id: familyAccountId,
    membro_atipico_id: membroFoco.id,
    phone: ctx.whatsapp_e164,
    texto,
    category: "proativa",
    tipo: "repertorio_sugestao",
  });
}

// ============================================================
// PROATIVA: Campanha administrativa — PRD §7.13 + §12.5
//
// Aplica todas as regras da Ayla (consentimento, pausa, limite 2/dia,
// silêncio>10d, anti-colisão comercial-pós-crise) + opt-out por categoria.
// "operacional" é comunicado obrigatório (sem opt-out, mas ainda respeita
// consentimento + pausa + silêncio total).
// ============================================================

export type CampanhaCategoria =
  | "informacional"
  | "promocional"
  | "avaliacao"
  | "operacional";

export async function sendCampanha(
  supabase: SupabaseClient,
  params: {
    family_account_id: string;
    campanha_id: string;
    categoria: CampanhaCategoria;
    conteudo_whatsapp: string;
  },
  agora: Date = new Date(),
): Promise<EnvioResultado> {
  const tipo: AylaTipoProativa = (`campanha_${params.categoria}` as AylaTipoProativa);

  // 1. Promoção/novidade exige aceite positivo. Ausência de recusa não é
  // consentimento. Mensagens operacionais continuam separadas.
  if (params.categoria === "promocional" || params.categoria === "informacional") {
    const { data: familia, error: consentimentoError } = await supabase
      .from("family_accounts")
      .select("marketing_consentido_em")
      .eq("id", params.family_account_id)
      .maybeSingle();
    if (consentimentoError || !familia?.marketing_consentido_em) {
      return { enviada: false, motivo: "Sem consentimento para novidades e promoções." };
    }
  }

  // 2. Opt-out por categoria (operacional é exceção — comunicado obrigatório)
  if (params.categoria !== "operacional") {
    const { data: optout } = await supabase
      .from("categorias_optout")
      .select("id")
      .eq("family_account_id", params.family_account_id)
      .eq("categoria", params.categoria)
      .maybeSingle();
    if (optout) {
      return {
        enviada: false,
        motivo: `Família optou-out de '${params.categoria}'.`,
      };
    }
  }

  // 3. Regras Ayla (consentimento, pausa, 2/dia, silêncio total, comercial-pós-crise)
  const podeRes = await podeEnviarProativa(
    supabase,
    { family_account_id: params.family_account_id, agora },
    tipo,
  );
  if (!podeRes.permitido) return { enviada: false, motivo: podeRes.motivo };

  // 4. Carrega contato
  const ctx = await loadFamiliaParaEnvio(supabase, params.family_account_id);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  return enviarEPersistir(supabase, {
    family_account_id: params.family_account_id,
    membro_atipico_id: null,
    phone: ctx.whatsapp_e164,
    texto: params.conteudo_whatsapp,
    category: "proativa",
    tipo,
  });
}

// ============================================================
// REATIVA: processa mensagem recebida (webhook)
// ============================================================

/** Sinais FORTES de que quem escreve é uma criança / não é o titular (número
 * errado no cadastro). Conservador de propósito — falso-positivo só gera um
 * alerta pra admin, nunca bloqueio automático. */
function pareceCrianca(texto: string | null | undefined): boolean {
  const t = (texto ?? "").toLowerCase();
  return (
    /\bsou (uma |um )?crian[çc]a\b/.test(t) ||
    /\bsou (uma |um )?menin[ao]\b/.test(t) ||
    /\bpeguei o (celular|telefone|cel)\b/.test(t) ||
    /\bcelular (do|da) (meu|minha)\b/.test(t)
  );
}

/**
 * A Ayla reativa só entrega o SERVIÇO pra trial-válido / assinante / admin —
 * igual à web (requireActiveWrite). Admin/staff (controle_acessos.ativo) nunca
 * é bloqueado. Expirado recebe um convite gentil pra assinar (não o serviço).
 */
async function aylaServicoLiberado(supabase: SupabaseClient, familyId: string): Promise<boolean> {
  // A regra saiu daqui em 10/08/2026 para `lib/auth/acesso.ts`. Ela estava
  // escrita corretamente NESTE portão e em mais dois — e faltando em outros
  // dois, que foi como uma operadora com trial vencido virou atendida-e-nunca-
  // procurada. Cinco cópias, duas envelhecidas. O comportamento aqui não muda.
  return acessoLiberado(supabase, familyId);
}

/**
 * Criança citada PELO NOME na mensagem atual (famílias 2+). Tem prioridade sobre
 * a "criança da conversa" — se a mãe diz "a Manu", é a Manu, mesmo que a conversa
 * anterior fosse de outro filho (bug Manu→Mario ao trocar de assunto).
 */
function membroMencionado(
  texto: string,
  membros: Array<{ id: string; nome?: string | null }>,
): string | null {
  const t = (texto ?? "").toLowerCase();
  for (const m of membros) {
    const primeiro = (m.nome ?? "").trim().split(/\s+/)[0]?.toLowerCase();
    if (primeiro && primeiro.length >= 3) {
      const re = new RegExp(`\\b${primeiro.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      if (re.test(t)) return m.id;
    }
  }
  return null;
}

/**
 * Qual criança a conversa está tratando AGORA (famílias 2+). Pega o último
 * membro identificado nas mensagens recentes (2h) — pra o plano/rotina não
 * cair no `membros[0]` e trocar de filho no meio (bug Manu→Mario). Null = sem
 * pista recente (aí o handler usa o default).
 */
/**
 * Nasceu uma rotina agora nesta conversa?
 *
 * O sinal de que o "PDF" seco tem referente óbvio. É FATO no banco, não
 * formato de mensagem — foi o formato que quebrou quando a Fase 1 passou a
 * escrever a lista numerada sempre.
 */
async function existeRotinaRecente(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string | null,
): Promise<boolean> {
  try {
    const desde = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    let q = supabase
      .from("rotinas")
      .select("id")
      .eq("family_account_id", familyId)
      .gte("created_at", desde)
      .limit(1);
    if (membroId) q = q.eq("membro_atipico_id", membroId);
    const { data } = await q;
    return (data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

async function criancaDaConversa(supabase: SupabaseClient, familyId: string): Promise<string | null> {
  const desde = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("ayla_messages")
    .select("membro_atipico_id")
    .eq("family_account_id", familyId)
    .not("membro_atipico_id", "is", null)
    .gte("created_at", desde)
    .order("created_at", { ascending: false })
    .limit(1);
  return (data?.[0]?.membro_atipico_id as string | null) ?? null;
}

function temConteudo(v: unknown): boolean {
  if (v == null) return false;
  if (typeof v === "string") return v.trim().length > 1;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.values(v as Record<string, unknown>).some(temConteudo);
  return Boolean(v);
}


/** Marca de reserva do convite — vive em `ayla_send_log`, fora do fluxo de envio. */
const RESERVA_NUDGE = "assinatura_nudge_reserva";
const JANELA_NUDGE_MS = 12 * 60 * 60 * 1000;
/**
 * A reserva olha para trás só o tempo de uma rajada, NÃO as 12h.
 *
 * `ayla_messages` só ganha linha quando o envio de fato sai (ver
 * `enviarEPersistir`), então é ele que sustenta o cooldown — e um envio que
 * falha volta a ser elegível na mensagem seguinte, como deve. Se a reserva
 * também olhasse 12h, uma reserva órfã (o envio falhou depois dela) silenciaria
 * a família por 12h por um convite que nunca chegou.
 */
const JANELA_RAJADA_MS = 2 * 60 * 1000;

/**
 * PODE CONVIDAR ESTA FAMÍLIA PRA ASSINAR AGORA?
 *
 * O nome antigo (`convidouAssinarRecente`) dizia "dedup do convite" e não
 * deduplicava nada: o retorno só escolhia entre o texto longo e o curto, e o
 * envio saía sempre. Toda mensagem que entrava de uma família sem acesso virava
 * um convite.
 *
 * Rochelle (família 7c764314), 23/07/2026: 4 convites em 6 SEGUNDOS (uma rajada de 4 desabafos), e
 * 15 no dia. Onze deles depois de ela já ter pago — porque o acesso só foi
 * gravado 19h depois (isso é outra frente; aqui o que se corrige é a repetição).
 *
 * A checagem tem que sobreviver a invocações simultâneas: numa rajada, as 4
 * leituras podem acontecer antes de qualquer escrita. Por isso o padrão é o
 * mesmo de `reservarEnvioProativo` — RESERVAR primeiro, depois conferir quem
 * chegou antes. A função de lá não serve direto: ela checa segurança, compete
 * contra todas as proativas da janela e aplica isenções de cadência, então o
 * convite bloquearia proativas e seria bloqueado por elas.
 */
/**
 * OS TIPOS QUE JÁ ENTREGARAM O LINK DE ASSINATURA NA JANELA.
 *
 * ⚠️ O DEFEITO QUE ISTO CORRIGE (28/08/2026, caso Nicole). A consulta perguntava
 * só por `assinatura_nudge`. Às 11h01 o cron mandou o fechamento do teste — com
 * link — sob o tipo `trial_d0`; às 11h24 Nicole escreveu "Oi", a reserva não viu
 * nada e mintou um SEGUNDO token. PROVEI POR EXECUÇÃO: duas linhas em
 * `acessos_app` a 23 minutos de distância, ambas `next=/assinatura`, ambas com
 * `usos: 0`.
 *
 * ⚠️ ISTO NÃO MISTURA OS EVENTOS. `trial_d0` continua sendo `trial_d0` em
 * `ayla_messages`, na série histórica e na idempotência diária do cron. O que
 * muda é só o que o COOLDOWN enxerga — e a pergunta que ele faz sempre foi
 * "esta família já recebeu um link de assinatura nas últimas 12h?", não "já
 * recebeu uma mensagem do tipo X?".
 *
 * ⚠️ E POR ISSO NÃO PRECISA REAPROVEITAR TOKEN. Com o cooldown enxergando, o
 * segundo token não chega a ser criado — melhor do que reusar um. Quem escreve
 * dentro da janela continua recebendo CONVERSA; só o link não se repete, e
 * `blocoPosTrial({ podeOferecerLink: false })` manda a Ayla apontar o link que
 * já está logo acima, em vez de calar.
 *
 * `trial_d3` não entra: quem está a três dias do fim ainda tem acesso liberado
 * e nunca alcança este ramo. Acrescentá-lo seria regra morta.
 */
const TIPOS_QUE_JA_LEVARAM_O_LINK = ["assinatura_nudge", "trial_d0"] as const;

export async function reservarConviteAssinatura(
  supabase: SupabaseClient,
  familyId: string,
): Promise<boolean> {
  const agora = Date.now();
  const desde = new Date(agora - JANELA_NUDGE_MS).toISOString();

  // Convite REALMENTE enviado na janela — cobre o histórico e o caso comum.
  const { data: enviados } = await supabase
    .from("ayla_messages")
    .select("id")
    .eq("family_account_id", familyId)
    .eq("direcao", "outbound")
    .in("tipo", TIPOS_QUE_JA_LEVARAM_O_LINK)
    .gte("created_at", desde)
    .limit(1);
  if ((enviados?.length ?? 0) > 0) return false;

  try {
    const { data: minha, error } = await supabase
      .from("ayla_send_log")
      .insert({
        family_account_id: familyId,
        template_key: RESERVA_NUDGE,
        status: "enfileirada",
        payload: { reservadoEm: new Date().toISOString() },
      })
      .select("id, created_at")
      .single();
    // Sem reserva não dá pra resolver corrida — envia, que é o comportamento
    // legítimo (família sem acesso). Repetir é menos grave que emudecer.
    if (error || !minha) return true;

    const { data: naJanela } = await supabase
      .from("ayla_send_log")
      .select("id, created_at")
      .eq("family_account_id", familyId)
      .eq("template_key", RESERVA_NUDGE)
      .gte("created_at", new Date(agora - JANELA_RAJADA_MS).toISOString());

    const perdi = (naJanela ?? []).some(
      (o) =>
        o.id !== minha.id &&
        (String(o.created_at) < String(minha.created_at) ||
          (String(o.created_at) === String(minha.created_at) && String(o.id) < String(minha.id))),
    );
    if (perdi) {
      // Some com a própria reserva: ela não virou envio, e deixá-la para trás
      // bloquearia a janela seguinte por um convite que nunca existiu.
      await supabase.from("ayla_send_log").delete().eq("id", minha.id);
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

/** Avisa a admin (WhatsApp) que um número parece errado/criança, com o número e
 * o link pro Admin. Dedup: no máx 1 alerta por família a cada 24h. */
async function alertarNaoTitular(
  supabase: SupabaseClient,
  familyId: string,
  phone: string,
  texto: string,
): Promise<void> {
  try {
    const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: ja } = await supabase
      .from("ayla_messages")
      .select("id")
      .eq("family_account_id", familyId)
      .eq("direcao", "outbound")
      .eq("texto", "[alerta-nao-titular]")
      .gte("created_at", desde)
      .limit(1);
    if ((ja?.length ?? 0) > 0) return;

    const alerta = process.env.ALERTA_WHATSAPP || "+5511994770067";
    const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    const msg = `⚠️ Kolo: parece que uma criança ou número errado está conversando com a Ayla.\nNúmero: ${phone}\nDisse: "${texto.slice(0, 80)}"\nConfira e bloqueie se precisar:\n${base}/admin/familias`;
    await enviarTexto({ phoneE164: alerta, texto: msg });
    await supabase.from("ayla_messages").insert({
      family_account_id: familyId,
      direcao: "outbound",
      texto: "[alerta-nao-titular]",
      tipo: "campanha_operacional",
    });
  } catch (e) {
    console.warn("[ayla] alerta não-titular falhou:", e instanceof Error ? e.message : e);
  }
}

/**
 * BUSCA A FAMÍLIA PELO TELEFONE — e distingue os três desfechos que antes eram um só.
 *
 * O bug (02/08/2026): a consulta ignorava o `error`. Com o banco instável, `data`
 * vinha `undefined`, virava `[]`, e o chamador concluía "número não cadastrado"
 * para um número que ESTÁ cadastrado. Falha de infraestrutura virava classificação
 * de negócio. O telefone nunca foi o problema: `chaveTelefoneBR` é simétrica e a
 * família casa (verificado em produção, 76 famílias, zero colisão de chave).
 *
 * ⚠️ LACUNA DE PRODUTO, consciente: quando isto devolve `erro`, A MENSAGEM DA
 * FAMÍLIA SE PERDE. Não existe fila durável nem reprocessamento de inbound. E não
 * dá para pedir reentrega à Z-API: o webhook responde 200 dentro de `after()`,
 * ANTES deste código rodar (`app/api/ayla/webhook/route.ts`) — de propósito, porque
 * responder devagar fazia a Z-API reenviar e duplicar respostas. Mudar isso é
 * redesenho, não conserto. Enquanto não houver fila, o melhor possível é o
 * incidente ficar registrado em vez de virar silêncio inexplicado.
 *
 * 💸 DÍVIDA TÉCNICA: carregar TODAS as famílias para achar uma por telefone não
 * escala. Hoje são 76 e o custo é irrelevante; o teto do PostgREST corta em 1000
 * por padrão, e acima disso famílias ficariam invisíveis EM SILÊNCIO — a mesma
 * classe de falha do incidente Thamires. O limite abaixo é explícito e avisa ao
 * encostar. O desenho certo é buscar pelo registro/candidatos de telefone em vez
 * de varrer a tabela; não foi feito agora para não mudar a semântica do casamento.
 */
export const LIMITE_FAMILIAS = 2000;

export type BuscaFamilia =
  | { tipo: "erro"; erro: string }
  | {
      tipo: "ok";
      familia: { id: string; whatsapp_e164: string } | null;
      total: number;
      truncou: boolean;
    };

export async function encontrarFamiliaPorTelefone(
  supabase: SupabaseClient,
  phoneE164: string,
): Promise<BuscaFamilia> {
  const chave = chaveTelefoneBR(phoneE164);
  const { data, error } = await supabase
    .from("family_accounts")
    .select("id, whatsapp_e164")
    .not("whatsapp_e164", "is", null)
    .limit(LIMITE_FAMILIAS);

  // O `error` é a única coisa que distingue "banco falhou" de "ninguém casa".
  if (error) return { tipo: "erro", erro: error.message || "erro desconhecido" };
  // Sem erro e sem data é resposta malformada — tratar como falha, não como vazio.
  if (!data) return { tipo: "erro", erro: "consulta sem erro e sem dados" };

  const linhas = data as Array<{ id: string; whatsapp_e164: string }>;
  const familia =
    linhas.find((f) => chaveTelefoneBR(f.whatsapp_e164) === chave) ?? null;

  return {
    tipo: "ok",
    familia,
    total: linhas.length,
    truncou: linhas.length >= LIMITE_FAMILIAS,
  };
}

/**
 * A RESPOSTA DE UMA CLARIFICAÇÃO RETOMA O PEDIDO QUE A CAUSOU.
 *
 * Guarda-se o texto original no `metadata` da própria pergunta — sem tabela
 * nova, sem migração. Se a última fala da Ayla foi "Mario ou Manu?" e esta
 * mensagem nomeia uma das crianças, devolvemos o pedido inteiro de volta ao
 * roteamento, já com a criança resolvida.
 *
 * Conservador de propósito: só retoma quando a resposta é CURTA e casa com o
 * nome de um membro. "Manu" retoma; "deixa pra lá, me conta outra coisa" não.
 */
async function retomarPedidoAposClarificacao(
  supabase: SupabaseClient,
  familyId: string,
  resposta: string,
): Promise<{ pedido: string; membroId: string; membroNome: string; quandoISO: string } | null> {
  const t = (resposta ?? "").trim();
  if (!t || t.length > 60) return null;
  try {
    const { data: ultima } = await supabase
      .from("ayla_messages")
      .select("created_at, tipo, metadata")
      .eq("family_account_id", familyId)
      .eq("direcao", "outbound")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!ultima || ultima.tipo !== "clarificacao_identificacao") return null;

    const pedido = ((ultima.metadata as Record<string, unknown> | null)?.pedido as string | null) ?? null;
    if (!pedido) return null;
    // Uma pergunta de identificação envelhece: passadas horas, a resposta curta
    // provavelmente é sobre outra coisa.
    const idadeH = (Date.now() - new Date(ultima.created_at as string).getTime()) / 3_600_000;
    if (idadeH > 3) return null;

    const { data: membros } = await supabase
      .from("membros_atipicos")
      .select("id, nome")
      .eq("family_account_id", familyId)
      .eq("ativo", true);
    const norm = (s: string) =>
      s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const alvo = (membros ?? []).find((m) => {
      const nome = norm(String(m.nome ?? "").trim());
      return nome.length > 1 && norm(t).includes(nome.split(/\s+/)[0]!);
    });
    if (!alvo) return null;

    return {
      pedido,
      membroId: alvo.id as string,
      membroNome: String(alvo.nome ?? ""),
      quandoISO: String(ultima.created_at),
    };
  } catch (e) {
    console.error("[ayla:clarificacao] falha ao retomar:", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * O TURNO, COM CRONÔMETRO — 08/09/2026, observabilidade pura.
 *
 * ⚠️ POR QUE UM INVÓLUCRO, e não `finally` no corpo. `processInbound` tem mais
 * de mil e novecentas linhas e dezenas de `return`. Um `try/finally` em volta
 * do corpo inteiro é a única forma de garantir que TODA saída — inclusive as
 * que ninguém lembraria de instrumentar — deixe rastro. É a mesma lição do
 * `rotina-rastro.ts`: a saída que nos cegou foi justamente a esquecida.
 *
 * ⚠️ NADA DE COMPORTAMENTO MUDA AQUI. O corpo é o mesmo, renomeado. A exceção
 * continua subindo; o rastro só a nomeia antes.
 */
export async function processInbound(
  supabase: SupabaseClient,
  inboundRecebido: InboundWhatsApp,
): Promise<{ tratada: boolean; familia?: string; resposta?: EnvioResultado }> {
  return executarInbound(supabase, inboundRecebido);
}

/**
 * Retoma um inbound já persistido depois de uma execução interrompida antes
 * do envio. Não reinsere nem duplica a mensagem; a posse ainda será decidida
 * pelo lease/fencing da V2A.
 */
export async function processInboundRecuperacao(
  supabase: SupabaseClient,
  inboundRecebido: InboundWhatsApp,
  inboundPersistidoId: string,
): Promise<{ tratada: boolean; familia?: string; resposta?: EnvioResultado }> {
  return executarInbound(supabase, inboundRecebido, inboundPersistidoId);
}

async function executarInbound(
  supabase: SupabaseClient,
  inboundRecebido: InboundWhatsApp,
  inboundPersistidoId?: string,
): Promise<{ tratada: boolean; familia?: string; resposta?: EnvioResultado }> {
  const rastro = novoRastroTurno({
    chars: (inboundRecebido.texto ?? "").length,
    recebidaEm: inboundRecebido.recebidaEm ?? null,
  });
  rastro.tipo_mensagem =
    inboundRecebido.interacao?.tipo ?? inboundRecebido.midiaTipo ?? "texto";
  const execucaoV2: { controle?: ControleTurnoV2 } = {};
  try {
    const r = await processInboundInterno(
      supabase,
      inboundRecebido,
      rastro,
      execucaoV2,
      inboundPersistidoId,
    );
    if (!rastro.saida) rastro.saida = r.tratada ? "tratada" : "nao_tratada";
    if (r.familia && !rastro.familia) rastro.familia = r.familia;
    if (r.resposta?.enviada && r.resposta.metrica) {
      registrarPrimeiraResposta(rastro, r.resposta.metrica);
      registrarDetalhe(rastro, "persistencia_apos_provedor", r.resposta.metrica.persistenciaMs);
    }
    return r;
  } catch (e) {
    rastro.saida = "null_excecao";
    rastro.motivo = e instanceof Error ? e.message.slice(0, 200) : String(e).slice(0, 200);
    throw e;
  } finally {
    void registrarRastroTurno(rastro);
    await concluirTurnoV2(supabase, execucaoV2.controle, rastro.saida ?? undefined).catch((erro) => {
      console.error(
        "[ayla:turno:v2] falha ao liberar lease:",
        erro instanceof Error ? erro.message : erro,
      );
    });
  }
}

type OfertaObjetivoHistoriaReivindicada = {
  oferta_id: string;
  membro_atipico_id: string | null;
  source_inbound_message_id: string;
  opcoes: string[];
  skills: string[];
  skills_avaliadas: boolean;
  criada_em: string;
};

async function atualizarOfertaObjetivoHistoria(
  supabase: SupabaseClient,
  ofertaId: string,
  patch: Record<string, unknown>,
  statusEsperado?: string,
): Promise<boolean> {
  let q = supabase
    .from("ayla_historia_objetivo_ofertas")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", ofertaId);
  if (statusEsperado) q = q.eq("status", statusEsperado);
  const { data, error } = await q.select("id");
  if (error) throw new Error(`Falha ao atualizar objetivo da história: ${error.message}`);
  return Boolean(data?.length);
}

async function criarOfertaObjetivoHistoria(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    membroId: string | null;
    sourceInboundId: string;
    skills: readonly string[];
    skillsAvaliadas: boolean;
  },
): Promise<string> {
  const { data, error } = await supabase
    .from("ayla_historia_objetivo_ofertas")
    .insert({
      family_account_id: params.familyId,
      membro_atipico_id: params.membroId,
      source_inbound_message_id: params.sourceInboundId,
      opcoes: OBJETIVOS_HISTORIA.map((o) => o.chave),
      skills: [...new Set(params.skills)],
      skills_avaliadas: params.skillsAvaliadas,
      status: "preparada",
    })
    .select("id")
    .single();
  if (error || !data?.id) {
    throw new Error(`Não foi possível reservar a escolha da história: ${error?.message ?? "sem id"}`);
  }
  return data.id as string;
}

async function buscarObjetivoHistoriaPendente(
  supabase: SupabaseClient,
  familyId: string,
  qualquerCanal = false,
): Promise<{ id: string; opcoes: string[] } | null> {
  let q = supabase
    .from("ayla_historia_objetivo_ofertas")
    .select("id, opcoes")
    .eq("family_account_id", familyId)
    .eq("status", "oferecida")
    .gt("expira_em", new Date().toISOString());
  // “Escolhe você” é oferecido também junto aos botões, mas não cabe como um
  // quarto reply button. As demais respostas textuais só pertencem ao fallback.
  if (!qualquerCanal) q = q.eq("canal", "texto");
  const { data, error } = await q
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Falha ao buscar objetivo pendente: ${error.message}`);
  return data ? { id: data.id as string, opcoes: (data.opcoes ?? []) as string[] } : null;
}

async function reivindicarObjetivoHistoria(
  supabase: SupabaseClient,
  params: {
    ofertaId: string;
    familyId: string;
    objetivo: EscolhaObjetivoHistoria;
    inboundEscolhaId: string;
    referenceMessageId?: string;
  },
): Promise<OfertaObjetivoHistoriaReivindicada | null> {
  const { data, error } = await supabase.rpc("reivindicar_objetivo_historia_ayla", {
    p_oferta_id: params.ofertaId,
    p_family_account_id: params.familyId,
    p_objetivo: params.objetivo,
    p_inbound_escolha_id: params.inboundEscolhaId,
    p_reference_message_id: params.referenceMessageId ?? null,
  });
  if (error) throw new Error(`Falha ao reivindicar objetivo da história: ${error.message}`);
  return ((data ?? [])[0] as OfertaObjetivoHistoriaReivindicada | undefined) ?? null;
}

/**
 * O clique retoma a história antes do classificador comum. A oferta carrega as
 * skills do pedido original, então Perfil, histórico e BPs continuam no mesmo
 * gerador oficial mesmo que o texto do clique seja apenas “Saber o que fazer”.
 */
async function processarEscolhaObjetivoHistoria(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    phone: string | null;
    inbound: InboundWhatsApp;
    inboundMessageRowId: string;
  },
): Promise<{ tratada: boolean; familia: string; resposta?: EnvioResultado } | null> {
  if (!params.phone) return null;

  let escolha: { ofertaId: string; objetivo: EscolhaObjetivoHistoria } | null =
    lerIdDoBotaoObjetivoHistoria(params.inbound.interacao?.id);
  let estruturada = Boolean(escolha);
  if (!escolha && !params.inbound.interacao) {
    if (!/^(?:1|2|3|entender o que sente|saber o que fazer|coragem para escolher|escolh[ae] voc[eê]|voc[eê] escolhe|pode escolher)$/i.test(params.inbound.texto.trim())) {
      return null;
    }
    const escolheAyla = /^(?:escolh[ae] voc[eê]|voc[eê] escolhe|pode escolher)$/i.test(
      params.inbound.texto.trim(),
    );
    const pendente = await buscarObjetivoHistoriaPendente(
      supabase,
      params.familyId,
      escolheAyla,
    ).catch(() => null);
    if (!pendente) return null;
    const objetivo = objetivoHistoriaDoFallback(params.inbound.texto, pendente.opcoes);
    if (!objetivo) return null;
    escolha = { ofertaId: pendente.id, objetivo };
    estruturada = false;
  }
  if (!escolha) return null;

  if (!(await aylaServicoLiberado(supabase, params.familyId))) return null;
  const seguranca = await segurancaAberta(supabase, params.familyId, params.inbound.recebidaEm);
  if (seguranca.aberta) return null;

  const oferta = await reivindicarObjetivoHistoria(supabase, {
    ofertaId: escolha.ofertaId,
    familyId: params.familyId,
    objetivo: escolha.objetivo,
    inboundEscolhaId: params.inboundMessageRowId,
    referenceMessageId: params.inbound.interacao?.referenceMessageId,
  }).catch(async (e) => {
    await logServerError("historia_objetivo_reivindicacao_falhou", e, {
      family_account_id: params.familyId,
      payload: { oferta_id: escolha?.ofertaId, objetivo: escolha?.objetivo },
    });
    return null;
  });
  if (!oferta) {
    // O primeiro callback já é o dono. O duplicado não vira assunto novo nem
    // produz uma segunda história.
    if (estruturada) {
      await logEvent({
        kind: "historia_objetivo_escolha_ignorada",
        severity: "info",
        family_account_id: params.familyId,
        persistir: true,
        payload: { oferta_id: escolha.ofertaId, objetivo: escolha.objetivo },
      });
      return { tratada: true, familia: params.familyId };
    }
    return null;
  }

  await logEvent({
    kind: "historia_objetivo_escolhido",
    severity: "info",
    family_account_id: params.familyId,
    persistir: true,
    payload: {
      oferta_id: oferta.oferta_id,
      objetivo: escolha.objetivo,
      canal: estruturada ? "botao" : "texto",
      segundos_ate_escolha: Math.max(
        0,
        Math.round((params.inbound.recebidaEm.getTime() - new Date(oferta.criada_em).getTime()) / 1000),
      ),
    },
  });

  const destinoBase = oferta.membro_atipico_id
    ? `/historias/criar?membro=${encodeURIComponent(oferta.membro_atipico_id)}`
    : "/historias/criar";
  const exp = await responderExperimental(supabase, {
    familyId: params.familyId,
    mensagem: params.inbound.texto,
    turnoClassificado: {
      intencao: "outro",
      tema: "historia",
      aceite: null,
      skills: oferta.skills ?? [],
      skillsAvaliadas: oferta.skills_avaliadas !== false,
    },
    entregarHistoriaNoWhatsapp: true,
    objetivoHistoria: escolha.objetivo,
    membroPreferidoId: oferta.membro_atipico_id,
  });

  if (!exp) {
    await atualizarOfertaObjetivoHistoria(supabase, oferta.oferta_id, {
      status: "falhou",
      falha_codigo: "GERACAO",
    }, "escolhida").catch(() => false);
    const resposta = await enviarEPersistir(supabase, {
      family_account_id: params.familyId,
      membro_atipico_id: oferta.membro_atipico_id,
      phone: params.phone,
      texto: "Eu não consegui montar a história como deveria agora. O tema e a escolha ficaram registrados; você não precisa repetir tudo.",
      category: "reativa",
      tipo: "resposta_registro",
      meta: { oferta_id: oferta.oferta_id, etapa: "geracao_falhou" },
    });
    return { tratada: true, familia: params.familyId, resposta };
  }

  const membroId = exp.membroId ?? oferta.membro_atipico_id;
  // O clique contém apenas o foco escolhido. A ideia original está na mensagem
  // que abriu a oferta, e é ela que a página precisa mostrar para revisão.
  let destino = destinoBase;
  let intencaoPreparada = false;
  if (membroId) {
    const { data: pedidoOriginal, error: pedidoOriginalErro } = await supabase
      .from("ayla_messages")
      .select("texto")
      .eq("id", oferta.source_inbound_message_id)
      .eq("family_account_id", params.familyId)
      .eq("direcao", "inbound")
      .maybeSingle();
    if (pedidoOriginalErro) {
      await logServerError("historia_ludico_pedido_original_falhou", pedidoOriginalErro, {
        family_account_id: params.familyId,
        payload: { oferta_id: oferta.oferta_id, membro_atipico_id: membroId },
      }).catch(() => {});
    }
    try {
      const descricao = pedidoOriginal?.texto?.trim();
      if (!descricao) throw new Error("Mensagem original da história não encontrada");
      const objetivo = escolha.objetivo === "historia_agir"
        ? "agir"
        : escolha.objetivo === "historia_agencia"
          ? "agencia"
          : "compreender";
      const intencao = await criarOuReusarIntencaoLudico(supabase, {
        familyId: params.familyId,
        membroId,
        artefato: "historia",
        origem: "whatsapp",
        etapa: "revisar",
        sourceMessageId: oferta.source_inbound_message_id,
        payload: { descricao, objetivo },
      });
      if (intencao) {
        destino += `&intencao=${encodeURIComponent(intencao.id)}`;
        intencaoPreparada = true;
      }
    } catch (e) {
      await logServerError(
        "historia_ludico_intencao_falhou",
        e instanceof Error ? e.message : "Falha ao guardar intenção",
        { family_account_id: params.familyId, payload: { oferta_id: oferta.oferta_id, membro_atipico_id: membroId } },
      ).catch(() => {});
    }
  }
  const link = await gerarMagicLink(supabase, { familyId: params.familyId, next: destino });
  const resposta = await enviarEPersistir(supabase, {
    family_account_id: params.familyId,
    membro_atipico_id: membroId,
    phone: params.phone,
    texto: exp.texto,
    category: "reativa",
    tipo: "resposta_registro",
    metadataMensagem: {
      historia_whatsapp: {
        origem: "objetivo_escolhido",
        objetivo: escolha.objetivo,
        destino,
      },
    },
    meta: { ayla_path: "historia_objetivo", oferta_id: oferta.oferta_id, ...exp.metrica },
  });
  if (!resposta.enviada) {
    await atualizarOfertaObjetivoHistoria(supabase, oferta.oferta_id, {
      status: "falhou",
      falha_codigo: "ENVIO",
    }, "escolhida").catch(() => false);
    return { tratada: true, familia: params.familyId, resposta };
  }

  await atualizarOfertaObjetivoHistoria(supabase, oferta.oferta_id, {
    status: "respondida",
    respondida_em: new Date().toISOString(),
  }, "escolhida").catch(() => false);
  await logEvent({
    kind: "historia_whatsapp_aceita",
    severity: "info",
    persistir: true,
    family_account_id: params.familyId,
    payload: {
      oferta_id: oferta.oferta_id,
      origem: "objetivo_escolhido",
      objetivo: escolha.objetivo,
      membro_atipico_id: membroId,
      zaap_message_id: resposta.messageId,
      skills: oferta.skills ?? [],
      bp_recuperadas: exp.metrica.bpRecuperadas,
      bp_injetadas: exp.metrica.bpInjetadas,
    },
  }).catch(() => {});

  if (link) {
    const { data: membro } = membroId
      ? await supabase.from("membros_atipicos").select("nome").eq("id", membroId).maybeSingle()
      : { data: null };
    const guia = await enviarEPersistir(supabase, {
      family_account_id: params.familyId,
      membro_atipico_id: membroId,
      phone: params.phone,
      texto: guiaHistoriaNoLudico({ link, nomeCrianca: membro?.nome ?? null, intencaoPreparada }),
      category: "reativa",
      tipo: "resposta_registro",
      metadataMensagem: {
        historia_ludico: { etapa: "guia", destino, origem: "objetivo_escolhido" },
      },
      meta: { ayla_path: "historia_ludico", oferta_id: oferta.oferta_id },
    });
    void logEvent({
      kind: guia.enviada ? "historia_ludico_guia_aceito" : "historia_ludico_guia_falhou",
      severity: guia.enviada ? "info" : "error",
      persistir: true,
      family_account_id: params.familyId,
      message: guia.enviada ? undefined : guia.motivo,
      payload: { oferta_id: oferta.oferta_id, membro_atipico_id: membroId, destino },
    });
  }

  return { tratada: true, familia: params.familyId, resposta };
}

/**
 * Resolve somente escolhas que pertencem a uma oferta viva. Um clique inválido
 * ou repetido é consumido sem cair no classificador; texto comum continua o
 * fluxo normal.
 */
async function processarEscolhaAprofundamento(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    phone: string | null;
    inbound: InboundWhatsApp;
    inboundMessageRowId: string;
    rastro: RastroTurno;
  },
): Promise<{ tratada: boolean; familia: string; resposta?: EnvioResultado } | null> {
  if (!params.phone) return null;

  let escolha = lerIdDoBotao(params.inbound.interacao?.id);
  let estruturada = Boolean(escolha);
  if (!escolha && !params.inbound.interacao) {
    // Evita uma consulta em toda mensagem normal: só as formas explícitas
    // do fallback podem ser uma escolha pendente.
    if (!/^(como lidar( agora)?|lidar|brincar( \/ passear)?|passear|cren[çc]as( \+ falas)?|falas|quero os dois|os dois|ambos)$/i.test(params.inbound.texto.trim())) {
      return null;
    }
    const pendente = await buscarFallbackPendente(supabase, params.familyId).catch(() => null);
    if (!pendente) return null;
    const ramo = ramoDoFallback(params.inbound.texto, pendente.opcoes);
    if (!ramo) return null;
    escolha = { ofertaId: pendente.id, ramo };
    estruturada = false;
  }
  if (!escolha) return null;

  // O atalho não contorna nenhum portão do serviço. Se o acesso venceu ou uma
  // situação de segurança foi aberta depois da oferta, devolve o turno ao
  // fluxo normal — que já sabe conduzir assinatura e segurança.
  if (!(await aylaServicoLiberado(supabase, params.familyId))) return null;
  const seguranca = await segurancaAberta(supabase, params.familyId, params.inbound.recebidaEm);
  if (seguranca.aberta) return null;

  const oferta = await reivindicarOferta(supabase, {
    ofertaId: escolha.ofertaId,
    familyId: params.familyId,
    ramo: escolha.ramo,
    inboundEscolhaId: params.inboundMessageRowId,
    referenceMessageId: params.inbound.interacao?.referenceMessageId,
  }).catch(async (e) => {
    await logServerError("aprofundamento_reivindicacao_falhou", e, {
      family_account_id: params.familyId,
      payload: { oferta_id: escolha?.ofertaId, ramo: escolha?.ramo },
    });
    return null;
  });
  if (!oferta) {
    // Reentrega ou segundo clique: a primeira reivindicação já é a dona. Não
    // manda uma segunda resposta e não transforma o label em assunto novo.
    if (estruturada) {
      await logEvent({
        kind: "aprofundamento_escolha_ignorada",
        severity: "info",
        family_account_id: params.familyId,
        persistir: true,
        payload: { oferta_id: escolha.ofertaId, ramo: escolha.ramo },
      });
      return { tratada: true, familia: params.familyId };
    }
    return null;
  }

  await logEvent({
    kind: "aprofundamento_escolhido",
    severity: "info",
    family_account_id: params.familyId,
    persistir: true,
    payload: {
      oferta_id: oferta.oferta_id,
      ramo: escolha.ramo,
      canal: estruturada ? "botao" : "texto",
      segundos_ate_escolha: Math.max(
        0,
        Math.round((params.inbound.recebidaEm.getTime() - new Date(oferta.criada_em).getTime()) / 1000),
      ),
    },
  });

  const ramos = ramosDaEscolha(escolha.ramo, oferta.opcoes);
  const envios: EnvioResultado[] = [];
  try {
    if (ramos.length === 0) throw new Error("Escolha sem ramos válidos na oferta.");

    // “Quero os dois” não comprime conteúdo: prepara dois aprofundamentos
    // completos e distintos, depois os envia em dois balões, na ordem exibida.
    const aprofundadas = await Promise.all(ramos.map((ramo) =>
      gerarRespostaAprofundada(supabase, {
        familyId: params.familyId,
        membroId: oferta.membro_atipico_id,
        sourceInboundId: oferta.source_inbound_message_id,
        sourceOutboundId: oferta.source_outbound_message_id,
        ramo,
        emConjunto: ramos.length > 1,
      })
    ));

    for (const aprofundada of aprofundadas) {
      registrarDetalhe(params.rastro, "aprofundamento_preparacao", aprofundada.metrica.preparacaoMs);
      registrarDetalhe(params.rastro, "aprofundamento_contexto", aprofundada.metrica.contextoMs);
      registrarDetalhe(params.rastro, "aprofundamento_modelo", aprofundada.metrica.modeloMs);
      registrarLLM(params.rastro, {
        funcao: "gerarRespostaAprofundada",
        provider: aprofundada.metrica.provider,
        modelo: aprofundada.metrica.modelo,
        ms: aprofundada.metrica.modeloMs,
        tokens_in: aprofundada.metrica.tokensEntrada,
        tokens_out: aprofundada.metrica.tokensSaida,
        desfecho: aprofundada.metrica.tentativas > 1 ? "retentativa" : "ok",
      });
    }

    for (const [indice, aprofundada] of aprofundadas.entries()) {
      const ramo = ramos[indice];
      const resposta = await enviarEPersistir(supabase, {
        family_account_id: params.familyId,
        membro_atipico_id: oferta.membro_atipico_id,
        phone: params.phone,
        texto: aprofundada.texto,
        category: "reativa",
        tipo: "aprofundamento_resposta",
        metadataMensagem: {
          aprofundamento: {
            oferta_id: oferta.oferta_id,
            escolha: escolha.ramo,
            ramo,
            sequencia: indice + 1,
            total: aprofundadas.length,
            output_type: aprofundada.outputType,
          },
        },
        meta: {
          escolha: escolha.ramo,
          ramo,
          sequencia: indice + 1,
          total: aprofundadas.length,
          output_type: aprofundada.outputType,
        },
      });
      if (!resposta.enviada) throw new Error(resposta.motivo);
      if (resposta.metrica) {
        registrarPrimeiraResposta(params.rastro, resposta.metrica);
        registrarDetalhe(params.rastro, "persistencia_apos_provedor", resposta.metrica.persistenciaMs);
      }
      envios.push(resposta);
    }

    const ofertaRespondida = await atualizarOferta(supabase, oferta.oferta_id, {
      status: "respondida",
      respondida_em: new Date().toISOString(),
    }, "escolhida").catch(async (erro) => {
      await logServerError("aprofundamento_estado_nao_confirmado", erro, {
        family_account_id: params.familyId,
        payload: { oferta_id: oferta.oferta_id },
      }).catch(() => {});
      return false;
    });
    if (!ofertaRespondida) {
      await logServerError(
        "aprofundamento_estado_nao_confirmado",
        new Error("A oferta não permaneceu em status escolhida após o envio."),
        { family_account_id: params.familyId, payload: { oferta_id: oferta.oferta_id } },
      ).catch(() => {});
    }
    const skills = [...new Set(aprofundadas.flatMap((r) => r.repertorio.skills))];
    const boasPraticasIds = [...new Set(aprofundadas.flatMap((r) => r.repertorio.boasPraticasIds))];
    await logEvent({
      kind: "aprofundamento_respondido",
      severity: "info",
      family_account_id: params.familyId,
      persistir: true,
      payload: {
        oferta_id: oferta.oferta_id,
        escolha: escolha.ramo,
        ramos,
        respostas: envios.length,
        skills,
        boas_praticas_ids: boasPraticasIds,
        n_boas_praticas: boasPraticasIds.length,
        geracoes: aprofundadas.map((r) => r.metrica),
      },
    }).catch(() => {});
    return { tratada: true, familia: params.familyId, resposta: envios.at(-1) };
  } catch (e) {
    await atualizarOferta(supabase, oferta.oferta_id, {
      status: "falhou",
      falha_codigo: "GERACAO_OU_ENVIO",
    }, "escolhida").catch(() => false);
    await logServerError("aprofundamento_resposta_falhou", e, {
      family_account_id: params.familyId,
      payload: { oferta_id: oferta.oferta_id, ramo: escolha.ramo },
    });
    const ramoPendente = ramos[envios.length];
    const resposta = await enviarEPersistir(supabase, {
      family_account_id: params.familyId,
      membro_atipico_id: oferta.membro_atipico_id,
      phone: params.phone,
      texto: envios.length > 0 && ramoPendente
        ? `A primeira parte chegou, mas a parte “${labelDaEscolha(ramoPendente)}” não saiu como deveria. Não precisa repetir o contexto — pode me pedir só essa parte que eu retomo daqui.`
        : "Eu não consegui abrir esse caminho agora. Se você me disser em uma frase qual parte quer aprofundar, eu continuo daqui sem você precisar contar tudo de novo.",
      category: "reativa",
      tipo: "aprofundamento_fallback",
      meta: { oferta_id: oferta.oferta_id, etapa: "resposta" },
    });
    return { tratada: true, familia: params.familyId, resposta };
  }
}

async function processInboundInterno(
  supabase: SupabaseClient,
  inboundRecebido: InboundWhatsApp,
  rastro: RastroTurno,
  execucaoV2: { controle?: ControleTurnoV2 },
  inboundPersistidoId?: string,
): Promise<{ tratada: boolean; familia?: string; resposta?: EnvioResultado }> {
  // `let` porque o CONTROLE DE TURNO (mais abaixo) troca o texto pelo lote — as
  // mensagens que a mãe mandou em sequência viram uma fala só. Todo o resto da
  // função segue lendo `inbound` normalmente, sem saber se veio 1 ou 4 balões.
  let inbound = inboundRecebido;
  // 1. Identifica família pelo número — casamento TOLERANTE (BR tem a
  // pegadinha do 9º dígito + variações de formato/país). Comparamos por
  // uma chave normalizada em vez de igualdade exata.
  const chaveIn = chaveTelefoneBR(inbound.phoneE164);
  marco(rastro, "identidade_inicio");
  const busca = await encontrarFamiliaPorTelefone(supabase, inbound.phoneE164);
  marco(rastro, "identidade_fim");

  if (busca.tipo === "erro") {
    // FALHA DE BANCO — NÃO é "número não cadastrado". Antes o `error` da consulta
    // era descartado: `data` vinha undefined, virava [], o find não achava nada e
    // o código concluía que a pessoa não era cadastrada. Uma instabilidade de
    // banco ficava indistinguível de um desconhecido — foi o que aconteceu em
    // 02/08/2026, com 47s entre o parse e o "não cadastrado", num número que ESTÁ
    // cadastrado. O log agora é inequívoco e a família não é reclassificada.
    console.error(
      `[ayla] FALHA AO CONSULTAR FAMÍLIAS (não é número desconhecido): ${busca.erro} | telefone=${inbound.phoneE164} chave=${chaveIn}`,
    );
    await logServerError("ayla_lookup_familia_falhou", new Error(busca.erro), {
      family_account_id: null,
      payload: { telefone: inbound.phoneE164, chave: chaveIn, texto: inbound.texto.slice(0, 120) },
    }).catch(() => {});
    // ⚠️ A MENSAGEM SE PERDE, e isto é uma lacuna conhecida — ver a nota sobre
    // reentrega em `encontrarFamiliaPorTelefone`. Não há como pedir retry daqui.
    return { tratada: false };
  }

  if (busca.truncou) {
    console.error(
      `[ayla] LIMITE DE FAMÍLIAS ATINGIDO (${busca.total}) — buscas podem falhar em silêncio. Ver dívida técnica em encontrarFamiliaPorTelefone.`,
    );
  }

  const family = busca.familia;
  if (!family) {
    // Aqui sim: a consulta funcionou e nenhuma família casa com este número.
    //
    // ⚠️ ANTES ACABAVA NESTA LINHA, num `console.warn`. A mensagem não era
    // guardada em lugar nenhum (o `return` acontece antes de persistir em
    // `ayla_messages`) e a pessoa levava silêncio absoluto. Agora o contato
    // fica REGISTRADO e ela recebe, uma vez a cada 7 dias, o caminho de
    // entrada. Ver lib/ayla/desconhecido.ts — nada de IA, nada de conversa.
    //
    // O caminho experimental NÃO participa daqui, e é por construção: ele só
    // existe muito abaixo, depois de a família estar identificada. Número
    // desconhecido nunca fala com agente conversacional.
    const atendida = await atenderDesconhecido(supabase, inbound);
    console.warn(
      `[ayla] inbound de número não cadastrado: ${inbound.phoneE164} (chave ${chaveIn})` +
        ` — respondido=${atendida.respondido}${atendida.motivo ? ` (${atendida.motivo})` : ""}`,
    );
    return { tratada: false };
  }

  // 1a. BLOQUEIO: se a Ayla foi desativada/bloqueada pra essa família (opt-out
  // "sair", ou bloqueio manual do admin — ex.: criança/não-titular usando o
  // número), NÃO responde a nada. Antes o reativo ignorava isso e continuava
  // respondendo (inclusive pra quem pediu "sair").
  // ⚠️ AS TRÊS LEITURAS DE ABERTURA, EM PARALELO (13/08/2026, PEND-064).
  //
  // Eram três idas em fila — preferências, oferta de fim de semana e rotina
  // pendente —, e nenhuma depende da outra: as três só precisam de
  // `family.id` e do horário da mensagem. A ~400 ms cada, a fila custava
  // ~1,2 s onde cabia ~0,4 s.
  //
  // ⚠️ OS PORTÕES NÃO MUDARAM DE ORDEM. Continuam sendo avaliados um a um,
  // logo abaixo, na mesma sequência de antes — o que mudou é QUANDO os dados
  // chegam, não quem decide. Numa família bloqueada, as outras duas leituras
  // acontecem à toa: são `select` puros, sem efeito, e o preço é ler duas
  // linhas a mais num caminho raro em vez de 800 ms em todos os outros.
  //
  // `ofertaFds` e `rotinaConversa` continuam calculadas ANTES de o inbound
  // ser persistido — é disso que depende detectar "primeira resposta".
  const [{ data: pref }, ofertaFds, rotinaConversa] = await Promise.all([
    supabase
      .from("ayla_preferences")
      .select("desativada, consentimento_em")
      .eq("family_account_id", family.id)
      .maybeSingle(),
    ofertaFimDeSemanaPendente(supabase, family.id, inbound.recebidaEm),
    rotinaConversaPendente(supabase, family.id, inbound.recebidaEm),
  ]);
  // Bloqueada DE VERDADE = desativada E já tinha consentido (opt-out "sair" ou
  // bloqueio manual do admin). `desativada` + SEM consentimento é só o padrão do
  // cadastro (LGPD, "ainda não consentiu") — NÃO bloqueia o reativo.
  if (pref?.desativada && pref?.consentimento_em) {
    console.warn(`[ayla] inbound de família BLOQUEADA (opt-out/manual), ignorado: ${family.id}`);
    return { tratada: false, familia: family.id };
  }

  // 1a-alerta. CRIANÇA / NÚMERO ERRADO: sinal forte de que quem escreve não é o
  // titular. NÃO responde (evita o loop que aconteceu com a Isis) e AVISA a admin
  // no WhatsApp com o número + link pro Admin, pra ela revisar e bloquear.
  if (pareceCrianca(inbound.texto)) {
    console.warn(`[ayla] possível criança/não-titular: ${inbound.phoneE164} (family ${family.id})`);
    await alertarNaoTitular(supabase, family.id, inbound.phoneE164, inbound.texto);
    return { tratada: false, familia: family.id };
  }

  // 2. Persiste inbound — E usa como TRAVA DE IDEMPOTÊNCIA. A Z-API entrega o
  // mesmo webhook mais de uma vez (at-least-once); o índice único em
  // zaap_message_id faz o segundo insert virar no-op → paramos aqui, evitando
  // gerar plano/resposta em duplicata (o bug dos 2 PDFs iguais).
  marco(rastro, "persistencia_inbound_inicio");
  const baseInbound = {
    family_account_id: family.id,
    direcao: "inbound",
    texto: inbound.texto,
    midia_url: inbound.midiaUrl ?? null,
    midia_tipo: inbound.midiaTipo ?? null,
    recebida_em: inbound.recebidaEm.toISOString(),
    ...(inbound.interacao
      ? {
          metadata: {
            interacao: {
              tipo: inbound.interacao.tipo,
              id: inbound.interacao.id,
              reference_message_id: inbound.interacao.referenceMessageId ?? null,
            },
          },
        }
      : {}),
  };
  let inboundMessageRowId: string | null = null;
  if (inboundPersistidoId) {
    const { data: existente, error: existenteErro } = await supabase
      .from("ayla_messages")
      .select("id")
      .eq("id", inboundPersistidoId)
      .eq("family_account_id", family.id)
      .eq("direcao", "inbound")
      .is("turno_finalizado_em", null)
      .maybeSingle();
    if (existenteErro || !existente) {
      throw new Error(
        `Inbound de recuperação inválido: ${existenteErro?.message ?? "não encontrado"}`,
      );
    }
    inboundMessageRowId = existente.id as string;
  } else if (inbound.messageId) {
    const { data: claim, error: claimErr } = await supabase
      .from("ayla_messages")
      .upsert(
        { ...baseInbound, zaap_message_id: inbound.messageId },
        { onConflict: "zaap_message_id", ignoreDuplicates: true },
      )
      .select("id");
    if (claimErr) {
      // Falha inesperada (ex.: coluna ainda não migrada) — NÃO trava a Ayla:
      // insere normal e segue (sem dedup nesse caso).
      console.error("[ayla] claim de idempotência falhou, seguindo:", claimErr.message);
      const { data: recuperada, error: recuperadaErro } = await supabase
        .from("ayla_messages")
        .insert(baseInbound)
        .select("id")
        .single();
      if (recuperadaErro) {
        console.error("[ayla] persistência inbound sem dedup falhou:", recuperadaErro.message);
      } else {
        inboundMessageRowId = recuperada.id as string;
      }
    } else if (!claim || claim.length === 0) {
      console.warn(
        `[ayla] inbound duplicado ignorado (messageId ${inbound.messageId})`,
      );
      marco(rastro, "persistencia_inbound_fim");
      return { tratada: false, familia: family.id };
    } else {
      inboundMessageRowId = claim[0]?.id as string | null;
    }
  } else {
    // Sem id (payload raro) — não dá pra deduplicar; insere normal.
    const { data: inserida, error: inseridaErro } = await supabase
      .from("ayla_messages")
      .insert(baseInbound)
      .select("id")
      .single();
    if (inseridaErro) {
      console.error("[ayla] persistência inbound sem messageId falhou:", inseridaErro.message);
    } else {
      inboundMessageRowId = inserida.id as string;
    }
  }
  marco(rastro, "persistencia_inbound_fim");

  // O clique é uma continuação explícita, não uma fala a reclassificar. Ele
  // entra depois da trava de idempotência e antes de comando/lote/decisor.
  if (aprofundamentoGlobalLigado() && inboundMessageRowId) {
    marco(rastro, "interacao_estruturada_inicio");
    const historia = await processarEscolhaObjetivoHistoria(supabase, {
      familyId: family.id,
      phone: family.whatsapp_e164,
      inbound,
      inboundMessageRowId,
    });
    if (historia) {
      marco(rastro, "interacao_estruturada_fim");
      return historia;
    }

    const seguimento = await registrarSeguimentoAprofundamento(supabase, {
      familyId: family.id,
      recebidaEm: inbound.recebidaEm,
    }).catch(() => null);
    if (seguimento) {
      void logEvent({
        kind: "aprofundamento_seguimento",
        severity: "info",
        family_account_id: family.id,
        persistir: true,
        payload: { oferta_id: seguimento },
      });
    }
    const aprofundada = await processarEscolhaAprofundamento(supabase, {
      familyId: family.id,
      phone: family.whatsapp_e164,
      inbound,
      inboundMessageRowId,
      rastro,
    });
    marco(rastro, "interacao_estruturada_fim");
    if (aprofundada) return aprofundada;
  }

  /**
   * O HISTÓRICO DO TURNO, LIDO UMA VEZ SÓ (13/08/2026, PEND-064).
   *
   * ⚠️ MEDIDO: a mesma consulta das 9 últimas falas rodava TRÊS VEZES por
   * turno — no classificador de intenção, no parser e nos loaders paralelos.
   * A ~400 ms cada, eram ~800 ms de rede jogados fora em TODO turno.
   *
   * ⚠️ PREGUIÇOSO DE PROPÓSITO: só dispara no primeiro consumidor. Entre este
   * ponto e o parser há uma dúzia de portões que retornam cedo (comando, CRM,
   * assinatura, fim de semana, menu…), e ler adiantado transformaria economia
   * em consulta a mais nesses caminhos.
   *
   * ⚠️ ESCOPO: `const` local desta execução, amarrado a ESTE `family.id`. Não
   * é cache global e não sobrevive ao turno — não há como um turno enxergar o
   * histórico de outra família.
   */
  let historicoBrutoPromise: Promise<LinhaDeHistorico[]> | null = null;
  const historicoDoTurno = () =>
    (historicoBrutoPromise ??= lerHistoricoBruto(supabase, family.id));

  // 3. Comando? — antes do parser IA, mais rápido (PAUSAR/SAIR valem mesmo em
  // abordagem). Fica ANTES do controle de turno de propósito: comando é
  // autocontido e tem que valer na hora, sem esperar silêncio nenhum.
  const cmd = detectarComando(inbound.texto);
  if (cmd) {
    const resp = await processarComando(supabase, family.id, cmd);
    await descartarTurnoPendente(supabase, family.id);
    return { tratada: true, familia: family.id, resposta: resp };
  }

  // 3a. CONTROLE DE TURNO — a partir daqui, UMA resposta por fala da mãe.
  // Ela manda 3, 4 mensagens seguidas; sem isto rodavam 3, 4 Aylas em paralelo,
  // cada uma cega às outras (a mesma pergunta 3× no mesmo minuto, resposta
  // acolhendo conquista que não existia). Esta execução espera o silêncio e,
  // se chegou mensagem nova, CEDE A VEZ — quem chegou depois responde por
  // todas. Ver lib/ayla/lote-inbound.ts.
  rastro.familia = family.id;
  marco(rastro, "familia_resolvida");
  const respostaEstruturadaDeRotina = Boolean(
    rotinaConversa && /^\s*(?:\d{1,2}|sem tema)\s*$/iu.test(inbound.texto),
  );
  const audioComRotinaCompleta = Boolean(
    inbound.midiaTipo === "audio" && etapasDitadasEmLinhas(inbound.texto) !== null,
  );
  // ⚠️ LATÊNCIA DELIBERADA DE PRODUTO — 10 s de silêncio (3 s → 10 s em
  // 19/08/2026, PEND-058). Fica numa etapa própria justamente para NÃO se
  // confundir com tempo de computação no orçamento.
  marco(rastro, "debounce_inicio");
  const turno = await aguardarTurnoDaMae(supabase, {
    familyId: family.id,
    textoAtual: inbound.texto,
    respostaEstruturada: respostaEstruturadaDeRotina,
    mensagemCompleta: audioComRotinaCompleta,
  });
  marco(rastro, "debounce_fim");
  if (!turno) return { tratada: false, familia: family.id };
  // Mensagem livre: preparo aos 3 s e publicação depois do portão de 10 s.
  // Áudio com lista completa: 3 s. Escolha fechada: publicação imediata.
  const controleTurno = turno.controle;
  // Arnês legado pode representar um lote sem o campo de controle. Em runtime
  // ele existe; a leitura opcional mantém a regressão flag-off compatível.
  execucaoV2.controle = controleTurno?.v2;
  // ⚠️ ADOTA O TEXTO DO LOTE SEMPRE QUE ELE TIVER TEXTO — antes era só
  // `quantidade > 1`, e `quantidade` conta textos NÃO VAZIOS, não linhas
  // claimadas. Uma mensagem só-de-mídia (texto vazio) entrando no mesmo lote de
  // uma mensagem de texto devolvia `quantidade === 1`, a condição não passava, e
  // o turno seguia com o texto vazio da mídia — a fala da mãe se perdia. Já
  // valia para foto sem legenda; com vídeo passaria a valer muito mais.
  // Quando o turno é uma mensagem de texto só, `turno.texto` É `inbound.texto`:
  // adotar não muda nada.
  if (turno.texto.trim()) {
    // O resto da função (parser, responder, ponte) passa a ver a fala inteira.
    inbound = { ...inbound, texto: turno.texto };
  }

  marco(rastro, "pre_decisao_inicio");

  // 3c. VÍDEO — a Ayla não assiste, e ficar muda é muito pior do que dizer isso.
  //
  // ⚠️ Até 13/08/2026 o vídeo nem chegava aqui: `parseZapiWebhook` devolvia null
  // e o webhook respondia `{skipped:true}`. A mãe mandava o filho em crise e não
  // recebia nada — nem um "recebi". Silêncio, não recusa.
  //
  // DEPOIS DO LOTE de propósito: vídeo + texto na MESMA rajada (≤3s) é um turno
  // só, e quem responde é o texto. Vídeo sozinho cai aqui. ⚠️ Fora dos 3s são
  // dois turnos — a mãe recebe este recado e depois a resposta ao texto. É o
  // comportamento de hoje para qualquer rajada lenta, e pertence à PEND-058
  // (mediana entre balões = 11,2s); NÃO se resolve alargando a janela.
  //
  // ⚠️ O DONO DESTA DECISÃO É O CÓDIGO, NÃO O MODELO. "Chegou vídeo e não há
  // texto" é estado do que entrou, não interpretação — então nenhuma chamada
  // conversacional acontece neste caminho. E o modelo nunca vê o vídeo nem como
  // imagem: `imagemUrl` exige `midiaTipo === "image"`, igualdade estrita. É o
  // orquestrador não oferecendo o que não existe, em vez de uma proibição em
  // prompt — que competiria com "seja prestativa" e perderia.
  if (inbound.midiaTipo === "video" && !inbound.texto.trim()) {
    console.log(`[ayla] vídeo sem texto — recado honesto (family ${family.id})`);
    const ctxVideo = await loadFamiliaParaEnvio(supabase, family.id);
    const resp = await enviarEPersistir(supabase, {
      family_account_id: family.id,
      membro_atipico_id: null,
      phone: ctxVideo?.whatsapp_e164 ?? inbound.phoneE164,
      texto: TEXTO_VIDEO_SEM_TEXTO,
      category: "reativa",
      tipo: "midia_nao_suportada",
      controleTurno,
    });
    return { tratada: true, familia: family.id, resposta: resp };
  }

  // 3b. CRM Fase B: se o lead está em ABORDAGEM manual, a Ayla NÃO responde —
  // registra a resposta na thread do CRM, marca "aguardando você" e avisa a
  // Karina no celular. Ela responde pelo CRM. (Encerrar a abordagem devolve o
  // controle pra Ayla.)
  {
    const { data: crm } = await supabase
      .from("crm_leads")
      .select("em_abordagem")
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (crm?.em_abordagem) {
      await supabase.from("crm_mensagens").insert({
        family_account_id: family.id,
        direcao: "recebida",
        texto: inbound.texto,
      });
      await supabase
        .from("crm_leads")
        .update({ aguardando_resposta: true, updated_at: new Date().toISOString() })
        .eq("family_account_id", family.id);
      try {
        const { notificarRespostaLead } = await import("@/lib/admin/notificacoes");
        await notificarRespostaLead(supabase, family.id, inbound.texto);
      } catch (e) {
        console.warn("[crm] aviso de resposta ao lead falhou:", e instanceof Error ? e.message : e);
      }
      return { tratada: true, familia: family.id };
    }
  }

  // 2b. ASSINATURA (GATE): a Ayla reativa só entrega o serviço pra trial-válido /
  // assinante / admin — igual à web. Expirado (não-admin) recebe um convite pra
  // assinar (magic link) em vez do serviço. NUNCA fica em silêncio: a 1ª vez é o
  // convite completo; se já convidou nas últimas 12h, manda um lembrete CURTO
  // (não spamma, mas não deixa no vácuo). Comandos (sair/pausar) seguem acima.
  //
  // ⚠️ ORDEM IMPORTA: este gate roda ANTES de qualquer handler que GERA
  // entregável (plano de fim de semana, rotina/PDF, plano via ponte). Se ficar
  // depois de um deles, o entregável vaza de graça pra trial vencido — foi o que
  // aconteceu no caso Camile/Gramado: uma oferta de fim de semana pendente fazia
  // o passo 3a montar o roteiro+PDF antes de o gate ser checado. Só COMANDOS e o
  // fluxo de ABORDAGEM do CRM (lead ainda não-assinante) podem vir acima daqui.
  if (!(await aylaServicoLiberado(supabase, family.id))) {
    const ctxA = await loadFamiliaParaEnvio(supabase, family.id);

    // ── SEGURANÇA VEM ANTES DA COBRANÇA (PEND-071) ───────────────────────
    //
    // ⚠️ O QUE ESTAVA ERRADO. Este gate devolvia `{tratada:true}` em TODOS os
    // ramos, e `segurancaAberta` só é consultada 195 linhas abaixo — portanto
    // inalcançável para quem não passou aqui. Uma mãe com o teste vencido
    // escrevendo no meio de uma crise recebia o convite para assinar, ou, dentro
    // do cooldown de 12h, NADA.
    //
    // A proteção existente não falhou: ela pegou o problema para o qual foi
    // feita (o caso Camile/Gramado, de entregável vazando de graça). O que
    // faltava era a pergunta oposta — não "o que não pode vazar", mas "o que
    // não pode esperar".
    //
    // ⚠️ ISTO NÃO LIBERA O SERVIÇO. Nenhum plano, rotina, estratégia ou
    // orientação passa por aqui: sai um texto fixo de acolhimento e
    // encaminhamento, e o `return` mantém a conversa bloqueada como antes.
    // O convite comercial é SUPRIMIDO neste turno — cobrar no meio de uma
    // crise é pior que o silêncio que estamos corrigindo.
    //
    // Duas portas, e a ordem entre elas é de custo: o estado já aberto é uma
    // consulta que só acontece quando a triagem de texto não pegou nada.
    const emRisco =
      mensagemPedeSeguranca(inbound.texto) ||
      (await segurancaAberta(supabase, family.id, inbound.recebidaEm)).aberta;

    if (emRisco && ctxA?.whatsapp_e164) {
      // ⚠️ SEM COOLDOWN. `reservarConviteAssinatura` governa o convite
      // comercial, não isto. Uma segunda mensagem de risco dentro das 12h tem
      // que ser respondida — era exatamente esse silêncio o pior sintoma.
      const resp = await enviarEPersistir(supabase, {
        family_account_id: family.id,
        membro_atipico_id: null,
        phone: ctxA.whatsapp_e164,
        texto: textoSegurancaSemAcesso(ctxA.nomeMae),
        category: "reativa",
        // `seguranca` ABRE o estado: os próximos turnos desta família entram
        // por `segurancaAberta` acima, mesmo sem palavra-chave na mensagem.
        tipo: "seguranca",
        controleTurno,
      });
      return { tratada: true, familia: family.id, resposta: resp };
    }

    // ── MODO PÓS-TRIAL — ONDA 1, 18/08/2026 ────────────────────────────────
    //
    // ⚠️ O DEFEITO QUE ISTO CORRIGE. Abaixo, `reservarConviteAssinatura` decidia
    // se a família RECEBIA RESPOSTA. Fora da janela de 12h ela recebia um texto
    // fixo; dentro dela, NADA — silêncio total. MEDI: de 179 famílias que
    // chegaram ao fim do teste, 21 receberam qualquer coisa. Convidar a
    // responder e emudecer é o pior resultado possível, e é o que acontece hoje
    // com quem responde a uma campanha cinco minutos depois de recebê-la.
    //
    // ⚠️ O QUE MUDA: o cooldown passa a governar SÓ O LINK, nunca a resposta.
    // Quem escreve sempre recebe conversa; o link entra no máximo 1×/12h.
    //
    // ⚠️ ORDEM PRESERVADA: isto vem DEPOIS do ramo de segurança acima (crise
    // continua tendo precedência sobre o comercial) e ANTES do convite fixo, que
    // continua existindo como comportamento de flag desligada.
    if (posTrialAtivo() && ctxA) {
      const podeLink = await reservarConviteAssinatura(supabase, family.id);
      const link = podeLink
        ? await gerarMagicLink(supabase, { familyId: family.id, next: "/assinatura" })
        : null;
      const exp = await responderExperimental(supabase, {
        familyId: family.id,
        mensagem: inbound.texto,
        modo: "pos_trial",
        // Sem link neste turno, o bloco proíbe repetir o que está no histórico.
        linkDisponivel: Boolean(link),
      }).catch((e) => {
        console.warn(
          "[ayla:pos-trial] falhou, caindo pro convite fixo:",
          e instanceof Error ? e.message : e,
        );
        return null;
      });
      if (exp) {
        // O link entra como última linha, e só quando o cooldown permitiu. O
        // texto da Ayla nunca depende dele: sem link, a conversa acontece igual.
        const texto = link
          ? `${exp.texto}\n\nOs planos estão aqui, se fizer sentido:\n${link}`
          : exp.texto;
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: exp.membroId,
          phone: ctxA.whatsapp_e164,
          texto,
          category: "reativa",
          // ⚠️ `assinatura_nudge` de propósito: é o mesmo tipo que
          // `reservarConviteAssinatura` procura, então o cooldown do LINK
          // continua funcionando sem uma segunda regra.
          tipo: link ? "assinatura_nudge" : "pos_trial",
          meta: { ayla_path: "pos_trial", ...exp.metrica },
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
      // ⚠️ MODELO INDISPONÍVEL, E A RESERVA JÁ FOI CONSUMIDA. Cair para o bloco
      // abaixo pediria a reserva de novo, receberia `false` (ela é minha) e o
      // `return` de lá produziria SILÊNCIO — o defeito desta onda voltando por
      // dentro da própria correção. Então o convite fixo sai daqui mesmo.
      if (link) {
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: null,
          phone: ctxA.whatsapp_e164,
          texto: `Oi, ${ctxA.nomeMae}! Eu adoraria seguir te ajudando 🌿 Mas seu período grátis acabou. Pra a gente continuar — estratégias, rotina, tudo o que você já conhece — é só assinar aqui:\n${link}\n\nO que você me contou fica tudo guardado. 💛`,
          category: "reativa",
          tipo: "assinatura_nudge",
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
      // Sem reserva e sem modelo: o comportamento antigo (silêncio dentro das
      // 12h) é o que resta. Registrado para não passar por acidente.
      console.warn(
        `[ayla:pos-trial] sem resposta neste turno — modelo indisponível e cooldown ativo — família ${family.id}`,
      );
      return { tratada: true, familia: family.id };
    }

    if (ctxA) {
      // COOLDOWN REAL: um convite por família a cada 12h. O gate de acesso
      // continua valendo (a conversa não segue sem assinatura) — o que para de
      // acontecer é o convite se repetir a cada mensagem.
      const podeConvidar = await reservarConviteAssinatura(supabase, family.id);
      if (!podeConvidar) {
        console.log(`[ayla:assinatura] convite suprimido pelo cooldown de 12h — família ${family.id}`);
        return { tratada: true, familia: family.id };
      }
      const link = await gerarMagicLink(supabase, { familyId: family.id, next: "/assinatura" });
      // A variante curta ("🌿 Pra gente continuar…") existia para o convite
      // REPETIDO dentro das 12h. Com o cooldown, esse convite não acontece
      // mais — o ramo virou inalcançável, então sai. Nenhuma mensagem que a
      // família recebia deixa de existir: fora da janela, o texto sempre foi
      // este. Se um segundo convite precisar de outra voz, isso é política.
      const texto = `Oi, ${ctxA.nomeMae}! Eu adoraria seguir te ajudando 🌿 Mas seu período grátis acabou. Pra a gente continuar — estratégias, rotina, tudo o que você já conhece — é só assinar aqui:\n${link}\n\nO que você me contou fica tudo guardado. 💛`;
      const resp = await enviarEPersistir(supabase, {
        family_account_id: family.id,
        membro_atipico_id: null,
        phone: ctxA.whatsapp_e164,
        texto,
        category: "reativa",
        tipo: "assinatura_nudge",
        controleTurno,
      });
      return { tratada: true, familia: family.id, resposta: resp };
    }
    return { tratada: true, familia: family.id };
  }

  // 3b-acesso. "Não consigo entrar", "esqueci a senha", "o link não abre" →
  // a Ayla RESOLVE na hora: manda um link de acesso novo (token nosso, 7 dias,
  // não mata os outros). Vem cedo no fluxo porque, trancada fora, nada mais que
  // ela pedir vai funcionar — foi o que aconteceu com a mãe que passou dois dias
  // sem acesso enquanto brigava com a escola (22–26/07).
  //
  // ⚠️ SUBIU PARA ANTES DO RAMO EXPERIMENTAL EM 15/08/2026 (Fatia 1 · Opção C).
  // Ele ficava DEPOIS, e o `return` do experimental o pulava inteiro: uma
  // família da allowlist trancada fora do app não recebia o link — recebia uma
  // resposta conversacional sobre estar trancada fora, que é exatamente o que
  // não ajuda. O inventário de 15/08 marcou isso como o único P0.
  //
  // Mover custou nada: `pedeAcessoAoApp` é regex pura sobre o texto de entrada
  // — sem parser, sem LLM, sem consulta, sem estado. Ela só vem depois do gate
  // de assinatura, que continua acima e é o que não pode ser pulado.
  if (pedeAcessoAoApp(inbound.texto)) {
    const ctxA = await loadFamiliaParaEnvio(supabase, family.id);
    const link = await criarLinkAcesso(supabase, {
      familyId: family.id,
      next: "/painel",
      criadoPor: "ayla",
    });
    if (ctxA && link) {
      const texto = [
        "Ah, isso eu resolvo agora 💛 Toca aqui que você entra direto, *sem senha*:",
        link,
        "",
        "Esse link vale por 24 horas (é por segurança). Se expirar, me manda “quero entrar” de novo que eu te mando outro na hora.",
        "E se quiser criar uma senha sua, é em *Configurações → Conta*.",
      ].join("\n");
      const resp = await enviarEPersistir(supabase, {
        family_account_id: family.id,
        membro_atipico_id: null,
        phone: ctxA.whatsapp_e164,
        texto,
        category: "reativa",
        tipo: "resposta_registro",
        controleTurno,
      });
      return { tratada: true, familia: family.id, resposta: resp };
    }
    // Falhou criar o link → segue o fluxo, e a Ayla ainda responde algo.
  }

  // 3a. Resposta à oferta de fim de semana (Fase 5): se não for recusa,
  // monta o roteiro leve a partir do que ela contou e manda o link. Roda DEPOIS
  // do gate de assinatura (acima) — trial vencido nunca chega aqui, então o
  // roteiro/PDF não vaza de graça (caso Camile/Gramado).
  if (ofertaFds && !ehRecusaFimDeSemana(inbound.texto)) {
    const ctxFds = await loadFamiliaParaEnvio(supabase, family.id);
    if (ctxFds) {
      const membroId = ofertaFds.membroId ?? ctxFds.membros[0]?.id ?? null;
      const membroNome = membroId
        ? (ctxFds.membros.find((m) => m.id === membroId)?.nome ?? null)
        : null;
      const msg = await montarPlanoFimDeSemana(supabase, {
        familyId: family.id,
        membroAtipicoId: membroId,
        contexto: inbound.texto,
        nomeMembro: membroNome,
        phoneE164: ctxFds.whatsapp_e164,
        controleTurnoV2: controleTurno?.v2,
      });
      if (msg) {
        // ⚠️ PERSISTÊNCIA + ENVIO numa etapa só, de propósito: o que interessa
        // aqui é separar "tempo para DECIDIR a resposta" de "tempo para
        // ENTREGAR a resposta". O detalhe de quanto é banco e quanto é Z-API
        // fica para quando este número justificar abrir.
        marco(rastro, "envio_inicio");
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: membroId,
          phone: ctxFds.whatsapp_e164,
          texto: msg,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        marco(rastro, "envio_fim");
        rastro.saida = "fim_de_semana";
        return { tratada: true, familia: family.id, resposta: resp };
      }
      // Falhou gerar → cai no fluxo normal (a Ayla ainda responde algo).
    }
  }

  // 3b-crianca. A Ayla pediu pra ela escolher UMA criança (nome + idade) e essa
  // é a resposta? Grava e segue a conversa — auto-incorporação, sem formulário.
  // Vem ANTES do classificador: "Lucas, 5 anos" não é rotina nem plano, e sem
  // criança definida nada mais faz sentido.
  {
    const pendente = await criancaPendente(supabase, family.id);
    if (pendente) {
      const msg = await resolverCriancaPendente(supabase, { pendente, texto: inbound.texto });
      if (msg) {
        const ctxC = await loadFamiliaParaEnvio(supabase, family.id);
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: pendente.membroId,
          phone: ctxC?.whatsapp_e164 ?? inbound.phoneE164,
          texto: msg,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
      // Não deu nome ainda: segue a conversa normal (a Ayla responde o que ela
      // trouxe; as vars de nome ficam vazias em vez de citar o recado).
    }
  }

  // ── SEGURANÇA ABERTA? ───────────────────────────────────────────────────
  // Lido ANTES de qualquer roteamento. Caso real (03/08): uma mãe relatou a
  // tentativa de suicídio da filha, a Ayla acertou o primeiro turno — e voltou
  // a ser conversa comum na mensagem seguinte, organizando a rotina da casa
  // cinco minutos depois. Cada turno reentrava do zero porque não havia estado.
  // As duas apurações só leem estado e dependem dos mesmos dados já resolvidos.
  // Em fila, a retomada começava apenas depois de a segurança terminar; juntas,
  // preservam a ordem dos portões abaixo sem somar duas viagens ao banco.
  const [seguranca, retomada] = await Promise.all([
    segurancaAberta(supabase, family.id, inbound.recebidaEm),
    retomarPedidoAposClarificacao(supabase, family.id, inbound.texto),
  ]);
  if (seguranca.aberta) {
    console.log(`[ayla:seguranca] ABERTA desde ${seguranca.desde} (checar=${seguranca.precisaChecar})`);
  }

  // ── A RESPOSTA DE "MARIO OU MANU?" RETOMA O PEDIDO ──────────────────────
  // Karina, 08/08/2026: pediu a rotina do Dia dos Pais com cartões; a Ayla
  // perguntou de qual filha; ela respondeu "Manu" — e o pedido morreu ali.
  // "Manu" não parece pedido de rotina pro classificador, então a mensagem caiu
  // no reativo, que respondeu bonito e NÃO criou artefato nenhum. Nenhuma
  // rotina foi criada; dois turnos depois a Ayla oferecia PDF de rotinas
  // antigas.
  //
  // Mesma invariante do tema: pergunta que a Ayla faz pra concluir o artefato
  // não pode fechar o estado. A retomada devolve o TEXTO ORIGINAL e o
  // roteamento normal decide de novo — sem caso especial, sem segunda máquina
  // de estado. Quem perguntou tem que estar pronto pra ouvir a resposta.
  if (retomada) {
    console.log(
      `[ayla:clarificacao] "${inbound.texto}" retoma o pedido de ${retomada.quandoISO} — criança ${retomada.membroNome}`,
    );
    inbound = { ...inbound, texto: retomada.pedido };
  }

  // Criança que a conversa trata AGORA (2+ filhos) — pra rotina/plano seguirem
  // o filho certo e não caírem no membros[0] (bug Manu→Mario).
  const membroConversa = retomada?.membroId ?? (await criancaDaConversa(supabase, family.id));

  // ENTRADA GUIADA — a rampa de quem chega sem saber o que contar.
  //
  // Vem ANTES da classificação de propósito: "oi" não tem o que classificar, e
  // gastar uma chamada de modelo para descobrir isso é desperdício. Situação
  // concreta não passa por aqui (ver `ehEntradaVaga`), então quem já contou o
  // que está acontecendo continua sendo atendida na hora.
  // O conteúdo do menu e a decisão de mostrá-lo são duas leituras independentes.
  // O resultado continua sendo avaliado no mesmo ponto e com o mesmo fail-safe.
  const [desafiosOnboarding, mostrarMenu] = await Promise.all([
    carregarDesafiosOnboarding(supabase, membroConversa),
    rotinaConversa
      ? Promise.resolve(false)
      : deveMostrarMenu(supabase, {
          familyId: family.id,
          texto: inbound.texto,
          membroId: membroConversa,
        }),
  ]);
  if (mostrarMenu) {
    const ctxMenu = await loadFamiliaParaEnvio(supabase, family.id);
    if (ctxMenu) {
      const bruto = ctxMenu.membros.find((m) => m.id === membroConversa)?.nome ?? "";
      const resp = await enviarEPersistir(supabase, {
        family_account_id: family.id,
        membro_atipico_id: membroConversa,
        phone: ctxMenu.whatsapp_e164,
        texto: montarTextoDoMenu({
          desafiosOnboarding,
          nomeMae: primeiroNomeConfiavel(ctxMenu.nomeMae) || null,
          // O mesmo detector do nome da criança: o campo aceita recado, e um
          // recado inteiro no lugar do nome já saiu para família real.
          nomeCrianca: primeiroNomeConfiavel(bruto) || null,
        }),
        category: "reativa",
        tipo: TIPO_ENTRADA_GUIADA,
        controleTurno,
      });
      return { tratada: true, familia: family.id, resposta: resp };
    }
  }

  // ── RETOMADA DE ARTEFATO PENDENTE ────────────────────────────────────────
  // ⚠️ ANTES DE QUALQUER CLASSIFICAÇÃO, e por isso está aqui e não mais abaixo.
  // Em 06/09/2026 a Karina cobrou duas vezes ("E agora?", "Consegue trazer?")
  // uma rotina prometida às 15:01 e nunca entregue, e a conversa geral
  // respondeu POR CIMA — "Sobre quem você está falando? Mario ou Manu?" — com
  // a rotina órfã na mesa e o nome da Manu escrito na própria promessa.
  //
  // ⚠️ QUEM MANDA É O ESTADO. `rotinaOrfaDaFamilia` é o gatilho de verdade: sem
  // uma rotina em `aguardando`, este bloco inteiro não existe. `apontaParaPendente`
  // só confirma que a mãe não está abrindo assunto novo — "E agora?" só quer
  // dizer "cadê o quadro" porque há um quadro devendo.
  if (!rotinaConversa && apontaParaPendente(inbound.texto)) {
    const orfa = await rotinaOrfaDaFamilia(supabase, family.id);
    if (orfa) {
      const r = await resolverRotinaOrfa(supabase, orfa.id, (id, tema) => dispararGeracao(id, tema));
      // ⚠️ `warn`/`error` PARA PERSISTIR. `info` só vai para stdout e some com a
      // retenção da Vercel — um fluxo cujo único rastro é `info` é, na prática,
      // não observável depois de alguns dias. Esta frente existe justamente
      // para acabar com abandono silencioso; ela não pode ser silenciosa.
      await logEvent({
        kind:
          r.tipo === "resolvida"
            ? "artefato_reconciliado"
            : r.tipo === "perguntar"
              ? "artefato_faltou_dado"
              : "artefato_geracao_falhou",
        severity: r.tipo === "falhou" ? "error" : "warn",
        persistir: true,
        family_account_id: family.id,
        message: `rotina ${orfa.id.slice(0, 8)} · reativo · ${r.tipo}${r.tipo === "resolvida" ? ` · tema=${r.tema}` : r.tipo === "perguntar" ? ` · ${r.motivo}` : ` · ${r.erro}`}`.slice(0, 200),
      });
      const ctxRet = await loadFamiliaParaEnvio(supabase, family.id);
      // ⚠️ O TIPO NÃO É DECORATIVO — ele É o estado. Quando perguntamos o tema,
      // a mensagem sai como `rotina_conversa`, que é o que `rotinaConversaPendente`
      // procura: a resposta dela ("princesa") volta para a condução da rotina em
      // vez de cair na conversa geral e morrer ali. Foi exatamente esse buraco
      // que transformou "Carrinho" em carrinho de supermercado, em 07/08.
      const falar = async (texto: string, tipo: "rotina_conversa" | "resposta_registro") => {
        const resp = ctxRet
          ? await enviarEPersistir(supabase, {
              family_account_id: family.id,
              membro_atipico_id: orfa.membro_atipico_id,
              phone: ctxRet.whatsapp_e164,
              texto,
              category: "reativa",
              tipo,
              controleTurno,
            })
          : undefined;
        return { tratada: true as const, familia: family.id, resposta: resp ?? undefined };
      };
      if (r.tipo === "resolvida") {
        return await falar(
          `Achei aqui o que ficou parado — os cartões dessa rotina, no tema *${r.tema}*, já estão sendo preparados 🌿 Eles vão aparecendo conforme ficarem prontos.`,
          "resposta_registro",
        );
      }
      if (r.tipo === "perguntar") {
        // ⚠️ UMA PERGUNTA ESPECÍFICA, nunca "sobre quem você está falando?".
        // Sabemos QUAL rotina está parada e o que falta nela: o tema.
        return await falar(
          `Essa rotina${orfa.nome ? ` (*${orfa.nome}*)` : ""} ficou esperando uma coisa só: o tema dos cartões 🌿 Me diz qual — princesa, dinossauro, o que fizer os olhos brilharem — que eu preparo na hora.`,
          "rotina_conversa",
        );
      }
      // ⚠️ FALHOU: informa. A promessa termina em UM dos três desfechos —
      // entregue, faltou dado e perguntei, falhou e avisei. Abandono não é um
      // deles.
      console.error(`[ayla:rotina] retomada reativa falhou — ${r.erro}`);
      return await falar(
        `Tentei retomar os cartões dessa rotina agora e não consegui 🌿 Vou tentar de novo e te aviso assim que estiverem prontos.`,
        "resposta_registro",
      );
    }
  }

  // INTENÇÃO + TEMA por IA (entende o que a mãe quer e sobre o que, não só
  // palavra-chave). Sinal PRIMÁRIO do roteamento abaixo; os `pede*` de regex
  // ficam como reforço (OR). Só roda aqui (mensagem livre que precisa de rumo)
  // — comandos/registro já trataram antes. Se uma conversa de rotina está em
  // curso, nem precisa (o estado `rotinaConversa` conduz).
  //
  // CONTINUIDADE DO TEMA sem persistir nada: o carregador do tema é a própria
  // conversa. As duas últimas falas dizem em que assunto vocês estavam, e os
  // desafios do cadastro dizem de onde ele provavelmente nasceu. Foi a decisão
  // consciente de 02/08 — sem coluna, sem migração; se a derivação se mostrar
  // insuficiente no uso real, aí se discute persistir, com evidência.
  // ── O ESTADO, ANTES DA DECISÃO ───────────────────────────────────────────
  // ⚠️ A ORDEM É O PONTO DESTA FASE. Até aqui a decisão semântica acontecia
  // sobre a string nua: o classificador via "e agora?" e não tinha como saber
  // que havia um quadro devendo. Apurando o estado ANTES, quem decide decide
  // com o que a Kolo sabe.
  //
  // ⚠️ UMA ONDA DE LEITURAS, NÃO QUATRO FILAS. Escolha do menu, estado,
  // últimas falas e catálogo não dependem entre si. O histórico continua sendo
  // UMA promessa local ao turno e cada consumidor recebe a mesma família.
  // Nenhuma escrita entra aqui: os portões e seus efeitos continuam abaixo,
  // depois de todos os resultados estarem disponíveis.
  const insumosPreDecisao = rotinaConversa
    ? null
    : await (async () => {
        const historicoPromise = historicoDoTurno();
        const [escolha, estado, falas, catalogo] = await Promise.all([
          escolhaDoMenu(supabase, family.id, inbound.texto),
          historicoPromise.then((historico) =>
            apurarEstadoDoTurno(supabase, {
              familyId: family.id,
              membroId: membroConversa ?? null,
              membroNome: null,
              historico: historico
                .slice()
                .reverse()
                .map((l) => ({ direcao: l.direcao, texto: l.texto })),
            }),
          ),
          // `carregarHistorico` preserva o comportamento legado de ordenar a
          // cópia memoizada; o estado acima já recebeu uma cópia própria.
          historicoPromise.then((historico) =>
            ultimasFalas(supabase, family.id, inbound.texto, historico),
          ),
          carregarCatalogoSkills(supabase),
        ]);
        if (catalogo.estado === "indisponivel") {
          registrarFalhaCatalogoSkills(family.id, catalogo.motivo);
        }
        return {
          escolha,
          estado,
          falas,
          catalogo:
            catalogo.estado === "ok"
              ? { catalogoSkills: catalogo.skills, catalogoDisponivel: true }
              : { catalogoSkills: [], catalogoDisponivel: false },
        };
      })();
  // A MÃE RESPONDEU O NÚMERO. O tema sai do menu que ela VIU, não de uma
  // adivinhação do modelo sobre o que "2" quer dizer — e a skill correspondente
  // vai junto, porque a chave do tema é a mesma chave da skill.
  const escolha = insumosPreDecisao?.escolha ?? null;
  const estadoDoTurno = insumosPreDecisao?.estado ?? null;
  const blocoEstadoDoTurno = estadoDoTurno ? blocoDeEstado(estadoDoTurno) : "";

  // ⚠️ QUEM DECIDE O TURNO É O GPT — Fase 1B, 06/09/2026.
  //
  // A auditoria mediu que o decisor mais chamado da Kolo era o Haiku do
  // `classificar_intencao`: 252 chamadas em 14 dias contra 221 do GPT. Ele
  // decidia intenção, tema e skills — e portanto QUE CONHECIMENTO o GPT podia
  // ver — antes de o GPT ler a mensagem. Agora quem decide é quem responde.
  //
  // `classificarIntencao` continua existindo e deixou de ser chamado neste
  // caminho. Não foi apagado nesta missão: outros consumidores e testes ainda o
  // referenciam, e removê-lo junto misturaria duas frentes.
  // ⚠️ MARCO, NÃO INVÓLUCRO. Envolver a chamada em `etapaTurno` mudaria o TEXTO
  // do código, e onze testes prendem deliberadamente a forma dela — um deles
  // CONTA as ocorrências, então nem este comentário pode citá-la. Medir não
  // pode custar a garantia de quem já estava lá: a instrumentação é um carimbo
  // antes e outro depois, e o corpo da chamada fica intocado.
  marco(rastro, "pre_decisao_fim");
  marco(rastro, "decisor_inicio");
  const turnoClassificado = rotinaConversa
    ? {
        intencao: "outro" as const,
        tema: null,
        aceite: null,
        skills: [] as string[],
        pedidoExplicito: false,
        continuacao: true,
        necessidadeConhecimento: "nenhum" as const,
        temaConhecimento: null,
        /**
         * ⚠️ OS SINAIS EM SOMBRA TAMBÉM AQUI — PEND-203 Gate 2C, e os valores
         * não são arbitrários. No fluxo da Rotina o decisor NÃO roda, então
         * ninguém classificou nada: `null` é "não sei", que é o fail-safe
         * (quem consumir amanhã não lê silêncio como permissão), e
         * `pediuParaContar` é `false` porque o viés é não agir.
         */
        naturezaEmocional: null as "neutra" | "desabafo" | null,
        pediuParaContar: false,
        // ⚠️ `true` E NÃO `false`: no fluxo da Rotina o vazio é DECISÃO do
        // produto — o condutor manda no turno e nenhuma skill se aplica. Dizer
        // "não avaliado" aqui ligaria o fallback da PEND-184 num turno em que
        // ele não tem o que fazer.
        skillsAvaliadas: true,
      }
    : await decidirTurno({
        texto: inbound.texto,
        blocoEstado: blocoEstadoDoTurno,
        // O custo E A DURAÇÃO da decisão viram linha em `api_calls`.
        supabase,
        familyId: family.id,
        ...insumosPreDecisao!.falas,
        // Já carregado para a entrada guiada. Repetir a mesma leitura aqui
        // acrescentava uma ida remota antes de toda resposta comum.
        temasOnboarding: desafiosOnboarding,
        // ⚠️ FALHA ≠ VAZIO — PEND-184. O catálogo indisponível some do prompt
        // e faz o modelo devolver `skills: []` obedecendo ao contrato; sem
        // este sinal, aquele vazio chegaria ao Gate B e às Boas Práticas
        // como se fosse decisão do modelo.
        ...insumosPreDecisao!.catalogo,
      });
  marco(rastro, "decisor_fim");
  const intent = turnoClassificado.intencao;
  // ⚠️ PEDIDO EXPLÍCITO — GATE DA FASE 1B, 06/09/2026.
  //
  // Falar SOBRE um assunto não é pedir a ação. "Nós 2, lição e rotina" era uma
  // mãe contando o dia; o classificador lia `rotina` e a feature tomava o turno
  // inteiro, por cima da conversa dela. O caso Claire/Maria.
  //
  // Agora a feature só age quando quem decidiu diz que houve PEDIDO. Uma
  // feature que não dispara custa, no máximo, a família pedir de novo com todas
  // as letras; uma feature que dispara sem pedido interrompe a conversa.
  const pedidoExplicito = turnoClassificado.pedidoExplicito === true;

  // A escolha do menu MANDA no tema: ela é explícita, o classificador é
  // inferência. Duas fontes para a mesma decisão sempre divergem, e aqui a
  // dona é a família.
  const temaAtivo = escolha?.chaves[0] ?? turnoClassificado.tema;
  if (escolha && escolha.chaves.length > 0 && turnoClassificado.skills.length === 0) {
    // Sem isto, "2" chegaria à recuperação sem skill nenhuma e a resposta
    // sairia sem repertório — o elo que esta fatia precisava ligar.
    turnoClassificado.skills.push(...escolha.chaves.slice(0, 2));
  }
  // O QUE ELA ACEITOU. "sim" não carrega conteúdo — sem referente resolvido, o
  // modelo reconstrói o turno a partir da conversa inteira. Foi assim que um
  // "Sim. Vamos montar uma história." virou uma resposta sobre diagnóstico
  // (04/08/2026): a fronteira barrou duas vezes e o piso foi ao ar.
  const aceite = turnoClassificado.aceite;

  /**
   * AMBÍGUO PERGUNTA — não chuta. Reusa `templateClarificacaoMembro` e o tipo
   * `clarificacao_identificacao` que já existiam pra o parser: a peça estava
   * pronta e só não era chamada no caminho da rotina.
   */
  const perguntarQualCrianca = async (
    sb: SupabaseClient,
    fam: { id: string },
    ctxR: { whatsapp_e164: string } | null,
    candidatos: Array<{ id: string; nome?: string | null }>,
  ) => {
    const nomes = candidatos.map((c) => ({ nome: (c.nome ?? "").trim() })).filter((c) => c.nome);
    const texto = await templateClarificacaoMembro(sb, { membros: nomes });
    const resp = ctxR
      ? await enviarEPersistir(sb, {
          family_account_id: fam.id,
          membro_atipico_id: null,
          phone: ctxR.whatsapp_e164,
          texto,
          category: "reativa",
          tipo: "clarificacao_identificacao",
          // O PEDIDO VIAJA COM A PERGUNTA. Sem isto, a resposta ("Manu") chega
          // sozinha e o pedido de rotina que a originou se perde — foi o que
          // aconteceu com a Karina em 08/08/2026.
          metadataMensagem: { pedido: inbound.texto },
        })
      : undefined;
    return { tratada: true as const, familia: fam.id, resposta: resp ?? undefined };
  };

  /**
   * De quem é este pedido de rotina? Uma decisão só, com a política de
   * `membro-alvo.ts`. Devolve null quando é AMBÍGUO — e aí o handler pergunta
   * em vez de chutar.
   *
   * O `?? ctxR.membros[0]?.id` que existia aqui foi o que pôs a rotina da
   * consulta médica da Manu dentro do Mario: a mãe escreveu "levar ELA no
   * médico", a regex de nome não achou nada, e a cadeia caiu no irmão.
   */
  const alvoDaRotina = (
    ctxR: { membros: Array<{ id: string; nome?: string | null; genero?: Genero }> } | null,
    contexto: string | null,
  ): { membroId: string | null; ambiguo: Array<{ id: string; nome?: string | null }> | null } => {
    if (!ctxR?.membros?.length) return { membroId: null, ambiguo: null };
    // A resposta explícita à clarificação prevalece sobre pronomes do pedido
    // original retomado ("meu filho" pode ter sido respondido com "Manu").
    if (retomada?.membroId && ctxR.membros.some((m) => m.id === retomada.membroId)) {
      return { membroId: retomada.membroId, ambiguo: null };
    }
    const r = resolverMembroAlvo({
      texto: inbound.texto,
      membros: ctxR.membros,
      membroContexto: contexto,
    });
    if (r.tipo === "resolvido") return { membroId: r.membroId, ambiguo: null };
    if (r.tipo === "ambiguo") return { membroId: null, ambiguo: r.candidatos };
    return { membroId: null, ambiguo: null };
  };

  // 3c-rotina-reencontro. A família não precisa lembrar onde a sequência foi
  // salva nem repetir o pedido. Listar e reabrir são só leitura + link para o
  // artefato existente: nunca criam uma segunda rotina.
  if (
    !seguranca.aberta &&
    !rotinaConversa &&
    (pedeListaDeRotinas(inbound.texto) || pedeTrazerRotinaExistente(inbound.texto))
  ) {
    const ctxR = await loadFamiliaParaEnvio(supabase, family.id);
    const alvo = alvoDaRotina(ctxR, membroConversa);
    if (alvo.ambiguo) return await perguntarQualCrianca(supabase, family, ctxR, alvo.ambiguo);
    const membroId = alvo.membroId;
    const membro = ctxR?.membros.find((item) => item.id === membroId);
    if (ctxR && membroId && membro?.nome) {
      const msg = pedeListaDeRotinas(inbound.texto)
        ? await listarRotinasDaCrianca(supabase, {
            familyId: family.id,
            membroId,
            nome: membro.nome,
          })
        : await trazerRotinaExistente(supabase, {
            familyId: family.id,
            membroId,
            nome: membro.nome,
            texto: inbound.texto,
          });
      if (msg) {
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: membroId,
          phone: ctxR.whatsapp_e164,
          texto: msg,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
    }
  }

  // 3c-rotina-ver. "Traga a rotina de hoje/terça" — só quando NÃO está montando
  // uma agora (senão o pedido é parte da conversa). Acha o dia, gera se faltar e
  // manda o link certo.
  if (!seguranca.aberta && !rotinaConversa && ((intent === "rotina_ver" && pedidoExplicito) || pedeRotinaDeUmDia(inbound.texto))) {
    const ctxR = await loadFamiliaParaEnvio(supabase, family.id);
    const alvo = alvoDaRotina(ctxR, membroConversa);
    if (alvo.ambiguo) return await perguntarQualCrianca(supabase, family, ctxR, alvo.ambiguo);
    const membroId = alvo.membroId;
    if (ctxR && membroId) {
      const msg = await pedirRotinaDoDia(supabase, {
        familyId: family.id,
        membroAtipicoId: membroId,
        texto: inbound.texto,
        timezone: null,
      });
      if (msg) {
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: membroId,
          phone: ctxR.whatsapp_e164,
          texto: msg,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
    }
  }

  // 3c-rotina-editar. "faltou o lanche na terça", "tira o vôlei", "muda a rotina
  // de hoje" → ajusta a rotina existente (só quando NÃO está montando uma agora).
  // Entra também por FEEDBACK ("já faz sozinho", "não funcionou até o jantar"):
  // a família não pede edição com essas palavras, mas é edição que ela precisa.
  // `lerFeedbackDaRotina` exige âncora no quadro daquele membro antes de mexer.
  const ehFeedbackDeRotina =
    !seguranca.aberta && !rotinaConversa && classificarFeedbackRotina(inbound.texto) !== null;
  // ⚠️ ESTE É O PORTÃO DO CASO ANA/GEOVANNA (11/08/2026, PEND-044). "Não achei
  // uma rotina pra ajustar 🌿" nasce em `editarRotina`, e quem abriu a porta foi
  // `pedeEditarRotina` — não o portão de criar, corrigido em ad59254.
  //
  // MEDIDO nas funções reais: `pedeEditarRotina` abre para 4 de 6 usos
  // CONCEITUAIS de "mudar a rotina" ("qdo muda a rotina ela fica mal", "ele não
  // aceita mudar a rotina") e para apenas 2 dos 8 pedidos legítimos de edição —
  // os outros 6 entram por `intent === "rotina_editar"` ou pelo feedback. Ou
  // seja: como gatilho isolado ele erra mais do que acerta.
  //
  // O ato de EDITAR passa a ser exigido só dele. `intent === "rotina_editar"` e
  // `ehFeedbackDeRotina` ficam intocados de propósito: o feedback real ("já faz
  // sozinho", "não funcionou até o jantar") é `ambiguo` para o classificador —
  // é edição pela NECESSIDADE, não pelo ato —, e exigir o ato ali mataria o
  // caminho inteiro.
  const pedidoDeEditarRotina =
    pedeEditarRotina(inbound.texto) && atoSobreArtefato(inbound.texto) === "editar";
  // ⚠️ O CLASSIFICADOR VIRA SUGESTÃO, NÃO AUTORIDADE — 05/09/2026, PEND-162.
  //
  // ⚠️ O CASO REAL (Claire/Maria, 03/09). A Ayla perguntou "isso acontece mais
  // na lição de casa ou na rotina da manhã?". A mãe respondeu **"Nós 2, lição e
  // rotina"** — quer dizer, nos dois. `classificar_intencao` devolveu
  // `rotina_editar`, a feature abriu, e a conversa morreu em "Não achei uma
  // rotina pra ajustar 🌿" no meio de uma investigação boa sobre autonomia.
  //
  // ⚠️ PROVEI POR EXECUÇÃO que o portão determinístico NÃO acusa essa frase:
  // `pedeRotina`, `pediuRotinaExplicitamente` e `atoSobreArtefato` dão todos
  // `false`. E PROVEI PELOS LOGS que o GPT nunca foi chamado naquele turno —
  // `api_calls` tem `classificar_intencao` às 20:06:45 e a resposta às 20:06:46,
  // sem nenhum `ayla_experimental`. Um modelo auxiliar de 8 tokens de saída
  // sequestrou o turno e excluiu o cérebro da conversa.
  //
  // A correção é um `&&`: a intenção do classificador passa a precisar do ATO
  // determinístico sobre o artefato. Não é chamada nova, não é latência, não é
  // outra IA.
  //
  // ⚠️ E O PISO É O ATO, NÃO A MENÇÃO — testei as duas coisas. Exigir menção
  // (`pedeRotina`) barraria "ajusta a rotina de segunda" e "tira o banho da
  // rotina", que são pedidos legítimos: era exatamente o que o comentário acima
  // já avisava, que como gatilho isolado essa função erra mais do que acerta.
  // `atoSobreArtefato` separa limpo — os casos que devem ir ao GPT ("Nós 2,
  // lição e rotina", "a rotina da manhã é difícil", "ele não gosta da rotina")
  // dão todos `ambiguo`; os pedidos reais dão `editar`. `ehFeedbackDeRotina` fica intocado de propósito — o feedback real ("já
  // faz sozinho", "não funcionou até o jantar") é `ambiguo` para o
  // classificador e é edição pela NECESSIDADE, não pelo ato; exigir menção ali
  // mataria o caminho inteiro, como o comentário acima já registrava.
  const intencaoDeRotinaComPiso =
    intent === "rotina_editar" && pedidoExplicito && atoSobreArtefato(inbound.texto) === "editar";
  if (
    !seguranca.aberta &&
    !rotinaConversa &&
    (intencaoDeRotinaComPiso || pedidoDeEditarRotina || ehFeedbackDeRotina)
  ) {
    const ctxR = await loadFamiliaParaEnvio(supabase, family.id);
    const alvo = alvoDaRotina(ctxR, membroConversa);
    if (alvo.ambiguo) return await perguntarQualCrianca(supabase, family, ctxR, alvo.ambiguo);
    const membroId = alvo.membroId;
    if (ctxR && membroId) {
      // O membro vem de `alvoDaRotina`, então a rotina lida e o resultado
      // gravado são SEMPRE do filho em foco — feedback de um não mexe no outro.
      const feedback = await lerFeedbackDaRotina(supabase, {
        familyId: family.id,
        membroAtipicoId: membroId,
        texto: inbound.texto,
      });
      // Leitura de feedback sem âncora no quadro: não é edição. `msg` volta
      // null e o fluxo cai na conversa normal, logo abaixo — mesmo caminho de
      // quando o editor reconhece que a mensagem não pedia mudança.
      const semAncora =
        ehFeedbackDeRotina && !feedback && intent !== "rotina_editar" && !pedeEditarRotina(inbound.texto);
      const msg = semAncora ? null : await editarRotina(supabase, {
        familyId: family.id,
        membroAtipicoId: membroId,
        texto: inbound.texto,
        timezone: null,
        phoneE164: ctxR.whatsapp_e164,
        feedback,
      });
      if (msg) {
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: membroId,
          phone: ctxR.whatsapp_e164,
          texto: msg,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        return { tratada: true, familia: family.id, resposta: resp };
      }
    }
  }

  // 3c-rotina. Fluxo CONDUZIDO de ROTINA (antes do plano — pedido mais específico).
  // A Ayla conduz a conversa (escopo dia×semana → sequência → transições → tema)
  // e, quando tem o suficiente, monta + manda PDF + link. Enquanto não, faz a
  // próxima pergunta (tipo="rotina_conversa"). Estado inferido do histórico.
  // `pedeRotina` exige a PALAVRA "rotina" — e "quero organizar a tarde da Manu"
  // não a tem. Medido em 03/08/2026: essa frase dá false no detector E "outro"
  // no classificador, ou seja, o pedido mais explícito que existe não entrava no
  // ── PDF / CARTÕES: ANTES do construtor, e isso é obrigatório ──────────
  // "Eu já mandei e você montou a rotina. Só preciso do PDF" contém a palavra
  // ROTINA, e `pedeRotina` casa com ela. Registrada depois do gate abaixo,
  // esta rota nunca veria a mensagem: o construtor captura, pede a sequência
  // de novo e duplica o artefato — foi exatamente o que aconteceu com a
  // Rosângela em 07/08/2026. A ordem aqui É a correção.
  // ⚠️ E A CONVERSA GANHA DO BANCO. Se o pedido aponta pro que a Ayla ACABOU
  // de construir ("cartões disso", "um novo pra amanhã", ou simplesmente uma
  // sequência numerada no turno anterior), esta rota SAI DA FRENTE: o alvo não
  // está salvo, e perguntar "qual das rotinas antigas?" é o que fez a mãe da
  // Manu repetir o que ela mesma tinha acabado de dizer (07/08/2026).
  const { data: ultimaAyla } = await supabase
    .from("ayla_messages")
    .select("texto")
    .eq("family_account_id", family.id)
    .eq("direcao", "outbound")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  // ── EXISTE ARTEFATO? ENTÃO A ROTA VALE ─────────────────────────────────
  // `apontaProRecente` protege um caso real: "quero cartões disso" sobre uma
  // sequência CONVERSADA e ainda não persistida não pode pescar uma rotina
  // antiga — ali quem tem o contexto é a conversa. Continua valendo.
  //
  // O que quebrou foi uma das evidências dele: "a última fala da Ayla tem 3+
  // passos numerados". A Fase 1 (08/08/2026) passou a escrever essa lista
  // SEMPRE, direto do banco. De sinal ocasional virou constante, e a rota
  // determinística ficou desligada em todo turno logo depois de uma rotina —
  // que é exatamente quando a mãe pede o PDF. Karina, 08/08: entregou o
  // zoológico, ela disse "Pdf", e a Ayla terminou dizendo que "daqui não
  // consigo gerar o arquivo", com `rotinaParaPdf` pronto ao lado.
  //
  // O discriminador certo não é o FORMATO da mensagem, é um FATO: a rotina
  // existe? Se nasceu agora, ela é o referente e não há o que adivinhar.
  // ⚠️ DETECTAR NÃO É AUTORIZAR — o caso Juliana/Daniel (11/08/2026, PEND-044).
  //
  // A mãe escreveu "ele esta colocando muita coisa na boca, planta, bonecos,
  // papel, plastico". `PEDE_PDF` casa `\bpapel\b` — a palavra está lá porque
  // "me manda no papel" é pedido legítimo de impressão. O portão abriu com uma
  // condição verdadeira, e ela recebeu "Ainda não temos uma rotina montada pra
  // eu transformar em PDF" no lugar de ajuda com o filho.
  //
  // `pedeArtefatoImprimivel` continua sendo o que sempre foi: detector de
  // VOCABULÁRIO e de alvo. Quem autoriza é o ATO.
  //
  // ⚠️ E OS ATOS AQUI NÃO SÃO OS DE `abreFluxoDeArtefato`. Neste artefato
  // `reenviar` É o caso central — "me manda o pdf" é a frase mais comum de
  // todas —, enquanto no Plano `reenviar` deliberadamente NÃO abre geração.
  // Contratos diferentes para artefatos diferentes, escritos por extenso.
  const atoImprimivel = atoSobreArtefato(inbound.texto);
  const autorizaImprimivel =
    atoImprimivel === "criar" || atoImprimivel === "editar" || atoImprimivel === "reenviar";
  const pedeImprimivel = pedeArtefatoImprimivel(inbound.texto) && autorizaImprimivel;
  const temRotinaRecem = pedeImprimivel
    ? await existeRotinaRecente(supabase, family.id, membroConversa)
    : false;
  const apontaRecente = apontaProRecente(
    inbound.texto,
    (ultimaAyla as { texto?: string } | null)?.texto ?? null,
  );
  if (
    !seguranca.aberta &&
    !rotinaConversa &&
    pedeImprimivel &&
    (temRotinaRecem || !apontaRecente)
  ) {
    const ctxP = await loadFamiliaParaEnvio(supabase, family.id);
    const alvoP = alvoDaRotina(ctxP, membroConversa);
    if (alvoP.ambiguo) return await perguntarQualCrianca(supabase, family, ctxP, alvoP.ambiguo);
    if (ctxP && alvoP.membroId) {
      const r = await entregarArtefatoImprimivel(supabase, {
        familyId: family.id,
        membroAtipicoId: alvoP.membroId,
        texto: inbound.texto,
        phoneE164: ctxP.whatsapp_e164,
        nome: ctxP.membros.find((m) => m.id === alvoP.membroId)?.nome ?? "",
        controleTurnoV2: controleTurno?.v2,
      });
      // `null` = não havia o que entregar de forma determinística; a conversa
      // segue normal, sem promessa nenhuma.
      if (r) {
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: alvoP.membroId,
          phone: ctxP.whatsapp_e164,
          texto: r,
          category: "reativa",
          tipo: "resposta_registro",
          controleTurno,
        });
        return { tratada: true, resposta: resp };
      }
    }
  }

  // fluxo. `pediuRotinaExplicitamente` cobre o período nomeado sem a palavra.
  //
  // ⚠️ FALAR SOBRE ROTINA NÃO É PEDIR UMA ROTINA (11/08/2026, PEND-044).
  //
  // `pedeRotina` e `pediuRotinaExplicitamente` perguntam "a palavra aparece E
  // existe um verbo por perto?" — e verbo não separa PEDIR de DESCREVER. Medido
  // contra as funções reais: **5 de 6 usos conceituais** abriam o artefato. O
  // caso que fechou a conta foi "Quando é PRECISO mudar a rotina de repente ela
  // sente" — o radical `precis` casou, e uma descrição do que acontece com a
  // criança virou pedido de artefato.
  //
  // Os dois continuam como PISO (a rotina precisa ser mencionada); o que se
  // acrescenta é o ATO — `criar` e `editar` abrem; `conversar_sobre`,
  // `reenviar`, `recusar` e `ambiguo` não. A composição só pode ESTREITAR o
  // portão, nunca alargá-lo.
  //
  // ⚠️ `intent === "organizacao"` FICA, e a decisão de mantê-lo é deliberada.
  //
  // Eu havia tirado: o comentário abaixo já dizia que ela "NÃO diz que precisa
  // de rotina", e o código entrava assim mesmo. Mas **não há prova** de que um
  // turno real classificado como `organizacao` tenha criado artefato indevido —
  // `conhecimento_consultado` não registra intenção, e a suspeita é INFERIDA.
  // Corrigir por inferência é o que esta frente inteira existe para não fazer.
  // Quando a instrumentação registrar a intenção (PEND-040), isto se decide com
  // dado. Até lá, o que muda é só o que está medido.
  // ⚠️ O PEDIDO TELEGRÁFICO — 08/09/2026 09:59, produção, caso Mario.
  //
  // A mãe escreveu, em linhas: "Mario / Rotina visual / Fazer bolo / Guardar na
  // geladeira / Colocar vela / Cantar parabéns". Nome da criança, nome do
  // artefato, sequência inteira — e NENHUM verbo de pedido. `atoSobreArtefato`
  // devolveu `"ambiguo"`, o portão fechou e o turno caiu na conversa comum: a
  // Ayla listou as etapas, aceitou o tema "bolo e festa" e não criou nada.
  // PROVEI por execução que a mesma frase com "Quero" vira `"criar"`.
  //
  // ⚠️ SÓ DESEMPATA A AMBIGUIDADE, e isso é o limite deliberado. `"ambiguo"`
  // quer dizer "o classificador não soube"; nomear o artefato E ditar a
  // sequência é evidência suficiente para saber. As classificações NEGATIVAS —
  // `recusar`, `conversar_sobre`, `reenviar` — continuam mandando, porque ali o
  // classificador soube, e sobrepô-las reabriria o sequestro de conversa que a
  // Fase 1B fechou.
  const portao = portaoDeterministicoDeRotina(inbound.texto);
  const pedidoDeRotina = portao.abre;

  // ⚠️ O PORTÃO PASSA A DEIXAR RASTRO — 08/09/2026, e esta é a peça que faltava.
  //
  // Instrumentei o INTERIOR de `conduzirRotina` e continuei cego onde importava:
  // quando o portão FECHA, o turno cai na conversa comum e não existe registro
  // nenhum de que uma rotina foi cogitada. Foi o caso Mario 09:59 — sem rastro,
  // sem rotina, e eu só descobri a causa executando as funções à mão.
  //
  // ⚠️ E É AQUI QUE SE MEDE A PERGUNTA QUE IMPORTA: a mãe não sabe pedir pelo
  // nome. Quem tem de reconhecer a necessidade é o DECISOR (`intent`), não a
  // regex — a regex é piso, nunca teto. Sem este registro não dá para saber se
  // o decisor reconhece "queria mostrar pra ela a sequência do médico" como
  // pedido de artefato, e sem saber disso não há como melhorá-lo.
  //
  // Só registra quando o turno é PLAUSIVELMENTE sobre o artefato — nem todo
  // turno vira linha no banco.
  const cogitouRotina =
    portao.nomeou || portao.ditou || intent === "rotina_criar" || intent === "organizacao";
  if (cogitouRotina) {
    void logEvent({
      kind: "rotina_portao",
      severity: portao.abre ? "info" : "warn",
      family_account_id: family.id,
      message: portao.abre ? "portao:abriu" : "portao:fechou",
      payload: {
        sha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
        chars: inbound.texto.length,
        // Decisor — a metade inteligente.
        intent,
        pedido_explicito: pedidoExplicito,
        // Portão determinístico — a metade barata.
        nomeou_artefato: portao.nomeou,
        ditou_sequencia: portao.ditou,
        ato: portao.ato,
        abriu_por_desempate: portao.porDesempate,
        // O desfecho do roteamento.
        rotina_conversa_em_curso: Boolean(rotinaConversa),
        abriu: portao.abre || Boolean(rotinaConversa) || (intent === "rotina_criar" && pedidoExplicito) ||
          (intent === "organizacao" && portao.nomeou && portao.ato === "ambiguo"),
      },
      persistir: true,
    });
  }
  if (
    !seguranca.aberta &&
    // `rotinaConversa` é CONTINUAÇÃO de uma montagem já em curso — a família já
    // pediu, e o turno é a resposta dela. Não passa pelo ato de novo.
    (rotinaConversa ||
      (intent === "rotina_criar" && pedidoExplicito) ||
      // "organizacao" entra na MESMA capacidade — e é por isso que ela existe.
      // O classificador diz que o assunto é sequência/previsibilidade/passagem;
      // NÃO diz que precisa de rotina. Quem escolhe entre orientação, sequência
      // curta e o período inteiro é a prontidão, um passo adiante.
      (intent === "organizacao" && pedidoExplicito) ||
      // A família pede ajuda com uma rotina, mas ainda não escolheu criar
      // cartões: o condutor especializado decide entre orientar e montar.
      (intent === "organizacao" && portao.nomeou && portao.ato === "ambiguo") ||
      pedidoDeRotina)
  ) {
    const ctxR = await loadFamiliaParaEnvio(supabase, family.id);
    // A conversa atual é contexto legítimo: se a mãe vinha falando do Bento,
    // "quero uma rotina visual" continua sendo sobre ele. Só perguntamos a
    // criança quando não há nome, pronome, retomada nem contexto em foco.
    const alvo = alvoDaRotina(ctxR, rotinaConversa?.membroId ?? membroConversa);
    if (alvo.ambiguo) return await perguntarQualCrianca(supabase, family, ctxR, alvo.ambiguo);
    const membroId = alvo.membroId;
    if (ctxR && membroId) {
      // ⚠️ UMA ETAPA, NÃO DUAS MEDIÇÕES. `conduzirRotina` tem rastro próprio
      // (`rotina_turno`) com o detalhe por dentro. Aqui ela conta como a fatia
      // "capacidade especializada" do orçamento; medir de novo o mesmo trecho
      // produziria dois números para o mesmo fato.
      marco(rastro, "capacidade_inicio");
      const r = await conduzirRotina(supabase, {
        familyId: family.id,
        membroAtipicoId: membroId,
        contexto: inbound.texto,
        phoneE164: ctxR.whatsapp_e164,
        controleTurnoV2: controleTurno?.v2,
      });
      marco(rastro, "capacidade_fim");
      if (r) {
        // ⚠️ PERSISTÊNCIA + ENVIO numa etapa só, de propósito: o que interessa
        // é separar "tempo para DECIDIR a resposta" de "tempo para ENTREGAR a
        // resposta". Abrir em banco × Z-API fica para quando este número
        // justificar.
        marco(rastro, "envio_inicio");
        const resp = await enviarEPersistir(supabase, {
          family_account_id: family.id,
          membro_atipico_id: membroId,
          phone: ctxR.whatsapp_e164,
          texto: r.mensagem,
          category: "reativa",
          // "rotina_pronta", NÃO "resposta_registro". A ponte do PLANO dispara
          // em resposta_registro — então a rotina ficar pronta ACIONAVA o
          // gerador de plano. Caso real (03/08, 00:33): a mãe pediu a rotina da
          // tarde, recebeu a rotina, e logo depois "vou mandar agora o plano
          // estratégico em PDF" com um PDF de PLANO. Ela pediu rotina e recebeu
          // outro artefato.
          // Rotina montada mas esperando o tema dos cartões: a conversa fica
          // ABERTA, senão o "pode ser dinossauros" dela cai na conversa comum
          // e os cartões nunca saem. A ponte do Plano segue bloqueada, que é o
          // que "rotina_pronta" protegia.
          //
          // ⚠️ "rotina_proposta" (17/08/2026): a Ayla PÔS UMA SEQUÊNCIA NA MESA
          // e está esperando a família. É tipo próprio porque o turno seguinte
          // precisa saber que existe uma decisão em aberto — e as etapas viajam
          // em `metadataMensagem`, senão o "sim" da mãe não teria referente e a
          // sequência aprovada não teria como chegar ao quadro.
          tipo: r.proposta?.length
            ? "rotina_proposta"
            : r.pronto && !r.aguardandoTema
              ? "rotina_pronta"
              : "rotina_conversa",
          controleTurno,
          // Mesmo canal que a clarificação já usa pra guardar o pedido que a
          // originou: `ayla_messages.metadata`, lido pela mensagem seguinte.
          ...((r.proposta?.length || r.temasOferecidos?.length)
            ? {
                metadataMensagem: {
                  ...(r.proposta?.length ? { proposta: r.proposta } : {}),
                  ...(r.temasOferecidos?.length ? { temas_oferecidos: r.temasOferecidos } : {}),
                },
              }
            : {}),
        });
        marco(rastro, "envio_fim");
        rastro.saida = "capacidade_rotina";
        rastro.membro = membroId;
        return { tratada: true, familia: family.id, resposta: resp };
      }
    }
  }

  // 3c. Plano: NÃO usamos mais o fluxo guiado de 2 passos (perguntar "como está
  // hoje?" e só depois gerar). Ele deixava a mãe no SILÊNCIO (a única resposta era
  // o plano pesado; se demorava/travava, ela não recebia nada) e a pergunta era um
  // template que não soava como a Ayla. O pedido de plano agora segue pro fluxo
  // normal: a Ayla responde RICO na hora (com o Core) e a ponte (montarPonteWhatsApp,
  // mais abaixo) entrega o plano + PDF como follow-up — com o balão "já já te
  // respondo" cobrindo a espera. Restaura o comportamento bom de 20/07.
  // (Retirado 24/07 — regressão vista em teste real da Karina: pergunta genérica
  // + "não respondeu" no passo 2.)

  // 3b. "Sim" curto → confirma a última sugestão pendente da Ayla pro Kolo Vivo.
  // Se não houver nada pendente, segue pro parser (pode ser "sim" a outra coisa).
  if (ehAfirmacaoCurta(inbound.texto)) {
    const aplicada = await confirmarSugestaoPendente(supabase, family.id);
    if (aplicada) {
      const resp = await enviarEPersistir(supabase, {
        family_account_id: family.id,
        membro_atipico_id: aplicada.membro_atipico_id,
        phone: inbound.phoneE164,
        texto: `Pronto, guardei no Perfil${aplicada.nomeMembro ? ` do ${aplicada.nomeMembro}` : ""}: "${aplicada.texto}". 🌿`,
        category: "reativa",
        tipo: "confirmacao_sugestao",
        controleTurno,
      });
      return { tratada: true, familia: family.id, resposta: resp };
    }
  }

  // Uma confirmação social não é um novo pedido de orientação. Este portão
  // vem DEPOIS dos fluxos especializados e da confirmação do Kolo Vivo; não
  // intercepta pergunta, oferta, segurança nem artefato pendente. Reusa o
  // histórico deste turno e não acrescenta chamada ao modelo.
  const confirmacaoSocial = ehFechamentoSocial(inbound.texto);
  const historicoConfirmacao = confirmacaoSocial ? await historicoDoTurno() : [];
  // Outros consumidores podem reverter o array memoizado do histórico; a
  // última saída é escolhida pelo carimbo, nunca pela posição na lista.
  const ultimaSaida = historicoConfirmacao
    .filter((m) => m.direcao === "outbound")
    .reduce<LinhaDeHistorico | null>((maisRecente, m) =>
      !maisRecente || m.created_at >= maisRecente.created_at ? m : maisRecente, null);
  const planoOferecido = confirmacaoSocial && ehAfirmacaoCurta(inbound.texto)
    ? await ofertaDePlanoPendente(supabase, family.id, membroConversa ?? null)
    : false;
  const fechamento = confirmacaoSocial && !planoOferecido && !escolha
    ? decidirConfirmacaoCurta({
        mensagem: inbound.texto,
        ultimaSaida,
        agora: inbound.recebidaEm,
        perguntaPendente: estadoDoTurno?.perguntaPendente.conhecido !== "nenhum",
        artefatoPendente: estadoDoTurno?.artefatoPendente.conhecido === "sim",
        segurancaAberta: seguranca.aberta || mensagemPedeSeguranca(inbound.texto),
        rotinaPendente: Boolean(rotinaConversa),
        ofertaFimDeSemanaPendente: Boolean(ofertaFds),
      })
    : "seguir";
  if (fechamento === "silencio") {
    rastro.saida = "confirmacao_curta_repetida";
    return { tratada: true, familia: family.id };
  }
  if (fechamento === "responder") {
    marco(rastro, "envio_inicio");
    const resp = await enviarEPersistir(supabase, {
      family_account_id: family.id,
      membro_atipico_id: null,
      phone: inbound.phoneE164,
      texto: textoFechamentoCurto(inbound.texto),
      category: "reativa",
      tipo: "confirmacao_curta",
      controleTurno,
    });
    marco(rastro, "envio_fim");
    rastro.saida = "confirmacao_curta";
    return { tratada: true, familia: family.id, resposta: resp };
  }

  // ⚠️ 15/08/2026 · C2 — O EXPERIMENTAL DESCEU PARA CÁ.
  //
  // Ele era a PRIMEIRA porta depois do gate de assinatura, e o `return` dele
  // pulava tudo o que vem acima: fim de semana, escolha de criança, rotina
  // (ver/editar/conduzir), Cartões e o "sim" curto do Kolo Vivo. Uma família
  // da allowlist que pedisse a rotina de terça não recebia a rotina —
  // recebia uma resposta conversacional SOBRE rotina. A capacidade existia e
  // não era alcançada.
  //
  // Descer resolve sem duplicar nada: os roteadores já se auto-excluem por
  // `if` e já encerram o turno com `return`. O experimental passa a ser o que
  // sempre foi na intenção — quem responde quando NENHUMA intenção
  // especializada casou.
  //
  // ⚠️ O QUE ELE GANHA AQUI: `turnoClassificado` já existe neste ponto, com
  // intenção, tema, aceite e skills. Um dono só para a decisão, e é o mesmo
  // objeto que a recuperação de Boas Práticas consome logo abaixo — então
  // religar o acervo ao caminho novo não custa classificação nova.
  //
  // ⚠️ O QUE ELE PASSA A PAGAR: `classificarIntencao`, MEDIDO em 849 ms de
  // p50 (bancada de 15/08). Continua sem `parseInbound` (2.659 ms de p50),
  // que segue abaixo — então o turno experimental continua mais rápido que o
  // Legacy, que paga os dois. Era a decisão C2, com esses números na mesa.

  // ══════════════════════════════════════════════════════════════════════
  // 3a-EXP. A PORTA AO LADO — AYLA EXPERIMENTAL (15/08/2026)
  // ══════════════════════════════════════════════════════════════════════
  //
  // ⚠️ ISTO NÃO SUBSTITUI NADA. Tudo o que vem depois continua exatamente como
  // estava, e é o CONTROLE do experimento. Só famílias na allowlist explícita
  // entram aqui; qualquer outra segue o caminho de sempre.
  //
  // ⚠️ POR QUE AQUI, E NÃO ANTES NEM DEPOIS. Antes deste ponto ficam as
  // proteções que NÃO podem ser puladas por um experimento — identidade da
  // família, bloqueio/opt-out, criança escrevendo, idempotência do inbound,
  // controle de turno e o gate de assinatura. Depois deste ponto começa a
  // condução conversacional: classificador de intenção, parser, os portões de
  // rotina/plano/imprimível, o núcleo de `diretrizes.ts` e as lentes — que é
  // justamente o que o experimento quer PULAR.
  //
  // ⚠️ FAIL CLOSED EM DUAS CAMADAS. `ehFamiliaExperimental` devolve false em
  // qualquer dúvida (variável ausente, id fora da lista, erro de leitura), e
  // `responderExperimental` devolve null em qualquer falha — inclusive quando a
  // rede de fronteiras barra o texto. Nos dois casos o turno CAI para a Ayla
  // atual, e a família recebe UMA resposta só.
  // ── QUANDO O OFICIAL CEDE, ALGUÉM PRECISA SABER (PEND-144, 24/08/2026) ───
  //
  // ⚠️ O QUE ESTAVA ERRADO. MEDI: desde o rollout geral de 17/08, **6 turnos de
  // famílias reais caíram para o Legacy** — 4 deles por ÁUDIO, sendo áudio ~20%
  // do inbound. E não sabíamos por quê em nenhum dos seis: três das portas só
  // deixavam `console.warn`, que some com a retenção da Vercel, e uma não
  // deixava nada.
  //
  // ⚠️ O GANCHO JÁ EXISTIA E ESTAVA DESLIGADO. `experimental.ts` declara
  // `onFalha` e o invoca nas três saídas dele — e este call site nunca o
  // passava. Era o mecanismo certo, sem ninguém do outro lado.
  //
  // ⚠️ SÃO CINCO PORTAS, NÃO TRÊS. `onFalha` cobre as três de dentro do
  // Oficial; as outras duas acontecem ANTES da chamada e por isso são
  // registradas aqui:
  //   FORA_DO_OFICIAL — `ehFamiliaExperimental` falso. Hoje fechada por
  //     `AYLA_EXPERIMENTAL_TODAS=true`, mas é a porta mais larga que existe: se
  //     a variável sumir, todo mundo fora da allowlist volta ao Legacy em
  //     silêncio. Uma porta fechada por configuração continua sendo uma porta.
  //   CONTEXTO_NULO — `loadFamiliaParaEnvio` devolveu null. MEDI ao menos um
  //     caso com `The connection to the database timed out` a ±5min.
  //
  // ⚠️ SÓ MÉTRICA, NUNCA CONVERSA. O evento leva motivo, mídia e a família pela
  // coluna própria de `eventos_app`. Nada do que a mãe escreveu entra aqui: o
  // que precisa ser observável é a TAXA e a CAUSA, não o conteúdo.
  //
  // `logEvent` tem try/catch próprio e é best-effort — uma falha de telemetria
  // não pode custar a resposta da família.
  const registrarQueda = (motivo: string, detalhe: string) => {
    void logEvent({
      kind: "ayla_oficial_cedeu",
      severity: "error",
      persistir: true,
      family_account_id: family.id,
      message: `${motivo}: ${detalhe.slice(0, 200)}`,
      payload: {
        motivo,
        midia: inbound.midiaTipo === "audio" ? "audio" : "texto",
        detalhe: detalhe.slice(0, 400),
      },
    });
  };

  if (ehFamiliaExperimental(family.id)) {
    // ⚠️ UMA SEGUNDA LEITURA ANTES DE DESISTIR (PEND-151, 24/08/2026).
    //
    // `loadFamiliaParaEnvio` é leitura de banco, e o modo de falha que MEDI foi
    // justamente transitório: em 20/08 havia um `The connection to the database
    // timed out` persistido a ±5min de uma queda para o Legacy. Desistir na
    // primeira tentativa transforma um soluço de rede em turno perdido.
    //
    // O limite é o mesmo de sempre: uma repetição, e só. `comRetentativaCurta`
    // não repete em `null` — ela repete quando ESTOURA —, então a segunda
    // leitura é explícita aqui, e não há laço possível.
    let ctxExp = await loadFamiliaParaEnvio(supabase, family.id);
    if (!ctxExp) {
      console.warn("[ayla:oficial] contexto nulo — uma segunda leitura");
      ctxExp = await loadFamiliaParaEnvio(supabase, family.id).catch(() => null);
    }
    if (!ctxExp) {
      registrarQueda("CONTEXTO_NULO", "loadFamiliaParaEnvio devolveu null duas vezes");
    }

    // A oferta de história é um compromisso, não uma pergunta descartável.
    // O histórico já foi lido neste turno; a primeira fala anterior da Ayla
    // resolve inclusive respostas enviadas em vários balões. Segurança atual
    // sempre vence esta entrega.
    const entregaHistoria =
      ctxExp && !seguranca.aberta && !mensagemPedeSeguranca(inbound.texto)
        ? detectarEntregaHistoria({
            mensagem: inbound.texto,
            aceite: turnoClassificado.aceite,
            historicoMaisRecentePrimeiro: await historicoDoTurno(),
          })
        : null;
    if (entregaHistoria) {
      void logEvent({
        kind: "historia_compromisso_detectado",
        severity: "info",
        persistir: true,
        family_account_id: family.id,
        payload: {
          turno: rastro.turno,
          origem: entregaHistoria.origem,
          membro_atipico_id: membroConversa,
        },
      });
    }
    let deveEscolherObjetivoHistoria = Boolean(
      entregaHistoria &&
      aprofundamentoGlobalLigado() &&
      inboundMessageRowId &&
      !objetivoDaHistoriaExplicito(inbound.texto),
    );
    let ofertaObjetivoHistoriaId: string | null = null;
    if (deveEscolherObjetivoHistoria && inboundMessageRowId) {
      try {
        // A reserva vem ANTES do texto de escolha. Se o estado não puder ser
        // garantido, o Core recebe a autorização para escolher e entrega a
        // história já neste turno — nunca mostramos um botão sem continuidade.
        ofertaObjetivoHistoriaId = await criarOfertaObjetivoHistoria(supabase, {
          familyId: family.id,
          membroId: membroConversa,
          sourceInboundId: inboundMessageRowId,
          skills: turnoClassificado.skills ?? [],
          skillsAvaliadas: turnoClassificado.skillsAvaliadas !== false,
        });
      } catch (e) {
        deveEscolherObjetivoHistoria = false;
        await logServerError("historia_objetivo_preparacao_falhou", e, {
          family_account_id: family.id,
          payload: { turno: rastro.turno },
        }).catch(() => {});
      }
    }
    marco(rastro, "geracao_resposta_inicio");
    // A identidade usa todos os balões ainda sem resposta, não só o último.
    // Caso real 30/09: "Manu tem dificuldade..." foi claimado; 13 s depois
    // "Gosta da toalha fofinha" cancelou a primeira execução. Sem recompor os
    // dois balões, o turno novo herdou Bento da conversa anterior.
    const alvoDoTurno = ctxExp
      ? resolverMembroAlvo({
          texto: textoDoTurnoSemResposta(await historicoDoTurno(), inbound.texto),
          membros: ctxExp.membros,
          membroContexto: membroConversa,
        })
      : null;
    const membroPreferidoId = alvoDoTurno?.tipo === "resolvido"
      ? alvoDoTurno.membroId
      : null;
    const exp = ctxExp
      ? await responderExperimental(supabase, {
          familyId: family.id,
          mensagem: inbound.texto,
          membroPreferidoId,
          // ⚠️ C2 · UM DONO PARA A DECISÃO. A classificação deste turno já
          // aconteceu acima; o experimental consome, nunca reclassifica.
          turnoClassificado,
          prepararObjetivosHistoria: deveEscolherObjetivoHistoria,
          entregarHistoriaNoWhatsapp: Boolean(
            entregaHistoria && !deveEscolherObjetivoHistoria,
          ),
          objetivoHistoria:
            entregaHistoria &&
            !deveEscolherObjetivoHistoria &&
            !objetivoDaHistoriaExplicito(inbound.texto)
              ? OBJETIVO_ESCOLHA_AYLA
              : null,
          onFalha: registrarQueda,
        })
      : null;
    marco(rastro, "geracao_resposta_fim");
    if (ofertaObjetivoHistoriaId && !exp) {
      await atualizarOfertaObjetivoHistoria(supabase, ofertaObjetivoHistoriaId, {
        status: "falhou",
        falha_codigo: "GERACAO_DA_ESCOLHA",
      }, "preparada").catch(() => false);
    }
    if (ctxExp && exp) {
      const historiaEntregue = Boolean(
        entregaHistoria && !deveEscolherObjetivoHistoria && respostaPareceHistoria(exp.texto),
      );
      if (entregaHistoria && !deveEscolherObjetivoHistoria && !historiaEntregue) {
        void logEvent({
          kind: "historia_conteudo_nao_confirmado",
          severity: "error",
          persistir: true,
          family_account_id: family.id,
          payload: { turno: rastro.turno, origem: entregaHistoria.origem },
        });
      }
      registrarDetalhe(rastro, "resposta_contexto", exp.metrica.msContexto);
      registrarDetalhe(rastro, "resposta_modelo", exp.metrica.msModelo);
      registrarDetalhe(rastro, "resposta_inspecao", exp.metrica.msInspecao);
      registrarLLM(rastro, {
        funcao: "responderExperimental",
        provider: exp.metrica.provider,
        modelo: exp.metrica.modelo,
        ms: exp.metrica.msModelo,
        tokens_in: exp.metrica.tokensEntrada,
        tokens_out: exp.metrica.tokensSaida,
        desfecho: "ok",
      });
      console.log(
        `[ayla:path] experimental — ${exp.metrica.consultasBanco} consultas · ${exp.metrica.chamadasLLM} LLM · ` +
          `in=${exp.metrica.tokensEntrada} out=${exp.metrica.tokensSaida} · ` +
          `contexto=${exp.metrica.msContexto}ms modelo=${exp.metrica.msModelo}ms ` +
          `inspecao=${exp.metrica.msInspecao}ms total=${exp.metrica.msTotal}ms`,
      );
      // O destino usa o mesmo membro que o gerador oficial resolveu. Assim uma
      // família com dois filhos não abre a criação na criança ativa do cookie.
      const membroHistoriaId =
        exp.membroId ?? (ctxExp.membros.length === 1 ? ctxExp.membros[0]?.id ?? null : null);
      const destinoHistoria = membroHistoriaId
        ? `/historias/criar?membro=${encodeURIComponent(membroHistoriaId)}`
        : "/historias/criar";
      // Começa assim que o alvo está resolvido e corre junto do envio da
      // história. O tutorial não acrescenta a ida ao banco depois da bolha.
      const linkHistoriaPromise = historiaEntregue
        ? (async () => {
            let destino = destinoHistoria;
            if (membroHistoriaId) {
              try {
                const intencao = await criarOuReusarIntencaoLudico(supabase, {
                  familyId: family.id,
                  membroId: membroHistoriaId,
                  artefato: "historia",
                  origem: "whatsapp",
                  etapa: "revisar",
                  sourceMessageId: inboundMessageRowId,
                  payload: {
                    descricao: inbound.texto,
                    objetivo: null,
                  },
                });
                if (intencao) destino += `&intencao=${encodeURIComponent(intencao.id)}`;
              } catch (e) {
                await logServerError(
                  "historia_ludico_intencao_falhou",
                  e instanceof Error ? e.message : "Falha ao guardar intenção",
                  { family_account_id: family.id, payload: { membro_atipico_id: membroHistoriaId } },
                ).catch(() => {});
              }
            }
            return {
              link: await gerarMagicLink(supabase, { familyId: family.id, next: destino }),
              destino,
            };
          })()
        : Promise.resolve({ link: null, destino: destinoHistoria });
      // ── A LACUNA SUGERIDA — Gate B, com a semântica da PEND-187A ───────
      //
      // ⚠️ O QUE SE GRAVA É A SUGESTÃO, NÃO A PERGUNTA. Até 10/09/2026 a chave
      // só era gravada quando a fala continha "?", e isso era lido depois como
      // "este campo foi perguntado e respondido". A interrogação provava que
      // houve UMA pergunta, nunca que foi ESTA: medido em produção, o Core
      // recebeu `sensorial.perfil` e perguntou sobre duração da desregulação,
      // recebeu `sensorial.toques` e perguntou sobre autoagressão. Nos dois
      // casos a marcação saiu assim mesmo, e uma resposta sobre outro assunto
      // fechou o campo.
      //
      // Agora `lacuna_sugerida` significa uma coisa só: o Gate B considerou
      // este campo útil para este turno. Ela NÃO exclui candidata nenhuma — a
      // exclusão vem do Perfil, que é onde o conhecimento de fato mora.
      const d = exp.decisaoLacuna ?? null;
      const lacunaSugerida = lacunaSugeridaDoTurno(d);
      // ⚠️ DUAS CHAVES SEPARADAS, E UMA NUNCA VIRA A OUTRA — PEND-187B.
      // `lacuna_sugerida` é o que o Gate B ofereceu; `campo_investigado` é o
      // que a pergunta de fato procurou, declarado pelo Core. Podem divergir —
      // e é justamente a divergência que a gente quer poder medir.
      const campoInvestigado = deveEscolherObjetivoHistoria
        ? null
        : exp.campoInvestigado ?? null;
      const mini = deveEscolherObjetivoHistoria ? null : exp.miniInvestigacao ?? null;
      const camposMiniDeclarados = exp.camposInvestigados ?? [];
      const miniConfirmada =
        mini?.acao === "PERGUNTAR" &&
        camposMiniDeclarados.length >= 2 &&
        camposMiniDeclarados.length === mini.campos.length &&
        camposMiniDeclarados.every((campo, i) => campo === mini.campos[i]);
      const camposMini = miniConfirmada ? camposMiniDeclarados : [];

      // ⚠️ NENHUM CAMINHO VIVO DO DECISOR TERMINA INVISÍVEL. O rastro sai
      // mesmo em NO_ASK — é justamente ele que explica por que a Ayla NÃO
      // perguntou, que é a decisão mais difícil de auditar depois.
      if (d) {
        void logEvent({
          kind: "lacuna_decisao",
          severity: "info",
          family_account_id: family.id,
          message: `lacuna:${d.decisao}${lacunaSugerida ? ` ${lacunaSugerida}` : ""}`,
          payload: {
            sha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
            membro_atipico_id: exp.membroId,
            tema: turnoClassificado.skills ?? [],
            decisao: d.decisao,
            escolhida: d.escolhida ? `${d.escolhida.dominio}.${d.escolhida.campo}` : null,
            motivo: d.motivo,
            candidatas: d.candidatasChaves,
            descartadas: d.descartadas,
            // ⚠️ HISTÓRICO LEGADO, para auditoria — nenhum dos dois exclui
            // candidata desde a PEND-187A.
            ja_respondidas: d.jaRespondidas,
            corrigidas: d.corrigidas,
            // ⚠️ `perguntou_de_fato` SAIU. Ele afirmava, a partir de um "?",
            // que a Ayla tinha perguntado a lacuna escolhida — e era isso que
            // não se sabia. O que o rastro afirma agora é só o que se sabe.
            // Mesma chave de cruzamento do turno — PEND-194 Fase 1.
            turno: rastro.turno,
            lacuna_sugerida: lacunaSugerida,
            campo_investigado: campoInvestigado,
            mini_investigacao_acao: mini?.acao ?? "NAO_USAR",
            mini_investigacao_tema: mini?.tema ?? null,
            mini_investigacao_campos_sugeridos: mini?.campos ?? [],
            mini_investigacao_campos_confirmados: camposMini,
            mini_investigacao_motivo: mini?.motivo ?? null,
            /**
             * ⚠️ OS DOIS SINAIS EM SOMBRA — PEND-203 Gate 2C. TELEMETRIA, NÃO
             * DECISÃO: nenhum `if` deste arquivo os lê, e há teste prendendo
             * isso. Eles vêm aqui, e não num evento novo, porque este já é
             * persistido e já carrega `turno` — a chave por onde a medição
             * cruza sinal, pergunta e escrita do mesmo turno.
             *
             * ⚠️ SEM ISTO O GATE 2C NÃO TERIA O QUE OBSERVAR. Os campos eram
             * parseados em `decisao-do-turno` e morriam ali: `logarUsoApi`
             * dispara antes do parse e só grava tokens. Declarei "saem em
             * telemetria" no Gate 2B e a telemetria não existia — mesmo defeito
             * da sombra que se acreditava ligada.
             */
            natureza_emocional: turnoClassificado.naturezaEmocional,
            pediu_para_contar: turnoClassificado.pediuParaContar,
            /**
             * ⚠️ A NATUREZA DO TURNO, VINDA DE QUEM A CALCULOU — Gate 2, Etapa 1.
             * `exp.metrica.natureza` é o valor que `responderExperimental`
             * produziu com `jaHouveOrientacao`, que só existe no escopo dele.
             * Recalcular aqui daria outro valor e furaria a guarda de conversa
             * curta em silêncio.
             */
            natureza_turno: exp.metrica.natureza,
            /**
             * ⚠️ `intencao` VEM JUNTO — e sem ela o gate da distribuicao é
             * inobservável em produção. Ela era decidida em todo turno e não
             * ficava em nenhum registro persistido: `logarUsoApi` do decisor
             * grava só tokens e `ms`. Comparar a distribuição antes/depois de
             * uma mudança no prompt do classificador — que é exatamente o
             * risco desta frente — dependia de bancada, nunca de tráfego real.
             */
            intencao: turnoClassificado.intencao,
            pedido_explicito: turnoClassificado.pedidoExplicito,
            // A pergunta feita foi a sugerida? Observação, não julgamento.
            sugestao_seguida:
              lacunaSugerida && campoInvestigado ? lacunaSugerida === campoInvestigado : null,
            // ⚠️ PEND-184: um ASK por tema e um ASK por fallback têm
            // confiabilidades diferentes. Quem auditar depois não pode ter que
            // adivinhar qual dos dois aconteceu.
            origem_dos_dominios: d.origemDosDominios,
            skills_avaliadas: turnoClassificado.skillsAvaliadas !== false,
          },
          persistir: true,
        });
      }
      /**
       * ⚠️ O ATALHO OPCIONAL PARA O KOLO VIVO — PEND-203 Gate 2.
       *
       * A fala do Core JÁ ESTÁ PRONTA acima e não é tocada: o convite é, no
       * máximo, uma última linha. É o mesmo padrão que o pós-trial usa em
       * produção desde 18/08 — o cooldown governa SÓ o link, nunca a resposta.
       *
       * ⚠️ NADA AQUI PODE DERRUBAR O TURNO. A decisão é pura; a reserva e o
       * mint do link vivem em `catch` que devolve "sem convite". Se qualquer
       * peça falhar, a mãe recebe a orientação inteira e não recebe o link —
       * que é exatamente a degradação desejada.
       */
      let conviteTexto: string | null = null;
      let conviteRastro: Record<string, unknown> | null = null;
      try {
        const decisao = decidirConviteDePerfil({
          pediuParaContar: turnoClassificado.pediuParaContar,
          campoInvestigado,
          perguntaAberta: estadoDoTurno?.perguntaPendente.conhecido === "sim",
          segurancaAberta: seguranca.aberta,
          naturezaEmocional: turnoClassificado.naturezaEmocional,
          /**
           * ⚠️ VAZIO, E ISSO É CORRETO. O único caminho restante é a família
           * pedir explicitamente para contar MAIS. Barrá-la porque aquele
           * domínio já tem algum valor seria o oposto do que ela pediu.
           */
          dominiosJaEstruturados: [],
          temaDoTurno: temaAtivo,
        });
        conviteRastro = entregaHistoria
          ? {
              acao: "NENHUMA",
              motivo: "historia_em_entrega",
              dominio: null,
            }
          : {
              acao: decisao.acao,
              origem: decisao.origem,
              motivo: decisao.motivo,
              dominio: decisao.dominio,
            };
        if (!entregaHistoria && decisao.acao === "CONVIDAR") {
          const link = await gerarMagicLink(supabase, {
            familyId: family.id,
            next: destinoDoConvite(decisao.dominio),
          });
          conviteRastro.link_gerado = Boolean(link);
          if (link) {
            const nome =
              ctxExp.membros?.find((m) => m.id === exp.membroId)?.nome ?? null;
            conviteTexto = fraseDoConvite({
              dominio: decisao.dominio,
              nome,
              link,
              turnoId: rastro.turno,
            });
          }
        }
      } catch (e) {
        // Falha do convite é falha NOSSA, não da conversa dela.
        conviteRastro = {
          acao: "NENHUMA",
          motivo: `erro: ${e instanceof Error ? e.message : "desconhecido"}`,
        };
      }
      conviteRastro = { ...(conviteRastro ?? {}), link_enviado: Boolean(conviteTexto) };
      void logEvent({
        kind: "convite_perfil",
        severity: "info",
        family_account_id: family.id,
        message: `convite:${conviteTexto ? "enviado" : "nao"} ${String(conviteRastro.motivo ?? "")}`.slice(0, 200),
        persistir: true,
        payload: {
          turno: rastro.turno,
          membro_atipico_id: exp.membroId,
          ...conviteRastro,
          natureza_turno: exp.metrica.natureza,
          natureza_emocional: turnoClassificado.naturezaEmocional,
          pediu_para_contar: turnoClassificado.pediuParaContar,
          campo_investigado: campoInvestigado,
          pergunta_aberta: estadoDoTurno?.perguntaPendente.conhecido === "sim",
        },
      });

      marco(rastro, "envio_inicio");
      const resp =
        deveEscolherObjetivoHistoria && ofertaObjetivoHistoriaId
          ? await publicarOfertaObjetivoHistoria(supabase, {
              ofertaId: ofertaObjetivoHistoriaId,
              familyId: family.id,
              membroId: exp.membroId ?? membroConversa,
              phone: ctxExp.whatsapp_e164,
              mensagem: exp.texto,
              controleTurno,
            })
          : await enviarEPersistir(supabase, {
              family_account_id: family.id,
              membro_atipico_id: exp.membroId,
              phone: ctxExp.whatsapp_e164,
              // ⚠️ O CONVITE É A ÚLTIMA LINHA, SEMPRE. `exp.texto` vem primeiro e
              // inteiro; sem convite, a string é exatamente a de antes.
              texto: conviteTexto ? `${exp.texto}\n\n${conviteTexto}` : exp.texto,
              category: "reativa",
              // ⚠️ O TIPO SÓ MUDA QUANDO HÁ CONVITE, e é ele que o cooldown procura —
              // uma regra só. Sem convite, `resposta_registro` continua intacto para
              // todos os consumidores que já o leem.
              tipo: conviteTexto ? TIPO_CONVITE_PERFIL : "resposta_registro",
              // ⚠️ CHAVE NOVA, e o nome carrega a semântica. `lacuna` legado fica
              // legível no histórico e NÃO é migrado: seriam afirmações diferentes
              // sobre o passado.
              ...(lacunaSugerida || campoInvestigado || camposMini.length || historiaEntregue
                ? {
                    metadataMensagem: {
                      ...(lacunaSugerida ? { lacuna_sugerida: lacunaSugerida } : {}),
                      ...(campoInvestigado ? { campo_investigado: campoInvestigado } : {}),
                      ...(camposMini.length && mini?.tema
                        ? {
                            mini_investigacao_tema: mini.tema,
                            mini_investigacao_campos: camposMini,
                          }
                        : {}),
                      ...(historiaEntregue && entregaHistoria
                        ? {
                            historia_whatsapp: {
                              origem: entregaHistoria.origem,
                              destino: destinoHistoria,
                            },
                          }
                        : {}),
                    },
                  }
                : {}),
              meta: { ayla_path: "experimental", ...exp.metrica },
              controleTurno,
            });
      marco(rastro, "envio_fim");
      if (resp.enviada && resp.metrica) {
        registrarPrimeiraResposta(rastro, resp.metrica);
        registrarDetalhe(rastro, "persistencia_apos_provedor", resp.metrica.persistenciaMs);
      }

      // Duas mensagens de propósito: a história pode ser lida sem um tutorial
      // no meio, e o caminho da plataforma fica escaneável logo abaixo. O link
      // nunca substitui a história; se falhar, a primeira entrega permanece.
      if (resp.enviada && historiaEntregue && entregaHistoria) {
        void logEvent({
          kind: "historia_whatsapp_aceita",
          severity: "info",
          persistir: true,
          family_account_id: family.id,
          payload: {
            turno: rastro.turno,
            origem: entregaHistoria.origem,
            membro_atipico_id: exp.membroId,
            zaap_message_id: resp.messageId,
          },
        });

        const { link: linkHistoria, destino: destinoHistoriaComIntencao } = await linkHistoriaPromise;
        if (linkHistoria) {
          const nomeCrianca =
            ctxExp.membros?.find((m) => m.id === exp.membroId)?.nome ?? null;
          const guia = await enviarEPersistir(supabase, {
            family_account_id: family.id,
            membro_atipico_id: exp.membroId,
            phone: ctxExp.whatsapp_e164,
            texto: guiaHistoriaNoLudico({ link: linkHistoria, nomeCrianca }),
            category: "reativa",
            tipo: "resposta_registro",
            metadataMensagem: {
              historia_ludico: {
                etapa: "guia",
                destino: destinoHistoriaComIntencao,
                origem: entregaHistoria.origem,
              },
            },
            meta: { ayla_path: "historia_ludico" },
            controleTurno,
          });
          void logEvent({
            kind: guia.enviada ? "historia_ludico_guia_aceito" : "historia_ludico_guia_falhou",
            severity: guia.enviada ? "info" : "error",
            persistir: true,
            family_account_id: family.id,
            message: guia.enviada ? undefined : guia.motivo,
            payload: {
              turno: rastro.turno,
              membro_atipico_id: exp.membroId,
              destino: destinoHistoriaComIntencao,
            },
          });
        } else {
          await logServerError(
            "historia_ludico_link_falhou",
            "Magic link para /historias/criar não foi gerado",
            {
              family_account_id: family.id,
              payload: { turno: rastro.turno, membro_atipico_id: exp.membroId },
            },
          ).catch(() => {});
        }
      }
      // ⚠️ A PONTE DO PLANO CHEGA AO CAMINHO NOVO — 15/08/2026.
      //
      // É a MESMA função que o Legacy chama (`ponteDePlano`), com o mesmo
      // gerador por dentro. A resposta principal JÁ SAIU acima: a ponte
      // continua sendo a última bolha do turno, nunca a resposta.
      //
      // ⚠️ O DADO QUE SUBSTITUI O PARSER. `temDesafio` não decide plano nenhum
      // — é o freio barato de `montarPonteWhatsApp` (ver o comentário lá).
      // Aqui ele vem da classificação que este turno já fez, então o caminho
      // novo não paga `parseInbound` antes da resposta para ter isto.
      //
      // ⚠️ POR QUE `enviarEPersistir` E NÃO SÓ `enviarTexto`. O cooldown e a
      // janela de 20h da própria ponte procuram "/auth/wa" em `ayla_messages`.
      // Uma bolha enviada e não persistida deixaria o dedup cego, e a família
      // ganharia um plano por turno.
      if (resp.enviada && !entregaHistoria) {
        // A ÂNCORA DA ENTREGA. Sem ela, a mensagem que entrega o Plano volta a
        // ser lida como uma OFERTA no turno seguinte, e o "Ok" da mãe gera
        // outro Plano (caso Matheo, 11/08/2026).
        let planoEntregueId: string | null = null;
        let houveNudge = false;
        const nudge = await ponteDePlano(supabase, {
          familyId: family.id,
          membroId: exp.membroId,
          phone: ctxExp.whatsapp_e164,
          mensagem: inbound.texto,
          temDesafio:
            // ⚠️ O TEMA SOZINHO NÃO PEDE PLANO. `Boolean(tema)` fazia qualquer
            // conversa com assunto identificável contar como desafio.
            (turnoClassificado.intencao === "plano" && pedidoExplicito) ||
            Boolean(turnoClassificado.tema),
          controleTurno,
          aoEntregar: (id) => {
            planoEntregueId = id;
          },
        }).catch((e) => {
          console.warn(
            "[ayla:experimental] ponte do plano falhou:",
            e instanceof Error ? e.message : e,
          );
          return null;
        });
        if (nudge) {
          const envioNudge = await enviarEPersistir(supabase, {
            family_account_id: family.id,
            membro_atipico_id: exp.membroId,
            phone: ctxExp.whatsapp_e164,
            texto: nudge,
            category: "reativa",
            tipo: "resposta_registro",
            meta: { ayla_path: "experimental", ponte: "plano" },
            // ⚠️ `metadataMensagem`, não `meta`: esta vai para
            // `ayla_messages.metadata`, que é onde `ofertaDePlanoPendente` lê.
            // `meta` iria só para o log de auditoria e não fecharia a oferta.
            ...(planoEntregueId ? { metadataMensagem: { plano_id: planoEntregueId } } : {}),
            controleTurno,
          });
          houveNudge = envioNudge.enviada;
        }

        // A primeira ajuda já saiu. Só agora o portão considera uma escolha —
        // e nunca junto de Plano, convite, pergunta ou mini-investigação.
        try {
          const ligado = aprofundamentoGlobalLigado();
          const ofertaRecente = ligado
            ? await existeOfertaRecente(supabase, family.id, inbound.recebidaEm)
            : false;
          const decisaoAprofundamento = decidirAprofundamento({
            ligado,
            candidatos: exp.aprofundamentos ?? [],
            segurancaAberta: seguranca.aberta,
            naturezaEmocional: turnoClassificado.naturezaEmocional,
            naturezaDoTurno: exp.metrica.natureza,
            fezPergunta: Boolean(
              campoInvestigado ||
              camposMini.length ||
              respostaPedeRetornoDaFamilia(exp.texto)
            ),
            miniInvestigacao: Boolean(mini?.acao === "PERGUNTAR" || camposMini.length),
            conviteConcorrente: Boolean(conviteTexto || houveNudge),
            ofertaRecente,
          });
          void logEvent({
            kind: "aprofundamento_decisao",
            severity: "info",
            family_account_id: family.id,
            payload: {
              turno: rastro.turno,
              acao: decisaoAprofundamento.acao,
              motivo: decisaoAprofundamento.motivo,
              opcoes: decisaoAprofundamento.opcoes,
            },
          });
          if (
            decisaoAprofundamento.acao === "OFERECER" &&
            inboundMessageRowId &&
            resp.aylaMessageId
          ) {
            await publicarOfertaAprofundamento(supabase, {
              familyId: family.id,
              membroId: exp.membroId,
              sourceInboundId: inboundMessageRowId,
              sourceOutboundId: resp.aylaMessageId,
              phone: ctxExp.whatsapp_e164,
              opcoes: decisaoAprofundamento.opcoes,
              controleTurno,
            });
          }
        } catch (e) {
          // O menu é opcional; falhar nele nunca apaga a orientação já enviada.
          await logServerError("aprofundamento_oferta_falhou", e, {
            family_account_id: family.id,
            payload: { turno: rastro.turno },
          }).catch(() => {});
        }
      }

      // ⚠️ O HISTÓRICO VOLTA AO EXTRATOR — 18/08/2026, Onda 2.
      //
      // Este ramo passava `undefined` aqui, enquanto o Legacy passava o
      // histórico recortado. E o SYSTEM do extrator instrui, textualmente:
      // "use a <conversa_recente> pra entender respostas curtas ('letra f'
      // depois de falar de vocabulário = marco de comunicação)" — um bloco que
      // nunca chegava.
      //
      // MEDI o tamanho do buraco: 20 dos 90 turnos da janela (22%) são
      // respostas de até 25 caracteres — "Manu", "Grita", "Aponta e leva",
      // "Ela tem 4 anos". Sem a pergunta anterior, nenhuma delas tem sujeito.
      //
      // ⚠️ NENHUMA CONSULTA NOVA: `historicoDoTurno()` é memoizado e já foi
      // lido por `classificarIntencao` neste mesmo turno.
      const historicoExp = await carregarHistorico(
        supabase,
        family.id,
        inbound.texto,
        exp.membroId,
        undefined,
        await historicoDoTurno(),
      ).catch(() => []);

      // ⚠️ APRENDER DEPOIS DE RESPONDER (Fase 1). `extrairESalvarEventos` tem
      // pré-filtro por regex e só chama modelo quando o texto PARECE trazer um
      // evento — e roda DEPOIS da bolha, então não entra no caminho crítico.
      // É a peça que faz o experimento deixar de ser amnésico.
      if (exp.membroId) {
        await extrairESalvarEventos(
          supabase,
          family.id,
          exp.membroId,
          inbound.texto,
          // Recortado pelo membro do turno: a fala sobre um irmão não pode
          // virar contexto do outro. Mesma regra do Legacy.
          semOutrosMembros(historicoExp, exp.membroId),
          // O nome sai do contexto que este turno JÁ carregou — nenhuma
          // consulta nova. Sem ele o extrator não sabe de quem é o registro.
          ctxExp.membros.find((m) => m.id === exp.membroId)?.nome ?? null,
        ).catch(() => {});
      }

      // ⚠️ FATIA 3 · O APRENDIZADO LONGITUDINAL VOLTA — DEPOIS DA RESPOSTA.
      //
      // Até 15/08/2026 este ramo só escrevia `eventos_membro`. Ficavam de fora
      // `diarios`, `ayla_daily_checkins` e `sugestao_perfil_vivos` — ou seja, a
      // auto-incorporação do Kolo Vivo, que é o mecanismo pelo qual o Perfil
      // cresce sozinho. Uma Ayla que conversa bem hoje e esquece amanhã não é a
      // Ayla que as famílias têm.
      //
      // O comentário antigo dizia que `persistirRegistro` não podia entrar
      // porque arrastaria `parseInbound` de volta. Estava certo sobre o
      // mecanismo e errado sobre a conclusão: o parser não pode entrar ANTES da
      // resposta. Aqui a bolha JÁ FOI ENVIADA — `enviarEPersistir` aconteceu
      // acima —, então a mãe não espera um milissegundo por isto.
      //
      // ⚠️ COM `await` — E A LINHA ANTERIOR DIZIA O CONTRÁRIO. CORRIGIDO EM
      // 11/09/2026 (PEND-198).
      //
      // O texto antigo era: "SEM `await`. O turno retorna e a persistência
      // segue." Isso é verdade num processo longo. **Em serverless, não.** O
      // `processInbound` inteiro roda dentro do `after()` do webhook, e o
      // `after()` aguarda a PRÓPRIA callback — que aguarda esta função. Uma
      // promise disparada com `void` fica FORA dessa cadeia: quando a função
      // retornava, a lambda podia congelar com o aprendizado no meio.
      //
      // MEDIDO (01/09 a 11/09): 311 respostas do caminho experimental, **209
      // execuções** do bloco. Cobertura de **67,2%** — um em cada três relatos
      // da família não virava conhecimento nenhum, em silêncio. E a taxa
      // oscilava de 33% a 80% por dia, que é assinatura de perda por runtime e
      // não de regra de negócio.
      //
      // ⚠️ A FAMÍLIA NÃO ESPERA UM MILISSEGUNDO A MAIS. A bolha foi enviada
      // acima, por `enviarEPersistir`. O `await` aqui só atrasa o `return`
      // desta função — ou seja, mantém a lambda viva (o `maxDuration = 300` do
      // webhook já concede esse tempo, e é o mesmo fôlego que a geração de
      // plano usa). Mover o aprendizado para ANTES da resposta seria o erro
      // oposto, e está proibido por desenho.
      //
      // ⚠️ ISOLAMENTO. `family.id` e o membro vêm do contexto JÁ resolvido deste
      // turno; `persistirRegistro` sai cedo quando não há membro. Nada aqui
      // escolhe criança por palpite.
      await (async () => {
        try {
          const membrosDoTurno = ctxExp.membros.map((m) => ({ id: m.id, nome: m.nome ?? "" }));
          if (membrosDoTurno.length === 0) return;
          const parsedExp = await parseInbound(
            {
              texto: inbound.texto,
              membros: membrosDoTurno,
              ultimoMembroFoco:
                ctxExp.membros.find((m) => m.id === exp.membroId)?.nome ?? null,
              // ⚠️ A MESMA AMPUTAÇÃO, NA OUTRA PORTA. O parser alimenta
              // `persistirRegistro`, que é o canal por onde o Perfil Vivo cresce
              // — e é ele que transforma "sim, música ajuda" em fato. Sem o
              // histórico ele não sabe a que a mãe está respondendo. SEM recorte
              // de membro aqui, de propósito: é este parser que DESCOBRE de quem
              // a mensagem fala, e filtrar antes seria circular (o recorte
              // acontece na escrita, onde o dano seria permanente).
              historico: historicoExp,
            },
            { supabase, family_account_id: family.id, feature: "ayla_parser_pos" },
          );
          // Família com uma criança só: se o parser não cravou, é a única
          // possível. Mesma regra do Legacy, e pelo mesmo motivo.
          if (membrosDoTurno.length === 1 && !parsedExp.membro_atipico_id) {
            parsedExp.membro_atipico_id = membrosDoTurno[0].id;
            parsedExp.confianca_identificacao = 100;
          }
          // ⚠️ O FOCO DO TURNO MANDA. Se a resposta foi carimbada para uma
          // criança, o registro é dela — o parser não pode filar conteúdo em
          // outro irmão depois de a resposta já ter saído.
          if (exp.membroId) parsedExp.membro_atipico_id = exp.membroId;

          /**
           * ⚠️ A FOTOGRAFIA DO PERFIL, ANTES DO APRENDIZADO DESTE TURNO — PEND-200.
           *
           * A sombra montava o Kolo Vivo por dentro, e ela roda DEPOIS de
           * `persistirRegistro`. Ou seja: ela perguntava "o que há de novo?" a
           * um perfil em que o fato do turno JÁ tinha sido escrito, segundos
           * antes, pelo caminho contra o qual ela está sendo comparada. E o
           * extrator tem regra de novidade dura ("se já está registrado, não
           * proponha"), então ele respondia, corretamente, "nada".
           *
           * O CUSTO DISSO, MEDIDO. Bancada do Lucas (11/09/2026, 12 turnos):
           * produção deu 7/12 turnos com fato; o replay dos MESMOS turnos, com
           * os MESMOS insumos, mudando só o perfil para o estado anterior à
           * escrita, deu 11/12 — e recuperou o multidomínio que produção não
           * mostrou. A diferença não era o extrator: era o relógio.
           *
           * ⚠️ A ESCRITA REAL NÃO SE MOVE, e a execução da sombra continua
           * depois dela. O que muda é só de QUANDO é a foto que ela recebe.
           *
           * ⚠️ CONSULTA A MAIS SÓ COM A FLAG LIGADA. Com a sombra desligada
           * isto é uma comparação booleana, e nenhuma família paga por uma
           * medição nossa.
           */
          const koloVivoAntesDoTurno =
            extratorSombraLigado() && parsedExp.membro_atipico_id
              ? await montarKoloVivoResumo(
                  supabase,
                  family.id,
                  parsedExp.membro_atipico_id,
                ).catch(() => "")
              : "";

          /**
           * ⚠️ A DECISÃO DE DONO, UMA VEZ SÓ — PEND-194 Fase 2.
           *
           * Calculada AQUI e lida nos dois lugares abaixo. É o que torna
           * "dois escritores" inexpressável: não há como `persistirRegistro`
           * e o extrator acharem, ao mesmo tempo, que a vez é sua.
           *
           * Com `KOLO_EXTRATOR_ESCRITA` ausente — o default — isto devolve
           * `"atual"` sem consultar nada, e o turno é byte a byte o de sempre.
           */
          const escritor = await escritorDoPerfil(supabase, family.id);

          await persistirRegistro(supabase, family.id, parsedExp, {
            escreverKoloVivo: escritor === "atual",
          });

          /**
           * ⚠️ A SOMBRA DO EXTRATOR UNIFICADO — PEND-194. NÃO ESCREVE NADA.
           *
           * Roda DEPOIS de `persistirRegistro`, sobre o mesmo turno, só para
           * publicar o que o extrator da web TERIA proposto — com sub-campo
           * declarado, vendo o perfil **como ele estava ANTES deste turno**
           * (`koloVivoAntesDoTurno`, PEND-200). É a medição que decide se a
           * migração do canal de 99% do volume se justifica, feita no tráfego
           * real em vez de em bancada sintética.
           *
           * Desligada por padrão (`KOLO_EXTRATOR_SOMBRA`). O `await` aqui é
           * inofensivo: este bloco inteiro já é `void`, depois da bolha.
           */
          const membroDaSombra =
            ctxExp.membros.find((m) => m.id === parsedExp.membro_atipico_id) ?? null;
          /**
           * ⚠️ UM TURNO, UMA EXTRAÇÃO. O mesmo objeto alimenta o observador e
           * o escritor — e só um dos dois roda. Nunca há duas chamadas de
           * modelo, nem dois candidatos a dono.
           */
          const turnoParaExtrator = {
            supabase,
            familyId: family.id,
            // A MESMA chave que `turno_externo` publica — ver `extrator-sombra.ts`.
            turnoId: rastro.turno,
            membroId: parsedExp.membro_atipico_id,
            membro: membroDaSombra
              ? {
                  nome: membroDaSombra.nome ?? "",
                  idade: idadeAnos(membroDaSombra.data_nascimento ?? null),
                  perfil: membroDaSombra.perfil ?? "",
                }
              : null,
            historico: historicoExp,
            entrada: inbound.texto,
            via: (inbound.midiaTipo === "audio" ? "whatsapp_audio" : "whatsapp_texto") as Via,
            // ⚠️ PEND-200 — a foto de ANTES, tirada acima. O extrator não relê
            // o perfil: se relesse, veria o próprio turno já aprendido.
            koloVivoResumo: koloVivoAntesDoTurno,
          };

          if (escritor === "extrator_unificado") {
            await escreverKoloVivoComExtrator(supabase, turnoParaExtrator, {
              campo: parsedExp.campo_kolo_vivo_sugerido ?? null,
              tinhaFato: Boolean(
                parsedExp.sugestao_kolo_vivo && parsedExp.texto_kolo_vivo_sugerido,
              ),
            });
          } else {
            await medirExtratorEmSombra(turnoParaExtrator);
          }
        } catch (e) {
          // ⚠️ PROMISE REJEITADA NUNCA FICA SEM RASTRO — PEND-198. Antes daqui
          // saía só um `console.warn`, que morre com a retenção da Vercel: a
          // perda de aprendizado era invisível depois de alguns dias. Agora
          // vira evento PERSISTIDO, com o `turno` para cruzar com
          // `turno_externo` e `extrator_sombra`.
          //
          // ⚠️ E ELE NÃO RELANÇA. O aprendizado é secundário: a resposta da
          // família já saiu, e transformar isso em erro do turno trocaria um
          // fato perdido por um silêncio.
          await logEvent({
            kind: "aprendizado_pos_resposta_falhou",
            family_account_id: family.id,
            severity: "warn",
            persistir: true,
            message: e instanceof Error ? e.message : "erro desconhecido",
            payload: { turno: rastro.turno, membro: exp.membroId ?? null },
          }).catch(() => {
            // Último recurso: se nem o log persiste, ainda resta o stdout.
            console.warn("[ayla:experimental] aprendizado pós-resposta falhou e o log também");
          });
        }
      })();

      // ⚠️ O `return` É O QUE GARANTE UMA RESPOSTA SÓ. Sem ele, o turno seguiria
      // para a Ayla atual e a família receberia duas.
      return { tratada: true, familia: family.id, resposta: resp };
    }
    console.log("[ayla:path] experimental indisponível — seguindo pela Ayla atual");
  } else {
    // A QUINTA PORTA. Hoje fechada por `AYLA_EXPERIMENTAL_TODAS=true` — e é
    // exatamente por isso que precisa de rastro: uma variável de ambiente que
    // some não avisa ninguém, e o sintoma seria a Ayla inteira voltando ao
    // Legacy sem uma linha em lugar nenhum. Porta fechada por configuração
    // continua sendo porta.
    registrarQueda("FORA_DO_OFICIAL", "ehFamiliaExperimental devolveu false");
  }

  // 4. Parser IA
  //
  // ⚠️ AS TRÊS LEITURAS QUE ALIMENTAM O PARSER, EM PARALELO (13/08/2026,
  // PEND-064). Contexto da família, último check-in e histórico não dependem
  // um do outro: os três só precisam de `family.id`. Em fila custavam três
  // idas ao banco; juntos custam uma. `loadFamiliaParaEnvio` já era um
  // `Promise.all` de três consultas por dentro — este é o mesmo padrão, um
  // nível acima.
  //
  // O histórico vem do leitor do turno: se o classificador de intenção já o
  // leu, aqui não custa nada.
  const [ctx, { data: ultimoCheckin }, historicoParser] = await Promise.all([
    loadFamiliaParaEnvio(supabase, family.id),
    supabase
      .from("ayla_daily_checkins")
      .select("membro_atipico_id, membros_atipicos(nome)")
      .eq("family_account_id", family.id)
      .order("created_at", { ascending: false })
      .limit(1),
    // Histórico da conversa PRO PARSER: respostas curtas ("letra f", "adora
    // dançar") só viram fato se ele entender o contexto. Sem recorte de
    // membro, DE PROPÓSITO: é este parser que descobre de quem a mensagem
    // fala — filtrar aqui seria circular. O recorte acontece onde o dano é
    // permanente: na ESCRITA do Kolo Vivo.
    historicoDoTurno().then((bruto) =>
      carregarHistorico(supabase, family.id, inbound.texto, null, undefined, bruto),
    ),
  ]);
  // ⚠️ AQUI TERMINAVA EM SILÊNCIO (PEND-151, 24/08/2026).
  //
  // Se o contexto falhasse TAMBÉM neste ponto — depois de o Oficial já ter
  // cedido —, a função devolvia `{ tratada: true }` e pronto: a pessoa
  // escreveu e não recebeu nada. Sem resposta, sem evento, sem rastro. Era o
  // último degrau da cadeia, e era mudo.
  //
  // O princípio é de produto e vale acima de qualquer otimização: **uma
  // mensagem recebida não pode terminar em silêncio por falha interna.**
  //
  // ⚠️ O TELEFONE VEM DO INBOUND, não do contexto — é justamente o contexto
  // que faltou. É o mesmo padrão que o caminho de vídeo sem texto já usa
  // (`ctxVideo?.whatsapp_e164 ?? inbound.phoneE164`), e é o que torna esta
  // saída possível sem depender do que quebrou.
  if (!ctx) {
    await logEvent({
      kind: "ayla_sem_contexto",
      severity: "error",
      persistir: true,
      family_account_id: family.id,
      message: "contexto indisponível nos dois caminhos — recado honesto enviado",
      payload: { midia: inbound.midiaTipo ?? "texto" },
    });
    const resp = await enviarEPersistir(supabase, {
      family_account_id: family.id,
      membro_atipico_id: null,
      phone: inbound.phoneE164,
      texto: TEXTO_NAO_CONSEGUI_AGORA,
      category: "reativa",
      tipo: "indisponivel",
      controleTurno,
    });
    return { tratada: true, familia: family.id, resposta: resp };
  }

  // Último membro foco (pra desambiguar pronome em famílias 2+)
  const ultimoNome = ultimoCheckin?.[0]
    ? Array.isArray(ultimoCheckin[0].membros_atipicos)
      ? ultimoCheckin[0].membros_atipicos[0]?.nome
      : (ultimoCheckin[0].membros_atipicos as { nome: string } | null)?.nome
    : null;
  const ultimoMembroId = (ultimoCheckin?.[0]?.membro_atipico_id as string | null) ?? null;

  const parsed = await parseInbound(
    {
      texto: inbound.texto,
      membros: ctx.membros,
      ultimoMembroFoco: ultimoNome ?? null,
      historico: historicoParser,
    },
    { supabase, family_account_id: family.id, feature: "ayla_parser" },
  );

  // Família com 1 membro: se o parser não cravou quem é, é o único possível.
  if (ctx.membros.length === 1 && !parsed.membro_atipico_id) {
    parsed.membro_atipico_id = ctx.membros[0].id;
    parsed.confianca_identificacao = 100;
  }

  // 5. Decide o caminho

  const temAlgoPraRegistrar = Boolean(
    parsed.conquista ||
      parsed.desafio ||
      parsed.observacao_livre ||
      (parsed.sugestao_kolo_vivo && parsed.texto_kolo_vivo_sugerido),
  );

  // Nome citado EXPLICITAMENTE na mensagem — vence o palpite do parser (que às
  // vezes "gruda" no membro da conversa anterior). É o sinal mais confiável.
  const textoLower = inbound.texto.toLowerCase();
  const membroPorNome = ctx.membros.find(
    (m) => m.nome && textoLower.includes(m.nome.toLowerCase()),
  );
  // O nome escrito é autoridade: corrige o palpite do parser pra TUDO (registro
  // e contexto), evitando filar conteúdo no membro errado.
  if (membroPorNome) {
    parsed.membro_atipico_id = membroPorNome.id;
    parsed.confianca_identificacao = Math.max(parsed.confianca_identificacao, 90);
  }

  // Referência por GÊNERO (quando o nome NÃO foi escrito): "minha filha" /
  // "mi hija" / "my daughter" (ou filho/hijo/son) já diz o gênero. Se só há UM
  // membro desse gênero, sabemos de quem ela fala — não precisa perguntar
  // "qual filho?". Cobre PT/ES/EN. ("son" só com artigo/possessivo, pra não
  // colidir com o verbo espanhol "son" = "são".)
  const generoReferido = (texto: string): "masculino" | "feminino" | null => {
    const t = texto.toLowerCase();
    const fem = /\b(filha|hija|daughter)\b/.test(t);
    const masc =
      /\b(filho|hijo)\b/.test(t) || /\b(my|a|the|our|his|her)\s+son\b/.test(t);
    if (fem && !masc) return "feminino";
    if (masc && !fem) return "masculino";
    return null;
  };
  const genRef = membroPorNome ? null : generoReferido(inbound.texto);
  const membrosDoGenero = genRef
    ? ctx.membros.filter((m) => m.genero === genRef)
    : [];
  const membroPorGenero = membrosDoGenero.length === 1 ? membrosDoGenero[0] : null;
  if (membroPorGenero) {
    parsed.membro_atipico_id = membroPorGenero.id;
    parsed.confianca_identificacao = Math.max(parsed.confianca_identificacao, 85);
  }

  // Família 2+ membros + há conteúdo mas não sabemos de quem → a Ayla pergunta
  // QUEM. NÃO pergunta se o nome está escrito na mensagem nem se o gênero já
  // aponta um único membro (aí já sabemos).
  const precisaEscolherMembro =
    ctx.membros.length >= 2 &&
    !membroPorNome &&
    !membroPorGenero &&
    (parsed.confianca_identificacao < 70 || !parsed.membro_atipico_id) &&
    temAlgoPraRegistrar
      ? { nomes: ctx.membros.map((m) => m.nome) }
      : null;

  // Registrar nos bastidores (check-in + diário + sugestão) quando há conteúdo
  // e sabemos de quem é. ADIADO pra DEPOIS da resposta: essas gravações fazem
  // 2-4 chamadas de IA que NÃO entram no texto que a mãe lê — rodá-las antes só
  // atrasava a resposta. Marca aqui, executa no fim (invisível pra mãe).
  const deveRegistrar = Boolean(
    temAlgoPraRegistrar && parsed.membro_atipico_id && !precisaEscolherMembro,
  );

  // Foco pra CONTEXTO da conversa (perfil + Kolo Vivo). Numa PERGUNTA ("o que
  // sabe da X?") o parser volta null — por isso a prioridade aqui é: nome
  // escrito na mensagem > palpite do parser > último membro da conversa
  // (fixação) > único membro. NÃO registra nada — só carrega o perfil.
  const membroContextoId =
    membroPorNome?.id ??
    membroPorGenero?.id ??
    parsed.membro_atipico_id ??
    ultimoMembroId ??
    (ctx.membros.length === 1 ? ctx.membros[0].id : null);

  // DE QUEM É CADA FALA. O inbound é gravado antes de sabermos o membro (a
  // trava de idempotência precisa vir primeiro), então a atribuição acontece
  // aqui, assim que ele é resolvido. Sem isto o histórico volta sem dono e
  // observação de um irmão vira fato sobre o outro — o caso Mario→Manu.
  const nomePorMembro = new Map(ctx.membros.map((m) => [m.id, m.nome]));
  if (membroContextoId && inbound.messageId) {
    await supabase
      .from("ayla_messages")
      .update({ membro_atipico_id: membroContextoId })
      .eq("zaap_message_id", inbound.messageId)
      .then(undefined, () => {});
  }

  const membroFoco = membroContextoId
    ? (ctx.membros.find((m) => m.id === membroContextoId) ?? null)
    : null;
  const nomeMembro = membroFoco?.nome ?? null;
  const idadeFoco = idadeAnos(membroFoco?.data_nascimento ?? null);
  // Loaders independentes em paralelo (antes eram 3 idas ao banco em fila,
  // logo antes da chamada mais cara — a voz). O magic link do Lúdico (só
  // criança) vem junto, pra Ayla mandar se pedirem história/rotina/desenho.
  const ehCrianca = idadeFoco != null && idadeFoco <= 12;
  // PEDIDO DE PLANO NÃO RECEBE OS LINKS DO LÚDICO. Eles não têm relação com o
  // Plano — e num caso real (03/08/2026) o modelo, sem um link de plano na
  // mão, colou o do Relatório pra professora. Quem entrega o Plano é a ponte,
  // com o link de /planos/{id}. De quebra, param de nascer 5 tokens por turno
  // que ninguém vai usar.
  const pedidoDePlano = planosWhatsappLigados() && pedeUmPlano(inbound.texto);
  const ofereceLudico = ehCrianca && !pedidoDePlano;
  const [
    koloVivoResumo,
    oQueAFamiliaJaContou,
    estrategiasRecentes,
    historico,
    linkHistoria,
    linkRotina,
    linkDesenho,
    linkAvatar,
    linkRelatorio,
  ] = await Promise.all([
    carregarKoloVivoResumo(supabase, membroContextoId),
    carregarOQueAFamiliaJaContou(supabase, membroContextoId),
    carregarEstrategiasRecentes(supabase, family.id, membroContextoId),
    carregarHistorico(
      supabase,
      family.id,
      inbound.texto,
      membroContextoId,
      nomePorMembro,
      await historicoDoTurno(),
    ),
    ofereceLudico
      ? gerarMagicLink(supabase, {
          familyId: family.id,
          next: membroContextoId
            ? `/historias/criar?membro=${encodeURIComponent(membroContextoId)}`
            : "/historias/criar",
        })
      : Promise.resolve(null),
    ofereceLudico
      ? gerarMagicLink(supabase, { familyId: family.id, next: "/ludico/rotinas/semana" })
      : Promise.resolve(null),
    ofereceLudico ? gerarMagicLink(supabase, { familyId: family.id, next: "/ludico/desenhos" }) : Promise.resolve(null),
    ofereceLudico
      ? gerarMagicLink(supabase, {
          familyId: family.id,
          next: membroContextoId
            ? `/configuracoes/avatar/${encodeURIComponent(membroContextoId)}?origem=whatsapp`
            : "/configuracoes/avatar",
        })
      : Promise.resolve(null),
    ofereceLudico ? gerarMagicLink(supabase, { familyId: family.id, next: "/evolucao/relatorio" }) : Promise.resolve(null),
  ]);
  const linksLudico = ofereceLudico
    ? { historia: linkHistoria, rotina: linkRotina, desenho: linkDesenho, avatar: linkAvatar, relatorio: linkRelatorio }
    : null;

  // REPERTÓRIO — a Camada 2 chegando ao WhatsApp pela primeira vez. A skill já
  // veio do classificador (4º campo, sem chamada extra); aqui só se busca o
  // conteúdo. Falha silenciosa: sem repertório, a conversa segue como sempre.
  // RASTRO: registra o que foi consultado e o que chegou ao prompt. Não muda
  // nada do que é escolhido nem do que é enviado — só deixa de ser invisível.
  //
  // ⚠️ FASE 4A · 10/08/2026. Até aqui esta chamada era deliberadamente CRUA — o
  // teste 7 de `piloto.test.ts` mordia se alguém passasse `relato`, e o motivo
  // era bom: em 4A.1 o ranking ainda não tinha sido medido, e ligá-lo no
  // WhatsApp sem medição teria escondido a causa de qualquer mudança. A medição
  // aconteceu (bancada de 09/08, `docs/bancada/4a1-ranking-2026-08-09.txt`), e a
  // decisão mudou. O teste mudou junto, e continua mordendo — agora garantindo
  // que os parâmetros só entrem DENTRO do piloto.
  const noPiloto4A = pilotoQuatroA(family.id);
  let erroNaConsulta = false;
  const bpsRecuperadas = await recuperarBoasPraticas({
    supabase,
    skills: turnoClassificado.skills,
    idade: idadeFoco,
    // Fora do piloto os três são `undefined`, e o recuperador volta a escolher
    // 3 por peso — byte a byte o que este canal sempre recebeu.
    relato: noPiloto4A ? inbound.texto : undefined,
    statusAceitos: noPiloto4A ? ["ativo", "rascunho"] : undefined,
    limite: noPiloto4A ? 2 : undefined,
    aoFalhar: () => {
      erroNaConsulta = true;
    },
  });
  const repertorio = blocoBoasPraticas(bpsRecuperadas);

  // PERFIL CONSULTÁVEL e BASE 2 — as duas leituras que faltavam a este canal.
  // Leituras ACESSÓRIAS: se falharem, a conversa segue sem elas. O que não pode
  // é derrubar o turno por causa de um enriquecimento.
  const perfilConsultavel4A =
    noPiloto4A && membroContextoId
      ? await carregarPerfilConsultavel(supabase, {
          membroId: membroContextoId,
          familyId: family.id,
        }).catch(() => null)
      : null;
  const temaBase2 = turnoClassificado.skills[0] ?? null;
  const base2Secoes =
    noPiloto4A && temaBase2 && temMaterial(temaBase2)
      ? secoesDe({ tema: temaBase2, estado: "investigacao", limite: 3 })
      : [];
  void registrarRastroConhecimento(
    montarRastro({
      canal: "whatsapp",
      familyId: family.id,
      membroId: membroContextoId,
      skills: turnoClassificado.skills,
      // O WhatsApp não manda tags: o classificador devolve só nomes de skill.
      // Registrar o zero é o que torna a assimetria com a web mensurável.
      tags: 0,
      idade: idadeFoco,
      recuperadas: bpsRecuperadas,
      // O bloco leva tudo o que foi recuperado; vazio quando não há bloco.
      enviadas: repertorio ? bpsRecuperadas : [],
      erroNaConsulta,
      // PEND-184: sem catálogo não houve roteamento — o vazio é falha a
      // montante, não "nenhum conhecimento necessário".
      catalogoIndisponivel: turnoClassificado.skillsAvaliadas === false,
    }),
  );

  const resp = await enviarRespostaEmChunks(supabase, {
    family_account_id: family.id,
    membro_atipico_id: membroContextoId,
    phone: ctx.whatsapp_e164,
    tipo: precisaEscolherMembro ? "clarificacao_identificacao" : "resposta_registro",
    controleTurno,
    params: {
      nomeMae: ctx.nomeMae,
      cuidador: ctx.cuidador,
      nomeMembro,
      idadeMembro: idadeFoco,
      perfilMembro: membroFoco?.perfil ?? null,
      diagnosticoRegistrado: membroFoco
        ? blocoDiagnosticoRegistrado(
            membroFoco.diagnosticos_formais,
            membroFoco.perfil,
            membroFoco.nome,
          )
        : null,
      generoMembro: membroFoco?.genero ?? null,
      temaAtivo,
      intencao: intent,
      aceite,
      notaDeSeguranca: seguranca.aberta ? notaDeSeguranca({ precisaChecar: seguranca.precisaChecar }) : null,
      koloVivoResumo,
      oQueJaContou: oQueAFamiliaJaContou,
      estrategiasRecentes,
      historico,
      linksLudico,
      repertorio,
      // FASE 4A · vazios fora do piloto, e aí o prompt sai idêntico ao de antes.
      piloto4A: noPiloto4A,
      perfilConsultavel: perfilConsultavel4A,
      base2: base2Secoes,
      mensagem: inbound.texto,
      imagemUrl: inbound.midiaTipo === "image" ? (inbound.midiaUrl ?? null) : null,
      sinais: {
        conquista: parsed.conquista,
        desafio: parsed.desafio,
        emocao_mae: parsed.emocao_mae,
        experimentou: parsed.experimentou ?? null,
        temSugestaoKoloVivo: Boolean(
          parsed.sugestao_kolo_vivo && parsed.texto_kolo_vivo_sugerido,
        ),
      },
      precisaEscolherMembro,
    },
  });

  // Agora que a mãe JÁ recebeu a resposta, grava o registro nos bastidores
  // (check-in/diário/Kolo Vivo — as chamadas de IA que tiramos da frente).
  // Best-effort: nunca quebra o retorno.
  if (deveRegistrar) {
    try {
      await persistirRegistro(supabase, family.id, parsed);
    } catch (e) {
      console.warn(
        "[ayla] persistirRegistro (adiado) falhou:",
        e instanceof Error ? e.message : e,
      );
    }
  }

  // Linha do tempo (Livro Vivo): registra eventos importantes mencionados
  // (troca de professora, mudança, medicação, terapia…). Best-effort, só com
  // gatilho — a resposta já foi enviada acima.
  // ⚠️ RECORTE POR MEMBRO ANTES DE ESCREVER. Daqui sai evento no Kolo Vivo, e
  // evento fica: "se concentra melhor com as mãos ocupadas" era do Mario e
  // virou fato da Manu (07/08/2026). Sai o que se SABE ser de outro filho;
  // turno sem dono continua entrando, senão a família perderia todo o acervo
  // anterior a esta correção (o inbound nunca gravava membro). Ver
  // `membro-escopo.ts` — a decisão de não confiar em janela de tempo.
  const historicoDoMembro = semOutrosMembros(historicoParser, membroContextoId);
  // ⚠️ O NOME VAI JUNTO. Recortar o histórico por membro (acima) impede que a
  // fala de um irmão vire contexto do outro; não impede que a MENSAGEM DE AGORA
  // fale de outra pessoa. PROVEI que "o irmão dela, João, começou a andar"
  // virava marco da Ana em 3/3. Quem separa é o extrator saber de quem é a
  // linha do tempo — e `nomePorMembro` já está montado neste turno.
  await extrairESalvarEventos(
    supabase,
    family.id,
    membroContextoId,
    inbound.texto,
    historicoDoMembro,
    membroContextoId ? (nomePorMembro.get(membroContextoId) ?? null) : null,
  );

  return { tratada: true, familia: family.id, resposta: resp };
}

/**
 * A PONTE DO PLANO — UM DONO SÓ, PARA OS DOIS CAMINHOS DE PUBLICAÇÃO.
 *
 * ⚠️ POR QUE ELA EXISTE (15/08/2026). Este bloco vivia DENTRO de
 * `enviarRespostaEmChunks`, que é chamada num único lugar: o caminho Legacy. O
 * ramo experimental publica por `enviarEPersistir` — outra função —, então a
 * família do experimento conversava e NUNCA recebia um plano. Não era ordem de
 * blocos: era outro caminho de publicação.
 *
 * O que NÃO muda por isto: a ponte continua sendo FOLLOW-UP da resposta
 * principal (nunca a substitui), o gerador continua sendo um só
 * (`montarPonteWhatsApp`), e nenhuma chamada de modelo nova entra no turno —
 * `pedeUmPlano` é regex pura e `ofertouPlanoRecente` é uma consulta, só
 * disparada quando a mensagem é um "sim" curto.
 *
 * `querPlano` chega pronto no Legacy porque lá ele é calculado ANTES da
 * geração: ele também encurta a resposta no chat (`RespostaParams.querPlano`).
 * Quem não precisa disso omite, e a decisão é tomada aqui.
 */
async function ponteDePlano(
  supabase: SupabaseClient,
  args: {
    familyId: string;
    membroId: string | null;
    phone: string;
    mensagem: string;
    /**
     * ⚠️ NÃO É INSUMO DE DECISÃO. `temDesafio` aparece uma vez só dentro de
     * `montarPonteWhatsApp`: um freio barato (mensagem < 40 caracteres e sem
     * desafio sai antes de gastar IA). Com pedido explícito nem é lido. Por
     * isso o caminho novo pode alimentá-lo com a classificação do turno, sem
     * arrastar o parser de volta para antes da resposta.
     */
    temDesafio: boolean;
    querPlano?: boolean;
    controleTurno?: ControleTurno | null;
    /** Repassa a âncora da entrega pra quem vai persistir a mensagem. */
    aoEntregar?: (planoId: string) => void;
  },
): Promise<string | null> {
  if (!planosWhatsappLigados()) return null;
  const querPlano =
    args.querPlano ??
    (pedeUmPlano(args.mensagem) ||
      // ⚠️ `ofertaDePlanoPendente`, não `ofertouPlanoRecente`: a segunda
      // perguntava ao TEXTO se havia oferta, e o texto da própria entrega
      // respondia que sim. Ver o caso Matheo no comentário da função.
      (ehAfirmacaoCurta(args.mensagem) &&
        (await ofertaDePlanoPendente(supabase, args.familyId, args.membroId))));
  console.log(
    `[ayla:ponte] avaliando — querPlano=${querPlano} temDesafio=${args.temDesafio}`,
  );
  const nudge = await montarPonteWhatsApp(supabase, {
    familyId: args.familyId,
    membroAtipicoId: args.membroId,
    mensagem: args.mensagem,
    temDesafio: args.temDesafio,
    phoneE164: args.phone,
    // Pedido explícito de plano: fura o dedup/intenção e entrega na hora.
    forcar: querPlano,
    controleTurnoV2: args.controleTurno?.v2,
    aoEntregar: args.aoEntregar,
  });
  return nudge;
}

/**
 * Gera a resposta da Ayla em streaming e manda cada parágrafo no WhatsApp
 * assim que fica pronto (primeira parte chega rápido, efeito de "digitando").
 * Persiste UM registro com o texto completo, pra histórico/“sim” coerentes.
 */
async function enviarRespostaEmChunks(
  supabase: SupabaseClient,
  args: {
    family_account_id: string;
    membro_atipico_id: string | null;
    phone: string;
    tipo: AylaTipoReativa;
    params: RespostaParams;
    controleTurno?: ControleTurno | null;
  },
): Promise<EnvioResultado> {
  let providerResp: unknown = null;
  // VERDADE OPERACIONAL (06/08/2026). Um turno da Ayla vira VÁRIAS bolhas no
  // WhatsApp e UM registro em `ayla_messages` — então guardamos o id de cada
  // bolha, não só o da última. Antes isto era `messageId = "unknown"` e nada
  // disso chegava ao banco: na conversa da Vitória, 27 de 27 mensagens de saída
  // ficaram com `zaap_message_id` nulo, e por isso a Ayla pôde dizer "Chegou!"
  // sem ter como saber.
  const idsBolhas: Array<string | null> = [];
  let erro: string | null = null;
  let erroEnvio: unknown = null;
  /** Id do Plano que a ponte entregou neste turno — a âncora que fecha a oferta. */
  let planoEntregueId: string | null = null;

  // A pessoa pediu um plano? Então a Ayla NÃO escreve o plano no chat — dá uma
  // resposta curta e o sistema entrega o plano (PDF + link). Vale tanto pro pedido
  // EXPLÍCITO quanto pro "sim" curto logo depois de a Ayla OFERECER um plano (1c).
  const querPlano = planosWhatsappLigados()
    ? pedeUmPlano(args.params.mensagem) ||
      // ⚠️ Mesma troca do outro ponto de uso: quem responde "há oferta pendente?"
      // deixou de ser o texto da própria entrega. Ver o caso Matheo.
      (ehAfirmacaoCurta(args.params.mensagem) &&
        (await ofertaDePlanoPendente(
          supabase,
          args.family_account_id,
          args.membro_atipico_id,
        )))
    : false;
  args.params.querPlano = querPlano;

  // ⚠️ O BALÃO DE ESPERA FOI DESLIGADO em 03/08/2026.
  //
  // `agendarEspera` mandava dois balões, aos 2,8 s e 7,5 s, pra cobrir o
  // silêncio da geração ("Deixa eu pensar nisso com você 🌿", "Tô montando
  // aqui, já te mando 🌿"). A intenção era boa e a medição de latência que
  // escolheu os tempos estava certa. O efeito em produção não foi:
  //
  //   - apareceu em TRÊS testes reais seguidos, sempre as mesmas 8 frases —
  //     não é ocasional, é toda resposta que passa de 2,8 s;
  //   - dobra o número de bolhas de cada turno;
  //   - simula trabalho futuro, que é exatamente o que o CATÁLOGO proíbe
  //     ("nunca anuncie arquivo no futuro", "não prometa artefato");
  //   - e uma mãe que já mandou a pergunta não quer saber que a Ayla está
  //     pensando. Quer a resposta.
  //
  // A regra agora é simples: a PRIMEIRA bolha que a família recebe já tem
  // conteúdo útil. Silêncio honesto é melhor que ruído de sala de espera.
  //
  // `espera.ts` continua no repositório, sem uso, com seus testes — remover o
  // módulo agora só aumentaria o diff sem ganho. Se o silêncio se provar um
  // problema real, a saída é reduzir a latência, não fingir conversa.

  // GERAÇÃO — buffer completo, com a rede da fronteira por dentro. Nada saiu
  // para o WhatsApp até aqui.
  let textoCompleto = await gerarRespostaAyla(args.params, {
    supabase,
    family_account_id: args.family_account_id,
    feature: "ayla_responder",
  });

  // ── ABRE OU FECHA O ESTADO DE SEGURANÇA ────────────────────────────────
  // Duas condições pra ABRIR, e as duas precisam ser verdadeiras:
  //   1. a resposta orientou emergência (CVV/SAMU/CAPS) — determinístico;
  //   2. o risco é ATUAL, não histórico — classificador.
  // Só a primeira não basta: a Ayla cita CVV ao falar de um fato de 5 anos
  // atrás, e isso não pode abrir estado. Só a segunda também não: sem a
  // primeira, o classificador rodaria em toda mensagem, de graça.
  //
  // Pra FECHAR, só serve a família confirmar que conseguiu atendimento. Mudar
  // de assunto não fecha — foi exatamente assim que a conversa da Adelly
  // voltou a ser comum cinco minutos depois da crise.
  let tipoFinal: AylaTipoReativa = args.tipo;
  const conversaCurta = args.params.historico
    .map((h) => `${h.de === "mae" ? "Mãe" : "Ayla"}: ${h.texto}`)
    .join("\n");

  if (args.params.notaDeSeguranca) {
    // Estado já aberto: só a confirmação de atendimento encerra.
    const fim = await segurancaFoiEncaminhada({ mensagem: args.params.mensagem, conversa: conversaCurta });
    console.log(`[ayla:seguranca] encerrar? ${fim.encaminhada} — ${fim.motivo}`);
    tipoFinal = fim.encaminhada ? "seguranca_encerrada" : "seguranca";
  } else if (respostaOrientouEmergencia(textoCompleto)) {
    const risco = await riscoEhAtual({ mensagem: args.params.mensagem, conversa: conversaCurta });
    console.log(`[ayla:seguranca] risco atual? ${risco.atual} — ${risco.motivo}`);
    if (risco.atual) tipoFinal = "seguranca";
  }
  args.tipo = tipoFinal;

  // PUBLICAÇÃO — só agora, e só do texto aprovado. As bolhas e o ritmo são os
  // mesmos de antes: o efeito "digitando" nunca veio do streaming, vem do
  // delaySegundos por bolha.
  // RITMO COM TETO. A fórmula antiga somava 13-14 s numa resposta de 3 bolhas —
  // mais que o pipeline inteiro. Ver `ritmoDasBolhas`. O orçamento é comum a
  // estas bolhas E ao link do plano, logo abaixo: os dois saem da mesma conta.
  // ⚠️ APRESENTAÇÃO ANTES DA ENTREGA. `paraWhatsApp` é o último ponto em que o
  // texto ainda é um texto só — depois dele já são balões, e consertar balão é
  // consertar tarde. Ela normaliza SÓ marcação: medida em 3.471 balões reais
  // (23/05→15/08), preservou palavras, URLs, números e emojis em 3.471/3.471,
  // e mudaria 36 mensagens (1,04%) — as que hoje chegam com `**hoje**` e `---`
  // visíveis para a mãe. Ver `apresentacao.ts` e a bancada do replay.
  // ⚠️ A TELEMETRIA DO RESÍDUO DE ESCRITA — 05/09/2026.
  //
  // A limpeza acontece DENTRO de `paraWhatsApp`, para não haver caminho sem ela.
  // O registro acontece aqui, que é onde existe família. Sem isto, um artefato
  // some em silêncio e nunca saberíamos se voltou.
  //
  // ⚠️ MEDI ANTES DE PROTEGER: **0 em 1.775 mensagens reais** da Ayla em 30 dias
  // (06/08→05/09), e 0 em 1.154 da família. A única ocorrência foi 1 em 198
  // turnos de bancada — ideogramas colados depois do fecho do negrito, no fim da
  // mensagem. Por isso a resposta é LIMPAR, não regenerar: uma chamada de modelo
  // a mais para um evento que produção nunca viu seria pagar caro por medo.
  // Se a telemetria mostrar que isso é comum, aí a decisão se revê com número.
  const residuo = residuoDeEscrita(textoCompleto);
  if (residuo > 0) {
    void logEvent({
      kind: "resposta_residuo_escrita",
      severity: "warn",
      family_account_id: args.family_account_id,
      message: `${residuo} caractere(s) de escrita não atendida na resposta`,
      payload: {
        caracteres: residuo,
        chars_resposta: textoCompleto.length,
        fracao: Number((residuo / Math.max(1, textoCompleto.length)).toFixed(4)),
        // Sem o texto da família: só o formato do resíduo interessa aqui.
        limpo: residuo / Math.max(1, textoCompleto.length) <= 0.1,
        caminho: "oficial",
      },
    }).catch(() => {});
  }
  const bolhas = dividirEmBolhas(paraWhatsApp(textoCompleto));
  const ritmo = ritmoDasBolhas(bolhas);
  let esperaGasta = ritmo.reduce((a, b) => a + b, 0);
  if (
    args.controleTurno &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: args.family_account_id,
      controle: args.controleTurno,
      publicacao: {
        tipo: "texto",
        payload: {
          phone: args.phone,
          bolhas,
          ritmo,
          tipo_resposta: args.tipo,
        },
      },
    }))
  ) {
    return { enviada: false, motivo: "turno_cedido_mensagem_mais_nova" };
  }
  if (!(await iniciarEnvioTurnoV2(supabase, args.controleTurno?.v2))) {
    return { enviada: false, motivo: "turno_cedido_antes_do_envio" };
  }
  for (const [i, par] of bolhas.entries()) {
    const delay = ritmo[i];
    try {
      const r = await enviarTexto({ phoneE164: args.phone, texto: par, delaySegundos: delay });
      providerResp = r.raw;
      idsBolhas.push(r.messageId);
    } catch (e) {
      erroEnvio = e;
      erro = e instanceof Error ? e.message : "falha no envio";
      break;
    }
  }

  const enviada = erro == null;
  const resultadoV2: ResultadoEnvioTurnoV2 = enviada
    ? "enviada"
    : idsBolhas.length > 0
      ? "parcial"
      : erroEnvio instanceof ErroEnvioZapi && erroEnvio.resultado === "rejeitado"
        ? "falhou"
        : "ambigua";
  await finalizarEnvioTurnoV2(supabase, args.controleTurno?.v2, resultadoV2, {
    providerMessageIds: idsBolhas,
    erroCodigo: enviada
      ? undefined
      : resultadoV2 === "falhou"
        ? "ZAPI_REJEITADO"
        : resultadoV2 === "parcial"
          ? "ZAPI_PARCIAL"
          : "ZAPI_RESULTADO_DESCONHECIDO",
    erroDetalhe: erro ?? undefined,
  });

  // Ponte WhatsApp → app (Fase 3): num desafio de verdade, manda um
  // magic-link que abre o plano completo no app, já logado. Numa crise /
  // desabafo / dúvida (ou clarificação de membro) não manda — a própria
  // ponte filtra por intenção. Falha silenciosa: nunca quebra a resposta.
  console.log(
    `[ayla:ponte] avaliando — tipo=${args.tipo} enviada=${enviada} querPlano=${querPlano} temDesafio=${Boolean(args.params.sinais.desafio)}`,
  );
  // PEDIU ROTINA → RECEBE ROTINA. A ponte do plano só entra em conversa comum;
  // quem acabou de receber uma rotina não pode ganhar um plano por cima.
  if (enviada && args.tipo === "resposta_registro" && !args.params.notaDeSeguranca) {
    const nudge = await ponteDePlano(supabase, {
      familyId: args.family_account_id,
      membroId: args.membro_atipico_id,
      phone: args.phone,
      mensagem: args.params.mensagem,
      temDesafio: Boolean(args.params.sinais.desafio),
      // Já calculado lá em cima: aqui ele não pode ser recalculado, porque a
      // resposta que acabou de sair foi encurtada com base nele.
      querPlano,
      controleTurno: args.controleTurno,
      // ⚠️ NO LEGACY A PONTE NÃO TEM LINHA PRÓPRIA — ela é concatenada em
      // `textoCompleto` e persistida junto da resposta principal, lá embaixo.
      // Então a âncora vai no `metadata` DAQUELA linha, que é a que existe.
      aoEntregar: (id) => {
        planoEntregueId = id;
      },
    });
    if (nudge) {
      try {
        // O link do plano é a última bolha do turno, e antes custava 3 s fixos
        // POR CIMA das outras. Entra no mesmo orçamento: se a resposta já
        // consumiu o teto, ele sai sem espera.
        const delayNudge = Math.min(1, Math.max(0, TETO_ESPERA_SEGUNDOS - esperaGasta));
        esperaGasta += delayNudge;
        const enviarNudge = () =>
          enviarTexto({ phoneE164: args.phone, texto: nudge, delaySegundos: delayNudge });
        const resultadoNudge = args.controleTurno?.v2
          ? await executarPublicacaoTurnoV2(
              supabase,
              args.controleTurno.v2,
              {
                tipo: "texto",
                parte: "ponte-plano",
                payload: { phone: args.phone, texto: nudge, delay_segundos: delayNudge },
              },
              enviarNudge,
            )
          : { status: "enviada" as const, valor: await enviarNudge() };
        if (resultadoNudge.status !== "enviada") {
          console.warn(`[ayla:ponte] link não publicado: ${resultadoNudge.status}`);
        } else {
          const r = resultadoNudge.valor;
          idsBolhas.push(r.messageId);
          textoCompleto = `${textoCompleto}\n\n${nudge}`;
        }
      } catch (e) {
        console.warn(
          "[ayla:ponte] falha ao enviar link no WhatsApp:",
          e instanceof Error ? e.message : e,
        );
      }
    }
  }

  await supabase.from("ayla_send_log").insert({
    family_account_id: args.family_account_id,
    template_key: args.tipo,
    payload: { phone: args.phone, texto: textoCompleto },
    resposta_provider: providerResp as Record<string, unknown> | null,
    status: enviada ? "enviada" : "falha",
    erro,
  });

  if (enviada) {
    await supabase.from("ayla_messages").insert({
      family_account_id: args.family_account_id,
      membro_atipico_id: args.membro_atipico_id,
      direcao: "outbound",
      category: "reativa",
      tipo: args.tipo,
      texto: textoCompleto,
      enviada_em: new Date().toISOString(),
      // A ÂNCORA DA ENTREGA DO PLANO — é ela que faz o "Ok" da mãe no turno
      // seguinte NÃO gerar outro Plano (`ofertaDePlanoPendente` lê este campo).
      // Entra DENTRO de `registroDeEnvio` para conviver com o registro de
      // entrega, em vez de apagá-lo. Ver o comentário lá.
      ...registroDeEnvio(idsBolhas, planoEntregueId ? { plano_id: planoEntregueId } : null),
    });
    await supabase
      .from("ayla_preferences")
      .update({ ultima_mensagem_em: new Date().toISOString() })
      .eq("family_account_id", args.family_account_id);
    return { enviada: true, messageId: idsBolhas.find(Boolean) ?? null };
  }
  return { enviada: false, motivo: erro ?? "falha" };
}

// ============================================================
// Comandos
// ============================================================

import type { Comando } from "./types";

async function processarComando(
  supabase: SupabaseClient,
  familyId: string,
  cmd: Comando,
): Promise<EnvioResultado> {
  const ctx = await loadFamiliaParaEnvio(supabase, familyId);
  if (!ctx) return { enviada: false, motivo: "Sem contexto da família." };

  let texto: string;

  switch (cmd.tipo) {
    case "ajuda":
      texto = await templateComandoAjuda(supabase);
      break;
    case "pausar": {
      const ate = new Date();
      ate.setDate(ate.getDate() + cmd.dias);
      await supabase
        .from("ayla_preferences")
        .update({ pausada_ate: ate.toISOString().slice(0, 10) })
        .eq("family_account_id", familyId);
      texto = await templateComandoPausada(supabase, cmd.dias);
      break;
    }
    case "mudar_horario": {
      const [h, m] = cmd.hora.split(":");
      await supabase
        .from("ayla_preferences")
        .update({
          horario_preferido_inicio: `${h.padStart(2, "0")}:${m.padStart(2, "0")}:00`,
        })
        .eq("family_account_id", familyId);
      texto = await templateComandoHorarioMudado(supabase, cmd.hora);
      break;
    }
    case "sair":
      await supabase
        .from("ayla_preferences")
        .update({ desativada: true })
        .eq("family_account_id", familyId);
      texto = await templateComandoSair(supabase);
      break;
  }

  return enviarEPersistir(supabase, {
    family_account_id: familyId,
    membro_atipico_id: null,
    phone: ctx.whatsapp_e164,
    texto,
    category: "reativa",
    tipo: "resposta_comando",
  });
}

// ============================================================
// Aplicação direta de sugestão de Kolo Vivo no membro
// (auto-incorporação — Sérgio 2026-05-26: sem aprovação humana)
// ============================================================

/**
 * Aplica um fato no campo correto do `perfil_vivo_membro` (toplevel ou
 * categorias_extras, decidido por membroCampoStorage). Devolve true se o
 * upsert deu certo.
 *
 * `operacao`:
 *  - "adicionar" (default): appendFato — anexa, dedupando por substring.
 *  - "reescrever": substitui o texto da seção pelo `texto` recebido
 *    (usado pelo dedup semântico quando o fato sobrepõe/refina o existente).
 *
 * Usado tanto pela auto-incorporação (persistirRegistro) quanto pelo
 * fluxo legado "sim" no WhatsApp (confirmarSugestaoPendente).
 */
async function aplicarSugestaoNoMembro(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string,
  campo: string,
  texto: string,
  operacao: "adicionar" | "reescrever" = "adicionar",
): Promise<boolean> {
  const storage = membroCampoStorage(campo);
  if (storage === null) return false;

  const { data: atual } = await supabase
    .from("perfil_vivo_membro")
    .select(
      "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
    )
    .eq("membro_atipico_id", membroId)
    .maybeSingle();

  const now = new Date().toISOString();
  let patch: Record<string, unknown>;

  // ── A TRANSIÇÃO VIRA HISTÓRIA (17/08/2026, PEND-090 · Peça 1) ────────────
  //
  // ⚠️ ESTE CAMINHO SOBRESCREVIA EM SILÊNCIO. Domínio com sub-campos chega aqui
  // com `operacao = "reescrever"`, e o seletor é trocado inteiro: uma criança
  // registrada como "Não-verbal" que passa a "Fala palavras soltas" perdia o
  // valor anterior sem deixar rastro. `aplicarItensNoMembro` (Registro Diário)
  // e o editor da web JÁ chamavam `detectarMarcos` nesse mesmo ponto; o caminho
  // da Ayla — que é o que mais escreve — não chamava.
  //
  // MEDI em produção antes de corrigir: **1 perfil de 128 tinha marcos**. O
  // mecanismo de "ANTES → AGORA" existia, funcionava, e estava desligado
  // justamente onde a informação nova chega.
  //
  // `detectarMarcos` é comparação de string pura — sem modelo, sem consulta,
  // sem latência. E só dispara em sub-campo de SELETOR (`opcoes`), que é uma
  // transição discreta e inequívoca: texto livre não vira marco, então
  // diferença de contexto e ambiguidade de linguagem não viram alarme falso.
  const marcos: Marco[] = [];

  if (storage === "toplevel") {
    const secaoAtual = (atual as Record<string, SecaoJson> | null)?.[campo] ?? {};
    const prev = secaoAtual?.texto ?? "";
    const novoTexto = operacao === "reescrever" ? texto.trim() : appendFato(prev, texto);
    marcos.push(...detectarMarcos(campo, prev, novoTexto, now));
    patch = { [campo]: { ...secaoAtual, texto: novoTexto, atualizado_em: now } };
    // ⚠️ Marco de campo TOPLEVEL mora em `categorias_extras` do mesmo jeito —
    // é lá que a lista vive. Sem este ramo, a transição do único domínio
    // toplevel com seletor seria detectada e jogada fora.
    if (marcos.length) {
      const extras = { ...((atual?.categorias_extras as Record<string, unknown>) ?? {}) };
      const anteriores = Array.isArray(extras.marcos) ? (extras.marcos as Marco[]) : [];
      extras.marcos = [...marcos, ...anteriores].slice(0, 40);
      patch = { ...patch, categorias_extras: extras };
    }
  } else {
    const extras = {
      ...((atual?.categorias_extras as Record<string, unknown>) ?? {}),
    };
    const secaoAtual = (extras[campo] as SecaoJson) ?? {};
    const prev = secaoAtual?.texto ?? "";
    const novoTexto = operacao === "reescrever" ? texto.trim() : appendFato(prev, texto);
    marcos.push(...detectarMarcos(campo, prev, novoTexto, now));
    extras[campo] = { ...secaoAtual, texto: novoTexto, atualizado_em: now };
    if (marcos.length) {
      const anteriores = Array.isArray(extras.marcos) ? (extras.marcos as Marco[]) : [];
      extras.marcos = [...marcos, ...anteriores].slice(0, 40);
    }
    patch = { categorias_extras: extras };
  }

  if (marcos.length) {
    console.log(
      `[ayla:kv] marco registrado — ${marcos.map((m) => m.texto).join(" · ")}`,
    );
  }

  const { error } = await supabase.from("perfil_vivo_membro").upsert(
    {
      membro_atipico_id: membroId,
      family_account_id: familyId,
      ...patch,
    },
    { onConflict: "membro_atipico_id" },
  );
  return !error;
}

/** Lê o texto atual de uma seção, considerando toplevel vs categorias_extras. */
function lerTextoAtualDaSecao(
  row: Record<string, unknown> | null | undefined,
  campo: string,
): string {
  if (!row) return "";
  const storage = membroCampoStorage(campo);
  if (storage === "toplevel") {
    const sec = row[campo] as SecaoJson;
    return sec?.texto?.trim() ?? "";
  }
  if (storage === "extras") {
    const extras = (row.categorias_extras as Record<string, unknown>) ?? {};
    const sec = extras[campo] as SecaoJson;
    return sec?.texto?.trim() ?? "";
  }
  return "";
}

/**
 * O EXTRATOR UNIFICADO COMO DONO DO PERFIL VIVO — PEND-194 Fase 2.
 *
 * ⚠️ SÓ RODA QUANDO `escritorDoPerfil` DEVOLVEU `extrator_unificado`, e nesse
 * turno `persistirRegistro` NÃO escreveu a seção 3. Os dois leem a mesma
 * variável; não existe caminho em que ambos gravem.
 *
 * Mora aqui, e não em `extrator-escrita.ts`, por um motivo concreto: a escrita
 * de verdade é `aplicarSugestaoNoMembro`, que carrega o `detectarMarcos`
 * (PEND-090 — a transição de seletor vira história). Reimplementar aquilo do
 * outro lado duplicaria regra de negócio, e o §4 é explícito: reusar antes de
 * criar. O que é PURO — decidir o dono e planejar a escrita por domínio — mora
 * no módulo novo, testável sem banco.
 *
 * Roda DEPOIS da resposta ter sido enviada, no mesmo bloco aguardado que a
 * PEND-198 consertou. A família não espera por isto.
 */
async function escreverKoloVivoComExtrator(
  supabase: SupabaseClient,
  t: TurnoParaSombra,
  /** O que o caminho ANTIGO teria proposto — para a divergência ficar medida. */
  propostaDoAtual: { campo: string | null; tinhaFato: boolean },
): Promise<void> {
  if (!t.membroId || !t.membro) return;
  const t0 = Date.now();
  try {
    const proposta = await extrairDoTurno(t, { escrita: true });
    const m = metricasDaProposta(proposta);

    // ⚠️ O TEXTO ATUAL VEM DA MESMA LEITURA para todos os domínios. Ler por
    // domínio, em sequência, reabriria a janela de ler-modificar-gravar que o
    // agrupamento existe para fechar.
    const { data: rowAtual } = await supabase
      .from("perfil_vivo_membro")
      .select(
        "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
      )
      .eq("membro_atipico_id", t.membroId)
      .maybeSingle();

    const fatos: FatoParaEscrever[] = m.camada1.map((i) => ({
      campo: i.campo,
      subcampo: i.subcampo ?? null,
      texto: i.texto,
      operacao: i.operacao === "reescrever" ? "reescrever" : "adicionar",
    }));
    const textoAtualPorCampo: Record<string, string> = {};
    for (const f of fatos) {
      textoAtualPorCampo[f.campo] = lerTextoAtualDaSecao(rowAtual, f.campo);
    }

    const { escritas, ignorados } = planejarEscritaDeFatos(fatos, textoAtualPorCampo);

    const aplicados: string[] = [];
    const falhas: string[] = [];
    for (const e of escritas) {
      // ⚠️ A ESCRITA CONFERE O PRÓPRIO RESULTADO (§7). `aplicarSugestaoNoMembro`
      // devolve `false` quando o upsert falhou — e um `false` engolido aqui
      // seria exatamente o caso da Rochelle: fluxo seguindo como sucesso.
      const ok = await aplicarSugestaoNoMembro(
        supabase,
        t.familyId,
        t.membroId,
        e.campo,
        e.texto,
        e.operacao,
      );
      (ok ? aplicados : falhas).push(e.campo);

      // A linha de auditoria, um por domínio escrito — o mesmo papel que ela
      // já tem no caminho antigo: log do que entrou e por qual origem.
      await supabase.from("sugestao_perfil_vivos").insert({
        family_account_id: t.familyId,
        membro_atipico_id: t.membroId,
        camada: "camada1",
        campo: e.campo,
        texto_sugerido: e.texto,
        origem: "ayla",
        origem_detalhe: {
          auto: true,
          escritor: "extrator_unificado",
          turno: t.turnoId,
          subcampos: e.subcampos,
          operacao: e.operacao,
        },
        status: ok ? "aprovada" : "pendente",
      });
    }

    if (falhas.length) {
      await logEvent({
        kind: "extrator_escrita_falhou",
        severity: "error",
        family_account_id: t.familyId,
        message: `upsert do Perfil Vivo falhou em ${falhas.join(", ")}`,
        payload: { turno: t.turnoId, campos: falhas, membro_atipico_id: t.membroId },
      });
    }

    await logEvent({
      kind: "extrator_escreveu",
      family_account_id: t.familyId,
      persistir: true,
      message: `escritor novo: ${aplicados.length} domínio(s), ${m.n_camada1} fato(s)`,
      payload: {
        turno: t.turnoId,
        via: t.via,
        modo: "estrito",
        escopo: "turno",
        escritor: "extrator_unificado",
        membro_atipico_id: t.membroId,
        n_itens: m.n_itens,
        n_camada1: m.n_camada1,
        chaves: m.chaves,
        n_balde_de_sobra: m.n_balde_de_sobra,
        n_sem_subcampo: m.n_sem_subcampo,
        n_rejeitados: m.n_rejeitados,
        motivos_rejeicao: m.motivos_rejeicao,
        // o que foi de fato ao banco
        dominios_escritos: aplicados,
        dominios_com_falha: falhas,
        ignorados: ignorados.map((i) => `${i.campo}.${i.subcampo ?? "-"}:${i.motivo}`),
        /**
         * ⚠️ A DIVERGÊNCIA, NO MESMO EVENTO. Sem isto, comparar os dois
         * caminhos exigiria cruzar duas consultas e adivinhar o par. O parser
         * antigo roda de qualquer jeito (alimenta check-in e diário), então o
         * que ele PROPORIA sai de graça — sem segunda chamada de modelo.
         *
         * Só o CAMPO, não o sub-campo: descobrir o sub-campo do caminho antigo
         * custaria uma chamada a `rotearFatoSubcampo`, e pagar modelo para
         * medir o caminho que estamos substituindo seria caro e inútil.
         */
        atual_tinha_fato: propostaDoAtual.tinhaFato,
        atual_campo: propostaDoAtual.campo,
        ms: Date.now() - t0,
      },
    });
  } catch (e) {
    // ⚠️ FALHA DO ESCRITOR NÃO DERRUBA O TURNO — a mãe já foi respondida. Mas
    // fica com severidade de erro e persistida: aqui, diferente da sombra,
    // falhar significa que a família NÃO aprendeu nada neste turno.
    await logEvent({
      kind: "extrator_escrita_falhou",
      severity: "error",
      family_account_id: t.familyId,
      message: e instanceof Error ? e.message : "erro desconhecido",
      payload: { turno: t.turnoId, via: t.via, ms: Date.now() - t0 },
    });
  }
}

// ============================================================
// Persistência de registro derivado do parser
// ============================================================

async function persistirRegistro(
  supabase: SupabaseClient,
  familyId: string,
  p: ParserResult,
  /**
   * ⚠️ QUEM É O DONO DO PERFIL VIVO NESTE TURNO — PEND-194 Fase 2.
   *
   * `escreverKoloVivo: false` desliga **somente a seção 3** (auto-incorporação
   * no Perfil Vivo), porque nesse turno o dono é o extrator unificado. O
   * check-in e o diário continuam vindo daqui SEMPRE: esta fase troca o dono
   * do Perfil, e só dele. Trocar três coisas de uma vez é como se perde a
   * capacidade de saber qual delas quebrou.
   *
   * O default é `true`, então todo chamador que não conhece a Fase 2 continua
   * com o comportamento de sempre.
   */
  opcoes: { escreverKoloVivo?: boolean } = {},
): Promise<void> {
  if (!p.membro_atipico_id) return;
  const escreverKoloVivo = opcoes.escreverKoloVivo !== false;

  // Tentar algo novo já é conquista: se a mãe contou um experimento e não
  // veio conquista explícita, celebramos a tentativa em si (Fatia 3.3).
  const conquista =
    p.conquista ?? (p.experimentou ? `Experimentou ${p.experimentou}` : null);

  // 1. Daily check-in
  //
  // ⚠️ A ESCRITA CONFERE O PRÓPRIO RESULTADO (§7). Sem isto, esta chamada
  // devolveu **400 em toda execução desde 0001** e ninguém soube: o
  // `onConflict` de três colunas não tinha constraint que casasse no banco
  // (42P10), o `error` era descartado e o fluxo seguia como sucesso. Medido em
  // 15/08/2026: a tabela tinha ZERO linhas na história inteira do produto. A
  // constraint chegou na 0078; a conferência chega aqui, para que a próxima
  // falha deste tipo não precise de uma auditoria da Vercel para aparecer.
  const { error: erroCheckin } = await supabase.from("ayla_daily_checkins").upsert(
    {
      family_account_id: familyId,
      membro_atipico_id: p.membro_atipico_id,
      date: hojeLocalISO(),
      conquista_extraida: conquista,
      desafio_extraido: p.desafio,
      emocao_mae: p.emocao_mae,
      possivel_gatilho: p.possivel_gatilho,
      observacao_livre: p.observacao_livre,
      respondeu: true,
      respondeu_em: new Date().toISOString(),
      confianca_parser: p.confianca,
    },
    { onConflict: "family_account_id,membro_atipico_id,date" },
  );
  if (erroCheckin) {
    // Não derruba o turno: a mãe já recebeu a resposta, e perder o registro
    // não justifica perder a conversa. Mas deixa de ser invisível.
    await logEvent({
      kind: "checkin_nao_gravou",
      severity: "error",
      family_account_id: familyId,
      message: `ayla_daily_checkins não gravou: ${erroCheckin.message.slice(0, 200)}`,
      payload: {
        membro_atipico_id: p.membro_atipico_id,
        code: (erroCheckin as { code?: string }).code ?? null,
        motivo: erroCheckin.message.slice(0, 400),
      },
    });
  }

  // 2. Diário (Camada A + B se confianca_camada_adulto >= 70). Com DEDUP:
  //    numa mesma conversa a mãe detalha o MESMO episódio em várias mensagens —
  //    em vez de duplicar, consolidamos no registro de hoje (Haiku decide se é
  //    o mesmo evento e devolve a versão mais rica). Mesmo padrão do Kolo Vivo.
  if (conquista || p.desafio || p.observacao_livre) {
    const temCamadaB = p.confianca_camada_adulto >= 70;
    const quemEstava = temCamadaB ? p.quem_estava : null;
    const estadoAdulto = temCamadaB ? p.estado_adulto : null;
    const reacaoAdulto = temCamadaB ? p.reacao_adulto : null;

    const { data: hojeRows } = await supabase
      .from("diarios")
      .select(
        "id, conquista, desafio, observacao_livre, possivel_gatilho, quem_estava, estado_adulto, reacao_adulto",
      )
      .eq("family_account_id", familyId)
      .eq("membro_atipico_id", p.membro_atipico_id)
      .eq("data", hojeLocalISO())
      .eq("origem", "ayla")
      .order("created_at", { ascending: true })
      .limit(8);
    const existentes = hojeRows ?? [];

    // Etiqueta por área (o texto já vem limpo do parser → não repolir).
    const areaWa = await classificarAreasDiario(
      { conquista, desafio: p.desafio, polir: false },
      { supabase, family_account_id: familyId },
    );

    let mergedId: string | null = null;
    if (existentes.length > 0) {
      const decisao = await decidirDedupDiario(
        {
          novo: {
            conquista,
            desafio: p.desafio,
            observacao: p.observacao_livre,
            gatilho: p.possivel_gatilho,
          },
          existentes: existentes.map((r) => ({
            conquista: (r.conquista as string | null) ?? null,
            desafio: (r.desafio as string | null) ?? null,
            observacao: (r.observacao_livre as string | null) ?? null,
            gatilho: (r.possivel_gatilho as string | null) ?? null,
          })),
        },
        { supabase, family_account_id: familyId, feature: "ayla_dedup_diario" },
      );

      if (decisao.acao === "merge") {
        const alvo = existentes[decisao.alvo];
        // Camada B: mantém a que já existia; se não tinha e a nova trouxe, preenche.
        const qe = (alvo.quem_estava as string | null) ?? quemEstava;
        const ea = (alvo.estado_adulto as string | null) ?? estadoAdulto;
        const ra = (alvo.reacao_adulto as string | null) ?? reacaoAdulto;
        await supabase
          .from("diarios")
          .update({
            conquista: decisao.conquista,
            desafio: decisao.desafio,
            observacao_livre: decisao.observacao,
            possivel_gatilho: decisao.gatilho,
            conquista_area: areaWa.conquistaArea,
            desafio_area: areaWa.desafioArea,
            quem_estava: qe,
            estado_adulto: ea,
            reacao_adulto: ra,
            incompleto:
              Boolean(qe || ea || ra) === false &&
              Boolean(decisao.conquista || decisao.desafio),
          })
          .eq("id", alvo.id as string);
        mergedId = alvo.id as string;
      }
    }

    if (!mergedId) {
      await supabase.from("diarios").insert({
        family_account_id: familyId,
        membro_atipico_id: p.membro_atipico_id,
        data: hojeLocalISO(),
        conquista,
        desafio: p.desafio,
        observacao_livre: p.observacao_livre,
        possivel_gatilho: p.possivel_gatilho,
        conquista_area: areaWa.conquistaArea,
        desafio_area: areaWa.desafioArea,
        quem_estava: quemEstava,
        estado_adulto: estadoAdulto,
        reacao_adulto: reacaoAdulto,
        origem: "ayla",
        incompleto:
          Boolean(quemEstava || estadoAdulto || reacaoAdulto) === false &&
          Boolean(conquista || p.desafio),
      });
    }
  }

  // 2b. Memória de repertório: o que experimentou e como foi (Fatia 3.3).
  if (p.experimentou) {
    await registrarExperimento(
      supabase,
      p.membro_atipico_id,
      familyId,
      p.experimentou,
      p.experimentou_resultado ?? "neutro",
    );
  }

  // 3. Sugestão de Kolo Vivo — AUTO-INCORPORAÇÃO ORGANIZADA.
  //    Decidido em 2026-05-26: info nova entra automática sem aprovação humana.
  //    Domínio COM sub-campos (Sensorial, Emocional…): o fato é ROTEADO pro
  //    sub-campo certo (Sons, Gatilhos…) e integrado ali — nada de empilhar
  //    frase solta em "Outras observações". Domínio de texto livre: dedup
  //    semântico consolida. A linha em sugestao_perfil_vivos vira log de
  //    auditoria (aprovada se aplicou, rejeitada se skip, pendente se campo
  //    desconhecido).
  //
  // ⚠️ `escreverKoloVivo === false` (PEND-194 Fase 2): o dono deste turno é o
  // extrator unificado, e ele escreve depois, no bloco pós-resposta. Sair aqui
  // é o que garante UM escritor — não uma checagem a mais, mas a MESMA decisão
  // lida nos dois lugares.
  if (escreverKoloVivo && p.sugestao_kolo_vivo && p.texto_kolo_vivo_sugerido) {
    const campo = p.campo_kolo_vivo_sugerido ?? "como_e";
    const storage = membroCampoStorage(campo);
    const agora = new Date().toISOString();

    if (storage === null) {
      // Campo desconhecido — deixa pendente pra revisão manual via card.
      await supabase.from("sugestao_perfil_vivos").insert({
        family_account_id: familyId,
        membro_atipico_id: p.membro_atipico_id,
        camada: "camada1",
        campo,
        texto_sugerido: p.texto_kolo_vivo_sugerido,
        origem: "ayla",
        origem_detalhe: {
          confianca: p.confianca,
          auto: true,
          motivo: "campo_desconhecido",
        },
        status: "pendente",
      });
    } else {
      const { data: rowAtual } = await supabase
        .from("perfil_vivo_membro")
        .select(
          "essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras",
        )
        .eq("membro_atipico_id", p.membro_atipico_id)
        .maybeSingle();
      const textoAtual = lerTextoAtualDaSecao(rowAtual, campo);
      const subcampos = subcamposDe(campo);

      let aplicou = false;
      let operacaoLog: "adicionar" | "reescrever" | "skip" = "skip";
      let textoAplicado: string | null = null;
      let textoParaConflito = "";

      if (subcampos) {
        // Domínio com sub-campos: roteia o fato pro campo certo (Sons,
        // Gatilhos, O que ajuda…) e integra ali — em vez de empilhar frase
        // solta em "Outras observações". É o que mantém o perfil organizado.
        const valoresAtuais = parsearSubcampos(subcampos, textoAtual);
        const r = await rotearFatoSubcampo(
          { subcampos, valoresAtuais, fato: p.texto_kolo_vivo_sugerido },
          { supabase, family_account_id: familyId, feature: "ayla_rotear_kv" },
        );
        if (!r.skip && r.campoSub && r.valor.trim()) {
          const novoTexto = serializarSubcampos(subcampos, {
            ...valoresAtuais,
            [r.campoSub]: r.valor.trim(),
          });
          aplicou = await aplicarSugestaoNoMembro(
            supabase,
            familyId,
            p.membro_atipico_id,
            campo,
            novoTexto,
            "reescrever",
          );
          operacaoLog = "reescrever";
          textoAplicado = novoTexto;
          textoParaConflito = r.valor.trim();
        }
      } else {
        // Domínio de texto livre: dedup semântico consolida velho + novo.
        const decisao = await decidirDedup(
          { campo, textoSugerido: p.texto_kolo_vivo_sugerido, textoAtual },
          { supabase, family_account_id: familyId, feature: "ayla_dedup" },
        );
        if (decisao.operacao !== "skip" && decisao.texto.trim()) {
          aplicou = await aplicarSugestaoNoMembro(
            supabase,
            familyId,
            p.membro_atipico_id,
            campo,
            decisao.texto,
            decisao.operacao,
          );
          textoAplicado = decisao.texto;
          textoParaConflito = decisao.texto;
        }
        operacaoLog = decisao.operacao;
      }

      // Conflito cross-campo: o fato novo contradiz ALGUMA outra área? Só
      // sinaliza (não reescreve) pra mãe revisar. Roda quando algo foi aplicado.
      if (aplicou) {
        await sinalizarConflitoCrossCampo(
          supabase,
          familyId,
          p.membro_atipico_id,
          campo,
          textoParaConflito,
          rowAtual,
        );
      }

      await supabase.from("sugestao_perfil_vivos").insert({
        family_account_id: familyId,
        membro_atipico_id: p.membro_atipico_id,
        camada: "camada1",
        campo,
        texto_sugerido: p.texto_kolo_vivo_sugerido,
        origem: "ayla",
        origem_detalhe: {
          confianca: p.confianca,
          auto: true,
          operacao: operacaoLog,
          texto_aplicado: textoAplicado,
        },
        status:
          operacaoLog === "skip" ? "rejeitada" : aplicou ? "aprovada" : "pendente",
        decidido_em: operacaoLog === "skip" || aplicou ? agora : null,
      });
    }
  }
}

/**
 * Detecta contradição entre o campo recém-atualizado e as OUTRAS áreas do
 * Kolo Vivo. Se houver, registra um aviso em `categorias_extras.conflitos`
 * pra mãe revisar (dedup por par de campos) — NÃO reescreve nada. Falha
 * silenciosa: conflito é um bônus, nunca pode quebrar a incorporação.
 */
async function sinalizarConflitoCrossCampo(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string,
  campo: string,
  textoNovo: string,
  rowAtual: Record<string, unknown> | null | undefined,
): Promise<void> {
  try {
    const outros = MEMBRO_CAMPOS_TODOS.filter((c) => c !== campo).map((c) => ({
      campo: c,
      label: MEMBRO_CAMPO_LABEL[c] ?? c,
      texto: lerTextoAtualDaSecao(rowAtual, c),
    }));

    const conflito = await detectarConflitoCrossCampo(
      {
        campoNovo: campo,
        labelNovo: MEMBRO_CAMPO_LABEL[campo] ?? campo,
        textoNovo,
        outros,
      },
      { supabase, family_account_id: familyId, feature: "ayla_conflito_kv" },
    );
    if (!conflito) return;

    const chave = [campo, conflito.campo].sort().join("|");

    // Re-lê categorias_extras (a aplicação acabou de mexer nela) e anexa o
    // aviso, deduplicando por par de campos pra não repetir o mesmo conflito.
    const { data: row } = await supabase
      .from("perfil_vivo_membro")
      .select("categorias_extras")
      .eq("membro_atipico_id", membroId)
      .maybeSingle();
    const extras = { ...((row?.categorias_extras as Record<string, unknown>) ?? {}) };
    const conflitos = Array.isArray(extras.conflitos) ? [...extras.conflitos] : [];
    const jaAberto = conflitos.some(
      (c) =>
        c &&
        typeof c === "object" &&
        (c as { chave?: string }).chave === chave &&
        (c as { status?: string }).status === "aberto",
    );
    if (jaAberto) return;

    conflitos.push({
      chave,
      campos: [campo, conflito.campo],
      descricao: conflito.descricao,
      data: hojeLocalISO(),
      status: "aberto",
    });
    extras.conflitos = conflitos.slice(-20);

    await supabase
      .from("perfil_vivo_membro")
      .update({ categorias_extras: extras })
      .eq("membro_atipico_id", membroId)
      .eq("family_account_id", familyId);
  } catch (e) {
    console.warn("[conflito-kv] falha ao sinalizar:", e instanceof Error ? e.message : e);
  }
}

/**
 * Guarda a experimentação na memória de repertório do membro, dentro de
 * `categorias_extras.preferencias` (Fatia 3.3):
 * - `experimentos`: histórico { item, resultado, data } (últimos 50).
 * - `evitar`: itens que ela NÃO curtiu — pra Ayla não insistir depois.
 */
async function registrarExperimento(
  supabase: SupabaseClient,
  membroId: string,
  familyId: string,
  item: string,
  resultado: "amou" | "gostou" | "neutro" | "nao_gostou",
): Promise<void> {
  const limpo = item.trim();
  if (!limpo) return;

  const { data } = await supabase
    .from("perfil_vivo_membro")
    .select("categorias_extras")
    .eq("membro_atipico_id", membroId)
    .maybeSingle();

  const extras = { ...((data?.categorias_extras as Record<string, unknown>) ?? {}) };
  const pref = { ...((extras.preferencias as Record<string, unknown>) ?? {}) };

  const experimentos = Array.isArray(pref.experimentos) ? [...pref.experimentos] : [];
  experimentos.push({ item: limpo, resultado, data: hojeLocalISO() });
  pref.experimentos = experimentos.slice(-50);

  if (resultado === "nao_gostou") {
    const evitar = Array.isArray(pref.evitar)
      ? pref.evitar.filter((x): x is string => typeof x === "string")
      : [];
    if (!evitar.some((e) => e.toLowerCase() === limpo.toLowerCase())) {
      evitar.push(limpo);
    }
    pref.evitar = evitar;
  }

  extras.preferencias = pref;

  await supabase
    .from("perfil_vivo_membro")
    .upsert(
      { membro_atipico_id: membroId, family_account_id: familyId, categorias_extras: extras },
      { onConflict: "membro_atipico_id" },
    );
}

// ============================================================
// Confirmação de sugestão pendente ("sim" no WhatsApp)
// ============================================================

/**
 * O RECADO DO VÍDEO — fixo, e fixo de propósito.
 *
 * Ele diz três coisas, nesta ordem, e as três importam: **recebi** (a mãe não
 * fica sem saber se chegou), **não consigo assistir** (sem rodeio e sem
 * prometer para depois — o CATÁLOGO proíbe anunciar trabalho futuro), e **me
 * conta que eu penso com você** (a conversa continua, em vez de terminar num
 * "não posso").
 *
 * Não passa por modelo: é a mesma frase toda vez, para todo mundo. Famílias
 * es/en recebem no idioma delas pelo choke point de tradução que já existe em
 * `enviarEPersistir` — para PT não há chamada nenhuma.
 */
/**
 * O RECADO DE ÚLTIMA INSTÂNCIA — quando nem o contexto veio (PEND-151).
 *
 * ⚠️ NÃO EXISTIA UMA MENSAGEM CANÔNICA PARA ISTO. Procurei: há a de vídeo sem
 * texto (logo abaixo) e a de PDF que não saiu (`rotina-pdf-rota.ts`) — as duas
 * são sobre um artefato específico, não sobre a Ayla não ter conseguido pensar.
 * Então esta é nova, e segue a voz das que já existem.
 *
 * O que ela NÃO faz, e cada linha custou um incidente em algum produto:
 *   · não finge que entendeu — a Ayla não leu a mensagem de verdade;
 *   · não inventa orientação nem acolhe um conteúdo que não conhece;
 *   · não expõe erro técnico, modelo, API nem caminho interno;
 *   · não pede desculpas em três linhas;
 *   · convida a repetir, porque a falha aqui é quase sempre transitória.
 */
const TEXTO_NAO_CONSEGUI_AGORA =
  "Não consegui processar sua mensagem agora 💛 Pode me mandar de novo? Quero te responder com cuidado.";

const TEXTO_VIDEO_SEM_TEXTO =
  "Recebi seu vídeo 💛 Eu ainda não consigo assistir ao vídeo por aqui. Me conta o que você quer que eu observe nele — pode escrever ou mandar um áudio. Aí eu penso nisso com você.";

const AFIRMACOES = new Set([
  "sim", "s", "simm", "sim sim", "claro", "claro que sim", "pode", "pode sim",
  "sim pode", "isso", "isso mesmo", "isso ai", "quero", "quero sim", "ok",
  "okay", "ta", "ta bom", "adiciona", "adicionar", "pode adicionar",
  "adiciona sim", "manda", "boa", "perfeito", "yes",
  // Jeitos igualmente comuns de dizer sim que ficavam de fora — e um "sim" que
  // não é reconhecido faz a mãe pedir e não receber nada.
  "pode ser", "pode montar", "pode mandar", "manda sim", "manda ai", "me manda",
  "quero muito", "gostaria", "por favor", "sim por favor", "sim quero",
  "vamos", "bora", "bora la", "aceito", "otimo", "legal", "show", "top",
  "seria otimo", "adoraria", "com certeza", "certeza", "faz", "faz sim",
  "monta", "monta sim", "quero ver", "vamos la", "uhum", "aham",
]);

/** Frases que caracterizam uma OFERTA de plano feita pela Ayla. Inclui a
 *  nomenclatura nova ("plano estratégico com atividades"), que existe pra a mãe
 *  não confundir o material com plano de ASSINATURA.
 *
 *  ⚠️ ELA NÃO DISTINGUE OFERTA DE ENTREGA, e não é ela que precisa distinguir.
 *  "Montei um plano estratégico com atividades" — o texto FIXO da entrega, em
 *  `ponte.ts` — casa aqui. Quem separa os dois estados é a âncora estrutural,
 *  abaixo. */
const REGEX_OFERTA_PLANO =
  /monte(i)? um plano|montar (um |esse |o )?plano|junte.*plano|plano (completo|estrat[ée]gico)|um plano (completo|estrat[ée]gico|com|pra|sobre)/;

/**
 * Quantas mensagens de saída entram na janela de 30 min.
 *
 * ⚠️ ERA 6, e 6 bastava enquanto a pergunta era "existe alguma oferta aqui?".
 * Agora a pergunta é sobre a ORDEM entre duas mensagens — a oferta e a entrega
 * que a cumpriu —, e as duas precisam caber na mesma leitura. Entre elas cabe
 * uma conversa inteira: no caso Matheo (11/08/2026) foram 6 balões em 4 min.
 */
const JANELA_OFERTA_MENSAGENS = 30;

type SaidaDaJanela = {
  texto: string | null;
  metadata: unknown;
  membro_atipico_id: string | null;
};

/**
 * ESTA MENSAGEM É UMA ENTREGA? — perguntado à âncora, não ao texto.
 *
 * `metadata.plano_id` é gravado só quando `montarPonteWhatsApp` avisou que um
 * Plano foi REALMENTE criado (callback `aoEntregar`). Mensagem com âncora
 * entregou um Plano; é fato registrado, não interpretação de fala.
 */
function ehEntregaDePlano(m: SaidaDaJanela): boolean {
  const meta = m.metadata as { plano_id?: unknown } | null | undefined;
  return typeof meta?.plano_id === "string" && meta.plano_id.length > 0;
}

/**
 * EXISTE UMA OFERTA DE PLANO AINDA NÃO CUMPRIDA? — o gatilho do "Ok".
 *
 * ⚠️ O CASO MATHEO (11/08/2026). A mãe recebeu o Plano, respondeu "Ok" e ganhou
 * outro — seis vezes em dois dias, quatro delas em nove minutos. A pergunta
 * antiga era "alguma das últimas 6 mensagens PARECE uma oferta?", e a mensagem
 * que ENTREGA o Plano parece. A entrega se reoferecia sozinha, para sempre.
 *
 * ⚠️ POR QUE NÃO SE RESOLVE POR TIMESTAMP. Comparar "última oferta" com "último
 * Plano" na tabela `planos` não funciona: a linha nasce dentro de `gerarPlano`,
 * e a mensagem que a anuncia só é persistida no fim do turno — ela vem DEPOIS.
 * O Plano que cumpriu a oferta é sempre mais VELHO que o texto que a
 * "reoferece", então a comparação diria "pendente" sempre.
 *
 * O que resolve é a ORDEM na própria timeline de saída, com os dois estados
 * marcados por naturezas diferentes: a oferta por TEXTO, a entrega por ÂNCORA.
 * Varrendo do mais novo para o mais velho, a primeira mensagem RELEVANTE
 * decide — e isso é exatamente "não há entrega depois da última oferta":
 *
 *   oferta ………………………………… pendente  → o "Ok" gera
 *   oferta → entrega ………… cumprida  → o "Ok" NÃO gera
 *   oferta → entrega → oferta  pendente  → a oferta NOVA vale por si
 *
 * ESCOPO: por criança quando o turno sabe de quem se fala, por família quando
 * não sabe. Mensagem sem dono entra nos dois casos — é o mesmo recorte que a
 * conversa já usa ("deste membro OU sem membro"), e sem ele as ofertas e
 * entregas com `membro_atipico_id` nulo sumiriam da janela.
 */
export async function ofertaDePlanoPendente(
  supabase: SupabaseClient,
  familyId: string,
  membroAtipicoId: string | null,
): Promise<boolean> {
  const desde = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  // Olha as ÚLTIMAS mensagens, não só a última. A Ayla responde em vários
  // balões e costuma continuar falando depois de oferecer; com limit(1) o "sim"
  // da mãe já chegava tarde demais e a oferta evaporava. Também cobre o caso
  // real: ela pergunta o preço, a Ayla esclarece, e só então ela aceita.
  const { data } = await supabase
    .from("ayla_messages")
    .select("texto, metadata, membro_atipico_id")
    .eq("family_account_id", familyId)
    .eq("direcao", "outbound")
    .gte("created_at", desde)
    .order("created_at", { ascending: false })
    .limit(JANELA_OFERTA_MENSAGENS);

  for (const m of (data ?? []) as SaidaDaJanela[]) {
    // Do irmão: não é oferta minha nem entrega minha. Sai da conta inteira.
    if (membroAtipicoId && m.membro_atipico_id && m.membro_atipico_id !== membroAtipicoId) {
      continue;
    }
    // A ÂNCORA VENCE O TEXTO, e é a inversão que corrige o caso Matheo: a
    // mensagem de entrega casa a regex, mas é entrega, e entrega fecha a oferta.
    if (ehEntregaDePlano(m)) return false;
    if (REGEX_OFERTA_PLANO.test((m.texto ?? "").toLowerCase())) return true;
  }
  return false;
}

/** Mensagem curta que é só um "sim" (sem conteúdo novo pra registrar). */
function ehAfirmacaoCurta(texto: string): boolean {
  const norm = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "") // tira acentos
    .replace(/[^a-z\s]/g, " ") // tira pontuação/emoji
    .replace(/\s+/g, " ")
    .trim();
  if (!norm) return /^[\u{1F44D}\u{1F642}✅\u{1F44C}]+$/u.test(texto.trim());
  return AFIRMACOES.has(norm);
}

/** Anexa um fato curto ao texto da seção, sem substituir o que já existe. */
function appendFato(prev: string, fato: string): string {
  const p = (prev ?? "").trim();
  const f = fato.trim();
  if (!p) return f;
  if (p.toLowerCase().includes(f.toLowerCase())) return p;
  return `${p}\n${f}`;
}

const CAMPOS_FAMILIA = ["composicao", "rotina", "recursos", "dinamica"];

type SecaoJson = { texto?: string } | null;

/**
 * Aplica a sugestão pendente mais recente da Ayla (últimas 2h) ao Kolo Vivo,
 * anexando ao texto existente, e marca como aprovada. Retorna null se não há
 * nada pendente — aí o "sim" segue pro fluxo normal.
 */
async function confirmarSugestaoPendente(
  supabase: SupabaseClient,
  familyId: string,
): Promise<{ texto: string; membro_atipico_id: string | null; nomeMembro: string | null } | null> {
  const desde = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const { data: sug } = await supabase
    .from("sugestao_perfil_vivos")
    .select("id, membro_atipico_id, camada, campo, texto_sugerido")
    .eq("family_account_id", familyId)
    .eq("origem", "ayla")
    .eq("status", "pendente")
    .gte("created_at", desde)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!sug) return null;

  const now = new Date().toISOString();

  if (sug.camada === "camada1" && sug.membro_atipico_id) {
    const ok = await aplicarSugestaoNoMembro(
      supabase,
      familyId,
      sug.membro_atipico_id,
      sug.campo,
      sug.texto_sugerido,
    );
    if (!ok) return null;
  } else if (sug.camada === "camada2") {
    if (!CAMPOS_FAMILIA.includes(sug.campo)) return null;
    const { data: atual } = await supabase
      .from("perfil_vivo_familia")
      .select("composicao, rotina, recursos, dinamica")
      .eq("family_account_id", familyId)
      .maybeSingle();
    const secaoAtual = (atual as Record<string, SecaoJson> | null)?.[sug.campo] ?? {};
    const novoTexto = appendFato(secaoAtual?.texto ?? "", sug.texto_sugerido);
    const { error } = await supabase
      .from("perfil_vivo_familia")
      .upsert({ family_account_id: familyId, [sug.campo]: { ...secaoAtual, texto: novoTexto, atualizado_em: now } });
    if (error) return null;
  } else {
    return null;
  }

  await supabase
    .from("sugestao_perfil_vivos")
    .update({ status: "aprovada", decidido_em: now })
    .eq("id", sug.id);

  let nomeMembro: string | null = null;
  if (sug.membro_atipico_id) {
    const { data: m } = await supabase
      .from("membros_atipicos")
      .select("nome")
      .eq("id", sug.membro_atipico_id)
      .maybeSingle();
    nomeMembro = m?.nome ?? null;
  }
  return { texto: sug.texto_sugerido, membro_atipico_id: sug.membro_atipico_id, nomeMembro };
}

// ============================================================
// Helpers
// ============================================================

type FamiliaEnvio = {
  family_account_id: string;
  whatsapp_e164: string;
  nomeMae: string;
  /** Vínculo + gênero do responsável, pra Ayla não presumir "mãe". */
  cuidador: CuidadorDescrito;
  membros: Array<{
    id: string;
    nome: string;
    data_nascimento: string | null;
    perfil: string | null;
    genero: "masculino" | "feminino" | "neutro" | null;
    /** Confirmados + "Hipótese: X" — a distinção que a conversa não tinha. */
    diagnosticos_formais?: unknown;
  }>;
};

export async function loadFamiliaParaEnvio(
  supabase: SupabaseClient,
  familyAccountId: string,
): Promise<FamiliaEnvio | null> {
  const [{ data: family }, { data: profile }, { data: membros }] = await Promise.all([
    supabase
      .from("family_accounts")
      .select("id, whatsapp_e164")
      .eq("id", familyAccountId)
      .maybeSingle(),
    supabase
      .from("family_profiles")
      .select("nome_mae, como_chamar, papel, papel_outro, genero_responsavel")
      .eq("family_account_id", familyAccountId)
      .maybeSingle(),
    supabase
      .from("membros_atipicos")
      .select("id, nome, data_nascimento, perfil, genero, diagnosticos_formais")
      .eq("family_account_id", familyAccountId)
      .eq("ativo", true)
      .order("created_at", { ascending: true }),
  ]);

  if (!family || !family.whatsapp_e164) return null;
  return {
    family_account_id: familyAccountId,
    whatsapp_e164: family.whatsapp_e164,
    // Passa pelo detector: uma frase inteira no campo do nome ("Meu Nome e
    // Gisela Meu Filgo e Davi Ele e Autista") vira "" e a Ayla fala sem nome.
    nomeMae: primeiroNomeConfiavel(profile?.como_chamar) || primeiroNomeConfiavel(profile?.nome_mae),
    cuidador: descricaoCuidador({
      papel: (profile as { papel?: string | null } | null)?.papel ?? null,
      papelOutro: (profile as { papel_outro?: string | null } | null)?.papel_outro ?? null,
      genero: (profile as { genero_responsavel?: Genero } | null)?.genero_responsavel ?? null,
    }),
    membros: membros ?? [],
  };
}

/**
 * O QUE O SISTEMA SABE SOBRE O PRÓPRIO ENVIO — os campos de `ayla_messages` que
 * já existiam desde a 0001 e que ninguém preenchia (nenhuma migração aqui).
 *
 * ⚠️ LEIA ISTO ANTES DE USAR O DADO. `zaap_message_id` e `entrega.aceito_em`
 * provam UMA coisa: a Z-API respondeu 200 e devolveu um id. Não provam entrega
 * no aparelho, não provam recebimento e não provam leitura — status de entrega
 * viria de webhook, que não escutamos. Em telas, relatório ou prompt, isto se
 * chama "aceito pelo provedor". Chamar de "entregue" seria trocar um nulo
 * honesto por um número errado, que é o pior dos dois mundos.
 *
 * `zaap_message_id` recebe o id da PRIMEIRA bolha porque a coluna tem índice
 * único (0053, a trava de idempotência do inbound) e o turno tem uma linha só;
 * os demais ids ficam em `metadata.entrega.ids`, sem restrição de unicidade.
 * Nunca gravamos a string "unknown" ali: além de mentir, a segunda ocorrência
 * violaria o índice e derrubaria o registro inteiro da mensagem.
 */
function registroDeEnvio(
  ids: Array<string | null>,
  /**
   * ⚠️ A ÂNCORA DO CHAMADOR ENTRA AQUI, e não por um spread ao lado.
   *
   * ⚠️ DEFEITO MEDIDO EM 08/09/2026 [PEND-182]. `registroDeEnvio` devolve
   * SEMPRE um `metadata`, e os dois `insert` de `ayla_messages` o espalhavam ao
   * lado de um `metadata` do chamador. Chave repetida em objeto literal não
   * funde: a última vence e a outra some inteira.
   *
   * As duas ordens existiam, e as duas perdiam:
   *   · em `enviarEPersistir`, `registroDeEnvio` vinha DEPOIS — então `pedido`,
   *     `proposta` e `plano_id` eram apagados. Desde 08/08/2026, quando
   *     `metadataMensagem` nasceu. A `lacuna` do Gate B seria a quarta, e só
   *     não entrou na conta porque o teste de integração dela é que encontrou
   *     o defeito.
   *   · na entrega do Plano, `plano_id` vinha DEPOIS — e sumia o registro de
   *     entrega.
   *
   * O tamanho do estrago, medido em produção no mesmo dia: das 3 mensagens
   * `rotina_proposta` já enviadas, ZERO tinham `proposta`; das 54
   * `clarificacao_identificacao`, ZERO tinham `pedido`. Num inventário de 1.861
   * mensagens só existiam duas chaves — `entrega` e um único `plano_id`, este
   * vindo justamente da escrita de ordem invertida.
   *
   * Nenhum dos dois falhava: o `insert` retornava sucesso com o campo errado
   * dentro. É exatamente o "pode falhar e mesmo assim parecer concluído" do §7.
   */
  ancora?: Record<string, unknown> | null,
): {
  zaap_message_id: string | null;
  metadata: Record<string, unknown>;
} {
  return {
    zaap_message_id: ids.find(Boolean) ?? null,
    metadata: {
      ...(ancora ?? {}),
      entrega: {
        canal: "z-api",
        // O nome do campo é o que ele prova. Não renomeie pra "entregue".
        aceito_pelo_provedor: ids.length > 0,
        aceito_em: new Date().toISOString(),
        bolhas: ids.length,
        ids,
      },
    },
  };
}

export async function enviarEPersistir(
  supabase: SupabaseClient,
  params: {
    family_account_id: string;
    membro_atipico_id: string | null;
    phone: string;
    texto: string;
    category: "proativa" | "reativa";
    tipo: AylaTipoProativa | AylaTipoReativa;
    /** Metadados opcionais que vão pro ayla_send_log.payload.meta (auditoria). */
    meta?: Record<string, unknown>;
    /**
     * Vai pro `ayla_messages.metadata` — estado que a PRÓXIMA mensagem precisa
     * ler. É onde a clarificação guarda o pedido que a originou, pra resposta
     * da mãe retomar o fluxo em vez de virar assunto novo.
     */
    metadataMensagem?: Record<string, unknown>;
    /** Janela segura do inbound; ausente em proativas e envios fora de turno. */
    controleTurno?: ControleTurno | null;
  },
): Promise<EnvioResultado> {
  if (
    params.category === "reativa" &&
    params.controleTurno &&
    !params.controleTurno.v2 &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: params.family_account_id,
      controle: params.controleTurno,
    }))
  ) {
    return { enviada: false, motivo: "turno_cedido_mensagem_mais_nova" };
  }

  // Idioma da família: todo texto proativo/template é gerado em PT; se a
  // família é es/en, traduz AQUI (choke point único) antes de enviar. PT não
  // passa pela tradução — zero custo/latência. A conversa reativa não usa esta
  // função (já sai no idioma de quem escreve).
  // Nome ausente deixa cicatriz ("Oi, 🌿", "Tô com você, ."). Vários textos
  // proativos são montados à mão aqui no orchestrator, fora do fill() dos
  // templates — então a limpeza mora também neste choke point.
  // CADENCIA — so proativa, e antes de qualquer coisa cara (traducao, envio).
  // Resposta a mae NUNCA passa por aqui: a trava le `category` e sai.
  // Ver lib/ayla/cadencia.ts pro caso real (08:00 + 08:01) e pra concorrencia.
  // ⚠️ A ARBITRAÇÃO VEM ANTES DA RESERVA — 05/09/2026, incidente Vanessa.
  //
  // A reserva resolve empate entre proativas; ela não resolve "duas iniciativas
  // diferentes no mesmo dia" nem "iniciativa no meio de um turno". E vale para
  // TODA proativa, inclusive as isentas de cadência: a isenção do `trial_d3`
  // existe para ele não ser adiado, não para ele falar por cima da conversa.
  //
  // `boas_vindas` fica de fora porque é a abertura da relação: ela não disputa
  // vaga com ninguém, e segurá-la seria começar a relação com silêncio.
  if (params.category === "proativa" && params.tipo !== "boas_vindas") {
    const portao = await podeIniciarConversa(supabase, {
      familyAccountId: params.family_account_id,
      tipo: params.tipo,
    });
    if (!portao.ok) {
      await logEvent({
        kind: "iniciativa_suprimida",
        severity: "info",
        family_account_id: params.family_account_id,
        message: portao.motivo,
        payload: { tipo: params.tipo, motivo: portao.motivo },
      }).catch(() => {});
      return { enviada: false, motivo: portao.motivo };
    }
  }

  let reservaId: string | null = null;
  if (params.category === "proativa" && !proativaIsentaDeCadencia(params.tipo)) {
    const reserva = await reservarEnvioProativo(supabase, {
      familyAccountId: params.family_account_id,
      tipo: params.tipo,
    });
    if (!reserva.ok) {
      await logEvent({
        kind: "ayla_proativa_bloqueada_por_cadencia",
        severity: "info",
        family_account_id: params.family_account_id,
        payload: { tipo: params.tipo, motivo: reserva.motivo },
      }).catch(() => {});
      return { enviada: false, motivo: reserva.motivo };
    }
    reservaId = reserva.reservaId || null;
  }

  let texto = limparNomeAusente(params.texto);
  const idioma = await idiomaDaFamilia(supabase, params.family_account_id);
  if (idioma !== "pt") texto = limparNomeAusente(await traduzirProativa(texto, idioma));

  if (
    params.category === "reativa" &&
    params.controleTurno?.v2 &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: params.family_account_id,
      controle: params.controleTurno,
      publicacao: {
        tipo: "texto",
        payload: {
          phone: params.phone,
          texto,
          tipo_resposta: params.tipo,
        },
      },
    }))
  ) {
    return { enviada: false, motivo: "turno_cedido_mensagem_mais_nova" };
  }
  if (!(await iniciarEnvioTurnoV2(supabase, params.controleTurno?.v2))) {
    return { enviada: false, motivo: "turno_cedido_antes_do_envio" };
  }

  let resultado: EnvioResultado;
  let providerResp: unknown = null;
  let erro: string | null = null;
  let erroEnvio: unknown = null;
  const idsBolhas: Array<string | null> = [];
  const inicioProvedor = Date.now();
  let aceitoEmMs: number | null = null;
  let provedorMs = 0;

  try {
    const r = await enviarTexto({ phoneE164: params.phone, texto });
    aceitoEmMs = Date.now();
    provedorMs = aceitoEmMs - inicioProvedor;
    providerResp = r.raw;
    idsBolhas.push(r.messageId);
    resultado = { enviada: true, messageId: r.messageId };
  } catch (e) {
    erroEnvio = e;
    erro = e instanceof Error ? e.message : "Falha desconhecida";
    resultado = { enviada: false, motivo: erro };
  }

  const resultadoV2: ResultadoEnvioTurnoV2 = resultado.enviada
    ? "enviada"
    : erroEnvio instanceof ErroEnvioZapi && erroEnvio.resultado === "rejeitado"
      ? "falhou"
      : "ambigua";
  await finalizarEnvioTurnoV2(supabase, params.controleTurno?.v2, resultadoV2, {
    providerMessageIds: idsBolhas,
    erroCodigo: resultado.enviada
      ? undefined
      : resultadoV2 === "falhou"
        ? "ZAPI_REJEITADO"
        : "ZAPI_RESULTADO_DESCONHECIDO",
    erroDetalhe: erro ?? undefined,
  });

  const inicioPersistencia = Date.now();

  // Auditoria. Com reserva, a linha JA existe (foi ela que garantiu a janela) —
  // atualiza. Sem reserva (reativa, isenta, ou banco fora), insere como antes.
  const auditoria = {
    family_account_id: params.family_account_id,
    template_key: params.tipo,
    payload: {
      phone: params.phone,
      texto,
      ...(params.meta ? { meta: params.meta } : {}),
    },
    resposta_provider: providerResp as Record<string, unknown> | null,
    status: resultado.enviada ? "enviada" : ("falha" as const),
    erro,
  };
  if (reservaId) {
    await supabase.from("ayla_send_log").update(auditoria).eq("id", reservaId);
  } else {
    await supabase.from("ayla_send_log").insert(auditoria);
  }

  // Mensagem (mesmo se falhou, pra deixar rastro)
  if (resultado.enviada) {
    const { data: mensagemGravada, error: mensagemErro } = await supabase
      .from("ayla_messages")
      .insert({
        family_account_id: params.family_account_id,
        membro_atipico_id: params.membro_atipico_id,
        direcao: "outbound",
        category: params.category,
        tipo: params.tipo,
        texto,
        enviada_em: new Date().toISOString(),
        ...registroDeEnvio(idsBolhas, params.metadataMensagem ?? null),
      })
      .select("id")
      .single();
    if (mensagemErro) {
      console.error("[ayla] envio aceito, mas ayla_messages falhou:", mensagemErro.message);
      await logServerError("ayla_mensagem_outbound_nao_persistiu", mensagemErro, {
        family_account_id: params.family_account_id,
        payload: { tipo: params.tipo, provider_message_id: resultado.messageId },
      }).catch(() => {});
    } else {
      resultado = {
        enviada: true,
        messageId: resultado.messageId,
        aylaMessageId: mensagemGravada.id as string,
      };
    }

    await supabase
      .from("ayla_preferences")
      .update({ ultima_mensagem_em: new Date().toISOString() })
      .eq("family_account_id", params.family_account_id);
  }

  if (resultado.enviada && aceitoEmMs !== null) {
    resultado = {
      ...resultado,
      metrica: {
        aceitoEmMs,
        provedorMs,
        persistenciaMs: Date.now() - inicioPersistencia,
      },
    };
  }

  return resultado;
}

/**
 * Publica a escolha que antecede a história. A reserva foi criada antes da
 * geração: se o estado não puder ser garantido, o orquestrador entrega a
 * história diretamente em vez de mostrar botões que depois não funcionariam.
 */
async function publicarOfertaObjetivoHistoria(
  supabase: SupabaseClient,
  params: {
    ofertaId: string;
    familyId: string;
    membroId: string | null;
    phone: string;
    mensagem: string;
    controleTurno?: ControleTurno | null;
  },
): Promise<EnvioResultado> {
  const botoes = OBJETIVOS_HISTORIA.map((objetivo) => ({
    id: idDoBotaoObjetivoHistoria(params.ofertaId, objetivo.chave),
    label: objetivo.label,
  }));
  if (
    params.controleTurno &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: params.familyId,
      controle: params.controleTurno,
      publicacao: {
        tipo: "botoes",
        payload: { phone: params.phone, mensagem: params.mensagem, botoes },
      },
    }))
  ) {
    return { enviada: false, motivo: "turno_cedido_mensagem_mais_nova" };
  }
  if (!(await iniciarEnvioTurnoV2(supabase, params.controleTurno?.v2))) {
    return { enviada: false, motivo: "turno_cedido_antes_do_envio" };
  }
  let provider: Awaited<ReturnType<typeof enviarListaBotoes>>;
  try {
    provider = await enviarListaBotoes({
      phoneE164: params.phone,
      mensagem: params.mensagem,
      botoes,
    });
    await finalizarEnvioTurnoV2(supabase, params.controleTurno?.v2, "enviada", {
      providerMessageIds: [provider.messageId],
    });
  } catch (erroBotao) {
    const resultadoV2: ResultadoEnvioTurnoV2 =
      erroBotao instanceof ErroEnvioZapi && erroBotao.resultado === "rejeitado"
        ? "falhou"
        : "ambigua";
    await finalizarEnvioTurnoV2(supabase, params.controleTurno?.v2, resultadoV2, {
      erroCodigo:
        resultadoV2 === "falhou" ? "ZAPI_REJEITADO" : "ZAPI_RESULTADO_DESCONHECIDO",
      erroDetalhe: erroBotao instanceof Error ? erroBotao.message : "erro",
    });
    await logEvent({
      kind: "historia_objetivo_fallback",
      severity: "warn",
      family_account_id: params.familyId,
      payload: {
        oferta_id: params.ofertaId,
        motivo: erroBotao instanceof Error ? erroBotao.message.slice(0, 180) : "erro",
      },
    }).catch(() => {});
    if (params.controleTurno?.v2 && resultadoV2 === "ambigua") {
      return { enviada: false, motivo: "envio_ambiguo_sem_reenvio" };
    }
    const fallback = await enviarEPersistir(supabase, {
      family_account_id: params.familyId,
      membro_atipico_id: params.membroId,
      phone: params.phone,
      texto: `${params.mensagem}\n\nSe os botões não aparecerem, responda *1*, *2*, *3* ou “escolhe você”.`,
      category: "reativa",
      tipo: "historia_objetivo_fallback",
      metadataMensagem: {
        historia_objetivo: {
          oferta_id: params.ofertaId,
          opcoes: OBJETIVOS_HISTORIA.map((o) => o.chave),
          canal: "texto",
        },
      },
      meta: { oferta_id: params.ofertaId, canal: "texto" },
      controleTurno: params.controleTurno,
    });
    if (!fallback.enviada) {
      await atualizarOfertaObjetivoHistoria(supabase, params.ofertaId, {
        status: "falhou",
        falha_codigo: "BOTAO_E_FALLBACK",
      }, "preparada").catch(() => false);
      return fallback;
    }
    await atualizarOfertaObjetivoHistoria(supabase, params.ofertaId, {
      status: "oferecida",
      canal: "texto",
      membro_atipico_id: params.membroId,
      provider_message_id: fallback.messageId,
      offer_message_id: fallback.aylaMessageId ?? null,
    }, "preparada");
    await logEvent({
      kind: "historia_objetivo_oferecido",
      severity: "info",
      family_account_id: params.familyId,
      persistir: true,
      payload: { oferta_id: params.ofertaId, canal: "texto" },
    });
    return fallback;
  }

  let offerMessageId: string | null = null;
  try {
    const { data: mensagem, error: mensagemErro } = await supabase
      .from("ayla_messages")
      .insert({
        family_account_id: params.familyId,
        membro_atipico_id: params.membroId,
        direcao: "outbound",
        category: "reativa",
        tipo: "historia_objetivo_oferta",
        texto: params.mensagem,
        enviada_em: new Date().toISOString(),
        ...registroDeEnvio([provider.messageId], {
          historia_objetivo: {
            oferta_id: params.ofertaId,
            opcoes: OBJETIVOS_HISTORIA.map((o) => o.chave),
            canal: "botao",
          },
        }),
      })
      .select("id")
      .single();
    if (mensagemErro) throw mensagemErro;
    offerMessageId = mensagem?.id ?? null;
  } catch (erroPersistencia) {
    // O provedor já aceitou: não se envia uma segunda bolha. A referência do
    // provedor ainda basta para validar o clique e o erro fica observável.
    await logServerError("historia_objetivo_oferta_nao_persistiu", erroPersistencia, {
      family_account_id: params.familyId,
      payload: { oferta_id: params.ofertaId },
    }).catch(() => {});
  }

  await atualizarOfertaObjetivoHistoria(supabase, params.ofertaId, {
    status: "oferecida",
    canal: "botao",
    membro_atipico_id: params.membroId,
    provider_message_id: provider.messageId,
    offer_message_id: offerMessageId,
  }, "preparada").catch(async (e) => {
    await logServerError("historia_objetivo_estado_nao_persistiu", e, {
      family_account_id: params.familyId,
      payload: { oferta_id: params.ofertaId, provider_message_id: provider.messageId },
    }).catch(() => {});
    return false;
  });
  await logEvent({
    kind: "historia_objetivo_oferecido",
    severity: "info",
    family_account_id: params.familyId,
    persistir: true,
    payload: { oferta_id: params.ofertaId, canal: "botao" },
  }).catch(() => {});
  return { enviada: true, messageId: provider.messageId, aylaMessageId: offerMessageId };
}

/**
 * Publica a SEGUNDA mensagem do turno. A reserva vem antes do provedor e seu ID
 * viaja no botão, eliminando a corrida "clique chegou antes do UPDATE".
 */
async function publicarOfertaAprofundamento(
  supabase: SupabaseClient,
  params: {
    familyId: string;
    membroId: string | null;
    sourceInboundId: string;
    sourceOutboundId: string;
    phone: string;
    opcoes: RamoAprofundamento[];
    controleTurno?: ControleTurno | null;
  },
): Promise<boolean> {
  if (
    params.controleTurno &&
    !params.controleTurno.v2 &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: params.familyId,
      controle: params.controleTurno,
    }))
  ) {
    return false;
  }
  const ofertaId = await criarOferta(supabase, params);
  const texto = textoDaOferta(params.opcoes);
  const botoes = escolhasDaOferta(params.opcoes).map((escolha) => ({
    id: idDoBotao(ofertaId, escolha),
    label: labelDaEscolha(escolha),
  }));
  if (
    params.controleTurno?.v2 &&
    !(await confirmarTurnoAindaAtual(supabase, {
      familyId: params.familyId,
      controle: params.controleTurno,
      publicacao: {
        tipo: "botoes",
        payload: { phone: params.phone, mensagem: texto, botoes },
      },
    }))
  ) {
    return false;
  }
  if (!(await iniciarEnvioTurnoV2(supabase, params.controleTurno?.v2))) return false;
  let provider: Awaited<ReturnType<typeof enviarListaBotoes>>;
  try {
    provider = await enviarListaBotoes({
      phoneE164: params.phone,
      mensagem: texto,
      botoes,
    });
    await finalizarEnvioTurnoV2(supabase, params.controleTurno?.v2, "enviada", {
      providerMessageIds: [provider.messageId],
    });
  } catch (erroBotao) {
    const resultadoV2: ResultadoEnvioTurnoV2 =
      erroBotao instanceof ErroEnvioZapi && erroBotao.resultado === "rejeitado"
        ? "falhou"
        : "ambigua";
    await finalizarEnvioTurnoV2(supabase, params.controleTurno?.v2, resultadoV2, {
      erroCodigo:
        resultadoV2 === "falhou" ? "ZAPI_REJEITADO" : "ZAPI_RESULTADO_DESCONHECIDO",
      erroDetalhe: erroBotao instanceof Error ? erroBotao.message : "erro",
    });
    // O fallback existe somente quando o provedor NÃO aceitou os botões.
    // Uma falha posterior de banco/telemetria não pode duplicar a oferta que
    // a família já recebeu no WhatsApp.
    await logEvent({
      kind: "aprofundamento_fallback",
      severity: "warn",
      family_account_id: params.familyId,
      payload: {
        oferta_id: ofertaId,
        motivo: erroBotao instanceof Error ? erroBotao.message.slice(0, 180) : "erro",
      },
    }).catch(() => {});
    if (params.controleTurno?.v2 && resultadoV2 === "ambigua") return false;
    const fallback = await enviarEPersistir(supabase, {
      family_account_id: params.familyId,
      membro_atipico_id: params.membroId,
      phone: params.phone,
      texto: textoDoFallback(params.opcoes),
      category: "reativa",
      tipo: "aprofundamento_fallback",
      metadataMensagem: {
        aprofundamento: { oferta_id: ofertaId, opcoes: params.opcoes, canal: "texto" },
      },
      meta: { oferta_id: ofertaId, opcoes: params.opcoes, canal: "texto" },
      controleTurno: params.controleTurno,
    });
    if (!fallback.enviada) {
      await atualizarOferta(supabase, ofertaId, {
        status: "falhou",
        falha_codigo: "BOTAO_E_FALLBACK",
      }, "preparada").catch(() => false);
      return false;
    }
    await atualizarOferta(supabase, ofertaId, {
      status: "oferecida",
      canal: "texto",
      provider_message_id: fallback.messageId,
      offer_message_id: fallback.aylaMessageId ?? null,
    }, "preparada");
    await logEvent({
      kind: "aprofundamento_oferecido",
      severity: "info",
      family_account_id: params.familyId,
      persistir: true,
      payload: { oferta_id: ofertaId, opcoes: params.opcoes, canal: "texto" },
    });
    return true;
  }

  let offerMessageId: string | null = null;
  try {
    const { data: mensagem, error: mensagemErro } = await supabase
      .from("ayla_messages")
      .insert({
        family_account_id: params.familyId,
        membro_atipico_id: params.membroId,
        direcao: "outbound",
        category: "reativa",
        tipo: "aprofundamento_oferta",
        texto,
        enviada_em: new Date().toISOString(),
        ...registroDeEnvio([provider.messageId], {
          aprofundamento: { oferta_id: ofertaId, opcoes: params.opcoes, canal: "botao" },
        }),
      })
      .select("id")
      .single();
    offerMessageId = mensagem?.id ?? null;
    if (mensagemErro) {
      await logServerError("aprofundamento_oferta_nao_persistiu", mensagemErro, {
        family_account_id: params.familyId,
        payload: { oferta_id: ofertaId },
      }).catch(() => {});
    }
  } catch (erroPersistencia) {
    await logServerError("aprofundamento_oferta_nao_persistiu", erroPersistencia, {
      family_account_id: params.familyId,
      payload: { oferta_id: ofertaId },
    }).catch(() => {});
  }

  try {
    // Não exige status "preparada": um clique ultrarrápido pode já ter
    // reivindicado a oferta, e nunca devemos rebaixar "escolhida".
    await atualizarOferta(
      supabase,
      ofertaId,
      {
        status: "oferecida",
        canal: "botao",
        provider_message_id: provider.messageId,
        offer_message_id: offerMessageId,
      },
      "preparada",
    );
  } catch (erroEstado) {
    await logServerError("aprofundamento_oferta_estado_nao_persistiu", erroEstado, {
      family_account_id: params.familyId,
      payload: { oferta_id: ofertaId, provider_message_id: provider.messageId },
    }).catch(() => {});
  }

  await logEvent({
    kind: "aprofundamento_oferecido",
    severity: "info",
    family_account_id: params.familyId,
    persistir: true,
    payload: { oferta_id: ofertaId, opcoes: params.opcoes, canal: "botao" },
  }).catch(() => {});
  return true;
}

/** Idioma da família (pt/es/en) por id — pra traduzir as proativas no envio. */
async function idiomaDaFamilia(
  supabase: SupabaseClient,
  familyAccountId: string,
): Promise<"pt" | "es" | "en"> {
  try {
    const { data } = await supabase
      .from("family_accounts")
      .select("idioma")
      .eq("id", familyAccountId)
      .maybeSingle();
    const v = data?.idioma as string | undefined;
    return v === "es" || v === "en" ? v : "pt";
  } catch {
    return "pt";
  }
}

/**
 * Idioma da família (pt/es/en) pelo telefone do WhatsApp — usado no webhook
 * pra dar a dica de idioma certa ao Whisper ANTES de transcrever o áudio.
 * Casa pela chave normalizada (mesmo critério de processInbound).
 */
export async function idiomaPorTelefone(
  supabase: SupabaseClient,
  phoneE164: string,
): Promise<"pt" | "es" | "en"> {
  try {
    const chave = chaveTelefoneBR(phoneE164);
    const { data } = await supabase
      .from("family_accounts")
      .select("whatsapp_e164, idioma")
      .not("whatsapp_e164", "is", null);
    const f = (data ?? []).find(
      (r) => chaveTelefoneBR(r.whatsapp_e164 as string) === chave,
    );
    const v = f?.idioma as string | undefined;
    return v === "es" || v === "en" ? v : "pt";
  } catch {
    return "pt";
  }
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** Resumo curto do Kolo Vivo do membro pra ancorar a voz da Ayla. */
async function carregarKoloVivoResumo(
  supabase: SupabaseClient,
  membroId: string | null,
): Promise<string> {
  if (!membroId) return "";
  const { data } = await supabase
    .from("perfil_vivo_membro")
    .select("essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras")
    .eq("membro_atipico_id", membroId)
    .maybeSingle();
  if (!data) return "";
  const row = data as Record<string, unknown>;
  const labels: Record<string, string> = {
    essencial: "O essencial",
    como_e: "Como é / interesses",
    corpo_rotina: "Corpo e rotina",
    desafios_regulacao: "Desafios e regulação",
    sensorial: "Sensorial",
  };
  const linhas: string[] = [];
  for (const [campo, label] of Object.entries(labels)) {
    const resumo = resumoCampoKV(row[campo]);
    if (resumo) linhas.push(`${label}: ${resumo}`);
  }
  // Domínios novos vivem em categorias_extras (onboarding distribui desafios
  // por tema; rotina/etc. também ficam aqui). Sem isso a Ayla "não sabe".
  const extras = row.categorias_extras as Record<string, unknown> | null;
  if (extras && typeof extras === "object") {
    // TEMAS é a fonte única. O mapa manual daqui tinha 9 das 15 chaves: a
    // família marcava "escola" ou "aprendizado" no cadastro, o onboarding
    // gravava, e a Ayla no WhatsApp não lia. Agora lê tudo que existe.
    for (const t of TEMAS) {
      if (t.storage !== "extras") continue;
      const resumo = resumoCampoKV(extras[t.chave]);
      if (resumo) linhas.push(`${t.rotulo}: ${resumo}`);
    }
  }
  return linhas.join("\n");
}

/**
 * Últimas perguntas que a mãe fez nas Estratégias (in-app), pra a Ayla
 * mostrar que acompanha os dois canais — não só o WhatsApp.
 */
/**
 * Os últimos títulos de Estratégia — servem pra Ayla não repetir o que já
 * entregou.
 *
 * ⚠️ É dado de UMA criança, não da família: uma Estratégia é gerada para um
 * membro, e `conversas.membro_atipico_id` guarda qual. Sem o recorte, a Ayla
 * evitava repetir pra Manu um plano que tinha dado pro Mario — e o título do
 * irmão entrava no prompt como se fosse coisa dela.
 *
 * O recorte vai na CONSULTA, não depois: com `.limit(3)` antes do filtro, três
 * planos recentes do irmão apagariam as Estratégias da criança da vez.
 * Registro antigo sem membro continua entrando — ver `membro-escopo.ts`.
 */
/**
 * O QUE A FAMÍLIA JÁ CONTOU — e por que a lista do que FALTA saiu daqui.
 *
 * ⚠️ ESTA FUNÇÃO FAZIA TRÊS COISAS, e só uma estava errada. Ela devolvia (a) os
 * desafios que a família marcou no cadastro, (b) o que já existe no perfil e
 * (c) **"AINDA FALTA (pergunte só se vier a propósito): …"** — a lista
 * indiscriminada de campos vazios.
 *
 * (c) era o padrão que o Gate B veio desfazer: campo vazio virando pergunta. E
 * era a única rota de investigação por formulário ainda ALCANÇÁVEL, porque
 * bastava o caminho oficial falhar para este fallback assumir. Saiu.
 *
 * (a) e (b) FICAM, e o motivo é o oposto: elas existem justamente para a Ayla
 * NÃO re-perguntar o que a família já contou. Foi o caso Maria Iasmin — a lista
 * de `desafios_onboarding` só era lida no `[0]`, e o resto do que ela contou no
 * cadastro nunca chegava à conversa.
 *
 * ⚠️ Eu removi a função inteira primeiro, e três testes pegaram. Estavam certos:
 * apagar (a) para matar (c) teria trocado um defeito por outro pior.
 */
async function carregarOQueAFamiliaJaContou(
  supabase: SupabaseClient,
  membroId: string | null,
): Promise<string> {
  if (!membroId) return "";
  try {
    const { data } = await supabase
      .from("perfil_vivo_membro")
      .select("essencial, como_e, corpo_rotina, desafios_regulacao, sensorial, categorias_extras")
      .eq("membro_atipico_id", membroId)
      .maybeSingle();
    const linha = (data ?? {}) as Record<string, unknown>;
    const extras = (linha.categorias_extras ?? {}) as Record<string, unknown>;
    const preenchidos: string[] = [];
    for (const campo of MEMBRO_CAMPOS_TODOS) {
      const v = membroCampoStorage(campo) === "toplevel" ? linha[campo] : extras[campo];
      if (temConteudo(v)) preenchidos.push(MEMBRO_CAMPO_LABEL[campo] ?? campo);
    }
    const partes: string[] = [];

    // OS DESAFIOS QUE A FAMÍLIA MARCOU NO CADASTRO — a lista INTEIRA.
    // Antes, `desafios_onboarding` só era lido no [0], e só pra escolher a
    // template de boas-vindas: o resto do que ela contou no cadastro nunca
    // chegava à conversa. A Ayla re-perguntava o que já sabia.
    //
    // Isto é RELATO da família, não diagnóstico e não conclusão da Ayla — o
    // rótulo abaixo diz isso ao modelo, porque a fronteira diagnóstica vale
    // igual: saber que a mãe marcou "sono" não autoriza afirmar nada.
    const desafios = Array.isArray(extras.desafios_onboarding)
      ? (extras.desafios_onboarding as unknown[]).map(String).filter(Boolean)
      : [];
    if (desafios.length) {
      partes.push(
        `NO CADASTRO A FAMÍLIA MARCOU estes desafios (relato dela, NÃO diagnóstico e NÃO conclusão sua): ${desafios.join(", ")} — use pra entender o contexto e pra NÃO re-perguntar; não force o assunto se ela trouxe outro`,
      );
    }

    if (preenchidos.length) partes.push(`JÁ TEM no perfil: ${preenchidos.join(", ")}`);
    // ⚠️ A LISTA DO QUE FALTA NÃO VOLTA. Ver o cabeçalho: era investigação por
    // formulário, e a decisão de o que perguntar é do Gate B.
    return partes.join(". ");
  } catch {
    return "";
  }
}

async function carregarEstrategiasRecentes(
  supabase: SupabaseClient,
  familyId: string,
  membroAtipicoId?: string | null,
): Promise<string[]> {
  let q = supabase
    .from("conversas")
    .select("titulo, created_at")
    .eq("family_account_id", familyId);
  if (membroAtipicoId) {
    q = q.or(`membro_atipico_id.eq.${membroAtipicoId},membro_atipico_id.is.null`);
  }
  const { data } = await q
    .order("created_at", { ascending: false })
    .limit(3);
  return (data ?? [])
    .map((c) => (typeof c.titulo === "string" ? c.titulo.trim() : ""))
    .filter((t) => t.length > 0);
}

/**
 * Extrai o texto legível de um campo jsonb do Kolo Vivo. Os campos guardam
 * formas diferentes: { texto } (livre), { interesses: [] } e
 * { desafios_iniciais: [] } (onboarding), { conquista_inicial } (essencial).
 * Antes líamos só `.texto` — por isso a Ayla "não sabia" interesses/desafios.
 */
function resumoCampoKV(json: unknown): string {
  if (!json || typeof json !== "object") return "";
  const o = json as Record<string, unknown>;
  const partes: string[] = [];
  if (typeof o.texto === "string" && o.texto.trim()) partes.push(o.texto.trim());
  for (const k of ["interesses", "desafios_iniciais"]) {
    const v = o[k];
    if (Array.isArray(v)) {
      const itens = v.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
      if (itens.length) partes.push(itens.join(", "));
    }
  }
  if (typeof o.conquista_inicial === "string" && o.conquista_inicial.trim()) {
    partes.push(o.conquista_inicial.trim());
  }
  return partes.join(" · ");
}

/** Últimos turnos da conversa (pra Ayla não soar amnésica), sem a msg atual. */
/**
 * As duas últimas falas — o carregador do TEMA ATIVO entre uma mensagem e a
 * seguinte. Sem isso o classificador trata cada mensagem isoladamente e "e de
 * manhã?" vira tema nenhum, logo depois da mãe ter escolhido alimentação.
 */
async function ultimasFalas(
  supabase: SupabaseClient,
  familyId: string,
  mensagemAtual: string,
  brutoDoTurno?: LinhaDeHistorico[],
): Promise<{ ultimaMae: string | null; ultimaAyla: string | null }> {
  try {
    const h = await carregarHistorico(supabase, familyId, mensagemAtual, null, undefined, brutoDoTurno);
    return {
      ultimaMae: [...h].reverse().find((t) => t.de === "mae")?.texto ?? null,
      ultimaAyla: [...h].reverse().find((t) => t.de === "ayla")?.texto ?? null,
    };
  } catch {
    return { ultimaMae: null, ultimaAyla: null };
  }
}

/**
 * Os desafios que a família marcou no cadastro. São as chaves de TEMAS — é daí
 * que o tema ativo costuma nascer na primeira conversa, porque a introdução
 * oferece exatamente esses e a mãe escolhe um.
 */
async function carregarDesafiosOnboarding(
  supabase: SupabaseClient,
  membroId: string | null,
): Promise<string[]> {
  if (!membroId) return [];
  try {
    const { data } = await supabase
      .from("perfil_vivo_membro")
      .select("categorias_extras")
      .eq("membro_atipico_id", membroId)
      .maybeSingle();
    const extras = data?.categorias_extras as { desafios_onboarding?: string[] } | null;
    return (extras?.desafios_onboarding ?? []).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * O HISTÓRICO, COM DE QUEM É CADA FALA.
 *
 * ⚠️ POR QUE `sobre` EXISTE (07/08/2026, conversa real): a mãe contou que o
 * MARIO presta mais atenção com algo nas mãos, depois escreveu "A Manu começa a
 * lição mas 5 min depois já quer fazer outra coisa" — e a Ayla respondeu sobre
 * a Manu dizendo "como ela já mostrou que se concentra melhor quando as mãos
 * estão ocupadas".
 *
 * A causa não era o modelo. Esta função selecionava `direcao, texto` e mais
 * nada: o histórico chegava como um fluxo único, sem dizer de qual filho era
 * cada frase, com `nomeMembro` = Manu no prompt. Tudo que a mãe tinha dito
 * virava, para o modelo, informação sobre a criança da vez.
 *
 * A coluna `membro_atipico_id` já existia em `ayla_messages`. Só não era lida.
 */
type LinhaDeHistorico = {
  direcao: string;
  texto: string | null;
  created_at: string;
  tipo: string | null;
  membro_atipico_id?: string | null;
};

/**
 * A CONSULTA, sozinha — as 9 últimas falas da família.
 *
 * ⚠️ SEPARADA DE `carregarHistorico` (13/08/2026, PEND-064) porque MEDIMOS que
 * ela rodava TRÊS VEZES no mesmo turno, idêntica: uma dentro de `ultimasFalas`
 * (para o classificador de intenção), uma para o parser e uma nos loaders
 * paralelos. A consulta não usa `membroFocoId` nem `nomePorMembro` — esses só
 * entram na formatação —, então as três traziam exatamente as mesmas linhas.
 *
 * A ~400 ms por ida ao banco, eram ~800 ms jogados fora em todo turno.
 */
async function lerHistoricoBruto(
  supabase: SupabaseClient,
  familyId: string,
): Promise<LinhaDeHistorico[]> {
  const { data } = await supabase
    .from("ayla_messages")
    .select("direcao, texto, created_at, tipo, membro_atipico_id")
    .eq("family_account_id", familyId)
    .order("created_at", { ascending: false })
    .limit(9);
  return (data ?? []) as LinhaDeHistorico[];
}

async function carregarHistorico(
  supabase: SupabaseClient,
  familyId: string,
  mensagemAtual: string,
  membroFocoId?: string | null,
  nomePorMembro?: Map<string, string>,
  // `membro_atipico_id` volta em cada turno pra que quem ESCREVE fato possa
  // recortar depois, com o membro já resolvido — ver `extrairESalvarEventos`.
  /**
   * As linhas cruas já lidas NESTE TURNO, para não repetir a consulta.
   *
   * ⚠️ ESCOPO É TUDO. Isto não é cache: é um valor que o turno já tem na mão e
   * passa adiante. Nasce e morre dentro de UMA execução de `processInbound`,
   * amarrado a UM `family_account_id` — nunca um mapa global, que é como
   * contexto de uma família vaza para outra.
   */
  brutoDoTurno?: LinhaDeHistorico[],
): Promise<
  Array<{ de: "mae" | "ayla"; texto: string; sobre?: string; membro_atipico_id: string | null }>
> {
  const data = brutoDoTurno ?? (await lerHistoricoBruto(supabase, familyId));
  const turnos = (data ?? [])
    .reverse()
    .filter((m) => typeof m.texto === "string" && m.texto.trim())
    .map((m) => {
      const id = (m as { membro_atipico_id?: string | null }).membro_atipico_id ?? null;
      // Só marca quando o turno é sobre OUTRA criança. Marcar o membro da vez
      // em toda linha viraria ruído e ensinaria o modelo a repetir o nome.
      const sobre =
        id && membroFocoId && id !== membroFocoId ? nomePorMembro?.get(id) : undefined;
      return {
        de: (m.direcao === "inbound" ? "mae" : "ayla") as "mae" | "ayla",
        texto: m.texto as string,
        membro_atipico_id: id,
        ...(sobre ? { sobre } : {}),
      };
    });
  // Remove a própria mensagem recém-inserida do fim, pra não duplicar.
  if (turnos.length > 0) {
    const ultimo = turnos[turnos.length - 1];
    if (ultimo.de === "mae" && ultimo.texto.trim() === mensagemAtual.trim()) {
      turnos.pop();
    }
  }
  return turnos.slice(-6);
}
