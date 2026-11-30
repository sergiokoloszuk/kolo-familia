// Verifica os artefatos; não gera respostas nem toca em rede/produção.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."), out=resolve(raiz,"outputs/ayla-g03-multiturn-20261123");
const hash=s=>createHash("sha256").update(s).digest("hex");
const d=JSON.parse(readFileSync(resolve(out,"simulacoes.json"),"utf8"));
assert.equal(d.resultados.length,8); assert.equal(d.chamadas.length,16); assert.deepEqual(d.bloqueios,[]);
assert.ok(d.chamadas.every(c=>c.http===200&&!c.falha));
assert.equal(hash(readFileSync(resolve(raiz,"docs/documentos-ayla/core-conversa-referencias-CANDIDATO-2026-11-23.md"),"utf8").trim()),d.coreSha256);
assert.equal(hash(readFileSync(resolve(raiz,"docs/documentos-ayla/referencias-piloto-2026-11-23.json"),"utf8")),d.pacoteSha256);
assert.equal(hash(execFileSync("git",["diff","HEAD","--","apps/web/src"],{cwd:raiz,encoding:"utf8"})),d.diffFuncionalSha256);
let transicoes=0, unidadesNoPedido=0;
for(const conversa of d.conversas) {
  const resultados=d.resultados.filter(r=>r.conversa===conversa.id);
  assert.equal(resultados.length,4);
  for(const [i,r] of resultados.entries()) {
    assert.equal(r.erro,null); assert.ok(r.texto?.length>0); assert.equal(r.historicoRecebido.length,i*2);
    const chamadas=d.chamadas.filter(c=>c.turno===r.id);
    assert.equal(chamadas.length,2);
    for(const c of chamadas) assert.equal(hash(JSON.stringify(c.pedido)),c.pedidoSha256);
    const gerador=chamadas.filter(c=>c.pedido.response_format?.json_schema?.name!=="decisao_do_turno");
    assert.equal(gerador.length,1);
    const pedidoTexto=gerador.flatMap(c=>c.pedido.messages.map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content))).join("\n");
    assert.ok(pedidoTexto.includes(r.mensagem));
    if(i>0) {
      assert.equal(r.historicoRecebido.at(-1).texto,resultados[i-1].texto);
      assert.ok(pedidoTexto.includes(resultados[i-1].texto),`Resposta anterior não está integralmente no pedido ${r.id}`);
      transicoes++;
    }
    for(const fonte of r.fontesNoPedido) {
      assert.ok(r.consultasBp.some(q=>q.ids.includes(fonte.unidadeId)));
      assert.ok(pedidoTexto.includes(fonte.titulo)); unidadesNoPedido++;
    }
  }
}
const resultado={veredito:"PASSOU",escopo:"integridade dos artefatos da bancada, não aprovação semântica ou operacional",turnos:8,chamadasHTTP200:16,
  conversas:2,transicoesComRespostaAnteriorIntegral:transicoes,ocorrenciasDeUnidadesNoPedido:unidadesNoPedido,
  modelos:[...new Set(d.chamadas.map(c=>c.pedido.model))],corePreservado:true,pacotePreservado:true,diffFuncionalPreservado:true,producaoAlterada:false};
writeFileSync(resolve(out,"verificacao.json"),JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
