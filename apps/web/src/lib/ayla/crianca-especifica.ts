import type { SupabaseClient } from "@supabase/supabase-js";
import { getAylaAnthropicClient, AYLA_MODEL } from "./anthropic";
import { citacaoConfere, type FonteFato } from "@/lib/conhecimento/fato";
import { atoIdentidadeDeMensagem, atualizarIdentidadeMembro, lerAtributoIdentidade, type AtoIdentidade } from "@/lib/identidade/proveniencia";

/**
 * O Kolo se organiza em volta de UMA criança específica — é isso que faz o Kolo
 * Vivo acumular padrões e as ideias saírem sob medida em vez de genéricas. Mas o
 * campo do nome aceita qualquer coisa, e às vezes a pessoa usa o campo como
 * recado: uma terapeuta escreveu "Cuido de Várias Crianças. Sou Terapeuta!" e a
 * Ayla passou a dizer "a comunicação da Cuido de Várias Crianças. Sou
 * Terapeuta! tem pesado" (25/07).
 *
 * Aqui a Ayla PERCEBE isso e CONDUZ: em vez de seguir mandando engajamento em
 * cima de um nome que não é nome, ela explica como funciona e convida a pessoa a
 * escolher uma criança (nome + idade) — inclusive uma que ela atende, ou um caso
 * simulado, se for profissional querendo conhecer. Quando a pessoa responde, a
 * gente grava e a vida segue normal (auto-incorporação, sem formulário).
 */

// A leitura do campo do nome (regex pura) mora em `crianca-nome.ts` — este
// módulo puxa o cliente da Anthropic, e componentes de cliente precisam das
// funções puras sem arrastar o SDK junto. Reexportado pra não quebrar quem já
// importava daqui.
export {
  nomeUsavelCrianca,
  motivoNomeNaoNome,
  primeiroNome,
  primeiroNomeCriancaConfiavel,
  type MotivoNomeNaoNome,
} from "./crianca-nome";
import {
  nomeUsavelCrianca,
  motivoNomeNaoNome,
  primeiroNome,
  primeiroNomeCriancaConfiavel,
  type MotivoNomeNaoNome,
} from "./crianca-nome";

export type CriancaPendente = {
  estado: "unica";
  membroId: string;
  nomeCru: string;
  motivo: Exclude<MotivoNomeNaoNome, null>;
};
export type ConsultaCriancaPendente = CriancaPendente
  | { estado: "ambigua"; membros: Array<Omit<CriancaPendente, "estado">> }
  | { estado: "falhou" };

/**
 * A família tem algum nome utilizável definido? Se TODOS os membros têm
 * nome que não é nome, esta porta precisa resolver a identificação. Se pelo
 * menos um membro tem nome utilizável,
 * não é pendência desta porta. Dois pendentes exigem desambiguação; ordem de
 * criação não decide a identidade da pessoa.
 */
export async function criancaPendente(
  supabase: SupabaseClient,
  familyId: string,
): Promise<ConsultaCriancaPendente | null> {
  try {
    const { data, error } = await supabase
      .from("membros_atipicos")
      .select("id, nome, created_at")
      .eq("family_account_id", familyId)
      .eq("ativo", true)
      .order("created_at", { ascending: true });
    if (error) return { estado: "falhou" };
    const membros = data ?? [];
    if (!membros.length) return null; // sem membro é outro problema (onboarding)

    const pendentes: Array<Omit<CriancaPendente, "estado">> = [];
    for (const m of membros) {
      const motivo = motivoNomeNaoNome(m.nome as string);
      if (motivo === null) return null; // esta porta não resolve o alvo entre nomes utilizáveis
      pendentes.push({ membroId: m.id as string, nomeCru: (m.nome as string) ?? "", motivo });
    }
    if (pendentes.length > 1) return { estado: "ambigua", membros: pendentes };
    return pendentes.length === 1 ? { estado: "unica", ...pendentes[0] } : null;
  } catch { return { estado: "falhou" }; }
}

