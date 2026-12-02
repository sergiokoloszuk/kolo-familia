import { createHash } from "node:crypto";
import { normalizar } from "./turno";

export type LinhaFonteWeb = { chave: string; conteudo: string; versao: number; status: string };
export type IdadeContextoWeb = { valor?: number | null; minimo?: number; maximo?: number;
  precisao: "exata" | "aproximada" | "ausente"; origem: "cadastro_nascimento" | "nascimento_confirmado" | "relato_atual" | "perfil_aproximado" | "nao_recebida" };
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const vazio = new Set("a o as os de da do das dos em no na nos nas e ou ao aos um uma que para por com como quando antes depois familia crianca filho filha consultar relato apoio dificuldade dificil situacao quer precisa pode uma tem".split(" "));
const normalizarTermo = (s: string) => /^(?:mudar|mudanca|mudancas|trocar|troca|transicao|transicoes)$/.test(s) ? "transicao" : s.replace(/s$/, "");
const termos = (s: string) => [...new Set((normalizar(s).match(/[a-z]{3,}/g) ?? []).filter(t => !vazio.has(t)).map(normalizarTermo))];

function campo(texto: string, nome: string): string {
  const rotulo = nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return texto.match(new RegExp(`(?:^|\\n)-\\s*(?:\\*\\*)?${rotulo}:(?:\\*\\*)?\\s*([^\\n]*)`, "i"))?.[1]?.trim() ?? "";
}

function limitesDaUnidade(texto: string) {
  const limites: { sha256: string; excerto: string }[] = [];
  for (const match of texto.matchAll(/(?:^|\n)-\s*(?:O que não fazer|Não aplicar quando|Limite profissional):[\s\S]*?(?=\n-\s*[\p{L}][^\n:]{0,70}:|$)/giu)) {
    const limite = match[0].trim();
    limites.push({ sha256: sha(limite), excerto: limite.slice(0, 240) });
  }
  return limites;
}

export function elegibilidadeIdadeWeb(texto: string, idade?: IdadeContextoWeb): "compativel" | "incompativel" | "incerta" {
  if (!idade || idade.precisao === "ausente") return "incerta";
  const rotulo = normalizar(campo(texto, "Idade") || campo(texto, "Faixa etária"));
  if (/\b(?:proposta|incerta|indefinida|nao definida)\b/.test(rotulo)) return "incerta";
  const faixa = rotulo.match(/\b(\d{1,2})\s*(?:a|ate|–|-)\s*(\d{1,2})\s*anos\b/);
  if (!faixa) return "incerta";
  const min = Number(faixa[1]), max = Number(faixa[2]);
  if (idade.precisao === "exata" && idade.valor != null && Number.isFinite(idade.valor) && idade.valor >= 0) return idade.valor >= min && idade.valor <= max ? "compativel" : "incompativel";
  if (idade.minimo == null || idade.maximo == null || !Number.isFinite(idade.minimo) || !Number.isFinite(idade.maximo) || idade.minimo < 0 || idade.minimo > idade.maximo) return "incerta";
  if (idade.maximo < min || idade.minimo > max) return "incompativel";
  return idade.minimo >= min && idade.maximo <= max ? "compativel" : "incerta";
}

export type FonteProjetadaWeb = { chave: string; versao: number; status: string; sha256: string; unidades: string[];
  trechos: { id: string | null; unidade: string | null; sha256: string; excerto?: string; limites: { sha256: string; excerto?: string }[];
    origem: { chave: string; versao: number; status: string };
    idade: "compativel" | "incerta"; criterio: "pistas_quando_consultar" | "dominio_sem_pista_especifica"; correspondencias: number }[] };

/** Projeta documentos já retornados pelo mecanismo existente; nenhuma busca,
 * consulta ou classificação por modelo. Sobreposição lexical só prioriza,
 * nunca prova pertinência/aplicação nem exclui informação incompleta. */
