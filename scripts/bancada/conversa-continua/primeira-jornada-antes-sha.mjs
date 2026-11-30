/**
 * Primeira jornada determinística do SHA servido, com família inteiramente
 * fictícia. Sem banco, modelo, envio ou escrita. Não executa o orquestrador.
 */
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.env.AYLA_BASELINE_SOURCE;
const sha = process.env.AYLA_BASELINE_SHA;
if (!root || !sha) throw new Error("Defina AYLA_BASELINE_SOURCE e AYLA_BASELINE_SHA");
const actual = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
if (actual !== sha) throw new Error(`SHA diferente: ${actual}`);

const sourceWeb = resolve(root, "apps/web");
const depParentURL = pathToFileURL(resolve(process.cwd(), "apps/web/src/ayla-baseline-deps.ts")).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(pathToFileURL(resolve(sourceWeb, "src", `${specifier.slice(2)}.ts`)).href, context);
    }
    if (["next/headers", "next/cache", "server-only"].includes(specifier)) {
      return {
        url: "data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};",
        shortCircuit: true,
      };
    }
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)
      && context.parentURL?.includes("/apps/web/src/")) {
      return nextResolve(`${specifier}.ts`, context);
    }
    if (!specifier.startsWith(".") && !specifier.startsWith("node:")
      && !specifier.startsWith("data:") && !specifier.startsWith("file:")) {
      return nextResolve(specifier, { ...context, parentURL: depParentURL });
    }
    return nextResolve(specifier, context);
  },
});

const source = (path) => import(pathToFileURL(resolve(sourceWeb, "src", path)).href);
const [
  { templateBoasVindasComDesafio },
  { montarMenuTemas, textoDoMenu, lerMenuDoTexto, interpretarEscolha },
  { paraWhatsApp },
  { dividirEmBolhas },
] = await Promise.all([
  source("lib/ayla/messageTemplates.ts"),
  source("lib/conducao/entrada-guiada.ts"),
  source("lib/ayla/apresentacao.ts"),
  source("lib/ayla/bolhas.ts"),
]);

const temas = ["emocional", "autonomia", "sono"];
const parametros = {
  nomeMae: "Ana",
  nomeMembro: "Gabriel",
  genero: "masculino",
  desafios: temas,
};
const preparar = (texto) => {
  const normalizado = paraWhatsApp(texto);
  return { bruto: texto, normalizado, bolhas: dividirEmBolhas(normalizado) };
};
const menu = montarMenuTemas(temas);
const menuTexto = textoDoMenu({ menu, nomeMae: "Ana", nomeCrianca: "Gabriel" });
const opcoesEnviadas = lerMenuDoTexto(menuTexto);

process.stdout.write(`${JSON.stringify({
  sha: actual,
  fixture: { pessoa: "Ana", membro: "Gabriel", temas },
  limite: "templates e parser puros; não é processInbound nem WhatsApp",
  boasVindasSemVideo: preparar(templateBoasVindasComDesafio({ ...parametros, linkGuia: null })),
  boasVindasComVideo: preparar(templateBoasVindasComDesafio({
    ...parametros,
    linkGuia: "https://www.tella.tv/video/como-usar-a-kolo-familia-guia-completo-gy18",
  })),
  entradaGuiadaAposOi: preparar(menuTexto),
  escolhaNumero1NoMenuAntigo: interpretarEscolha("1", opcoesEnviadas),
  escolhaNomeDoTemaNoParserNumerico: interpretarEscolha("Emoções", opcoesEnviadas),
}, null, 2)}\n`);
