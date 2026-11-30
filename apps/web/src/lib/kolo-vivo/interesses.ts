import { idDaContribuicao, lerDominioConhecimento, projetarValorContribuicao, type ContribuicaoConhecimento, type ContextoEscritaConhecimento, type PlanoMutacaoConhecimento } from "./conhecimento";
import { qualificarFonteFato, type FatoAceito, type FonteFato } from "@/lib/conhecimento/fato";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";

export type ColecaoInteresse = "temas" | "midia" | "materiais" | "musicas";
export const COLECOES_INTERESSE: readonly ColecaoInteresse[] = ["temas", "midia", "materiais", "musicas"];
export type InteressePerfil = {
  valor: string;
  colecao: ColecaoInteresse;
  origem: "conhecimento" | "legado";
  valencia: "gosta" | "evita";
  tipoEvitacao?: "gosto_negativo" | "restricao_operacional";
  contribuicaoId: string | null;
  natureza: ContribuicaoConhecimento["natureza"];
  certeza: ContribuicaoConhecimento["certeza"];
  estado: ContribuicaoConhecimento["estado"] | null;
  fonte: ContribuicaoConhecimento["fonte"];
  fonteEm: string | null;
  observadoEm: string | null;
  confirmadoEm: string | null;
  retirada?: ContribuicaoConhecimento["retirada"];
  motivo?: "data_ausente" | "data_antiga" | "evitado" | "substituido" | "legado" | "superado_por_relato_recente" | "nao_comprova_preferencia" | "reescrita_nao_aplicada";
};
export type InteressesPerfil = {
  atuaisConfirmados: InteressePerfil[];
  historicos: InteressePerfil[];
  incertos: InteressePerfil[];
  semConfirmacao: InteressePerfil[];
  candidatosLegados: string[];
  evitados: InteressePerfil[];
};
type PerfilInteresses = { family_account_id?: unknown; membro_atipico_id?: unknown; como_e?: unknown; categorias_extras?: unknown };
type OpcoesInteresses = { alvo?: { familyId: string; membroId: string }; agora?: Date };
const objeto = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
export const chaveInteresse = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("pt-BR");
export function listaInteresses(v: unknown): string[] {
  const itens = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : typeof v === "string" ? v.split(/[;,\n]+/) : [];
  return [...new Map(itens.map(x => x.trim()).filter(Boolean).map(x => [chaveInteresse(x), x])).values()];
}
const chave = (area: ColecaoInteresse, valor: string) => `${area}:${chaveInteresse(valor)}`;
const vazio = (): InteressesPerfil => ({ atuaisConfirmados: [], historicos: [], incertos: [], semConfirmacao: [], candidatosLegados: [], evitados: [] });
const COLECAO_GOSTOS: Readonly<Record<string, ColecaoInteresse>> = { hiperfocos: "temas", filmes: "midia", arte: "materiais", brincadeiras: "temas", nao_gosta: "temas" };
type EntradaCanonica = { contribuicao: ContribuicaoConhecimento; colecao: ColecaoInteresse; valores: string[]; removidos: string[]; negativa: boolean };
function entradasCanonicas(perfil: PerfilInteresses, alvo: { familyId: string; membroId: string }): EntradaCanonica[] {
  const entradas: EntradaCanonica[] = [];
  const extras = objeto(perfil.categorias_extras);
  for (const campo of ["como_e", "gostos"] as const) {
    const json = campo === "como_e" ? objeto(perfil.como_e) : objeto(extras.gostos);
    if (!Object.hasOwn(json, "conhecimento")) continue;
    const dominio = lerDominioConhecimento(json, { family_account_id: alvo.familyId, membro_atipico_id: alvo.membroId }, campo);
    for (const c of dominio.conhecimento.contribuicoes) {
      if (c.fonte && (c.fonte.alvo.family_account_id !== alvo.familyId || c.fonte.alvo.membro_atipico_id !== alvo.membroId)) throw new Error("Fonte fora do alvo.");
      const projecao = projetarValorContribuicao(c);
      if (campo === "como_e" && c.colecao) entradas.push({ contribuicao: c, colecao: c.colecao, valores: projecao.itens, removidos: projecao.removidos, negativa: false });
      else if (campo === "gostos" && c.subcampo && COLECAO_GOSTOS[c.subcampo]) entradas.push({ contribuicao: c, colecao: COLECAO_GOSTOS[c.subcampo], valores: projecao.itens, removidos: projecao.removidos, negativa: c.subcampo === "nao_gosta" });
    }
  }
  return entradas;
}

