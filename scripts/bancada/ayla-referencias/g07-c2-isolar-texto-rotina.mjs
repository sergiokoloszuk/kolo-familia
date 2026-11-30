// Corrige a fronteira client/server reproduzida pelo build, sem mudar os helpers.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const path="apps/web/src/lib/ludico/interesses.ts", destino="apps/web/src/lib/ludico/texto-rotina.ts";
const antes=readFileSync(path,"utf8"), inicio=antes.indexOf('/**\n * O TEXTO QUE A MÃE ESCREVEU VIRA PASSOS.');
assert.ok(inicio>0);assert.ok(!existsSync(destino));
const puro=antes.slice(inicio);assert.ok(puro.includes("export function passosDoTexto")&&puro.includes("export function nomeAPartirDosPassos"));
writeFileSync(destino,puro);writeFileSync(path,antes.slice(0,inicio)+'export { passosDoTexto, nomeAPartirDosPassos } from "./texto-rotina";\n');
const form="apps/web/src/app/(app)/ludico/rotinas/criar-rotina-visual.tsx", conteudo=readFileSync(form,"utf8");
assert.ok(conteudo.includes('import { passosDoTexto } from "@/lib/ludico/interesses";'));
writeFileSync(form,conteudo.replace('import { passosDoTexto } from "@/lib/ludico/interesses";','import { passosDoTexto } from "@/lib/ludico/texto-rotina";'));
console.log("Helpers puros movidos sem alteração; cliente não importa o leitor de banco.");
