"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const grupos = [
  { nome: "Comercial", itens: [
    ["/dashboards", "Painel de tráfego"], ["/admin/aquisicao", "Aquisição"], ["/admin/jornada", "Jornada"],
    ["/admin/crm", "CRM"], ["/admin/virada", "Virada comercial"], ["/admin/familias", "Famílias"],
    ["/admin/campanhas", "Campanhas"], ["/admin/convites", "Convites e Beta"],
    ["/admin/afiliados", "Afiliados"], ["/admin/cortesias", "Cortesias"],
  ] },
  { nome: "Ayla · conteúdo e teste", itens: [
    ["/admin/ayla", "Ayla e mensagens"], ["/admin/boas-praticas", "Boas práticas"], ["/admin/skills", "Skills"],
    ["/admin/prompts", "Prompts"], ["/admin/qualidade", "Qualidade das conversas"], ["/admin/documentos", "Documentos"], ["/admin/regras", "Regras"],
    ["/admin/vetos", "Vetos"], ["/admin/padroes", "Padrões"], ["/admin/demonstracao", "Simular a demonstração da landing"],
    ["/admin/jornada-temas", "Prototipar jornada por temas"],
    ["/admin/especialistas-teste", "Testar Ayla por Tema"],
    ["/admin/inteligencia", "Testar versões do Core"],
  ] },
  { nome: "Uso e saúde", itens: [
    ["/admin/comportamento", "Comportamento"], ["/admin/uso-api", "Uso e custo de API"], ["/admin/feedback", "Feedback"],
    ["/admin/snapshots", "Evolução mensal"], ["/admin/observabilidade", "Observabilidade"], ["/admin/teste", "Teste de conta"],
    ["/admin/co-acessos", "Co-acessos"], ["/admin/admins", "Administradores"],
  ] },
];

export function AdminNav() {
  const pathname = usePathname();
  return <nav aria-label="Navegação admin" className="grid gap-2 md:grid-cols-3">
    {grupos.map(({ nome, itens }) => {
      const atual = itens.find(([href]) => pathname === href || pathname.startsWith(href + "/") ||
        (href === "/admin/ayla" && pathname === "/admin/mensagens") ||
        (href === "/admin/convites" && pathname === "/admin/beta"));
      return <details key={nome + pathname} className="rounded-lg bg-white/10 px-3 py-2" open={!!atual}>
        <summary className="cursor-pointer text-sm font-semibold">{nome}</summary>
        <div className="mt-2 flex flex-wrap gap-1">
          {itens.map(([href, label]) => <Link key={href} href={href} aria-current={atual?.[0] === href ? "page" : undefined}
            className={atual?.[0] === href ? "rounded-lg bg-brand-yellow px-3 py-2 text-xs font-semibold text-brand-purple-dark" : "rounded-lg px-3 py-2 text-xs hover:bg-white/15"}>{label}</Link>)}
        </div>
      </details>;
    })}
  </nav>;
}
