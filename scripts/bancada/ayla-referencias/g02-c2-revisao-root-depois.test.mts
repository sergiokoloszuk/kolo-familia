import { beforeEach, afterEach, afterAll, describe, it, expect, vi } from "vitest";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
import { avaliarFatos, type FonteFato } from "../../../apps/web/src/lib/conhecimento/fato";
import { registrarPropostasWeb } from "../../../apps/web/src/lib/kolo-vivo/propostas-web";
import { confirmarPropostasConversa } from "../../../apps/web/src/lib/kolo-vivo/confirmar-web";
import { conferirReciboContribuicao } from "../../../apps/web/src/lib/kolo-vivo/recibo-conhecimento";
import { contextoConhecimento } from "../../../apps/web/src/lib/kolo-vivo/contexto-conhecimento";
import { aplicarContribuicoesNaFamilia } from "../../../apps/web/src/lib/kolo-vivo/incorporar";
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
const { confirmarSugestaoPendente } = await import("../../../apps/web/src/lib/ayla/orchestrator") as any;
const em = "2026-11-23T12:00:00Z", alvo = { family_account_id: "f", membro_atipico_id: "m" }, familiar = { ...alvo, membro_atipico_id: null };
const provas: unknown[] = [];
const hash = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(em)); vi.stubGlobal("fetch", async () => { throw new Error("Rede/envios proibidos nesta revisão"); }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
function mundo() {
  const b = new BancoMemoria().semear("membros_atipicos", [{ id: "m", family_account_id: "f", nome: "Mila", ativo: true }])
    .semear("conversas", [{ id: "c", family_account_id: "f", membro_atipico_id: "m" }])
    .semear("perfil_vivo_membro", [{ ...alvo, updated_at: em, como_e: {} }])
    .semear("perfil_vivo_familia", [{ family_account_id: "f", updated_at: em, rotina: {} }]);
  // PK implícita de 0001: o duplo requer onConflict explícito para emular.
  const from = b.from.bind(b); b.from = t => { const q = from(t); if (t === "perfil_vivo_familia") { const upsert = q.upsert.bind(q); q.upsert = (row, opts) => upsert(row, opts ?? { onConflict: "family_account_id" }); } return q; };
  return b;
}
async function proposta(b: BancoMemoria, camada: "camada1" | "camada2") {
  const texto = camada === "camada2" ? "Jantamos juntos em família" : "Ela gosta de trens", campo = camada === "camada2" ? "rotina" : "como_e";
  const fonte: FonteFato = { id: "mensagens_skill:msg", alvo, papel: "familia", texto, em };
  b.semear("mensagens_skill", [{ id: "msg", conversa_id: "c", papel: "user", conteudo: texto, created_at: em }]);
  const f = avaliarFatos({ candidatos: [{ camada, campo, valor: texto, citacao: texto, operacao: "adicionar" }], temMembro: true, fontes: [fonte], entradaNormalizada: texto, modo: "estrito", procedenciaBase: { via: "web_conversa", em } }).aceitos[0];
  const item = { camada, campo, subcampo: f.subcampo, texto: f.valor, operacao: f.operacao, fato: f };
  const ref = await registrarPropostasWeb(b.cliente(), { alvo, via: "web_conversa", referenciaId: "c", conteudos: [{ destino: "perfil", item }] });
  return { item, params: { familyId: "f", conversaId: "c", grupoId: ref.grupoId, ids: ref.ids } };
}
describe("Revisão independente — aceitação depois dos hunks do integrador", () => {
  it("recibo familiar admite contexto infantil da mesma família, preservando isolamento", async () => {
    const b = mundo(), p = await proposta(b, "camada2"); expect(await confirmarPropostasConversa(b.cliente(), p.params)).toBe("1 item no Perfil");
    const perfil = b.linhas("perfil_vivo_familia")[0], antes = structuredClone(perfil), n = b.escritas.length;
    expect(conferirReciboContribuicao(perfil, familiar, p.item, `proposta:${p.params.ids[0]}`)).toBe(true);
    expect(await confirmarPropostasConversa(b.cliente(), p.params)).toBe("1 item no Perfil"); expect(perfil).toEqual(antes); expect(b.escritas).toHaveLength(n);
    const forjado = structuredClone(p.item); forjado.fato.fonte!.alvo.family_account_id = "outra";
    expect(conferirReciboContribuicao(perfil, familiar, forjado, `proposta:${p.params.ids[0]}`)).toBe(false);
  });
  it("controle: replay da criança conserva alvo estrito e não duplica", async () => {
    const b = mundo(), p = await proposta(b, "camada1"); await confirmarPropostasConversa(b.cliente(), p.params);
    const perfil = b.linhas("perfil_vivo_membro")[0], n = b.escritas.length;
    expect(conferirReciboContribuicao(perfil, alvo, p.item, `proposta:${p.params.ids[0]}`)).toBe(true);
    expect(conferirReciboContribuicao(perfil, { ...alvo, membro_atipico_id: "irmao" }, p.item, `proposta:${p.params.ids[0]}`)).toBe(false);
    expect(await confirmarPropostasConversa(b.cliente(), p.params)).toBe("1 item no Perfil"); expect(b.escritas).toHaveLength(n);
  });
  it("sim legado familiar chega à leitura canônica como sugestão Ayla incerta, preservando dados anteriores", async () => {
    const b = mundo(), fonte: FonteFato = { id: "familia-original", alvo: familiar, papel: "familia", texto: "Jantamos em família", em };
    const f = avaliarFatos({ candidatos: [{ camada: "camada2", campo: "rotina", valor: fonte.texto, citacao: fonte.texto, operacao: "adicionar" }], temMembro: false, fontes: [fonte], entradaNormalizada: fonte.texto, modo: "estrito", procedenciaBase: { via: "web_conversa", em } }).aceitos[0];
    await aplicarContribuicoesNaFamilia(b.cliente(), familiar, [{ camada: "camada2", campo: "rotina", texto: f.valor, subcampo: f.subcampo, operacao: f.operacao, fato: f }], { alvo: familiar, fontes: [fonte], instante: em, operacaoId: "inicial" });
    b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "A Ayla sugeriu usar cartões na saída", origem: "ayla", status: "pendente", created_at: em }]);
    expect(await confirmarSugestaoPendente(b.cliente(), "f")).not.toBeNull();
    const dominio = b.linhas("perfil_vivo_familia")[0].rotina as any, contexto = contextoConhecimento(dominio, familiar, "rotina")!.texto;
    expect(contexto).toContain("cartões"); expect(contexto).toContain("não comprova aceite, tentativa ou resultado");
    expect(dominio.conhecimento.contribuicoes.find((c: any) => c.valor.includes("cartões"))).toMatchObject({ fonte: { id: "sugestao_perfil_vivos:legada", papel: "ayla", em }, natureza: "sugestao", certeza: "incerta", confirmado_em: null });
    expect(dominio.conhecimento.contribuicoes.some((c: any) => c.fonte?.id === fonte.id)).toBe(true); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("aprovada");
  });
  it("controle: erro da aplicação familiar não aprova fila", async () => {
    const b = mundo(); b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "Ayla sugeriu cartões", origem: "ayla", status: "pendente", created_at: em }]);
    b.falhamAoEscrever.add("perfil_vivo_familia"); expect(await confirmarSugestaoPendente(b.cliente(), "f")).toBeNull(); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("pendente");
  });
  it("replay familiar aprovado não reativa contribuição retirada", async () => {
    const b = mundo(), p = await proposta(b, "camada2"); await confirmarPropostasConversa(b.cliente(), p.params);
    const row = b.linhas("perfil_vivo_familia")[0], dominio = row.rotina as any;
    dominio.conhecimento.contribuicoes[0].estado = "retirado"; const antes = structuredClone(row), n = b.escritas.length;
    await expect(confirmarPropostasConversa(b.cliente(), p.params)).rejects.toThrow("removida, corrigida"); expect(row).toEqual(antes); expect(b.escritas).toHaveLength(n);
  });
  it("dois pendentes Ayla não são resolvidos pelo último nem mudam Perfil", async () => {
    const b = mundo(); for (const id of ["s1", "s2"]) b.semear("sugestao_perfil_vivos", [{ id, family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "Usar cartões", origem: "ayla", status: "pendente", created_at: em }]);
    const antes = structuredClone(b.linhas("perfil_vivo_familia")); expect(await confirmarSugestaoPendente(b.cliente(), "f")).toBeNull(); expect(b.linhas("perfil_vivo_familia")).toEqual(antes); expect(b.escritas).toHaveLength(0);
  });
  it("status parcial retém aplicação e retry conclui sem duplicar ou renovar datas", async () => {
    const b = mundo(); b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "Usar cartões", origem: "ayla", status: "pendente", created_at: em }]);
    b.falhamAoEscrever.add("sugestao_perfil_vivos"); expect(await confirmarSugestaoPendente(b.cliente(), "f")).toBeNull(); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("pendente");
    const antes = structuredClone(b.linhas("perfil_vivo_familia")[0]), n = b.escritas.filter(e => e.tabela === "perfil_vivo_familia").length;
    b.falhamAoEscrever.clear(); vi.setSystemTime(new Date("2026-11-23T12:30:00Z"));
    expect(await confirmarSugestaoPendente(b.cliente(), "f")).toMatchObject({ novaGravacao: false }); expect(b.linhas("perfil_vivo_familia")[0]).toEqual(antes); expect(b.escritas.filter(e => e.tabela === "perfil_vivo_familia")).toHaveLength(n);
  });
  it("replay legado pendente após retirada retorna null e mantém o estado corrigido", async () => {
    const b = mundo(); b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "Usar cartões", origem: "ayla", status: "pendente", created_at: em }]);
    b.falhamAoEscrever.add("sugestao_perfil_vivos"); await confirmarSugestaoPendente(b.cliente(), "f");
    (b.linhas("perfil_vivo_familia")[0].rotina as any).conhecimento.contribuicoes[0].estado = "retirado";
    const antes = structuredClone(b.linhas("perfil_vivo_familia")), n = b.escritas.length; b.falhamAoEscrever.clear();
    expect(await confirmarSugestaoPendente(b.cliente(), "f")).toBeNull(); expect(b.linhas("perfil_vivo_familia")).toEqual(antes); expect(b.escritas).toHaveLength(n); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("pendente");
  });
});
