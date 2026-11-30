import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { pontuarItem, termosDoRelato, aderenciaSuficiente } from "./aderencia";
import { recuperarBoasPraticas } from "./recuperar";
import { lerIdadeIdentidade } from "../identidade/proveniencia";
import { consultaBp } from "../../../../../scripts/bancada/ayla-referencias/bp-memory.mjs";

// Fontes editoriais e família inventada. Nenhum Perfil/QA de produção.
const corpus = JSON.parse(readFileSync(resolve(process.cwd(), "../../tmp/ayla-referencias-snapshot.json"), "utf8")).bps;
const comunicacao = corpus.find((b: { id: string }) => b.id === "e1e083df-15ea-4297-9652-69530f8780e7");
const transicao = corpus.find((b: { id: string }) => b.id === "9ff42d78-b964-41a0-b1a7-6d6dc4b88e46");
const original = "A Nina, de 4 anos, usa poucas palavras e me leva pela mão até o que quer. Hoje ela me entregou o pote fechado e apontou. Quero responder a esse jeito de pedir e aproveitar uma brincadeira de trem sem exigir que ela repita palavras. Como posso fazer?";
const suficiente = (fonte: typeof comunicacao, relato: string) => aderenciaSuficiente(pontuarItem(fonte, termosDoRelato(relato), relato));

it("recuperador real: Perfil canônico4, relato original → comunicação funcional, sem transição inventada", async () => {
  const fonte = { id: "fixture:nina", por: "familia", usuario_id: null, via: "bancada_ficticia", em: "2026-11-25T12:00:00.000Z", alvo: { family_account_id: "11111111-1111-4111-8111-111111111111", membro_atipico_id: "22222222-2222-4222-8222-222222222222" }, citacao: "Nascimento fictício: 10/06/2022.", citacao_contexto: "Nascimento fictício: 10/06/2022." };
  const membro = { data_nascimento: "2022-06-10", identidade_proveniencia: { versao: 1, atributos: { data_nascimento: {
    atual: { valor: "2022-06-10", fonte, natureza: "relato", certeza: "afirmada", precisao: "exata", estado: "informado", registrado_em: fonte.em, confirmado_em: fonte.em }, historico: [],
  } }, operacoes: ["fixture:nina"] } };
  const idade = lerIdadeIdentidade(membro, { agora: new Date("2026-11-25T12:00:00Z") }).anosExatos;
  expect(idade).toBe(4);
  const bps = await recuperarBoasPraticas({ supabase: { from: () => consultaBp(corpus) } as never,
    skills: ["comunicacao"], idade, relato: original, limite: 2 });
  expect(bps.map(b => b.id)).toContain(comunicacao.id);
  expect(bps.map(b => b.id)).not.toContain(transicao.id);
});

for (const relato of [
  original,
  "Ela apontou o que queria e entregou o copo para pedir ajuda. Usa poucas palavras.",
  "Ele entrega um objeto e aponta para pedir que eu abra. Como acompanho esses pedidos?",
  "Ela me leva pela mão para mostrar o que quer e usa poucas palavras.",
  "Ela usa poucas palavras e me mostrou o pote com um gesto para pedir ajuda.",
]) it(`comunicação funcional preservada: ${relato.slice(0, 65)}`, () => expect(suficiente(comunicacao, relato)).toBe(true));

for (const relato of [
  "Ela apontou um problema na lição e entregou a tarefa. Quero ajuda com a atividade escolar.",
  "Ele apontou um erro no relatório e entregou o trabalho. Como revisar esse problema?",
  "Ela usa poucas palavras. Quero orientação, sem gesto ou objeto relatado.",
  "Não usa gestos e não aponta. Quero entender suas poucas palavras.",
  "Ela usa poucas palavras e não me leva pela mão. Quero entender sua comunicação.",
  "Ela usa poucas palavras. O pai leva a criança pela mão para atravessar a rua.",
  "Ela usa poucas palavras. A mãe leva a criança pela mão para atravessar a rua.",
  "Ela usa poucas palavras. A mãe leva pela mão para atravessar a rua.",
]) it(`não inventa gesto comunicativo: ${relato}`, () => expect(suficiente(comunicacao, relato)).toBe(false));

for (const relato of [
  original,
  "Quero entrar na brincadeira de trem com ela em casa, sem exigir palavras.",
  "Ela brinca em casa e pede o pote com um gesto. Como respondo sem exigir fala?",
  "Não há transição. Quero entrar na brincadeira em casa, sem exigir fala.",
]) it(`não inventa objetivo transição: ${relato.slice(0, 65)}`, () => expect(suficiente(transicao, relato)).toBe(false));

for (const relato of [
  "Quando precisa terminar a brincadeira e sair de casa, ela chora com a transição. Como aviso a mudança de atividade?",
  "Ela pede com gestos durante a brincadeira, mas no fim da brincadeira chora quando mudamos de atividade. Quero ajudar nessa transição.",
]) it(`transição legítima ou relato misto: ${relato}`, () => expect(suficiente(transicao, relato)).toBe(true));
