import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { candidataWebPermitida, gerarCandidataWeb, prepararCandidataWeb, riscoPersistidoWeb, type ContextoCandidata } from "@/lib/ayla-web/candidata";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/conducao/risco-atual";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { loadActiveSkills, selecionarSkillsParaConversa } from "@/lib/ia/router";
import { MODELO_CONVERSA, providerConversacionalParaFamilia } from "@/lib/ia/provider";
import { validateAntiCopy } from "@/lib/ia/validators";
import { recuperarBoasPraticas, blocoBoasPraticas } from "@/lib/conhecimento/recuperar";
import { logarUsoApi } from "@/lib/billing/logar";
import { logEvent } from "@/lib/log";
import { ambienteLandingPreview } from "./previa";
import { formatoTurnoDemo, lerTurnoDemo } from "./sugestoes";
import { montarSystemDemonstracaoQA, REGRAS_FIXAS_DEMONSTRACAO } from "./regras";

// Envelope próprio da demonstração. A voz, o Core e as fontes são da candidata
// compartilhada; isto não transforma a demonstração em Plano nem conversa livre.
export const SCRIPT_DEMO_QA = REGRAS_FIXAS_DEMONSTRACAO;

type Fala = { papel: "pessoa" | "ayla"; texto: string };
export type ProvaDemoQA = { origem: "modelo" | "deterministica" | "fallback"; modelo_solicitado: boolean;
  prova?: ContextoCandidata["prova"]; chamada_id?: string;
  tentativas?: { numero: number; prompt_sha256: string; descartada: boolean; motivo: string | null }[] };

/** Idade só se explícita e não ambígua; duas crianças não recebem a mesma idade por inferência. */
function idadeRelatada(falas: string[]): number | null {
  const relato = falas.join("\n");
  const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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

export async function responderDemoCandidataQA(p: { admin: SupabaseClient; familyId: string; demoId: string; turno: number;
  nome: string; historico: Fala[]; texto: string; segundos: number;
}): Promise<{ resposta: string; sugestoes: string[]; prova: ProvaDemoQA }> {
  if (!ambienteLandingPreview() || !candidataWebPermitida(p.familyId)) throw new Error("Candidata da demonstração QA indisponível.");
  const riscoAberto = riscoPersistidoWeb(p.historico.map(m => ({ papel: m.papel === "pessoa" ? "user" : "assistant", conteudo: m.texto })), p.texto);
  const cuidado = riscoAberto.orientacao ?? encaminhamentoRiscoAtual(p.texto, riscoAberto.aberto, undefined, { candidataWeb: true }) ?? perguntaSobreEmergenciaAtual(p.texto);
  if (cuidado) return { resposta: cuidado, sugestoes: [], prova: { origem: "deterministica", modelo_solicitado: false } };
  const falas = [...p.historico.filter(m => m.papel === "pessoa").map(m => m.texto), p.texto];
  const idade = idadeRelatada(falas);
  const catalogo = await loadActiveSkills(p.admin);
  const skills = selecionarSkillsParaConversa(falas.slice(-10).join("\n"), catalogo);
  let erroNaConsulta = false;
  const bps = await recuperarBoasPraticas({ supabase: p.admin, skills: skills.map(s => s.name), tags: [...new Set(skills.flatMap(s => s.knowledge_tags ?? []))],
    idade, relato: falas.slice(-10).join("\n"), limite: 3, aoFalhar: () => { erroNaConsulta = true; } });
  const contexto = await prepararCandidataWeb({ db: p.admin, familyId: p.familyId,
    baseSystem: [montarSystemDemonstracaoQA({ nomePessoa: p.nome, segundosRestantes: p.segundos, primeiraResposta: !p.historico.some(m => m.papel === "ayla"), repertorio: blocoBoasPraticas(bps) }),
      "<capacidade_qa>Código e resumo desta simulação ficam apenas na tela autenticada. Não há envio real de WhatsApp nem contratação nesta prévia. O botão Encerrar e ver resumo pode ser usado antes dos 20 minutos; a pessoa pode fazer depois.</capacidade_qa>",
      "Em perguntas de investigação, devolva 2 a 3 sugestões curtas e distintas, sem presumir fatos; mantenha livre a resposta por texto. Retorne JSON com resposta, tipo (investigacao ou outra) e sugestoes; em segurança, recusa, orientação e encerramento, nenhuma sugestão.",
    ].filter(Boolean).join("\n\n"),
    mensagem: p.texto, historico: p.historico.map(m => ({ papel: m.papel === "pessoa" ? "user" : "assistant", conteudo: m.texto })),
    skills: skills.map(s => s.name), bps: bps.map(b => b.id),
    contexto: { idade: { valor: idade, precisao: idade == null ? "ausente" : "exata", origem: idade == null ? "nao_recebida" : "relato_atual" } },
  });
  if (!contexto) throw new Error("A candidata não está liberada para esta sessão QA.");
  const chamadaId = randomUUID(), provider = providerConversacionalParaFamilia(p.familyId);
  const pacote = await gerarCandidataWeb({ provider, model: MODELO_CONVERSA[provider], system: contexto.system, formatoJson: formatoTurnoDemo,
    messages: [...p.historico.map(m => ({ role: m.papel === "pessoa" ? "user" as const : "assistant" as const, content: m.texto })), { role: "user", content: p.texto }],
    maxTokens: 2048, cacheSystem: true, esforcoRaciocinio: "low" }, contexto, async t => {
    const r = t.resultado;
    await logarUsoApi(p.admin, { family_account_id: p.familyId, provider: r.provider, model: r.model, feature: "demo_landing_conversa", input_tokens: r.tokensIn, output_tokens: r.tokensOut,
      meta: { canal: "demo", origem: "demo_landing", ambiente: "qa", demonstracao_id: p.demoId, turno: p.turno, chamada_id: chamadaId,
        duracao_ms: r.ms, cache_read: r.cacheRead, referencias: bps.map(b => b.id), erro_na_consulta: erroNaConsulta,
        fontes: contexto.prova.fontesEnviadas, versao: contexto.prova.versao, script_versao: "foco-b74ae96e-adendo-20261130-qa", tentativa: t.numero,
        prompt_sha256: t.promptSha256, descartada: t.descartada, motivo: t.motivo, validacao: "pendente" } });
  }).catch(async () => {
    await logEvent({ kind: "demo_qa_geracao_sem_uso_confirmado", severity: "error", family_account_id: p.familyId,
      message: "Geração QA interrompida; custo não confirmado não foi registrado como zero.", payload: { demonstracao_id: p.demoId, chamada_id: chamadaId } });
    throw new Error("A candidata não conseguiu concluir esta resposta.");
  });
  const turno = lerTurnoDemo(pacote.resultado.texto);
  const fronteira = fronteiraAtravessada(turno.resposta, null);
  if (!validateAntiCopy(turno.resposta, bps).ok) throw new Error("A resposta precisa ser reformulada para preservar a fonte.");
  return { resposta: fronteira ? fronteira.fronteira.piso({ nomeCuidador: p.nome, nomeMembro: null }) : turno.resposta,
    sugestoes: fronteira ? [] : turno.sugestoes,
    prova: { origem: pacote.fallback || fronteira ? "fallback" : "modelo", modelo_solicitado: true, prova: contexto.prova, chamada_id: chamadaId,
      tentativas: pacote.tentativas.map(t => ({ numero: t.numero, prompt_sha256: t.promptSha256, descartada: t.descartada, motivo: t.motivo })) } };
}
