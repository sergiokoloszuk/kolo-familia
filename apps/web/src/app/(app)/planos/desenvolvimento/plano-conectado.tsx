"use client";

import { PlanoV51, type ServicosPlanoV51 } from "@/components/plano-v51/plano-v51";
import type { MembroPlano, PlanoV51 as Plano } from "@/lib/plano-v51/dominio";
import { iniciarPlanoAction, registrarEventosAction, conversarNoPlanoAction, carregarConversaNoPlanoAction } from "./actions";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { selecionarCriancaAtiva } from "../../crianca-actions";
import { cancelarTrocaCrianca, confirmarCookieDaTroca, escopoDasCriancas, iniciarTrocaCrianca, useTrocaCrianca } from "../../crianca-em-troca";
import Link from "next/link";
import { criarTransporteConversaPlano } from "@/lib/plano-v51/transporte-conversa";

const servicosBase: ServicosPlanoV51 = {
  preparar: async () => { throw new Error("A criação deve ser confirmada pelo servidor."); },
  iniciar: iniciarPlanoAction,
  persistir: registrarEventosAction,
};
export function PlanoConectado(props: { familyId: string; nome: string; membros: MembroPlano[]; planos: Plano[]; planoInicialId?: string; membroInicialId?: string; temaInicial?: string }) {
  const [transporte] = useState(() => criarTransporteConversaPlano({ conversar: conversarNoPlanoAction, carregar: carregarConversaNoPlanoAction }));
  const servicos = useMemo<ServicosPlanoV51>(() => ({ ...servicosBase,
    conversar: p => transporte.conversar({ familyId: p.familyId, membroId: p.membroId, planoId: p.plano?.id, texto: p.texto }),
    carregarConversa: p => transporte.carregar(p),
  }), [transporte]);
  const troca = useTrocaCrianca();
  const [versaoDeEntrada] = useState(troca.versao);
  const router = useRouter();
  const escopo = escopoDasCriancas(props.membros.map(m => m.id));
  const trocaDaFamilia = troca.escopo === escopo;
  if (trocaDaFamilia && troca.pendente) return <p role="status">Carregando os planos da criança escolhida…</p>;
  const trocouNaBarra = trocaDaFamilia && troca.gravada && troca.versao !== versaoDeEntrada;
  const membroDoHistorico = trocouNaBarra ? troca.destinoId ?? undefined : props.membroInicialId;
  return <><nav aria-label="Histórico do Plano" className="mb-3 flex flex-wrap gap-3 text-sm">
    <Link className="inline-flex min-h-11 items-center underline" href={`/planos${membroDoHistorico ? `?membro=${encodeURIComponent(membroDoHistorico)}` : ""}`}>Planos anteriores</Link>
    <Link className="inline-flex min-h-11 items-center underline" href={`/evolucao/registros${membroDoHistorico ? `?membro=${encodeURIComponent(membroDoHistorico)}` : ""}`}>Registros anteriores</Link>
  </nav><PlanoV51 {...props} key={trocouNaBarra ? troca.versao : versaoDeEntrada}
    membroInicialId={trocouNaBarra ? troca.destinoId ?? undefined : props.membroInicialId}
    planoInicialId={trocouNaBarra ? undefined : props.planoInicialId}
    temaInicial={trocouNaBarra ? undefined : props.temaInicial}
    planosIniciais={props.planos} servicos={servicos}
    selecionarMembro={async id => {
      const versao = iniciarTrocaCrianca(escopo, id);
      if (versao === null) return;
      try {
        await selecionarCriancaAtiva(id);
        confirmarCookieDaTroca(versao);
        if (window.location.search) router.replace("/planos/desenvolvimento");
        else router.refresh();
      } catch (erro) {
        cancelarTrocaCrianca(versao, props.membroInicialId ?? "");
        throw erro;
      }
    }} /></>;
}
