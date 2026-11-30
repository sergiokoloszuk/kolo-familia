export type StatusEditorialBrincadeira =
  | "rascunho_ia"
  | "em_revisao"
  | "conteudo_aprovado"
  | "publicada"
  | "arquivada";

export type PassoBrincadeiraPublicada = {
  ordem: number;
  titulo: string;
  adulto: string;
  crianca: string;
  falaOpcional?: string | null;
  alternativa?: string | null;
};

export type BrincadeiraParaAyla = {
  id: string;
  versao: number;
  status: StatusEditorialBrincadeira;
  titulo: string;
  resumo: string;
  temaPrincipal: string;
  temasSecundarios?: string[];
  idadeMin: number;
  idadeMax: number;
  duracao: string;
  materiais: string[];
  passos: PassoBrincadeiraPublicada[];
  cuidados?: string[];
  linkPublico?: string | null;
};

export type PedidoDeBrincadeira = {
  tema: string;
  idade: number;
};

/**
 * A lista geral é escolhida somente por publicação, tema e idade.
 * Interesses e características pessoais não entram aqui: eles pertencem à
 * adaptação opcional, depois que uma atividade canônica já foi selecionada.
 */
export function selecionarBrincadeirasParaAyla(
  catalogo: readonly BrincadeiraParaAyla[],
  pedido: PedidoDeBrincadeira,
): BrincadeiraParaAyla[] {
  if (!pedido.tema.trim() || !Number.isFinite(pedido.idade)) return [];

  return catalogo
    .filter((atividade) => atividade.status === "publicada")
    .filter(
      (atividade) =>
        pedido.idade >= atividade.idadeMin && pedido.idade <= atividade.idadeMax,
    )
    .filter(
      (atividade) =>
        atividade.temaPrincipal === pedido.tema ||
        atividade.temasSecundarios?.includes(pedido.tema),
    )
    .sort((a, b) => {
      const aPrincipal = a.temaPrincipal === pedido.tema ? 0 : 1;
      const bPrincipal = b.temaPrincipal === pedido.tema ? 0 : 1;
      return aPrincipal - bPrincipal || a.titulo.localeCompare(b.titulo, "pt-BR");
    });
}

function lista(itens: readonly string[]): string {
  return itens.map((item) => `- ${item}`).join("\n");
}

/**
 * Monta a referência que poderá entrar no contexto da Ayla quando houver
 * persistência real. Não chama modelo, não cria link e não publica conteúdo.
 */
export function montarReferenciaDeBrincadeira(
  atividade: BrincadeiraParaAyla,
  opcoes: { paginaDasFamiliasAberta: boolean },
): string {
  if (atividade.status !== "publicada") return "";

  const passos = [...atividade.passos]
    .sort((a, b) => a.ordem - b.ordem)
    .map((passo) => {
      const extras = [
        passo.falaOpcional ? `Fala opcional: ${passo.falaOpcional}` : null,
        passo.alternativa ? `Alternativa: ${passo.alternativa}` : null,
      ].filter(Boolean);
      return `${passo.ordem}. ${passo.titulo}\nAdulto: ${passo.adulto}\nCriança: ${passo.crianca}${
        extras.length ? `\n${extras.join("\n")}` : ""
      }`;
    })
    .join("\n\n");

  const link =
    opcoes.paginaDasFamiliasAberta && atividade.linkPublico
      ? `\nLink público aprovado: ${atividade.linkPublico}`
      : "\nA página das famílias está fechada: entregue a brincadeira na conversa, sem link e sem prometer imagem.";

  return `<brincadeira_aprovada>
Use esta brincadeira como base. Não invente outra e não altere seus cuidados.
A versão abaixo é geral. Depois dela, acrescente uma adaptação curta para a
criança somente se idade, forma de comunicação, sensibilidades, habilidades,
limitações ou interesses realmente mudarem a forma de participar. Não é
obrigatório preencher uma lista fixa de dicas; se não houver ganho real, diga
apenas que ela pode ser feita como está.

ID: ${atividade.id}
Versão: ${atividade.versao}
Título: ${atividade.titulo}
Resumo: ${atividade.resumo}
Faixa etária: ${atividade.idadeMin} a ${atividade.idadeMax} anos
Duração: ${atividade.duracao}
Materiais:
${lista(atividade.materiais)}

Passo a passo:
${passos}
${atividade.cuidados?.length ? `\nCuidados:\n${lista(atividade.cuidados)}` : ""}${link}
</brincadeira_aprovada>`;
}
