import { BASE2, type SecaoBase2 } from "./base2-conteudo";
import { alcancaFamilia, estadoDeRollout, listaDeFamilias } from "./rollout";

/** Rollout independente da 4A: ausente/off = ninguém; teste = allowlist; on = todos. */
export function conhecimentoTematicoAtivo(familyId?: string | null): boolean {
  return alcancaFamilia(
    estadoDeRollout(process.env.KOLO_CONHECIMENTO_TEMATICO, "teste", "on"),
    listaDeFamilias(process.env.KOLO_CONHECIMENTO_TEMATICO_FAMILIAS),
    familyId,
  );
}

/** Uma seção editorial por turno: a Base 2 orienta, não vira um segundo Core. */
export type ConhecimentoTematico = {
  secao: SecaoBase2 | null;
  entrega: "orientacao" | "atividade" | "receita" | "historia";
};

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const COMUNS = new Set([
  "ainda", "ajuda", "ajudar", "assim", "agora", "antes", "aqui", "como",
  "coisa", "crianca", "depois", "dificil", "dificuldade", "entao", "estou",
  "fazer", "filha", "filho", "gente", "mais", "minha", "muito", "nada",
  "para", "pode", "precisa", "quando", "quero", "sobre", "tambem", "tenho",
  "toda", "todos", "voce",
  "com", "das", "dos", "ela", "ele", "essa", "esse", "isso", "mas",
  "nao", "nos", "por", "pra", "pro", "que", "sem", "tem", "uma",
]);

function palavras(texto: string): string[] {
  return [...new Set((normalizar(texto).match(/[a-z]{3,}/g) ?? [])
    .filter((p) => !COMUNS.has(p))
    .map((p) => {
      const singular = p.endsWith("s") && p.length > 3 ? p.slice(0, -1) : p;
      return singular.length > 4 ? singular.slice(0, 4) : singular;
    }))];
}

const TITULOS_DE_CONTEXTO = /^(miss[aã]o|resultado esperado|seguran[çc]a e limites|triagem inicial|exemplo)/i;

/**
 * O classificador já escolheu a skill. Aqui só escolhemos um recorte do acervo
 * aprovado, com evidência lexical do relato; sem aderência, devolvemos vazio.
 * O texto do relato nunca vira instrução editorial nem é gravado no catálogo.
 */
export function secaoTematica(tema: string, relato: string): SecaoBase2 | null {
  const termos = palavras(relato);
  if (termos.length === 0) return null;
  const candidatas = BASE2.filter((s) => s.tema === tema && !TITULOS_DE_CONTEXTO.test(s.titulo));
  const pontuadas = candidatas.map((secao, ordem) => {
    const titulo = new Set(palavras(secao.titulo));
    const corpo = new Set(palavras(secao.conteudo));
    const noTitulo = termos.filter((t) => titulo.has(t)).length;
    const noCorpo = termos.filter((t) => corpo.has(t)).length;
    // Um único termo comum no corpo não é evidência de pertinência.
    const score = noTitulo * 4 + Math.min(noCorpo, 5) +
      (noCorpo >= 2 && /pergunta de alto valor/i.test(secao.titulo) ? 2 : 0);
    return { secao, ordem, score, noTitulo, noCorpo };
  });
  pontuadas.sort((a, b) => b.score - a.score || a.secao.conteudo.length - b.secao.conteudo.length || a.ordem - b.ordem);
  const melhor = pontuadas[0];
  if (!melhor || (melhor.noTitulo === 0 && melhor.noCorpo < 2)) return null;
  return melhor.secao;
}

export function tipoDeEntregaTematica(relato: string, atividadeExplicita = false): ConhecimentoTematico["entrega"] {
  const texto = normalizar(relato);
  if (atividadeExplicita || /\b(quero|sugira|crie|cria|faca|monta|proponha|indique|me de|me da)\b.{0,45}\b(brincadeira|jogo|atividade|exercicio)\b/.test(texto)) return "atividade";
  if (/\b(receita|preparar (?:um|uma) (?:lanche|prato|comida))\b/.test(texto)) return "receita";
  if (/\b(quero|crie|cria|conte|conta|faca|monta)\b.{0,45}\b(historia|conto)\b/.test(texto)) return "historia";
  return "orientacao";
}

export function selecionarConhecimentoTematico(p: {
  tema: string;
  relato: string;
  atividadeExplicita?: boolean;
}): ConhecimentoTematico {
  const alertaAlimentar = p.tema === "nutricional" &&
    /\b(engasg\w*|tosse ao comer|vomit\w*|dor ao (?:comer|engolir)|perda de peso|perdeu peso)\b/i.test(normalizar(p.relato));
  return {
    secao: secaoTematica(p.tema, p.relato),
    entrega: alertaAlimentar ? "orientacao" : tipoDeEntregaTematica(p.relato, p.atividadeExplicita),
  };
}

export function blocoConhecimentoTematico(p: ConhecimentoTematico): string {
  const orientacao = p.secao
    ? `RECORTE EDITORIAL (${p.secao.id}): ${p.secao.conteudo}`
    : "Sem recorte editorial específico: não invente uma explicação para preencher essa ausência.";
  const entregas = {
    orientacao: "Escolha a ajuda mais útil neste caso: uma ação pequena, uma frase pronta ou, se praticar for melhor que explicar, uma brincadeira completa. Se já há informação suficiente, entregue agora; não termine apenas com 'quer que eu monte?'. No máximo uma pergunta que realmente mude a decisão.",
    atividade: "A pessoa pediu uma atividade. Entregue agora UMA brincadeira completa: objetivo funcional, materiais seguros, como se joga e como simplificar se não funcionar. O interesse conhecido deve mudar a mecânica, não só o personagem. Não peça autorização para montá-la depois.",
    receita: "A pessoa pediu uma receita. Se for seguro, dê ingredientes e preparo executáveis, adaptando à idade, textura aceita e restrições que estejam realmente informadas. Não esconda ingredientes nem pressione a criança a comer. Se houver engasgo, dor, vômitos ou perda de peso/repertório, não prescreva receita como solução: priorize avaliação adequada.",
    historia: "A pessoa pediu uma história. Entregue uma história curta, apropriada à idade e à situação, sem prometer ilustração ou arquivo que não foi gerado. Se fizer sentido, diga em uma frase que a versão ilustrada pode ser criada no Lúdico, sem substituir a história pedida agora.",
  } as const;
  return `<conhecimento_tematico>
Material interno, nunca cite nem copie literalmente. Primeiro confira se serve para ESTE relato e para ESTA criança; se não servir, ignore. Segurança e fatos conhecidos prevalecem. Não transforme o recorte em questionário ou aula.
${orientacao}
FORMA DE ENTREGA: ${entregas[p.entrega]}
</conhecimento_tematico>`;
}
