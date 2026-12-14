import { describe, expect, it } from "vitest";
import {
  brincadeiraAnteriorDemo,
  continuidadeBrincadeiraDemo,
  garantirTituloBrincadeiraDemo,
  instrucaoBrincadeiraCompactaDemo,
  pedidoBrincadeiraDemo,
  portasDepoisDoTurnoDemo,
  problemasBrincadeiraDemo,
} from "./brincadeira";

const jogo = (titulo = "Jogo do fim que continua") => `**${titulo}**

**Para quê:** atravessar o encerramento.

**Regras do jogo**
1. Feche a tela.
2. Escolha a ponte.

**Como falar**
"Missão concluída!"`;

describe("porta Brincadeiras da Demo", () => {
  it.each(["Brincadeiras", "Uma brincadeira", "Quero uma brincadeira", "Pode me sugerir um jogo?"])(
    "reconhece o pedido da interface ou da pessoa: %s",
    (texto) => expect(pedidoBrincadeiraDemo(texto)).toBe(true),
  );

  it("exige os quatro blocos e exatamente uma brincadeira", () => {
    expect(problemasBrincadeiraDemo(jogo(), null)).toEqual([]);
    expect(problemasBrincadeiraDemo("**Jogo**\n\nVamos brincar.", null)).toEqual(expect.arrayContaining([
      "sem_titulo", "sem_para_que", "sem_regras_do_jogo", "sem_como_falar",
    ]));
    expect(problemasBrincadeiraDemo(`${jogo()}\n\n${jogo("Outro jogo")}`, null)).toContain("mais_de_uma_brincadeira");
    expect(problemasBrincadeiraDemo("**Para quê:** praticar.\n\n**Regras do jogo**\n1. Faça.\n\n**Como falar**\nOi.", null)).toContain("sem_titulo");
  });

  it("ancora o jogo anterior e recusa uma nova mecânica no mesmo papo", () => {
    const historico = [{ papel: "pessoa" as const, texto: "Brincadeiras" }, { papel: "ayla" as const, texto: jogo() }];
    const anterior = brincadeiraAnteriorDemo(historico);
    expect(anterior?.titulo).toBe("Jogo do fim que continua");
    expect(problemasBrincadeiraDemo(jogo("Detetive do último minuto"), anterior)).toContain("trocou_a_brincadeira_anterior");
    expect(problemasBrincadeiraDemo(jogo(), anterior)).toEqual([]);
  });

  it("não reoferece a porta depois de uma brincadeira completa", () => {
    const portas = ["O que evitar", "Brincadeiras", "Quero tudo"];
    expect(portasDepoisDoTurnoDemo([{ papel: "ayla", texto: jogo() }], portas)).toEqual(["O que evitar", "Quero tudo"]);
    expect(portasDepoisDoTurnoDemo([], portas)).toEqual(portas);
  });

  it("não reoferece nenhuma porta principal que a pessoa já usou", () => {
    const portas = ["Entender o que está por trás", "O que evitar", "Brincadeiras", "Frases prontas", "Plano da semana", "Respiro da Mãe", "Quero tudo"];
    const historico = [
      "Brincadeiras",
      "O que evitar",
      "Frases prontas",
      "Plano da semana",
      "Respiro da Mãe",
    ].map((texto) => ({ papel: "pessoa" as const, texto }));
    expect(portasDepoisDoTurnoDemo(historico, portas)).toEqual([
      "Entender o que está por trás",
      "Quero tudo",
    ]);
  });

  it("promove o nome entregue sem negrito em vez de devolver 503", () => {
    const semDestaque = `Jogo da ponte\n\n**Para quê:** praticar a passagem.\n\n**Regras do jogo**\n1. Faça a ponte.\n\n**Como falar**\n“Agora atravessa.”`;
    const recuperada = garantirTituloBrincadeiraDemo(semDestaque);
    expect(recuperada).toContain("**Jogo da ponte**");
    expect(problemasBrincadeiraDemo(recuperada, null)).toEqual([]);
  });

  it("usa título neutro quando os blocos vieram completos sem nome", () => {
    const semNome = `**Para quê:** praticar.\n\n**Regras do jogo**\n1. Faça.\n\n**Como falar**\n“Vamos.”`;
    const recuperada = garantirTituloBrincadeiraDemo(semNome);
    expect(recuperada).toMatch(/^\*\*Uma brincadeira para testar juntos\*\*/u);
    expect(problemasBrincadeiraDemo(recuperada, null)).toEqual([]);
  });

  it("reformula com um prompt curto ancorado na atividade da skill", () => {
    const prompt = instrucaoBrincadeiraCompactaDemo({
      atividadeFonte: "Jogo de passar a bola e esperar o sinal.",
      anterior: null,
      problemas: ["sem_titulo", "sem_regras_do_jogo"],
    });
    expect(prompt).toContain("ATIVIDADE-FONTE DA SKILL");
    expect(prompt).toContain("Jogo de passar a bola");
    expect(prompt).toContain("**Regras do jogo**");
    expect(prompt.length).toBeLessThan(3_000);
  });

  it("mantém a conversa aberta com respostas guiadas se a estrutura falhar de novo", () => {
    const turno = continuidadeBrincadeiraDemo();
    expect(turno.tipoTurno).toBe("investigacao");
    expect(turno.resposta).toContain("?");
    expect(turno.sugestoes).toHaveLength(3);
  });
});
