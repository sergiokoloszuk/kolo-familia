/** A/B somente de leitura: casos sintéticos, mesmo modelo e contexto nos dois braços. */
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "../..");
const anterior = "795c431bbf2e6787c6b2441654e58cf3b66a022f";
const arquivos = [
  "apps/web/src/lib/conducao/diretrizes.ts",
  "apps/web/src/lib/conducao/formas.ts",
];
const ler = (arquivo, base) => base
  ? execFileSync("git", ["show", `${anterior}:${arquivo}`], { cwd: raiz, encoding: "utf8" })
  : readFileSync(resolve(raiz, arquivo), "utf8");
const constante = (fonte, nome) => {
  const inicio = fonte.indexOf(`export const ${nome} = \``);
  if (inicio < 0) throw new Error(`sem ${nome}`);
  const texto = fonte.slice(inicio + `export const ${nome} = \``.length);
  const fim = texto.indexOf("`;\n");
  if (fim < 0) throw new Error(`fim ausente de ${nome}`);
  return texto.slice(0, fim);
};
const system = (base) => [
  constante(ler(arquivos[0], base), "VOZ"),
  constante(ler(arquivos[1], base), "FORMATO_WHATSAPP"),
].join("\n\n");

const casos = [
  {
    id: "varios-assuntos",
    contexto: "Criança de 6 anos, fala frases curtas e aponta quando não acha palavras. A família já contou que antecipar mudanças ajuda. Nenhum risco imediato.",
    fala: "Estou perdida: ela chora para ir à escola, acorda à noite e no fim do dia grita quando peço banho. O que eu faço?",
  },
  {
    id: "pico-emocional",
    contexto: "Criança de 5 anos, não usa fala oral; pede ajuda levando a mão do adulto. No Perfil: avisos curtos antes de interromper ajudam; explicar longamente durante o choro piora. Nenhum risco imediato.",
    fala: "Quando desligamos o desenho ele se joga no chão e chora muito. Fico repetindo que acabou mas parece piorar. Como posso ajudar?",
  },
  {
    id: "continuidade-frustracao",
    contexto: "Adolescente de 12 anos. Na conversa anterior, a Ayla sugeriu ir ao treino só para observar e permitir uma pausa. O responsável tentou ontem. Nenhum risco imediato.",
    fala: "Fiz o combinado: ele foi olhar o treino, mas chorou e pediu para voltar. Acho que fracassamos. Hoje ele não quer nem falar nisso.",
  },
];

const envPath = process.env.KOLO_ENV_FILE ?? resolve(raiz, "apps/web/.env.local");
if (existsSync(envPath)) process.loadEnvFile(envPath);
if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY ausente");

async function gerar(caso, base) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-5.6-luna",
      max_completion_tokens: 1100,
      messages: [
        { role: "system", content: system(base) },
        { role: "user", content: `${caso.contexto}\n\nFala da família: ${caso.fala}` },
      ],
    }),
  });
  const json = await r.json();
  if (!r.ok) throw new Error(`${r.status}: ${json.error?.message ?? "erro"}`);
  return { texto: json.choices?.[0]?.message?.content ?? "", tokens: json.usage?.total_tokens };
}

for (const caso of casos.filter((item) => !process.argv[2] || item.id === process.argv[2])) {
  const [antes, depois] = await Promise.all([gerar(caso, true), gerar(caso, false)]);
  console.log(JSON.stringify({ id: caso.id, fala: caso.fala, antes, depois }));
}
