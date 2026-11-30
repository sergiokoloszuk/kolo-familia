/**
 * Semeia, só no banco de Preview, rascunhos: Respiro da Mãe e as skills
 * montadas em docs/ayla/skills. Não ativa nada. Não sobrescreve rascunho
 * nem ativo já existente.
 *
 * Recusa produção, recusa ler .env.local e não imprime chave.
 *
 *   AYLA_SEED_ALVO=preview \
 *   NEXT_PUBLIC_SUPABASE_URL=... \
 *   SUPABASE_SERVICE_ROLE_KEY=... \
 *   node scripts/seed-fontes-ayla-preview.mjs [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const DRY = process.argv.includes("--dry");
const PREPARAR_SQL = process.argv.includes("--preparar-sql");
const QA_ORIGIN = "https://bufljbmabfknzynvgoti.supabase.co";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const ALVO = process.env.AYLA_SEED_ALVO ?? "";

function recusar(motivo) {
  console.error(`seed de fontes não rodou: ${motivo}`);
  process.exit(2);
}

if (ALVO !== "preview") recusar("defina AYLA_SEED_ALVO=preview. Sem isso, nada é escrito.");
if (!PREPARAR_SQL && (!URL || !KEY)) recusar("faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente. O script não lê .env.local.");
if ((!PREPARAR_SQL || URL) && URL.replace(/\/$/, "") !== QA_ORIGIN) recusar("somente o identificador QA bufljbmabfknzynvgoti é autorizado; nada foi escrito.");
const hash = texto => createHash("sha256").update(texto, "utf8").digest("hex");
const excluidas = [];
function semUnidadesRetidas(texto, nome) {
  return texto.split(/(?=^### K-[A-Z]+-\d+\b|^##\s)/m).filter(parte => {
    const id = parte.match(/^### (K-SEG-0[1-7])\b/)?.[1];
    if (id) { excluidas.push({ arquivo: nome, unidade: id }); return false; }
    return true;
  }).join("");
}

const arquivo = path.resolve(import.meta.dirname, "../docs/ayla/respiro-da-mae-RASCUNHO-PENDENTE.md");
const inteiro = fs.readFileSync(arquivo, "utf8");
const parteC = inteiro.split("# Parte C")[1]?.split("# Parte D")[0] ?? "";
const parteCSegura = parteC.split(/\r?\n/).filter(linha => !/^7\.\s/.test(linha)).join("\n");
const trechosRetidos = [{ arquivo: "docs/ayla/respiro-da-mae-RASCUNHO-PENDENTE.md", secao: "Parte C, item 7",
  motivo: "Encaminhamento amplo por sofrimento persistente/desespero sem atualidade. Removido da projeção QA; vale a regra vigente do Core." }];
const conteudo = [
  "RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA. Não publicar.",
  "Nome provisório: Respiro da Mãe. Uma sabedoria por vez, só se o relato pedir, sem citar autor como palestra.",
  parteCSegura.trim().slice(0, 3500),
].join("\n\n");

const headers = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "content-type": "application/json",
};

const pedidos = [{ chave: "respiro_da_mae", conteudo, nota: "RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA. Preview only.",
  origem: "docs/ayla/respiro-da-mae-RASCUNHO-PENDENTE.md", sha256Original: hash(inteiro) }];
const pasta = path.resolve(import.meta.dirname, "../docs/ayla/skills");
for (const nome of fs.readdirSync(pasta)) {
  if (!nome.endsWith(".md") || nome === "INDICE.md") continue;
  const texto = fs.readFileSync(path.join(pasta, nome), "utf8");
  if (!texto.includes("PENDENTE-APROVACAO-KARINA")) recusar(`${nome} sem a marca de pendência. Nada foi escrito.`);
  pedidos.push({
    chave: `skill:${nome.slice(0, -3)}`,
    conteudo: semUnidadesRetidas(texto, nome),
    nota: "PENDENTE-APROVACAO-KARINA. Rascunho de Preview. Não ativar.",
    origem: `docs/ayla/skills/${nome}`,
    sha256Original: hash(texto),
  });
}

if (PREPARAR_SQL) {
  const pastaSaida = path.resolve(import.meta.dirname, "../outputs/ayla-pr174-prova-20261130");
  fs.mkdirSync(pastaSaida, { recursive: true });
  const literal = s => `'${s.replaceAll("'", "''")}'`;
  const valores = pedidos.map(p => `(${literal(p.chave)}, ${literal(p.conteudo)}, ${literal(p.nota)})`).join(",\n");
  const sql = `-- SOMENTE projeto QA bufljbmabfknzynvgoti; conferir o identificador na UI antes de executar.\n-- Este arquivo não é migration. Não executar em Production. Não sobrescreve ativos ou rascunhos.\nWITH pedidos(chave, conteudo, nota) AS (VALUES\n${valores}\n)\nINSERT INTO public.ayla_documentos (chave, conteudo, nota, versao, status)\nSELECT p.chave,p.conteudo,p.nota,coalesce((SELECT max(d.versao) FROM public.ayla_documentos d WHERE d.chave=p.chave),0)+1,'rascunho'\nFROM pedidos p WHERE NOT EXISTS(SELECT 1 FROM public.ayla_documentos d WHERE d.chave=p.chave AND d.status IN ('ativo','rascunho'))\nRETURNING chave,versao,status,encode(sha256(convert_to(conteudo,'UTF8')),'hex') AS sha256;\n`;
  fs.writeFileSync(path.join(pastaSaida, "SEED-QA.local.sql"), sql);
  const manifesto = { projeto: "bufljbmabfknzynvgoti", modo: "PREPARADO; NÃO EXECUTADO", migration: false,
    limite: "O SQL requer conferência do projeto na UI; o cliente HTTP deste script aceita apenas o host QA exato.",
    documentos: pedidos.map(p => ({ chave: p.chave, origem: p.origem, sha256Original: p.sha256Original,
      caracteres: p.conteudo.length, sha256: hash(p.conteudo), status: "rascunho" })),
    unidadesRetidasRemovidas: excluidas, trechosRetidosRemovidos: trechosRetidos,
    notaSobreIndices: "IDs retidos podem permanecer nos índices de proveniência. Não correspondem a seções habilitadas nem provam conteúdo enviado.",
    faltantes: ["crencas e brincadeiras como documentos próprios não constam deste seed", "catálogo de 13 skills ativas não é semeado por este script"] };
  fs.writeFileSync(path.join(pastaSaida, "SEED-MANIFESTO.json"), JSON.stringify(manifesto, null, 2));
  console.log(`Preparados ${pedidos.length} rascunhos QA, ${excluidas.length} seções retidas removidas; nenhuma consulta ou escrita no banco.`);
  process.exit(0);
}

async function garantirRascunho(pedido) {
  const leitura = await fetch(
    `${URL}/rest/v1/ayla_documentos?select=chave,versao,status&chave=eq.${encodeURIComponent(pedido.chave)}`,
    { headers },
  );
  if (!leitura.ok) recusar(`leitura de ${pedido.chave} falhou (${leitura.status}). Nada mais foi escrito.`);
  const linhas = await leitura.json();
  if (linhas.some((l) => l.status === "rascunho" || l.status === "ativo")) {
    console.log(`${pedido.chave}: já existe. Nada foi sobrescrito.`);
    return;
  }
  if (DRY) {
    console.log(`--dry: criaria rascunho ${pedido.chave} com ${pedido.conteudo.length} caracteres.`);
    return;
  }
  const versao = linhas.reduce((m, l) => Math.max(m, Number(l.versao) || 0), 0) + 1;
  const escrita = await fetch(`${URL}/rest/v1/ayla_documentos`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      chave: pedido.chave,
      versao,
      status: "rascunho",
      conteudo: pedido.conteudo,
      nota: pedido.nota,
    }),
  });
  if (!escrita.ok) recusar(`escrita de ${pedido.chave} não confirmada (${escrita.status}).`);
  const conferencia = await fetch(
    `${URL}/rest/v1/ayla_documentos?select=conteudo,status&chave=eq.${encodeURIComponent(pedido.chave)}&versao=eq.${versao}`,
    { headers },
  );
  if (!conferencia.ok) recusar(`releitura de ${pedido.chave} não confirmada (${conferencia.status}); não declarar sucesso.`);
  const gravadas = await conferencia.json();
  if (gravadas.length !== 1 || gravadas[0].status !== "rascunho" || hash(String(gravadas[0].conteudo ?? "")) !== hash(pedido.conteudo)) {
    recusar(`conteúdo de ${pedido.chave} não confere após a escrita; interrompido sem sobrescrever.`);
  }
  console.log(`Rascunho ${pedido.chave} v${versao} gravado. Não está ativo.`);
}

for (const pedido of pedidos) await garantirRascunho(pedido);
