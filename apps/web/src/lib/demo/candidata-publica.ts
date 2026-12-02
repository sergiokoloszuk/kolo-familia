import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { gerarCandidataWeb, prepararCandidataWeb, riscoPersistidoWeb } from "@/lib/ayla-web/candidata";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/conducao/risco-atual";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { loadActiveSkills, selecionarSkillsParaConversa } from "@/lib/ia/router";
import { MODELO_CONVERSA } from "@/lib/ia/provider";
import { validateAntiCopy } from "@/lib/ia/validators";
import { recuperarBoasPraticas, blocoBoasPraticas } from "@/lib/conhecimento/recuperar";
import { logarUsoApi } from "@/lib/billing/logar";
import { formatoTurnoDemo, lerTurnoDemo } from "./sugestoes";
import { montarSystemDemonstracaoQA } from "./regras";

/**
 * A voz da demonstração pública — a mesma montagem que a responsável aprovou
 * na prévia QA (`candidata-qa.ts` no branch codex/plano-v51-isolado-20261130):
 * núcleo de condução + abertura + ajustes de 30/11 + regras fixas, Core e
 * fontes do Admin, risco determinístico antes do modelo e 2–3 sugestões de
 * resposta. Sem família: não grava Perfil nem usa histórico de conta.
 */

const PROVIDER = "openai" as const;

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
}): Promise<{ resposta: string; sugestoes: string[] }> {
  const riscoAberto = riscoPersistidoWeb(p.historico.map(m => ({ papel: m.papel === "pessoa" ? "user" : "assistant", conteudo: m.texto })), p.texto);
  const cuidado = riscoAberto.orientacao ?? encaminhamentoRiscoAtual(p.texto, riscoAberto.aberto, undefined, { candidataWeb: true }) ?? perguntaSobreEmergenciaAtual(p.texto);
  if (cuidado) return { resposta: cuidado, sugestoes: [] };
  const falas = [...p.historico.filter(m => m.papel === "pessoa").map(m => m.texto), p.texto];
  const idade = idadeRelatada(falas);
  const catalogo = await loadActiveSkills(p.admin);
  const skills = selecionarSkillsParaConversa(falas.slice(-10).join("\n"), catalogo);
  let erroNaConsulta = false;
  const bps = await recuperarBoasPraticas({ supabase: p.admin, skills: skills.map(s => s.name), tags: [...new Set(skills.flatMap(s => s.knowledge_tags ?? []))],
    idade, relato: falas.slice(-10).join("\n"), limite: 3, aoFalhar: () => { erroNaConsulta = true; } });
  const contexto = await prepararCandidataWeb({ db: p.admin, familyId: "", demonstracaoPublica: true,
    baseSystem: [montarSystemDemonstracaoQA({ nomePessoa: p.nome, segundosRestantes: p.segundos, primeiraResposta: !p.historico.some(m => m.papel === "ayla"), repertorio: blocoBoasPraticas(bps) }),
      "<capacidade_demo>O código foi confirmado pelo WhatsApp da pessoa. Ao encerrar, o sistema prepara o resumo e o envia a esse WhatsApp. O botão Encerrar e ver resumo pode ser usado antes dos 20 minutos.</capacidade_demo>",
      "Em perguntas de investigação, devolva 2 a 3 sugestões curtas e distintas, sem presumir fatos; mantenha livre a resposta por texto. Retorne JSON com resposta, tipo (investigacao ou outra) e sugestoes; em segurança, recusa, orientação e encerramento, nenhuma sugestão.",
    ].filter(Boolean).join("\n\n"),
    mensagem: p.texto, historico: p.historico.map(m => ({ papel: m.papel === "pessoa" ? "user" : "assistant", conteudo: m.texto })),
    skills: skills.map(s => s.name), bps: bps.map(b => b.id),
    contexto: { idade: { valor: idade, precisao: idade == null ? "ausente" : "exata", origem: idade == null ? "nao_recebida" : "relato_atual" } },
  });
  if (!contexto) throw new Error("Voz da demonstração indisponível.");
  const chamadaId = randomUUID();
  const pacote = await gerarCandidataWeb({ provider: PROVIDER, model: MODELO_CONVERSA[PROVIDER], system: contexto.system, formatoJson: formatoTurnoDemo,
    messages: [...p.historico.map(m => ({ role: m.papel === "pessoa" ? "user" as const : "assistant" as const, content: m.texto })), { role: "user", content: p.texto }],
    maxTokens: 2048, cacheSystem: true, esforcoRaciocinio: "low" }, contexto, async t => {
    const r = t.resultado;
    await logarUsoApi(p.admin, { family_account_id: null, provider: r.provider, model: r.model, feature: "demo_landing_conversa", input_tokens: r.tokensIn, output_tokens: r.tokensOut,
      meta: { canal: "demo", origem: "demo_landing", ambiente: "producao", demonstracao_id: p.demoId, turno: p.turno, chamada_id: chamadaId,
        duracao_ms: r.ms, cache_read: r.cacheRead, referencias: bps.map(b => b.id), erro_na_consulta: erroNaConsulta,
        fontes: contexto.prova.fontesEnviadas, versao: contexto.prova.versao, script_versao: "foco-b74ae96e-adendo-20261130", tentativa: t.numero,
        prompt_sha256: t.promptSha256, descartada: t.descartada, motivo: t.motivo } });
  });
  const turno = lerTurnoDemo(pacote.resultado.texto);
  const fronteira = fronteiraAtravessada(turno.resposta, null);
  if (!validateAntiCopy(turno.resposta, bps).ok) throw new Error("A resposta precisa ser reformulada para preservar a fonte.");
  return { resposta: fronteira ? fronteira.fronteira.piso({ nomeCuidador: p.nome, nomeMembro: null }) : turno.resposta,
    sugestoes: fronteira ? [] : turno.sugestoes };
}
