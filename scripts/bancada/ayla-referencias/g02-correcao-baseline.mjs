// Congela contraexemplos e controles ANTES da correção. Sem rede/env/produção.
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync,writeFileSync,mkdirSync,existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const root=process.cwd(),src=resolve("apps/web/src");
const depois=process.argv.includes("--depois");
const baselinePath=resolve("outputs/g02-correcao-20261123/baseline.json");
const out=resolve(`outputs/g02-correcao-20261123/${depois?"depois":"baseline"}.json`);
if(!depois&&existsSync(out))throw new Error("Baseline já congelado; não sobrescrever após correção.");
registerHooks({resolve(spec,ctx,next){if(spec.startsWith("@/"))return next(pathToFileURL(resolve(src,`${spec.slice(2)}.ts`)).href,ctx);if(spec.startsWith(".")&&!/\.[a-z]+$/.test(spec))return next(`${spec}.ts`,ctx);return next(spec,ctx);}});
globalThis.fetch=async()=>{throw new Error("Rede proibida neste baseline");};
const {classificarInteresses}=await import(pathToFileURL(resolve(src,"lib/ayla/memoria-temporal.ts")).href);
const {classificarFeedbackRotina,instrucaoDeAjuste}=await import(pathToFileURL(resolve(src,"lib/ayla/rotina-feedback.ts")).href);
const agora=new Date("2026-11-23T14:00:00Z");
const casosInteresses=[
  {id:"afirmacao_atual",fala:"Agora ela gosta de trens.",atualEsperado:["trens"]},
  {id:"hipotese_e_fato_na_mesma_fala",fala:"Talvez ela goste de dinossauros, mas agora prefere trens.",atualEsperado:["trens"]},
  {id:"passado_e_agora",fala:"Antes gostava de dinossauros; agora gosta de trens.",atualEsperado:["trens"]},
  {id:"retirada_nao_apaga_novidade",fala:"Não gosta mais de dinossauros, agora adora trens.",atualEsperado:["trens"]},
  {id:"pergunta_nao_e_interesse",fala:"Será que ela gosta de dinossauros?",atualEsperado:[]},
  {id:"negacao_direta",fala:"Ela não gosta de dinossauros.",atualEsperado:[]},
  {id:"sugestao_de_terceiro",fala:"A terapeuta sugeriu dinossauros; não sabemos se ela gosta.",atualEsperado:[]},
  {id:"relato_contextual_positivo",fala:"Ela pediu o livro de dinossauros de novo hoje.",atualEsperado:["dinossauros"]},
].map(c=>({...c,observado:classificarInteresses({interesses:["dinossauros","trens"],mencoes:[{texto:c.fala,created_at:agora.toISOString(),membro_atipico_id:"mila"}],membroId:"mila",perfilCriadoEm:"2026-01-01T00:00:00Z",agora})}));
const casosFeedback=[
  {id:"nao_testou",fala:"Ainda não testei os cartões.",resultadoEsperado:"nao_testou"},
  {id:"fala_da_ayla_nao_e_tentativa",fala:"Você falou que ajudou, mas eu ainda não testei os cartões.",resultadoEsperado:"nao_testou"},
  {id:"pergunta_nao_e_resultado",fala:"Você acha que funcionou?",resultadoEsperado:null},
  {id:"positivo_com_tentativa",fala:"Ela usou ontem e ajudou.",resultadoEsperado:"funcionou"},
  {id:"negativo_direto",fala:"Não funcionou na fila.",resultadoEsperado:"nao_funcionou"},
  {id:"recusa_nao_e_resultado",fala:"Não quero usar os cartões.",resultadoEsperado:null},
  {id:"negar_mudanca_preserva_sucesso",fala:"Não quero mudar a rotina, ela ajudou.",resultadoEsperado:"funcionou"},
].map(c=>{const observado=classificarFeedbackRotina(c.fala);return {...c,observado,instrucao:observado?instrucaoDeAjuste(observado):null};});
const paths=["apps/web/src/lib/ayla/memoria-temporal.ts","apps/web/src/lib/ayla/rotina-feedback.ts"];
const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),hash=b=>createHash("sha256").update(b).digest("hex");
const fontes=paths.map(path=>{const local=hash(readFileSync(path)),head=hash(execFileSync("git",["show",`${sha}:${path}`]));return {path,localSha256:local,headSha256:head,igualAoHead:local===head};});
const comparacao=depois?(()=>{
  const baseline=JSON.parse(readFileSync(baselinePath,"utf8"));
  const interesses=casosInteresses.map(c=>({id:c.id,esperado:c.atualEsperado,antes:baseline.casosInteresses.find(b=>b.id===c.id)?.observado.recentes,depois:c.observado.recentes,passou:JSON.stringify(c.observado.recentes)===JSON.stringify(c.atualEsperado)}));
  const feedback=casosFeedback.map(c=>({id:c.id,esperado:c.resultadoEsperado,antes:baseline.casosFeedback.find(b=>b.id===c.id)?.observado?.resultado??null,depois:c.observado?.resultado??null,passou:(c.observado?.resultado??null)===c.resultadoEsperado}));
  return {baselineSha256:hash(readFileSync(baselinePath)),interesses,feedback,total:interesses.length+feedback.length,passados:[...interesses,...feedback].filter(c=>c.passou).length};
})():undefined;
const resultado={criadoEm:new Date().toISOString(),escopo:depois?"comparação local C1; não fecha G02 nem comprova produção":"baseline local de componentes; expectativas são contrato de aceitação proposto, não correção implementada",sha,fontes,casosInteresses,casosFeedback,comparacao};
mkdirSync(resolve("outputs/g02-correcao-20261123"),{recursive:true});writeFileSync(out,JSON.stringify(resultado,null,2));
console.log(JSON.stringify({arquivo:out,casosInteresses:casosInteresses.length,casosFeedback:casosFeedback.length,fontesIguaisAoHead:fontes.every(f=>f.igualAoHead),comparacao}));
if(comparacao&&comparacao.passados!==comparacao.total)process.exitCode=1;
