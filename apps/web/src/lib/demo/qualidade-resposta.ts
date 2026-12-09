import type { TipoTurnoDemo, TurnoDemo } from "./sugestoes";
import {
  instrucaoReformularQualidadeV5,
  normalizarMarcacaoV5,
  problemasQualidadeRespostaV5,
  recuperarRespostaQualidadeV5,
  type ProblemaQualidadeV5,
} from "@/lib/conducao/qualidade-v5";

export type ProblemaQualidadeDemo = ProblemaQualidadeV5;

export function problemasQualidadeRespostaDemo(params: {
  resposta: string;
  tipoTurno: TipoTurnoDemo;
  sugestoes: readonly string[];
}): ProblemaQualidadeDemo[] {
  return problemasQualidadeRespostaV5({
    resposta: params.resposta,
    investigacao: params.tipoTurno === "investigacao",
    sugestoes: params.sugestoes,
    audioDisponivel: false,
    permitirPerguntaComOpcoes: false,
  });
}

export function instrucaoReformularQualidadeDemo(
  problemas: readonly ProblemaQualidadeDemo[],
): string {
  return instrucaoReformularQualidadeV5({ problemas, superficie: "demo" });
}

/**
 * Última rede após a única reformulação do modelo. Desvio editorial não pode
 * virar indisponibilidade: preserva o conteúdo útil e, se uma investigação
 * ficou sem botões válidos, remove a pergunta órfã e devolve o turno às portas
 * determinísticas da interface.
 */
export function recuperarTurnoQualidadeDemo(
  turno: TurnoDemo,
  problemas: readonly ProblemaQualidadeDemo[],
): TurnoDemo {
  const investigacaoSemGuias = problemas.includes("investigacao_sem_respostas_guiadas");
  return {
    ...turno,
    resposta: recuperarRespostaQualidadeV5({
      resposta: turno.resposta,
      problemas,
      superficie: "demo",
    }),
    ...(investigacaoSemGuias ? { tipoTurno: "orientacao" as const, sugestoes: [] } : {}),
  };
}

/** Rede final mecânica para não persistir nem enviar marcação quebrada. */
export const normalizarMarcacaoDemo = normalizarMarcacaoV5;

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function chaveDaFrase(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/\s+/gu, " ")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

/**
 * O resumo é exibido e enviado sem nova edição. Esta rede determinística
 * garante tratamento em segunda pessoa e remove repetição literal longa sem
 * apagar tópicos diferentes.
 */
export function normalizarResumoFinalDemo(texto: string, nomePessoa: string): string {
  let resumo = normalizarMarcacaoDemo(texto);
  const nomes = [nomePessoa.trim(), nomePessoa.trim().split(/\s+/u)[0]]
    .filter((nome, indice, todos) => nome && todos.indexOf(nome) === indice)
    .sort((a, b) => b.length - a.length);
  const verbos = "trouxe|contou|relatou|disse|percebeu|buscou|compartilhou";
  for (const nome of nomes) {
    resumo = resumo.replace(
      new RegExp(`\\b${escaparRegex(nome)}\\s+(${verbos})\\b`, "giu"),
      "Você $1",
    );
  }

  const vistas = new Set<string>();
  return resumo
    .split("\n")
    .map((linha) => {
      const prefixo = linha.match(/^(\s*(?:[-*•]|\d+\.)\s+)?/u)?.[0] ?? "";
      const corpo = linha.slice(prefixo.length);
      const frases = corpo.split(/(?<=[.!?])\s+/u).filter((frase) => {
        const chave = chaveDaFrase(frase);
        if (chave.length < 32) return true;
        if (vistas.has(chave)) return false;
        vistas.add(chave);
        return true;
      });
      return `${prefixo}${frases.join(" ")}`.trimEnd();
    })
    .filter((linha, indice, linhas) => linha.trim() || linhas[indice - 1]?.trim())
    .join("\n")
    .trim();
}

export function problemasQualidadeResumoDemo(texto: string): ProblemaQualidadeDemo[] {
  return problemasQualidadeRespostaDemo({
    resposta: texto,
    tipoTurno: "orientacao",
    sugestoes: [],
  }).filter((problema) => problema !== "pergunta_sem_respostas_guiadas");
}

export function instrucaoReformularResumoDemo(
  problemas: readonly ProblemaQualidadeDemo[],
): string {
  return `<reformular_resumo_demo>
O resumo anterior foi rejeitado por: ${problemas.join(", ")}.
Reescreva o resumo em texto Markdown simples, preservando somente fatos e caminhos presentes na conversa.
Não absolva automaticamente, não ofereça áudio, não peça nota ou escala, não emita **** e mantenha títulos ou tópicos em linhas próprias.
Não mencione esta revisão e não devolva JSON.
</reformular_resumo_demo>`;
}
