export const PERFIL_ESSENCIAL_ESPECIALISTAS_KEY = "especialistas_essencial";

export const OPCOES_COMUNICACAO_ESSENCIAL = [
  "Conversa usando frases",
  "Usa palavras ou frases curtas",
  "Aponta, gesticula ou leva o adulto",
  "Usa imagens ou comunicação alternativa",
  "Mistura diferentes formas",
  "Ainda estou descobrindo",
] as const;

export const OPCOES_COMPREENSAO_ESSENCIAL = [
  "Entende bem conversas e situações do cotidiano",
  "Com frases curtas e concretas",
  "Quando alguém demonstra junto",
  "Com imagens ou uma sequência visual",
  "Precisa de mais tempo para processar",
  "Varia com cansaço, ambiente ou emoção",
  "Ainda estou descobrindo",
] as const;

export const OPCOES_INTERACAO_ESSENCIAL = [
  "Percebe e responde com facilidade",
  "Responde melhor quando recebe tempo",
  "Participa mais com seus interesses",
  "Precisa de repetição, gesto ou demonstração",
  "Às vezes percebe, mas não consegue responder",
  "Varia com o ambiente ou como está se sentindo",
  "Ainda estou descobrindo",
] as const;

export const OPCOES_INTERESSES_ESSENCIAL = [
  "Personagens, filmes ou histórias",
  "Animais",
  "Música ou dança",
  "Água",
  "Movimento",
  "Construções, blocos ou encaixes",
  "Desenho, pintura ou massinha",
  "Letras, números ou mapas",
  "Carrinhos, trens ou máquinas",
  "Objetos específicos",
  "Brincadeiras com outras pessoas",
  "Ainda estou descobrindo",
] as const;

export const OPCOES_COMO_INTERESSE_AJUDA = [
  "Chama sua atenção",
  "Ajuda a começar",
  "Mantém a participação",
  "Facilita a comunicação",
  "Ajuda a se organizar ou se acalmar",
  "Aproxima a criança do adulto",
  "Ainda não sei",
] as const;

export type PerfilEssencialEspecialistas = {
  versao: 1;
  comunicacao: string[];
  compreensao: string[];
  interacao: string[];
  interesses: string[];
  outro_interesse: string;
  interesse_principal: string;
  como_interesse_ajuda: string[];
  atualizado_em: string | null;
};

export const PERFIL_ESSENCIAL_VAZIO: PerfilEssencialEspecialistas = {
  versao: 1,
  comunicacao: [],
  compreensao: [],
  interacao: [],
  interesses: [],
  outro_interesse: "",
  interesse_principal: "",
  como_interesse_ajuda: [],
  atualizado_em: null,
};

function strings(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return [...new Set(valor.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean))];
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function lerPerfilEssencialEspecialistas(
  categoriasExtras: unknown,
): PerfilEssencialEspecialistas {
  if (!categoriasExtras || typeof categoriasExtras !== "object") {
    return { ...PERFIL_ESSENCIAL_VAZIO };
  }
  const bruto = (categoriasExtras as Record<string, unknown>)[
    PERFIL_ESSENCIAL_ESPECIALISTAS_KEY
  ];
  if (!bruto || typeof bruto !== "object") {
    return { ...PERFIL_ESSENCIAL_VAZIO };
  }
  const valor = bruto as Record<string, unknown>;
  return {
    versao: 1,
    comunicacao: strings(valor.comunicacao),
    compreensao: strings(valor.compreensao),
    interacao: strings(valor.interacao),
    interesses: strings(valor.interesses),
    outro_interesse: texto(valor.outro_interesse),
    interesse_principal: texto(valor.interesse_principal),
    como_interesse_ajuda: strings(valor.como_interesse_ajuda),
    atualizado_em: texto(valor.atualizado_em) || null,
  };
}

export function perfilEssencialCompleto(
  perfil: PerfilEssencialEspecialistas,
): boolean {
  return (
    perfil.comunicacao.length > 0 &&
    perfil.compreensao.length > 0 &&
    perfil.interacao.length > 0 &&
    (perfil.interesses.length > 0 || Boolean(perfil.outro_interesse))
  );
}

export function primeiraEtapaPendente(
  perfil: PerfilEssencialEspecialistas,
): 0 | 1 | 2 | 3 {
  if (perfil.comunicacao.length === 0) return 0;
  if (perfil.compreensao.length === 0) return 1;
  if (perfil.interacao.length === 0) return 2;
  return 3;
}

export function textoDoPerfilEssencial(
  perfil: PerfilEssencialEspecialistas,
): string {
  const interesses = [...perfil.interesses];
  if (perfil.outro_interesse) interesses.push(perfil.outro_interesse);
  return [
    perfil.comunicacao.length
      ? `Como se comunica hoje: ${perfil.comunicacao.join("; ")}`
      : "",
    perfil.compreensao.length
      ? `Como compreende melhor: ${perfil.compreensao.join("; ")}`
      : "",
    perfil.interacao.length
      ? `Como entra e permanece na interação: ${perfil.interacao.join("; ")}`
      : "",
    interesses.length ? `Interesses atuais: ${interesses.join("; ")}` : "",
    perfil.interesse_principal
      ? `Interesse que mais ajuda hoje: ${perfil.interesse_principal}`
      : "",
    perfil.como_interesse_ajuda.length
      ? `Como esse interesse ajuda: ${perfil.como_interesse_ajuda.join("; ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export const CAMPO_PERFIL_POR_TEMA: Record<string, string> = {
  sensorial: "sensorial",
  comunicacao: "comunicacao",
  socializacao: "socializacao",
  imitacao: "imitacao",
  motor: "motor",
  autonomia: "autonomia",
  aprendizado: "aprendizado",
  foco: "foco",
  rotina: "rotina",
  sono: "sono",
  alimentacao: "nutricional",
  emocional: "emocional",
};

export function textoDeSecaoPerfil(valor: unknown): {
  texto: string;
  atualizadoEm: string | null;
} {
  if (!valor || typeof valor !== "object") return { texto: "", atualizadoEm: null };
  const obj = valor as Record<string, unknown>;
  return {
    texto: typeof obj.texto === "string" ? obj.texto.trim() : "",
    atualizadoEm:
      typeof obj.atualizado_em === "string" && obj.atualizado_em
        ? obj.atualizado_em
        : null,
  };
}

export function retratoDoTema(
  tema: string,
  perfilRow: Record<string, unknown> | null,
): { texto: string; atualizadoEm: string | null } {
  const campo = CAMPO_PERFIL_POR_TEMA[tema];
  if (!campo || !perfilRow) return { texto: "", atualizadoEm: null };
  if (campo === "sensorial") return textoDeSecaoPerfil(perfilRow.sensorial);
  const extras =
    perfilRow.categorias_extras && typeof perfilRow.categorias_extras === "object"
      ? (perfilRow.categorias_extras as Record<string, unknown>)
      : {};
  return textoDeSecaoPerfil(extras[campo]);
}
