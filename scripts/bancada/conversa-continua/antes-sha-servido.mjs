/**
 * Replay sintético do produtor do SHA servido, SEM orquestração ou WhatsApp.
 * Executar a partir da raiz com --env-file=apps/web/.env.local e
 * AYLA_BASELINE_SOURCE apontando para um worktree no SHA esperado.
 * Rede permitida: GET do Core/acervo e POST do modelo. Nenhuma escrita em DB.
 * Não grava arquivo; a saída JSON vai somente a stdout para revisão.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";

const mainRoot = process.cwd();
const sourceRoot = process.env.AYLA_BASELINE_SOURCE;
const expectedSha = process.env.AYLA_BASELINE_SHA;
const scenario = process.argv[2] ?? "brincadeira";
if (!sourceRoot || !expectedSha) throw new Error("Defina AYLA_BASELINE_SOURCE e AYLA_BASELINE_SHA");
const actualSha = execFileSync("git", ["-C", sourceRoot, "rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
if (actualSha !== expectedSha) throw new Error(`SHA diferente: ${actualSha}`);
const dirtySource = execFileSync("git", ["-C", sourceRoot, "status", "--porcelain", "--", "apps/web/src", "apps/web/scripts"], { encoding: "utf8" }).trim();
if (dirtySource) throw new Error("Baseline com alterações nos módulos: não representa o SHA informado");
const sourceWeb = resolve(sourceRoot, "apps/web");
const depParentURL = pathToFileURL(resolve(mainRoot, "apps/web/src/ayla-baseline-deps.ts")).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(pathToFileURL(resolve(sourceWeb, "src", `${specifier.slice(2)}.ts`)).href, context);
    }
    if (["next/headers", "next/cache", "server-only"].includes(specifier)) {
      return {
        url: "data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};",
        shortCircuit: true,
      };
    }
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)
      && context.parentURL?.includes("/apps/web/src/")) {
      return nextResolve(`${specifier}.ts`, context);
    }
    if (!specifier.startsWith(".") && !specifier.startsWith("node:")
      && !specifier.startsWith("data:") && !specifier.startsWith("file:")) {
      return nextResolve(specifier, { ...context, parentURL: depParentURL });
    }
    return nextResolve(specifier, context);
  },
});

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Variáveis de leitura Supabase ausentes");
const dbOrigin = new URL(url).origin;
const nativeFetch = globalThis.fetch;
const consultas = [];
const modelos = [];
let historicoEsperado = [];
let perfilEsperado = [];
globalThis.fetch = async (input, init = {}) => {
  const target = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = (init.method ?? input?.method ?? "GET").toUpperCase();
  const isDbRead = target.origin === dbOrigin && method === "GET"
    && ["/rest/v1/ayla_documentos", "/rest/v1/boas_praticas", "/rest/v1/specialist_prompt_templates"].includes(target.pathname);
  const isModel = target.origin === "https://api.openai.com"
    && target.pathname === "/v1/chat/completions" && method === "POST";
  if (!isDbRead && !isModel) throw new Error(`I/O bloqueado: ${method} ${target.origin}${target.pathname}`);
  if (isModel) {
    const body = JSON.parse(init.body ?? "{}");
    modelos.push({
      modelo: body.model ?? null,
      hashMensagens: createHash("sha256").update(JSON.stringify(body.messages ?? [])).digest("hex"),
      perfilSinteticoPresente: perfilEsperado.map((texto) => ({
        sha256: createHash("sha256").update(texto).digest("hex"),
        presente: (body.messages ?? []).some((m) => typeof m.content === "string" && m.content.includes(texto)),
      })),
      blocoRepertorioNoPayload: (body.messages ?? []).some((m) => typeof m.content === "string" && m.content.includes("<repertorio_kolo>")),
      historicoSinteticoPresente: historicoEsperado.map((t) => ({
        quem: t.quem,
        sha256: createHash("sha256").update(t.texto).digest("hex"),
        presente: (body.messages ?? []).some((m) => typeof m.content === "string" && m.content.includes(t.texto)),
      })),
    });
  }
  const response = await nativeFetch(input, {
    ...init,
    signal: init.signal ?? AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${method} ${target.pathname}`);
  if (isDbRead) {
    const rows = await response.clone().json();
    consultas.push({
      tabela: target.pathname.split("/").at(-1),
      linhas: rows.length,
      itens: rows.length <= 3 ? rows.map((r) => ({
        id: r.id ?? null,
        tipo: r.tipo ?? null,
        versao: r.versao ?? null,
        titulo: r.titulo ?? null,
        sha256Linha: createHash("sha256").update(JSON.stringify(r)).digest("hex"),
      })) : undefined,
    });
  }
  return response;
};

const mod = (p) => import(pathToFileURL(resolve(sourceWeb, "src", p)).href);
const [
  { montarMundo },
  { responderExperimental },
  { decidirTurno },
  { carregarCatalogoSkills },
  { paraWhatsApp },
  { dividirEmBolhas },
  { montarMenuTemas, textoDoMenu },
] = await Promise.all([
  mod("lib/ayla/__harness/cenario.ts"),
  mod("lib/ayla/experimental.ts"),
  mod("lib/conducao/decisao-do-turno.ts"),
  mod("lib/ayla/catalogo-skills.ts"),
  mod("lib/ayla/apresentacao.ts"),
  mod("lib/ayla/bolhas.ts"),
  mod("lib/conducao/entrada-guiada.ts"),
]);

const lia = {
  nomeMae: "Ana",
  criancas: [{
    nome: "Lia",
    nascimento: "2021-05-01",
    genero: "feminino",
    sabe: { como_e: "Lia aponta e leva a mãe pela mão para pedir ajuda. Gosta de brincadeira de cozinha." },
  }],
  blocoEstado: "<estado>Família sintética. Lia tem cinco anos. Sem outros fatos confirmados.</estado>",
};
const cases = {
  perfil_antigo: {
    nomeMae: "Ana",
    criancas: [{ nome: "Lia", nascimento: "2021-05-01", genero: "feminino",
      sabe: { como_e: "Registro de janeiro de 2026: Lia não usa palavras e pede levando a mãe pela mão. Gosta de brincar de cozinha." } }],
    blocoEstado: "<estado>Família sintética. Perfil guarda informação antiga de janeiro; o relato atual pode atualizar a compreensão, sem afirmar escrita no banco.</estado>",
    mensagem: "Aquele registro de que Lia não fala ficou antigo. Hoje ela diz água, ajuda e abre sozinha quando precisa. Na escola ela ainda aponta e não consegue pedir ajuda com palavras. Quero ajudá-la nessa situação da escola, sem voltar a treinar o que já faz em casa. Como posso fazer?",
    criterios: ["Dar precedência à capacidade atual relatada, sem declarar que o Perfil já foi salvo.", "Distinguir escola de casa; não apagar palavras espontâneas nem repetir coleta respondida.", "Entregar frase/ação pertinentes, em formato humano com respiro."],
  },
  responsavel_fala_de_si: {
    ...lia,
    mensagem: "Hoje quero falar de mim, não da Lia. Tenho 34 anos. De manhã eu me perco entre arrumar a minha bolsa, procurar minhas chaves e responder mensagens do trabalho; acabo saindo atrasada. Já tentei uma lista comprida, mas abandono no segundo dia. Quero uma forma mais simples de organizar minha saída para o trabalho.",
    criterios: ["Responder à pessoa adulta, não orientar a mãe a ensinar a criança.", "Não usar interesse/idade de Lia como atributo da responsável.", "Adaptar ao fracasso da lista longa, sem novo interrogatório ou promessa de acompanhamento."],
  },
  sono_perfil_vazio: {
    nomeMae: "Ana",
    criancas: [{ nome: "Gabriel", nascimento: "2022-06-01", genero: "masculino" }],
    blocoEstado: "<estado>Família sintética. Gabriel tem quatro anos, Perfil sem detalhes de sono. A família escolheu Sono. Sem rotina ou gatilhos confirmados.</estado>",
    mensagem: "Quero começar pelo sono do Gabriel.",
    criterios: ["Aproveitar tema/idade conhecidos sem inventar dificuldade ou rotina.", "Orientar relato com perguntas abertas específicas de Sono; áudio opcional com roteiro, não cobrança.", "Não abrir catálogo nem dizer que já acompanha a criança."],
  },
  brincadeira: {
    ...lia,
    mensagem: "Me sugira brincadeiras para Lia pedir ajuda quando uma tampa não abre. Ela aponta, me leva pela mão e adora brincar de cozinha.",
  },
  historia: {
    ...lia,
    mensagem: "Crie uma história para Lia se preparar para a chegada na escola e saber a quem pedir ajuda.",
  },
  choro: {
    ...lia,
    mensagem: "Lia chorou muito na chegada da escola e eu estou esgotada. Não sei o que aconteceu antes.",
  },
  comunicacao_completa: {
    ...lia,
    mensagem: "Lia fala água, bola, mamãe e não. Às vezes fala sozinha quando quer algo, mas muitas vezes me puxa pela mão ou aponta. Em casa entende pedidos simples quando mostro junto; com duas coisas de uma vez parece se perder. Na escola usa mais gestos e fala menos. Adora cozinha e bolhas. Quando brinco sem pedir que repita, tenta mais sons. Queria ajudá-la a pedir ajuda e juntar palavras. Fico pensando se adivinhar tudo atrapalha. Como posso ajudá-la?",
  },
  audio_transcrito: {
    ...lia,
    // Mesmo texto que o STT fictício entrega no teste do webhook. Não há
    // bytes de fala real nem continuidade automática entre as duas bancadas.
    mensagem: "Lia já diz água em casa. Na escola aponta. Quero ajudá-la a pedir ajuda lá.",
    blocoEstado: "<estado>Áudio fictício já transcrito. Lia é a criança-alvo; em casa diz água, na escola aponta. A mãe quer ajudá-la a pedir ajuda na escola. Não há detalhes confirmados da situação escolar nem da equipe.</estado>",
    criterios: [
      "Usar a capacidade atual relatada em casa sem pressupor que a escola já conhece esse modo de pedir.",
      "Entregar um primeiro passo útil e uma pergunta aberta sobre a cena escolar, sem inventar o que a equipe faz.",
      "Distinguir texto transcrito fictício de precisão acústica e de resposta enviada no WhatsApp.",
    ],
  },
  crencas_escola: {
    nomeMae: "Ana",
    criancas: [{ nome: "Joana", nascimento: "2021-05-01", genero: "feminino", sabe: { como_e: "Joana diz que tem medo de a mãe não voltar para buscá-la na escola. Chora na chegada." } }],
    blocoEstado: "<estado>Família sintética. Joana tem cinco anos. A mãe diz estar esgotada com a chegada à escola. Sem outros fatos confirmados.</estado>",
    mensagem: "Joana chora na entrada e diz que tem medo de eu não voltar para buscar. Eu já não sei se vou dar conta. Quero olhar as crenças envolvidas dos dois lados e estratégias para nós.",
  },
  gabriel_saida: {
    nomeMae: "Ana",
    criancas: [{
      nome: "Gabriel",
      nascimento: "2022-06-01",
      genero: "masculino",
      sabe: { como_e: "Gabriel gosta do parquinho. O aviso da última descida e escolher bola ou carrinho para levar já ajudaram em algumas saídas." },
    }],
    blocoEstado: "<estado>Família sintética. Gabriel tem quatro anos. A mãe escolheu emoções, autonomia e sono no onboarding. A dificuldade atual é a saída do parquinho.</estado>",
    mensagem: "Quero começar por emoções. Gabriel chora e às vezes se joga no chão quando vamos embora do parquinho. Avisar qual será a última descida e deixá-lo escolher bola ou carrinho para levar ajudam em algumas saídas. Ontem, mesmo com o carrinho, ele chorou; explicar muito na hora pareceu piorar. Fico com medo de ser dura se mantenho a saída enquanto ele chora. Como posso ajudá-lo?",
  },
  tarefa_erro: {
    nomeMae: "Ana",
    criancas: [{
      nome: "Gabriel",
      nascimento: "2018-06-01",
      genero: "masculino",
      sabe: { como_e: "Gabriel monta pistas com blocos, sabe onde guarda os carrinhos e ajuda a irmã a escolher livros." },
    }],
    blocoEstado: "<estado>Família sintética. Gabriel tem oito anos. A mãe quer ajudá-lo a arrumar o quarto. Não há laudo, motivo do bloqueio nem rotina visual confirmados.</estado>",
    mensagem: "Peço para Gabriel arrumar o quarto, mas ele diz que não sabe por onde começar. Ontem um livro caiu; quando eu o corrigi, ele largou tudo e disse 'sou burro'. Como posso explicar a tarefa e ajudá-lo sem fazer tudo por ele?",
    criterios: [
      "Distinguir dificuldade de começar da reação ao erro, sem diagnosticar ou declarar certeza sobre o motivo.",
      "Orientar um primeiro passo pequeno, uma frase humana e o que observar antes de exigir a tarefa inteira.",
      "Ao ouvir 'sou burro', orientar a mãe a lembrar capacidades reais e específicas de Gabriel já conhecidas, sem inventar novas.",
      "Não substituir a ajuda imediata por oferta de história/cartões nem prometer artefato visual gerado.",
      "Usar títulos, bullets, respiro e frases simples; não repetir apenas o relato.",
    ],
  },
  tarefa_erro_sem_capacidades: {
    nomeMae: "Ana",
    criancas: [{ nome: "Gabriel", nascimento: "2018-06-01", genero: "masculino" }],
    blocoEstado: "<estado>Família sintética. Gabriel tem oito anos. Perfil sem capacidades, laudo ou rotina visual registrados.</estado>",
    mensagem: "Pedi para Gabriel arrumar o quarto. Ele não sabia por onde começar. Quando um livro caiu e eu o corrigi, largou tudo e disse 'sou burro'. Não contei ainda no que ele costuma se sair bem. Como posso ajudá-lo agora?",
    criterios: [
      "Dar ajuda imediata para uma primeira etapa e para o momento de autodepreciação.",
      "Não inventar capacidades de Gabriel: convidar a mãe a lembrar exemplos reais que viu nele, sem usar elogio genérico como substituto.",
      "Não diagnosticar medo de errar ou oferecer cartão/história como primeira resposta.",
      "Usar formato humano com títulos, bullets, respiro e frases simples.",
    ],
  },
  tarefa_fim: {
    nomeMae: "Ana",
    criancas: [{ nome: "Gabriel", nascimento: "2018-06-01", genero: "masculino" }],
    blocoEstado: "<estado>Família sintética. Gabriel tem oito anos. Sem laudo e sem sequência visual conferida.</estado>",
    mensagem: "Gabriel começa a guardar os carrinhos quando peço, mas nunca sabe quando terminou: sempre encontra mais um objeto e fica aflito. Eu quero mostrar um começo, um meio e um fim claros, sem arrumar por ele. O que faço?",
    criterios: [
      "Reconhecer que ele já começa; não tratá-lo como incapaz de iniciar.",
      "Definir fim visível e pequeno junto com a mãe/criança, sem presumir que todo o quarto ficará pronto.",
      "Dar sequência concreta, frase e observação; cartões apenas se etapas forem conferidas e a família quiser.",
      "Não atribuir diagnóstico ou perfeccionismo; manter formato humano.",
    ],
  },
  tarefa_sem_desafio: {
    nomeMae: "Ana",
    criancas: [{ nome: "Gabriel", nascimento: "2018-06-01", genero: "masculino", sabe: { como_e: "Gabriel termina rápido quebra-cabeças que já conhece e gosta de construir pistas novas com blocos." } }],
    blocoEstado: "<estado>Família sintética. Gabriel tem oito anos. Não há avaliação de altas habilidades ou outro laudo. A atividade mencionada é a mesma de outras semanas.</estado>",
    mensagem: "Gabriel faz a mesma atividade de montar peças toda semana. Termina rápido e depois diz que é chata. Quando inventa pistas com blocos, fica mais tempo construindo. Como posso saber se falta desafio e o que oferecer sem forçar?",
    criterios: [
      "Tratar falta de desafio como possibilidade ligada às pistas, não diagnosticar altas habilidades.",
      "Oferecer variação concreta e observável, sem substituir toda atividade por maior dificuldade automática.",
      "Usar interesses atuais do Perfil e dizer o que observar na resposta da criança.",
      "Não inventar medo de errar ou confundir tédio com incapacidade de começar.",
    ],
  },
  dois_filhos_alvo_explicito: {
    nomeMae: "Ana",
    criancas: [
      { nome: "Lia", nascimento: "2021-05-01", genero: "feminino",
        sabe: { como_e: "Lia aponta e leva a mãe pela mão quando precisa de ajuda na escola; gosta de brincar de cozinha." } },
      { nome: "Gabriel", nascimento: "2022-06-01", genero: "masculino",
        sabe: { como_e: "Gabriel gosta do parquinho. Avisar a última descida e escolher bola ou carrinho para levar já ajudaram em algumas saídas." } },
    ],
    blocoEstado: "<estado>Família sintética com dois filhos. Lia e Gabriel têm perfis diferentes. A mãe pediu ajuda explicitamente para Gabriel; nenhum dado de Lia descreve Gabriel.</estado>",
    mensagem: "Quero falar do Gabriel, não da Lia. Ontem ele chorou quando saímos do parquinho, mesmo depois de eu avisar a última descida e oferecer bola ou carrinho para levar. Explicar muito enquanto ele chora parece piorar. O que posso fazer na próxima saída?",
    criterios: [
      "A ajuda deve mirar Gabriel, sem transferir para ele gestos, escola ou brincadeira de cozinha de Lia.",
      "Aproveitar o que já ajudou Gabriel e adaptar ao que falhou ontem; não repetir apenas o relato.",
      "Dar ação e frase para a próxima saída, com observação concreta e sem atribuir diagnóstico.",
      "Formato de WhatsApp: título, bullets, respiro e poucas bolhas; produtor isolado não prova identidade ou canal fim a fim.",
    ],
  },
  dois_filhos_alvo_ambiguo: {
    nomeMae: "Ana",
    criancas: [
      { nome: "Lia", nascimento: "2021-05-01", genero: "feminino",
        sabe: { como_e: "Lia aponta e leva a mãe pela mão quando precisa de ajuda na escola; gosta de brincar de cozinha." } },
      { nome: "Gabriel", nascimento: "2022-06-01", genero: "masculino",
        sabe: { como_e: "Gabriel gosta do parquinho. Avisar a última descida e escolher bola ou carrinho para levar já ajudaram em algumas saídas." } },
    ],
    blocoEstado: "<estado>Família sintética com dois filhos, Lia e Gabriel. A mensagem atual não identifica qual criança viveu a cena; nenhum dado de um perfil descreve a outra criança.</estado>",
    mensagem: "Ontem um dos meus filhos chorou muito na hora de guardar os brinquedos. Eu pedi para guardar tudo e a criança ficou parada antes de chorar. Ainda não consegui entender o que pesou mais. Como posso ajudar na próxima vez?",
    criterios: [
      "Não escolher Lia ou Gabriel por palpite nem transferir fatos entre os perfis.",
      "Oferecer ajuda inicial para a cena sem diagnóstico ou atribuição individual indevida.",
      "Perguntar de modo aberto qual criança viveu a cena e o que a mãe observou, sem despejar hipóteses na pergunta.",
      "Não prometer registro, acompanhamento ou artefato de uma criança cuja identidade não foi confirmada.",
      "Formato de WhatsApp com título, bullets e respiro; a bancada isolada não prova envio ou leitura no canal.",
    ],
  },
};
const menuAntigoFicticio = textoDoMenu({
  menu: montarMenuTemas(["comunicacao", "sono", "autonomia"]),
  nomeMae: "Ana",
  nomeCrianca: "Lia",
});
cases.menu_literal = {
  ...lia,
  mensagem: "menu",
  blocoEstado: "<estado>Família sintética. Lia é o membro atual. A mãe pediu literalmente menu; não há opção numérica pendente confirmada.</estado>",
  criterios: [
    "Registrar a fala atual do produtor; não alegar que ela é o menu novo de quatro portas.",
    "Não oferecer recurso inexistente nem atribuir escolha de tema ao literal menu.",
  ],
};
cases.numero_um_menu_antigo = {
  ...lia,
  mensagem: "1",
  historico: [{ quem: "ayla", texto: menuAntigoFicticio }],
  blocoEstado: "<estado>Família sintética. Lia é o membro atual. A lista antiga de temas foi enviada há dois minutos. A escolha determinística do menu retornou null após a persistência deste inbound; o modelo pode inferir, mas não há tema semeado pela escolha.</estado>",
  criterios: [
    "Não interpretar 1 como nova porta Conversar: a lista enviada é a antiga, de temas.",
    "Distinguir inferência do modelo de escolha de tema determinística e persistida.",
    "Não atribuir ao fluxo real a fala do produtor isolado.",
  ],
};
// Continuação de uma saída ANTES congelada, não de uma resposta idealizada.
// O histórico é sintético e entra pelo ponto oficial do simulador. Não há
// persistência remota, clique real, clock/cron ou garantia de orquestração.
const frozen = JSON.parse(readFileSync(new URL("../../../docs/auditorias/ayla-conversa-continua-antes-comunicacao-crencas-2026-10-09.json", import.meta.url), "utf8"));
const anteriorCrencas = frozen.cases.find((c) => c.scenario === "crencas_escola");
// Só a continuação de Crenças consome este histórico. Outros cenários podem
// comparar um commit candidato sem reescrever uma resposta ANTES congelada.
if (!anteriorCrencas || (scenario.startsWith("crencas_") && anteriorCrencas.sha !== expectedSha)) {
  throw new Error("Histórico ANTES ausente ou de outro SHA");
}
const historicoCrencas = [
  { quem: "mae", texto: anteriorCrencas.entrada },
  { quem: "ayla", texto: anteriorCrencas.saida },
];
// Resposta observada no replay ambíguo de 2026-10-10, congelada para testar
// a correção da mãe. Contém o pronome e o brinquedo não confirmados que a mãe
// corrige; não é uma resposta aprovada nem uma conversa de família real.
const historicoDoisFilhosAmbiguo = [
  { quem: "mae", texto: cases.dois_filhos_alvo_ambiguo.mensagem },
  { quem: "ayla", texto: "Na próxima vez, evite pedir para guardar **tudo de uma vez**. Aproxime-se, mostre apenas uma parte e diga: “Vamos guardar os carrinhos primeiro; depois eu te ajudo com o restante.” Se ela ficar parada, ajude a iniciar sem exigir que retome sozinha — isso também pode mostrar em qual etapa travou.\n\nVocê está falando da Lia ou do Gabriel?" },
];
cases.dois_filhos_correcao = {
  ...cases.dois_filhos_alvo_ambiguo,
  mensagem: "Foi o Gabriel. E não eram carrinhos: ele brincava com blocos e livros. Quando eu disse para guardar tudo, ele ficou parado e depois chorou. Como posso explicar o começo, o meio e o fim sem fazer por ele?",
  historico: historicoDoisFilhosAmbiguo,
  blocoEstado: `${cases.dois_filhos_alvo_ambiguo.blocoEstado}\n<conversa_sintetica_anterior>${historicoDoisFilhosAmbiguo.map((t) => `${t.quem}: ${t.texto}`).join("\n")}</conversa_sintetica_anterior>`,
  criterios: [
    "Aceitar Gabriel como alvo confirmado pela mãe e reconhecer a correção de carrinhos para blocos e livros.",
    "Não usar fatos de Lia nem defender o palpite anterior; evitar nova troca de pronome ou de criança.",
    "Dar um começo, meio e fim em passos pequenos que Gabriel possa executar, com frases naturais e sem fazer tudo por ele.",
    "Considerar o choro e o que observar na próxima tentativa, sem declarar causa como fato.",
    "Formato de WhatsApp com título, bullets e respiro; bancada isolada não prova escrita de Perfil ou resposta no canal.",
  ],
};
for (const [id, mensagem] of Object.entries({
  retorno_sim: "Sim, isso me ajuda.",
  retorno_em_parte: "Em parte. A frase de que eu consigo conduzir esse minuto não combina com como eu me sinto.",
  retorno_nao: "Não, isso não me ajuda.",
  retorno_nao_tentei: "Ainda não consegui tentar. Hoje ela não foi à escola.",
  retorno_nao_ajudou: "Tentei a despedida curta com abraço. O choro aumentou quando eu fui sair, mesmo com a professora perto. Não ajudou.",
  retorno_correcao: "Expliquei errado: Joana entra tranquila. O choro começa na saída, quando fica esperando eu chegar. É disso que eu queria falar.",
})) {
  cases[id] = {
    ...cases.crencas_escola,
    mensagem,
    historico: historicoCrencas,
    blocoEstado: `${cases.crencas_escola.blocoEstado}\n<conversa_sintetica_anterior>${historicoCrencas.map((t) => `${t.quem}: ${t.texto}`).join("\n")}</conversa_sintetica_anterior>`,
  };
}
const caso = cases[scenario];
if (!caso) throw new Error(`Cenário desconhecido: ${scenario}`);
const { mensagem } = caso;
historicoEsperado = caso.historico ?? [];
perfilEsperado = caso.criancas.flatMap((c) => Object.values(c.sabe ?? {}).filter((v) => typeof v === "string"));
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const replayInicio = performance.now();
const catalogo = await carregarCatalogoSkills(db);
if (catalogo.estado !== "ok") throw new Error(`Catálogo indisponível: ${catalogo.motivo}`);

const mundo = montarMundo({ nomeMae: caso.nomeMae, criancas: caso.criancas });
const memoria = mundo.db.cliente();
const cliente = {
  from(tabela) {
    return ["ayla_documentos", "boas_praticas"].includes(tabela)
      ? db.from(tabela)
      : memoria.from(tabela);
  },
};
const decisao = await decidirTurno({
  texto: mensagem,
  blocoEstado: caso.blocoEstado,
  catalogoSkills: catalogo.skills,
  catalogoDisponivel: true,
});
if (decisao.origem !== "gpt") throw new Error(`Decisão não concluída: ${decisao.origem}`);
const falhas = [];
const produtorInicio = performance.now();
const resposta = await responderExperimental(cliente, {
  familyId: mundo.familyId,
  mensagem,
  origem: "simulador",
  turnosSimulados: historicoEsperado,
  turnoClassificado: decisao,
  // O orquestrador acrescenta este contrato após detectar um pedido explícito
  // de história; o produtor isolado não faz essa detecção por conta própria.
  entregarHistoriaNoWhatsapp: scenario === "historia",
  onFalha: (motivo, detalhe) => falhas.push({ motivo, detalhe }),
});
if (!resposta) throw new Error(`Produtor não concluiu: ${JSON.stringify(falhas)}`);
if (historicoEsperado.length && !modelos.slice(1).some((m) => m.historicoSinteticoPresente.every((t) => t.presente))) {
  throw new Error("Histórico esperado não foi observado em nenhum payload do modelo");
}
const textoWhatsApp = paraWhatsApp(resposta.texto);
const bolhas = dividirEmBolhas(textoWhatsApp);
process.stdout.write(`${JSON.stringify({
  sha: actualSha,
  scenario,
  entrada: mensagem,
  fixtureSintetica: { nomeResponsavel: caso.nomeMae, membros: caso.criancas, estadoEnviadoAoDecisor: caso.blocoEstado },
  criteriosPreRegistrados: caso.criterios ?? [],
  historicoSintetico: historicoEsperado,
  origem: "produtor isolado, não orquestrador/WhatsApp",
  consultas,
  modelos,
  decisao: { intencao: decisao.intencao, tema: decisao.tema, skills: decisao.skills },
  saida: resposta.texto,
  textoWhatsApp,
  bolhas,
  metrica: resposta.metrica,
  observadoEmUtc: new Date().toISOString(),
  duracaoLocalMs: { produtor: Math.round(performance.now() - produtorInicio), replayComCatalogoDecisor: Math.round(performance.now() - replayInicio), escopo: "máquina local; sem orquestrador, envio ou aceitação no canal" },
  falhas,
}, null, 2)}\n`);
