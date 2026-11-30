/** Leitura determinística do formatador do SHA de referência. Sem rede/I/O de escrita. */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { avaliarFormato } from "./aceite-formato.mjs";

const root = process.env.AYLA_BASELINE_SOURCE;
const sha = process.env.AYLA_BASELINE_SHA;
if (!root || !sha) throw new Error("Defina AYLA_BASELINE_SOURCE e AYLA_BASELINE_SHA");
const actual = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (actual !== sha) throw new Error(`SHA diferente: ${actual}`);
if (execFileSync("git", ["-C", root, "status", "--porcelain", "--", "apps/web/src"], { encoding: "utf8" }).trim()) throw new Error("Módulos do baseline modificados");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)
      && context.parentURL?.includes("/apps/web/src/")) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const source = (name) => import(pathToFileURL(resolve(root, "apps/web/src/lib/ayla", name)).href);
const [{ paraWhatsApp, sintaxeCruaWhatsApp }, { dividirEmBolhas }] = await Promise.all([
  source("apresentacao.ts"), source("bolhas.ts"),
]);

const fixtures = [
  {
    id: "F1-tres-brincadeiras",
    umaBolha: true,
    bruto: "**Três brincadeiras para pedir ajuda** 💛\n\n• **Pote surpresa:** Você diz ‘Ajuda?’; ela aponta; você abre.\n\n• **Bolhas que voltam:** Ela escolhe; você responde ao gesto.\n\n• **Cozinha em dupla:** Um pede, o outro ajuda.",
  },
  {
    id: "F2-crencas",
    umaBolha: true,
    bruto: "**Quando ajudar parece atrapalhar** 💛\n\n**O que pode pesar para você**\n• Você quer ampliar a comunicação.\n\n**O que Lia já mostra**\n• Ela pede com gestos.\n\n**Outra forma de olhar**\n• Ser compreendida abre espaço para participar.\n\n**Frase para falar**\n• ‘Eu entendi; vamos abrir juntas.’\n\n**Estratégia prática**\n• Fazer uma pausa breve, sem exigir a palavra.\n\nIsso faz sentido para você? Isso te ajuda?",
  },
  {
    id: "F3-fala-partida",
    umaBolha: true,
    bruto: "**Pote surpresa**\n\nVocê diz: **‘Ah, ajuda!\n\nVamos tentar juntas.’** Ela pode apontar, e a ajuda vem.",
  },
  {
    id: "F4-historia-titulo-colado",
    umaBolha: false,
    bruto: "**Lia chega à escola** Lia segura a mão da mãe.\n\nDepois encontra alguém para pedir ajuda.",
  },
  {
    id: "F5-choro-pergunta-orfa",
    umaBolha: true,
    bruto: "**Estou aqui com vocês**\n\nFique perto de Lia e fale com calma.\n\nO que aconteceu antes de ela começar a chorar?",
  },
];

const report = fixtures.map(({ id, bruto, umaBolha }) => {
  const normalizado = paraWhatsApp(bruto);
  const bolhas = dividirEmBolhas(normalizado);
  const segundaPassagemIgual = bolhas.every((b) => paraWhatsApp(b) === b);
  const sintaxeCrua = bolhas.flatMap((b) => sintaxeCruaWhatsApp(b).map((s) => s.sintaxe));
  const primeiraLinha = bolhas[0]?.split("\n")[0] ?? "";
  const tituloColado = id === "F4-historia-titulo-colado"
    && /^\*[^*]+\*\s+\p{L}/u.test(primeiraLinha);
  return {
    id,
    sha: actual,
    bolhas: bolhas.length,
    esperadoUmaBolha: umaBolha,
    falhaUmaBolha: umaBolha && bolhas.length !== 1,
    sintaxeCrua,
    segundaPassagemIgual,
    tituloColado,
  };
});
if (process.argv.includes("--aceitacao")) {
  const aceite = avaliarFormato(report, actual);
  process.stdout.write(`${JSON.stringify({ observadoEm: new Date().toISOString(), resultados: report, aceite }, null, 2)}\n`);
  process.exitCode = aceite.veredito === "PASSOU" ? 0 : 1;
} else {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}