export function projetarFontesWeb(p: { linhas: LinhaFonteWeb[]; chaves: string[]; relato: string; qa: boolean; idade?: IdadeContextoWeb; respiroPertinente?: boolean }) {
  const pista = new Set(termos(p.relato));
  const omitidas: { chave: string; motivo: string }[] = [];
  const candidatas: { linha: LinhaFonteWeb; texto: string; id: string | null; prioridade: number; ordem: number; idade: "compativel" | "incerta"; correspondencias: number }[] = [];
  for (const chave of p.chaves.filter(k => k !== "core")) {
    const linha = p.linhas.find(l => l.chave === chave);
    if (!linha) continue;
    if (chave === "respiro_da_mae" && !(p.respiroPertinente ?? /cansad|esgotad|sem energia|culpa|sobrecarreg|solidao/.test(normalizar(p.relato)))) continue;
    const unidades = /^#{1,6}\s+K-/m.test(linha.conteudo)
      ? linha.conteudo.split(/(?=^#{1,6}\s+K-)/m).filter(t => /^#{1,6}\s+K-/m.test(t))
      : linha.conteudo.split(/(?=^###?\s+)/m).filter(t => t.trim());
    for (const textoOriginal of unidades) {
      const texto = textoOriginal.trim(), id = texto.match(/^#{1,6}\s+(K-[A-Z]+-\d+)/m)?.[1] ?? null;
      if (id && /^K-SEG-0[1-7]$/.test(id)) { omitidas.push({ chave, motivo: `unidade retida ${id}` }); continue; }
      const idade = elegibilidadeIdadeWeb(texto, p.idade);
      if (idade === "incompativel") { omitidas.push({ chave, motivo: `idade comprovadamente incompatível${id ? ` ${id}` : ""}` }); continue; }
      const especial = chave === "crencas" || chave === "respiro_da_mae";
      const quando = campo(texto, "Quando consultar") || campo(texto, "Quando considerar") || campo(texto, "Quando aplicar")
        || (chave === "respiro_da_mae" ? texto.match(/(?:^|\n)\*\*Sinais(?: de que o tema apareceu no relato)?\.\*\*\s*([^\n]+)/i)?.[1] ?? "" : "");
      const correspondencias = termos(quando).filter(t => pista.has(t)).length;
      // Para estes dois documentos, cabeçalhos gerais e temas sem pista não
      // entram por sobra de orçamento. Pista não é prova semântica de aplicação.
      if (especial && !correspondencias) { omitidas.push({ chave, motivo: "sem pista explícita na condição de consulta" }); continue; }
      candidatas.push({ linha, texto, id, prioridade: correspondencias, ordem: candidatas.length, idade, correspondencias });
    }
  }
  // Condições e limites permanecem dentro da mesma unidade, inclusive quando
  // a estratégia exige adaptação ou confirmação. Não há veto por recurso negado.
  candidatas.sort((a, b) => b.prioridade - a.prioridade || a.ordem - b.ordem);
  let saldo = 9000;
  const selecionadas: typeof candidatas = [];
  const vistas = new Set<string>();
  function selecionar(u: typeof candidatas[number]) {
    const identidade = `${u.id ?? u.linha.chave}:${sha(u.texto)}`;
    if (vistas.has(identidade)) { omitidas.push({ chave: u.linha.chave, motivo: `unidade idêntica já projetada${u.id ? ` ${u.id}` : ""}` }); return; }
    if (u.texto.length > saldo) { omitidas.push({ chave: u.linha.chave, motivo: `unidade completa fora do orçamento${u.id ? ` ${u.id}` : ""}` }); return; }
    selecionadas.push(u); vistas.add(identidade); saldo -= u.texto.length;
  }
  // Reserva até uma unidade completa por tema transversal, antes das skills.
  // O teto de 3.000 por documento deixa ao menos 3.000 para repertório da skill
  // se ambos forem recebidos e tiverem pista. Não corta ensinamento dos limites.
  for (const chave of ["crencas", "respiro_da_mae"]) {
    const grupo = candidatas.filter(u => u.linha.chave === chave);
    const escolhida = grupo.find(u => u.texto.length <= 3000);
    if (escolhida) selecionar(escolhida);
    for (const u of grupo.filter(u => u !== escolhida)) omitidas.push({ chave, motivo: u.texto.length > 3000 ? "unidade completa excede reserva transversal" : "uma unidade transversal por turno" });
  }
  for (const u of candidatas) if (!["crencas", "respiro_da_mae"].includes(u.linha.chave)) selecionar(u);
  const fontes: string[] = [], fontesEnviadas: FonteProjetadaWeb[] = [];
  for (const chave of [...new Set(selecionadas.map(u => u.linha.chave))]) {
    const grupo = selecionadas.filter(u => u.linha.chave === chave), l = grupo[0].linha;
    const texto = grupo.map(u => u.texto).join("\n\n");
    fontes.push(`# ${chave} v${l.versao}${l.status === "rascunho" ? " — RASCUNHO QA NÃO PUBLICADO" : ""}\n${texto}`);
    fontesEnviadas.push({ chave, versao: l.versao, status: l.status, sha256: sha(texto), unidades: grupo.flatMap(u => u.id ? [u.id] : []),
      trechos: grupo.map(u => ({ id: u.id, unidade: u.id, sha256: sha(u.texto), ...(p.qa ? { excerto: u.texto.slice(0, 180) } : {}),
        origem: { chave: l.chave, versao: l.versao, status: l.status },
        limites: limitesDaUnidade(u.texto).map(lim => ({ sha256: lim.sha256, ...(p.qa ? { excerto: lim.excerto } : {}) })),
        idade: u.idade, criterio: u.correspondencias ? "pistas_quando_consultar" : "dominio_sem_pista_especifica", correspondencias: u.correspondencias })) });
  }
  return { fontes, fontesEnviadas, omitidas, caracteresFontes: selecionadas.reduce((n, u) => n + u.texto.length, 0) };
}
