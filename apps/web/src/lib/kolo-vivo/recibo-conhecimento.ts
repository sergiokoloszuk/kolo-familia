import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";
import { lerDominioConhecimento, mesmoAlvo, projetarValorContribuicao, type AlvoConhecimento } from "./conhecimento";
import { membroCampoStorage } from "./campos";

/** Prova de replay, sem escrita: fila aprovada não é recibo do Perfil. */
export function conferirReciboContribuicao(
  perfil: Record<string, unknown>, alvo: AlvoConhecimento, item: ItemKoloVivo, operacaoId: string,
): boolean {
  const f = item.fato;
  if (!f?.fonte || !operacaoId || f.fonte.alvo.family_account_id !== alvo.family_account_id
    || (alvo.membro_atipico_id !== null && f.fonte.alvo.membro_atipico_id !== alvo.membro_atipico_id)
    || item.camada !== (alvo.membro_atipico_id === null ? "camada2" : "camada1")
    || f.camada !== item.camada || f.campo !== item.campo || f.valor !== item.texto
    || f.operacao !== item.operacao || f.subcampo !== (item.subcampo ?? null)) return false;
  const storage = alvo.membro_atipico_id === null ? "toplevel" : membroCampoStorage(item.campo);
  if (!storage) return false;
  const extras = perfil.categorias_extras as Record<string, unknown> | undefined;
  const dominio = lerDominioConhecimento(storage === "extras" ? extras?.[item.campo] : perfil[item.campo], alvo, item.campo).conhecimento;
  return dominio.operacoes.includes(operacaoId) && dominio.contribuicoes.some(c => {
    const atual = projetarValorContribuicao(c);
    return c.operacao_id === operacaoId && c.estado === "vigente" && !atual.removidos.length
      && atual.valor === item.texto && c.valor === item.texto && c.operacao === item.operacao
      && c.habilidade_id === f.habilidade_id && c.subcampo === (item.subcampo ?? null)
      && c.colecao === (f.colecao ?? null) && c.citacao === f.citacao
      && c.fonte?.id === f.fonte!.id && c.fonte.papel === f.fonte!.papel
      && c.fonte.em === f.fonte!.em && mesmoAlvo(c.fonte.alvo, f.fonte!.alvo);
  });
}
