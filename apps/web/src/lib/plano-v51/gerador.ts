import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { logEvent } from "@/lib/log";
import { montarContextoDeSecoes } from "@/lib/ia/engine";
import { assemblePrompt } from "@/lib/ia/prompt";
import { buildContext } from "@/lib/ia/context";
import { loadActiveSkills, selecionarSkillsParaConversa } from "@/lib/ia/router";
import { inferirDisponibilidadeAdulto } from "@/lib/conducao/continuidade";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/conducao/risco-atual";
import { gerarConversacional, MODELO_CONVERSA, providerConversacionalParaFamilia } from "@/lib/ia/provider";
import { candidataWebPermitida, gerarCandidataWeb, prepararCandidataWeb, riscoPersistidoWeb, type ContextoCandidata } from "@/lib/ayla-web/candidata";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { validateAntiCopy } from "@/lib/ia/validators";
import { logarUsoApi } from "@/lib/billing/logar";
import { lerConteudoGerado } from "./contrato";
import type { MembroPlano, PlanoV51 } from "./dominio";

const FORMATO = `Formato desta entrega Web V5.1: devolva apenas JSON, sem cercas de código.
{"perguntas":[{"id":"...","texto":"...","opcoes":["..."],"respondidaNoContexto":false}],"olhares":[{"id":"...","titulo":"...","sobre":"crianca|adulto","origem":{"tipo":"relato_hoje|cadastro","frase":"cópia exata da frase de origem disponível"},"blocos":[{"titulo":"...","texto":"..."}]}],"objetivo":"...","estrategias":[{"id":"...","titulo":"...","porque":"...","como":["..."],"minima":"..."}],"dizer":[{"momento":"...","frase":"...","detalhe":"..."}],"evitar":[{"frase":"...","porque":"..."}],"observar":["..."]}
Esta é uma devolutiva de plano, com conteúdo desenvolvido e não apenas uma mensagem breve.
Use o conhecimento pertinente já fornecido no contexto, sem inventar referências. Não exiba as fontes à família.
Perguntas só quando a resposta puder mudar a orientação e não estiver no Perfil/histórico/respostas.
Não crie um roteiro fixo. A interface apresenta uma pergunta de cada vez e aceita não sei.
Cada olhar é HIPÓTESE: ancore em uma frase EXATA do relato de hoje ou na lista explícita de cadastro fornecida.
Histórico e interesses ajudam INTERNAMENTE a personalizar e evitar repetições. Não narre episódios antigos,
semanas, conquistas ou tentativas como se tivessem sido trazidos hoje. Não atribua intenção, sentimento,
compreensão, habilidade, nascimento exato ou crença sem suporte. Se não houver âncora, não crie o olhar.
Desenvolva a compreensão, outras possibilidades e exemplos úteis nos blocos dos olhares.
Cada estratégia é UMA intervenção prioritária, com instruções para executá-la e uma versão mínima.
Alternativas ficam em cartões diferentes; os passos de uma estratégia não são uma lista de intervenções.
Se uma estratégia foi recusada ou não está disponível, adapte o apoio sem apagar conhecimento pertinente.
Não transforme tentativa sem resultado em fracasso nem resultado positivo em conquista. Não crie registros,
lembretes, mensagens enviadas ou memória. Essas ações pertencem ao aplicativo e à confirmação da família.
Nunca condicione compreensão a contato visual, force comunicação ou retenha objetos como exigência.
Texto claro, caloroso, criativo e fundamentado: traduzir, conectar, encantar, provocar e valorizar,
preservando fidelidade e segurança. Use parágrafos de texto simples dentro dos campos, sem HTML.
Olhares podem ser vazios se não houver base. Não faça diagnóstico. Situação urgente exige cuidado
imediato e não deve ser transformada em tarefa do plano. Não altere as proteções independentes do Core.`;

export type RespostaGeradaPlano = {
  texto: string | null;
  conteudo: ReturnType<typeof lerConteudoGerado> | null;
  candidataWeb?: { prova: ContextoCandidata["prova"]; fallback: boolean;
    tentativas: { numero: number; prompt_sha256: string; descartada: boolean; motivo: string | null }[] };
};

/** Adapta a SAÍDA. Contexto, roteamento, referências, voz e transporte continuam existentes.
 * O output_type antigo limita a 400 palavras/1200 tokens: insuficiente para este JSON completo.
 * Não alteramos esse contrato compartilhado; o formato V5.1 usa seu próprio teto no mesmo provider. */
