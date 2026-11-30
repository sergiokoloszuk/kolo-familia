import type { SupabaseClient } from "@supabase/supabase-js";
import { dataBrParaIso } from "@/lib/idade";
import { capitalizarNome } from "@/lib/nome";
import { numeroDeOutraConta } from "@/lib/whatsapp/porta";
import { perfilPrimario, buildDiagnosticosFormais } from "@/lib/onboarding/diagnostico";
import { CHAVES_TEMA } from "@/lib/conducao/temas";
import { checarLimiteDeCriancas } from "@/lib/familia/limite-criancas";
import { atoIdentidadeAutenticado, atualizarIdentidadeMembro, criarIdentidadeMembro, salvarIdentidadeResponsavel, avancarCheckpointPersistido } from "@/lib/identidade/proveniencia";
import { randomUUID } from "node:crypto";
import { habilidadeId, type FonteFato, type FatoAceito } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia } from "@/lib/kolo-vivo/incorporar";
import { lerDominioConhecimento, type ContextoEscritaConhecimento, type PlanoMutacaoConhecimento } from "@/lib/kolo-vivo/conhecimento";
import { planejarEdicaoPreferencias, listaInteresses, COLECOES_INTERESSE, type ListasPreferencias } from "@/lib/kolo-vivo/interesses";
import { MEMBRO_CAMPOS_TOPLEVEL, MEMBRO_CAMPOS_EXTRAS } from "@/lib/kolo-vivo/campos";

/**
 * Persistência do onboarding CONVERSACIONAL (Fatia 3) — em ETAPAS (checkpoints),
 * espelhando o wizard antigo (que salvava por tela). Cada etapa salva o que já
 * tem e avança `onboarding_step`, então:
 *  - o "Parou em" do funil volta a mostrar onde a pessoa desistiu;
 *  - o WhatsApp + opt-in entram CEDO → a Ayla consegue resgatar quem abandona.
 * Tudo idempotente (dá pra reenviar a mesma etapa ao corrigir uma resposta).
 * Roda por service-role; o familyId JÁ vem resolvido da sessão autenticada.
 */

export type MembroInput = {
  nome: string;
  genero: "feminino" | "masculino";
  nascimento: string; // dd/mm/aaaa
  laudo: string[];
  laudoOutro?: string | null;
  investigacao: string[];
  interesses: string[];
};

export type ResponsavelInput = {
  nome: string;
  relacao: string; // mae | pai | avo | avoh | outro
  relacaoOutro?: string | null;
  genero?: "feminino" | "masculino" | "neutro" | null;
  faixa?: string | null;
};

export type SalvarResultado =
  | { ok: true }
  | { ok: false; motivo: "whatsapp_duplicado" | "limite" | "erro"; mensagem: string };

/**
 * Rascunho — onde a pessoa está e o que já respondeu, gravado a CADA resposta.
 * Não é fonte de verdade (isso são os checkpoints abaixo): serve pra retomar de
 * onde parou e pra saber em qual pergunta ela desistiu. Some ao concluir.
 */
export type RascunhoOnboarding = {
  idx: number;
  passoId: string | null;
  answers: Record<string, string | string[]>;
  outros: Record<string, string>;
  aceites: { termos: boolean; ayla: boolean };
};

// Domínios que contam como "tema preenchido". A lista vive em
// lib/conducao/temas.ts — é a MESMA que a Ayla usa pra ler o perfil e pra
// conversar. Duplicar aqui foi como `escola` sumiu da leitura por meses.
const DOMINIO_KEYS = CHAVES_TEMA;

const objeto = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
type PerfilInicial = { interesses: string[]; desafios: string[]; porDominio?: Record<string, string[]>; conquista?: string; rotina?: string };
function fonteOnboarding(alvo: ContextoEscritaConhecimento["alvo"], texto: string, instante: string, id: string): FonteFato {
  return { id: `onboarding:${id}`, alvo, papel: "familia", texto, em: instante };
}
function itemDeclarado(campo: string, valor: string, fonte: FonteFato, contexto: ContextoEscritaConhecimento, familia = false, sugestao = false) {
  const fato: FatoAceito = { habilidade_id: habilidadeId(campo, null), camada: familia ? "camada2" : "camada1", campo, subcampo: null,
    valor, operacao: "adicionar", citacao: valor, inferido: false, fonte,
    procedencia: { por: "familia", via: "perfil_manual", em: contexto.instante }, natureza: sugestao ? "sugestao" : "relato", certeza: sugestao ? "incerta" : "afirmada", temporalidade: "atual" };
  return { camada: fato.camada, campo, subcampo: null, texto: valor, operacao: fato.operacao, fato };
}
/** Reenvio do cadastro só altera suas próprias declarações. Conhecimento posterior
 * e as outras listas continuam no mesmo JSON e no mesmo CAS. */
