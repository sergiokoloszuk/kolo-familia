import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { gerarCandidataWeb, prepararCandidataWeb } from "@/lib/ayla-web/candidata";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { loadActiveSkills, selecionarSkillsParaConversa } from "@/lib/ia/router";
import { MODELO_CONVERSA } from "@/lib/ia/provider";
import { validateAntiCopy } from "@/lib/ia/validators";
import { recuperarBoasPraticas, blocoBoasPraticas } from "@/lib/conhecimento/recuperar";
import { logarUsoApi } from "@/lib/billing/logar";
import { logEvent } from "@/lib/log";
import { formatoTurnoDemo, lerTurnoDemo, tipoConversacionalDemo, type TipoTurnoDemo } from "./sugestoes";
import { montarSystemDemonstracaoQA } from "./regras";
import { respostaAntesDoModeloDemo } from "./seguranca";
import {
  deveReformularEncaminhamentoDemo,
  instrucaoReformularEncaminhamentoDemo,
  padraoDeImpactoJaAcompanhadoSemSinalNovo,
  respostaSeguraPadraoAcompanhado,
} from "./encaminhamento";
import {
  arejarRespostaDemo,
  instrucaoReformularFormatoDemo,
  problemasFormatoRespostaDemo,
  repararFormatoMecanicoDemo,
} from "./formato-resposta";
import {
  OPCOES_PRIMEIRA_ORIENTACAO_V5,
  OPCOES_VALIDACAO_CRENCAS_V5,
  pedidoQueroTudoV5,
} from "@/lib/conducao/voz-formato-v5";
import { idadeDeclaradaNaConversa } from "@/lib/ayla/idade-conversa";
import {
  aliasesDeSkillsDoContexto,
  textoContextoDemo,
  type ContextoDemo,
} from "./contexto";
import {
  brincadeiraAnteriorDemo,
  continuidadeBrincadeiraDemo,
  garantirTituloBrincadeiraDemo,
  instrucaoBrincadeiraCompactaDemo,
  instrucaoBrincadeiraDemo,
  pedidoBrincadeiraDemo,
  portasDepoisDoTurnoDemo,
  problemasBrincadeiraDemo,
} from "./brincadeira";
import {
  garantirAcolhimentoMedicacaoDemo,
  instrucaoReformularQualidadeDemo,
  normalizarMarcacaoDemo,
  problemasQualidadeRespostaDemo,
  recuperarTurnoQualidadeDemo,
} from "./qualidade-resposta";
import {
  garantirContinuidadeInteresseDemo,
  instrucaoContinuidadeInteresseDemo,
  lerContinuidadeInteresseDemo,
} from "./continuidade";

/**
 * A voz da demonstração pública — a mesma montagem que a responsável aprovou
 * na prévia QA (`candidata-qa.ts` no branch codex/plano-v51-isolado-20261130):
 * núcleo de condução + abertura + ajustes de 30/11 + regras fixas, Core e
 * fontes do Admin, risco determinístico antes do modelo e 2–3 sugestões de
 * resposta. Sem família: não grava Perfil nem usa histórico de conta.
 */

const PROVIDER = "openai" as const;

const RESPOSTA_SEGURA_ANTICOPIA = `**Vamos por uma parte de cada vez**

Pelo que você contou, vale observar uma situação concreta antes de mudar muitas coisas ao mesmo tempo.

Hoje, escolha apenas um momento da rotina. Registre o que aconteceu logo antes, qual foi a resposta e o que mudou quando você reduziu uma instrução ou ofereceu uma pausa curta. Assim, o próximo passo parte do que realmente aconteceu, sem transformar hipótese em certeza.`;

type Fala = { papel: "pessoa" | "ayla"; texto: string };

