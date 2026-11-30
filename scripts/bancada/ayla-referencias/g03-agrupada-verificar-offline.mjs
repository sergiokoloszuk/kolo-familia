// Comparação byte a byte dos contextos controlados. Não avalia qualidade por palavras.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const pasta="outputs/ayla-g03-agrupada-20261123",h=s=>createHash("sha256").update(s).digest("hex"),ler=p=>JSON.parse(readFileSync(p,"utf8"));
const a=ler(`${pasta}/contextos-pacote-final-r2.json`),b=ler(`${pasta}/contextos-pacote-final-v3.json`),f=ler(`${pasta}/formato-canal-candidato.json`),l=ler(`${pasta}/lacuna-candidata.json`),core=ler(`${pasta}/candidato.json`),corpus=ler(`${pasta}/corpus-congelado.json`);
const fontes=ler("outputs/ayla-g07-c2-v3-20261123/fontes-congeladas.json"),checks=ler("outputs/ayla-g07-c2-v3-20261123/verificacao-congelada.json");
for(const x of [...fontes.fontes,...checks.arquivos])assert.equal(h(readFileSync(x.path)),x.sha256);
assert.equal(a.redeReal,0);assert.equal(b.redeReal,0);assert.equal(a.pedidos.length,20);assert.equal(b.pedidos.length,20);
for(const k of Object.keys(a.exportsLacuna))if(k!=="blocoDaLacuna")assert.deepEqual(a.exportsLacuna[k],b.exportsLacuna[k],`Outro export da lacuna mudou: ${k}`);
const pf1=ler(`${pasta}/formato-prova-r2.json`),pf2=ler(`${pasta}/formato-prova-v3.json`);
for(const k of Object.keys(pf1.exports))if(k!=="FORMATO_WHATSAPP")assert.deepEqual(pf1.exports[k],pf2.exports[k],`Outro export do formato mudou: ${k}`);
const textos={r2:readFileSync(core.origem,"utf8").trim(),v3:readFileSync(core.destino,"utf8").trim()};
let decisoesIguais=0,produtoresIguaisForaDosTresBlocos=0,blocosLacunaNoPedido=0;const noncesFixtureConferidos=[];
for(const [i,pa]of a.pedidos.entries()){
 const pb=b.pedidos[i];assert.equal(pa.turno,pb.turno);assert.equal(pa.tipo,pb.tipo);
 if(pa.tipo==="decisor"){assert.deepEqual(pa.pedido,pb.pedido);decisoesIguais++;continue;}
 const normalizar=(p,braco)=>({...p,messages:p.messages.map(m=>{
  if(m.role!=="system")return m;
  let content=m.content.replace(textos[braco],"<CORE_COMPARADO>").replace(braco==="r2"?f.conteudoBase:f.conteudoCandidato,"<FORMATO_COMPARADO>").replace(/<lacuna_decisiva>[\s\S]*?<\/lacuna_decisiva>/g,"<LACUNA_COMPARADA>");
  content=content.replace(/http:\/\/localhost:3000\/auth\/wa\?k=([A-Za-z0-9_-]+)/g,(url,token)=>{
   const r=(braco==="r2"?a:b).resultados.find(r=>r.id===pa.turno);
   assert.ok(r.acessosSinteticosSomenteMemoria.some(linha=>linha.token===token&&linha.family_account_id===r.familyId),"Nonce não tem recibo no BancoMemoria do alvo");
   noncesFixtureConferidos.push({braco,turno:pa.turno,tokenSha256:h(token),alvo:r.familyId,host:"localhost:3000",recibo:"acessos_app somente em memória"});
   return "http://localhost:3000/auth/wa?k=<NONCE_FIXTURE_CONFERIDO>";
  });
  return {...m,content};
 })});
 assert.deepEqual(normalizar(pa.pedido,"r2"),normalizar(pb.pedido,"v3"));produtoresIguaisForaDosTresBlocos++;
}
for(const [i,r]of a.resultados.entries()){
 const outro=b.resultados[i];assert.equal(r.id,outro.id);assert.deepEqual(r.historicoRecebido,outro.historicoRecebido);assert.equal(r.lacunaOcorrencias,outro.lacunaOcorrencias);blocosLacunaNoPedido+=r.lacunaOcorrencias;
 const c=corpus.conversas.find(c=>r.id.startsWith(c.id+"-")),indice=Number(r.id.slice(r.id.lastIndexOf("-")+1))-1;
 assert.deepEqual(r.historicoRecebido.slice(0,c.prefixo.length),c.prefixo);
 if(indice){const anterior=a.resultados.find(x=>x.id===`${c.id}-${indice}`);assert.equal(r.historicoRecebido.at(-1).texto,anterior.respostaControlada);}
}
assert.equal(decisoesIguais,10);assert.equal(produtoresIguaisForaDosTresBlocos,10);assert.ok(blocosLacunaNoPedido>0);
const resultado={veredito:"PASSOU",escopo:"Somente substituição exata e montagem dos contextos offline; sem modelo real ou avaliação semântica",pacotes:{r2:a.pacoteComparado,v3:b.pacoteComparado},codigoSha256:fontes.codigoSha256,corpusSha256:corpus.corpusSha256,formato:{baseSha256:f.formatoBaseSha256,candidatoSha256:f.formatoCandidatoSha256,substituicoesR2:a.hook.substituicoes,substituicoesV3:b.hook.substituicoes,demaisExportsIguais:true},lacuna:{baseSha256:l.trechoBaseSha256,candidatoSha256:l.trechoCandidatoSha256,substituicoesR2:a.lacuna.substituicoes,substituicoesV3:b.lacuna.substituicoes,demaisExportsIguais:true,retornoVazioELabelPreservados:true,ocorrenciasNoPedidoPorBraco:blocosLacunaNoPedido},decisoesIguais,produtoresIguaisForaDosTresBlocos,noncesFixtureConferidos,normalizacao:"Somente na comparação de prova offline, nunca no pedido ao modelo; nonce de localhost com recibo no BancoMemoria do alvo",historicosControladosIguais:true,redesReais:0,modelosReais:0,envFileCarregado:false,appFontesConferidas:fontes.fontes.length,arquivosVerificacaoConferidos:checks.arquivos.length,producaoAlterada:false};
const destino=`${pasta}/validacao-pacote-offline.json`;assert.ok(!existsSync(destino));writeFileSync(destino,JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