export async function salvarPerfilInicialOnboarding(admin: SupabaseClient, familyId: string, membroId: string, entrada: PerfilInicial, usuarioId: string) {
  if (!usuarioId) throw new Error("Sessão não comprovada.");
  const { data: membro, error } = await admin.from("membros_atipicos").select("id, ativo").eq("id", membroId).eq("family_account_id", familyId).maybeSingle();
  if (error || !membro || membro.ativo === false) throw new Error("Pessoa do cadastro não encontrada ou inativa.");
  const alvo = { family_account_id: familyId, membro_atipico_id: membroId }, instante = new Date().toISOString(), id = randomUUID();
  const declaracoes = [...Object.entries(entrada.porDominio ?? {}).flatMap(([campo, textos]) => textos.filter(Boolean).map(texto => ({ campo, texto, sugestao: false }))),
    ...(entrada.rotina ? [{ campo: "rotina", texto: entrada.rotina, sugestao: false }] : []),
    ...(!entrada.porDominio ? entrada.desafios.filter(d => DOMINIO_KEYS.includes(d)).map(d => ({ campo: d, texto: `Tema escolhido para conversar: ${d}`, sugestao: true })) : []),
    ...(entrada.conquista ? [{ campo: "essencial", texto: entrada.conquista, sugestao: false }] : [])];
  const fonte = fonteOnboarding(alvo, [`Temas: ${entrada.interesses.join("; ")}`, ...declaracoes.map(d => d.texto)].join("\n"), instante, id);
  const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante, operacaoId: `onboarding:${id}`,
    calcularCompletude: perfil => {
      const extras = objeto(perfil.categorias_extras);
      const preenchidos = DOMINIO_KEYS.filter(c => entrada.desafios.includes(c) || Boolean(objeto(extras[c]).texto)).length;
      return Math.max(typeof perfil.completude_pct === "number" ? perfil.completude_pct : 0, Math.round(preenchidos / DOMINIO_KEYS.length * 100));
    } };
  contexto.planejarMutacao = perfil => {
    const extras = objeto(perfil.categorias_extras), preferencias = objeto(extras.preferencias);
    const dominioInteresses = lerDominioConhecimento(perfil.como_e, alvo, "como_e");
    const anterioresOnboarding = dominioInteresses.conhecimento.contribuicoes.filter(c => c.colecao === "temas" && c.estado === "vigente" && c.fonte?.id.startsWith("onboarding:"));
    const listas = Object.fromEntries(COLECOES_INTERESSE.map(c => [c, listaInteresses(preferencias[c])])) as ListasPreferencias;
    listas.temas = listaInteresses([...listas.temas.filter(v => !anterioresOnboarding.some(c => c.valor === v)), ...entrada.interesses]);
    const plano = planejarEdicaoPreferencias(perfil, listas, { contexto, fonte });
    const itens = [...(plano.itens ?? [])], retiradas = { ...plano.retiradas };
    const campos = [...MEMBRO_CAMPOS_TOPLEVEL, ...MEMBRO_CAMPOS_EXTRAS].filter(c => c !== "como_e" && (c !== "essencial" || entrada.conquista !== undefined));
    for (const campo of campos) {
      const json = ["essencial", "como_e", "corpo_rotina", "desafios_regulacao", "sensorial"].includes(campo) ? perfil[campo] : extras[campo];
      const anteriores = lerDominioConhecimento(json, alvo, campo).conhecimento.contribuicoes.filter(c => c.estado === "vigente" && c.fonte?.id.startsWith("onboarding:"));
      const atuais = declaracoes.filter(d => d.campo === campo);
      const removidos = anteriores.filter(c => !atuais.some(d => d.texto === c.valor));
      if (removidos.length) retiradas[campo] = [...(retiradas[campo] ?? []), ...removidos.map(c => c.id)];
      for (const d of atuais) if (!anteriores.some(c => c.valor === d.texto)) itens.push(itemDeclarado(campo, d.texto, fonte, contexto, false, d.sugestao));
    }
    return { ...plano, itens, retiradas, estruturados: { ...plano.estruturados, desafios_onboarding: entrada.desafios,
      ...(entrada.conquista !== undefined ? { essencial: { conquista_inicial: entrada.conquista || null } } : {}) } } satisfies PlanoMutacaoConhecimento;
  };
  const recibo = await aplicarContribuicoesNoMembro(admin, alvo, [], contexto);
  if ("erro" in recibo) throw new Error(recibo.erro);
  return recibo;
}

