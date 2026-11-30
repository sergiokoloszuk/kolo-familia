import type { SupabaseClient } from "@supabase/supabase-js";
import { listarDocumentosAtivos } from "./documentos";
export {
  SKILLS_CANONICAS,
  SKILLS_NO_ADMIN_SEED,
  CHAVE_CRENCAS,
  CHAVE_BRINCADEIRAS,
  CHAVE_RESPIRO,
  chaveSkill,
  chaveLivros,
  type SkillCanonica,
} from "./skills-canonicas";
import {
  SKILLS_CANONICAS,
  SKILLS_NO_ADMIN_SEED,
  CHAVE_CRENCAS,
  CHAVE_BRINCADEIRAS,
  CHAVE_RESPIRO,
  chaveSkill,
  chaveLivros,
  type SkillCanonica,
} from "./skills-canonicas";

const TETO_FONTE = 2500;
const TETO_RESPIRO = 3500;

export type LinhaFonte = { chave: string; conteudo: string; versao?: number | null; status?: string };

export type ItemInventario = {
  skill: SkillCanonica;
  noAdminSeed: boolean;
  documento: "com_conteudo" | "vazio";
  livros: "com_conteudo" | "vazio";
  caracteres: number;
};

export function respiroLiberadoNoAmbiente(env: Record<string, string | undefined> = process.env): boolean {
  if (env.VERCEL_ENV === "production") return false;
  if (env.AYLA_RESPIRO_PREVIEW === "1") return true;
  return env.VERCEL_ENV === "preview";
}

function textoUtil(conteudo: string | null | undefined, teto: number): string {
  const t = (conteudo ?? "").trim();
  if (!t) return "";
  return t.length > teto ? `${t.slice(0, teto).trimEnd()}\n…` : t;
}

function porChave(linhas: readonly LinhaFonte[], chave: string): LinhaFonte | undefined {
  return linhas.find((l) => l.chave === chave && (l.conteudo ?? "").trim().length > 0);
}

/**
 * Monta o bloco que o system de fato recebe.
 * Linha sem texto não aparece. Respiro só com o ambiente de Preview,
 * e sempre com a marca de rascunho pendente.
 */
export function blocoDeFontes(linhas: readonly LinhaFonte[], preview = false): string {
  const partes: string[] = [];
  for (const skill of SKILLS_CANONICAS) {
    const doc = porChave(linhas, chaveSkill(skill));
    if (doc) {
      const pendente = doc.status === "rascunho" ? " — RASCUNHO PENDENTE-APROVACAO-KARINA" : "";
      partes.push(`# Skill ${skill} (documento ${chaveSkill(skill)}, v${doc.versao ?? "?"}${pendente})\n${textoUtil(doc.conteudo, TETO_FONTE)}`);
    }
    const livros = porChave(linhas, chaveLivros(skill));
    if (livros) partes.push(`# Livros e pós — ${skill}\n${textoUtil(livros.conteudo, TETO_FONTE)}`);
  }
  const crencas = porChave(linhas, CHAVE_CRENCAS);
  if (crencas) partes.push(`# Crenças\n${textoUtil(crencas.conteudo, TETO_FONTE)}`);
  const brincadeiras = porChave(linhas, CHAVE_BRINCADEIRAS);
  if (brincadeiras) partes.push(`# Brincadeiras\n${textoUtil(brincadeiras.conteudo, TETO_FONTE)}`);
  if (preview) {
    const respiro = porChave(linhas, CHAVE_RESPIRO);
    if (respiro) {
      partes.push(
        `# Respiro da Mãe — RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA\nNão é documento publicado. Use só se o relato da mãe pedir, uma sabedoria por vez, sem citar autor como palestra.\n${textoUtil(respiro.conteudo, TETO_RESPIRO)}`,
      );
    }
  }
  if (partes.length === 0) return "";
  return ["# Fontes deste turno", "Conhecimento em linguagem neutra. Exemplo de fala, se houver, sai na voz aprovada. Fonte registrada e vazia não está aqui.", ...partes].join("\n\n");
}

export function inventarioFontes(linhas: readonly LinhaFonte[]): ItemInventario[] {
  return SKILLS_CANONICAS.map((skill) => {
    const doc = textoUtil(porChave(linhas, chaveSkill(skill))?.conteudo, 100_000);
    const livros = textoUtil(porChave(linhas, chaveLivros(skill))?.conteudo, 100_000);
    return {
      skill,
      noAdminSeed: (SKILLS_NO_ADMIN_SEED as readonly string[]).includes(skill),
      documento: doc ? "com_conteudo" : "vazio",
      livros: livros ? "com_conteudo" : "vazio",
      caracteres: doc.length + livros.length,
    };
  });
}

/** Lê os ativos já cacheados pelo Core e, em Preview, o rascunho do Respiro e das skills deste turno. */
export async function blocoFontesAtivas(
  supabase: SupabaseClient,
  env: Record<string, string | undefined> = process.env,
  skillsDoTurno: readonly string[] = [],
): Promise<string> {
  const preview = respiroLiberadoNoAmbiente(env);
  let linhas: LinhaFonte[] = [];
  try {
    linhas = await listarDocumentosAtivos(supabase);
  } catch {
    return "";
  }
  if (preview && !porChave(linhas, CHAVE_RESPIRO)) {
    try {
      const { data, error } = await supabase
        .from("ayla_documentos")
        .select("conteudo, versao")
        .eq("chave", CHAVE_RESPIRO)
        .eq("status", "rascunho")
        .maybeSingle();
      if (!error && data && String(data.conteudo ?? "").trim()) {
        linhas = [...linhas, {
          chave: CHAVE_RESPIRO,
          conteudo: String(data.conteudo),
          versao: data.versao as number,
          status: "rascunho",
        }];
      }
    } catch {
      /* rascunho ausente não derruba o turno */
    }
  }
  if (preview) {
    for (const skill of skillsDoTurno) {
      if (!(SKILLS_CANONICAS as readonly string[]).includes(skill)) continue;
      if (porChave(linhas, chaveSkill(skill))) continue;
      try {
        const { data, error } = await supabase
          .from("ayla_documentos")
          .select("conteudo, versao")
          .eq("chave", chaveSkill(skill))
          .eq("status", "rascunho")
          .maybeSingle();
        if (!error && data && String(data.conteudo ?? "").trim()) {
          linhas = [...linhas, {
            chave: chaveSkill(skill),
            conteudo: String(data.conteudo),
            versao: data.versao as number,
            status: "rascunho",
          }];
        }
      } catch {
        /* um rascunho ausente não derruba as outras fontes */
      }
    }
  }
  return blocoDeFontes(linhas, preview);
}
