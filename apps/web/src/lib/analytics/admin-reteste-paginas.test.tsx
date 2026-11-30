import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const m = vi.hoisted(() => ({
  admin: vi.fn(), dashboard: vi.fn(), db: vi.fn(), radar: vi.fn(), scripts: vi.fn(),
  cadencia: vi.fn(), jornada: vi.fn(), pathname: "/admin/crm", demo: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => m.pathname,
  redirect: (destino: string) => { throw new Error("redirect:" + destino); },
}));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.admin, ehAdmin: async () => true }));
vi.mock("@/lib/auth/require-dashboard", () => ({ requireDashboard: m.dashboard }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.db }));
vi.mock("@/lib/crm/radar", () => ({ carregarRadarCrm: m.radar }));
vi.mock("@/lib/crm/fase-scripts", () => ({ carregarFaseScripts: m.scripts, FASE_ORDER: [], FASE_LABEL: {} }));
vi.mock("@/lib/crm/ayla-cadencia", () => ({ carregarCadencia: m.cadencia }));
vi.mock("@/app/(app)/dashboards/crm/excluir-lead", () => ({ ExcluirLead: () => null }));
vi.mock("@/app/(app)/dashboards/crm/config/config-form", () => ({ ConfigForm: () => null }));
vi.mock("@/app/(app)/dashboards/crm/config/cadencia-form", () => ({ CadenciaForm: () => null }));
vi.mock("@/lib/analytics/jornada", () => ({ carregarJornadaAdmin: m.jornada }));
vi.mock("@/lib/analytics/demo-conversao", async (original) => ({
  ...await original<typeof import("./demo-conversao")>(), metricasDemo: m.demo,
}));

import Crm from "@/app/admin/crm/page";
import CrmAyla from "@/app/admin/crm/ayla/page";
import CrmConfig from "@/app/admin/crm/config/page";
import Jornada from "@/app/admin/jornada/page";
import AntigoAyla from "@/app/(app)/dashboards/crm/ayla/page";
import AntigoConfig from "@/app/(app)/dashboards/crm/config/page";
import AntigaAbordagem from "@/app/(app)/dashboards/abordagem/[familyId]/page";
import Aquisicao from "@/app/(app)/dashboards/page";
import { AdminNav } from "@/app/admin/nav";

beforeEach(() => {
  vi.clearAllMocks(); vi.unstubAllEnvs();
  m.admin.mockResolvedValue({}); m.dashboard.mockResolvedValue({ isAdmin: false });
  m.db.mockReturnValue({}); m.radar.mockResolvedValue({ precisam: [], resto: [] });
  m.scripts.mockResolvedValue([]); m.cadencia.mockResolvedValue([]);
  m.jornada.mockResolvedValue({ funil: [], porFase: {} });
  m.demo.mockResolvedValue({ iniciadas: 8, usadas: 2, cliquesNaAssinatura: 3 });
});

describe("Admin restaurado", () => {
  it.each([
    ["CRM", () => Crm({ searchParams: Promise.resolve({}) })],
    ["Ayla", () => CrmAyla()], ["Configuração", () => CrmConfig()],
    ["Jornada", () => Jornada({ searchParams: Promise.resolve({}) })],
  ] as const)("%s recusa co-acesso antes de criar cliente privilegiado", async (_, abrir) => {
    m.admin.mockRejectedValue(new Error("somente Admin"));
    await expect(abrir()).rejects.toThrow("somente Admin");
    expect(m.db).not.toHaveBeenCalled();
    expect(m.radar).not.toHaveBeenCalled(); expect(m.jornada).not.toHaveBeenCalled();
  });
  it("CRM autorizado usa destinos Admin existentes nas três abas", async () => {
    const html = renderToStaticMarkup(await Crm({ searchParams: Promise.resolve({}) }));
    for (const rota of ["crm", "crm/ayla", "crm/config"]) {
      expect(html).toContain(`href="/admin/${rota}"`);
      expect(existsSync(resolve(__dirname, "../../app/admin", rota, "page.tsx"))).toBe(true);
    }
    expect(html).not.toContain("/dashboards/crm");
  });
  it("menu aprovado tem três blocos e cada destino existe", () => {
    const html = renderToStaticMarkup(<AdminNav />);
    expect(html.match(/<details/g)).toHaveLength(3);
    for (const [, rota] of html.matchAll(/href="([^"]+)"/g)) {
      const path = rota.startsWith("/admin") ? "../../app" + rota : "../../app/(app)" + rota;
      expect(existsSync(resolve(__dirname, path, "page.tsx")), rota).toBe(true);
    }
  });
  it.each(["production", "preview"])("QA só se inclui no Preview (%s)", async ambiente => {
    vi.stubEnv("VERCEL_ENV", ambiente);
    const html = renderToStaticMarkup(await Jornada({ searchParams: Promise.resolve({ testes: "1" }) }));
    expect(m.jornada).toHaveBeenCalledWith({}, { incluirTestes: ambiente === "preview" });
    expect(html.includes("Excluir contas de teste")).toBe(ambiente === "preview");
  });
  it("card e tabela mostram a mesma contagem de Cadastrou", async () => {
    m.jornada.mockResolvedValue({
      funil: [{ key: "cadastrou", label: "Cadastrou", desc: "Criou a conta", n: 0 }],
      porFase: {
        cadastrou: [{
          id: "qa-1", nomeMae: "QA", nomeCrianca: null, whatsapp: null, diaTrial: 1,
          criadoEm: "2026-11-29T12:00:00Z", origem: "Sem origem", origemCanal: "Sem origem identificada",
          campanha: null, criativo: null, ultimoUsoDias: null, dor: null, fase: "cadastrou", interno: false,
        }],
      },
    });
    const html = renderToStaticMarkup(await Jornada({ searchParams: Promise.resolve({}) }));
    expect(html).toContain("Cadastrou · 1");
    expect(html).toContain(">1<");
    expect(html).not.toContain(">0<");
  });
});

describe("rotas individuais antigas", () => {
  const rotas = [
    ["/admin/crm/ayla", () => AntigoAyla()], ["/admin/crm/config", () => AntigoConfig()],
    ["/admin/abordagem/familia-qa", () => AntigaAbordagem({ params: Promise.resolve({ familyId: "familia-qa" }) })],
  ] as const;
  it.each(rotas)("co-acesso não alcança %s", async (_, abrir) => {
    await expect(abrir()).rejects.toThrow("redirect:/dashboards");
    expect(m.db).not.toHaveBeenCalled();
  });
  it.each(rotas)("Admin segue ao destino existente %s", async (destino, abrir) => {
    m.dashboard.mockResolvedValue({ isAdmin: true });
    await expect(abrir()).rejects.toThrow("redirect:" + destino);
    expect(m.db).not.toHaveBeenCalled();
  });
});

describe("aquisição agregada", () => {
  it("co-acesso não recebe nomes, fichas nem links individuais; denominador fica fixo", async () => {
    const html = renderToStaticMarkup(await Aquisicao({ searchParams: Promise.resolve({ coorte: "historico" }) }));
    expect(m.demo).toHaveBeenCalledWith({}, "historico");
    expect(html).toContain("25%"); expect(html).toContain("Base da conversão");
    expect(html).toContain("Criou conta"); expect(html).toContain("Ainda não medimos esta etapa");
    expect(html).not.toContain("/admin/"); expect(html).not.toContain("Lead");
    expect(html).toContain("Clicou em Assinar"); expect(html).toContain("Abriu o checkout");
  });
});
