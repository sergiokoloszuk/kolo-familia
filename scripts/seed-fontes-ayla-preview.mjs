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

const DRY = process.argv.includes("--dry");
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const ALVO = process.env.AYLA_SEED_ALVO ?? "";

function recusar(motivo) {
  console.error(`seed de fontes não rodou: ${motivo}`);
  process.exit(2);
}

if (ALVO !== "preview") recusar("defina AYLA_SEED_ALVO=preview. Sem isso, nada é escrito.");
if (!URL || !KEY) recusar("faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente. O script não lê .env.local.");
if (/kolofamilia\.com\.br|prod|production/i.test(URL) && !/preview/i.test(URL)) {
  recusar("a URL não parece banco de Preview.");
}
if (URL.includes("app.kolofamilia.com.br")) recusar("nada contra o domínio de produção.");

const arquivo = path.resolve(import.meta.dirname, "../docs/ayla/respiro-da-mae-RASCUNHO-PENDENTE.md");
const inteiro = fs.readFileSync(arquivo, "utf8");
const parteC = inteiro.split("# Parte C")[1]?.split("# Parte D")[0] ?? "";
const conteudo = [
  "RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA. Não publicar.",
  "Nome provisório: Respiro da Mãe. Uma sabedoria por vez, só se o relato pedir, sem citar autor como palestra.",
  parteC.trim().slice(0, 3500),
].join("\n\n");

const headers = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "content-type": "application/json",
};

const pedidos = [{ chave: "respiro_da_mae", conteudo, nota: "RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA. Preview only." }];
const pasta = path.resolve(import.meta.dirname, "../docs/ayla/skills");
for (const nome of fs.readdirSync(pasta)) {
  if (!nome.endsWith(".md") || nome === "INDICE.md") continue;
  const texto = fs.readFileSync(path.join(pasta, nome), "utf8");
  if (!texto.includes("PENDENTE-APROVACAO-KARINA")) recusar(`${nome} sem a marca de pendência. Nada foi escrito.`);
  pedidos.push({
    chave: `skill:${nome.slice(0, -3)}`,
    conteudo: texto,
    nota: "PENDENTE-APROVACAO-KARINA. Rascunho de Preview. Não ativar.",
  });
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
  console.log(`Rascunho ${pedido.chave} v${versao} gravado. Não está ativo.`);
}

for (const pedido of pedidos) await garantirRascunho(pedido);
