import type { SupabaseClient } from "@supabase/supabase-js";
import type { FonteFato } from "@/lib/conhecimento/fato";
import { resolverFonteFamiliar } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro } from "./incorporar";
import { carregarPropostasWeb, marcarPropostaWebAplicada } from "./propostas-web";
import { origemDiarioConfere, type RegistroOrigemDiario } from "./origem-diario";
import { conferirReciboContribuicao } from "./recibo-conhecimento";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";

/** A fonte e o alvo são relidos pelo servidor, nunca recebidos do formulário. */
async function carregarRegistroDiario(supabase: SupabaseClient, familyId: string, membroId: string, diarioId: string) {
  const { data: membro, error: erroMembro } = await supabase.from("membros_atipicos")
    .select("id, nome, data_nascimento, perfil").eq("id", membroId)
    .eq("family_account_id", familyId).eq("ativo", true).maybeSingle();
  if (erroMembro || !membro) throw new Error("Membro não encontrado ou indisponível nesta família.");
  const { data: diario, error } = await supabase.from("diarios")
    .select("id, family_account_id, membro_atipico_id, data, conquista, desafio, observacao_livre, possivel_gatilho")
    .eq("id", diarioId).eq("family_account_id", familyId).eq("membro_atipico_id", membroId).eq("origem", "app").maybeSingle();
  if (error || !diario) {
    throw new Error("Não consegui conferir o diário salvo e sua origem.");
  }
  return { membro, diario };
}

function fonteCertificada(diario: RegistroOrigemDiario, prova: unknown): FonteFato {
  if (!origemDiarioConfere(diario, prova)) throw new Error("A origem original deste diário não pôde ser comprovada. O registro está preservado, sem atualização factual do Perfil.");
  const texto = [
    diario.conquista && `Conquista: ${diario.conquista}`,
    diario.desafio && `Desafio: ${diario.desafio}`,
    diario.observacao_livre && `Observação: ${diario.observacao_livre}`,
    diario.possivel_gatilho && `Possível gatilho (hipótese da família, não confirmado): ${diario.possivel_gatilho}`,
  ].filter(Boolean).join("\n");
  if (!texto) throw new Error("O diário não contém relato para revisar.");
  const fonte: FonteFato = {
    id: `diarios:${diario.id}`, alvo: { family_account_id: diario.family_account_id, membro_atipico_id: diario.membro_atipico_id },
    papel: "familia", texto, em: prova.capturadoEm,
  };
  return fonte;
}

export async function carregarFonteDiario(supabase: SupabaseClient, familyId: string, membroId: string, diarioId: string, prova: unknown) {
  const { membro, diario } = await carregarRegistroDiario(supabase, familyId, membroId, diarioId);
  return { membro, diario, fonte: fonteCertificada(diario, prova) };
}

export async function confirmarPerfilDoDiario(supabase: SupabaseClient, params: {
  familyId: string; membroId: string; diarioId: string; grupoId: string; ids: string[];
}) {
  const { diario } = await carregarRegistroDiario(supabase, params.familyId, params.membroId, params.diarioId);
  const alvo = { family_account_id: params.familyId, membro_atipico_id: params.membroId };
  const propostas = await carregarPropostasWeb(supabase, {
    alvo, via: "web_diario", referenciaId: params.diarioId, grupoId: params.grupoId, ids: params.ids,
  });
  // Conferir o lote inteiro antes da primeira alteração de Perfil.
  if (propostas.some(p => {
    const fonte = fonteCertificada(diario, p.provaFonte);
    if (p.conteudo.destino !== "perfil") return true;
    const i = p.conteudo.item, f = i.fato;
    return i.camada !== "camada1" || !f?.fonte || f.fonte.id !== fonte.id
      || f.fonte.alvo.family_account_id !== fonte.alvo.family_account_id
      || f.fonte.alvo.membro_atipico_id !== fonte.alvo.membro_atipico_id
      || f.fonte.papel !== fonte.papel || f.fonte.em !== fonte.em
      || !resolverFonteFamiliar(f.citacao ?? "", [fonte], fonte.alvo)
      || i.camada !== f.camada || i.campo !== f.campo || (i.subcampo ?? null) !== f.subcampo
      || i.texto !== f.valor || i.operacao !== f.operacao;
  })) {
    throw new Error("Selecione somente propostas de Perfil deste diário.");
  }
  const operacaoId = (id: string) => `web_diario:${params.diarioId}:${id}`;
  const conferirAnteriores = async (lote: Array<{ id: string; item: ItemKoloVivo }>) => {
    if (!lote.length) return;
    const { data: perfil, error } = await supabase.from("perfil_vivo_membro").select("*")
      .eq("family_account_id", params.familyId).eq("membro_atipico_id", params.membroId).maybeSingle();
    if (error || !perfil) throw new Error("Não consegui conferir a contribuição anterior no Perfil.");
    for (const { id, item } of lote) {
      if (!conferirReciboContribuicao(perfil, alvo, item, operacaoId(id))) {
        throw new Error("A contribuição anterior não está vigente no Perfil. A revisão não foi reaplicada.");
      }
    }
  };
  // Status da fila sozinho não comprova aplicação e nunca autoriza recriar dado retirado.
  await conferirAnteriores(propostas.flatMap(p => p.status === "aprovada" && p.conteudo.destino === "perfil" ? [{ id: p.id, item: p.conteudo.item }] : []));
  let count = 0;
  let jaRegistrados = 0;
  const replays: Array<{ id: string; item: ItemKoloVivo }> = [];
  for (const p of propostas) {
    if (p.conteudo.destino !== "perfil") continue;
    if (p.status === "aprovada") { jaRegistrados++; continue; }
    const fonte = fonteCertificada(diario, p.provaFonte);
    const instante = new Date().toISOString();
    const recibo = await aplicarContribuicoesNoMembro(supabase, fonte.alvo, [p.conteudo.item], {
      alvo: fonte.alvo, fontes: [fonte], instante,
      operacaoId: operacaoId(p.id),
      confirmacao: { fonteId: fonte.id, em: instante },
    });
    if ("erro" in recibo) throw new Error(recibo.erro);
    // Se a fila falhar, o replay reutiliza a mesma operação canônica, sem duplicar.
    if (recibo.status === "sem_mudanca") {
      if (!recibo.ids.length) throw new Error("Não consegui conferir o recibo canônico da contribuição anterior.");
      replays.push({ id: p.id, item: p.conteudo.item }); continue;
    }
    await marcarPropostaWebAplicada(supabase, params.familyId, p.id);
    count += recibo.quantidade;
  }
  // Um read para todos os replays pendentes, depois do recibo canônico sem escrita.
  await conferirAnteriores(replays);
  for (const p of replays) { await marcarPropostaWebAplicada(supabase, params.familyId, p.id); jaRegistrados++; }
  return { count, jaRegistrados };
}