/** Sem consulta: o mesmo estado por item para conversa e artefatos. */
export function lerInteressesPerfil(perfil: PerfilInteresses | null | undefined, op: OpcoesInteresses = {}): InteressesPerfil {
  const r = vazio();
  if (!perfil) return r;
  const alvo = op.alvo;
  if (alvo && ((typeof perfil.family_account_id === "string" && perfil.family_account_id !== alvo.familyId)
    || (typeof perfil.membro_atipico_id === "string" && perfil.membro_atipico_id !== alvo.membroId))) return r;
  const comoE = objeto(perfil.como_e), extras = objeto(perfil.categorias_extras), pref = objeto(extras.preferencias);
  const evitar = new Set(listaInteresses(pref.evitar).map(chaveInteresse));
  const gerenciados = new Set<string>();
  const legadosImportados: string[] = [];
  let conhecimentoValido = false;
  const qualificados: InteressePerfil[] = [];
  if (alvo) {
    try {
      const entradas = entradasCanonicas(perfil, alvo);
      conhecimentoValido = Object.hasOwn(comoE, "conhecimento");
      const agora = (op.agora ?? new Date()).getTime();
      for (const entrada of entradas) for (const valor of [...entrada.valores, ...entrada.removidos]) {
        const c = entrada.contribuicao, colecao = entrada.colecao;
        const retiradaItem = c.retiradas_itens.find(r => chaveInteresse(r.valor) === chaveInteresse(valor));
        if (!entrada.negativa) gerenciados.add(chave(colecao, valor));
        const item: InteressePerfil = { valor, colecao, origem: "conhecimento", valencia: entrada.negativa ? "evita" : "gosta", tipoEvitacao: entrada.negativa ? "gosto_negativo" : undefined, contribuicaoId: c.id, natureza: c.natureza,
          certeza: c.certeza, estado: retiradaItem ? "retirado" : c.estado, fonte: c.fonte, fonteEm: c.fonte?.em ?? null, observadoEm: c.observado_em, confirmadoEm: c.confirmado_em, retirada: retiradaItem ?? c.retirada };
        if (retiradaItem) { r.historicos.push(item); continue; }
        if (c.estado === "retirado" || c.temporalidade === "historica") { r.historicos.push(item); continue; }
        if (c.estado !== "vigente") { r.semConfirmacao.push({ ...item, motivo: "substituido" }); continue; }
        if (c.reescrita_aplicada === false) { r.semConfirmacao.push({ ...item, motivo: "reescrita_nao_aplicada" }); continue; }
        if (c.natureza === "desconhecida" && c.fonte === null) {
          r.semConfirmacao.push({ ...item, motivo: "legado" });
          if (!entrada.negativa && !evitar.has(chaveInteresse(valor))) legadosImportados.push(valor);
          continue;
        }
        if (c.natureza !== "relato" || c.certeza !== "afirmada" || c.fonte?.papel !== "familia") { r.incertos.push(item); continue; }
        const clausula = c.citacao_contexto ?? c.citacao ?? c.valor;
        if (!entrada.negativa && (qualificarFonteFato(clausula, false, true).naoTestou || /\bn[aã]o\s+(?:gosta|gostou|curte|quer)\b/iu.test(clausula))) {
          r.incertos.push({ ...item, motivo: "nao_comprova_preferencia" }); continue;
        }
        const data = c.fonte.em ? Date.parse(c.fonte.em) : NaN;
        if (!Number.isFinite(data) || !Number.isFinite(agora) || data > agora) { r.semConfirmacao.push({ ...item, motivo: "data_ausente" }); continue; }
        if (agora - data > 90 * 86_400_000) { r.semConfirmacao.push({ ...item, motivo: "data_antiga" }); continue; }
        // A declaração familiar é evidência; clique de confirmação é outra
        // dimensão, não condição para autoaprendizado do relato atual.
        qualificados.push(item);
      }
    } catch { return vazio(); } // Não tratar envelope inválido/futuro como lista atual.
  }
  for (const item of qualificados) {
    const opostos = qualificados.filter(i => chaveInteresse(i.valor) === chaveInteresse(item.valor) && i.valencia !== item.valencia);
    const maisNovo = Math.max(-Infinity, ...opostos.map(i => Date.parse(i.fonteEm!)));
    if (maisNovo > Date.parse(item.fonteEm!)) { r.semConfirmacao.push({ ...item, motivo: "superado_por_relato_recente" }); continue; }
    if (item.valencia === "evita") r.evitados.push(item);
    else if (maisNovo === Date.parse(item.fonteEm!)) r.incertos.push({ ...item, motivo: "evitado" });
    else r.atuaisConfirmados.push(item);
  }
  // Evitar operacional pode coexistir com gostar; não revogá-lo por um relato
  // positivo. Legado mantém sua falta de origem/data, sem virar desgosto.
  for (const valor of listaInteresses(pref.evitar)) r.evitados.push({ valor, colecao: "temas", origem: "legado", valencia: "evita", tipoEvitacao: "restricao_operacional", contribuicaoId: null,
    natureza: "desconhecida", certeza: "desconhecida", estado: null, fonte: null, fonteEm: null, observadoEm: null, confirmadoEm: null, motivo: "legado" });
  // Sem alvo, nunca interpretar metadata como autoria deste membro. Só listas
  // legadas explicitamente presentes continuam candidatas, sem data presumida.
  const legados = new Map<string, InteressePerfil>();
  const adicionar = (area: ColecaoInteresse, valores: unknown) => {
    for (const valor of listaInteresses(valores)) {
      const id = chave(area, valor);
      if (gerenciados.has(id) || evitar.has(chaveInteresse(valor))) continue;
      legados.set(id, { valor, colecao: area, origem: "legado", valencia: "gosta", contribuicaoId: null, natureza: "desconhecida", certeza: "desconhecida",
        estado: null, fonte: null, fonteEm: null, observadoEm: null, confirmadoEm: null, motivo: "legado" });
    }
  };
  adicionar("temas", comoE.interesses);
  if (!conhecimentoValido) adicionar("temas", objeto(extras.como_e).interesses);
  for (const area of COLECOES_INTERESSE) adicionar(area, pref[area]);
  r.semConfirmacao.push(...legados.values());
  const resolvidos = new Set([...r.atuaisConfirmados, ...r.evitados, ...r.historicos].map(i => chaveInteresse(i.valor)));
  r.candidatosLegados = listaInteresses([...legadosImportados, ...[...legados.values()].map(i => i.valor)]).filter(v => !resolvidos.has(chaveInteresse(v)));
  return r;
}

