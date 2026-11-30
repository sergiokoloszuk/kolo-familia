import { describe, it, expect } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { atoIdentidadeAutenticado, atoIdentidadeDeMensagem, atualizarIdentidadeMembro, salvarIdentidadeResponsavel, lerAtributoIdentidade, lerIdadeIdentidade, formatarIdentidadeParaContexto, type AtoIdentidade } from "./proveniencia";
const em = "2026-11-23T12:00:00Z";
function banco() { return new BancoMemoria().semear("membros_atipicos", [{ id: "m", family_account_id: "f", nome: "Nome Antigo", data_nascimento: "2022-06-10", ativo: true, updated_at: em, identidade_proveniencia: {} }, { id: "irmao", family_account_id: "f", nome: "Irmão", data_nascimento: "2020-01-01", ativo: true, updated_at: em, identidade_proveniencia: {} }]); }
function ato(): AtoIdentidade { const base = atoIdentidadeAutenticado("u", "configuracoes", true); return { ...base, fonte: { ...base.fonte, em }, instante: em }; }
describe("C2 identidade na mesma linha — invariantes", () => {
  it("legado mantém valor, sem origem/precisão/data inventadas", () => {
    const r = lerAtributoIdentidade({ nome: "Mila", identidade_proveniencia: {} }, "nome");
    expect(r).toMatchObject({ valor: "Mila", fonte: null, natureza: "desconhecida", precisao: "desconhecida", registrado_em: null, confirmado_em: null });
  });
  it("só nome alterado recebe fonte; DOB e irmão permanecem", async () => {
    const db = banco(), irmao = structuredClone(db.linhas("membros_atipicos")[1]);
    const r = await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Nome Corrigido", data_nascimento: "2022-06-10" }, ato());
    expect(r.status).toBe("aplicado"); const row = db.linhas("membros_atipicos")[0];
    expect(lerAtributoIdentidade(row, "nome")).toMatchObject({ valor: "Nome Corrigido", fonte: { usuario_id: "u", por: "usuario_autenticado" }, registrado_em: em });
    expect(lerAtributoIdentidade(row, "data_nascimento").fonte).toBeNull(); expect(db.linhas("membros_atipicos")[1]).toEqual(irmao);
  });
  it("retry sem alteração não renova fonte/datas nem grava", async () => {
    const db = banco(); await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila" }, ato());
    const antes = structuredClone(db.linhas("membros_atipicos")[0]), n = db.escritas.length;
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila" }, { ...ato(), instante: "2026-11-24T12:00:00Z" })).status).toBe("sem_mudanca"); expect(db.escritas).toHaveLength(n); expect(db.linhas("membros_atipicos")[0]).toEqual(antes);
  });
  it("idade aproximada não escreve DOB e faixa fica metadado aproximado", async () => {
    const db = banco(), antes = structuredClone(db.linhas("membros_atipicos"));
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { data_nascimento: "2022-01-01" }, { ...ato(), precisao: { data_nascimento: "aproximada" } })).status).toBe("falhou"); expect(db.linhas("membros_atipicos")).toEqual(antes);
    db.semear("family_profiles", [{ family_account_id: "f", nome_mae: "Fictícia", data_nascimento_mae: "1993-04-15", updated_at: em, identidade_proveniencia: {} }]);
    const r = await salvarIdentidadeResponsavel(db.cliente(), "f", { faixa_etaria: "26-35" }, ato()); expect(r.status).toBe("aplicado");
    const row = db.linhas("family_profiles")[0]; expect(row.data_nascimento_mae).toBe("1993-04-15"); expect(row.faixa_etaria).toBeUndefined(); expect(lerAtributoIdentidade(row, "faixa_etaria")).toMatchObject({ valor: "26-35", precisao: "aproximada", confirmado_em: null });
  });
  it("interpretação Ayla não vira família nem substitui dado confirmado", async () => {
    const db = banco(); await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila Confirmada" }, ato()); const antes = structuredClone(db.linhas("membros_atipicos"));
    const ai: AtoIdentidade = { ...ato(), fonte: { id: "leitura-modelo", por: "ayla", usuario_id: null, via: "whatsapp", em }, natureza: "relato", certeza: "afirmada", correcaoExplicita: true };
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila Inferida" }, ai)).status).toBe("falhou"); expect(db.linhas("membros_atipicos")).toEqual(antes);
    const idade = { descricaoOriginal: "Vai fazer cinco", referencia_em: em };
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { idade_declarada: idade }, ai)).status).toBe("aplicado");
    const r = lerAtributoIdentidade(db.linhas("membros_atipicos")[0], "idade_declarada"); expect(r).toMatchObject({ valor: idade, natureza: "leitura", certeza: "incerta", precisao: "aproximada", fonte: { por: "ayla" }, confirmado_em: null }); expect(db.linhas("membros_atipicos")[0].data_nascimento).toBe("2022-06-10");
  });
  it("erro devolvido, linha ausente e CAS concorrente não afirmam salvo", async () => {
    const db = banco(), antes = structuredClone(db.linhas("membros_atipicos")); db.falhamAoEscrever.add("membros_atipicos");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Novo" }, ato())).status).toBe("falhou"); expect(db.linhas("membros_atipicos")).toEqual(antes);
    db.falhamAoEscrever.clear(); expect((await atualizarIdentidadeMembro(db.cliente(), "f", "ausente", { nome: "Novo" }, ato())).status).toBe("falhou");
    const from = db.from.bind(db); db.from = t => { const q = from(t), update = q.update.bind(q); q.update = p => { db.linhas(t)[0].updated_at = "2026-11-23T12:00:01Z"; return update(p); }; return q; };
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Novo" }, ato())).status).toBe("conflito");
  });
  it("correção/exclusão são atuais na leitura e mantêm histórico", async () => {
    const db = banco().semear("family_profiles", [{ family_account_id: "f", nome_mae: "Fictícia", como_chamar: "Apelido", updated_at: em, identidade_proveniencia: {} }]);
    expect((await salvarIdentidadeResponsavel(db.cliente(), "f", { como_chamar: null }, ato())).status).toBe("aplicado");
    expect(lerAtributoIdentidade(db.linhas("family_profiles")[0], "como_chamar")).toMatchObject({ valor: null, estado: "removido" });
    await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Nome Corrigido" }, ato()); expect(lerAtributoIdentidade(db.linhas("membros_atipicos")[0], "nome").valor).toBe("Nome Corrigido");
  });
  it("outra família e metadata/coluna fora do contrato não escrevem", async () => {
    const db = banco(), antes = structuredClone(db.linhas("membros_atipicos"));
    expect((await atualizarIdentidadeMembro(db.cliente(), "outra", "m", { nome: "Injetado" }, ato())).status).toBe("falhou");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { identidade_proveniencia: {}, family_account_id: "outra" }, ato())).status).toBe("falhou"); expect(db.linhas("membros_atipicos")).toEqual(antes);
  });
  it("versão futura preserva colunas na leitura desconhecida e bloqueia escrita", async () => {
    const db = banco(); db.linhas("membros_atipicos")[0].identidade_proveniencia = { versao: 2 };
    expect(lerAtributoIdentidade(db.linhas("membros_atipicos")[0], "nome")).toMatchObject({ valor: "Nome Antigo", fonte: null });
    const antes = structuredClone(db.linhas("membros_atipicos")); expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Novo" }, ato())).status).toBe("falhou"); expect(db.linhas("membros_atipicos")).toEqual(antes);
  });
  it("WA usa origem/tempo do row, citações por atributo e nenhum ownerID", async () => {
    const db = banco(), alvo = { family_account_id: "f", membro_atipico_id: "m" }, recebida = "2026-11-22T10:00:00Z";
    const fonte = { id: "ayla_messages:msg1", alvo, papel: "familia" as const, texto: "Mila. Tem 18 meses.", em: recebida };
    const a = atoIdentidadeDeMensagem(fonte, alvo, { nome: "Mila", idade_declarada: "18 meses" }, em, "msg1");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila", idade_declarada: { descricaoOriginal: "18 meses", valor: 18, unidade: "meses", referencia_em: recebida } }, a)).status).toBe("aplicado");
    const row = db.linhas("membros_atipicos")[0], nome = lerAtributoIdentidade(row, "nome"), idade = lerAtributoIdentidade(row, "idade_declarada");
    expect(nome).toMatchObject({ valor: "Mila", fonte: { por: "familia", usuario_id: null, em: recebida, referencia_id: fonte.id }, registrado_em: em, confirmado_em: recebida });
    expect(idade).toMatchObject({ precisao: "aproximada", confirmado_em: null, fonte: { citacao: "18 meses", citacao_contexto: "Tem 18 meses." } }); expect(row.data_nascimento).toBe("2022-06-10");
  });
  it("WA não aceita atribuição Ayla/pergunta/hipótese como nome físico nem outro alvo", async () => {
    const alvo = { family_account_id: "f", membro_atipico_id: "m" };
    for (const texto of ["A Ayla disse que se chama Mila", "Será que se chama Mila?"]) expect(() => atoIdentidadeDeMensagem({ id: "msg", alvo, papel: "familia", texto, em }, alvo, { nome: "Mila" }, em, "x")).toThrow();
    const db = banco(), a = atoIdentidadeDeMensagem({ id: "msg", alvo, papel: "familia", texto: "Talvez se chame Mila", em }, alvo, { nome: "Mila" }, em, "x");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila" }, a)).status).toBe("falhou");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "irmao", { nome: "Mila" }, a)).status).toBe("falhou");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { data_nascimento: "2022-01-01" }, a)).status).toBe("falhou");
  });
  it("nome legítimo de duas letras é aceito quando é a declaração integral", async () => {
    const db = banco(), alvo = { family_account_id: "f", membro_atipico_id: "m" };
    const a = atoIdentidadeDeMensagem({ id: "msg", alvo, papel: "familia", texto: "Li", em }, alvo, { nome: "Li" }, em, "x");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Li" }, a)).status).toBe("aplicado");
  });
  it("membro inativo não é alterado nem reativado", async () => {
    const db = banco(); db.linhas("membros_atipicos")[0].ativo = false;
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila" }, ato())).status).toBe("falhou"); expect(db.escritas).toHaveLength(0);
  });
  it("leitura mantém DOB legado desconhecido e idade declarada sem converter", async () => {
    const db = banco(), row = db.linhas("membros_atipicos")[0];
    expect(lerIdadeIdentidade(row, { agora: new Date(em) })).toMatchObject({ anosExatos: null, nascimentoCadastrado: "2022-06-10", precisaoNascimento: "desconhecida" });
    const alvo = { family_account_id: "f", membro_atipico_id: "m" }, fonte = { id: "msg", alvo, papel: "familia" as const, texto: "Vai fazer cinco anos", em };
    const a = atoIdentidadeDeMensagem(fonte, alvo, { idade_declarada: fonte.texto }, em, "msg");
    await atualizarIdentidadeMembro(db.cliente(), "f", "m", { idade_declarada: { descricaoOriginal: fonte.texto, referencia_em: em } }, a);
    const r = lerIdadeIdentidade(row, { agora: new Date("2026-11-24T12:00:00Z") }); expect(r.anosExatos).toBeNull(); expect(r.descricaoDeclarada).toContain("Vai fazer cinco anos"); expect(r.descricaoDeclarada).toContain("aproximada");
    expect(formatarIdentidadeParaContexto(row)).toContain("Não converter em nascimento");
  });
  it("DOB exato confirmado calcula idade; metadado divergente não autentica coluna", async () => {
    const db = banco(); await atualizarIdentidadeMembro(db.cliente(), "f", "m", { data_nascimento: "2022-06-12" }, ato());
    const row = db.linhas("membros_atipicos")[0]; expect(lerIdadeIdentidade(row, { agora: new Date(em) }).anosExatos).toBe(4);
    row.data_nascimento = "2021-06-12"; expect(lerIdadeIdentidade(row, { agora: new Date(em) }).anosExatos).toBeNull();
    expect(lerAtributoIdentidade(row, "data_nascimento")).toMatchObject({ valor: "2021-06-12", fonte: null, precisao: "desconhecida" });
  });
  it("fonte antiga não reescreve nome mais recente por mensagem familiar", async () => {
    const db = banco(); await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila Nova" }, ato());
    const alvo = { family_account_id: "f", membro_atipico_id: "m" }, fonte = { id: "antiga", alvo, papel: "familia" as const, texto: "O nome é Mila Antiga", em: "2026-11-22T10:00:00Z" };
    const a = atoIdentidadeDeMensagem(fonte, alvo, { nome: "Mila Antiga" }, em, "antiga");
    expect((await atualizarIdentidadeMembro(db.cliente(), "f", "m", { nome: "Mila Antiga" }, a)).status).toBe("falhou"); expect(db.linhas("membros_atipicos")[0].nome).toBe("Mila Nova");
  });
  it("compacto preserva legado desconhecido sem duplicar nome ou inventar idade", () => {
    const row = { nome: "Mila", data_nascimento: "2022-06-10" };
    const inteiro = formatarIdentidadeParaContexto(row), compacto = formatarIdentidadeParaContexto(row, { compacto: true, agora: new Date(em) });
    expect(inteiro).toBe(formatarIdentidadeParaContexto(row, { compacto: false }));
    expect(inteiro).toContain('Nome no cadastro: "Mila"'); expect(compacto).not.toContain("Mila");
    expect(compacto).toContain("Nome/nascimento: origem/precisão desconhecidas (2022-06-10)"); expect(compacto).not.toContain("Idade com precisão exata"); expect(compacto.length).toBeLessThanOrEqual(100);
  });
  it("compacto mostra idade exata somente com fonte confirmada mantendo default completo", async () => {
    const db = banco(); await atualizarIdentidadeMembro(db.cliente(), "f", "m", { data_nascimento: "2022-06-12" }, ato());
    const row = db.linhas("membros_atipicos")[0], op = { agora: new Date(em) };
    expect(formatarIdentidadeParaContexto(row, { ...op, compacto: true })).toContain("Idade com precisão exata: 4.");
    expect(formatarIdentidadeParaContexto(row, op)).toContain("Idade em anos completos, calculada de nascimento informado com precisão exata: 4.");
  });
  it("compacto abrevia só descrição longa, nunca precisão/natureza/referência", async () => {
    const db = banco(), alvo = { family_account_id: "f", membro_atipico_id: "m" }, descricao = "Talvez ela tenha 18 meses, " + "idade ainda incerta ".repeat(20);
    const fonte = { id: "msg-long", alvo, papel: "familia" as const, texto: descricao, em };
    const a = atoIdentidadeDeMensagem(fonte, alvo, { idade_declarada: descricao }, em, "idade-long");
    await atualizarIdentidadeMembro(db.cliente(), "f", "m", { idade_declarada: { descricaoOriginal: descricao, referencia_em: em } }, a);
    const texto = formatarIdentidadeParaContexto(db.linhas("membros_atipicos")[0], { compacto: true });
    expect(texto).toContain("precisão aproximada; hipotese; ref 2026-11-23"); expect(texto).toContain("[trecho abreviado]"); expect(texto).not.toContain("Idade com precisão exata"); expect(texto.length).toBeLessThanOrEqual(240);
  });
});
