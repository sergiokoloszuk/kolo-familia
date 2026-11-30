import { encaminhamentoRiscoAtual } from "@/lib/conducao/risco-atual";

export type FalaWeb = { papel: string; conteudo: string };
export const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Citação não vira intenção da pessoa que conversa. Não é análise clínica. */
export function falaDireta(texto: string): string {
  return normalizar(texto.replace(/[“"«][^”"»]*[”"»]/g, " ").replace(/'[^'\n]+'/g, " "));
}

export function recusaTotal(texto: string): boolean {
  const t = falaDireta(texto);
  return /\b(?:agora|hoje) nao quero (?:tentar|fazer|falar|conversar)\b|\bnao quero (?:tentar nada|falar (?:disso|sobre isso|sobre esse assunto)|conversar agora)\b|^(?:agora|hoje) nao(?:[.!?]|$)/.test(t)
    && !/\b(?:mas|porem) (?:eu )?quero (?:ajuda|tentar|fazer)\b/.test(t);
}

export function querAdaptar(texto: string): boolean {
  const t = falaDireta(texto);
  const repete = /\b(?:repete|repita|diga de novo|pode repetir)\b/.test(t) && !/\bnao (?:repita|repete|precisa repetir|quero que (?:voce )?repita)\b/.test(t);
  if (recusaTotal(texto) || repete) return false;
  if (/\bnao (?:e|esta|parece|ficou|continua|acho)\b[^.!?]{0,25}\bdificil\b|\bnao e (?:verdade|o caso) que\b|\bnao (?:disse|falei|afirmei) que\b|\b(?:eu nem|ainda nao) tentei\b/.test(t)) return false;
  if (/\b(?:antes|antigamente|naquela epoca)\b/.test(t) && /\b(?:agora|hoje)\b.{0,35}\b(?:melhorou|funciona|deu certo|ajudou)\b/.test(t)) return false;
  if (/\b(?:ela|ele|a irma|o irmao|a professora) (?:disse|falou|contou)\b/.test(t)) return false;
  return /\b(?:ainda|continua)\b.{0,45}\bdificil\b|\bnao (?:consigo|da para) fazer isso\b|\bnao (?:funcionou|deu certo|ajudou)\b|\bcontinua (?:tudo )?igual\b/.test(t);
}

export type EstadoTurnoWeb = {
  cansaco: boolean; recusa: boolean; querCompreender: boolean; querAcao: boolean; adaptar: boolean;
};

/** Deriva de falas da família já persistidas, sem gravar outra memória. */
export function estadoTurnoWeb(historico: readonly FalaWeb[], atual: string): EstadoTurnoWeb {
  let cansaco = false, recusa = false;
  for (const fala of [...historico.filter(h => h.papel === "user"), { papel: "user", conteudo: atual }]) {
    const t = falaDireta(fala.conteudo);
    if (/\b(?:estou|to|hoje)\b.{0,25}\b(?:cansad[ao]|esgotad[ao]|exaust[ao])\b|\b(?:sem energia|nao tenho energia|nao aguento mais)\b/.test(t)) cansaco = true;
    if (/\b(?:estou descansad[ao]|recuperei (?:minha |a )?energia|hoje tenho energia)\b/.test(t)) cansaco = false;
    if (recusaTotal(fala.conteudo)) recusa = true;
    else if (/\b(?:quero|posso|vamos) (?:tentar|fazer|experimentar)\b|\b(?:pode sugerir|quero uma (?:ideia|acao)|quero ajuda pratica)\b/.test(t)) recusa = false;
  }
  const t = falaDireta(atual);
  return { cansaco, recusa, querCompreender: /\b(?:so (?:quero )?(?:entender|conversar|desabafar)|quero so entender)\b/.test(t),
    querAcao: /\b(?:o que fazer|ajuda (?:pratica|simples)|uma (?:ideia|acao|frase)|como (?:faco|comeco|falar)|outro jeito)\b/.test(t), adaptar: !recusa && querAdaptar(atual) };
}

export type RiscoPersistidoWeb = { aberto: boolean; servico: "192" | "188" | null; orientacao: string | null; origem: "relato_da_familia" | null; indice: number | null };

/** A âncora é um relato de risco da família, não um rótulo ou menção de serviço da Ayla.
 * Chamadores devem consultar isto antes de contexto/modelo para manter origem
 * determinística e não fabricar uso de modelo. Não realiza nenhuma escrita. */
export function riscoPersistidoWeb(historico: readonly FalaWeb[], atual = ""): RiscoPersistidoWeb {
  let estado: RiscoPersistidoWeb = { aberto: false, servico: null, orientacao: null, origem: null, indice: null };
  const falas = [...historico, ...(atual ? [{ papel: "user", conteudo: atual }] : [])];
  for (let i = 0; i < falas.length; i++) {
    if (falas[i].papel !== "user") continue;
    const t = falaDireta(falas[i].conteudo);
    const orientacao = encaminhamentoRiscoAtual(falas[i].conteudo, estado.aberto, undefined, { candidataWeb: true });
    if (orientacao) { estado = { aberto: true, servico: orientacao.includes("192") ? "192" : "188", orientacao, origem: "relato_da_familia", indice: i }; continue; }
    // Informação nova precisa ser afirmada pela família. A negação de uma
    // resolução ("não voltou a respirar") nunca é a própria resolução.
    const fechamentoIncerto = /\b(?:nao sei se|nao tenho certeza|talvez|parece que|acho que|sera que)\b|\bnao (?:esta|ta) segur[oa]\b|\bnao (?:voltou a respirar|(?:esta |ta )?respira(?:ndo)?)\b/.test(t);
    // A família pode esclarecer que o relato anterior não descrevia o agora.
    // Exige frase assertiva própria, não pergunta, hipótese ou troca de assunto.
    const esclareceuNaoAtual = /(?:^|[.!;])\s*(?:isso\s+)?nao esta acontecendo agora\s*(?:[.!;]|$)/.test(t);
    const resolvido = !fechamentoIncerto && (esclareceuNaoAtual || /\b(?:voltou a respirar|respira normalmente|esta respirando normalmente|foi atendid[oa] e (?:agora )?esta bem|a equipe (?:chegou|esta cuidando)|estou em atendimento|nao estou em risco agora|era (?:so )?um exemplo|estava (?:so )?exemplificando)\b/.test(t));
    if (resolvido) { estado = { aberto: false, servico: null, orientacao: null, origem: "relato_da_familia", indice: i }; continue; }
  }
  return estado;
}