/**
 * O convite. Explica em uma frase POR QUE o Kolo pede uma criança específica
 * (é o que faz a ajuda ser sob medida), pede nome + idade, e abre a porta pro
 * caso profissional: pode ser uma criança que ela atende ou uma situação
 * simulada. Sem tom de erro de formulário — ninguém errou nada.
 */
export function templateConviteCriancaEspecifica(params: {
  nomeMae: string;
  motivo: Exclude<MotivoNomeNaoNome, null>;
}): string {
  const oi = `Oi, ${params.nomeMae} 💛`;

  if (params.motivo === "profissional") {
    return [
      `${oi} Vi no cadastro que você acompanha várias crianças — que bom ter você aqui.`,
      "",
      "Deixa eu te contar como eu funciono, pra você me aproveitar de verdade: eu me organizo em volta de *uma criança por vez*. É isso que me faz útil — eu vou guardando o que você me conta (o que funcionou, o que não funcionou, os padrões que aparecem) e as ideias vão ficando sob medida pra aquela criança, em vez de genéricas.",
      "",
      "Então o melhor jeito de me conhecer é escolher *uma* criança: me diz o primeiro nome e a idade, e me traz uma situação real — do tipo “trava na hora de sair de casa” ou “não aceita alimento novo”. Eu te devolvo caminhos concretos, do jeito que dá pra levar pra família.",
      "",
      "E pode ser um caso simulado para conversar sem alterar o cadastro, se você preferir testar primeiro. Do jeito que ficar mais fácil pra você 🌿",
    ].join("\n");
  }

  return [
    `${oi} Antes de continuar, preciso te pedir uma coisinha 🌿`,
    "",
    "Eu me organizo em volta de *uma criança específica* — é assim que eu consigo guardar o que você me conta e ir ficando sob medida, em vez de dar ideia genérica. Só que no cadastro o nome dela não veio.",
    "",
    "Me diz só o *primeiro nome e a idade* dela? Aí eu já sigo daqui, com você.",
  ].join("\n");
}

type Extraido = { nome: string | null; nome_citacao: string | null; idade_citacao: string | null };

const SYSTEM_EXTRAIR = `Você lê a resposta de uma pessoa que a Ayla acabou de convidar a escolher UMA criança específica (nome + idade). Extraia o que ela deu.

Devolva APENAS JSON: {"nome":"Lucas","nome_citacao":"Lucas, 6 anos","idade_citacao":"6 anos"}
- nome: só o PRIMEIRO nome da criança, como ela escreveu (capitalizado). null se ela não disse nome.
- nome_citacao: trecho literal da apresentação do nome, com contexto suficiente; nome curto pode vir na frase completa. null sem trecho.
- idade_citacao: trecho literal da idade da criança, preservando meses, fração, faixa, incerteza ou futuro ("vai fazer 5"). NÃO converta, arredonde ou calcule. Não trate data de nascimento como idade. null sem trecho.
- Se ela falou de si mesma, recusou, perguntou outra coisa ou deu só exemplo/simulação: todos null.
- Pode vir só nome ou só idade. Não invente nada, nem use nome da mãe/terapeuta como criança.`;

/** Produz candidatos com citação; somente o adaptador com fonte persistida pode salvar. */
export async function extrairCriancaDaResposta(texto: string): Promise<Extraido> {
  const vazio: Extraido = { nome: null, nome_citacao: null, idade_citacao: null };
  if (!texto.trim()) return vazio;
  try {
    const client = getAylaAnthropicClient();
    const resp = await client.messages.create({
      model: AYLA_MODEL,
      max_tokens: 120,
      system: SYSTEM_EXTRAIR,
      messages: [{ role: "user", content: texto.slice(0, 700) }],
    });
    const b = resp.content[0];
    const raw = b?.type === "text" ? b.text : "";
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) return vazio;
    const j = JSON.parse(m[0]) as { nome?: unknown; nome_citacao?: unknown; idade_citacao?: unknown };
    const nome = typeof j.nome === "string" ? primeiroNome(j.nome).slice(0, 40) : null;
    const trecho = (v: unknown) => typeof v === "string" && v.trim() && v.length <= 700 ? v.trim() : null;
    const nome_citacao = trecho(j.nome_citacao), idade_citacao = trecho(j.idade_citacao);
    // Nome que também não é nome (ela repetiu o recado) não serve.
    if (nome && !nomeUsavelCrianca(nome)) return vazio;
    return { nome: nome && nome_citacao ? nome : null, nome_citacao: nome ? nome_citacao : null, idade_citacao };
  } catch {
    console.warn("[ayla:crianca] extração não concluída");
    return vazio;
  }
}

