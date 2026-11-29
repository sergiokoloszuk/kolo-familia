import type { FalaPlano, RespostaConversaPlano } from "./conversa";

type Alvo = { familyId: string; membroId: string; planoId?: string };
type Pedido = { membroId: string; planoId?: string; conversaId?: string; turnoId: string; texto: string };
type Estado = { conversaId?: string; pendente?: { turnoId: string; texto: string }; envio?: Promise<RespostaConversaPlano> };
/** Adaptador de UI: conserva a chave de retry; autoridade e histórico são do servidor. */
export function criarTransporteConversaPlano(portas: {
  conversar: (p: Pedido) => Promise<RespostaConversaPlano>;
  carregar: (p: Omit<Pedido, "turnoId" | "texto">) => Promise<{ conversaId: string | null; historico: FalaPlano[] }>;
  novoId?: () => string;
}) {
  const estados = new Map<string, Estado>();
  const estado = (p: Alvo) => {
    const chave = JSON.stringify([p.familyId, p.membroId, p.planoId ?? null]);
    if (!estados.has(chave)) estados.set(chave, {});
    return estados.get(chave)!;
  };
  return {
    async carregar(p: Alvo) {
      const e = estado(p);
      const r = await portas.carregar({ membroId: p.membroId, planoId: p.planoId, conversaId: e.conversaId });
      if (r.conversaId) e.conversaId = r.conversaId;
      return r;
    },
    async conversar(p: Alvo & { texto: string }) {
      const e = estado(p), texto = p.texto.trim();
      if (!texto) throw new Error("Escreva uma mensagem para a Ayla.");
      if (e.pendente && e.pendente.texto !== texto) throw new Error("Primeiro repita a mensagem anterior para confirmar o que ficou salvo.");
      if (e.envio) return e.envio;
      e.pendente ??= { turnoId: (portas.novoId ?? (() => crypto.randomUUID()))(), texto };
      const turnoId = e.pendente.turnoId;
      e.envio = (async () => {
        const r = await portas.conversar({ membroId: p.membroId, planoId: p.planoId, conversaId: e.conversaId, turnoId, texto });
        if (r.turnoId !== turnoId || !r.texto.trim()) throw new Error("A resposta deste turno não foi confirmada.");
        if (r.persistido) { e.conversaId = r.conversaId; e.pendente = undefined; }
        return r;
      })();
      try { return await e.envio; } finally { e.envio = undefined; }
    },
  };
}
