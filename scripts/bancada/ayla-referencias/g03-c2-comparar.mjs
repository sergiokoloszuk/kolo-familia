/** Verificação estrutural A/B C2 já executado. Zero modelo/rede; não aprova qualidade. */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-c2-20261123");
const hash=s=>createHash("sha256").update(s).digest("hex"),ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8"));
const arquivadas=process.argv.includes("--fontes-arquivadas"),congeladas=ler("fontes-congeladas.json"),conteudos=ler("fontes-congeladas-conteudo.json"),dependencias=ler("dependencias-congeladas.json");
assert.equal(conteudos.codigoSha256,congeladas.codigoSha256);
assert.equal(new Set(conteudos.fontes.map(f=>f.path)).size,congeladas.fontes.length);
for(const f of conteudos.fontes)assert.equal(hash(f.texto),f.sha256,`Arquivo congelado divergente: ${f.path}`);
assert.deepEqual(conteudos.fontes.map(({path,sha256})=>({path,sha256})),congeladas.fontes);
assert.equal(hash(JSON.stringify(congeladas.fontes)),congeladas.codigoSha256);
for(const f of dependencias.fontes)assert.equal(hash(f.texto),f.sha256,`Dependência congelada divergente: ${f.path}`);
assert.equal(hash(JSON.stringify(dependencias.fontes.map(({path,sha256})=>({path,sha256})))),dependencias.dependenciasSha256);
if(!arquivadas)for(const f of [...congeladas.fontes,...dependencias.fontes])assert.equal(hash(readFileSync(resolve(raiz,f.path))),f.sha256,`Fonte atual mudou: ${f.path}. Use --fontes-arquivadas somente para o pacote A/B histórico.`);
const bracos=[ler("v1/simulacoes.json"),ler("v2-r2/simulacoes.json")],resumo=[];
for(const d of bracos){
  assert.equal(d.resultados.length,8);assert.equal(d.chamadas.length,16);assert.deepEqual(d.bloqueios,[]);
  assert.ok(d.chamadas.every(c=>c.http===200&&!c.falha));
  assert.equal(d.codigoSha256,congeladas.codigoSha256);assert.equal(d.dependenciasSha256,dependencias.dependenciasSha256);
  assert.equal(hash(readFileSync(resolve(pasta,"script-execucao-congelado.mjs"))),d.scriptSha256);
  assert.equal(hash(readFileSync(resolve(raiz,d.corePath),"utf8").trim()),d.coreSha256,"Core candidato mudou; não aceitar silenciosamente");
  assert.equal(conteudos.fontes.find(f=>f.path==="apps/web/src/lib/conhecimento/recuperar.ts")?.sha256,d.recuperadorSha256);
  let transicoes=0,inclusoes=0,revisoesConferidas=0,revisoesDesconhecidas=0;
  for(const c of d.conversas){
    const rs=d.resultados.filter(r=>r.conversa===c.id);assert.equal(rs.length,4);
    for(const [i,r]of rs.entries()){
      assert.equal(r.erro,null);assert.ok(r.texto?.length);assert.equal(r.respostaCompleta?.texto,r.texto);assert.equal(r.historicoRecebido.length,i*2);
      const chamadas=d.chamadas.filter(x=>x.turno===r.id);assert.equal(chamadas.length,2);
      for(const ch of chamadas){assert.equal(hash(JSON.stringify(ch.pedido)),ch.pedidoSha256);assert.equal(ch.respostaHttpRedigida,false,"Resposta HTTP foi redigida; conferir hash original separadamente");assert.equal(hash(ch.respostaHttpRaw),ch.respostaHttpSha256);assert.ok(JSON.parse(ch.respostaHttpRaw).choices?.length);}
      const geradoras=chamadas.filter(x=>x.pedido.response_format?.json_schema?.name!=="decisao_do_turno");assert.equal(geradoras.length,1);
      const textoPedido=geradoras.flatMap(x=>x.pedido.messages.map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content))).join("\n");
      assert.ok(textoPedido.includes(r.mensagem));
      if(i){assert.equal(r.historicoRecebido.at(-1).texto,rs[i-1].texto);assert.ok(textoPedido.includes(rs[i-1].texto));transicoes++;}
      for(const f of r.fontesNoPedido){
        assert.ok(r.consultasBp.some(q=>q.ids.includes(f.unidadeId)));assert.ok(textoPedido.includes(f.titulo));assert.equal(f.conteudoIntegralNoPedido,true);
        assert.equal(f.originalPosVerificado,false);assert.equal(f.associacaoAMatrizPosNaoProvaOrigem,true);
        const rev=f.revisaoRetornadaPeloProdutor;assert.ok(rev,`Revisão ausente em ${r.id}/${f.unidadeId}`);assert.match(rev.hash_conteudo??"",/^[a-f0-9]{64}$/);
        assert.ok((r.metrica.bpRevisoes??[]).some(x=>JSON.stringify(x)===JSON.stringify(rev)));
        inclusoes++;if(rev.revisao_conferida)revisoesConferidas++;else revisoesDesconhecidas++;
      }
    }
  }
  resumo.push({braco:d.braco,turnos:8,chamadasHTTP200:16,transicoesReais:transicoes,inclusoesNoPedido:inclusoes,revisoesConferidas,revisoesDesconhecidas,
    tokensEntrada:d.resultados.reduce((s,r)=>s+(r.metrica?.tokensEntrada??0),0),tokensSaida:d.resultados.reduce((s,r)=>s+(r.metrica?.tokensSaida??0),0),duracaoBancadaMs:d.resultados.reduce((s,r)=>s+r.ms,0)});
}
for(const k of ["codigoSha256","recuperadorSha256","scriptSha256","fixtureScriptSha256","dependenciasSha256","snapshotEditorialSha256","pacoteSha256","preparacaoSha256","verdadesFixtureSha256","diffFuncionalSha256"])assert.equal(bracos[0][k],bracos[1][k],`${k} diverge entre braços`);
assert.deepEqual(bracos[0].conversas,bracos[1].conversas);assert.deepEqual(bracos[0].configuracaoBancada,bracos[1].configuracaoBancada);assert.deepEqual(bracos[0].fixtures,bracos[1].fixtures);
const resultado={veredito:"PASSOU",escopo:"Integridade e comparabilidade estrutural desta bancada; não aprova semântica, G03/G08 ou produção",modoFontes:arquivadas?"arquivadas":"atuais",codigoSha256:congeladas.codigoSha256,recuperadorSha256:bracos[0].recuperadorSha256,resumo,totalChamadasHTTP200:32,canalRepresentado:"experimental WhatsApp/simulador; não valida system Web",aprovacaoKarina:"pendente",producaoAlterada:false,
  limites:["Uma passagem por turno/braço; n8 não estima P95 operacional ou eficácia.","A resposta anterior efetivamente gerada alimenta a continuação; históricos passam a diferir entre braços.","Conteúdo incluído no pedido não comprova uso semântico; exige revisão de cada resposta.","Bibliografia e matriz não comprovam leitura do material original da pós; revisão desconhecida permanece desconhecida.","Fixtures são verdades fictícias declaradas; não comprovam captura/persistência reais de Perfil ou identidade."]};
writeFileSync(resolve(pasta,arquivadas?"verificacao-comparativa-arquivada.json":"verificacao-comparativa.json"),JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