export async function salvarContextoFamiliarOnboarding(admin: SupabaseClient, familyId: string, entrada: { quem_mora: string[]; quem_mora_outro?: string; irmaos: Array<{ nome: string; data_nascimento: string; brinca_junto: "sim" | "asvezes" | "nao" }>; observacao?: string }, usuarioId: string) {
  if (!usuarioId) throw new Error("Sessão não comprovada.");
  const alvo = { family_account_id: familyId, membro_atipico_id: null }, instante = new Date().toISOString(), id = randomUUID();
  const textos = [entrada.observacao?.trim(), `Moram juntos: ${entrada.quem_mora.join("; ") || "nenhum item selecionado"}`,
    ...(entrada.quem_mora_outro ? [`Outro morador informado: ${entrada.quem_mora_outro}`] : []),
    ...(entrada.irmaos.length ? entrada.irmaos.map(i => `Irmão informado: ${i.nome}, nascimento informado ${i.data_nascimento}, brinca junto: ${i.brinca_junto}`) : ["Irmãos informados: nenhum"])].filter((v): v is string => Boolean(v));
  const fonte = fonteOnboarding(alvo, textos.join("\n"), instante, id);
  const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante, operacaoId: `onboarding:${id}`,
    calcularCompletude: perfil => Math.max(typeof perfil.completude_pct === "number" ? perfil.completude_pct : 0,
      entrada.irmaos.length || entrada.quem_mora.length || entrada.quem_mora_outro || entrada.observacao ? 50 : 0) };
  contexto.planejarMutacao = perfil => {
    const anteriores = lerDominioConhecimento(perfil.composicao, alvo, "composicao").conhecimento.contribuicoes.filter(c => c.estado === "vigente" && c.fonte?.id.startsWith("onboarding:"));
    return { itens: textos.filter(texto => !anteriores.some(c => c.valor === texto)).map(texto => itemDeclarado("composicao", texto, fonte, contexto, true)),
      retiradas: { composicao: anteriores.filter(c => !textos.includes(c.valor)).map(c => c.id) },
      estruturados: { composicao: { quem_mora: entrada.quem_mora, quem_mora_outro: entrada.quem_mora_outro ?? null, irmaos: entrada.irmaos } } };
  };
  const recibo = await aplicarContribuicoesNaFamilia(admin, alvo, [], contexto);
  if ("erro" in recibo) throw new Error(recibo.erro);
  return recibo;
}

// onboarding_step do fluxo NOVO: 2=pessoa, 3=whatsapp, 4=aceite, 7=concluiu.
async function bumpStep(admin: SupabaseClient, familyId: string, step: number) {
  await admin
    .from("family_accounts")
    .update({ onboarding_step: step })
    .eq("id", familyId)
    .lt("onboarding_step", step);
}

/**
 * Grava o rascunho. Nunca estoura e nunca segura o fluxo: se a coluna ainda não
 * existir (migração 0067 não aplicada), o onboarding segue exatamente como era —
 * sem retomada, mas sem quebrar.
 */
export async function cpRascunho(
  admin: SupabaseClient,
  familyId: string,
  r: RascunhoOnboarding,
): Promise<void> {
  try {
    await admin.from("family_accounts").update({ onboarding_rascunho: r }).eq("id", familyId);
  } catch {
    /* rascunho é conveniência — nunca trava o cadastro */
  }
}

