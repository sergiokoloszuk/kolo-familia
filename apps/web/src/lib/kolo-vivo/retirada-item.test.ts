import { describe, it, expect } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import type { FatoAceito, FonteFato } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro } from "./incorporar";
import { lerDominioConhecimento, projetarValorContribuicao, type ContribuicaoConhecimento, type ContextoEscritaConhecimento } from "./conhecimento";
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, antigo = "2026-05-01T12:00:00Z", agora = "2026-11-23T12:00:00Z";
const fonte: FonteFato = { id: "retirada-humana", alvo, papel: "familia", texto: "Retirar trens", em: agora };
async function mundo(campo = "gostos", subcampo: string | null = "hiperfocos", colecao: FatoAceito["colecao"] = null) {
  const db = new BancoMemoria().semear("perfil_vivo_membro", [{ ...alvo, updated_at: agora, categorias_extras: {} }]);
  const origem: FonteFato = { id: "origem-antiga", alvo, papel: "familia", texto: "Gosta de trens e dinossauros", em: antigo };
  const fato: FatoAceito = { habilidade_id: subcampo ? `${campo}.${subcampo}` : campo, camada: "camada1", campo, subcampo, colecao, valor: "trens; dinossauros", operacao: "adicionar", citacao: origem.texto, inferido: false, fonte: origem, natureza: "relato", certeza: "afirmada", procedencia: { por: "familia", via: "web_conversa", em: antigo } };
  const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [{ camada: "camada1", campo, subcampo, texto: fato.valor, operacao: "adicionar", fato }], { alvo, fontes: [origem], instante: antigo, operacaoId: "registro", confirmacao: { fonteId: origem.id, em: antigo } });
  expect(r.status).toBe("aplicado");
  const ler = () => {
    const perfil = db.linhas("perfil_vivo_membro")[0], extras = perfil.categorias_extras as Record<string, unknown>;
    return lerDominioConhecimento(campo === "como_e" ? perfil.como_e : extras[campo], alvo, campo).conhecimento;
  };
  const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante: agora, operacaoId: "retira1" };
  return { db, ler, contexto, id: ler().contribuicoes[0].id, campo };
}
describe("C2 retirada parcial sem rejuvenescer saldo", () => {
  it("retira só trens, preserva valor original/fonte/datas e projeta dinossauros", async () => {
    const { db, ler, contexto, id } = await mundo(), antes = structuredClone(ler().contribuicoes[0]);
    const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { gostos: [{ id, valor: "TRÊNS" }] } });
    expect(r.status).toBe("aplicado"); const c = ler().contribuicoes[0];
    expect(c).toMatchObject({ id, valor: antes.valor, fonte: antes.fonte, registrado_em: antigo, confirmado_em: antigo, observado_em: null, estado: "vigente" });
    expect(c.retiradas_itens).toEqual([{ valor: "trens", operacao_id: "retira1", em: agora, fonte: { id: fonte.id, alvo, papel: "familia", em: agora } }]);
    expect(projetarValorContribuicao(c)).toEqual({ valor: "dinossauros", itens: ["dinossauros"], removidos: ["trens"] });
    const texto = ((db.linhas("perfil_vivo_membro")[0].categorias_extras as Record<string, unknown>).gostos as { texto: string }).texto;
    expect(texto).toContain("dinossauros"); expect(texto).not.toContain("trens");
  });
  it("replay não muda fonte/data da retirada nem cria contribuição nova", async () => {
    const { db, ler, contexto, id } = await mundo(), c = { ...contexto, retiradasItens: { gostos: [{ id, valor: "trens" }] } };
    await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c); const n = db.escritas.length, antes = structuredClone(ler());
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).status).toBe("sem_mudanca"); expect(db.escritas).toHaveLength(n); expect(ler()).toEqual(antes);
  });
  it("retirar último item encerra contribuição mantendo evidências individuais", async () => {
    const { db, ler, contexto, id } = await mundo();
    await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { gostos: [{ id, valor: "trens" }, { id, valor: "dinossauros" }] } });
    const c = ler().contribuicoes[0]; expect(c.estado).toBe("retirado"); expect(c.retiradas_itens).toHaveLength(2); expect(c.valor).toBe("trens; dinossauros"); expect(c.fonte?.em).toBe(antigo); expect(projetarValorContribuicao(c).itens).toEqual([]);
  });
  it("coleção também permite retirada parcial sem trocar área ou fonte", async () => {
    const { db, ler, contexto, id } = await mundo("como_e", null, "musicas");
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { como_e: [{ id, valor: "trens" }] } })).status).toBe("aplicado");
    expect(ler().contribuicoes[0].colecao).toBe("musicas"); expect(projetarValorContribuicao(ler().contribuicoes[0]).itens).toEqual(["dinossauros"]);
  });
  it("texto livre sem lista/coleção não admite corte parcial", async () => {
    const { db, contexto, id } = await mundo("como_e", null), antes = structuredClone(db.linhas("perfil_vivo_membro"));
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { como_e: [{ id, valor: "trens" }] } })).status).toBe("falhou"); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("fonte falsa, outro membro, ID/campo/valor inexistentes não alteram nada", async () => {
    for (const erro of ["sem_fonte", "ayla", "irmao", "id", "campo", "valor"] as const) {
      const { db, contexto, id } = await mundo(), antes = structuredClone(db.linhas("perfil_vivo_membro"));
      const fontes = erro === "sem_fonte" ? [] : erro === "ayla" ? [{ ...fonte, papel: "ayla" as const }] : erro === "irmao" ? [{ ...fonte, alvo: { ...alvo, membro_atipico_id: "irmao" } }] : [fonte];
      const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, fontes, retiradasItens: { [erro === "campo" ? "sensorial" : "gostos"]: [{ id: erro === "id" ? "falso" : id, valor: erro === "valor" ? "inventado" : "trens" }] } });
      expect(r.status, erro).toBe("falhou"); expect(db.linhas("perfil_vivo_membro"), erro).toEqual(antes);
    }
  });
  it("um item inválido no lote impede inclusive retirada válida", async () => {
    const { db, contexto, id } = await mundo(), antes = structuredClone(db.linhas("perfil_vivo_membro"));
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { gostos: [{ id, valor: "trens" }, { id, valor: "inventado" }] } })).status).toBe("falhou"); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("falha de escrita não grava sombra de retirada", async () => {
    const { db, contexto, id } = await mundo(), antes = structuredClone(db.linhas("perfil_vivo_membro")); db.falhamAoEscrever.add("perfil_vivo_membro");
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { gostos: [{ id, valor: "trens" }] } })).status).toBe("falhou"); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("CAS concorrente retorna conflito e conserva alteração do outro escritor", async () => {
    const { db, contexto, id } = await mundo(), from = db.from.bind(db);
    db.from = t => { const q = from(t), update = q.update.bind(q); q.update = p => { db.linhas(t)[0].updated_at = "2026-11-23T12:00:01Z"; return update(p); }; return q; };
    expect((await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, retiradasItens: { gostos: [{ id, valor: "trens" }] } })).status).toBe("conflito");
  });
  it("compatibilidade V1 sem campo novo e metadado forjado fechado", async () => {
    const { ler } = await mundo(), c = ler().contribuicoes[0]; const antigoJSON = JSON.parse(JSON.stringify(ler())) as { contribuicoes: Record<string, unknown>[] };
    delete antigoJSON.contribuicoes[0].retiradas_itens;
    expect(lerDominioConhecimento({ conhecimento: antigoJSON }, alvo, "gostos").conhecimento.contribuicoes[0].retiradas_itens).toEqual([]);
    const forjado = { ...c, retiradas_itens: [{ valor: "inventado", operacao_id: "x", em: agora, fonte }] } as ContribuicaoConhecimento;
    expect(() => projetarValorContribuicao(forjado)).toThrow(/incompatível/);
  });
});
