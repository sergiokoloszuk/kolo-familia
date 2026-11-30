// Diagnóstico puro do SHA declarado pelo health. Não executa código local modificado.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const root = process.cwd(), out = resolve("outputs/ayla-g00-20261123");
const coleta = JSON.parse(readFileSync(resolve(out,"coleta.json"),"utf8"));
const sha = coleta.health.find(h=>h.deploy?.commit)?.deploy.commit;
assert.match(sha,/^[a-f0-9]{40}$/);
const lerHead = path => execFileSync("git",["show",`${sha}:${path}`],{encoding:"utf8",maxBuffer:8*1024*1024});
const hash = texto => createHash("sha256").update(texto).digest("hex");
const arquivos = [
  "apps/web/src/lib/ayla/experimental-contexto.ts", "apps/web/src/lib/ayla/pronomes.ts", "apps/web/src/lib/ayla/crianca-nome.ts",
  "apps/web/src/lib/idade.ts", "apps/web/src/lib/ayla/extrator-escrita.ts", "apps/web/src/lib/ayla/memoria-temporal.ts",
  "apps/web/src/lib/kolo-vivo/campos.ts", "apps/web/src/lib/kolo-vivo/subcampos.ts",
];
const temporario = resolve("tmp/g00-head");
for (const arq of arquivos) { const alvo=resolve(temporario,arq); mkdirSync(dirname(alvo),{recursive:true}); writeFileSync(alvo,lerHead(arq)); }
registerHooks({resolve(spec,ctx,next){
  if(spec.startsWith("@/")) return next(pathToFileURL(resolve(temporario,"apps/web/src",`${spec.slice(2)}.ts`)).href,ctx);
  if(spec.startsWith(".")&&!/\.[a-z]+$/.test(spec)) return next(`${spec}.ts`,ctx);
  return next(spec,ctx);
}});
globalThis.fetch = async () => { throw new Error("Rede proibida no diagnóstico de memória"); };
const carregar = path => import(pathToFileURL(resolve(temporario,"apps/web/src",path)).href);
const [{montarContextoBase,desafiosAtuais,pareceInformacao},{planejarEscritaDeFatos},{classificarInteresses}] = await Promise.all([
  carregar("lib/ayla/experimental-contexto.ts"),carregar("lib/ayla/extrator-escrita.ts"),carregar("lib/ayla/memoria-temporal.ts"),
]);
const perfil = { categorias_extras: { comunicacao: { texto: "Usa palavras soltas", atualizado_em: "2026-01-01T12:00:00Z" } } };
const contexto = montarContextoBase({nomeResponsavel:"Ana",membro:{nome:"Mila",data_nascimento:"2022-06-10",diagnosticos_formais:[],genero:"feminino"},perfilVivo:perfil,skills:["comunicacao"]});
const escrita = planejarEscritaDeFatos([{campo:"gostos",subcampo:"hiperfocos",texto:"animais",operacao:"adicionar"}],{gostos:"Paixões do momento: trens"});
const interesses = classificarInteresses({interesses:["Copa","Animais"],mencoes:[],membroId:"ficticio",perfilCriadoEm:"2026-01-01T00:00:00Z",preferenciasAtualizadasEm:new Date().toISOString()});
const experimental = lerHead("apps/web/src/lib/ayla/experimental.ts");
assert.ok(experimental.includes("pareceInformacao(nomeResponsavelBruto)"));
const resultado = {sha,ambiente:"execução local de funções extraídas do commit declarado pelo health; dados fictícios; zero rede; não comprova incidência em produção",casos:{
  nomeCurto:{entrada:"Li",aceitoPeloFiltroGenerico:pareceInformacao("Li"),etapa:"montarContexto de experimental.ts aplica o filtro ao nome do responsável"},
  temporalidade:{perfil,antesDaSerializacao:desafiosAtuais(perfil,20,["comunicacao"]),pedidoContexto:contexto.bloco,perdeuMarca:!contexto.bloco.includes("informação antiga")},
  listaAdicional:{antes:"Paixões do momento: trens",proposta:"adicionar animais",depois:escrita.escritas[0].texto,perdeuAnterior:!escrita.escritas[0].texto.includes("trens")},
  recenciaGlobal:{recentes:interesses.recentes,limite:"A data geral de preferências confirma a lista inteira; não distingue a novidade de cada item."},
}};
assert.equal(resultado.casos.nomeCurto.aceitoPeloFiltroGenerico, false);
assert.equal(resultado.casos.temporalidade.perdeuMarca, true);
assert.equal(resultado.casos.listaAdicional.perdeuAnterior, true);
assert.deepEqual(resultado.casos.recenciaGlobal.recentes, ["Copa", "Animais"]);
writeFileSync(resolve(out,"diagnostico-memoria-head.json"),JSON.stringify(resultado,null,2));
const rastrear = ["apps/web/src/app/api/health/route.ts","apps/web/src/app/api/ayla/webhook/route.ts","apps/web/src/app/api/conversar/stream/route.ts",
  "apps/web/src/lib/supabase/server.ts","apps/web/src/lib/ayla/orchestrator.ts","apps/web/src/lib/ayla/experimental.ts","apps/web/src/lib/ayla/documentos.ts",
  "apps/web/src/lib/ayla/experimental-prompt.ts","apps/web/src/lib/ayla/experimental-foco.ts","apps/web/src/lib/ayla/experimental-memoria.ts",
  "apps/web/src/lib/ia/engine.ts","apps/web/src/lib/ia/context.ts","apps/web/src/lib/ia/prompt.ts","apps/web/src/lib/ia/router.ts","apps/web/src/lib/ia/provider.ts",
  "apps/web/src/lib/conducao/diretrizes.ts","apps/web/src/lib/conducao/dna-especialistas.ts","apps/web/src/lib/conducao/piloto.ts",
  "apps/web/src/lib/conhecimento/recuperar.ts","apps/web/src/lib/conhecimento/aderencia.ts","apps/web/src/lib/conhecimento/rastro.ts",
  "apps/web/src/lib/bia/contexto-ayla.ts","apps/web/src/lib/bia/flag.ts","apps/web/src/lib/bia/retriever.ts",...arquivos];
const manifesto = {sha,criterio:"Fontes obtidas do Git nesse SHA. A correspondência com runtime depende das provas de implantação; não é captura do pedido real de uma família.",arquivos:[...new Set(rastrear)].map(path=>({path,sha256:hash(lerHead(path))})),diffFuncionalLocalSha256:hash(execFileSync("git",["diff","HEAD","--","apps/web/src"],{encoding:"utf8"}))};
writeFileSync(resolve(out,"manifesto-fontes.json"),JSON.stringify(manifesto,null,2));
console.log(JSON.stringify({sha,casos:resultado.casos,fontes:manifesto.arquivos.length,diffLocal:manifesto.diffFuncionalLocalSha256}));
