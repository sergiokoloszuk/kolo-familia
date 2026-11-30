// Comparação estrutural dos braços já executados. Zero modelo/rede.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-carga-20261123");
const hash=s=>createHash("sha256").update(s).digest("hex");
const ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8"));
const fontesArquivadas=process.argv.includes("--fontes-arquivadas");
const congeladas=ler("fontes-congeladas.json");
const arquivoFontes=fontesArquivadas?ler("fontes-congeladas-conteudo.json"):null;
if(arquivoFontes){
  assert.equal(arquivoFontes.codigoSha256,congeladas.codigoSha256);
  assert.equal(arquivoFontes.fontes.length,congeladas.fontes.length);
  assert.equal(new Set(arquivoFontes.fontes.map(f=>f.path)).size,congeladas.fontes.length);
  for(const f of arquivoFontes.fontes)assert.equal(hash(f.texto),f.sha256,`Conteúdo arquivado divergente: ${f.path}`);
  const indices=arquivoFontes.fontes.map(({path,sha256})=>({path,sha256}));
  assert.deepEqual(indices,congeladas.fontes);
  assert.equal(hash(JSON.stringify(indices)),congeladas.codigoSha256);
}
const bracos=[ler("v1/simulacoes.json"),ler("v2/simulacoes.json")];
const resumo=[];
for(const d of bracos){
  assert.equal(d.resultados.length,8);assert.equal(d.chamadas.length,16);assert.deepEqual(d.bloqueios,[]);
  assert.ok(d.chamadas.every(c=>c.http===200&&!c.falha));
  assert.equal(hash(readFileSync(resolve(raiz,d.corePath),"utf8").trim()),d.coreSha256);
  assert.equal(congeladas.codigoSha256,d.codigoSha256);
  if(fontesArquivadas){
    const fonteRecuperador=arquivoFontes.fontes.find(f=>f.path==="apps/web/src/lib/conhecimento/recuperar.ts");
    assert.ok(fonteRecuperador);assert.equal(fonteRecuperador.sha256,d.recuperadorSha256);
  } else {
    assert.equal(hash(readFileSync(resolve(raiz,"apps/web/src/lib/conhecimento/recuperar.ts"))),d.recuperadorSha256);
    for(const f of congeladas.fontes)assert.equal(hash(readFileSync(resolve(raiz,f.path))),f.sha256,`Fonte alterada após início: ${f.path}. Para verificar exclusivamente o A/B histórico, use --fontes-arquivadas.`);
  }
  let transicoes=0,ocorrencias=0,revisoesConferidas=0,revisoesDesconhecidas=0;
  for(const c of d.conversas){
    const rs=d.resultados.filter(r=>r.conversa===c.id);assert.equal(rs.length,4);
    for(const [i,r]of rs.entries()){
      assert.equal(r.erro,null);assert.ok(r.texto?.length>0);assert.equal(r.historicoRecebido.length,i*2);
      const cs=d.chamadas.filter(x=>x.turno===r.id);assert.equal(cs.length,2);
      for(const x of cs)assert.equal(hash(JSON.stringify(x.pedido)),x.pedidoSha256);
      const gen=cs.filter(x=>x.pedido.response_format?.json_schema?.name!=="decisao_do_turno");assert.equal(gen.length,1);
      const textoPedido=gen.flatMap(x=>x.pedido.messages.map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content))).join("\n");
      assert.ok(textoPedido.includes(r.mensagem));
      if(i){assert.equal(r.historicoRecebido.at(-1).texto,rs[i-1].texto);assert.ok(textoPedido.includes(rs[i-1].texto));transicoes++;}
      for(const f of r.fontesNoPedido){
        assert.ok(r.consultasBp.some(q=>q.ids.includes(f.unidadeId)));assert.ok(textoPedido.includes(f.titulo));
        assert.ok(f.revisaoRetornadaPeloProdutor,`Revisão ausente no metadado real de ${r.id}/${f.unidadeId}`);
        assert.match(f.revisaoRetornadaPeloProdutor.hash_conteudo??"",/^[a-f0-9]{64}$/);
        assert.ok((r.metrica.bpRevisoes??[]).some(x=>JSON.stringify(x)===JSON.stringify(f.revisaoRetornadaPeloProdutor)));
        ocorrencias++;if(f.revisaoRetornadaPeloProdutor.revisao_conferida)revisoesConferidas++;else revisoesDesconhecidas++;
      }
    }
  }
  resumo.push({braco:d.braco,turnos:8,chamadasHTTP200:16,transicoes,ocorrencias,revisoesConferidas,revisoesDesconhecidas,
    tokensEntrada:d.resultados.reduce((s,r)=>s+(r.metrica?.tokensEntrada??0),0),tokensSaida:d.resultados.reduce((s,r)=>s+(r.metrica?.tokensSaida??0),0),
    duracaoTotalDaBancadaMs:d.resultados.reduce((s,r)=>s+r.ms,0)});
}
for(const campo of ["codigoSha256","recuperadorSha256","scriptSha256","snapshotEditorialSha256","pacoteSha256","preparacaoSha256","diffFuncionalSha256"])assert.equal(bracos[0][campo],bracos[1][campo],`${campo} diverge entre braços`);
assert.deepEqual(bracos[0].conversas,bracos[1].conversas);
const resultado={veredito:"PASSOU",modoFontes:fontesArquivadas?"arquivadas":"atuais",escopo:fontesArquivadas?"integridade/comparabilidade do pacote A/B histórico arquivado; não valida candidata C2, código atual, qualidade semântica ou produção":"integridade/comparabilidade dos artefatos, não veredito semântico nem gate operacional",candidataC2Validada:false,codigoSha256:bracos[0].codigoSha256,
  recuperadorSha256:bracos[0].recuperadorSha256,resumo,totalChamadasHTTP200:32,producaoAlterada:false,aprovacaoKarina:"pendente",
  limites:["Uma passagem por turno/braço; não estima P95 operacional ou eficácia.","Históricos divergem pelas respostas geradas em cada braço; comparabilidade é de cenário/integração, não de tokens idênticos em todos os turnos.","Revisão desconhecida permanece desconhecida; hash do conteúdo não é aprovação humana nem hash do PDF."]};
writeFileSync(resolve(pasta,fontesArquivadas?"verificacao-comparativa-arquivada.json":"verificacao-comparativa.json"),JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
