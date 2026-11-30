/**
 * Semeia, só no banco de Preview, o rascunho do Respiro da Mãe.
 * Não cria conteúdo de skill. Skill sem texto continua vazia.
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

const leitura = await fetch(
  `${URL}/rest/v1/ayla_documentos?select=chave,versao,status&chave=eq.respiro_da_mae`,
  { headers },
);
if (!leitura.ok) recusar(`leitura de ayla_documentos falhou (${leitura.status}). Nada foi escrito.`);
const linhas = await leitura.json();
if (linhas.some((l) => l.status === "rascunho" || l.status === "ativo")) {
  console.log("Respiro da Mãe já existe nesse banco. Nada foi sobrescrito.");
  process.exit(0);
}
if (DRY) {
  console.log(`--dry: criaria rascunho respiro_da_mae com ${conteudo.length} caracteres. Não escrevi.`);
  process.exit(0);
}
const versao = linhas.reduce((m, l) => Math.max(m, Number(l.versao) || 0), 0) + 1;
const escrita = await fetch(`${URL}/rest/v1/ayla_documentos`, {
  method: "POST",
  headers: { ...headers, Prefer: "return=minimal" },
  body: JSON.stringify({
    chave: "respiro_da_mae",
    versao,
    status: "rascunho",
    conteudo,
    nota: "RASCUNHO PENDENTE DE APROVAÇÃO DA KARINA. Preview only.",
  }),
});
if (!escrita.ok) recusar(`escrita não confirmada (${escrita.status}).`);
console.log(`Rascunho respiro_da_mae v${versao} gravado. Status rascunho. Produção não injeta.`);
