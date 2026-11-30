import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { SupabaseClient } from "@supabase/supabase-js";
const { listar } = vi.hoisted(() => ({ listar: vi.fn() }));
vi.mock("@/lib/plano-v51/repositorio", () => ({ listarPlanosV51: listar }));
import { EntradaPlano } from "./entrada-plano";
const db = {} as SupabaseClient;
beforeEach(() => { vi.clearAllMocks(); listar.mockResolvedValue([]); });
describe("Porta da Home", () => {
  it("sem criança não consulta nem mostra plano de um irmão", async () => {
    const html = renderToStaticMarkup(await EntradaPlano({ db, familyId: "qa-familia", membroId: null }));
    expect(listar).not.toHaveBeenCalled(); expect(html).toContain("Escolher a criança"); expect(html).toContain("Ver registros anteriores");
  });
  it("criança sem plano recebe convite real, não combinado inventado", async () => {
    const html = renderToStaticMarkup(await EntradaPlano({ db, familyId: "qa-familia", membroId: "qa-a" }));
    expect(listar).toHaveBeenCalledWith(db, "qa-familia"); expect(html).toContain("Conversar e iniciar um plano"); expect(html).not.toContain("Retomar meu combinado");
  });
  it("erro de leitura não significa que a criança não tem plano", async () => {
    listar.mockRejectedValue(new Error("falha fictícia"));
    const html = renderToStaticMarkup(await EntradaPlano({ db, familyId: "qa-familia", membroId: "qa-a" }));
    expect(html).toContain('role="alert"'); expect(html).not.toContain("Conversar e iniciar um plano");
  });
});
