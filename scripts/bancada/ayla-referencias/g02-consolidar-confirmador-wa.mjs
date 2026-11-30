import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const path=resolve("apps/web/src/lib/ayla/orchestrator.ts"),antes=readFileSync(path,"utf8");
const inicio=antes.indexOf("async function confirmarSugestaoPendente("),fim=antes.indexOf("// ============================================================\n// Helpers",inicio);
assert.ok(inicio>0&&fim>inicio);
const evidencia=resolve("outputs/g02-c2-20261123/confirmador-wa-antes.txt");assert.ok(!existsSync(evidencia));writeFileSync(evidencia,antes.slice(inicio,fim));
const novo=`async function confirmarSugestaoPendente(
  supabase: SupabaseClient, familyId: string, via: Via = "whatsapp_texto",
): Promise<{ texto: string; membro_atipico_id: string | null; nomeMembro: string | null; novaGravacao: boolean } | null> {
  const desde = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const { data: pendentes, error: erroFila } = await supabase.from("sugestao_perfil_vivos")
    .select("id, membro_atipico_id, camada, campo, texto_sugerido, created_at")
    .eq("family_account_id", familyId).eq("origem", "ayla").eq("status", "pendente")
    .gte("created_at", desde).order("created_at", { ascending: false }).limit(2);
  // Um "sim" sem referência não escolhe entre duas propostas.
  if (erroFila || pendentes?.length !== 1) return null;
  const sug = pendentes[0];
  if ((sug.camada !== "camada1" && sug.camada !== "camada2") || !sug.texto_sugerido?.trim()
    || (sug.camada === "camada1" && (!sug.membro_atipico_id || membroCampoStorage(sug.campo) === null))
    || (sug.camada === "camada2" && !CAMPOS_FAMILIA.includes(sug.campo))) return null;
  let nomeMembro: string | null = null;
  if (sug.membro_atipico_id) {
    const { data: membro, error } = await supabase.from("membros_atipicos").select("id, nome")
      .eq("id", sug.membro_atipico_id).eq("family_account_id", familyId).eq("ativo", true).maybeSingle();
    if (error || !membro) return null;
    nomeMembro = membro.nome;
  }
  const agora = new Date().toISOString();
  const alvo = { family_account_id: familyId, membro_atipico_id: sug.camada === "camada1" ? sug.membro_atipico_id : null };
  const fonte: FonteFato = { id: \`sugestao_perfil_vivos:\${sug.id}\`, alvo: { family_account_id: familyId, membro_atipico_id: sug.membro_atipico_id },
    papel: "ayla", texto: sug.texto_sugerido, em: sug.created_at ?? null };
  const fato: FatoAceito = { habilidade_id: habilidadeId(sug.campo, null), camada: sug.camada, campo: sug.campo, subcampo: null,
    valor: sug.texto_sugerido, operacao: "adicionar", citacao: sug.texto_sugerido, inferido: true,
    procedencia: { por: "ayla", via, em: agora }, fonte: { id: fonte.id, alvo: fonte.alvo, papel: fonte.papel, em: fonte.em },
    natureza: "sugestao", certeza: "incerta", temporalidade: "desconhecida" };
  const item = { camada: fato.camada, campo: fato.campo, subcampo: fato.subcampo, texto: fato.valor, operacao: fato.operacao, fato };
  const operacaoId = \`wa:sugestao:\${sug.id}\`;
  const contexto = { alvo, fontes: [fonte], instante: agora, operacaoId,
    validarEstadoAtual: (perfil: Readonly<Record<string, unknown>>) => {
      const extras = perfil.categorias_extras as Record<string, unknown> | undefined;
      const dominio = lerDominioConhecimento(alvo.membro_atipico_id && membroCampoStorage(item.campo) === "extras" ? extras?.[item.campo] : perfil[item.campo], alvo, item.campo).conhecimento;
      if (dominio.operacoes.includes(operacaoId) && !conferirReciboContribuicao(perfil, alvo, item, operacaoId)) throw new Error("Sugestão anterior retirada ou corrigida; não reaplicar.");
    } };
  const recibo = sug.camada === "camada1"
    ? await aplicarContribuicoesNoMembro(supabase, alvo, [item], contexto)
    : await aplicarContribuicoesNaFamilia(supabase, alvo, [item], contexto);
  if ("erro" in recibo || !recibo.ids.length) return null;
  const { data: aprovada, error: erroAprovacao } = await supabase.from("sugestao_perfil_vivos")
    .update({ status: "aprovada", decidido_em: agora }).eq("id", sug.id).eq("family_account_id", familyId)
    .eq("status", "pendente").select("id").maybeSingle();
  if (erroAprovacao || !aprovada) {
    await logEvent({ kind: "perfil_fila_confirmacao_falhou", severity: "error", family_account_id: familyId,
      message: "Sugestão no Perfil; confirmação da fila pendente.", payload: { sugestao_id: sug.id } });
    return null;
  }
  return { texto: sug.texto_sugerido, membro_atipico_id: alvo.membro_atipico_id, nomeMembro, novaGravacao: recibo.status === "aplicado" };
}

`;
let depois=antes.slice(0,inicio)+novo+antes.slice(fim);
depois=depois.replace('aplicarContribuicoesNoMembro, aplicarItensNaFamilia','aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia');
depois=depois.replace('import type { Via } from "@/lib/conhecimento/fato";', 'import { habilidadeId, type Via, type FonteFato, type FatoAceito } from "@/lib/conhecimento/fato";\nimport { lerDominioConhecimento } from "@/lib/kolo-vivo/conhecimento";');
const anexaInicio=depois.indexOf('/** Anexa um fato curto ao texto da seção, sem substituir o que já existe. */');
const anexaFim=depois.indexOf('const CAMPOS_FAMILIA =',anexaInicio);
assert.ok(anexaInicio>0&&anexaFim>anexaInicio);depois=depois.slice(0,anexaInicio)+depois.slice(anexaFim);
writeFileSync(path,depois); console.log("Confirmador legado usa aplicador canônico, fonte Ayla e guarda antes do replay.");
