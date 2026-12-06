import {
  gerarConversacional,
  type EntradaConversacional,
  type SaidaConversacional,
} from "@/lib/ia/provider";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import {
  instrucaoReformularQualidadeV5,
  normalizarMarcacaoV5,
  problemasQualidadeRespostaV5,
  recuperarRespostaQualidadeV5,
} from "@/lib/conducao/qualidade-v5";
import { extrairOpcoesAyla } from "@/lib/ayla/ayla-por-tema";
import { comRetentativaCurta } from "@/lib/conducao/retentativa";
import { OPCOES_PRIMEIRA_ORIENTACAO_V5 } from "@/lib/conducao/voz-formato-v5";

type Gerar = (entrada: EntradaConversacional) => Promise<SaidaConversacional>;

export type ResultadoRespostaTematicaV5 = {
  texto: string;
  geracoes: SaidaConversacional[];
  reformuladaPorQualidade: boolean;
  vazamentoInicial: ReturnType<typeof fronteiraAtravessada>;
  vazamentoDetectado: ReturnType<typeof fronteiraAtravessada>;
  vazamentoFinal: ReturnType<typeof fronteiraAtravessada>;
};

/**
 * Geração oficial dos Especialistas por tema.
 *
 * A rota da família e a bancada sintética chamam esta mesma função. Ela é a
 * dona única da sequência: gerar → conferir fronteiras → regenerar → conferir
 * voz v5 → regenerar → normalizar ou usar o piso seguro.
 *
 * Não persiste, não aprende e não envia nada. Esses efeitos continuam sendo
 * responsabilidade exclusiva da rota da família, depois que esta função
 * devolve uma resposta aprovada.
 */
export async function gerarRespostaTematicaV5(params: {
  entrada: EntradaConversacional;
  diagnosticoRegistrado: string | null;
  nomeCuidador: string | null;
  nomeMembro: string | null;
  canalPiso: "web";
  gerar?: Gerar;
}): Promise<ResultadoRespostaTematicaV5> {
  const gerar = params.gerar ?? gerarConversacional;
  const geracoes: SaidaConversacional[] = [];

  const gerarComRede = (entrada: EntradaConversacional) => comRetentativaCurta(() => gerar(entrada));

  let r = await gerarComRede(params.entrada);
  geracoes.push(r);
  let bruto = r.texto.trim();

  let vazamento = fronteiraAtravessada(bruto, params.diagnosticoRegistrado);
  const vazamentoInicial = vazamento;
  let vazamentoDetectado = vazamento;

  if (vazamento) {
    r = await gerarComRede({
      ...params.entrada,
      system: `${params.entrada.system}\n\n${vazamento.fronteira.instrucao(vazamento.achados)}`,
    });
    geracoes.push(r);
    bruto = r.texto.trim();
    vazamento = fronteiraAtravessada(bruto, params.diagnosticoRegistrado);
  }

  let reformuladaPorQualidade = false;
  let problemas = vazamento
    ? []
    : problemasQualidadeRespostaV5({
        resposta: bruto,
        investigacao: false,
        sugestoes: extrairOpcoesAyla(bruto),
        audioDisponivel: true,
        permitirPerguntaComOpcoes: true,
      });

  if (problemas.length) {
    reformuladaPorQualidade = true;
    r = await gerarComRede({
      ...params.entrada,
      system: `${params.entrada.system}\n\n${instrucaoReformularQualidadeV5({
        problemas,
        superficie: "temas",
      })}`,
    });
    geracoes.push(r);
    bruto = r.texto.trim();
    vazamento = fronteiraAtravessada(bruto, params.diagnosticoRegistrado);
    vazamentoDetectado ??= vazamento;
    problemas = vazamento
      ? []
      : problemasQualidadeRespostaV5({
          resposta: bruto,
          investigacao: false,
          sugestoes: extrairOpcoesAyla(bruto),
          audioDisponivel: true,
          permitirPerguntaComOpcoes: true,
        });
    if (problemas.length) {
      bruto = recuperarRespostaQualidadeV5({
        resposta: bruto,
        problemas,
        superficie: "temas",
        portasTemas: OPCOES_PRIMEIRA_ORIENTACAO_V5,
      });
      problemas = problemasQualidadeRespostaV5({
        resposta: bruto,
        investigacao: false,
        sugestoes: extrairOpcoesAyla(bruto),
        audioDisponivel: true,
        permitirPerguntaComOpcoes: true,
      });
      if (problemas.length) {
        throw new Error(`Resposta temática irrecuperável pelo portão v5: ${problemas.join(",")}`);
      }
    }
  }

  const texto = vazamento
    ? vazamento.fronteira.piso({
        nomeCuidador: params.nomeCuidador,
        nomeMembro: params.nomeMembro,
        canal: params.canalPiso,
      })
    : normalizarMarcacaoV5(bruto);

  return {
    texto,
    geracoes,
    reformuladaPorQualidade,
    vazamentoInicial,
    vazamentoDetectado,
    vazamentoFinal: vazamento,
  };
}
