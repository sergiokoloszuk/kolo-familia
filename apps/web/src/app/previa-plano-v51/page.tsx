import { notFound } from "next/navigation";
import { PASSOS } from "@/lib/plano-v51/dominio";
import { PreviaPlano } from "./previa";

/** Laboratório visual. Só abre com o marcador fictício. Não grava e não chama modelo. */
export default async function PreviaPlanoPage({ searchParams }: { searchParams: Promise<{ lab?: string; etapa?: string }> }) {
  const { lab, etapa } = await searchParams;
  if (lab !== "QA-GROK-20261130") notFound();
  const pedida = etapa || "entrada";
  if (pedida !== "entrada" && pedida !== "entender" && !PASSOS.some(passo => passo.id === pedida)) notFound();
  return <PreviaPlano etapa={pedida} />;
}
