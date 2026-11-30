import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import type { DominioConhecimentoV1 } from "./conhecimento";
const estado = vi.hoisted(() => ({ client: null as unknown, revalidacoes: [] as string[], confirmar: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: (p: string) => estado.revalidacoes.push(p) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => estado.client }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: async () => ({ data: { id: "22222222-2222-4222-8222-222222222222" }, error: null }) }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: async () => {} }));
vi.mock("./confirmar-web", () => ({ confirmarPropostasConversa: (...args: unknown[]) => estado.confirmar(...args) }));
import { saveSecaoMembro, saveSecaoFamilia, descartarConflito, decideSugestao } from "@/app/(app)/kolo-vivo/actions";
const FAM = "22222222-2222-4222-8222-222222222222", M = "33333333-3333-4333-8333-333333333333", S = "44444444-4444-4444-8444-444444444444", C = "55555555-5555-4555-8555-555555555555", G = "66666666-6666-4666-8666-666666666666";
const em = "2026-11-23T12:00:00Z";
function mundo() {
  const db = new BancoMemoria().semear("membros_atipicos", [{ id: M, family_account_id: FAM }]).semear("perfil_vivo_membro", [{ family_account_id: FAM, membro_atipico_id: M, updated_at: em, como_e: { texto: "Trens", interesses: ["trens"] }, categorias_extras: { preferencias: { evitar: ["luzes"], experimentos: ["cartões"] }, conflitos: [{ chave: "c1", status: "pendente" }] } }]);
  estado.client = { from: (t: string) => db.from(t), auth: { getUser: async () => ({ data: { user: { id: "u" } }, error: null }) } };
  return db;
}
const comoE = (db: BancoMemoria) => db.linhas("perfil_vivo_membro")[0].como_e as { texto: string; interesses: string[]; conhecimento: DominioConhecimentoV1 };
const sugestao = (db: BancoMemoria, extra: Record<string, unknown> = {}) => db.semear("sugestao_perfil_vivos", [{ id: S, family_account_id: FAM, membro_atipico_id: M, status: "pendente", camada: "camada1", campo: "como_e", texto_sugerido: "Talvez goste de dinossauros", origem: "ayla", ...extra }]);
beforeEach(() => { estado.revalidacoes.length = 0; estado.confirmar.mockReset().mockResolvedValue("1 item no Perfil"); vi.stubGlobal("fetch", async () => { throw new Error("Rede proibida"); }); });
afterEach(() => vi.unstubAllGlobals());
describe("C2 editor e revisão do Perfil — actions reais", () => {
  it("edição humana conserva coleções e histórico com fonte própria", async () => {
    const db = mundo(); await saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Gosta de animais" });
    expect(comoE(db).interesses).toEqual(["trens"]);
    expect(comoE(db).texto).toBe("Gosta de animais");
    expect(comoE(db).conhecimento.contribuicoes[0].estado).toBe("substituido");
    expect(comoE(db).conhecimento.contribuicoes.at(-1)).toMatchObject({ natureza: "relato", fonte: { papel: "familia", alvo: { family_account_id: FAM, membro_atipico_id: M } }, dominio_inteiro: true });
    expect(comoE(db).conhecimento.contribuicoes.at(-1)?.confirmado_em).toBeTruthy();
    expect(comoE(db).conhecimento.contribuicoes.at(-1)?.procedencia?.via).toBe("perfil_manual");
  });
  it("reescrever seção completa não duplica subcampos nem ressuscita texto anterior", async () => {
    const db = mundo(); await saveSecaoMembro({ membro_id: M, campo: "gostos", texto: "Paixões do momento: trens\nOutras observações: céu" });
    await saveSecaoMembro({ membro_id: M, campo: "gostos", texto: "Paixões do momento: gatos" });
    const d = (db.linhas("perfil_vivo_membro")[0].categorias_extras as Record<string, unknown>).gostos as { texto: string; conhecimento: DominioConhecimentoV1 };
    expect(d.texto).toBe("Paixões do momento: gatos"); expect(d.conhecimento.contribuicoes.filter(c => c.estado === "vigente")).toHaveLength(1);
    expect(d.conhecimento.contribuicoes[0].estado).toBe("substituido");
  });
  it("limpar texto é edição explícita e preserva histórico", async () => {
    const db = mundo(); await saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "" });
    expect(comoE(db).texto).toBe(""); expect(comoE(db).conhecimento.contribuicoes[0].valor).toBe("Trens"); expect(comoE(db).conhecimento.contribuicoes[0].estado).toBe("substituido");
  });
  it("texto humano hipotético não ganha confirmação por ter sido salvo", async () => {
    const db = mundo(); await saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Talvez goste de animais" });
    expect(comoE(db).conhecimento.contribuicoes.at(-1)).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null });
  });
  it("edição longa mantém qualificador após o limite da citação persistida", async () => {
    const db = mundo(), texto = "Gosta de trens. ".repeat(150) + "Talvez goste de animais.";
    await saveSecaoMembro({ membro_id: M, campo: "como_e", texto });
    const c = comoE(db).conhecimento.contribuicoes.at(-1)!;
    expect(c.valor).toBe(texto); expect(c.citacao?.length).toBe(2000);
    expect(c).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null });
  });
  it("família usa mesmo mutador e preserva outros campos", async () => {
    const db = mundo().semear("perfil_vivo_familia", [{ family_account_id: FAM, updated_at: em, composicao: { texto: "Mora com a avó" } }]);
    await saveSecaoFamilia({ campo: "rotina", texto: "Passear em família" });
    const p = db.linhas("perfil_vivo_familia")[0]; expect(p.composicao).toEqual({ texto: "Mora com a avó" });
    expect((p.rotina as { conhecimento: DominioConhecimentoV1 }).conhecimento.contribuicoes.at(-1)?.alvo.membro_atipico_id).toBeNull();
  });
  it("erro devolvido não anuncia salvamento nem revalida", async () => {
    const db = mundo(); db.falhamAoEscrever.add("perfil_vivo_familia");
    await expect(saveSecaoFamilia({ campo: "rotina", texto: "Passear juntos" })).rejects.toThrow(/salvar/); expect(estado.revalidacoes).toEqual([]);
  });
  it("erro de leitura não vira ausência nem sobrescreve", async () => {
    const db = mundo(), antes = structuredClone(db.linhas("perfil_vivo_membro")), from = db.from.bind(db);
    db.from = t => { const q = from(t); if (t === "perfil_vivo_membro") q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "controlado" } })) as unknown as typeof q.maybeSingle; return q; };
    await expect(saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Animais" })).rejects.toThrow(/consultar/); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("membro de outra família não é editado", async () => {
    const db = mundo(); db.linhas("membros_atipicos")[0].family_account_id = "outra";
    await expect(saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Animais" })).rejects.toThrow(/pessoa/); expect(db.escritas).toEqual([]);
  });
  it("zero linhas concorrentes não vira sucesso no editor", async () => {
    const db = mundo(), from = db.from.bind(db);
    db.from = t => { const q = from(t), update = q.update.bind(q); q.update = p => { if (t === "perfil_vivo_membro") db.linhas(t)[0].updated_at = "2026-11-23T12:00:01Z"; return update(p); }; return q; };
    await expect(saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Animais" })).rejects.toThrow(/mudou/); expect(db.escritas).toEqual([]);
  });
  it("aceitar sugestão Ayla legada não a transforma em confirmação da família", async () => {
    const db = sugestao(mundo()); await decideSugestao({ sugestao_id: S, decisao: "aprovar" });
    expect(comoE(db).conhecimento.contribuicoes.at(-1)).toMatchObject({ natureza: "leitura", certeza: "incerta", fonte: null, confirmado_em: null }); expect(db.linhas("sugestao_perfil_vivos")[0].status).toBe("aprovada");
  });
  it("erro de status é exposto; retry não duplica conteúdo aplicado", async () => {
    const db = sugestao(mundo()); db.falhamAoEscrever.add("sugestao_perfil_vivos");
    await expect(decideSugestao({ sugestao_id: S, decisao: "aprovar" })).rejects.toThrow(/conteúdo foi aplicado/);
    const n = comoE(db).conhecimento.contribuicoes.length; db.falhamAoEscrever.delete("sugestao_perfil_vivos");
    await decideSugestao({ sugestao_id: S, decisao: "aprovar" }); expect(comoE(db).conhecimento.contribuicoes).toHaveLength(n);
  });
  it("proposta Web nova é enviada ao confirmador com referências do servidor", async () => {
    const db = sugestao(mundo(), { origem: "app", origem_detalhe: { formato: "ayla.proposta-web.v1", via: "web_conversa", grupo_id: G, referencia_id: C, conteudo: { destino: "perfil" } } });
    await decideSugestao({ sugestao_id: S, decisao: "aprovar" }); expect(estado.confirmar).toHaveBeenCalledWith(estado.client, { familyId: FAM, conversaId: C, grupoId: G, ids: [S] }); expect(db.escritas).toEqual([]);
  });
  it("proposta de diário exige seu fluxo; não é colada no Perfil", async () => {
    const db = sugestao(mundo(), { origem: "app", origem_detalhe: { formato: "ayla.proposta-web.v1", via: "web_diario", conteudo: { destino: "diario" } } });
    await expect(decideSugestao({ sugestao_id: S, decisao: "aprovar" })).rejects.toThrow(/fluxo de origem/); expect(db.escritas).toEqual([]);
  });
  it("descarte mantém todo envelope/coleções; falta de aviso não é sucesso", async () => {
    const db = mundo(); await saveSecaoMembro({ membro_id: M, campo: "como_e", texto: "Gosta de animais" }); const envelope = structuredClone(comoE(db).conhecimento);
    await descartarConflito({ membro_id: M, chave: "c1" }); expect(comoE(db).conhecimento).toEqual(envelope);
    await expect(descartarConflito({ membro_id: M, chave: "não existe" })).rejects.toThrow(/Aviso não encontrado/);
  });
});