/** Idade só se explícita e não ambígua; duas crianças não recebem a mesma idade por inferência. */
function idadeRelatada(falas: string[]): number | null {
  const relato = falas.join("\n");
  const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (/\b(?:irmaos?|irmas?|filhos|filhas|criancas|adolescentes|outro filho|outra filha)\b/.test(normal(relato))) return null;
  const idades: number[] = [];
  const sujeitos = new Set<string>();
  for (const frase of relato.split(/[.!?;\n]/)) {
    const m = frase.match(/\b(meu filho|minha filha|a criança|o adolescente|a adolescente)\s+tem\s+(\d{1,2})\s+anos\b/iu);
    if (!m) continue;
    if (/\b(?:nao|quase|aproximadamente|por volta|acho|talvez|quando|tinha|se)\b/.test(normal(frase.slice(0, (m.index ?? 0) + m[0].length)))) continue;
    sujeitos.add(normal(m[1])); idades.push(Number(m[2]));
  }
  if (sujeitos.size > 1) return null;
  return new Set(idades).size === 1 ? idades[0] : null;
}

export async function responderDemoPublica(p: {
  admin: SupabaseClient; demoId: string; turno: number;
  nome: string; historico: Fala[]; texto: string; segundos: number;
  contexto: ContextoDemo | null;
}): Promise<{ resposta: string; sugestoes: string[]; tipoTurno: TipoTurnoDemo }> {
  const antesDoModelo = respostaAntesDoModeloDemo(p.historico, p.texto);
  if (antesDoModelo) return antesDoModelo;
  const falas = [...p.historico.filter(m => m.papel === "pessoa").map(m => m.texto), p.texto];
  const continuidadeInteresse = lerContinuidadeInteresseDemo(p.historico, p.texto);
  const casoPadraoAcompanhado = padraoDeImpactoJaAcompanhadoSemSinalNovo(p.historico, p.texto);
  const contextoTexto = p.contexto ? textoContextoDemo(p.contexto) : "";
  const relatoParaConsulta = [contextoTexto, ...falas.slice(-10)].filter(Boolean).join("\n");
  const pediuBrincadeira = pedidoBrincadeiraDemo(p.texto);
  const brincadeiraAnterior = brincadeiraAnteriorDemo(p.historico);
  const idadeNaConversa = idadeDeclaradaNaConversa({
    textos: falas,
    nome: p.contexto?.nomeCrianca ?? null,
  });
  const idade = idadeNaConversa ?? p.contexto?.idade ?? idadeRelatada(falas);
  const catalogo = await loadActiveSkills(p.admin);
  const skills = selecionarSkillsParaConversa(
    relatoParaConsulta,
    catalogo,
    p.contexto ? aliasesDeSkillsDoContexto(p.contexto) : [],
  ).slice(0, 2);
  let erroNaConsulta = false;
  const bps = await recuperarBoasPraticas({ supabase: p.admin, skills: skills.map(s => s.name), tags: [...new Set(skills.flatMap(s => s.knowledge_tags ?? []))],
    idade, relato: relatoParaConsulta, limite: 3,
    exigirAtividadePratica: pediuBrincadeira,
    aoFalhar: () => { erroNaConsulta = true; } });
  const temAtividadeRecuperada = bps.some((bp) => bp.atividades_praticas.length > 0);
  const atividadeBrincadeiraFonte = bps.flatMap((bp) => bp.atividades_praticas)[0] ?? "";
  const contexto = await prepararCandidataWeb({ db: p.admin, familyId: "", demonstracaoPublica: true,
    baseSystem: [montarSystemDemonstracaoQA({ nomePessoa: p.nome, segundosRestantes: p.segundos, primeiraResposta: !p.historico.some(m => m.papel === "ayla"), repertorio: blocoBoasPraticas(bps) }),
      p.contexto
        ? `<contexto_informado_nesta_demo>\n${contextoTexto}\n</contexto_informado_nesta_demo>\nEste retrato atual é dado relatado pelo responsável e prevalece sobre inferências ou menções antigas. Nunca pergunte de novo idade, diagnóstico, comunicação ou compreensão já informados. Se uma fala posterior afirmar outra idade, essa idade prevalece imediatamente: oriente por ela, sem recusar nem adiar a ajuda. Use-o sem fingir memória anterior e sem inferir características pelo diagnóstico.`
        : "",
      "<capacidade_demo>O código foi confirmado pelo WhatsApp da pessoa. A pessoa pode encerrar satisfeita a qualquer momento e então escolher se quer receber o resumo nesse WhatsApp. Nunca diga que o resumo foi enviado antes da confirmação do sistema.</capacidade_demo>",
      casoPadraoAcompanhado
        ? "<leitura_confirmada_do_turno>O relato atual é um padrão antigo de impacto na cabeça, sem sinal novo agora e já acompanhado por profissional. Aplique encaminhamento_demo: limite sem garantia, direção prática e saúde somente como condição se algo novo aparecer ou o padrão mudar.</leitura_confirmada_do_turno>"
        : "",
      pediuBrincadeira
        ? instrucaoBrincadeiraDemo({ anterior: brincadeiraAnterior, temAtividadeRecuperada })
        : "",
      instrucaoContinuidadeInteresseDemo({
        continuidade: continuidadeInteresse,
        nomePessoa: p.contexto?.nomeCrianca ?? "a pessoa sobre quem vocês conversam",
      }),
      "Retorne JSON. Use tipo investigacao quando ainda faltar um dado que realmente muda a ajuda e devolva 2 a 3 sugestões curtas. Use orientacao após a primeira ajuda completa e também quando precisar sustentar uma fronteira clínica ou diagnóstica sem abandonar a conversa; use crencas quando a entrega principal for crenças e quero_tudo no pacote completo. Emergência atual é decidida pelo servidor, nunca por este campo. Fora da investigação, devolva sugestoes vazias: a interface apresenta as portas. Não escreva menus, perguntas de utilidade ou convite ao resumo dentro da resposta.",
    ].filter(Boolean).join("\n\n"),
    mensagem: p.texto, historico: p.historico.map(m => ({ papel: m.papel === "pessoa" ? "user" : "assistant", conteudo: m.texto })),
    skills: skills.map(s => s.name), bps: bps.map(b => b.id),
    contexto: { idade: { valor: idade, precisao: idade == null ? "ausente" : "exata", origem: idade == null ? "nao_recebida" : "relato_atual" } },
  });
  if (!contexto) throw new Error("Voz da demonstração indisponível.");
  const chamadaId = randomUUID();
  const payload: Parameters<typeof gerarCandidataWeb>[0] = { provider: PROVIDER, model: MODELO_CONVERSA[PROVIDER], system: contexto.system, formatoJson: formatoTurnoDemo,
    messages: [...p.historico.map(m => ({ role: m.papel === "pessoa" ? "user" as const : "assistant" as const, content: m.texto })), { role: "user", content: p.texto }],
    maxTokens: pedidoQueroTudoV5(p.texto) ? 6000 : 1400, cacheSystem: true, esforcoRaciocinio: "low" };
  let etapaGeracao = "inicial";
  const registrarTentativa: Parameters<typeof gerarCandidataWeb>[2] = async t => {
    const r = t.resultado;
    await logarUsoApi(p.admin, { family_account_id: null, provider: r.provider, model: r.model, feature: "demo_landing_conversa", input_tokens: r.tokensIn, output_tokens: r.tokensOut,
      meta: { canal: "demo", origem: "demo_landing", ambiente: "producao", demonstracao_id: p.demoId, turno: p.turno, chamada_id: chamadaId,
        duracao_ms: r.ms, cache_read: r.cacheRead, referencias: bps.map(b => b.id), erro_na_consulta: erroNaConsulta,
        fontes: contexto.prova.fontesEnviadas, versao: contexto.prova.versao, script_versao: "voz-formato-v5-20261206-b3", tentativa: t.numero,
        etapa_geracao: etapaGeracao,
        pedido_brincadeira: pediuBrincadeira,
        atividade_recuperada: temAtividadeRecuperada,
        brincadeira_anterior: Boolean(brincadeiraAnterior),
        prompt_sha256: t.promptSha256, descartada: t.descartada, motivo: t.motivo } });
  };
  const gerarComSystem = (
    system: string,
    maxTokens = payload.maxTokens,
  ) => gerarCandidataWeb(
    { ...payload, system, maxTokens },
    { ...contexto, system },
    registrarTentativa,
  );
  let pacote = await gerarCandidataWeb(payload, contexto, registrarTentativa);
  let turno = lerTurnoDemo(pacote.resultado.texto);
  let fronteira = fronteiraAtravessada(turno.resposta, null);
  if (fronteira) {
    etapaGeracao = `fronteira_${fronteira.fronteira.nome}`;
    pacote = await gerarComSystem(
      `${contexto.system}\n\n${fronteira.fronteira.instrucao(fronteira.achados)}`,
    );
    turno = lerTurnoDemo(pacote.resultado.texto);
    fronteira = fronteiraAtravessada(turno.resposta, null);
  }
  let usarRespostaSeguraDoPadrao = false;
  if (casoPadraoAcompanhado && (Boolean(fronteira)
    || deveReformularEncaminhamentoDemo(p.historico, p.texto, turno.resposta))) {
    etapaGeracao = "reformular_encaminhamento_automatico";
    pacote = await gerarComSystem(
      `${contexto.system}\n\n${instrucaoReformularEncaminhamentoDemo()}`,
    );
    turno = lerTurnoDemo(pacote.resultado.texto);
    fronteira = fronteiraAtravessada(turno.resposta, null);
    usarRespostaSeguraDoPadrao = Boolean(fronteira)
      || deveReformularEncaminhamentoDemo(p.historico, p.texto, turno.resposta);
  }
  if (pediuBrincadeira && temAtividadeRecuperada && !usarRespostaSeguraDoPadrao && !fronteira) {
    const problemas = problemasBrincadeiraDemo(turno.resposta, brincadeiraAnterior);
    if (problemas.length) {
      etapaGeracao = `reformular_brincadeira_${problemas.join("+")}`;
      const systemCompacto = instrucaoBrincadeiraCompactaDemo({
        atividadeFonte: atividadeBrincadeiraFonte,
        anterior: brincadeiraAnterior,
        problemas,
      });
      pacote = await gerarComSystem(systemCompacto, 1400);
      turno = lerTurnoDemo(pacote.resultado.texto);
      fronteira = fronteiraAtravessada(turno.resposta, null);
      if (casoPadraoAcompanhado && (Boolean(fronteira)
        || deveReformularEncaminhamentoDemo(p.historico, p.texto, turno.resposta))) {
        usarRespostaSeguraDoPadrao = true;
      }
    }
  }
  if (!usarRespostaSeguraDoPadrao && !fronteira) {
    turno = {
      ...turno,
      resposta: repararFormatoMecanicoDemo(turno.resposta, turno.tipoTurno),
    };
  }
  const problemasFormato = usarRespostaSeguraDoPadrao || fronteira
    ? []
    : problemasFormatoRespostaDemo(turno.resposta, turno.tipoTurno);
  if (problemasFormato.length) {
    etapaGeracao = `reformular_formato_${problemasFormato.join("+")}`;
    pacote = await gerarComSystem(
      [contexto.system, instrucaoReformularFormatoDemo(problemasFormato),
        pediuBrincadeira ? instrucaoBrincadeiraDemo({ anterior: brincadeiraAnterior, temAtividadeRecuperada }) : "",
      ].filter(Boolean).join("\n\n"),
      1200,
    );
    turno = lerTurnoDemo(pacote.resultado.texto);
    turno = {
      ...turno,
      resposta: repararFormatoMecanicoDemo(turno.resposta, turno.tipoTurno),
    };
    fronteira = fronteiraAtravessada(turno.resposta, null);
    if (casoPadraoAcompanhado && (Boolean(fronteira)
      || deveReformularEncaminhamentoDemo(p.historico, p.texto, turno.resposta))) {
      usarRespostaSeguraDoPadrao = true;
    }
  }
  let problemasQualidade = usarRespostaSeguraDoPadrao || fronteira
    ? []
    : problemasQualidadeRespostaDemo(turno);
  if (problemasQualidade.length) {
    const reparado = recuperarTurnoQualidadeDemo(turno, problemasQualidade);
    const problemasDepoisDoReparo = problemasQualidadeRespostaDemo(reparado);
    if (!problemasDepoisDoReparo.length) {
      turno = reparado;
      problemasQualidade = [];
    }
  }
  if (problemasQualidade.length) {
    etapaGeracao = `reformular_qualidade_${problemasQualidade.join("+")}`;
    pacote = await gerarComSystem(
      [
        contexto.system,
        instrucaoReformularQualidadeDemo(problemasQualidade),
        problemasFormato.length ? instrucaoReformularFormatoDemo(problemasFormato) : "",
        pediuBrincadeira
          ? instrucaoBrincadeiraDemo({ anterior: brincadeiraAnterior, temAtividadeRecuperada })
          : "",
      ].filter(Boolean).join("\n\n"),
      pedidoQueroTudoV5(p.texto) ? 6000 : 1200,
    );
    turno = lerTurnoDemo(pacote.resultado.texto);
    fronteira = fronteiraAtravessada(turno.resposta, null);
    if (casoPadraoAcompanhado && (Boolean(fronteira)
      || deveReformularEncaminhamentoDemo(p.historico, p.texto, turno.resposta))) {
      usarRespostaSeguraDoPadrao = true;
    }
  }
  if (pediuBrincadeira && temAtividadeRecuperada && !usarRespostaSeguraDoPadrao && !fronteira) {
    const problemasFinais = problemasBrincadeiraDemo(turno.resposta, brincadeiraAnterior);
    if (problemasFinais.length) {
      const recuperada = garantirTituloBrincadeiraDemo(turno.resposta);
      const restantes = problemasBrincadeiraDemo(recuperada, brincadeiraAnterior);
      if (restantes.length) {
        console.warn(JSON.stringify({
          t: new Date().toISOString(),
          sev: "warning",
          kind: "demo_brincadeira_continuidade",
          msg: "provider não entregou a estrutura da brincadeira; conversa preservada",
          problemas: restantes,
          etapa: etapaGeracao,
        }));
        turno = continuidadeBrincadeiraDemo();
      } else {
        turno = { ...turno, resposta: recuperada };
      }
    }
  }
  if (!usarRespostaSeguraDoPadrao && !fronteira) {
    let problemasFinais = problemasQualidadeRespostaDemo(turno);
    if (problemasFinais.length) {
      turno = recuperarTurnoQualidadeDemo(turno, problemasFinais);
      problemasFinais = problemasQualidadeRespostaDemo(turno);
      if (problemasFinais.length) {
        console.warn(JSON.stringify({
          t: new Date().toISOString(),
          sev: "warning",
          kind: "demo_recuperacao_editorial_final",
          msg: "saída final ainda tinha desvio editorial; piso seguro preservou a conversa",
          problemas: problemasFinais,
          etapa: etapaGeracao,
        }));
        turno = { resposta: RESPOSTA_SEGURA_ANTICOPIA, tipoTurno: "orientacao", sugestoes: [] };
      }
    }
  }
  if (!usarRespostaSeguraDoPadrao && !fronteira && !validateAntiCopy(turno.resposta, bps).ok) {
    await logEvent({
      kind: "demo_anticopia_descartou",
      severity: "info",
      persistir: true,
      message: "resposta da Demo descartada pelo bloqueio anti-cópia",
      payload: { demo_id: p.demoId, turno: p.turno, respostas_descartadas: 1, descarte_no_turno: 1 },
    });
    etapaGeracao = "reformular_anticopia_sem_repertorio";
    const systemSemRepertorio = contexto.system
      .replace(/<repertorio_kolo>[\s\S]*?<\/repertorio_kolo>/gu, "")
      .trim();
    pacote = await gerarComSystem(
      `${systemSemRepertorio}\n\n<reformular_anticopia_sem_repertorio>A resposta anterior ficou próxima demais do repertório recuperado. Responda novamente sem reproduzir frases, sequências ou exemplos da fonte. Preserve somente a ideia útil, em formulação original, concreta e breve. Não mencione esta revisão.</reformular_anticopia_sem_repertorio>`,
      pedidoQueroTudoV5(p.texto) ? 6000 : 1200,
    );
    turno = lerTurnoDemo(pacote.resultado.texto);
    fronteira = fronteiraAtravessada(turno.resposta, null);
    if (!fronteira) {
      const problemasRetry = problemasQualidadeRespostaDemo(turno);
      if (problemasRetry.length) turno = recuperarTurnoQualidadeDemo(turno, problemasRetry);
      const formatoRetry = problemasFormatoRespostaDemo(turno.resposta, turno.tipoTurno);
      const qualidadeRetry = problemasQualidadeRespostaDemo(turno);
      const anticopiaRetry = !validateAntiCopy(turno.resposta, bps).ok;
      if (anticopiaRetry) {
        await logEvent({
          kind: "demo_anticopia_descartou",
          severity: "info",
          persistir: true,
          message: "segunda resposta da Demo descartada após reformulação anti-cópia",
          payload: { demo_id: p.demoId, turno: p.turno, respostas_descartadas: 1, descarte_no_turno: 2 },
        });
      }
      if (formatoRetry.length || qualidadeRetry.length || anticopiaRetry) {
        turno = { resposta: RESPOSTA_SEGURA_ANTICOPIA, tipoTurno: "orientacao", sugestoes: [] };
      }
    }
  }
  if (!usarRespostaSeguraDoPadrao && !fronteira) {
    turno = garantirContinuidadeInteresseDemo({
      turno,
      continuidade: continuidadeInteresse,
      nomePessoa: p.contexto?.nomeCrianca ?? "a pessoa sobre quem vocês conversam",
    });
  }
  // Fronteira limita o conteúdo, mas não encerra a conversa. Só o detector de
  // urgência atual, antes do modelo, pode devolver o estado terminal.
  const respostaPublicavel = usarRespostaSeguraDoPadrao
    ? respostaSeguraPadraoAcompanhado()
    : fronteira
      ? fronteira.fronteira.piso({ nomeCuidador: p.nome, nomeMembro: null, canal: "web" })
      : arejarRespostaDemo(normalizarMarcacaoDemo(turno.resposta));
  const respostaFinal = garantirAcolhimentoMedicacaoDemo({
    relato: [...p.historico.filter((fala) => fala.papel === "pessoa").slice(-2).map((fala) => fala.texto), p.texto].join("\n"),
    resposta: respostaPublicavel,
  });
  const tipoTurno = usarRespostaSeguraDoPadrao
    ? "orientacao"
    : tipoConversacionalDemo(turno.tipoTurno, Boolean(fronteira));
  const portasAprofundamento = portasDepoisDoTurnoDemo(
    [...p.historico, { papel: "pessoa", texto: p.texto }, { papel: "ayla", texto: respostaFinal }],
    OPCOES_PRIMEIRA_ORIENTACAO_V5,
  );
  const sugestoes = usarRespostaSeguraDoPadrao
    ? [...OPCOES_PRIMEIRA_ORIENTACAO_V5]
    : fronteira
    ? []
    : tipoTurno === "investigacao"
      ? turno.sugestoes
      : tipoTurno === "crencas"
        ? [...OPCOES_VALIDACAO_CRENCAS_V5]
        : tipoTurno === "orientacao" || tipoTurno === "quero_tudo"
          ? portasAprofundamento
          : [];
  return { resposta: respostaFinal,
    sugestoes,
    tipoTurno };
}
