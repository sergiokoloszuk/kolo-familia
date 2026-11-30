// Reproduz uma lacuna existente, com dados fictícios. Não corrige o produto.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
registerHooks({ resolve(spec, ctx, next) {
  if (spec.startsWith("@/")) return next(pathToFileURL(resolve(root, "apps/web/src", `${spec.slice(2)}.ts`)).href, ctx);
  if (spec.startsWith(".") && !/\.[a-z]+$/.test(spec)) return next(`${spec}.ts`, ctx);
  return next(spec, ctx);
} });
globalThis.fetch = async () => { throw new Error("Rede proibida"); };
const { montarContextoBase, desafiosAtuais } = await import(pathToFileURL(resolve(root, "apps/web/src/lib/ayla/experimental-contexto.ts")).href);
const perfilVivo = { categorias_extras: { comunicacao: { texto: "Usa somente palavras soltas", atualizado_em: "2026-01-01T12:00:00Z" } } };
const desafios = desafiosAtuais(perfilVivo, 20, ["comunicacao"]);
const contexto = montarContextoBase({ nomeResponsavel: "Ana", membro: { nome: "Mila", data_nascimento: "2022-06-10", diagnosticos_formais: [], genero: "feminino" }, perfilVivo, skills: ["comunicacao"] });
const prova = { ambiente: "reprodução local; dado fictício; nenhuma escrita", perfilVivo, desafios, contexto,
  perdeuMarcaTemporal: desafios.some(d => d.includes("informação antiga")) && !contexto.bloco.includes("informação antiga"),
  fonteSha256: (await import("node:crypto")).createHash("sha256").update(readFileSync(resolve(root, "apps/web/src/lib/ayla/experimental-contexto.ts"))).digest("hex"),
};
writeFileSync(resolve(root, "outputs/ayla-referencias-piloto/tempo-perfil.json"), JSON.stringify(prova, null, 2));
console.log(JSON.stringify({ perdeuMarcaTemporal: prova.perdeuMarcaTemporal, desafios, bloco: contexto.bloco }));
