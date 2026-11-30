import type { SupabaseClient } from "@supabase/supabase-js";
import { avaliarFatos, resolverRegistroAncorado, type FonteFato } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia } from "./incorporar";
import { carregarPropostasWeb, marcarPropostaWebAplicada } from "./propostas-web";
import { hojeLocalISO } from "@/lib/idade";
import { conferirReciboContribuicao } from "./recibo-conhecimento";
import { citacaoCompativelComMembro } from "./fontes-conversa";

/** Chamado por actions autenticadas. Seleções do navegador são somente IDs. */
export async function confirmarPropostasConversa(
  supabase: SupabaseClient,
  params: { familyId: string; conversaId: string; grupoId: string; ids: string[] },
): Promise<string> {
  const { data: conversa, error } = await supabase.from("conversas")
    .select("id, membro_atipico_id").eq("id", params.conversaId)
    .eq("family_account_id", params.familyId).maybeSingle();
  if (error || !conversa) throw new Error("Não consegui conferir esta conversa.");
  const alvo = { family_account_id: params.familyId, membro_atipico_id: conversa.membro_atipico_id as string | null };
  const { data: membros, error: erroMembros } = await supabase.from("membros_atipicos")
    .select("id, nome, ativo").eq("family_account_id", params.familyId);
  if (erroMembros || (alvo.membro_atipico_id && !membros?.some(m => m.id === alvo.membro_atipico_id && m.ativo !== false))) throw new Error("Não consegui conferir a pessoa desta conversa.");
  const propostas = await carregarPropostasWeb(supabase, {
    alvo, via: "web_conversa", referenciaId: params.conversaId, grupoId: params.grupoId, ids: params.ids,
  });
  // Releitura independente: citação e papel não vêm do navegador nem só da fila.
  const { data: mensagens, error: erroFontes } = await supabase.from("mensagens_skill")
    .select("id, papel, conteudo, created_at").eq("conversa_id", params.conversaId);
  if (erroFontes) throw new Error("Não consegui conferir a origem das informações. O Perfil foi preservado.");
  const fontes: FonteFato[] = (mensagens ?? []).filter(m => m.papel === "user").map(m => ({
    id: `mensagens_skill:${m.id}`, alvo, papel: "familia", texto: m.conteudo, em: m.created_at ?? null,
  }));
  const compativel = (f: { citacao: string | null; fonte?: { id: string } }) => {
    const original = fontes.find(s => s.id === f.fonte?.id);
    return Boolean(original) && citacaoCompativelComMembro(f.citacao, alvo.membro_atipico_id, membros ?? [], original!.texto);
  };
  const agora = new Date().toISOString();
  let perfil = 0, registros = 0;
  // Valida TODO o lote antes da primeira escrita; conteúdo inválido não gera aplicação parcial.
  const validadas = propostas.map(p => {
    if (p.conteudo.destino === "perfil") {
      const item = p.conteudo.item, f = item.fato;
      if (!f?.fonte || f.fonte.alvo.family_account_id !== params.familyId || (f.camada === "camada1" && f.fonte.alvo.membro_atipico_id !== alvo.membro_atipico_id)) throw new Error("Proposta sem origem válida. Prepare uma nova.");
      const fontesDaProposta = fontes.filter(s => s.id === f.fonte!.id);
      const r = avaliarFatos({
        candidatos: [{ camada: f.camada, campo: f.campo, subcampo: f.subcampo, valor: f.valor, operacao: f.operacao, citacao: f.citacao, inferido: f.inferido }],
        temMembro: Boolean(alvo.membro_atipico_id), entradaNormalizada: fontes.map(s => s.texto).join("\n"),
        procedenciaBase: { via: "web_conversa", em: f.procedencia.em }, modo: "estrito", fontes: fontesDaProposta,
      });
      const fato = r.aceitos[0];
      if (!fato?.fonte || fato.fonte.id !== f.fonte.id) throw new Error("A origem desta proposta mudou. Prepare uma nova antes de salvar.");
      if (fato.camada === "camada1" && !compativel(fato)) throw new Error("A citação menciona outra pessoa; o Perfil foi preservado.");
      return { ...p, conteudo: { destino: "perfil" as const, item: { camada: fato.camada, campo: fato.campo, subcampo: fato.subcampo, texto: fato.valor, operacao: fato.operacao, fato } } };
    }
    const anterior = p.conteudo.registro;
    const registro = resolverRegistroAncorado(anterior.texto, anterior.citacao, fontes.filter(s => s.id === anterior.fonte.id));
    if (!alvo.membro_atipico_id || !registro || registro.fonte.id !== anterior.fonte.id) throw new Error("Não consegui conferir a origem do registro do diário.");
    if (!compativel(registro)) throw new Error("O registro menciona outra pessoa; o diário foi preservado.");
    return { ...p, conteudo: { ...p.conteudo, registro } };
  });
  // Um status da fila não autoriza recriar dados excluídos/corrigidos depois.
  // Conferir o lote aprovado inteiro antes de qualquer escrita pendente.
  for (const camada of ["camada1", "camada2"] as const) {
    const aprovadas = validadas.filter(p => p.status === "aprovada" && p.conteudo.destino === "perfil" && p.conteudo.item.camada === camada);
    if (!aprovadas.length) continue;
    const destino = { ...alvo, membro_atipico_id: camada === "camada1" ? alvo.membro_atipico_id : null };
    let q = supabase.from(camada === "camada1" ? "perfil_vivo_membro" : "perfil_vivo_familia").select("*").eq("family_account_id", params.familyId);
    if (camada === "camada1") q = q.eq("membro_atipico_id", alvo.membro_atipico_id!);
    const { data: salvo, error: erroRecibo } = await q.maybeSingle();
    if (erroRecibo || !salvo || aprovadas.some(p => p.conteudo.destino !== "perfil" || !conferirReciboContribuicao(salvo, destino, p.conteudo.item, `proposta:${p.id}`))) {
      throw new Error("A informação aprovada foi removida, corrigida ou não pôde ser conferida. Prepare uma nova proposta; o Perfil foi preservado.");
    }
  }
  for (const p of validadas) {
    if (p.status === "aprovada") {
      // Perfil: repetir a mesma operação relê o recibo canônico; não confiar só no status da fila.
      if (p.conteudo.destino === "diario") {
        const { data: diario, error: erroDiario } = await supabase.from("diarios").select("id")
          .eq("id", p.id).eq("family_account_id", params.familyId).eq("membro_atipico_id", alvo.membro_atipico_id!).maybeSingle();
        if (erroDiario || !diario) throw new Error("O registro anterior não pôde ser conferido.");
        registros++;
        continue;
      }
      perfil++;
      continue;
    }
    if (p.conteudo.destino === "perfil") {
      const item = p.conteudo.item, fato = item.fato!;
      const destino = { ...alvo, membro_atipico_id: item.camada === "camada1" ? alvo.membro_atipico_id : null };
      const contexto = { alvo: destino, fontes, instante: agora, operacaoId: `proposta:${p.id}`, confirmacao: { fonteId: fato.fonte!.id, em: agora } };
      const recibo = item.camada === "camada1"
        ? await aplicarContribuicoesNoMembro(supabase, destino, [item], contexto)
        : await aplicarContribuicoesNaFamilia(supabase, destino, [item], contexto);
      if ("erro" in recibo) throw new Error(recibo.erro);
      if (!recibo.ids.length) throw new Error("Não consegui confirmar a informação no Perfil.");
      if (recibo.status === "sem_mudanca") {
        let query = supabase.from(item.camada === "camada1" ? "perfil_vivo_membro" : "perfil_vivo_familia").select("*").eq("family_account_id", params.familyId);
        if (item.camada === "camada1") query = query.eq("membro_atipico_id", alvo.membro_atipico_id!);
        const { data: salvo, error: erroRecibo } = await query.maybeSingle();
        if (erroRecibo || !salvo || !conferirReciboContribuicao(salvo, destino, item, contexto.operacaoId)) throw new Error("O registro anterior foi retirado ou alterado. Prepare uma nova proposta; o Perfil foi preservado.");
      }
      perfil++;
    } else {
      const { campo, registro } = p.conteudo;
      // Incerteza é informação; aceitar guardar não a transforma em resultado confirmado.
      const rotulo = registro.certeza !== "afirmada" || registro.natureza === "hipotese" || registro.natureza === "sugestao"
        ? `${registro.natureza === "sugestao" ? "Sugestão mencionada" : "Hipótese relatada"}: ` : "";
      const texto = `${rotulo}${registro.texto}`;
      const { data: existente, error: erroBusca } = await supabase.from("diarios")
        .select("id, conquista, desafio").eq("id", p.id).eq("family_account_id", params.familyId)
        .eq("membro_atipico_id", alvo.membro_atipico_id!).maybeSingle();
      if (erroBusca) throw new Error("Não consegui conferir o registro anterior do diário.");
      if (existente) {
        if (existente[campo] !== texto) throw new Error("Este registro mudou. Confira o diário antes de continuar.");
      } else {
        const { data: gravado, error: erroGravacao } = await supabase.from("diarios").insert({
          id: p.id, family_account_id: params.familyId, membro_atipico_id: alvo.membro_atipico_id,
          data: hojeLocalISO(), [campo]: texto, origem: "app", incompleto: true,
        }).select("id").maybeSingle();
        if (erroGravacao || !gravado) throw new Error("Não consegui confirmar a gravação no diário.");
      }
      registros++;
    }
    await marcarPropostaWebAplicada(supabase, params.familyId, p.id);
  }
  return [perfil ? `${perfil} ${perfil === 1 ? "item" : "itens"} no Perfil` : "", registros ? `${registros} ${registros === 1 ? "registro" : "registros"} no diário` : ""].filter(Boolean).join(" · ");
}