export async function gerarParaPlano(p: {
  db: SupabaseClient; auditoria: SupabaseClient; familyId: string; membro: MembroPlano;
  titulo: string; relato: string; plano?: PlanoV51; conversa?: { papel: "user" | "assistant"; texto: string }[];
  texto?: string; planoId?: string; conversaId?: string; turnoId?: string; chamadaId?: string;
}): Promise<RespostaGeradaPlano> {
  if (p.plano && (p.plano.familyId !== p.familyId || p.plano.membroId !== p.membro.id)) throw new Error("Este plano pertence a outra família ou membro.");
  const chat = p.conversa !== undefined;
  const texto = chat ? p.texto?.trim() || [...(p.conversa ?? [])].reverse().find(m => m.papel === "user")?.texto || p.relato : p.relato;
  const historico = chat && !p.texto && p.conversa?.at(-1)?.papel === "user" ? p.conversa.slice(0, -1) : p.conversa ?? [];
  const candidata = candidataWebPermitida(p.familyId);
  const riscoPersistido = candidata ? riscoPersistidoWeb(historico.map(m => ({ papel: m.papel, conteudo: m.texto })), texto) : null;
  const riscoAberto = riscoPersistido?.aberto ?? historico.filter(m => m.papel === "assistant").slice(-1).some(m => /Ligue (192|188)/.test(m.texto));
  const cuidado = riscoPersistido?.orientacao ?? (candidata ? encaminhamentoRiscoAtual(texto, riscoAberto, p.membro.nome, { candidataWeb: true })
    : encaminhamentoRiscoAtual(texto, riscoAberto, p.membro.nome)) ?? perguntaSobreEmergenciaAtual(texto, p.membro.nome);
  if (cuidado) return { texto: cuidado, conteudo: null };
  const pedido = JSON.stringify({ assunto: p.titulo, relato_hoje: p.relato, cadastro_disponivel: p.membro.cadastro,
    respostas: p.plano?.respostas, sentimento_relatado: p.plano?.sentimento, bateria_relatada: p.plano?.bateria,
    funciona_relato: p.plano?.funciona, combinado: p.plano?.confirmado ? p.plano.combinado : undefined,
    estrategia_escolhida: p.plano?.conteudo.estrategias.find(e=>e.id===p.plano?.estrategiaId),
    estado_da_estrategia: p.plano?.estrategiaId ? p.plano.estados[p.plano.estrategiaId] : undefined,
    registros_confirmados: p.plano?.registros });
  const contexto = chat ? await (async () => {
    const catalogo = await loadActiveSkills(p.db);
    if (!catalogo.length) throw new Error("Não há skills ativas disponíveis para esta conversa.");
    const skills = selecionarSkillsParaConversa(`${p.titulo}\n${texto}`, catalogo);
    const ctx = await buildContext(p.db, { familyId: p.familyId, membroAtipicoId: p.membro.id, skills, relato: texto });
    let energia = inferirDisponibilidadeAdulto({ mensagem: "", papelMensagem: "desconhecido" });
    for (const fala of historico) if (fala.papel === "user") energia = inferirDisponibilidadeAdulto({ mensagem: fala.texto, papelMensagem: "familia", anterior: energia });
    energia = inferirDisponibilidadeAdulto({ mensagem: texto, papelMensagem: "familia", anterior: energia });
    const restricaoEnergia = energia.status === "reduzida"
      ? "# RESTRIÇÃO ATUAL DE EXIGÊNCIA\nA família relatou cansaço. Siga o que ela quer agora. Se pedir ajuda prática, ofereça uma única ação opcional de até dois minutos. Se recusar, respeite. Uma resposta neutra não reabre uma demanda retirada."
      : "";
    return { ctx: { ...ctx, historico: historico.slice(-40).map(m => ({ papel: m.papel, conteudo: m.texto })) }, roteadas: skills.map(skill => ({ skill })), restricaoEnergia };
  })() : await montarContextoDeSecoes(p.db, { familyId: p.familyId, membroAtipicoId: p.membro.id, pedido });
  if (contexto.ctx.membroFoco?.id !== p.membro.id) throw new Error("Não foi possível confirmar o membro no contexto da Ayla.");
  const prompt = assemblePrompt({ skills: contexto.roteadas.map(r => r.skill), ctx: contexto.ctx, userInput: chat ? texto : pedido, modo: { kind: "conversa" } });
  const contextoPlano = chat ? `<contexto_deste_plano>\nDados internos, somente se ajudarem no pedido atual. Não transformam escolha em tentativa ou eficácia. Não são uma pauta obrigatória.\n${pedido.replace(/</g,"\\u003c").replace(/>/g,"\\u003e")}\n</contexto_deste_plano>` : "";
  const chamadaId = p.chamadaId ?? randomUUID();
  const baseSystem = [...prompt.system.map(s => s.text), chat ? "Use o contexto do plano apenas se pertinente. Não afirme que salvou, enviou, confirmou uma conquista ou ativou lembretes. Responda à fala atual, sem repetir a ficha." : FORMATO, contextoPlano, "restricaoEnergia" in contexto ? contexto.restricaoEnergia : ""].filter(Boolean).join("\n\n");
  const contextoCandidata = candidata ? await prepararCandidataWeb({ db: p.db, familyId: p.familyId, baseSystem,
    mensagem: texto, historico: chat ? historico.map(m => ({ papel: m.papel, conteudo: m.texto })) : contexto.ctx.historico,
    skills: contexto.roteadas.map(r => r.skill.name), bps: contexto.ctx.boasPraticas.map(b => b.id),
    contexto: { idade: { valor: contexto.ctx.membroFoco?.idade ?? null, precisao: contexto.ctx.membroFoco?.idade == null ? "ausente" : "aproximada", origem: contexto.ctx.membroFoco?.idade == null ? "nao_recebida" : "cadastro_nascimento" } },
  }) : null;
  const provider = contextoCandidata ? providerConversacionalParaFamilia(p.familyId) : "openai";
  const payload = { provider, model: MODELO_CONVERSA[provider], system: baseSystem,
    messages: prompt.messages, maxTokens: chat ? 2048 : 6000, cacheSystem: true, esforcoRaciocinio: "low" as const };
  const falhaGeracao = async () => {
      await logEvent({kind:"plano_v51_geracao_sem_uso_confirmado",severity:"error",family_account_id:p.familyId,
        message:"A chamada falhou sem devolver uso; custo desconhecido, não registrado como zero.",
        payload:{plano_id:p.plano?.id??p.planoId??null,conversa_id:p.conversaId??null,turno_id:p.turnoId??null,chamada_id:chamadaId}});
      throw new Error("A Ayla não conseguiu concluir esta resposta. Nenhuma resposta foi confirmada.");
  };
  const pacote = contextoCandidata ? await gerarCandidataWeb(payload, contextoCandidata, async tentativa => {
    const uso = tentativa.resultado;
    // Cada tentativa é contabilizada antes de outra chamada. O resultado ainda
    // precisa atravessar fronteira/cópia/formato: não é marcado como aceito aqui.
    await logarUsoApi(p.auditoria, { family_account_id: p.familyId, provider: uso.provider, model: uso.model,
      feature: chat ? "plano_v51_conversa" : "plano_v51_conteudo", input_tokens: uso.tokensIn, output_tokens: uso.tokensOut,
      meta: { origem: "web_v51", canal: "web", experiencia: "plano_v51", plano_id: p.plano?.id ?? p.planoId ?? null,
        conversa_id: p.conversaId ?? null, turno_id: p.turnoId ?? null, chamada_id: chamadaId, membro_atipico_id: p.membro.id,
        duracao_ms: uso.ms, cache_read: uso.cacheRead, referencias: contextoCandidata.prova.bps,
        fontes: contextoCandidata.prova.fontesEnviadas.map(f => ({ chave: f.chave, versao: f.versao, sha256: f.sha256 })),
        versao: contextoCandidata.prova.versao, tentativa: tentativa.numero, prompt_sha256: tentativa.promptSha256,
        descartada: tentativa.descartada, motivo: tentativa.motivo, validacao: "pendente" } });
  }).catch(falhaGeracao) : null;
  const r = pacote?.resultado ?? await gerarConversacional(payload).catch(falhaGeracao);
  const fronteira=fronteiraAtravessada(r.texto,contexto.ctx.membroFoco?.diagnosticoRegistrado??null);
  const copia=validateAntiCopy(r.texto,contexto.ctx.boasPraticas);
  let conteudo:ReturnType<typeof lerConteudoGerado>|null=null;
  let rejeicao:string|null=!r.texto?.trim()?"vazia":fronteira?"fronteira":!copia.ok?"copia":null;
  if(!chat&&!rejeicao){try{conteudo=lerConteudoGerado(r.texto);}catch{rejeicao="formato";}}
  // Registrar inclusive uma saída rejeitada. Nenhum relato ou telefone na telemetria.
  if (!pacote) await logarUsoApi(p.auditoria, { family_account_id: p.familyId, provider: r.provider, model: r.model,
    feature: chat ? "plano_v51_conversa" : "plano_v51_conteudo", input_tokens: r.tokensIn, output_tokens: r.tokensOut,
    meta: { origem: "web_v51", canal: "web", experiencia: "plano_v51", plano_id: p.plano?.id ?? p.planoId ?? null, conversa_id: p.conversaId ?? null,
      turno_id: p.turnoId ?? null, chamada_id: chamadaId, membro_atipico_id: p.membro.id,
      cobertura_custo: chat ? "geracao_sem_classificador_adicional" : "geracao_apenas_roteador_legado_nao_incluido",
      duracao_ms: r.ms, referencias: contexto.ctx.boasPraticas.map(b => b.id), aceita: !rejeicao, motivo_rejeicao:rejeicao } });
  if(rejeicao==="fronteira")throw new Error("A orientação precisa ser revista antes de ser apresentada.");
  if(rejeicao==="copia")throw new Error("A orientação precisa ser reformulada para preservar a fonte.");
  if(rejeicao)throw new Error("A Ayla não devolveu um conteúdo válido para esta entrega.");
  const provaCandidata = contextoCandidata && pacote ? { candidataWeb: { prova: contextoCandidata.prova, fallback: pacote.fallback,
    tentativas: pacote.tentativas.map(t => ({ numero: t.numero, prompt_sha256: t.promptSha256, descartada: t.descartada, motivo: t.motivo })) } } : {};
  return chat ? { texto: r.texto, conteudo: null, ...provaCandidata } : { texto: null, conteudo, ...provaCandidata };
}