/** Texto de contexto, sem IDs internos nem promover proposta/legado a gosto. */
export function contextoInteressesPerfil(estado: InteressesPerfil): string {
  const aviso = "Há registros omitidos ou abreviados neste contexto. Não inferir ausência, atualidade ou autorização para oferecer os itens não exibidos; conferir antes de usar.";
  const limite = 6000 - aviso.length - 1;
  const blocos: Array<[string, InteressePerfil[]]> = [
    ["Restrições ou gostos negativos; não oferecer automaticamente mesmo se também gostar", estado.evitados],
    ["Itens retirados ou explicitamente históricos; não usar como preferência atual", estado.historicos],
    ["Interesses atuais declarados pela família", estado.atuaisConfirmados],
    ["Sugestões/hipóteses incertas; não presumir gosto, aceite ou tentativa", estado.incertos],
    ["Registros sem confirmação de atualidade; não presumir gosto atual", estado.semConfirmacao],
  ];
  const linhas: string[] = []; let omitido = false;
  for (const [rotulo, itens] of blocos) {
    if (!itens.length) continue;
    if (itens.length > 8) omitido = true;
    let linha = `${rotulo}: `;
    for (const item of itens.slice(0, 8)) {
      const abreviado = item.valor.length > 160; if (abreviado) omitido = true;
      const valor = abreviado ? `${item.valor.slice(0, 159)}…` : item.valor;
      const trecho = `${linha.endsWith(": ") ? "" : "; "}${valor} [${item.colecao}; ${item.fonte?.papel === "familia" ? "relato da família" : "origem não confirmada"}; ${item.fonteEm ? `fonte em ${item.fonteEm.slice(0, 10)}` : "data não registrada"}${item.motivo === "reescrita_nao_aplicada" ? "; atualização não aplicada automaticamente; não usar como preferência atual ou nova evitação" : ""}${abreviado ? "; valor abreviado" : ""}]`;
      if ([...linhas, `${linha}${trecho}.`].join("\n").length > limite) { omitido = true; break; }
      linha += trecho;
    }
    if (!linha.endsWith(": ")) linhas.push(`${linha}.`);
  }
  return [...linhas, ...(omitido ? [aviso] : [])].join("\n");
}

