import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import Page from "./page";
import { TesteClient } from "./teste-client";

const m = vi.hoisted(() => ({ auth: vi.fn(), service: vi.fn(), refresh: vi.fn() }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.auth }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.service }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

let db: BancoMemoria;
const botoes = (html: string) => html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
  vi.stubGlobal("fetch", vi.fn(() => { throw Error("REDE_PROIBIDA_NO_TESTE"); }));
  db = new BancoMemoria();
  m.auth.mockResolvedValue({ user: { id: "qa-user", email: "qa-admin-dashboard@example.invalid" }, role: "admin_geral" });
  m.service.mockImplementation(() => db.cliente());
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("Tela de Testes: permissão exibida corresponde à guarda das actions", () => {
  it("Production não consulta cliente nem exibe botões de escrita habilitados", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const html = renderToStaticMarkup(await Page());
    expect(html).toContain("ferramentas de escrita estão bloqueadas");
    expect(botoes(html)).toHaveLength(3);
    expect(botoes(html).every(b => /\bdisabled=/.test(b))).toBe(true);
    expect(m.auth).toHaveBeenCalled();
    expect(m.service).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
  it("Preview com URL de outro banco mantém botões bloqueados sem cliente privilegiado", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://outro-projeto.supabase.co");
    const html = renderToStaticMarkup(await Page());
    expect(botoes(html).every(b => /\bdisabled=/.test(b))).toBe(true);
    expect(m.service).not.toHaveBeenCalled();
    expect(db.escritas).toHaveLength(0);
  });
  it("Suporte vê motivo correto e não abre cliente privilegiado", async () => {
    m.auth.mockResolvedValue({ user: { id: "qa-user", email: "qa-admin-dashboard@example.invalid" }, role: "admin_suporte" });
    const html = renderToStaticMarkup(await Page());
    expect(html).toContain("Somente Admin Geral");
    expect(botoes(html).every(b => /\bdisabled=/.test(b))).toBe(true);
    expect(m.service).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
  it("QA Admin Geral pode ver as ferramentas sem executar escrita na renderização", async () => {
    const html = renderToStaticMarkup(await Page());
    expect(html).toContain("Escritas habilitadas somente no banco QA deste Preview");
    expect(botoes(html)).toHaveLength(3);
    expect(botoes(html).filter(b => !/\bdisabled=/.test(b))).toHaveLength(2);
    expect(html).toContain("/painel?preview=boasvindas");
    expect(html).toContain("/painel?tour=1");
    expect(m.service).toHaveBeenCalledTimes(1);
    expect(db.escritas).toHaveLength(0); expect(fetch).not.toHaveBeenCalled();
  });
  it("componente isolado falha fechado quando a prop de permissão não é passada", () => {
    const html = renderToStaticMarkup(<TesteClient />);
    expect(botoes(html)).toHaveLength(3);
    expect(botoes(html).every(b => /\bdisabled=/.test(b))).toBe(true);
    expect(m.service).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
});