/**
 * Confere os inbounds e o alvo antes de extrair. Grava só atributos ancorados
 * pela API canônica e confirma somente o recibo. Não ter dado reconhecido é
 * null; falha de conferência nunca se transforma em confirmação de salvamento.
 */
export async function resolverCriancaPendente(
  supabase: SupabaseClient,
  params: { familyId: string; pendente: CriancaPendente; texto: string; inboundId: string | readonly string[] },
): Promise<string | null> {
  const naoConferiu = "Não consegui conferir essas informações com segurança. Não confirmei nenhuma alteração no cadastro.";
  try {
    if (params.pendente.estado !== "unica") return naoConferiu;
    const ids = typeof params.inboundId === "string" ? [params.inboundId] : [...params.inboundId];
    if (!ids.length || ids.length > 12 || ids.some(id => !id || id !== id.trim()) || new Set(ids).size !== ids.length) return naoConferiu;
    const [{ data: membro, error: erroMembro }, { data: mensagens, error: erroFonte }] = await Promise.all([
      supabase.from("membros_atipicos").select("id").eq("id", params.pendente.membroId).eq("family_account_id", params.familyId).eq("ativo", true).maybeSingle(),
      supabase.from("ayla_messages").select("id, family_account_id, direcao, texto, recebida_em, created_at")
        .in("id", ids).eq("family_account_id", params.familyId).eq("direcao", "inbound"),
    ]);
    if (erroMembro || !membro || erroFonte || !mensagens || mensagens.length !== ids.length
      || ids.some(id => !mensagens.some(m => m.id === id))) return naoConferiu;
    const alvo = { family_account_id: params.familyId, membro_atipico_id: params.pendente.membroId };
    const valido = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
    const fontes: FonteFato[] = [];
    for (const m of mensagens) {
      if (m.family_account_id !== params.familyId || m.direcao !== "inbound") return naoConferiu;
      if (typeof m.texto !== "string" || !m.texto.trim()) continue;
      const em = valido(m.recebida_em) ? m.recebida_em : valido(m.created_at) ? m.created_at : null;
      if (!em) return naoConferiu;
      fontes.push({ id: `ayla_messages:${m.id}`, alvo, papel: "familia", texto: m.texto, em });
    }
    fontes.sort((a, b) => Date.parse(a.em!) - Date.parse(b.em!) || ids.indexOf(a.id.slice("ayla_messages:".length)) - ids.indexOf(b.id.slice("ayla_messages:".length)));
    const normal = (v: string) => v.normalize("NFC").replace(/\s+/g, " ").trim();
    const entrada = fontes.map(f => f.texto).join("\n\n");
    if (!entrada || normal(entrada) !== normal(params.texto)) return naoConferiu;
    const extraido = await extrairCriancaDaResposta(entrada);
    const patch: Record<string, unknown> = {}, atos: AtoIdentidade[] = [];
    const instante = new Date().toISOString(), operacaoId = `wa:identidade:${params.pendente.membroId}:${[...ids].sort().join(",")}`;
    const fonteDaCitacao = (citacao: string) => {
      const candidatas = fontes.filter(f => citacaoConfere(citacao, f.texto) || (citacao.length >= 2 && normal(citacao) === normal(f.texto)));
      if (candidatas.length !== 1) throw new Error("Fonte de identidade ambígua ou ausente.");
      return candidatas[0];
    };
    if (extraido.nome && extraido.nome_citacao) {
      const f = fonteDaCitacao(extraido.nome_citacao);
      atos.push(atoIdentidadeDeMensagem(f, alvo, { nome: extraido.nome_citacao }, instante, operacaoId));
      patch.nome = extraido.nome;
    }
    if (extraido.idade_citacao && !/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/u.test(extraido.idade_citacao)) {
      const f = fonteDaCitacao(extraido.idade_citacao);
      atos.push(atoIdentidadeDeMensagem(f, alvo, { idade_declarada: extraido.idade_citacao }, instante, operacaoId));
      patch.idade_declarada = idadeDeclarada(extraido.idade_citacao, f.em!);
    }
    if (!atos.length) return null;
    if (atos.some(a => Object.values(a.porAtributo ?? {}).some(q => /\b(simulad[oa]|fict[ií]ci[oa]|exemplo|personagem|faz de conta)\b/iu
      .test(q.fonte?.citacao_contexto ?? q.fonte?.citacao ?? "")))) {
      return "Podemos conversar sobre o exemplo sem alterar o nome ou a idade no cadastro.";
    }
    const ato: AtoIdentidade = { ...atos[0], porAtributo: Object.assign({}, ...atos.map(a => a.porAtributo)),
      camposAutorizados: atos.flatMap(a => [...(a.camposAutorizados ?? [])]), precisao: { idade_declarada: "aproximada" } };
    const recibo = await atualizarIdentidadeMembro(supabase, params.familyId, params.pendente.membroId, patch, ato);
    if ("erro" in recibo) return naoConferiu;
    if (patch.nome && recibo.linha.nome !== patch.nome) return naoConferiu;
    if (patch.idade_declarada) {
      const esperada = patch.idade_declarada as Record<string, unknown>;
      const salva = lerAtributoIdentidade(recibo.linha, "idade_declarada").valor as Record<string, unknown> | null;
      if (!salva || ["descricaoOriginal", "referencia_em", "valor", "unidade"].some(c => salva[c] !== esperada[c])) return naoConferiu;
    }
    const nomeRegistrado = primeiroNomeCriancaConfiavel(recibo.linha.nome as string | null);
    const detalhes = [patch.nome ? nomeRegistrado : "", extraido.idade_citacao && patch.idade_declarada ? `idade informada: ${extraido.idade_citacao}` : ""].filter(Boolean).join(", ");
    return recibo.status === "sem_mudanca" ? `Essas informações já estão registradas${detalhes ? `: ${detalhes}` : ""}. Não fiz uma nova alteração.`
      : `Anotado${detalhes ? `: ${detalhes}` : ""} 🌿 Vou usar essas informações para personalizar nossa conversa.`;
  } catch { return naoConferiu; }
}

