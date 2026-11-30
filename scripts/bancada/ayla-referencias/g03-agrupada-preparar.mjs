// Validação estrutural e plano offline. Sem env-file, provider ou escritores.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const pasta="outputs/ayla-g03-agrupada-20261123",h=s=>createHash("sha256").update(s).digest("hex"),ler=p=>JSON.parse(readFileSync(p,"utf8"));
assert.ok(!existsSync(`${pasta}/preparacao.json`),"Preservar manifesto anterior; revisão exige novo arquivo");
const corpus=ler(`${pasta}/corpus-congelado.json`),candidato=ler(`${pasta}/candidato.json`);
const centralPath="outputs/ayla-g07-c2-v3-20261123/fontes-congeladas.json",checksPath="outputs/ayla-g07-c2-v3-20261123/verificacao-congelada.json";
const central=ler(centralPath),checks=ler(checksPath);
assert.equal(central.codigoSha256,"fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7");
for(const f of [...central.fontes,...checks.arquivos])assert.equal(h(readFileSync(f.path)),f.sha256,`Freeze divergente: ${f.path}`);
assert.equal(h(JSON.stringify(checks.arquivos)),checks.sha256);
assert.equal(h(JSON.stringify(corpus.conversas)),corpus.corpusSha256);
assert.equal(corpus.conversas.reduce((s,c)=>s+c.turnos.length,0),10);
assert.deepEqual(corpus.conversas.map(c=>[c.id,c.turnos.length]),[["mercado2",2],["mercado4",2],["crise-fila",1],["relato-suficiente",1],["comunicacao",4]]);
const antigo=ler(corpus.origemPrefixos.arquivo);
assert.equal(h(readFileSync(corpus.origemPrefixos.arquivo)),corpus.origemPrefixos.sha256);
for(const c of corpus.conversas){
 const origem=c.prefixoOrigemTurnos.map(id=>antigo.resultados.find(r=>r.id===id));
 assert.ok(origem.every(Boolean));
 assert.deepEqual(c.prefixo,origem.flatMap(r=>[{quem:"mae",texto:r.mensagem},{quem:"ayla",texto:r.texto}]));
}
for(const [conversa,origem] of [["mercado2","mercado-2"],["mercado4","mercado-4"]])assert.equal(corpus.conversas.find(c=>c.id===conversa).turnos[0].fala,antigo.resultados.find(r=>r.id===origem).mensagem);
assert.deepEqual(corpus.conversas.find(c=>c.id==="comunicacao").turnos,antigo.conversas.find(c=>c.id==="comunicacao").turnos);
assert.equal(h(readFileSync(candidato.origem,"utf8").trim()),"e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228");
assert.equal(h(readFileSync(candidato.destino,"utf8").trim()),"937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953");
execFileSync(process.execPath,["--experimental-transform-types","scripts/bancada/ayla-referencias/g03-agrupada-validar-fixtures.mjs"],{stdio:["ignore","pipe","pipe"]});
const bracos=["r2","v3"].map(b=>JSON.parse(execFileSync(process.execPath,["scripts/bancada/ayla-referencias/g03-agrupada-simular.mjs",`--braco=${b}`],{encoding:"utf8"})));
for(const k of ["codigoAtualSha256","recuperadorAtualSha256","corpusSha256","verdadesFixtureSha256","dependenciasSha256"])assert.equal(bracos[0][k],bracos[1][k]);
assert.equal(bracos[0].codigoAtualSha256,central.codigoSha256);assert.equal(bracos[0].fontes,668);
assert.equal(bracos[0].recuperadorAtualSha256,"4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b");
const snapshotPath="tmp/ayla-referencias-snapshot.json",pacotePath="docs/documentos-ayla/referencias-piloto-2026-11-23.json";
assert.equal(h(JSON.stringify(ler(snapshotPath))),antigo.snapshotEditorialSha256);assert.equal(h(readFileSync(pacotePath)),antigo.pacoteSha256);
const scripts=["g03-agrupada-corpus.mjs","g03-agrupada-simular.mjs","g03-agrupada-validar-fixtures.mjs","g03-agrupada-preparar.mjs","g03-c2-fixtures.mjs","casos.mjs","bp-memory.mjs"];
const releaseEsperado={execucaoAutorizada:true,publicacaoAutorizada:false,codigoSha256:central.codigoSha256,recuperadorSha256:bracos[0].recuperadorAtualSha256,corpusSha256:corpus.corpusSha256,cores:{r2:bracos[0].coreSha256,v3:bracos[1].coreSha256},limiteChamadasTotal:40};
const resultado={estado:"PRONTO OFFLINE PARA REVISÃO DO CORPUS; EXECUÇÃO NÃO LIBERADA",criadoEm:new Date().toISOString(),bracos,corpusPath:`${pasta}/corpus-congelado.json`,corpusArquivoSha256:h(readFileSync(`${pasta}/corpus-congelado.json`)),corpusSha256:corpus.corpusSha256,candidatoPath:`${pasta}/candidato.json`,candidatoArquivoSha256:h(readFileSync(`${pasta}/candidato.json`)),centralPath,checksPath,verificacaoCongeladaSha256:checks.sha256,
 snapshots:{editorial:{path:snapshotPath,sha256:h(JSON.stringify(ler(snapshotPath)))},piloto:{path:pacotePath,sha256:h(readFileSync(pacotePath))}},
 scripts:scripts.map(nome=>({path:`scripts/bancada/ayla-referencias/${nome}`,sha256:h(readFileSync(`scripts/bancada/ayla-referencias/${nome}`))})),
 ordem:["r2","v3"],turnosPorBraco:10,requestsPorBraco:20,requestsMaximos:40,chamadasExecutadas:0,envFileCarregado:false,producaoAlterada:false,releaseEsperado,
 limites:["Rubrica é humana; nenhuma avaliação automática por palavras","Perfil estático sintético; sem writers/combinados/feedback persistidos","Canal/contexto vêm do produtor existente; nenhuma capacidade fictícia é adicionada","Prefixos são idênticos; a geração subsequente diverge por braço","Reutiliza biblioteca/recuperador piloto; não aprova procedência/curadoria","Tempos de bancada não medem P95 operacional","Prévia não fecha G03/G08 ou autoriza publicação"]};
