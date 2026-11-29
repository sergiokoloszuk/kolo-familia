"use client";

import { useState, type ReactNode } from "react";
import { useTrocaCrianca } from "../../../crianca-em-troca";

export default function DetalheDaRotina({ children }: { children: ReactNode }) {
  const troca = useTrocaCrianca();
  const [versaoAoAbrir] = useState(troca.versao);

  // O cabeçalho pode receber o cookie novo antes de a navegação sair do detalhe.
  if (troca.pendente || (troca.gravada && troca.versao !== versaoAoAbrir)) {
    return <p role="status" className="py-6 text-sm text-muted-foreground">Carregando as rotinas da criança escolhida…</p>;
  }
  return children;
}
