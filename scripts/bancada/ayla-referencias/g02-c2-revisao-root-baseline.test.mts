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
afterAll(() => {
  const path = "outputs/g02-c2-20261123/baseline-revisao-root.json"; if (existsSync(path)) throw new Error("Antes congelado; não sobrescrever");
  const fontes = ["apps/web/src/lib/kolo-vivo/recibo-conhecimento.ts", "apps/web/src/lib/kolo-vivo/confirmar-web.ts", "apps/web/src/lib/kolo-vivo/contexto-conhecimento.ts", "apps/web/src/lib/ayla/orchestrator.ts"].map(path => ({ path, sha256: hash(path) }));
  writeFileSync(path, JSON.stringify({ tipo: "REVISÃO ANTES; funções reais+DB controlado, sem appedit/rede/env/produção", fontes, provas }, null, 2));
});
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
describe("Revisão independente — controles e bloqueios familiares C2", () => {
  it("família aceita fonte de conversa infantil na primeira gravação, mas replay legítimo falha", async () => {
    const b = mundo(), p = await proposta(b, "camada2");
    expect(await confirmarPropostasConversa(b.cliente(), p.params)).toBe("1 item no Perfil");
    const perfil = b.linhas("perfil_vivo_familia")[0], antes = structuredClone(perfil);
    expect(conferirReciboContribuicao(perfil, familiar, p.item, `proposta:${p.params.ids[0]}`)).toBe(false);
    await expect(confirmarPropostasConversa(b.cliente(), p.params)).rejects.toThrow("informação aprovada");
    expect(perfil).toEqual(antes); provas.push({ caso: "replay_familia_source_crianca_falha", fonteAlvo: p.item.fato.fonte?.alvo, destino: familiar, primeiraAplicacao: "confirmada", segunda: "recibo rejeitado por alvo da fonte" });
  });
  it("controle: replay da própria criança conserva recibo verdadeiro sem nova escrita", async () => {
    const b = mundo(), p = await proposta(b, "camada1"); await confirmarPropostasConversa(b.cliente(), p.params);
    const perfil = b.linhas("perfil_vivo_membro")[0], n = b.escritas.length;
    expect(conferirReciboContribuicao(perfil, alvo, p.item, `proposta:${p.params.ids[0]}`)).toBe(true);
    expect(await confirmarPropostasConversa(b.cliente(), p.params)).toBe("1 item no Perfil"); expect(b.escritas).toHaveLength(n); provas.push({ caso: "controle_replay_crianca", passou: true });
  });
  it("sim legado familiar muda texto e aprova fila, mas a próxima leitura ignora a sugestão", async () => {
    const b = mundo(), fonte: FonteFato = { id: "familia-original", alvo: familiar, papel: "familia", texto: "Jantamos em família", em };
    const f = avaliarFatos({ candidatos: [{ camada: "camada2", campo: "rotina", valor: fonte.texto, citacao: fonte.texto, operacao: "adicionar" }], temMembro: false, fontes: [fonte], entradaNormalizada: fonte.texto, modo: "estrito", procedenciaBase: { via: "web_conversa", em } }).aceitos[0];
    expect((await aplicarContribuicoesNaFamilia(b.cliente(), familiar, [{ camada: "camada2", campo: "rotina", texto: f.valor, subcampo: f.subcampo, operacao: f.operacao, fato: f }], { alvo: familiar, fontes: [fonte], instante: em, operacaoId: "inicial" })).status).toBe("aplicado");
    const antes = structuredClone((b.linhas("perfil_vivo_familia")[0].rotina as any).conhecimento);
    b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "A Ayla sugeriu usar cartões na saída", origem: "ayla", status: "pendente", created_at: em }]);
    expect(await confirmarSugestaoPendente(b.cliente(), "f")).not.toBeNull();
    const row = b.linhas("perfil_vivo_familia")[0], dominio = row.rotina as any, contexto = contextoConhecimento(dominio, familiar, "rotina")!.texto;
    expect(dominio.texto).toContain("cartões"); expect(dominio.conhecimento).toEqual(antes); expect(contexto).not.toContain("cartões"); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("aprovada");
    provas.push({ caso: "legacy_familia_bypass_metadados", textoSalvo: dominio.texto, contextoSeguinte: contexto, fila: b.linhas("sugestao_perfil_vivos")[0].status });
  });
  it("controle: erro de gravação familiar legado não aprova fila", async () => {
    const b = mundo(); b.semear("sugestao_perfil_vivos", [{ id: "legada", family_account_id: "f", membro_atipico_id: null, camada: "camada2", campo: "rotina", texto_sugerido: "Ayla sugeriu cartões", origem: "ayla", status: "pendente", created_at: em }]);
    b.falhamAoEscrever.add("perfil_vivo_familia"); expect(await confirmarSugestaoPendente(b.cliente(), "f")).toBeNull(); expect(b.linhas("sugestao_perfil_vivos")[0].status).toBe("pendente"); provas.push({ caso: "controle_falha_legacy_familia", passou: true });
  });
});
