import { lerDominioConhecimento, projetarValorContribuicao, type AlvoConhecimento, type ContribuicaoConhecimento } from "./conhecimento";
import { MEMBRO_CAMPOS_TOPLEVEL, MEMBRO_CAMPOS_EXTRAS } from "./campos";

export function qualificarPerfilParaModelo<T extends object>(perfil: T | null, alvo: AlvoConhecimento, op: { legado?: boolean } = {}): T | null {
  if (!perfil) return null;
  const dados = perfil as Record<string, unknown>;
  const extrasOriginais = dados.categorias_extras as Record<string, unknown> | null | undefined;
  const extras = { ...(extrasOriginais ?? {}) };
  const copia: Record<string, unknown> = { ...perfil, categorias_extras: extras };
  for (const campo of MEMBRO_CAMPOS_TOPLEVEL) {
    const valor = (perfil as Record<string, unknown>)[campo];
    if (op.legado === false && (!valor || typeof valor !== "object" || !Object.hasOwn(valor, "conhecimento"))) continue;
    const projecao = contextoConhecimento(valor, alvo, campo);
    if (projecao) copia[campo] = { ...(valor as Record<string, unknown>), texto: projecao.texto };
  }
  for (const campo of MEMBRO_CAMPOS_EXTRAS) {
    const valor = extrasOriginais?.[campo];
    if (op.legado === false && (!valor || typeof valor !== "object" || !Object.hasOwn(valor, "conhecimento"))) continue;
    const projecao = contextoConhecimento(valor, alvo, campo);
    if (projecao) extras[campo] = { ...(valor as Record<string, unknown>), texto: projecao.texto };
  }
  return copia as T;
}

/** Projeção para orientação; o envelope e a fila não viram texto de conversa. */
export function contextoConhecimento(
  json: unknown,
  alvo: AlvoConhecimento,
  campo: string,
): { texto: string; indisponivel: boolean; ids: string[] } | null {
  if (!json || typeof json !== "object") return null;
  if (!Object.hasOwn(json, "conhecimento")) {
    const texto = (json as { texto?: unknown }).texto;
    if (typeof texto !== "string" || !texto.trim()) return null;
    return { texto: `[Registro anterior; origem e data da informação desconhecidas] ${texto}`, indisponivel: false, ids: [] };
  }
  try {
    const { conhecimento } = lerDominioConhecimento(json, alvo, campo);
    if (conhecimento.contribuicoes.some(c => c.fonte && (
      c.fonte.alvo.family_account_id !== alvo.family_account_id ||
      (alvo.membro_atipico_id !== null && c.fonte.alvo.membro_atipico_id !== alvo.membro_atipico_id)
    ))) throw new Error("Fonte fora do alvo.");
    const projecoes = new Map(conhecimento.contribuicoes.map(c => [c.id, projetarValorContribuicao(c)]));
    const vigentes = conhecimento.contribuicoes.filter(c => c.estado === "vigente" && projecoes.get(c.id)!.valor);
    const retiradas = conhecimento.contribuicoes.filter(c => c.estado === "retirado").slice(-8);
    const retiradasParciais = conhecimento.contribuicoes.filter(c => c.estado === "vigente" && projecoes.get(c.id)!.removidos.length).slice(-8);
    const linhas: string[] = [];
    if (retiradas.length) linhas.push(`Atualização posterior: itens retirados do cadastro, não usar como interesses atuais: ${retiradas.map(c => c.valor).join("; ")}. Isso não prova que eram gostos reais anteriormente.`);
    if (retiradasParciais.length) linhas.push(`Atualização posterior: itens retirados de grupos, não usar como interesses atuais: ${retiradasParciais.flatMap(c => projecoes.get(c.id)!.removidos).join("; ")}. Os itens restantes conservam a origem e as datas anteriores.`);
    const datadas = vigentes.filter(c => c.fonte !== null).sort((a, b) => (Date.parse(b.fonte?.em ?? "") || 0) - (Date.parse(a.fonte?.em ?? "") || 0));
    const escolhidas = [...datadas, ...vigentes.filter(c => c.fonte === null)].slice(0, 12);
    for (const c of escolhidas) {
      const em = c.fonte?.em && Number.isFinite(Date.parse(c.fonte.em)) ? `; fonte em ${c.fonte.em.slice(0, 10)}` : "; data da informação não registrada";
      linhas.push(`[${rotulo(c)}${c.temporalidade === "historica" ? "; histórico" : ""}${em}] ${projecoes.get(c.id)!.valor.slice(0, 1200)}`);
    }
    if ((retiradas.length || retiradasParciais.length) && vigentes.some(c => c.fonte === null)) linhas.push("A retirada explícita prevalece sobre frases antigas sem origem/data. Não renovar informações por data de edição do domínio.");
    return { texto: linhas.join("\n"), indisponivel: false, ids: [...new Set([...escolhidas, ...retiradas, ...retiradasParciais].map(c => c.id))] };
  } catch {
    return { texto: "Informações deste domínio indisponíveis nesta leitura; não concluir ausência nem atribuir conteúdo a esta pessoa.", indisponivel: true, ids: [] };
  }
}

function rotulo(c: ContribuicaoConhecimento): string {
  if (c.reescrita_aplicada === false) return "Registro de correção não aplicado; não substitui a informação vigente";
  if (!c.fonte || c.natureza === "desconhecida") return "Registro anterior; origem e atualidade desconhecidas";
  if (c.natureza === "sugestao") return "Sugestão mencionada; não comprova aceite, tentativa ou resultado";
  if (c.natureza === "leitura" || c.fonte.papel === "ayla") return "Interpretação da Ayla; não é relato confirmado da família";
  if (c.natureza === "hipotese") return "Hipótese relatada; não confirmada";
  if (c.natureza === "tentativa") return "Tentativa relatada; não presumir resultado";
  if (c.natureza === "resultado") return "Resultado relatado no contexto; não é eficácia geral";
  if (c.certeza === "incerta") return "Informação incerta; a confirmar";
  return c.fonte.papel === "familia" ? "Relato da família" : "Informação registrada; autoria não familiar";
}
