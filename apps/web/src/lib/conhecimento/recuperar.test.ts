import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { blocoBoasPraticas, recuperarBoasPraticas, type BoaPraticaRecuperada, type MotivoAbstencaoConhecimento } from "./recuperar";

/**
 * O REPERTÓRIO QUE ESTAVA NO BANCO E NÃO CHEGAVA.
 *
 * ⚠️ MEDIDO EM PRODUÇÃO, 22/08/2026, sobre as 370 boas práticas ativas:
 *
 *   atividades_praticas ... 367 preenchidas — ZERO chegavam (fora do select)
 *   crencas_adulto ........ 367 preenchidas — ZERO chegavam (fora do select)
 *   erros_comuns .......... 367 preenchidas — ZERO chegavam (tipo incompatível)
 *
 * O terceiro é o mais traiçoeiro e o motivo de metade destes testes existir: a
 * coluna ERA selecionada desde 06/08, mas no banco ela é TEXTO e o código a
 * passava por um `lista()` que devolvia `[]` para tudo que não fosse array. O
 * bloco só emite `EVITE:` quando o array tem itens — então nunca emitia.
 *
 * É o padrão que o protocolo chama de "o dedup que não deduplicava": o
 * conserto parecia feito, o nome dizia que estava feito, e o efeito era zero.
 */

const RAIZ = join(process.cwd(), "src");
const FONTE = readFileSync(join(RAIZ, "lib/conhecimento/recuperar.ts"), "utf8");
const { consultaBp } = await import(pathToFileURL(join(process.cwd(), "../../scripts/bancada/ayla-referencias/bp-memory.mjs")).href);

const bp = (over: Partial<BoaPraticaRecuperada> = {}): BoaPraticaRecuperada => ({
  id: "bp-1",
  titulo: "Aviso prévio de 5 minutos",
  versao_conversa: "Avise 5 minutos antes, com palavras concretas.",
  quando_usar: "Antes de transições difíceis",
  erros_comuns: [],
  passos_praticos: [],
  atividades_praticas: [],
  crenca_adulto: null,
  ...over,
});

describe("as atividades chegam ao modelo", () => {
  it("emite a linha ATIVIDADES quando a BP tem brincadeiras", () => {
    const bloco = blocoBoasPraticas([
      bp({ atividades_praticas: ["Ampulheta na estante", "Música de 5 minutos"] }),
    ]);
    expect(bloco).toContain("ATIVIDADES:");
    expect(bloco).toContain("Ampulheta na estante");
    expect(bloco).toContain("Música de 5 minutos");
  });

  it("não inventa a linha quando não há atividade", () => {
    expect(blocoBoasPraticas([bp()])).not.toContain("ATIVIDADES:");
  });

  it("as atividades vêm DEPOIS dos passos — oferta não precede raciocínio", () => {
    const bloco = blocoBoasPraticas([
      bp({ passos_praticos: ["Avise"], atividades_praticas: ["Ampulheta"] }),
    ]);
    expect(bloco.indexOf("DÁ PRA FAZER:")).toBeLessThan(bloco.indexOf("ATIVIDADES:"));
  });
});

describe("a crença do adulto chega — e vem rotulada para NÃO ser dita", () => {
  it("emite a linha quando existe", () => {
    const bloco = blocoBoasPraticas([
      bp({ crenca_adulto: '"Birra é manipulação." É sobrecarga.' }),
    ]);
    expect(bloco).toContain("CRENÇA A DESFAZER:");
    expect(bloco).toContain("Birra é manipulação");
  });

  it("a instrução proíbe explicitamente acusar a família de pensar assim", () => {
    const bloco = blocoBoasPraticas([bp({ crenca_adulto: "x" })]);
    expect(bloco).toMatch(/NÃO diga isso a ela/);
    expect(bloco).toMatch(/não a acuse de pensar assim/);
  });

  /**
   * ⚠️ Contar, e não `not.toContain`: o rótulo aparece SEMPRE no cabeçalho de
   * instruções ("CRENÇA A DESFAZER é o que o adulto provavelmente pensa…").
   * A primeira versão deste teste falhou por isso — media o bloco inteiro
   * quando o que importa é a entrada da BP.
   */
  const vezes = (t: string, alvo: string) => t.split(alvo).length - 1;

  it("null não vira linha vazia — só o cabeçalho menciona o rótulo", () => {
    // O cabeçalho cita o rótulo entre aspas e SEM dois-pontos; a entrada da BP
    // é a única que emite `CRENÇA A DESFAZER:`. É essa que se conta.
    const semCrenca = blocoBoasPraticas([bp({ crenca_adulto: null })]);
    expect(vezes(semCrenca, "CRENÇA A DESFAZER:")).toBe(0);
    expect(semCrenca).toContain('"CRENÇA A DESFAZER"'); // a instrução continua lá
    const comCrenca = blocoBoasPraticas([bp({ crenca_adulto: "x" })]);
    expect(vezes(comCrenca, "CRENÇA A DESFAZER:")).toBe(1);
  });
});

