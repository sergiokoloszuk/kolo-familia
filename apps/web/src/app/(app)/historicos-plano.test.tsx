import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
const m = vi.hoisted(() => ({ db: null as BancoMemoria | null, cookie: null as string | null }));
vi.mock("@/lib/auth/require-user", () => ({ loadFamilyContext: async () => ({ user: { id: "qa-ator" }, family: { id: "qa-familia" }, supabase: m.db }) }));
vi.mock("@/lib/crianca-ativa", () => ({ lerCriancaAtivaId: async () => m.cookie }));
vi.mock("./seletor-crianca", () => ({ SeletorCrianca: () => null }));
vi.mock("@/components/video-guia", () => ({ VideoAjuda: () => null }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`REDIRECT:${path}`); } }));
import Planos from "./planos/page";
import Registros from "./evolucao/registros/page";
import DiarioAntigo from "./registrar/diario/page";
beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production"); m.cookie = null; m.db = new BancoMemoria();
  m.db.semear("membros_atipicos", [ { id: "qa-a", nome: "QA A", ativo: true, family_account_id: "qa-familia" }, { id: "qa-b", nome: "QA B", ativo: true, family_account_id: "qa-familia" } ]);
  m.db.semear("planos", [
    { id: "qa-p-a", titulo: "Plano anterior A", created_at: "2026-11-28", membro_atipico_id: "qa-a", family_account_id: "qa-familia" },
    { id: "qa-p-b", titulo: "Plano anterior B", created_at: "2026-11-28", membro_atipico_id: "qa-b", family_account_id: "qa-familia" },
    { id: "qa-legado", titulo: "Legado sem alvo", created_at: "2026-11-28", membro_atipico_id: null, family_account_id: "qa-familia" },
    { id: "qa-estrangeiro", titulo: "Não mostrar família alheia", created_at: "2026-11-28", membro_atipico_id: "qa-b", family_account_id: "outra-familia" },
  ]);
  m.db.semear("diarios", [
    { id: "qa-d-a", data: "2026-11-28", conquista: "Registro histórico A", membro_atipico_id: "qa-a", family_account_id: "qa-familia" },
    { id: "qa-d-b", data: "2026-11-28", conquista: "Registro histórico B", membro_atipico_id: "qa-b", family_account_id: "qa-familia" },
    { id: "qa-d-outro", data: "2026-11-28", conquista: "Não mostrar diário alheio", membro_atipico_id: "qa-b", family_account_id: "outra-familia" },
  ]);
});
afterEach(() => vi.unstubAllEnvs());
describe("Históricos continuam acessíveis e isolados", () => {
  it("planos antigos seguem por criança e família, sem migrar legado sem alvo", async () => {
    const html = renderToStaticMarkup(await Planos({ searchParams: Promise.resolve({ membro: "qa-b" }) }));
    expect(html).toContain("Plano anterior B"); expect(html).not.toContain("Plano anterior A"); expect(html).not.toContain("Não mostrar família alheia");
    expect(html).toContain("Legado sem alvo"); expect(m.db!.linhas("planos").find(p => p.id === "qa-legado")?.membro_atipico_id).toBeNull();
  });
  it("registros anteriores não misturam irmãos nem outra família", async () => {
    const html = renderToStaticMarkup(await Registros({ searchParams: Promise.resolve({ membro: "qa-b" }) }));
    expect(html).toContain("Registro histórico B"); expect(html).not.toContain("Registro histórico A"); expect(html).not.toContain("Não mostrar diário alheio");
  });
  it("dois filhos sem seleção não abrem histórico do primeiro", async () => {
    const html = renderToStaticMarkup(await Registros({}));
    expect(html).toContain("Escolha a criança"); expect(html).not.toContain("Registro histórico A"); expect(html).not.toContain("Registro histórico B");
  });
  it("alvo estrangeiro não cai silenciosamente em outro filho", async () => {
    const html = renderToStaticMarkup(await Planos({ searchParams: Promise.resolve({ membro: "nao-pertence" }) }));
    expect(html).toContain("Escolha a criança"); expect(html).not.toContain("Plano anterior A"); expect(html).not.toContain("Plano anterior B");
  });
  it("URL antiga do Diário abre o Plano e não cria registros", async () => {
    await expect(DiarioAntigo()).rejects.toThrow("REDIRECT:/planos/desenvolvimento");
    expect(m.db!.linhas("diarios")).toHaveLength(3);
  });
});
