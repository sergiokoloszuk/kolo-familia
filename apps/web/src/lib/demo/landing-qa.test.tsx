import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ notFound: () => { throw Error("NAO_ENCONTRADO_QA"); } }));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }: { href: string; children: ReactNode }) => createElement("a", { ...props, href }, children) }));
vi.mock("next/image", () => ({ default: ({ src, alt }: { src: string; alt: string }) => createElement("img", { src, alt }) }));
import Landing from "@/app/(preview)/nova-home/page";
import Demonstracao, { metadata } from "@/app/(preview)/nova-home/demonstracao/page";
beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "preview"); vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/plano-v51-isolado-20261130");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
});
afterEach(() => vi.unstubAllEnvs());
describe("landing e demonstração QA — renderização sem navegador/rede", () => {
  it("a landing mantém visual/arquivos próprios e os botões levam à demonstração sem checkout", async () => {
    const html = renderToStaticMarkup(await Landing({ searchParams: Promise.resolve({}) }));
    expect(html).toContain('href="/nova-home/demonstracao"'); expect(html).toContain("54,90"); expect(html).toContain("/nova-home/hero-original-central.png");
    expect(html).not.toMatch(/Teste grátis|Testar grátis|href="[^\"]*(?:checkout|stripe)/);
  });
  it("o link direto mostra candidata em avaliação, entrada QA e consentimento desmarcado", () => {
    const html = renderToStaticMarkup(Demonstracao());
    expect(html).toContain("Candidata QA · voz em avaliação"); expect(html).toContain("Receber código"); expect(html).toContain("20 minutos");
    expect(html).toContain("Caso fictício de teste"); expect(html).toContain("QA-GROK-20261130"); expect(html).toContain("Nenhum número real é aceito");
    expect(html).not.toContain('checked=""'); expect(metadata.robots).toMatchObject({ index: false, follow: false });
  });
  it.each(["production", "development"])("%s não libera as páginas QA", async ambiente => {
    vi.stubEnv("VERCEL_ENV", ambiente);
    expect(() => Demonstracao()).toThrow("NAO_ENCONTRADO_QA");
    await expect(Landing({ searchParams: Promise.resolve({}) })).rejects.toThrow("NAO_ENCONTRADO_QA");
  });
});