/** ETAPA 1 — a pessoa cuidada (membro + desafios/interesses). Idempotente. */
export async function cpMembro(
  admin: SupabaseClient,
  familyId: string,
  m: MembroInput,
  desafios: string[],
  usuarioId?: string,
): Promise<SalvarResultado> {
  try {
    if (!usuarioId) return { ok: false, motivo: "erro", mensagem: "Sessão de identidade não comprovada." };
    const nascimento = dataBrParaIso(m.nascimento);
    if (!nascimento || !Array.isArray(m.interesses) || m.interesses.length > 30 || m.interesses.some(i => typeof i !== "string")) return { ok: false, motivo: "erro", mensagem: "Confira os dados informados da criança." };
    const laudo = [...m.laudo];
    if (m.laudoOutro && !laudo.includes("Outro")) laudo.push("Outro");
    const diagParaPerfil = laudo.length ? laudo : m.investigacao.length ? ["EmInvestigacao"] : [];
    const campos = {
      nome: capitalizarNome(m.nome),
      data_nascimento: nascimento,
      genero: m.genero,
      perfil: perfilPrimario(diagParaPerfil),
      diagnosticos_formais: buildDiagnosticosFormais({
        diagnosticos: laudo,
        outro: m.laudoOutro ?? null,
        hipoteses: m.investigacao,
      }),
    };

    // Idempotente: se já existe um membro (etapa reenviada ao corrigir), atualiza.
    const { data: existentes, error: erroAlvo } = await admin
      .from("membros_atipicos")
      .select("id")
      .eq("family_account_id", familyId)
      .order("created_at", { ascending: true })
      .limit(2);
    if (erroAlvo || !existentes) return { ok: false, motivo: "erro", mensagem: "Não consegui conferir a pessoa do cadastro." };
    if (existentes.length > 1) return { ok: false, motivo: "erro", mensagem: "Há mais de uma pessoa nesta família. Confira a pessoa em Configurações antes de retomar o cadastro." };

    let membroId = existentes[0]?.id as string | undefined;
    const ato = atoIdentidadeAutenticado(usuarioId, "onboarding/conversacional");
    if (membroId) {
      const recibo = await atualizarIdentidadeMembro(admin, familyId, membroId, campos, ato);
      if ("erro" in recibo) return { ok: false, motivo: "erro", mensagem: recibo.erro };
    } else {
      // UMA CRIANÇA POR FAMÍLIA (não-admin). Este caminho já é idempotente —
      // reusa o membro existente e só insere quando não há nenhum —, então a
      // trava aqui não muda comportamento nenhum hoje. Ela existe pra que a
      // regra viva no CAMINHO DE CRIAÇÃO, não na idempotência: se alguém
      // reescrever este bloco amanhã, a regra continua de pé.
      const limite = await checarLimiteDeCriancas(admin, { familyId, novos: 1 });
      if (!limite.ok) return { ok: false, motivo: "limite", mensagem: limite.mensagem };

      const recibo = await criarIdentidadeMembro(admin, familyId, campos, ato, "onboarding_conversacional");
      if ("erro" in recibo || !recibo.linha.id) return { ok: false, motivo: "erro", mensagem: "erro" in recibo ? recibo.erro : "Não consegui conferir a criança criada." };
      membroId = recibo.linha.id as string;
    }

    await salvarPerfilInicialOnboarding(admin, familyId, membroId, { interesses: m.interesses, desafios }, usuarioId);

    await avancarCheckpointPersistido(admin, familyId, 2);
    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: "erro", mensagem: e instanceof Error ? e.message : "erro" };
  }
}

/**
 * ETAPA 2 — WhatsApp: CONFERE o número, mas NÃO o grava (Fase 2A).
 *
 * ⚠️ Até 21/08/2026 esta etapa escrevia `whatsapp_e164` direto na conta, antes
 * de qualquer confirmação — o mesmo furo que existia no onboarding
 * tradicional. Quem grava agora é `concluirVerificacao`, depois do código
 * conferir, e a tela conversacional só segue adiante com a confirmação real.
 *
 * O que sobrou aqui: a regra de número duplicado (que precisa disparar ANTES
 * de o código sair) e o avanço do passo, para o funil continuar mostrando onde
 * a pessoa parou. Idempotente.
 */
export async function cpWhatsapp(
  admin: SupabaseClient,
  familyId: string,
  whatsapp: string,
): Promise<SalvarResultado> {
  try {
    if (await numeroDeOutraConta(admin, { familyId, telefone: whatsapp, contexto: "onboarding_conversacional" })) {
      return { ok: false, motivo: "whatsapp_duplicado", mensagem: "Já existe uma conta com esse WhatsApp." };
    }
    await bumpStep(admin, familyId, 3);
    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: "erro", mensagem: e instanceof Error ? e.message : "erro" };
  }
}

/**
 * ETAPA 3 — aceites (termos + opt-in da Ayla).
 *
 * ⚠️ O OPT-IN NÃO GRAVA MAIS `consentimento_em` (Fase 2A). Marcar uma caixinha
 * dizia "pode falar comigo" sobre um número que ninguém tinha confirmado — e
 * consentimento sobre número de terceiro não é consentimento de ninguém. A
 * data passa a nascer em `concluirVerificacao`, junto da confirmação.
 *
 * Quem NÃO marca o opt-in continua sem a Ayla: a etapa registra a recusa
 * explícita, e `concluirVerificacao` não é chamada se a pessoa não confirmar.
 */
