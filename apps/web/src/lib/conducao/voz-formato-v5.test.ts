import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CONTRATO_V5_DEMO,
  CONTRATO_V5_TEMAS,
  CONTRATO_VOZ_FORMATO_V5,
  OPCOES_PRIMEIRA_ORIENTACAO_V5,
  pedidoQueroTudoV5,
} from "./voz-formato-v5";

const TEMAS = readFileSync(resolve(process.cwd(), "src/lib/ayla/ayla-por-tema.ts"), "utf8");
const DEMO = readFileSync(resolve(process.cwd(), "src/lib/demo/regras.ts"), "utf8");
const DEMO_GERADOR = readFileSync(resolve(process.cwd(), "src/lib/demo/candidata-publica.ts"), "utf8");
const STREAM_WEB = readFileSync(resolve(process.cwd(), "src/app/api/conversar/stream/route.ts"), "utf8");
const MOTOR_TEMATICO = readFileSync(resolve(process.cwd(), "src/lib/ayla/resposta-tematica-v5.ts"), "utf8");
const WHATSAPP = readFileSync(resolve(process.cwd(), "src/lib/ayla/responder.ts"), "utf8");

describe("voz e formato v5 em Temas + Demo", () => {
  it("mantém a v5 restrita às duas superfícies aprovadas", () => {
    expect(TEMAS).toContain("CONTRATO_V5_TEMAS");
    expect(DEMO).toContain("CONTRATO_V5_DEMO");
    expect(WHATSAPP).not.toContain("voz-formato-v5");
    expect(WHATSAPP).not.toContain("CONTRATO_V5_TEMAS");
    expect(WHATSAPP).not.toContain("CONTRATO_V5_DEMO");
  });

  it("cansaço não reduz a entrega e Respiro continua opcional", () => {
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("CANSAÇO NÃO REDUZ A ENTREGA");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("NÃO mudam a profundidade");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("não dispare Respiro da Mãe automaticamente");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("quando a pessoa escolhe essa porta");
  });

  it("exige recorte novo, crença explícita e brincadeira da skill nas duas superfícies", () => {
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("PROFUNDIDADE — A ENTREGA PRECISA MUDAR O OLHAR");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("nunca podem ser o plano inteiro");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("EXPLICITAMENTE revelar uma crença");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("reenquadre isso ANTES da técnica");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("Toda orientação pedagógica inclui pelo menos uma brincadeira");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("esteja em “ATIVIDADES”");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("título**, **por que isso ajuda**, **como falar** e **o que isso treina**");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("Respiro da Mãe, investigação factual e segurança não recebem brincadeira obrigatória");
  });

  it("abre pela cena e pelo cérebro sem transformar a resposta em aula", () => {
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("o que parece, o que pode estar acontecendo e o que isso muda na prática");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("uma ou duas frases");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("no máximo uma metáfora curta por bloco");
    expect(CONTRATO_VOZ_FORMATO_V5).toContain("não abra com “respira”");
  });

  it("a primeira orientação dos Temas expõe as nove portas e Quero tudo é completo", () => {
    expect(OPCOES_PRIMEIRA_ORIENTACAO_V5).toHaveLength(9);
    for (const opcao of OPCOES_PRIMEIRA_ORIENTACAO_V5) {
      expect(CONTRATO_V5_TEMAS).toContain(`[[OPCAO: ${opcao}]]`);
    }
    expect(CONTRATO_V5_TEMAS).toContain("página única, arejada e completa");
    expect(CONTRATO_V5_TEMAS).toContain("Não divida a entrega em uma porta por mensagem");
  });

  it("a Demo investiga antes, mas orienta no formato completo e inclui Quero tudo", () => {
    expect(CONTRATO_V5_DEMO).toContain("A Demo parte de contexto zero");
    expect(CONTRATO_V5_DEMO).toContain("primeira orientação completa para UMA unidade cognitiva");
    expect(CONTRATO_V5_DEMO).toContain("nunca ultrapasse 300");
    expect(CONTRATO_V5_DEMO).toContain("não é obrigatória dentro de toda resposta comum");
    expect(CONTRATO_V5_DEMO).toContain("uma delas deve ser “Quero tudo”");
    expect(CONTRATO_V5_DEMO).toContain("2 a 5 portas curtas");
  });

  it("reserva saída maior somente para o pedido explícito Quero tudo", () => {
    expect(pedidoQueroTudoV5("Quero tudo")).toBe(true);
    expect(pedidoQueroTudoV5("  QUERO TUDO ")).toBe(true);
    expect(pedidoQueroTudoV5("Quero o passo a passo")).toBe(false);
    expect(DEMO_GERADOR).toContain("pedidoQueroTudoV5(p.texto) ? 6000 : 1400");
    expect(DEMO_GERADOR).toContain("problemasFormatoRespostaDemo");
    expect(DEMO_GERADOR).toContain("reformular_formato_");
    expect(STREAM_WEB).toContain("especialista && pedidoQueroTudoV5(userInput) ? 6000 : 2048");
  });

  it("refaz a resposta clínica na Demo e nos Temas antes de usar o piso", () => {
    expect(DEMO_GERADOR).toContain("fronteira.fronteira.instrucao(fronteira.achados)");
    expect(DEMO_GERADOR.indexOf("fronteira.fronteira.instrucao")).toBeLessThan(
      DEMO_GERADOR.indexOf("fronteira.fronteira.piso"),
    );
    expect(STREAM_WEB).toContain("gerarRespostaTematicaV5");
    expect(MOTOR_TEMATICO).toContain("vazamento.fronteira.instrucao(vazamento.achados)");
    expect(STREAM_WEB).toContain("regenerada_com_sucesso");
    expect(STREAM_WEB).toContain("tentativas_geracao: geracoes.length");
  });

  it("usa o mesmo portão editorial na Demo e nos Temas, sem alcançar o WhatsApp", () => {
    expect(DEMO_GERADOR).toContain("problemasQualidadeRespostaDemo");
    expect(STREAM_WEB).toContain("gerarRespostaTematicaV5");
    expect(MOTOR_TEMATICO).toContain("problemasQualidadeRespostaV5");
    expect(MOTOR_TEMATICO).toContain('superficie: "temas"');
    expect(MOTOR_TEMATICO).toContain("extrairOpcoesAyla(bruto)");
    expect(MOTOR_TEMATICO).toContain("normalizarMarcacaoV5(bruto)");
    expect(WHATSAPP).not.toContain("qualidade-v5");
  });
});