export type ListasPreferencias = Record<ColecaoInteresse, string[]>;
type ParametrosPlano = { contexto: ContextoEscritaConhecimento; fonte: FonteFato };
const itemDoFato = (fato: FatoAceito): ItemKoloVivo => ({ camada: "camada1", campo: "como_e", subcampo: null, texto: fato.valor, operacao: "adicionar", fato });
function fatoInteresse(valor: string, colecao: ColecaoInteresse, p: ParametrosPlano, legado: boolean, sugestao = false): FatoAceito {
  const q = qualificarFonteFato(legado ? null : valor, false, !legado);
  return { habilidade_id: "como_e", camada: "camada1", campo: "como_e", subcampo: null, colecao, valor, operacao: "adicionar",
    citacao: legado ? null : valor, inferido: false, fonte: legado ? undefined : p.fonte,
    procedencia: { por: legado ? "sistema" : "familia", via: "perfil_manual", em: p.contexto.instante },
    natureza: legado ? "desconhecida" : sugestao ? "sugestao" : q.natureza,
    certeza: legado ? "desconhecida" : sugestao ? "incerta" : q.certeza,
    temporalidade: legado ? "desconhecida" : q.temporalidade === "historica" ? "historica" : "atual", observado_em: null };
}

/** Deltas e projeções calculados no snapshot imutável do único CAS. */
export function planejarEdicaoPreferencias(perfil: Readonly<Record<string, unknown>>, listas: ListasPreferencias, p: ParametrosPlano): PlanoMutacaoConhecimento {
  if (!p.contexto.alvo.membro_atipico_id) throw new Error("Preferências exigem membro explícito.");
  const comoE = objeto(perfil.como_e), pref = objeto(objeto(perfil.categorias_extras).preferencias);
  const dominio = lerDominioConhecimento(comoE, p.contexto.alvo, "como_e");
  const contribuicoes = dominio.conhecimento.contribuicoes.filter(c => c.colecao != null);
  const itens: ItemKoloVivo[] = [], retiradas = new Set<string>();
  const retiradasItens: Record<string, Array<{ id: string; valor: string }>> = {};
  const automaticos = entradasCanonicas(perfil, { familyId: p.contexto.alvo.family_account_id, membroId: p.contexto.alvo.membro_atipico_id })
    .filter(e => e.contribuicao.campo === "gostos" && !e.negativa && e.contribuicao.estado === "vigente");
  const antes = Object.fromEntries(COLECOES_INTERESSE.map(a => [a, listaInteresses(pref[a])])) as ListasPreferencias;
  const depois = Object.fromEntries(COLECOES_INTERESSE.map(a => [a, listaInteresses(listas[a])])) as ListasPreferencias;
  for (const area of COLECOES_INTERESSE) {
    const anteriores = new Set(antes[area].map(chaveInteresse)), desejados = new Set(depois[area].map(chaveInteresse));
    const novos = new Set(depois[area].filter(v => !anteriores.has(chaveInteresse(v))).map(chaveInteresse));
    const removidos = new Set(antes[area].filter(v => !desejados.has(chaveInteresse(v))).map(chaveInteresse));
    for (const e of automaticos.filter(e => e.colecao === area && e.valores.some(v => removidos.has(chaveInteresse(v))))) {
      const campo = e.contribuicao.campo;
      (retiradasItens[campo] ??= []).push(...e.valores.filter(v => removidos.has(chaveInteresse(v))).map(valor => ({ id: e.contribuicao.id, valor })));
    }
    const legados = listaInteresses([...antes[area], ...(area === "temas" ? listaInteresses(comoE.interesses) : [])]);
    for (const valor of legados) {
      const key = chaveInteresse(valor);
      if (novos.has(key) || contribuicoes.some(c => c.colecao === area && chaveInteresse(c.valor) === key) || automaticos.some(e => e.colecao === area && e.valores.some(v => chaveInteresse(v) === key))) continue;
      const fato = fatoInteresse(valor, area, p, true); itens.push(itemDoFato(fato));
      if (removidos.has(key)) retiradas.add(idDaContribuicao(fato, p.contexto));
    }
    for (const c of contribuicoes) if (c.colecao === area && c.estado === "vigente" && (removidos.has(chaveInteresse(c.valor)) || novos.has(chaveInteresse(c.valor)))) retiradas.add(c.id);
    for (const valor of depois[area]) if (novos.has(chaveInteresse(valor))) itens.push(itemDoFato(fatoInteresse(valor, area, p, false)));
    // Arrays são projeção. Um valor já retirado não é reativado por editar
    // outra lista; uma inclusão explícita posterior pode confirmá-lo de novo.
    depois[area] = depois[area].filter(v => novos.has(chaveInteresse(v)) || !contribuicoes.some(c => c.colecao === area && chaveInteresse(c.valor) === chaveInteresse(v) && c.estado === "retirado" && !contribuicoes.some(x => x.colecao === area && chaveInteresse(x.valor) === chaveInteresse(v) && x.estado === "vigente")));
  }
  const removidosTemas = new Set(antes.temas.filter(v => !depois.temas.some(x => chaveInteresse(x) === chaveInteresse(v))).map(chaveInteresse));
  const espelho = listaInteresses([...listaInteresses(comoE.interesses).filter(v => !removidosTemas.has(chaveInteresse(v))), ...depois.temas]);
  return { itens, retiradas: retiradas.size ? { como_e: [...retiradas] } : undefined,
    retiradasItens: Object.keys(retiradasItens).length ? retiradasItens : undefined,
    estruturados: { como_e: { interesses: espelho }, preferencias: depois } };
}