export async function cpAceites(
  admin: SupabaseClient,
  familyId: string,
  aceites: { termos: boolean; ayla: boolean },
): Promise<void> {
  try {
    if (!aceites.ayla) {
      // Recusa explícita: mantém a Ayla desativada e sem data de consentimento.
      await admin.from("ayla_preferences").upsert(
        { family_account_id: familyId, desativada: true, consentimento_em: null },
        { onConflict: "family_account_id" },
      );
    }
    await bumpStep(admin, familyId, 4);
  } catch {
    /* best-effort */
  }
}

const JANELAS: Record<string, { i: string; f: string }> = {
  manha: { i: "08:00", f: "10:00" },
  meio_dia: { i: "12:00", f: "14:00" },
  tarde: { i: "15:00", f: "17:00" },
  noite: { i: "19:00", f: "21:00" },
};

/** ETAPA 4 — responsável + horário + CONCLUSÃO (1ª mensagem da Ayla + aviso admin). */
export async function cpConcluir(
  admin: SupabaseClient,
  familyId: string,
  r: ResponsavelInput,
  horario: string | null | undefined,
  usuarioId?: string,
): Promise<SalvarResultado> {
  try {
    if (!usuarioId) return { ok: false, motivo: "erro", mensagem: "Sessão de identidade não comprovada." };
    const ehOutro = !["mae", "pai", "avo", "avoh"].includes(r.relacao);
    const recibo = await salvarIdentidadeResponsavel(admin, familyId, {
      nome_mae: capitalizarNome(r.nome),
      ...(r.faixa ? { faixa_etaria: r.faixa } : {}),
      papel: ehOutro ? "outro" : r.relacao,
      papel_outro: ehOutro ? r.relacaoOutro ?? null : null,
      ...(r.genero ? { genero_responsavel: r.genero } : {}),
    }, atoIdentidadeAutenticado(usuarioId, "onboarding/conclusao"));
    if ("erro" in recibo) return { ok: false, motivo: "erro", mensagem: recibo.erro };

    if (horario && JANELAS[horario]) {
      await admin.from("ayla_preferences").upsert(
        {
          family_account_id: familyId,
          horario_preferido_inicio: JANELAS[horario].i,
          horario_preferido_fim: JANELAS[horario].f,
        },
        { onConflict: "family_account_id" },
      );
    }

    const { data: conclusao, error } = await admin
      .from("family_accounts")
      .update({
        onboarding_completed: true,
        onboarding_step: 7,
        boas_vindas_vista_at: new Date().toISOString(),
      })
      .eq("id", familyId).select("id").maybeSingle();
    if (error || !conclusao) return { ok: false, motivo: "erro", mensagem: "Não consegui confirmar a conclusão do cadastro." };

    // Concluiu: o rascunho cumpriu o papel dele. Em update separado pra que a
    // coluna ausente (0067 não aplicada) não derrube a conclusão do onboarding.
    try {
      await admin.from("family_accounts").update({ onboarding_rascunho: null }).eq("id", familyId);
    } catch {
      /* rascunho órfão não atrapalha nada */
    }


    // ⚠️ O TESTE COMEÇA AQUI — não no cadastro (PEND-155, Fase 1).
    //
    // Até a 0082, `handle_new_user` já criou a linha e esta chamada devolve
    // `ja_existia`: um no-op seguro, de propósito. É o que permite publicar e
    // provar o encanamento ANTES de mexer no comportamento. Depois da 0082,
    // esta passa a ser a ÚNICA porta pela qual um teste nasce.
    //
    // ⚠️ VEM ANTES DO `sendBoasVindas`: a Ayla só deve dizer "oi" para quem já
    // tem acesso. Invertido, a primeira mensagem sairia para uma família ainda
    // sem teste, e `podeEnviarProativa` a barraria por falta de acesso.
    //
    // ⚠️ NUNCA DERRUBA A CONCLUSÃO. Concluir o onboarding não pode falhar
    // porque o teste não pôde começar — mas a recusa também não passa em
    // silêncio: `iniciarTrial` registra tudo (§7).
    try {
      const { iniciarTrial } = await import("@/lib/trial/iniciar");
      await iniciarTrial(admin, familyId);
    } catch (e) {
      console.error("[onboarding] iniciarTrial:", e);
    }

    try {
      const { sendBoasVindas } = await import("@/lib/ayla/orchestrator");
      await sendBoasVindas(admin, familyId);
    } catch (e) {
      console.error("[onb-conversacional] sendBoasVindas:", e);
    }
    try {
      const { notificarNovoCadastro } = await import("@/lib/admin/notificacoes");
      await notificarNovoCadastro(admin, familyId);
    } catch (e) {
      console.error("[onb-conversacional] notificarNovoCadastro:", e);
    }

    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: "erro", mensagem: e instanceof Error ? e.message : "erro" };
  }
}
