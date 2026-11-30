import { beforeEach, afterEach, afterAll, describe, it, expect, vi } from "vitest";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const estado = vi.hoisted(() => ({ client: null as unknown, revalidacoes: [] as string[] }));
vi.mock("next/cache", () => ({ revalidatePath: (p: string) => estado.revalidacoes.push(p) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => estado.client }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: async () => ({ data: { id: "22222222-2222-4222-8222-222222222222" }, error: null }) }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: async () => {} }));
const { saveSecaoMembro, saveSecaoFamilia, descartarConflito, decideSugestao } = await import("../../../apps/web/src/app/(app)/kolo-vivo/actions");
const FAM = "22222222-2222-4222-8222-222222222222", MEMBRO = "33333333-3333-4333-8333-333333333333", SUG = "44444444-4444-4444-8444-444444444444";
const provas: unknown[] = [];
function mundo() {
  const db = new BancoMemoria().semear("perfil_vivo_membro", [{ family_account_id: FAM, membro_atipico_id: MEMBRO, updated_at: "2026-11-23T12:00:00Z", como_e: { texto: "Gosta de trens", interesses: ["trens"] }, categorias_extras: { preferencias: { evitar: ["luzes"] } } }]);
  estado.client = { from: (t: string) => db.from(t), auth: { getUser: async () => ({ data: { user: { id: "usuario-ficticio" } }, error: null }) } };
  return db;
}
beforeEach(() => { estado.revalidacoes.length = 0; vi.stubGlobal("fetch", async () => { throw new Error("Rede proibida"); }); });
afterEach(() => vi.unstubAllGlobals());
afterAll(() => {
  const raiz = fileURLToPath(new URL("../../../", import.meta.url));
  const destino = raiz + "outputs/g02-c2-20261123/baseline-editor.json";
  if (existsSync(destino)) throw new Error("Baseline editor congelado; não sobrescrever");
  writeFileSync(destino, JSON.stringify({ tipo: "diagnóstico pré-correção; actions reais, DB/auth controlados; sem rede/env/prod", fonteSha256: createHash("sha256").update(readFileSync(raiz + "apps/web/src/app/(app)/kolo-vivo/actions.ts")).digest("hex"), provas }, null, 2));
});
describe("Baseline editor Perfil real", () => {
  it("saveSecaoMembro remove lista ao substituir domínio inteiro", async () => {
    const db = mundo(); const antes = structuredClone(db.linhas("perfil_vivo_membro")[0]);
    await saveSecaoMembro({ membro_id: MEMBRO, campo: "como_e", texto: "Gosta também de animais" });
    const depois = db.linhas("perfil_vivo_membro")[0]; expect((depois.como_e as Record<string, unknown>).interesses).toBeUndefined();
    provas.push({ caso: "edicao_remove_interesses", antes, depois });
  });
  it("saveSecaoFamilia anuncia via revalidação mesmo com erro devolvido", async () => {
    const db = mundo(); db.falhamAoEscrever.add("perfil_vivo_familia");
    await expect(saveSecaoFamilia({ campo: "rotina", texto: "Passear juntos" })).resolves.toBeUndefined(); expect(db.escritas).toHaveLength(0); expect(estado.revalidacoes).toContain("/kolo-vivo");
    provas.push({ caso: "erro_escrita_familia_engolido", revalidacoes: [...estado.revalidacoes], escritas: db.escritas });
  });
  it("descartarConflito sem linha resolve sem comprovar alteração", async () => {
    const db = mundo(); await expect(descartarConflito({ membro_id: "55555555-5555-4555-8555-555555555555", chave: "ausente" })).resolves.toBeUndefined(); expect(db.escritas).toHaveLength(0);
    provas.push({ caso: "zero_linhas_descarte_sucesso", revalidacoes: [...estado.revalidacoes] });
  });
  it("decidir sugestão não confere erro devolvido no status", async () => {
    const db = mundo().semear("sugestao_perfil_vivos", [{ id: SUG, family_account_id: FAM, membro_atipico_id: MEMBRO, status: "pendente", camada: "camada1", campo: "como_e", texto_sugerido: "Talvez goste de dinossauros", origem: "ayla" }]);
    db.falhamAoEscrever.add("sugestao_perfil_vivos");
    await expect(decideSugestao({ sugestao_id: SUG, decisao: "rejeitar" })).resolves.toBeUndefined();
    expect(db.linhas("sugestao_perfil_vivos")[0].status).toBe("pendente");
    provas.push({ caso: "erro_status_sugestao_engolido", status: db.linhas("sugestao_perfil_vivos")[0].status });
  });
});
