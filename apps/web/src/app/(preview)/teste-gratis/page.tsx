import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PRECO_MENSAL_PREVIEW } from "../nova-home/constants";
import { Demonstracao } from "./demonstracao";
import styles from "./teste-gratis.module.css";

export const metadata: Metadata = {
  title: "Teste grátis com a Ayla",
  description: "Até 20 minutos de conversa com a Ayla sobre um desafio da sua rotina, com resumo no seu WhatsApp.",
  alternates: { canonical: "https://www.kolofamilia.com.br/teste-gratis" },
};

/** Quem assina depois do teste grátis: a origem fica marcada no cadastro. */
const ASSINAR_DEPOIS_DO_TESTE = "/signup?utm_source=teste_gratis&utm_medium=landing_page&utm_campaign=virada_2026_12";

export default function PaginaTesteGratis() {
  return (
    <main className={styles.pagina}>
      <span className={styles.haloRoxo} aria-hidden="true" />
      <span className={styles.haloAmarelo} aria-hidden="true" />
      <span className={styles.haloLilas} aria-hidden="true" />
      <header className={styles.topo}>
        <Link href="/" aria-label="Voltar à Kolo Família" className="inline-flex min-h-11 items-center">
          <Logo tone="light" />
        </Link>
      </header>
      <div className={styles.conteudo}>
        <Demonstracao preco={PRECO_MENSAL_PREVIEW} assinarHref={ASSINAR_DEPOIS_DO_TESTE} />
      </div>
    </main>
  );
}
