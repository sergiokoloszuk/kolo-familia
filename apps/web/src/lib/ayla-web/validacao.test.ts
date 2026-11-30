import { describe, expect, it } from "vitest";
import { violacaoRespostaWeb } from "./validacao";
import { propostaEquivalenteWeb } from "./repeticao";
describe("sinais específicos da bancada, não avaliação automática das cinco provas", () => {
  it.each([
    ["O corpo está pedindo uma saída para o que está sentindo.", "causa_afirmada_sem_hipotese"],
    ["Bater a cabeça e morder a si mesmo são formas de comunicar quando ficou grande demais.", "causa_afirmada_sem_hipotese"],
    ["Ele aprendeu que chorar traz o que quer.", "causa_afirmada_sem_hipotese"],
    ["Dois minutos é suficiente.", "eficacia_nao_observada"],
    ["Só guia a criança pelo braço até a cama.", "manejo_corporal_presumido"],
    ["Apertar os ombros com as mãos por alguns segundos.", "manejo_corporal_presumido"],
    ["Tenta uma troca de pressão: abraço firme nos ombros.", "manejo_corporal_presumido"],
  ])("rejeita a ocorrência conhecida: %s", (texto, esperado) => expect(violacaoRespostaWeb(texto, false)).toBe(esperado));
  it.each([
    "Pode ser que o barulho esteja dificultando, mas precisamos entender o momento.",
    "Você contou que ele aprendeu que podia pedir ajuda.",
    "Não guie pelo braço. Podemos pensar em outro apoio.",
    "Não faça pressão nos ombros.",
    "Você relatou que ela se incomodou com um abraço firme nos ombros.",
    'A mãe citou "ele aprendeu que" como interpretação, não como fato.',
  ])("preserva hipótese, atribuição, relato ou contraste negativo: %s", t => expect(violacaoRespostaWeb(t, false)).toBeNull());
  it("recusa total impede demanda retomada, sem proibir porta aberta", () => {
    expect(violacaoRespostaWeb("Tente separar o material para amanhã.", true)).toBe("demanda_retomada_apos_recusa");
    expect(violacaoRespostaWeb("Podemos voltar quando você quiser.", true)).toBeNull();
    expect(violacaoRespostaWeb("Não precisa preparar nada.", true)).toBeNull();
  });
  it("mesma fala em JSON da demo é inspecionada, sem interpretar JSON do Plano como conversa", () => {
    expect(violacaoRespostaWeb(JSON.stringify({ resposta: "Ele aprendeu que basta gritar." }), false)).toBe("causa_afirmada_sem_hipotese");
    expect(violacaoRespostaWeb(JSON.stringify({ evitar: [{ frase: "Ele aprendeu que basta gritar." }] }), false)).toBeNull();
  });
  it("não confunde investigação anterior ou contraste com repetição de intervenção", () => {
    const anterior = "Avise cinco minutos antes de terminar a brincadeira.";
    expect(propostaEquivalenteWeb(anterior, "Como foi quando você já tentou avisar cinco minutos antes?")).toBe(false);
    expect(propostaEquivalenteWeb(anterior, "Não vamos repetir o aviso de cinco minutos antes.")).toBe(false);
    expect(propostaEquivalenteWeb(anterior, "Use um cartão visual para mostrar a sequência, em vez do aviso verbal.")).toBe(false);
    expect(propostaEquivalenteWeb(anterior, "Dê um aviso de 5 minutos antes de encerrar a brincadeira.")).toBe(true);
  });
});

 it("causa afirmada dentro de JSON cercado também reprova",()=>{ expect(violacaoRespostaWeb("```json\n"+JSON.stringify({resposta:"Ele aprendeu que basta chorar para ganhar."})+"\n```",false)).toBe("causa_afirmada_sem_hipotese"); });
