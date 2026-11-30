"use server";

import { conferirAcessoAoPlano } from "@/lib/plano-v51/acesso";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { gravarEventosPlano } from "@/lib/plano-v51/repositorio";
import { iniciarPlano, membroDoPlano } from "@/lib/plano-v51/servico";
import { gerarParaPlano } from "@/lib/plano-v51/gerador";
import { loteSchema } from "@/lib/plano-v51/contrato";
import { criarPlanoV51 } from "@/lib/plano-v51/dominio";

async function contextoAutorizado() {
  // Conferir também em cada Server Action. O layout/menu não é autorização.
  const { supabase, family, user } = await conferirAcessoAoPlano();
  await requireActiveWrite(family.id);
  return { db: supabase, familyId: family.id as string, userId: user?.id };
}
export async function iniciarPlanoAction(input: unknown) {
  const { db, familyId } = await contextoAutorizado();
  return iniciarPlano(db, createServiceRoleClient(), familyId, input);
}
export async function registrarEventosAction(input: unknown) {
  const { db, familyId } = await contextoAutorizado();
  const lote = loteSchema.parse(input);
  const membro = await membroDoPlano(db, familyId, lote.membroId);
  return gravarEventosPlano(db, familyId, lote, new Date().toISOString(), async (proximo, anterior) => {
    // Desenvolver a devolutiva DEPOIS de investigar. Digitar/navegar não chama IA.
    if (anterior.confirmado || !(anterior.passo <= 2 && proximo.passo === 3 && lote.eventos.some(e => e.acao.tipo === "avancar"))) return proximo;
    const gerado = await gerarParaPlano({ db, auditoria: createServiceRoleClient(), familyId, membro, titulo: proximo.titulo, relato: proximo.relatoHoje, plano: proximo });
    if (!gerado.conteudo) throw new Error("A devolutiva não foi confirmada.");
    // A mesma validação de origem usada na criação. Não converter interpretação em relato.
    criarPlanoV51({ id: proximo.id, familyId, membro, titulo: proximo.titulo, relato: proximo.relatoHoje, conteudo: gerado.conteudo, agora: proximo.criadoEm });
    return { ...proximo, objetivo: proximo.objetivo === anterior.conteudo.objetivo ? gerado.conteudo.objetivo : proximo.objetivo,
      conteudo: { ...gerado.conteudo, perguntas: proximo.conteudo.perguntas },
      estrategiaId: null, depois: [], frases: [], alcance: 3,
      estados: Object.fromEntries(gerado.conteudo.estrategias.map(e => [e.id, "proposto" as const])) };
  });
}
export async function conversarNoPlanoAction(input: unknown) {
  const contexto = await contextoAutorizado();
  const { conversarPlano } = await import("@/lib/plano-v51/servico");
  const autorId = "userId" in contexto && typeof contexto.userId === "string" ? contexto.userId : undefined;
  return conversarPlano(contexto.db, createServiceRoleClient(), contexto.familyId, input, autorId);
}
export async function carregarConversaNoPlanoAction(input: unknown) {
  const { db, familyId } = await conferirAcessoAoPlano().then(c => ({ db: c.supabase, familyId: c.family.id as string }));
  const { carregarConversaPlano } = await import("@/lib/plano-v51/servico");
  return carregarConversaPlano(db, familyId, input);
}
