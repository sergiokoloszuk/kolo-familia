// Declarações inteiramente fictícias para esta bancada; não importam clientes ou legado.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { PERFIS } from "./casos.mjs";
export const FIXTURE_EM = "2026-11-22T12:00:00.000Z";
export const VERDADES_FIXTURE = {
  escopo: "Duas famílias sintéticas independentes; fatos declarados para o teste, não dados de produção nem migração de legado.",
  responsavel: "Ana", nome: "Mila", nascimentoDeclarado: "2022-06-10", generoDeclarado: "feminino",
  idadeNaReferencia: 4, referencia: "2026-11-23", perfis: PERFIS,
};

export function inicializarFixtureDeclarada(mundo, perfilNome, { reduzirContribuicoes, lerIdadeIdentidade, lerInteressesPerfil }) {
  const perfil = PERFIS[perfilNome]; assert.ok(perfil);
  const antigaFamilia = mundo.familyId, antigoMembro = mundo.membros.Mila;
  const familiaFixa = perfilNome === "mercado" ? "11111111-1111-4111-8111-111111111111" : "22222222-2222-4222-8222-222222222222";
  const membroId = perfilNome === "mercado" ? "33333333-3333-4333-8333-333333333333" : "44444444-4444-4444-8444-444444444444";
  for (const [tabela, rows] of mundo.db.tabelas) for (const row of rows) {
    if (row.family_account_id === antigaFamilia) row.family_account_id = familiaFixa;
    if (tabela === "family_accounts" && row.id === antigaFamilia) row.id = familiaFixa;
    if (tabela === "membros_atipicos" && row.id === antigoMembro) row.id = membroId;
    if (row.membro_atipico_id === antigoMembro) row.membro_atipico_id = membroId;
  }
  mundo.familyId = familiaFixa; mundo.membros.Mila = membroId;
  const alvo = { family_account_id: mundo.familyId, membro_atipico_id: membroId };
  const registro = (valor, fonte, citacao) => ({ valor, fonte: { ...fonte, citacao, citacao_contexto: citacao }, natureza: "relato", certeza: "afirmada", precisao: "exata", registrado_em: FIXTURE_EM, confirmado_em: FIXTURE_EM, estado: "informado" });
  const membro = mundo.db.linhas("membros_atipicos").find(m => m.id === membroId);
  const origem = { id: `fixture:identidade:${perfilNome}`, por: "familia", usuario_id: null, via: "bancada_ficticia", em: FIXTURE_EM, alvo };
  membro.identidade_proveniencia = { versao: 1, atributos: Object.fromEntries(["nome", "data_nascimento", "genero"].map(c => [c, {
    atual: registro(membro[c], origem, `Declaração fictícia do campo ${c}: ${membro[c]}.`), historico: [],
  }])), operacoes: [`fixture:identidade:${perfilNome}`] };
  const responsavel = mundo.db.linhas("family_profiles")[0];
  if (responsavel) responsavel.identidade_proveniencia = { versao: 1, atributos: { nome_mae: {
    atual: registro("Ana", { ...origem, id: `fixture:responsavel:${perfilNome}`, alvo: { ...alvo, membro_atipico_id: null } }, "Responsável fictícia: Ana."), historico: [],
  } }, operacoes: [`fixture:responsavel:${perfilNome}`] };
  const vivo = { family_account_id: mundo.familyId, membro_atipico_id: membroId, categorias_extras: {}, created_at: FIXTURE_EM, updated_at: FIXTURE_EM };
  const vazio = () => ({ versao: 1, revisao: 0, contribuicoes: [], operacoes: [] });
  const adicionar = (campo, texto, { colecao = null, valor = texto, dominioInteiro = false } = {}) => {
    const id = `fixture:${perfilNome}:${campo}:${colecao ?? "descricao"}:${createHash("sha256").update(valor).digest("hex").slice(0, 20)}`;
    const fonte = { id, alvo, papel: "familia", texto, em: FIXTURE_EM };
    const dominio = campo in (perfil.sabe ?? {}) ? vivo[campo] : vivo.categorias_extras[campo];
    const conhecimento = reduzirContribuicoes(dominio?.conhecimento ?? vazio(), [{ tipo: "registrar", fato: {
      habilidade_id: campo, camada: "camada1", campo, subcampo: null, colecao, valor, operacao: "adicionar", citacao: texto, inferido: false,
      procedencia: { por: "familia", via: "whatsapp_texto", em: FIXTURE_EM }, fonte: { id, alvo, papel: "familia", em: FIXTURE_EM },
      natureza: "relato", certeza: "afirmada", temporalidade: "atual",
    } }], { alvo, fontes: [fonte], instante: FIXTURE_EM, operacaoId: id,
      ...(dominioInteiro ? { substituirDominio: true, confirmacao: { fonteId: id, em: FIXTURE_EM } } : {}) });
    const atualizado = { ...(dominio ?? {}), texto: dominioInteiro ? valor : dominio?.texto ?? "", conhecimento, atualizado_em: FIXTURE_EM };
    if (campo in (perfil.sabe ?? {})) vivo[campo] = atualizado; else vivo.categorias_extras[campo] = atualizado;
  };
  for (const [campo, texto] of Object.entries(perfil.sabe ?? {})) adicionar(campo, texto, { dominioInteiro: true });
  for (const [campo, valor] of Object.entries(perfil.extras ?? {})) {
    if (campo !== "preferencias" && typeof valor.texto === "string") adicionar(campo, valor.texto, { dominioInteiro: true });
  }
  for (const tema of perfil.extras?.preferencias?.temas ?? []) adicionar("como_e", `Hoje Mila gosta de ${tema}.`, { colecao: "temas", valor: tema });
  mundo.db.tabelas.set("perfil_vivo_membro", [vivo]);
  // Datas da fixture são fatos fixos; relógio de execução não renova os dados.
  for (const tabela of ["family_accounts", "family_profiles", "membros_atipicos", "perfil_vivo_membro"]) for (const row of mundo.db.linhas(tabela)) {
    row.created_at = FIXTURE_EM; row.updated_at = FIXTURE_EM;
  }
  const idade = lerIdadeIdentidade(membro, { agora: new Date("2026-11-23T12:00:00Z") });
  assert.equal(idade.anosExatos, 4, "DOB fictício declarado deve sustentar os quatro anos do caso");
  const interesses = lerInteressesPerfil(vivo, { alvo: { familyId: mundo.familyId, membroId }, agora: new Date("2026-11-23T12:00:00Z") });
  assert.deepEqual(interesses.atuaisConfirmados.map(i => i.valor).sort(), [...perfil.extras.preferencias.temas].sort());
  return { perfilNome, alvo, membro: structuredClone(membro), perfil: structuredClone(vivo), idade, interesses };
}
