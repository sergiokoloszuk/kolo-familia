/**
 * As 13 skills do catálogo que o decisor trata como fechado.
 * A migração 0003 só cria 7 linhas no Admin, com outros nomes em parte.
 */
export const SKILLS_CANONICAS = [
  "emocional",
  "rotina",
  "sensorial",
  "comunicacao",
  "sono",
  "meu_bem_estar",
  "aprendizado",
  "foco",
  "nutricional",
  "socializacao",
  "autonomia",
  "motor",
  "imitacao",
] as const;

export type SkillCanonica = (typeof SKILLS_CANONICAS)[number];

/** FACT: nomes inseridos por `supabase/migrations/0003_seed.sql`. */
export const SKILLS_NO_ADMIN_SEED = [
  "sensorial",
  "regulacao_emocional",
  "comunicacao",
  "transicoes",
  "sono",
  "meu_bem_estar",
  "comportamento_e_limites",
] as const;

export const CHAVE_CRENCAS = "crencas";
export const CHAVE_BRINCADEIRAS = "brincadeiras";
export const CHAVE_RESPIRO = "respiro_da_mae";

export function chaveSkill(skill: string): string {
  return `skill:${skill}`;
}

export function chaveLivros(skill: string): string {
  return `livros_pos:${skill}`;
}

export function chavesDeConhecimento(): string[] {
  return [
    ...SKILLS_CANONICAS.map(chaveSkill),
    ...SKILLS_CANONICAS.map(chaveLivros),
    CHAVE_CRENCAS,
    CHAVE_BRINCADEIRAS,
    CHAVE_RESPIRO,
  ];
}