/** Ato de história legado é proposta, não prova de que a criança gosta. */
export function planejarEnriquecimentoInteresse(perfil: Readonly<Record<string, unknown>>, entrada: { area: "temas" | "materiais"; valor: string; finalidade: "tema_historia" | "informar_preferencia_atual" }, p: ParametrosPlano): PlanoMutacaoConhecimento {
  if (entrada.finalidade === "informar_preferencia_atual") {
    const pref = objeto(objeto(perfil.categorias_extras).preferencias);
    const listas = Object.fromEntries(COLECOES_INTERESSE.map(a => [a, listaInteresses(pref[a])])) as ListasPreferencias;
    // Uma declaração explícita nesta porta pode reafirmar um item antigo;
    // removê-lo da foto usada para delta força somente essa confirmação.
    const foto = structuredClone(perfil) as Record<string, unknown>;
    const extras = objeto(foto.categorias_extras), anteriores = { ...objeto(extras.preferencias) };
    anteriores[entrada.area] = listas[entrada.area].filter(v => chaveInteresse(v) !== chaveInteresse(entrada.valor));
    foto.categorias_extras = { ...extras, preferencias: anteriores };
    listas[entrada.area] = listaInteresses([...listas[entrada.area], entrada.valor]);
    return planejarEdicaoPreferencias(foto, listas, p);
  }
  return { itens: [itemDoFato(fatoInteresse(entrada.valor, entrada.area, p, false, true))] };
}
