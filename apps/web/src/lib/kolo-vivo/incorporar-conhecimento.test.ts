import { describe, it, expect } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { avaliarFatos, type FonteFato } from "@/lib/conhecimento/fato";
import { aplicarContribuicoesNoMembro, aplicarContribuicoesNaFamilia } from "./incorporar";
import type { ContextoEscritaConhecimento, DominioConhecimentoV1 } from "./conhecimento";
import { idDaContribuicao, projetarDominioConhecimento } from "./conhecimento";
import { aplicarTextoCampo } from "./incorporar";
const alvo = { family_account_id: "f", membro_atipico_id: "m" };
const em = "2026-11-23T12:00:00Z";
const fonte: FonteFato = { id: "msg1", alvo, papel: "familia", texto: "Ela gosta de trens", em };
const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante: em, operacaoId: "op1" };
const fato = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor: "trens", operacao: "adicionar", citacao: fonte.texto }], temMembro: true, entradaNormalizada: fonte.texto, fontes: [fonte], procedenciaBase: { via: "web_conversa", em }, modo: "estrito" }).aceitos[0];
const item = { camada: "camada1" as const, campo: "como_e", texto: "trens", operacao: "adicionar" as const, subcampo: fato.subcampo, fato };
type PerfilTeste = { como_e: { interesses: string[]; conhecimento: DominioConhecimentoV1 }; sensorial: { texto: string }; categorias_extras: { preferencias: { evitar: string[] } } };
const perfil = (db: BancoMemoria) => db.linhas("perfil_vivo_membro")[0] as unknown as PerfilTeste;
function banco() {
  return new BancoMemoria().semear("perfil_vivo_membro", [{ ...alvo, updated_at: em, como_e: { texto: "Gosta de animais", interesses: ["gatos"] }, sensorial: { texto: "Sensível a barulho" }, categorias_extras: { preferencias: { evitar: ["luzes"] } } }]);
}
describe("C2 persistência com recibo e CAS", () => {
  it("salva/reabre origem+natureza por item e preserva campos e coleções", async () => {
    const db = banco(); const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    expect(r).toMatchObject({ status: "aplicado", quantidade: 1 });
    const p = perfil(db);
    expect(p.como_e.interesses).toEqual(["gatos"]); expect(p.sensorial.texto).toBe("Sensível a barulho"); expect(p.categorias_extras.preferencias.evitar).toEqual(["luzes"]);
    expect(p.como_e.conhecimento.contribuicoes.at(-1)).toMatchObject({ fonte: { id: "msg1" }, alvo, natureza: "relato", registrado_em: em, confirmado_em: null });
    const n = db.escritas.length; const repetido = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    expect(repetido).toMatchObject({ status: "sem_mudanca", quantidade: 0 }); expect(db.escritas.length).toBe(n);
  });
  it("erro devolvido na escrita não vira salvo", async () => {
    const db = banco(); const antes = structuredClone(db.linhas("perfil_vivo_membro")); db.falhamAoEscrever.add("perfil_vivo_membro");
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto)).toMatchObject({ status: "falhou" });
    expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("concorrência gera zero linhas e conflito sem apagar outro escritor", async () => {
    const db = banco(); const from = db.from.bind(db);
    db.from = (t) => { const q = from(t); const update = q.update.bind(q); q.update = ((p: Parameters<typeof q.update>[0]) => { db.linhas(t)[0].updated_at = "2026-11-23T12:00:01Z"; db.linhas(t)[0].sensorial = { texto: "Alterado concorrentemente" }; return update(p); }) as typeof q.update; return q; };
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto)).toMatchObject({ status: "conflito" });
    expect(perfil(db).sensorial.texto).toBe("Alterado concorrentemente"); expect(db.escritas).toHaveLength(0);
  });
  it("alvo divergente e preview canônico adulterado não escrevem", async () => {
    const db = banco();
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], { ...contexto, alvo: { ...alvo, membro_atipico_id: "irmao" } })).toMatchObject({ status: "falhou" });
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [{ ...item, texto: "valor trocado" }], contexto)).toMatchObject({ status: "falhou" });
    expect(db.escritas).toHaveLength(0);
  });
  it("versão futura fica intacta", async () => {
    const db = banco(); (db.linhas("perfil_vivo_membro")[0].como_e as Record<string, unknown>).conhecimento = { versao: 2 };
    const antes = structuredClone(db.linhas("perfil_vivo_membro"));
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto)).toMatchObject({ status: "falhou" }); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("Perfil ausente exige vínculo real do membro antes do insert", async () => {
    const db = new BancoMemoria();
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto)).toMatchObject({ status: "falhou" }); expect(db.escritas).toHaveLength(0);
    db.semear("membros_atipicos", [{ id: "m", family_account_id: "f" }]);
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto)).toMatchObject({ status: "aplicado" });
  });
  it("família compartilha o núcleo e não herda alvo criança", async () => {
    const db = new BancoMemoria().semear("perfil_vivo_familia", [{ family_account_id: "f", updated_at: em, rotina: { texto: "Rotina antiga" } }]);
    const familiar = { ...alvo, membro_atipico_id: null };
    const f = { ...fato, camada: "camada2" as const, campo: "rotina", habilidade_id: "rotina", subcampo: null };
    const r = await aplicarContribuicoesNaFamilia(db.cliente(), familiar, [{ ...item, camada: "camada2", campo: "rotina", subcampo: null, fato: f }], { ...contexto, alvo: familiar });
    expect(r).toMatchObject({ status: "aplicado" }); expect((db.linhas("perfil_vivo_familia")[0].rotina as { conhecimento: DominioConhecimentoV1 }).conhecimento.contribuicoes.at(-1)?.alvo.membro_atipico_id).toBeNull();
  });
  it("patch estruturado preserva envelope e preferências auxiliares no mesmo CAS", async () => {
    const db = banco(); await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    const anterior = structuredClone(perfil(db).como_e.conhecimento);
    const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, operacaoId: "patch1", atualizarEstruturados: () => ({ como_e: { interesses: ["trens", "gatos"] }, preferencias: { temas: ["trens"] } }) });
    expect(r).toMatchObject({ status: "aplicado" }); expect(perfil(db).como_e.conhecimento.contribuicoes).toEqual(anterior.contribuicoes); expect(perfil(db).como_e.conhecimento.operacoes).toContain("patch1"); expect(perfil(db).categorias_extras.preferencias.evitar).toEqual(["luzes"]);
  });
  it("callback não pode substituir metadados nem mutar o snapshot congelado", async () => {
    const db = banco(), antes = structuredClone(db.linhas("perfil_vivo_membro"));
    const errado = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, atualizarEstruturados: () => ({ preferencias: { conhecimento: {} } }) as unknown as ReturnType<NonNullable<ContextoEscritaConhecimento["atualizarEstruturados"]>> });
    expect(errado).toMatchObject({ status: "falhou" });
    const mutacao = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, atualizarEstruturados: row => { (row.como_e as { interesses: string[] }).interesses.push("injetado"); return {}; } });
    expect(mutacao).toMatchObject({ status: "falhou" }); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("patch isolado sem fonte familiar não é autorizado", async () => {
    const db = banco(); const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, fontes: [], atualizarEstruturados: () => ({ preferencias: { temas: ["trens"] } }) });
    expect(r).toMatchObject({ status: "falhou" }); expect(db.escritas).toEqual([]);
  });
  it("recibo técnico impede repetir append e não renova datas semânticas", async () => {
    const db = banco(); await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    let chamadas = 0;
    const c: ContextoEscritaConhecimento = { ...contexto, operacaoId: "append1", atualizarEstruturados: row => { chamadas++; return { como_e: { interesses: [...((row.como_e as { interesses: string[] }).interesses), "gatos"] } }; } };
    const antes = structuredClone(perfil(db).como_e.conhecimento.contribuicoes);
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "aplicado" });
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "sem_mudanca" });
    expect(chamadas).toBe(1); expect(perfil(db).como_e.interesses.filter(i => i === "gatos")).toHaveLength(2); // um pré-existente + um append
    expect(perfil(db).como_e.conhecimento.contribuicoes).toEqual(antes);
  });
  it("patch isolado em versão futura e falha de escrita não perde estado", async () => {
    const db = banco(); const c = { ...contexto, operacaoId: "patch", atualizarEstruturados: () => ({ preferencias: { temas: ["trens"] } }) };
    (db.linhas("perfil_vivo_membro")[0].como_e as Record<string, unknown>).conhecimento = { versao: 2 };
    let antes = structuredClone(db.linhas("perfil_vivo_membro"));
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "falhou" }); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
    delete (db.linhas("perfil_vivo_membro")[0].como_e as Record<string, unknown>).conhecimento;
    antes = structuredClone(db.linhas("perfil_vivo_membro")); db.falhamAoEscrever.add("perfil_vivo_membro");
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "falhou" }); expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("patch isolado também exige linha no CAS e conserva escrita concorrente", async () => {
    const db = banco(), from = db.from.bind(db);
    db.from = t => { const q = from(t), update = q.update.bind(q); q.update = p => { db.linhas(t)[0].updated_at = "2026-11-23T12:00:01Z"; db.linhas(t)[0].sensorial = { texto: "concorrente" }; return update(p); }; return q; };
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, atualizarEstruturados: () => ({ preferencias: { temas: ["trens"] } }) })).toMatchObject({ status: "conflito" });
    expect(perfil(db).sensorial.texto).toBe("concorrente"); expect(db.escritas).toEqual([]);
  });
  it("retirada por ID afeta somente o campo/alvo e conserva fonte anterior", async () => {
    const db = banco(); await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    const id = perfil(db).como_e.conhecimento.contribuicoes.at(-1)!.id;
    const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, operacaoId: "retira1", retiradas: { como_e: [id] } });
    expect(r).toMatchObject({ status: "aplicado" }); expect(perfil(db).como_e.conhecimento.contribuicoes.at(-1)).toMatchObject({ estado: "retirado", fonte: { id: "msg1" } });
    const errado = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, operacaoId: "retira2", retiradas: { sensorial: [id] } });
    expect(errado).toMatchObject({ status: "falhou" });
  });
  it("planejador usa o snapshot único para retirada/patch e não roda no replay", async () => {
    const db = banco(); await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], contexto);
    const from = db.from.bind(db); let consultas = 0, chamadas = 0;
    db.from = t => { if (t === "perfil_vivo_membro") consultas++; return from(t); };
    const c: ContextoEscritaConhecimento = { ...contexto, operacaoId: "plano1", planejarMutacao: row => {
      chamadas++; const dominio = (row.como_e as { conhecimento: DominioConhecimentoV1 }).conhecimento;
      return { retiradas: { como_e: [dominio.contribuicoes.at(-1)!.id] }, estruturados: { como_e: { interesses: [] }, preferencias: { temas: [] } } };
    } };
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "aplicado" });
    expect(consultas).toBe(2); // um read e um update, nenhuma consulta para planejar
    expect(perfil(db).como_e.conhecimento.contribuicoes.at(-1)?.estado).toBe("retirado"); expect(perfil(db).como_e.interesses).toEqual([]);
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "sem_mudanca" }); expect(chamadas).toBe(1); expect(consultas).toBe(3);
  });
  it("planejador não altera alvo/fontes, não aceita itens externos e usa clone congelado", async () => {
    const db = banco(), antes = structuredClone(db.linhas("perfil_vivo_membro"));
    const fake = () => ({ fontes: [], itens: [] }) as unknown as ReturnType<NonNullable<ContextoEscritaConhecimento["planejarMutacao"]>>;
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, planejarMutacao: fake })).toMatchObject({ status: "falhou" });
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [item], { ...contexto, planejarMutacao: () => ({}) })).toMatchObject({ status: "falhou" });
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, planejarMutacao: row => { (row.como_e as { interesses: string[] }).interesses.push("injetado"); return {}; } })).toMatchObject({ status: "falhou" });
    expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
  it("cadastro legado pode ser importado desconhecido e retirado no mesmo CAS", async () => {
    const db = banco(); const legado = { ...fato, fonte: undefined, citacao: null, natureza: "desconhecida" as const, certeza: "desconhecida" as const, colecao: "temas" as const };
    const c: ContextoEscritaConhecimento = { ...contexto, operacaoId: "exclusao-legado" };
    const id = idDaContribuicao(legado, c);
    c.planejarMutacao = () => ({ itens: [{ ...item, fato: legado }], retiradas: { como_e: [id] }, estruturados: { como_e: { interesses: [] }, preferencias: { temas: [] } } });
    expect(await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], c)).toMatchObject({ status: "aplicado", ids: expect.arrayContaining([id]) });
    const conhecimento = perfil(db).como_e.conhecimento;
    expect(conhecimento.contribuicoes.find(c => c.id === id)).toMatchObject({ natureza: "desconhecida", certeza: "desconhecida", fonte: null, observado_em: null, confirmado_em: null, registrado_em: em, estado: "retirado", retirada: { fonte: { id: "msg1", papel: "familia" } } });
    expect(perfil(db).como_e.interesses).toEqual([]);
    expect(projetarDominioConhecimento(conhecimento, aplicarTextoCampo)).not.toContain("trens");
  });
  it("importação+retirada rejeita exclusão sem fonte familiar do alvo", async () => {
    const db = banco(), antes = structuredClone(db.linhas("perfil_vivo_membro"));
    for (const fontes of [[], [{ ...fonte, alvo: { ...alvo, membro_atipico_id: "irmao" } }], [{ ...fonte, papel: "ayla" as const }]]) {
      const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, fontes, planejarMutacao: () => ({ estruturados: { como_e: { interesses: [] } } }) });
      expect(r).toMatchObject({ status: "falhou" });
    }
    expect(db.linhas("perfil_vivo_membro")).toEqual(antes);
  });
});
