import { createHash } from "node:crypto";

export type ProvaDePrompt = {
  sha256: string;
  caracteres: number;
  provider: string;
  modelo: string;
  core: { origem: string; versao: number | null; sha256: string; presente: boolean };
  contratoPresente: boolean;
  fontesPresentes: boolean;
  documentos: string[];
  conhecimentos: string[];
  bpsRecuperadas: string[];
  bpsEnviadas: string[];
  resultado?: { provider: string; modelo: string; tokensEntrada: number; tokensSaida: number; ms: number };
  falha?: boolean;
};

const hash = (texto: string) => createHash("sha256").update(texto, "utf8").digest("hex");

/** Prova do payload de geração; não avalia pertinência nem uso na resposta. Sem texto familiar. */
export function provarPrompt(p: {
  system: string;
  provider: string;
  modelo: string;
  core: { conteudo: string; origem: string; versao: number | null };
  contrato: string;
  fontes: string;
  repertorio: string;
  bpIds: readonly string[];
}): ProvaDePrompt {
  const fontesPresentes = Boolean(p.fontes.trim()) && p.system.includes(p.fontes);
  const fontes = fontesPresentes ? p.fontes : "";
  const documentos = [...fontes.matchAll(/^# Skill [^\n]+\(documento ([^,\s)]+)/gm)].map(m => m[1]);
  if (/^# Crenças$/m.test(fontes)) documentos.push("crencas");
  if (/^# Brincadeiras$/m.test(fontes)) documentos.push("brincadeiras");
  if (/^# Respiro da Mãe\b/m.test(fontes)) documentos.push("respiro_da_mae");
  return {
    sha256: hash(p.system), caracteres: p.system.length, provider: p.provider, modelo: p.modelo,
    core: { origem: p.core.origem, versao: p.core.versao, sha256: hash(p.core.conteudo),
      presente: Boolean(p.core.conteudo.trim()) && p.system.includes(p.core.conteudo) },
    contratoPresente: Boolean(p.contrato.trim()) && p.system.includes(p.contrato),
    fontesPresentes, documentos: [...new Set(documentos)],
    conhecimentos: [...new Set([...fontes.matchAll(/^### (K-[A-Z]+-\d+)\b/gm)].map(m => m[1]))],
    bpsRecuperadas: [...p.bpIds],
    bpsEnviadas: p.repertorio.trim() && p.system.includes(p.repertorio) ? [...p.bpIds] : [],
  };
}