/** Conserva a declaração; valor/unidade são apenas auxílio aproximado, nunca DOB. */
function idadeDeclarada(descricaoOriginal: string, referencia_em: string) {
  const base = { descricaoOriginal, referencia_em };
  if (/\b(vai|fazer|far[aá]|quase|entre|ou|cerca|uns|aproximad[oa]|aproximadamente|mais ou menos|talvez)\b/iu.test(descricaoOriginal)) return base;
  const umEMeio = descricaoOriginal.match(/\b(\d+)\s+an(?:o|os|inhos?)\s+e\s+meio\b/iu);
  if (umEMeio) {
    const valor = Number(umEMeio[1]) + 0.5;
    return valor <= 120 ? { ...base, valor, unidade: "anos" as const } : base;
  }
  const numeros = [...descricaoOriginal.matchAll(/\b(\d+(?:[.,]\d+)?)\s*(mes(?:es)?|anos?|aninhos?)\b/giu)];
  if (numeros.length !== 1) return base;
  const valor = Number(numeros[0][1].replace(",", ".")), unidade = /^mes/iu.test(numeros[0][2]) ? "meses" as const : "anos" as const;
  return Number.isFinite(valor) && valor >= 0 && valor <= (unidade === "meses" ? 1440 : 120) ? { ...base, valor, unidade } : base;
}
