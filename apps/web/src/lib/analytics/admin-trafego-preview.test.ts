import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { vi } from "vitest";
import { telaDeRota } from "./telas";
import { rotulosTrafego } from "./rotulos-trafego";

const { acesso, resumo, metricas } = vi.hoisted(() => ({
  acesso: vi.fn(), resumo: vi.fn(), metricas: vi.fn(),
}));
vi.mock("@/lib/auth/require-dashboard", () => ({ requireDashboard: acesso }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));
vi.mock("./demo-conversao", async original => ({
  ...await original<typeof import("./demo-conversao")>(), totaisFeedbackAjuda: resumo, metricasDemo: metricas,
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/admin" }));
import FeedbackPage from "@/app/(app)/dashboards/feedback/page";
import Aquisicao from "@/app/(app)/dashboards/page";
import { AdminNav } from "@/app/admin/nav";

describe("Admin e tráfego", () => {
  it("exibe erro de consulta no lugar do estado vazio", async () => {
    acesso.mockResolvedValue({ isAdmin: false });
    resumo.mockResolvedValue([{ label: "Elogios", total: "erro" }]);
    const erro = renderToStaticMarkup(await FeedbackPage());
    expect(erro).toContain('role="alert"');
    expect(erro).not.toContain("ainda não registrou");
    resumo.mockResolvedValue([{ label: "Elogios", total: 0 }]);
    expect(renderToStaticMarkup(await FeedbackPage())).toContain("ainda não registrou");
  });
  it("mantém cliques isolados da conversão e ignora parâmetros de ficha individual", async () => {
    acesso.mockResolvedValue({ isAdmin: false });
    metricas.mockResolvedValue({ iniciadas: 10, usadas: 2, cliquesNaAssinatura: 4 });
    const html = renderToStaticMarkup(await Aquisicao({ searchParams: Promise.resolve({}) }));
    expect(metricas).toHaveBeenCalledWith({}, "nova");
    expect(html).toContain("20%");
    expect(html).not.toContain("40%");
    expect(html).toContain("Ainda não medimos esta etapa");
    expect(html).not.toContain("/admin/crm");
  });
  it("conserva três grupos e retira atalhos aposentados", () => {
    const html = renderToStaticMarkup(createElement(AdminNav));
    for (const nome of ["Comercial", "Ayla · conteúdo e teste", "Uso e saúde"]) expect(html).toContain(nome);
    for (const path of ["setup", "trilhas", "aulas", "black-friday", "backfill-areas", "planos-incompletos", "mensagens", "beta"])
      expect(html).not.toContain('href="/admin/' + path + '"');
  });
  it("separa o plano da conversa livre e agrupa valores livres sem exibi-los", () => {
    expect(telaDeRota("/estrategias")).toBe("plano_v51");
    expect(telaDeRota("/planos/desenvolvimento")).toBe("plano_v51");
    expect(telaDeRota("/conversar")).toBe("conversa_web");
    expect(telaDeRota("/configuracoes/avatar/id")).toBe("avatar");
    expect(telaDeRota("/ludico/timer")).toBe("timer");
    expect(rotulosTrafego([{ label: "campo-livre-A", n: 1 }, { label: "campo-livre-B", n: 2 }]))
      .toEqual([{ label: "Outros", n: 3 }]);
  });
});
