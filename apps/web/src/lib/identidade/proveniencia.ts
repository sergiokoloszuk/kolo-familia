import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { qualificarFonteFato, citacaoConfere, type FonteFato } from "@/lib/conhecimento/fato";

const data = z.string().refine(s => Number.isFinite(Date.parse(s)), "Data inválida");
const fonteSchema = z.object({ id: z.string().min(1), por: z.enum(["usuario_autenticado", "familia", "ayla", "sistema", "desconhecido"]), usuario_id: z.string().nullable(), via: z.string().min(1), em: data.nullable().default(null), alvo: z.object({ family_account_id: z.string(), membro_atipico_id: z.string().nullable() }).optional(), referencia_id: z.string().optional(), citacao: z.string().max(2000).nullable().optional(), citacao_contexto: z.string().max(2000).nullable().optional() });
const registroSchema = z.object({ valor: z.unknown(), fonte: fonteSchema.nullable(), natureza: z.enum(["relato", "leitura", "hipotese", "desconhecida"]), certeza: z.enum(["afirmada", "incerta", "desconhecida"]), precisao: z.enum(["exata", "aproximada", "desconhecida"]), registrado_em: data.nullable(), confirmado_em: data.nullable(), estado: z.enum(["informado", "removido", "desconhecido"]) });
const metaSchema = z.object({ versao: z.literal(1), atributos: z.record(z.string(), z.object({ atual: registroSchema, historico: z.array(registroSchema).max(64) })), operacoes: z.array(z.string()).max(512), criacao_chave: z.literal("onboarding_conversacional").optional() }).strict();
export type RegistroIdentidade = z.infer<typeof registroSchema>;
export type ProvenienciaIdentidade = z.infer<typeof metaSchema>;
export type FonteIdentidade = z.infer<typeof fonteSchema>;
type QualidadeAtributo = { fonte?: FonteIdentidade; natureza?: RegistroIdentidade["natureza"]; certeza?: RegistroIdentidade["certeza"] };
export type AtoIdentidade = { fonte: FonteIdentidade; instante: string; operacaoId: string; correcaoExplicita: boolean; natureza?: RegistroIdentidade["natureza"]; certeza?: RegistroIdentidade["certeza"]; precisao?: Partial<Record<string, RegistroIdentidade["precisao"]>>; porAtributo?: Readonly<Record<string, QualidadeAtributo>>; camposAutorizados?: readonly string[] };
type Linha = Record<string, unknown>;
export type ReciboIdentidade = { status: "aplicado" | "sem_mudanca"; linha: Linha; atributos: string[] } | { status: "falhou" | "conflito"; erro: string };
const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u).refine(v => !Number.isNaN(Date.parse(v)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v, "Nascimento inválido").nullable();
const membroSchema = z.object({ nome: z.string().trim().min(2).max(120).optional(), data_nascimento: iso.optional(), genero: z.enum(["masculino", "feminino", "neutro"]).nullable().optional(), perfil: z.enum(["TEA", "TDAH", "Dislexia", "AHSD", "Outro", "EmInvestigacao"]).optional(), diagnosticos_formais: z.array(z.string().max(1000)).max(30).optional(), idade_declarada: z.object({ descricaoOriginal: z.string().min(1).max(2000), valor: z.number().nonnegative().optional(), unidade: z.enum(["meses", "anos"]).optional(), referencia_em: data }).strict().nullable().optional() }).strict();
const responsavelSchema = z.object({ nome_mae: z.string().trim().min(2).max(120).optional(), como_chamar: z.string().max(60).nullable().optional(), data_nascimento_mae: iso.optional(), papel: z.enum(["mae", "pai", "avo", "avoh", "outro"]).optional(), papel_outro: z.string().max(200).nullable().optional(), genero_responsavel: z.enum(["masculino", "feminino", "neutro"]).nullable().optional(), faixa_etaria: z.enum(["18-25", "26-35", "36-45", "46-59", "60+"]).nullable().optional() }).strict();
// JSONB não conserva ordem de chaves de objetos. Arrays dos atributos
// continuam ordenados; somente a representação do objeto é normalizada.
function atributoComparavel(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(atributoComparavel);
  if (valor && typeof valor === "object") return Object.fromEntries(Object.keys(valor).filter(chave => (valor as Record<string, unknown>)[chave] !== undefined).sort().map(chave => [chave, atributoComparavel((valor as Record<string, unknown>)[chave])]));
  return valor ?? null;
}
const igual = (a: unknown, b: unknown) => JSON.stringify(atributoComparavel(a)) === JSON.stringify(atributoComparavel(b));
const normalizarNome = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ").trim();
function nomeLiteral(nome: string, texto: string): boolean {
  const n = normalizarNome(nome).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Boolean(n) && new RegExp(`(?:^|[^\\p{L}\\p{N}])${n}(?=$|[^\\p{L}\\p{N}])`, "u").test(normalizarNome(texto));
}
function sujeitoAdultoExplicito(clausula: string, trecho: string, campo: "nome" | "idade_declarada", nomeCadastrado: unknown): boolean {
  const texto = normalizarNome(clausula), valor = normalizarNome(trecho).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ocorrencias = [...texto.matchAll(new RegExp(`(?:^|[^\\p{L}\\p{N}])(${valor})(?=$|[^\\p{L}\\p{N}])`, "gu"))];
  const nome = typeof nomeCadastrado === "string" ? normalizarNome(nomeCadastrado).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "";
  const crianca = campo === "nome"
    ? /\b(?:(?:ela|ele|(?:meu|minha|a|o)\s+(?:filho|filha|crianca|bebe))\s+(?:se\s+chama|chama-se|e)|nome\s+(?:dela|dele|da\s+crianca)\s+e|(?:mae|pai|responsavel)\s+(?:da|do|de))\b/gu
    : new RegExp(`\\b(?:ela|ele|(?:meu|minha|a|o)\\s+(?:filho|filha|crianca|bebe)${nome ? `|${nome}` : ""})\\s+(?:tem|vai\\s+fazer|faz|completou)\\b`, "gu");
  const adulto = campo === "nome" ? /\b(?:me\s+chamo|meu\s+nome\s+e|sou)\b/gu : /\b(?:tenho|vou\s+fazer|faco|completei|minha\s+idade)\b/gu;
  const ultimo = (s: string, re: RegExp) => Math.max(-1, ...[...s.matchAll(re)].map(m => m.index));
  return ocorrencias.some(m => {
    const prefixo = texto.slice(0, m.index + m[0].length);
    return ultimo(prefixo, adulto) > ultimo(prefixo, crianca);
  });
}
function legado(valor: unknown): RegistroIdentidade { return { valor: valor ?? null, fonte: null, natureza: "desconhecida", certeza: "desconhecida", precisao: "desconhecida", registrado_em: null, confirmado_em: null, estado: "desconhecido" }; }
export function lerProvenienciaIdentidade(json: unknown): ProvenienciaIdentidade {
  if (json === null || json === undefined || (typeof json === "object" && !Array.isArray(json) && !Object.keys(json).length)) return { versao: 1, atributos: {}, operacoes: [] };
  return metaSchema.parse(json);
}
/** Leitura usa a coluna canônica; metadata antiga/divergente não fabrica fonte. */
export function lerAtributoIdentidade(linha: Linha, campo: string): RegistroIdentidade {
  try {
    const meta = lerProvenienciaIdentidade(linha.identidade_proveniencia), item = meta.atributos[campo]?.atual;
    const valor = campo === "faixa_etaria" || campo === "idade_declarada" ? item?.valor : linha[campo];
    return item && igual(item.valor, valor) ? item : legado(valor);
  } catch { return legado(linha[campo]); } // Leitura da coluna continua útil; escrita estrita não apaga versão futura.
}
export type IdadeIdentidade = { anosExatos: number | null; nascimentoCadastrado: string | null; descricaoDeclarada: string | null; precisaoNascimento: RegistroIdentidade["precisao"] };
/** Só DOB explicitamente exata gera anos completos; idade/faixa nunca gera DOB. */
export function lerIdadeIdentidade(linha: Linha, op: { responsavel?: boolean; agora?: Date } = {}): IdadeIdentidade {
  const campo = op.responsavel ? "data_nascimento_mae" : "data_nascimento";
  const nascimento = lerAtributoIdentidade(linha, campo), declarada = lerAtributoIdentidade(linha, op.responsavel ? "faixa_etaria" : "idade_declarada");
  const nascimentoCadastrado = typeof linha[campo] === "string" ? linha[campo] as string : null;
  let anosExatos: number | null = null;
  if (nascimentoCadastrado && nascimento.precisao === "exata" && nascimento.certeza === "afirmada" && nascimento.natureza === "relato" && nascimento.fonte && nascimento.estado === "informado") {
    const agora = op.agora ?? new Date(), partes = nascimentoCadastrado.split("-").map(Number);
    if (partes.length === 3 && Number.isFinite(agora.getTime())) {
      const anos = agora.getUTCFullYear() - partes[0] - ((agora.getUTCMonth() + 1 < partes[1] || (agora.getUTCMonth() + 1 === partes[1] && agora.getUTCDate() < partes[2])) ? 1 : 0);
      if (anos >= 0 && anos <= 120) anosExatos = anos;
    }
  }
  const valor = declarada.valor;
  const descricao = typeof valor === "string" ? valor : valor && typeof valor === "object" && typeof (valor as { descricaoOriginal?: unknown }).descricaoOriginal === "string" ? (valor as { descricaoOriginal: string }).descricaoOriginal : null;
  const referencia = valor && typeof valor === "object" ? (valor as { referencia_em?: unknown }).referencia_em : declarada.fonte?.em;
  const descricaoDeclarada = descricao && declarada.estado !== "removido" ? `${descricao} (precisão ${declarada.precisao}; ${declarada.natureza}; referência ${typeof referencia === "string" ? referencia.slice(0, 10) : "não informada"})` : null;
  return { anosExatos, nascimentoCadastrado, descricaoDeclarada, precisaoNascimento: nascimento.precisao };
}
/** Mesmo qualificador nos canais; não expõe IDs técnicos ou fonte completa. */
export function formatarIdentidadeParaContexto(linha: Linha, op: { responsavel?: boolean; agora?: Date; compacto?: boolean } = {}): string {
  const nomeCampo = op.responsavel ? "nome_mae" : "nome", nome = lerAtributoIdentidade(linha, nomeCampo), idade = lerIdadeIdentidade(linha, op);
  const linhas: string[] = [];
  if (op.compacto) {
    const temNome = typeof linha[nomeCampo] === "string" && (linha[nomeCampo] as string).trim();
    const legadoCombinado = temNome && !nome.fonte && idade.nascimentoCadastrado && idade.precisaoNascimento === "desconhecida";
    if (legadoCombinado) linhas.push(`Nome/nascimento: origem/precisão desconhecidas (${idade.nascimentoCadastrado}).`);
    else if (temNome) linhas.push(nome.fonte ? `Nome: ${nome.natureza}; precisão ${nome.precisao}.` : "Nome no cadastro: origem desconhecida.");
    if (idade.anosExatos !== null) linhas.push(`Idade com precisão exata: ${idade.anosExatos}.`);
    else if (idade.nascimentoCadastrado && !legadoCombinado) linhas.push(`Nascimento cadastrado: ${idade.nascimentoCadastrado} (origem/precisão desconhecidas).`);
    if (idade.descricaoDeclarada) {
      const declarada = lerAtributoIdentidade(linha, op.responsavel ? "faixa_etaria" : "idade_declarada"), valor = declarada.valor;
      const obj = valor && typeof valor === "object" ? valor as { descricaoOriginal?: unknown; referencia_em?: unknown } : null;
      const descricao = typeof valor === "string" ? valor : typeof obj?.descricaoOriginal === "string" ? obj.descricaoOriginal : "";
      const referencia = typeof obj?.referencia_em === "string" ? obj.referencia_em : declarada.fonte?.em;
      const prefixo = `Idade declarada (precisão ${declarada.precisao}; ${declarada.natureza === "leitura" ? "leitura da Ayla" : declarada.natureza}; ref ${referencia?.slice(0, 10) ?? "desconhecida"}): `;
      const tetoDescricao = Math.max(16, Math.min(96, 220 - linhas.join("\n").length - prefixo.length - 22));
      const abreviada = descricao.length > tetoDescricao;
      // Qualificadores ficam fora do trecho abreviado; nenhuma aproximação
      // passa a nascimento/idade exata por um corte de conteúdo.
      linhas.push(`${prefixo}${JSON.stringify(abreviada ? descricao.slice(0, tetoDescricao) : descricao)}${abreviada ? " [trecho abreviado]" : ""}.`);
    }
    return linhas.join("\n");
  }
  if (typeof linha[nomeCampo] === "string" && (linha[nomeCampo] as string).trim()) linhas.push(`Nome no cadastro: ${JSON.stringify(linha[nomeCampo])} (${nome.fonte ? nome.natureza : "origem desconhecida"}; precisão ${nome.precisao}).`);
  if (idade.anosExatos !== null) linhas.push(`Idade em anos completos, calculada de nascimento informado com precisão exata: ${idade.anosExatos}.`);
  else if (idade.nascimentoCadastrado) linhas.push(`Nascimento no cadastro: ${idade.nascimentoCadastrado}; origem/precisão não comprovadas. Não deduzir aniversário ou idade exata de estimativa/legado.`);
  if (idade.descricaoDeclarada) linhas.push(`Idade/faixa declarada ou estimada: ${JSON.stringify(idade.descricaoDeclarada)}. Não converter em nascimento ou tratar como idade exata atual.`);
  return linhas.join("\n");
}
/** Só chamar com usuário resolvido da sessão no servidor. Nunca do payload UI. */
export function atoIdentidadeAutenticado(usuarioId: string, via: string, correcaoExplicita = false): AtoIdentidade {
  if (!usuarioId) throw new Error("Ato sem usuário autenticado.");
  const id = `identidade:${randomUUID()}`;
  const instante = new Date().toISOString();
  return { fonte: { id, por: "usuario_autenticado", usuario_id: usuarioId, via, em: instante }, instante, operacaoId: id, correcaoExplicita };
}
/** O chamador servidor relê a mensagem, seu papel, família e alvo antes daqui. */
export function atoIdentidadeDeMensagem(fonte: FonteFato, alvo: FonteFato["alvo"], citacoes: { nome?: string; idade_declarada?: string }, instante: string, operacaoId: string): AtoIdentidade {
  if (fonte.papel !== "familia" || !alvo.membro_atipico_id || fonte.alvo.family_account_id !== alvo.family_account_id || fonte.alvo.membro_atipico_id !== alvo.membro_atipico_id || !fonte.id || !fonte.em || !Number.isFinite(Date.parse(fonte.em)) || Date.parse(fonte.em) > Date.parse(instante)) throw new Error("Mensagem familiar sem origem/alvo/data verificados.");
  const porAtributo: Record<string, QualidadeAtributo> = {};
  for (const [campo, citacao] of Object.entries(citacoes)) {
    const nomeCurtoIntegral = campo === "nome" && citacao?.trim().length >= 2 && normalizarNome(citacao) === normalizarNome(fonte.texto);
    if (!["nome", "idade_declarada"].includes(campo) || !citacao || citacao.length > 2000 || (!citacaoConfere(citacao, fonte.texto) && !nomeCurtoIntegral)) throw new Error("Citação de identidade não comprovada.");
    const q = qualificarFonteFato(citacao, false, true, fonte.texto);
    if (q.pergunta || q.ambigua || q.natureza === "sugestao" || q.natureza === "leitura") throw new Error("Pergunta/interpretação não confirma identidade.");
    const origem: FonteIdentidade = { id: fonte.id, por: "familia", usuario_id: null, via: "whatsapp", em: fonte.em, alvo: { ...alvo }, referencia_id: fonte.id, citacao, citacao_contexto: q.clausula };
    porAtributo[campo] = { fonte: origem, natureza: q.natureza === "hipotese" ? "hipotese" : "relato", certeza: q.certeza };
  }
  const camposAutorizados = Object.keys(porAtributo), primeira = porAtributo[camposAutorizados[0]]?.fonte;
  if (!primeira) throw new Error("Nenhum atributo de identidade ancorado.");
  return { fonte: primeira, porAtributo, camposAutorizados, instante, operacaoId, correcaoExplicita: false, precisao: { idade_declarada: "aproximada" } };
}
function preparar(linha: Linha, entrada: Linha, ato: AtoIdentidade, responsavel: boolean, criacaoChave?: "onboarding_conversacional") {
  fonteSchema.parse(ato.fonte); data.parse(ato.instante);
  if (!ato.operacaoId || (ato.fonte.por === "usuario_autenticado" && !ato.fonte.usuario_id)) throw new Error("Fonte autenticada indisponível.");
  const valores: Linha = responsavel ? responsavelSchema.parse(entrada) : membroSchema.parse(entrada);
  const meta = structuredClone(lerProvenienciaIdentidade(linha.identidade_proveniencia));
  if (meta.operacoes.includes(ato.operacaoId)) return { payload: {}, meta, alterados: [] as string[] };
  const payload: Linha = {}, alterados: string[] = [];
  for (const [campo, valor] of Object.entries(valores)) {
    if (ato.camposAutorizados && !ato.camposAutorizados.includes(campo)) throw new Error("Atributo sem declaração autorizada.");
    const anterior = lerAtributoIdentidade(linha, campo);
    if (igual(anterior.valor, valor)) continue;
    const origem = fonteSchema.parse(ato.porAtributo?.[campo]?.fonte ?? ato.fonte);
    const humano = origem.por === "usuario_autenticado" || origem.por === "familia";
    const natureza = origem.por === "ayla" ? "leitura" : ato.porAtributo?.[campo]?.natureza ?? ato.natureza ?? (humano ? "relato" : "desconhecida");
    const certeza = origem.por === "ayla" ? "incerta" : ato.porAtributo?.[campo]?.certeza ?? ato.certeza ?? (humano ? "afirmada" : "desconhecida");
    const precisao = campo === "faixa_etaria" || campo === "idade_declarada" ? "aproximada" : ato.precisao?.[campo] ?? (humano ? "exata" : "desconhecida");
    if ((campo === "data_nascimento" || campo === "data_nascimento_mae") && valor !== null && (!humano || precisao !== "exata" || certeza !== "afirmada" || natureza !== "relato")) throw new Error("Idade aproximada não pode virar nascimento exato.");
    const virtual = campo === "faixa_etaria" || campo === "idade_declarada";
    if (!virtual && (!humano || natureza !== "relato" || certeza !== "afirmada")) throw new Error("Interpretação não substitui identidade física.");
    if (origem.por === "familia" && campo === "nome" && typeof valor === "string" && !nomeLiteral(valor, origem.citacao_contexto ?? origem.citacao ?? "")) throw new Error("Nome não consta na declaração autorizada.");
    if (origem.por === "familia" && (campo === "nome" || campo === "idade_declarada") && valor !== null) {
      const trecho = campo === "nome" ? valor as string : (valor as { descricaoOriginal: string }).descricaoOriginal;
      if (sujeitoAdultoExplicito(origem.citacao_contexto ?? origem.citacao ?? "", trecho, campo, linha.nome)) throw new Error("Declaração do próprio adulto não atualiza identidade da criança.");
    }
    if (origem.por === "familia" && campo === "idade_declarada" && valor && typeof valor === "object") {
      const idade = valor as { descricaoOriginal: string; referencia_em: string };
      if (idade.referencia_em !== origem.em || !origem.citacao || normalizarNome(idade.descricaoOriginal) !== normalizarNome(origem.citacao)) throw new Error("Idade declarada deve preservar o trecho e a data da mensagem autorizada.");
    }
    const novoScore = (certeza === "afirmada" ? 2 : certeza === "incerta" ? 1 : 0) + (precisao === "exata" ? 2 : precisao === "aproximada" ? 1 : 0);
    const velhoScore = (anterior.certeza === "afirmada" ? 2 : anterior.certeza === "incerta" ? 1 : 0) + (anterior.precisao === "exata" ? 2 : anterior.precisao === "aproximada" ? 1 : 0);
    if (anterior.fonte && novoScore < velhoScore && !(humano && ato.correcaoExplicita)) throw new Error("Dado confirmado exige correção humana explícita.");
    const antigaEm = anterior.fonte?.em ?? anterior.confirmado_em;
    if (anterior.fonte && anterior.certeza === "afirmada" && antigaEm && (!origem.em || Date.parse(origem.em) < Date.parse(antigaEm)) && !(origem.por === "usuario_autenticado" && ato.correcaoExplicita)) throw new Error("Fonte mais antiga ou sem data não substitui identidade confirmada.");
    const registro: RegistroIdentidade = { valor, fonte: origem, natureza, certeza, precisao, registrado_em: ato.instante, confirmado_em: humano && certeza === "afirmada" && precisao === "exata" ? origem.em : null, estado: valor === null ? "removido" : "informado" };
    meta.atributos[campo] = { atual: registro, historico: [...(meta.atributos[campo]?.historico ?? []), anterior] };
    if (campo !== "faixa_etaria" && campo !== "idade_declarada") payload[campo] = valor;
    alterados.push(campo);
  }
  if (alterados.length) meta.operacoes.push(ato.operacaoId);
  if (criacaoChave) meta.criacao_chave = criacaoChave;
  metaSchema.parse(meta);
  if (JSON.stringify(meta).length > 128_000) throw new Error("Limite de histórico de identidade atingido; dados preservados.");
  return { payload, meta, alterados };
}
function atoNoAlvo(ato: AtoIdentidade, alvo: FonteFato["alvo"]): AtoIdentidade {
  const completar = (fonte: FonteIdentidade): FonteIdentidade => {
    if (fonte.alvo && (fonte.alvo.family_account_id !== alvo.family_account_id || fonte.alvo.membro_atipico_id !== alvo.membro_atipico_id)) throw new Error("Fonte de identidade fora do alvo.");
    return fonte.por === "usuario_autenticado" ? { ...fonte, alvo: { ...alvo } } : fonte;
  };
  return { ...ato, fonte: completar(ato.fonte), porAtributo: Object.fromEntries(Object.entries(ato.porAtributo ?? {}).map(([campo, item]) => [campo, { ...item, ...(item.fonte ? { fonte: completar(item.fonte) } : {}) }])) };
}
async function salvar(supabase: SupabaseClient, tabela: "membros_atipicos" | "family_profiles", familyId: string, membroId: string | null, entrada: Linha, ato: AtoIdentidade, criar: boolean, criacaoChave?: "onboarding_conversacional"): Promise<ReciboIdentidade> {
  try {
    const idNovo = criar && tabela === "membros_atipicos" ? randomUUID() : membroId;
    ato = atoNoAlvo(ato, { family_account_id: familyId, membro_atipico_id: idNovo });
    let query = supabase.from(tabela).select("*").eq("family_account_id", familyId);
    if (membroId) query = query.eq("id", membroId);
    // Criação recebe novo ID do banco; não faz select do primeiro membro.
    const leitura = criar ? { data: null, error: null } : await query.maybeSingle();
    if (leitura.error) return { status: "falhou", erro: "Não consegui consultar a identidade antes de salvar." };
    const atual = leitura.data as Linha | null, versao = atual?.updated_at;
    if (!atual && tabela === "membros_atipicos" && !criar) return { status: "falhou", erro: "Pessoa não encontrada nesta família." };
    if (tabela === "membros_atipicos" && atual?.ativo === false) return { status: "falhou", erro: "Pessoa inativa; este fluxo não altera sua identidade." };
    for (const fonte of [ato.fonte, ...Object.values(ato.porAtributo ?? {}).map(p => p.fonte).filter((f): f is FonteIdentidade => Boolean(f))]) {
      if (fonte.por === "familia" && (!fonte.alvo || fonte.alvo.family_account_id !== familyId || fonte.alvo.membro_atipico_id !== membroId || !fonte.referencia_id || !fonte.citacao || !fonte.em)) return { status: "falhou", erro: "Fonte familiar não corresponde ao alvo." };
    }
    if (atual && typeof versao !== "string") return { status: "falhou", erro: "Identidade sem versão de concorrência; dados preservados." };
    const p = preparar(atual ?? {}, entrada, ato, tabela === "family_profiles", criacaoChave);
    if (!atual && ((tabela === "membros_atipicos" && (!p.payload.nome || !p.payload.perfil)) || (tabela === "family_profiles" && !p.payload.nome_mae))) return { status: "falhou", erro: "Identidade inicial incompleta; nenhum registro criado." };
    if (!p.alterados.length) return { status: "sem_mudanca", linha: atual ?? {}, atributos: [] };
    const payload = { ...p.payload, identidade_proveniencia: p.meta };
    let gravacao;
    if (atual) {
      let update = supabase.from(tabela).update(payload).eq("family_account_id", familyId).eq("updated_at", versao);
      if (membroId) update = update.eq("id", membroId);
      if (tabela === "membros_atipicos") update = update.eq("ativo", true);
      gravacao = await update.select("*").maybeSingle();
    } else gravacao = await supabase.from(tabela).insert({ ...payload, family_account_id: familyId, ...(tabela === "membros_atipicos" ? { id: idNovo, ativo: true } : {}) }).select("*").maybeSingle();
    if (gravacao.error) return { status: gravacao.error.code === "23505" ? "conflito" : "falhou", erro: "Não consegui confirmar a gravação da identidade. Reabra e confira." };
    if (!gravacao.data) return { status: "conflito", erro: "Identidade mudou durante a atualização; reabra e confira." };
    return { status: "aplicado", linha: gravacao.data as Linha, atributos: p.alterados };
  } catch (e) { return { status: "falhou", erro: e instanceof Error ? e.message : "Falha ao salvar identidade; dados preservados." }; }
}
export function atualizarIdentidadeMembro(supabase: SupabaseClient, familyId: string, membroId: string, entrada: Linha, ato: AtoIdentidade) { return salvar(supabase, "membros_atipicos", familyId, membroId, entrada, ato, false); }
export function criarIdentidadeMembro(supabase: SupabaseClient, familyId: string, entrada: Linha, ato: AtoIdentidade, criacaoChave?: "onboarding_conversacional") { return salvar(supabase, "membros_atipicos", familyId, null, entrada, ato, true, criacaoChave); }
export function salvarIdentidadeResponsavel(supabase: SupabaseClient, familyId: string, entrada: Linha, ato: AtoIdentidade) { return salvar(supabase, "family_profiles", familyId, null, entrada, ato, false); }
/** Conserva o insert em lote do wizard: não cria metade de um formulário válido. */
export async function criarIdentidadesMembros(supabase: SupabaseClient, familyId: string, entradas: readonly Linha[], ato: AtoIdentidade): Promise<{ status: "aplicado"; linhas: Linha[] } | { status: "falhou" | "conflito"; erro: string }> {
  try {
    const rows = entradas.map(entrada => {
      const id = randomUUID(), p = preparar({}, entrada, atoNoAlvo(ato, { family_account_id: familyId, membro_atipico_id: id }), false);
      if (!p.payload.nome || !p.payload.perfil) throw new Error("Identidade inicial incompleta.");
      return { id, family_account_id: familyId, ativo: true, ...p.payload, identidade_proveniencia: p.meta };
    });
    if (!rows.length) return { status: "falhou", erro: "Nenhuma identidade para criar." };
    const { data: gravadas, error } = await supabase.from("membros_atipicos").insert(rows).select("*");
    if (error || !gravadas || gravadas.length !== rows.length || rows.some(r => !gravadas.some(g => g.id === r.id && g.family_account_id === familyId))) return { status: error?.code === "23505" ? "conflito" : "falhou", erro: "Não consegui confirmar as identidades cadastradas." };
    return { status: "aplicado", linhas: gravadas as Linha[] };
  } catch (e) { return { status: "falhou", erro: e instanceof Error ? e.message : "Falha ao cadastrar identidades." }; }
}

/** Progresso só depois da persistência útil; não regride etapa já avançada. */
export async function avancarCheckpointPersistido(supabase: SupabaseClient, familyId: string, etapa: number): Promise<void> {
  const { data: gravada, error } = await supabase.from("family_accounts").update({ onboarding_step: etapa }).eq("id", familyId).lt("onboarding_step", etapa).select("id, onboarding_step").maybeSingle();
  if (error) throw new Error("Dados registrados, mas não consegui confirmar o avanço da etapa.");
  if (!gravada) {
    const { data: atual, error: leitura } = await supabase.from("family_accounts").select("id, onboarding_step").eq("id", familyId).maybeSingle();
    if (leitura || !atual || typeof atual.onboarding_step !== "number" || atual.onboarding_step < etapa) throw new Error("Não consegui confirmar o avanço da etapa.");
  }
}
