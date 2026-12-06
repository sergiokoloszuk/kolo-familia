import { riscoPersistidoWeb } from "@/lib/ayla-web/turno";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/conducao/risco-atual";
import type { TipoTurnoDemo } from "./sugestoes";

type FalaDemo = { papel: "pessoa" | "ayla"; texto: string };

export type RespostaAntesDoModeloDemo = {
  resposta: string;
  sugestoes: string[];
  tipoTurno: TipoTurnoDemo;
};

/**
 * Decide apenas o que precisa acontecer antes do modelo.
 *
 * Emergência atual interrompe a Demo. Uma pergunta para esclarecer o agora
 * continua sendo investigação. Fronteiras de escopo ficam para a candidata e
 * jamais são promovidas a emergência por esta porta.
 */
export function respostaAntesDoModeloDemo(
  historico: readonly FalaDemo[],
  texto: string,
): RespostaAntesDoModeloDemo | null {
  const riscoAberto = riscoPersistidoWeb(
    historico.map(m => ({
      papel: m.papel === "pessoa" ? "user" : "assistant",
      conteudo: m.texto,
    })),
    texto,
  );
  const emergencia = riscoAberto.orientacao
    ?? encaminhamentoRiscoAtual(texto, riscoAberto.aberto, undefined, { candidataWeb: true });
  if (emergencia) return { resposta: emergencia, sugestoes: [], tipoTurno: "seguranca" };

  const pergunta = perguntaSobreEmergenciaAtual(texto);
  if (!pergunta) return null;
  return {
    resposta: pergunta,
    sugestoes: ["Sim, normalmente", "Não", "Não tenho certeza"],
    tipoTurno: "investigacao",
  };
}