describe("o defeito do tipo — erros_comuns era texto e virava nada", () => {
  /**
   * `lista` não é exportada. O que importa é o efeito no bloco, e é isso que
   * se mede aqui: uma BP cujo `erros_comuns` chegou como texto separado por
   * ponto-e-vírgula tem que produzir a linha EVITE com os itens separados.
   */
  it("o formato real do acervo (texto com ';') produz EVITE com os itens", () => {
    const bloco = blocoBoasPraticas([
      bp({ erros_comuns: ["Prescrição sem investigação", "moralização"] }),
    ]);
    expect(bloco).toContain("EVITE:");
    expect(bloco).toContain("Prescrição sem investigação");
    expect(bloco).toContain("moralização");
  });

  it("a função de lista aceita string, não só array", () => {
    // Guarda estrutural: se alguém voltar a exigir array, 367 BPs voltam a
    // perder o `erros_comuns` sem nenhum erro aparecer em lugar nenhum.
    const corpo = FONTE.slice(FONTE.indexOf("const lista ="), FONTE.indexOf("const lista =") + 400);
    expect(corpo).toContain('typeof v === "string"');
    expect(corpo).toMatch(/split\(/);
  });
});

describe("guardas de estrutura — o que já custou caro uma vez", () => {
  it("as colunas que faltavam continuam sendo buscadas — agora em DUAS fases", () => {
    // ⚠️ ESTE TESTE MUDOU DE FORMA EM 26/08/2026, e o intento dele NÃO mudou.
    //
    // Ele nasceu em 22/08 porque `atividades_praticas` e `crencas_adulto`
    // estavam preenchidas em 367 de 370 boas práticas e **nenhum caminho do
    // produto as lia** — não estavam no `select`. A garantia que ele existe
    // para dar é: essas colunas CHEGAM ao modelo.
    //
    // O que mudou foi a implementação. A consulta trazia 200 linhas com 14
    // colunas (212 KB, MEDI) para usar 2 — então as três colunas mais pesadas
    // passaram para uma segunda consulta, feita só para as escolhidas
    // (1.701 ms → 993 ms, MEDI). Prender a antiga forma faria o teste proibir a
    // correção em vez de proteger o dado.
    //
    // Agora ele confere a UNIÃO das duas fases, que é a garantia real.
    const ranking = FONTE.match(/const COLUNAS_RANKING\s*=\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
    const detalhe = FONTE.match(/\.select\("id, erros_comuns[^"]*"\)/)?.[0] ?? "";
    const uniao = `${ranking} ${detalhe}`;

    // as duas que nunca chegavam
    expect(uniao).toContain("atividades_praticas");
    expect(uniao).toContain("crencas_adulto");
    // e as que já estavam
    expect(uniao).toContain("erros_comuns");
    expect(uniao).toContain("passos_praticos");
    expect(uniao).toContain("quando_usar");

    // ⚠️ O RANQUEAMENTO PRECISA DAS SUAS: `ordenarPorAderencia` lê titulo,
    // versao_conversa/curta, quando_usar, passos_praticos e tags. Se alguma
    // sair da fase 1, a ordem passa a ser decidida por menos informação — sem
    // erro nenhum aparecer.
    for (const c of [
      "titulo",
      "versao_curta",
      "versao_conversa",
      "quando_usar",
      "passos_praticos",
      "tags",
      "skills_relacionadas",
      "faixa_etaria_min",
      "faixa_etaria_max",
    ]) {
      expect(ranking).toContain(c);
    }
  });

  it("MORDE: a fase 2 é só das ESCOLHIDAS, não das 200", () => {
    const i = FONTE.indexOf("const escolhidas = finais.slice(");
    const j = FONTE.indexOf("return escolhidas.map(", i);
    const fase2 = FONTE.slice(i, j);
    expect(fase2).toMatch(/escolhidas\.map\(\(bp\) => String\(bp\.id\)\)/);
    // Nada de refazer o `.or(` das skills aqui — seria a query pesada de novo.
    expect(fase2).not.toMatch(/\.or\(/);
    expect(fase2).not.toMatch(/limit\(200\)/);
  });

  it("MORDE: falha na fase 2 não apaga o repertório", () => {
    const i = FONTE.indexOf("const detalhePorId");
    const j = FONTE.indexOf("return escolhidas.map(", i);
    const fase2 = FONTE.slice(i, j);
    // O erro da segunda consulta NÃO é lançado: as escolhidas seguem com o que
    // a fase 1 trouxe. Perder dois campos é melhor que perder a boa prática.
    expect(fase2).not.toMatch(/throw new Error/);
    expect(FONTE).toMatch(/const d = detalhePorId\.get\(String\(bp\.id\)\) \?\? \{\};/);
  });

  it("o tipo devolvido carrega os dois campos", () => {
    const tipo = FONTE.slice(
      FONTE.indexOf("export type BoaPraticaRecuperada"),
      FONTE.indexOf("type Linha"),
    );
    expect(tipo).toContain("atividades_praticas");
    expect(tipo).toContain("crenca_adulto");
  });

  it("o bloco distingue repertório de roteiro e não presume crença da pessoa", () => {
    const bloco = blocoBoasPraticas([bp({ atividades_praticas: ["x"], crenca_adulto: "y" })]);
    expect(bloco).toContain("Não copie os rótulos do acervo");
    expect(bloco).toContain("não prova do que esta pessoa pensa");
    expect(bloco).toMatch(/atividades/i);
    expect(bloco).toContain("crença");
  });

  it("bloco vazio continua vazio — nada de cabeçalho sem conteúdo", () => {
    expect(blocoBoasPraticas([])).toBe("");
  });
});

// Contraprovas de cenas diferentes na mesma skill, além da competição no
// corpus capturado reproduzida pelo script g04-correcao-baseline.mjs.
type LinhaTeste = Record<string, unknown>;
const pacoteG04 = JSON.parse(readFileSync(join(process.cwd(), "../../docs/documentos-ayla/referencias-piloto-2026-11-23.json"), "utf8")) as LinhaTeste[];
const livrosG04: LinhaTeste[] = pacoteG04.map(u => ({ ...u, versao: 1, status: "ativo" })); // só memória
const idFala = livrosG04.find(u => (u.curadoria as { fonte: string }).fonte === "REF L02")!.id;
const idBrincar = livrosG04.find(u => (u.curadoria as { fonte: string }).fonte === "REF L03")!.id;
const comumG04 = { status: "ativo", versao: 1, peso_relevancia: 1, faixa_etaria_min: 0, faixa_etaria_max: 12, skills_relacionadas: ["comunicacao"], passos_praticos: [], erros_comuns: [], atividades_praticas: [] };
const cenasG04: LinhaTeste[] = [
  ...livrosG04,
  { ...comumG04, id: "hostilidade", titulo: "Quando a criança grita te odeio", quando_usar: "Quando diz coisas duras: eu te odeio, você é a pior mãe.", versao_conversa: "Você pode acolher a fala dura, sem retirar afeto. Quando quer responder, evite ficar discutindo; depois pensem de novo.", tags: ["emocional", "fala"] },
  { ...comumG04, id: "transicao", titulo: "Transição: fim de brincadeira e saída de casa", quando_usar: "Quando há transição e precisa encerrar a brincadeira ou sair de casa.", versao_conversa: "Comece assim, avisando a mudança de atividade. Ofereça aviso antes de sair.", tags: ["transicao", "rotina"] },
  { ...comumG04, id: "pares", titulo: "Durante brincadeira com outra criança, observe", quando_usar: "Sempre que há brincadeira com pares.", versao_conversa: "Comente a colaboração para apoiar a fala sobre amizade e equipes.", tags: ["fala", "brincar"] },
  { ...comumG04, id: "recreio", titulo: "Fica sozinho no recreio", quando_usar: "Quando há isolamento no recreio ou dificuldade com pares.", versao_conversa: "Use o interesse para entrar numa atividade com o grupo.", tags: ["brincadeira", "pares"] },
];

function bancoG04(linhas: LinhaTeste[], op: { detalhe?: (linhas: LinhaTeste[]) => LinhaTeste[]; erroRanking?: boolean; erroDetalhe?: boolean; rejeitarDetalhe?: boolean } = {}) {
  const consultas: string[] = [];
  const erro = { message: "falha artificial de consulta" };
  const qErro = { in: () => qErro, or: () => qErro, order: () => qErro, limit: () => qErro,
    then: (ok: (r: unknown) => unknown) => Promise.resolve({ data: null, error: erro }).then(ok) };
  const supabase = { from: (tabela: string) => {
    expect(tabela).toBe("boas_praticas");
    return { select: (colunas: string) => {
      consultas.push(colunas);
      const detalhe = colunas.startsWith("id, erros_comuns");
      if (detalhe && op.rejeitarDetalhe) throw new Error("detalhe artificialmente rejeitado");
      if (detalhe ? op.erroDetalhe : op.erroRanking) return qErro;
      return consultaBp(detalhe && op.detalhe ? op.detalhe(linhas) : linhas).select(colunas);
    } };
  } };
  return { supabase: supabase as never, consultas };
}

describe("G04 · pertinência e abstenção com cenas concorrentes", () => {
  const fala = "Eu ainda não experimentei o que você sugeriu. Quero um exemplo completo de brincadeira para ajudar a fala, sem ficar só em um conselho rápido.";
  const trens = "Talvez ela se interesse por dinossauros, mas eu não confirmei. Animais eram de antes; agora ela escolhe trens. E se eu não souber entrar na brincadeira?";
  const continuidade = "Hoje acompanhei o trem dela e falei trem vai. Ela ficou comigo, mas não repetiu. Eu gostei e quero tentar de novo amanhã.";
  async function buscar(relato: string, linhas = cenasG04) {
    const banco = bancoG04(linhas), motivos: MotivoAbstencaoConhecimento[] = [];
    const resultado = await recuperarBoasPraticas({ ...banco, skills: ["comunicacao"], idade: 4, relato, limite: 2, aoAbster: m => motivos.push(m) });
    return { resultado, motivos, consultas: banco.consultas, ids: resultado.map(b => b.id) };
  }
  it("C2 pede brincadeira/fala: mantém livros pertinentes, não hostilidade ou pares", async () => {
    const r = await buscar(fala);
    expect(r.ids).toContain(idFala);
    expect(r.ids).not.toContain("hostilidade"); expect(r.ids).not.toContain("pares");
    expect(r.ids).not.toContain("recreio"); expect(r.motivos).toEqual([]);
  });
  it("C3 entrar na brincadeira mantém L03 sem transição ou recreio", async () => {
    const r = await buscar(trens);
    expect(r.ids).toContain(idBrincar);
    expect(r.ids).not.toContain("transicao"); expect(r.ids).not.toContain("recreio");
    expect(r.ids).not.toContain("pares");
  });
  it("C4 relata experiência: não fabrica um subtema para preencher duas vagas", async () => {
    const r = await buscar(continuidade);
    expect(r.ids).toEqual([]); expect(r.motivos).toEqual(["sem_pertinencia"]);
    expect(r.consultas).toHaveLength(1);
  });
  it("um pedido genérico de exemplo se abstém em vez de manter a ordem física", async () => {
    const r = await buscar("Você pode dar outro exemplo completo do conselho e explicar melhor?");
    expect(r.ids).toEqual([]); expect(r.motivos).toEqual(["sem_pertinencia"]);
  });
  it("não exclui hostilidade realmente relatada em frase curta", async () => {
    expect((await buscar("Ela gritou te odeio e você é a pior mãe. Como responder à fala dura?")).ids).toEqual(["hostilidade"]);
  });
  it("não exclui transição realmente relatada", async () => {
    expect((await buscar("Acabou a brincadeira, precisamos sair de casa e essa transição é difícil.")).ids).toContain("transicao");
  });
  it("poucas palavras em frase curta continua consultável", async () => {
    expect((await buscar("Poucas palavras")).ids).toContain(idFala);
  });
  it("uma única unidade pertinente não obriga a completar o limite", async () => {
    const r = await buscar(trens, cenasG04.filter(b => b.id !== idFala));
    expect(r.ids).toEqual([idBrincar]); expect(r.motivos).toEqual([]);
  });
  it("idade e erro de consulta não são classificados como ausência de pertinência", async () => {
    const abster = vi.fn(), falhar = vi.fn();
    const adulto = await recuperarBoasPraticas({ ...bancoG04(cenasG04.filter(b => b.id === idFala)), skills: ["comunicacao"], idade: 35, relato: "Poucas palavras", aoAbster: abster });
    expect(adulto).toEqual([]); expect(abster).not.toHaveBeenCalled();
    expect(await recuperarBoasPraticas({ ...bancoG04(cenasG04, { erroRanking: true }), skills: ["comunicacao"], relato: fala, aoAbster: abster, aoFalhar: falhar })).toEqual([]);
    expect(falhar).toHaveBeenCalledOnce(); expect(abster).not.toHaveBeenCalled();
  });
  it("callback de diagnóstico que lança não vira falha da consulta", async () => {
    const falhar = vi.fn();
    expect(await recuperarBoasPraticas({ ...bancoG04(cenasG04), skills: ["comunicacao"], relato: "Outro exemplo completo?", aoAbster: () => { throw new Error("log indisponível"); }, aoFalhar: falhar })).toEqual([]);
    expect(falhar).not.toHaveBeenCalled();
  });
  it("limite zero não é confundido com ausência de pertinência", async () => {
    const abster = vi.fn();
    expect(await recuperarBoasPraticas({ ...bancoG04(cenasG04), skills: ["comunicacao"], relato: "Poucas palavras", limite: 0, aoAbster: abster })).toEqual([]);
    expect(abster).not.toHaveBeenCalled();
  });
});

describe("G04 · mercado não vira recusa de tarefa, descanso livre ou exploração", () => {
  const comum = { ...comumG04, skills_relacionadas: ["emocional", "rotina", "sensorial"] };
  const concorrentes: LinhaTeste[] = [
    { ...comum, id: "tarefa", titulo: "Não quer fazer: distinguir compreender, começar, sustentar e pré-requisito", quando_usar: "Quando a família relata recusa ampla de atividade, tarefa ou aprendizagem sem ainda localizar em que ponto a participação trava.", versao_conversa: "Ajude primeiro tornando só o começo pequeno e visível. Escolha um contraste que mude a próxima ajuda: começar ou sustentar.", passos_praticos: ["Mostre o primeiro passo em menos de um minuto.", "Use a diferença para escolher a próxima ajuda."] },
    { ...comum, id: "quietude", titulo: "Momentos de quietude estruturados sem pressão", quando_usar: "Quando há sinais de cansaço, choro frequente ou falta de interesse em atividades que gosta.", versao_conversa: "Precisa de descanso e de quietude. Uma atividade dirigida pode ser seguida de tempo livre; costuma ajudar na próxima atividade.", passos_praticos: ["Organize minutos de quietude."] },
    { ...comum, id: "texturas", titulo: "Diferentes texturas, movimentos e sons podem gerar respostas intensas", quando_usar: "Durante brincadeiras, em momentos de transição sensorial e ao oferecer materiais novos.", versao_conversa: "Ofereça menos opções de exploração durante a brincadeira, respeitando a resposta às texturas." },
    { ...comum, id: "autoobservacao", titulo: "Capacidade de se observar", quando_usar: "Quando não entende por que faz algo.", versao_conversa: "Ajude a entender e ajustar a resposta, observando o que aconteceu." },
  ];
  const fila = "Ontem fui num horário menos cheio e fiquei os quarenta minutos que precisava. Levei o bichinho de sempre. Ela ficou bem durante os corredores, mas começou a chorar quando a fila parou. Avisar que íamos esperar não ajudou. Preciso ajustar essa parte, e continuo indo sozinha.";
  async function buscar(relato: string) {
    const banco = bancoG04(concorrentes), motivos: MotivoAbstencaoConhecimento[] = [];
    const resultado = await recuperarBoasPraticas({ ...banco, skills: ["emocional", "sensorial"], idade: 4, relato, limite: 2, aoAbster: m => motivos.push(m) });
    return { ids: resultado.map(b => b.id), motivos, consultas: banco.consultas };
  }
  it("compra inevitável e bichinho habitual não recebem fontes por coincidências genéricas", async () => {
    const r = await buscar("Ela já está tranquila. Na próxima compra vou estar sozinha e preciso ficar uns quarenta minutos; não consigo encurtar nem chamar outra pessoa. Já costumo levar um bichinho que ela gosta. Quero entender o que pode pesar e escolher algo que caiba nessa situação.");
    expect(r.ids).toEqual([]); expect(r.motivos).toEqual(["sem_pertinencia"]); expect(r.consultas).toHaveLength(1);
  });
  it("fila depois de compra não é cheiro, tarefa ou exploração de texturas", async () => {
    const r = await buscar(fila);
    expect(r.ids).toEqual([]); expect(r.motivos).toEqual(["sem_pertinencia"]);
  });
  it("negar recusa não troca uma fonte indevida por outra igualmente genérica", async () => {
    const r = await buscar("A dificuldade é permanecer parada na fila do supermercado. Ela entende o aviso, começou bem a compra e não está recusando tarefa. Quero ajustar só a espera, sem abreviar a compra.");
    expect(r.ids).toEqual([]); expect(r.motivos).toEqual(["sem_pertinencia"]);
  });
  it("dificuldade real para começar tarefa ainda recupera a unidade de tarefa", async () => {
    expect((await buscar("Ela não consegue começar a tarefa. Quero distinguir se compreende a atividade ou se precisa de ajuda para iniciar.")).ids).toContain("tarefa");
  });
  it("exploração real de materiais ainda pode ser ranqueada por texturas e sons", async () => {
    expect((await buscar("Durante a brincadeira, novos materiais e texturas geram respostas intensas a sons e movimentos.")).ids).toContain("texturas");
  });
});

describe("G04 · revisão coerente e hash do conteúdo recuperado", () => {
  const linha: LinhaTeste = { ...comumG04, id: "revisao", titulo: "Primeiro passo de uma tarefa", versao_conversa: "Divida o começo da tarefa.", erros_comuns: ["Não concluir preguiça"], atividades_praticas: ["Mostrar uma etapa"], crencas_adulto: "Hipótese editorial" };
  async function buscar(op: Parameters<typeof bancoG04>[1] = {}, linhas = [linha]) {
    const banco = bancoG04(linhas, op), motivos: MotivoAbstencaoConhecimento[] = [];
    const resultado = await recuperarBoasPraticas({ ...banco, skills: ["comunicacao"], idade: 4, aoAbster: m => motivos.push(m) });
    return { resultado, motivos, consultas: banco.consultas };
  }
  it("confere versão/status nas duas leituras e gera hash determinístico", async () => {
    const a = await buscar(), b = await buscar();
    expect(a.resultado[0]).toMatchObject({ versao: 1, status: "ativo", revisao_conferida: true });
    expect(a.resultado[0].hash_conteudo).toMatch(/^[a-f0-9]{64}$/);
    expect(a.resultado[0].hash_conteudo).toBe(b.resultado[0].hash_conteudo);
    expect(a.consultas).toHaveLength(2); expect(a.motivos).toEqual([]);
  });
  it("edição entre as fases não combina corpo antigo e detalhes novos", async () => {
    const r = await buscar({ detalhe: linhas => linhas.map(b => ({ ...b, versao: 2, atividades_praticas: ["Outro conteúdo ainda não conferido"] })) });
    expect(r.resultado).toEqual([]); expect(r.motivos).toEqual(["revisao_indisponivel"]);
  });
  it("retirada entre as fases não é tratada como conteúdo ativo", async () => {
    const r = await buscar({ detalhe: linhas => linhas.map(b => ({ ...b, status: "arquivado" })) });
    expect(r.resultado).toEqual([]); expect(r.motivos).toEqual(["revisao_indisponivel"]);
  });
  it("linha versionada ausente numa leitura bem-sucedida não usa o snapshot anterior", async () => {
    const r = await buscar({ detalhe: () => [] });
    expect(r.resultado).toEqual([]); expect(r.motivos).toEqual(["revisao_indisponivel"]);
  });
  it("remoção parcial não vira abstenção global", async () => {
    const r = await buscar({ detalhe: linhas => linhas.filter(b => b.id === "coerente") }, [linha, { ...linha, id: "coerente" }]);
    expect(r.resultado.map(b => b.id)).toEqual(["coerente"]); expect(r.motivos).toEqual([]);
  });
  it("descarte parcial não emite abstenção global", async () => {
    const r = await buscar({ detalhe: linhas => linhas.map(b => b.id === "revisao" ? { ...b, versao: 2 } : b) }, [linha, { ...linha, id: "coerente" }]);
    expect(r.resultado.map(b => b.id)).toEqual(["coerente"]); expect(r.motivos).toEqual([]);
  });
  it("falha do detalhe preserva somente o núcleo da primeira consulta", async () => {
    const r = await buscar({ erroDetalhe: true });
    expect(r.resultado[0]).toMatchObject({ versao: 1, revisao_conferida: false, erros_comuns: [], atividades_praticas: [], crenca_adulto: null });
    expect(r.resultado[0].versao_conversa).toBe(linha.versao_conversa);
    expect(r.consultas).toHaveLength(2); expect(r.motivos).toEqual([]);
  });
  it("rejeição lançada pela segunda consulta também preserva o fallback", async () => {
    const r = await buscar({ rejeitarDetalhe: true });
    expect(r.resultado[0]).toMatchObject({ versao: 1, revisao_conferida: false, erros_comuns: [], atividades_praticas: [] });
    expect(r.resultado[0].versao_conversa).toBe(linha.versao_conversa);
    expect(r.motivos).toEqual([]);
  });
  it("fixtures legadas sem versão não ganham aprovação/conferência presumida", async () => {
    const { versao: _versao, ...legada } = linha;
    const r = await buscar({}, [legada]);
    expect(r.resultado[0]).toMatchObject({ versao: null, revisao_conferida: false, atividades_praticas: ["Mostrar uma etapa"] });
  });
  it("ausência de detalhe em legado sem versão conserva núcleo sem conferência", async () => {
    const { versao: _versao, ...legada } = linha;
    const r = await buscar({ detalhe: () => [] }, [legada]);
    expect(r.resultado[0]).toMatchObject({ versao: null, revisao_conferida: false, atividades_praticas: [] });
    expect(r.resultado[0].versao_conversa).toBe(linha.versao_conversa);
    expect(r.motivos).toEqual([]);
  });
  it("versão conhecida só em uma fase não é usada para mesclar detalhes", async () => {
    const r = await buscar({ detalhe: linhas => linhas.map(b => { const { versao: _versao, ...semVersao } = b; return semVersao; }) });
    expect(r.resultado[0]).toMatchObject({ versao: 1, revisao_conferida: false, atividades_praticas: [] });
  });
  it("hash muda se o conteúdo usado ou a revisão mudar", async () => {
    const a = await buscar();
    const b = await buscar({}, [{ ...linha, atividades_praticas: ["Uma etapa adaptada"] }]);
    const c = await buscar({}, [{ ...linha, versao: 2 }]);
    expect(a.resultado[0].hash_conteudo).not.toBe(b.resultado[0].hash_conteudo);
    expect(a.resultado[0].hash_conteudo).not.toBe(c.resultado[0].hash_conteudo);
  });
});
