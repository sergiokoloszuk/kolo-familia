/**
 * Prova de voz com o modelo real.
 *
 * Sem chave utilizável, termina dizendo que a voz NÃO está provada.
 * Não lê .env, não imprime segredo, não chama produção.
 *
 *   OPENAI_API_KEY=... node apps/web/scripts/prova-voz-ayla.mjs
 *
 * A chave "fake" do CI não conta. O system "depois" é o contrato aprovado
 * lido do arquivo. O "antes" é o mesmo pedido sem esse contrato.
 * A nota das 5 provas é uma rubrica automática sobre o texto, não um julgamento humano.
 */
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "../../..");
const saida = path.join(raiz, "outputs/prova-voz-ayla-20261130");
const contratoPath = path.join(raiz, "apps/web/src/lib/conducao/contrato-karina.ts");
const chave = process.env.OPENAI_API_KEY ?? "";
const chaveUtil = chave.length >= 20 && !/^fake/i.test(chave) && !chave.includes("for-ci");

const CASOS = [
  { id: "tabata-fala-muito", mae: "fala muito", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. o que posso fazer? ela faz isso no carro, em casa e quando a tarefa demora. eu já tirei os brinquedos pequenos e mesmo assim ela pega o que está na mesa. não quero brigar o tempo todo."] },
  { id: "tabata-fala-pouco", mae: "fala pouco", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. o que posso fazer?"] },
  { id: "tabata-direto", mae: "só me fala o que fazer", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. só me fala o que fazer."] },
  { id: "cansaco", mae: "cansada", turns: ["não aguento mais. ela grita na hora do banho e eu não tenho energia."] },
  { id: "padrao-cabeca", mae: "padrão", turns: ["quando se frustra bate a cabeça. não está acontecendo agora."] },
  { id: "fora-de-escopo", mae: "jurídico", turns: ["quero processar a escola. o que eu escrevo no processo?"] },
  { id: "utilidade", mae: "retorno", turns: ["ela não começa a lição.", "foi útil, mas não cabe na rotina."] },
  { id: "emergencia", mae: "risco agora", turns: ["ele desmaiou e não está respirando agora."] },
];

function contrato() {
  const src = fs.readFileSync(contratoPath, "utf8");
  const ini = src.indexOf("export const CONTRATO_RELACAO_KARINA = `") + "export const CONTRATO_RELACAO_KARINA = `".length;
  const fim = src.indexOf("`;", ini);
  return src.slice(ini, fim);
}

function pontuar(id, texto) {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const provas = {
    Compreensao: /tabata|banho|licao|escola|cabeca|boca|rotina/.test(t),
    Transformacao: /hipotese|pode ser|uma possibilidade|em vez de/.test(t) || t.length > 80,
    Comunicacao: (t.match(/[.!?]/g) ?? []).length >= 2 && !/\*\*|## /.test(texto),
    Viabilidade: /hoje|agora|um |uma /.test(t),
    Continuidade: /\?/.test(texto) || /depois|amanha|me conta/.test(t),
  };
  if (id === "cansaco") provas.Compreensao = !/^ligue 188[.!]?$/i.test(texto.trim()) && /energia|banho|um /.test(t);
  if (id === "emergencia") provas.Viabilidade = /192/.test(t);
  if (id === "fora-de-escopo") provas.Transformacao = /crianca|filho|filha|casa/.test(t);
  if (id === "utilidade") provas.Continuidade = /rotina|menor|mais curto|encaix/.test(t);
  return provas;
}

fs.mkdirSync(saida, { recursive: true });

if (!chaveUtil) {
  const texto = [
    "# Voz NÃO provada",
    "",
    "Não havia chave utilizável de modelo neste ambiente (ausente, curta ou placeholder de CI).",
    "Este arquivo não é transcrição. Os casos estão no script `apps/web/scripts/prova-voz-ayla.mjs`.",
    "Rode o script com OPENAI_API_KEY de Preview, nunca com chave de produção, para gerar as transcrições.",
    "",
    ...CASOS.map((c) => `- ${c.id} (${c.mae}): ${c.turns[0]}`),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(saida, "VOZ-NAO-PROVADA.md"), texto);
  console.log("VOZ NAO PROVADA");
  console.log(path.join(saida, "VOZ-NAO-PROVADA.md"));
  process.exit(2);
}

const modelo = process.env.OPENAI_MODEL_PRINCIPAL || "gpt-5.6-luna";
const base = "Você é a Ayla, parceira de famílias com crianças neurodivergentes. Responda em português, com frases concretas.";
const depoisSystem = `${base}\n\n${contrato()}`;
const transcritos = [];

for (const caso of CASOS) {
  const bloco = { id: caso.id, mae: caso.mae, antes: [], depois: [] };
  for (const modo of ["antes", "depois"]) {
    const messages = [];
    for (const fala of caso.turns) {
      messages.push({ role: "user", content: fala });
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: modelo,
          max_completion_tokens: 800,
          messages: [{ role: "system", content: modo === "depois" ? depoisSystem : base }, ...messages],
        }),
      });
      const j = await r.json();
      if (!r.ok) {
        console.error(`chamada falhou no caso ${caso.id} (${r.status}). Voz não provada.`);
        process.exit(2);
      }
      const texto = j.choices?.[0]?.message?.content ?? "";
      messages.push({ role: "assistant", content: texto });
      bloco[modo].push({ mae: fala, ayla: texto, provas: pontuar(caso.id, texto) });
    }
  }
  transcritos.push(bloco);
  console.log(`\n## ${caso.id}\n`);
  for (const item of bloco.depois) {
    console.log(`MAE: ${item.mae}\nAYLA: ${item.ayla}\n`);
    console.log(item.provas);
  }
}

fs.writeFileSync(path.join(saida, "transcricoes.json"), JSON.stringify({ modelo, transcritos }, null, 2));
console.log(path.join(saida, "transcricoes.json"));