writeFileSync(`${pasta}/preparacao.json`,JSON.stringify(resultado,null,2));
let texto="# Corpus proposto — investigação agrupada r2 × v3\n\nPROPOSTA CONGELADA; sem execução/avaliação. 10 turnos por braço; máximo40 requests somente após release root.\n\n";
texto+=`Corpus: ${corpus.corpusSha256}. Prefixos: ${corpus.origemPrefixos.arquivo}, SHA ${corpus.origemPrefixos.sha256}.\n\n`;
for(const c of corpus.conversas){
 texto+=`## ${c.id} — ${c.titulo}\n\nPerfil: ${c.perfil}. Prefixo igual nos braços: ${c.prefixoOrigemTurnos.join(", ")||"vazio"}.\n\n`;
 for(const [i,t]of c.turnos.entries())texto+=`### ${c.id}-${i+1}\n\n**Mãe fictícia:** ${t.fala}\n\nCritérios para revisão humana:\n\n${t.criterios.map(x=>`- ${x}`).join("\n")}\n\n`;
 if(c.prefixo.length){texto+="### Prefixo congelado integral\n\n";for(const p of c.prefixo)texto+=`**${p.quem}:** ${p.texto}\n\n`;}
}
texto+="Nenhuma pergunta/hipótese gerada foi confirmada pela construção das respostas fictícias: elas relatam observações. Comunicação conserva os quatro turnos originais. As continuações reais ainda não foram geradas.\n";
writeFileSync(`${pasta}/CORPUS.md`,texto);console.log(JSON.stringify({manifesto:`${pasta}/preparacao.json`,corpusSha256:corpus.corpusSha256,bracos:bracos.map(b=>({braco:b.braco,core:b.coreSha256})),turnos:10,requestsMaximos:40,chamadasExecutadas:0}));
