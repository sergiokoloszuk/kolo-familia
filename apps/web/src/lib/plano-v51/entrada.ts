import type { PlanoV51 } from "./dominio";

/** Retoma apenas uma escolha inequívoca; não inventa prioridade entre planos. */
export function entradaDoPlano(planos: PlanoV51[], familyId: string, membroId: string | null) {
  const base = "/planos/desenvolvimento";
  if (!membroId) return { href: base, titulo: "Escolher a criança e abrir o Plano", plano: null };
  const ativos = planos.filter(p => p.familyId === familyId && p.membroId === membroId && p.confirmado && p.situacao === "ativo");
  const plano = ativos.length === 1 ? ativos[0] : null;
  const href = `${base}?membro=${encodeURIComponent(membroId)}${plano ? `&plano=${encodeURIComponent(plano.id)}` : ""}`;
  return { href, titulo: plano ? "Retomar meu combinado" : ativos.length > 1 ? "Escolher um dos meus planos" : "Conversar e iniciar um plano", plano };
}
