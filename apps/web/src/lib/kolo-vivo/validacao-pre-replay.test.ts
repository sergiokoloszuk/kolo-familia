import { describe, expect, it } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { avaliarFatos, type FonteFato } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia } from "./incorporar";
import { lerDominioConhecimento, type ContextoEscritaConhecimento } from "./conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, em = "2026-11-23T12:00:00Z";
const fonte: FonteFato = { id: "msg", alvo, papel: "familia", texto: "Ela gosta de trens", em };
const fato = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor: "trens", operacao: "adicionar", citacao: fonte.texto }], temMembro: true, entradaNormalizada: fonte.texto, fontes: [fonte], modo: "estrito", procedenciaBase: { via: "web_conversa", em } }).aceitos[0];
const item = { camada: "camada1" as const, campo: "como_e", texto: "trens", subcampo: null, operacao: "adicionar" as const, fato };
const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante: em, operacaoId: "aplicar" };
const banco = () => new BancoMemoria().semear("perfil_vivo_membro", [{ ...alvo, updated_at: em, como_e: { interesses: ["gatos"] }, categorias_extras: { preferencias: { evitar: ["luzes"] } } }]);
const perfil = (db: BancoMemoria) => db.linhas("perfil_vivo_membro")[0];
const dominio = (row: Record<string, unknown>) => lerDominioConhecimento(row.como_e, alvo, "como_e").conhecimento;
async function retirar(db: BancoMemoria) {
  const id = dominio(perfil(db)).contribuicoes.find(c => c.operacao_id === "aplicar")!.id;
  expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, operacaoId: "descartar", retiradas: { como_e: [id] } })).toMatchObject({ status: "aplicado" });
}
describe("guarda pura antes do retorno idempotente", () => {
  it("recusa posterior bloqueia replay sem executar novamente o planner", async () => {
    const db = banco(); let planos = 0, validacoes = 0;
    const c: ContextoEscritaConhecimento = { ...contexto, validarEstadoAtual: row => {
      validacoes++; if (dominio(row).contribuicoes.some(c => c.operacao_id === "aplicar" && c.estado === "retirado")) throw new Error("Recusa registrada; não reaplicar.");
    }, planejarMutacao: () => { planos++; return { itens: [item] }; } };
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "aplicado" });
    await retirar(db); const antes = structuredClone(perfil(db)), n = db.escritas.length;
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "falhou", erro: "Recusa registrada; não reaplicar." });
    expect(validacoes).toBe(2); expect(planos).toBe(1); expect(perfil(db)).toEqual(antes); expect(db.escritas).toHaveLength(n);
  });
  it("sem callback mantém compatibilidade do replay e planner continua uma vez", async () => {
    const db = banco(); let planos = 0;
    const c = { ...contexto, planejarMutacao: () => { planos++; return { itens: [item] }; } };
    await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c); await retirar(db);
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "sem_mudanca" }); expect(planos).toBe(1);
  });
  it("valida cada replay permitido com um read, sem novo planner/CAS/data", async () => {
    const db = banco(), from = db.from.bind(db); let consultas = 0, planos = 0, validacoes = 0;
    db.from = t => { if (t === "perfil_vivo_membro") consultas++; return from(t); };
    const c: ContextoEscritaConhecimento = { ...contexto, validarEstadoAtual: row => { validacoes++; expect(Object.isFrozen(row)).toBe(true); expect(Object.isFrozen(row.como_e)).toBe(true); },
      planejarMutacao: () => { planos++; return { itens: [item] }; } };
    await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c); const antes = structuredClone(perfil(db)), n = db.escritas.length;
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "sem_mudanca" });
    expect(consultas).toBe(3); expect(planos).toBe(1); expect(validacoes).toBe(2); expect(db.escritas).toHaveLength(n); expect(perfil(db)).toEqual(antes);
    expect(Object.isFrozen(perfil(db))).toBe(false);
  });
  it("falha de validação inicial precede planner e qualquer mutação", async () => {
    const db = banco(), antes = structuredClone(perfil(db)); let planos = 0;
    const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto,
      validarEstadoAtual: () => { throw new Error("Estado inválido"); }, planejarMutacao: () => { planos++; return { itens: [item] }; } });
    expect(r).toMatchObject({ status: "falhou", erro: "Estado inválido" }); expect(planos).toBe(0); expect(db.escritas).toEqual([]); expect(perfil(db)).toEqual(antes);
  });
  it("validador não muda o snapshot e retorno de payload/Promise é recusado", async () => {
    const db = banco(), antes = structuredClone(perfil(db));
    const mutacao: ContextoEscritaConhecimento["validarEstadoAtual"] = row => { (row.como_e as { interesses: string[] }).interesses.push("injeção"); };
    const retorno = (() => ({ como_e: { interesses: ["injeção"] } })) as ContextoEscritaConhecimento["validarEstadoAtual"];
    const assincrono = (() => Promise.resolve()) as ContextoEscritaConhecimento["validarEstadoAtual"];
    const rejeitado = (() => Promise.reject(new Error("Async inválido"))) as ContextoEscritaConhecimento["validarEstadoAtual"];
    for (const validarEstadoAtual of [mutacao, retorno, assincrono, rejeitado]) expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], { ...contexto, validarEstadoAtual })).toMatchObject({ status: "falhou" });
    expect(perfil(db)).toEqual(antes); expect(db.escritas).toEqual([]);
  });
  it("erro de leitura, versão futura/sem CAS e alvo divergente falham antes da validação", async () => {
    let validacoes = 0; const c = { ...contexto, validarEstadoAtual: () => { validacoes++; }, planejarMutacao: () => ({ itens: [item] }) };
    const erro = banco(), from = erro.from.bind(erro); erro.from = t => { const q = from(t); q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "leitura" } })) as unknown as typeof q.maybeSingle; return q; };
    expect((await aplicarContribuicoesNoMembro(erro.cliente(), alvo, [], c)).status).toBe("falhou");
    const futuro = banco(); (perfil(futuro).como_e as Record<string, unknown>).conhecimento = { versao: 9 };
    expect((await aplicarContribuicoesNoMembro(futuro.cliente(), alvo, [], c)).status).toBe("falhou");
    const semVersao = banco(); delete perfil(semVersao).updated_at;
    expect((await aplicarContribuicoesNoMembro(semVersao.cliente(), alvo, [], c)).status).toBe("falhou");
    expect((await aplicarContribuicoesNoMembro(banco().cliente(), alvo, [], { ...c, alvo: { ...alvo, membro_atipico_id: "irmao" } })).status).toBe("falhou"); expect(validacoes).toBe(0);
  });
  it("validação isolada lê e devolve sem mudança sem fabricar recibo", async () => {
    const db = banco(), antes = structuredClone(perfil(db)); let validacoes = 0;
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, validarEstadoAtual: () => { validacoes++; } })).toMatchObject({ status: "sem_mudanca" });
    expect(validacoes).toBe(1); expect(perfil(db)).toEqual(antes); expect(db.escritas).toEqual([]);
  });
  it("família valida antes do replay no próprio envelope de composição", async () => {
    const familiar = { family_account_id: "f", membro_atipico_id: null }, db = new BancoMemoria().semear("perfil_vivo_familia", [{ family_account_id: "f", updated_at: em, composicao: { texto: "Anterior" } }]);
    let validacoes = 0, planos = 0, recusa = false;
    const c: ContextoEscritaConhecimento = { ...contexto, alvo: familiar, fontes: [{ ...fonte, alvo: familiar }], validarEstadoAtual: row => { validacoes++; expect(row.como_e).toBeUndefined(); if (recusa) throw new Error("Família recusou"); }, planejarMutacao: () => { planos++; return { estruturados: { composicao: { quem_mora: ["mae"] } } }; } };
    expect((await aplicarContribuicoesNaFamilia(db.cliente(), familiar, [], c)).status).toBe("aplicado"); recusa = true;
    expect(await aplicarContribuicoesNaFamilia(db.cliente(), familiar, [], c)).toMatchObject({ status: "falhou", erro: "Família recusou" }); expect(validacoes).toBe(2); expect(planos).toBe(1);
  });
});
