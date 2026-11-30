import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const { acesso, loader, uso } = vi.hoisted(() => ({ acesso: vi.fn(), loader: vi.fn(), uso: vi.fn() }));
vi.mock("@/lib/auth/require-dashboard", () => ({ requireDashboard: acesso }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: acesso }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));
vi.mock("./dashboard", () => ({ carregarComportamento: loader, FUNIL_ASSINATURA: [] }));
vi.mock("./uso-comportamento-admin", () => ({ comportamentoAtual: uso }));
import Trafego from "@/app/(app)/dashboards/comportamento/page";
import Admin from "@/app/admin/comportamento/page";

beforeEach(() => {
  vi.clearAllMocks();
  acesso.mockResolvedValue({});
  loader.mockResolvedValue({ totalFamilias: 1, ativas7: 1, ativas30: 1, completudeMedia: 0, checkoutFamilias: 0, statusCount: {}, aylaInbound: 0, webConversas: 1, domRank: [], desafioRank: [], planoRank: [], ludico: [], telaRank: [], featureRank: [], topEngajadas: [], risco: [] });
  uso.mockResolvedValue({ retorno: { visitaram: 1, voltaram: 0 }, timer: 1, avatares: 1, demos: 0, v51: 1, antigos: 0, combinados: 0 });
});
afterEach(() => vi.unstubAllEnvs());
describe("Filtro QA nas telas reais", () => {
  it("tráfego no Preview inclui QA explicitamente, só dados agregados", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const html = renderToStaticMarkup(await Trafego({ searchParams: Promise.resolve({ testes: "1" }) }));
    expect(loader).toHaveBeenCalledWith({}, { incluirTestes: true, agregado: true });
    expect(uso).toHaveBeenCalledWith({}, expect.any(Date), { incluirTestes: true });
    expect(html).toContain("Inclui contas internas e de teste");
    expect(html).toContain("Timer iniciado");
    expect(html).not.toContain("Famílias mais engajadas");
    expect(html).not.toContain("/admin/");
  });
  it("produção ignora parâmetro QA e não oferece o filtro", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const html = renderToStaticMarkup(await Trafego({ searchParams: Promise.resolve({ testes: "1" }) }));
    expect(loader).toHaveBeenCalledWith({}, { incluirTestes: false, agregado: true });
    expect(html).not.toContain("Incluir contas de teste</a>");
    expect(html).toContain("Contas internas e de teste excluídas");
  });
  it("Admin aplica a mesma inclusão nos dois leitores", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    await Admin({ searchParams: Promise.resolve({ testes: "1" }) });
    expect(loader).toHaveBeenCalledWith({}, { incluirTestes: true });
    expect(uso).toHaveBeenCalledWith({}, expect.any(Date), { incluirTestes: true });
  });
  it("nega acesso antes das consultas", async () => {
    acesso.mockRejectedValue(new Error("não autorizado"));
    await expect(Trafego({})).rejects.toThrow("não autorizado");
    expect(loader).not.toHaveBeenCalled();
    expect(uso).not.toHaveBeenCalled();
  });
});
