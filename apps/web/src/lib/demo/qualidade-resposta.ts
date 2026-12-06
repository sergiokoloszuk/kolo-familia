import type { TipoTurnoDemo } from "./sugestoes";
import {
  instrucaoReformularQualidadeV5,
  normalizarMarcacaoV5,
  problemasQualidadeRespostaV5,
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

/** Rede final mecânica para não persistir nem enviar marcação quebrada. */
export const normalizarMarcacaoDemo = normalizarMarcacaoV5;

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
