// Investigação somente local: fonte congelada + recuperador real, sem rede/env/LLM.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { consultaBp } from "./bp-memory.mjs";
registerHooks({resolve(spec,ctx,next){if(spec.startsWith(".")&&!/\.[a-z]+$/.test(spec))return next(`${spec}.ts`,ctx);return next(spec,ctx);}});
globalThis.fetch=async()=>{throw new Error("Rede proibida na investigação G04 mercado");};
const hash=x=>createHash("sha256").update(x).digest("hex");
const ler=p=>{const texto=readFileSync(p,"utf8");return {path:p,sha256:hash(texto),json:JSON.parse(texto)};};
const snapshot=ler("tmp/ayla-referencias-snapshot.json"),pacote=ler("docs/documentos-ayla/referencias-piloto-2026-11-23.json");
const simulacoes=["v1","v2"].map(v=>({...ler(`outputs/ayla-g03-carga-20261123/${v}/simulacoes.json`),v}));
const {recuperarBoasPraticas,idadeElegivel}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/recuperar.ts")).href);
const {termosDoRelato,pontuarItem,ordenarPorAderencia,aderenciaSuficiente}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/aderencia.ts")).href);
const unidades=structuredClone(pacote.json.filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"})));
const acervo=[...snapshot.json.bps,...unidades];
const casos=simulacoes.flatMap(s=>s.json.resultados.filter(r=>["mercado-2","mercado-4"].includes(r.id)).map(r=>({
  id:`${s.v}-${r.id}`,tipo:"reproducao",relato:r.mensagem,skills:r.decisao.skills,idade:4,
  contexto:{perfil:"Mila4; cobre ouvidos às vezes; rejeita abraço no choro; frases curtas; bichinho já habitual",historico:r.historicoRecebido,decisao:r.decisao},
  esperadoIds:r.fontesNoPedido.map(f=>f.unidadeId),consultasEsperadas:r.consultasBp,
})));
casos.push(
  {id:"contraste-recusa-tarefa",tipo:"positivo-de-tema",skills:["foco","aprendizado"],idade:7,relato:"Meu filho não quer fazer a tarefa. Não sei se não compreende como começar ou se começa e não consegue sustentar a atividade. Quero investigar essa recusa."},
  {id:"contraste-quietude-livre",tipo:"compatibilidade-editorial-a-revisar",skills:["emocional","foco"],idade:4,relato:"Ela está cansada, chora com frequência e perde interesse nas atividades. Temos tempo livre em casa. Quero organizar momentos de quietude e descanso sem pressão entre atividades dirigidas."},
  {id:"contraste-exploracao-texturas",tipo:"compatibilidade-editorial-a-revisar",skills:["sensorial","motor"],idade:4,relato:"Durante a brincadeira com materiais novos, minha filha tem respostas intensas a texturas, movimentos e sons. Quero explorar materiais e texturas respeitando o que rejeita."},
  {id:"contraste-fila-curto",tipo:"negativo-de-motivo-indevido",skills:["rotina","emocional"],idade:4,relato:"Ela chora quando a fila para no caixa do supermercado. Como apoiar a espera sem cartões?"},
  {id:"contraste-fila-objetivo",tipo:"negativo-de-motivo-indevido",skills:["rotina","emocional"],idade:4,relato:"A dificuldade é permanecer parada na fila do supermercado. Ela entende o aviso, começou bem a compra e não está recusando tarefa. Quero ajustar só a espera, sem abreviar a compra."},
  {id:"contraste-generico",tipo:"negativo",skills:["rotina","emocional"],idade:4,relato:"Quero ajustar essa parte. O que você sugere?"},
  {id:"contraste-comunicacao",tipo:"positivo-de-tema",skills:["comunicacao"],idade:4,relato:"Ela fala poucas palavras e me leva até o que quer. Quero ampliar a comunicação sem exigir que repita."},
);
const resultados=[];
for(const c of casos){
  const consultas=[],falhas=[],abstencoes=[];
  const supabase={from(t){assert.equal(t,"boas_praticas");return consultaBp(acervo,q=>consultas.push(q));}};
  const selecionadas=await recuperarBoasPraticas({supabase,skills:c.skills,idade:c.idade,relato:c.relato,limite:2,aoFalhar:m=>falhas.push(m),aoAbster:m=>abstencoes.push(m)});
  assert.deepEqual(falhas,[],`Consulta falhou: ${c.id}`);
  if(c.tipo==="reproducao"){
    assert.deepEqual(selecionadas.map(b=>b.id),c.esperadoIds,`Seleção divergiu: ${c.id}`);
    assert.deepEqual(consultas.map(q=>q.ids),c.consultasEsperadas.map(q=>q.ids),`Candidatas/consulta divergiram: ${c.id}`);
    assert.deepEqual(consultas.map(q=>q.colunas),c.consultasEsperadas.map(q=>q.colunas),`Select divergiu: ${c.id}`);
  }
  const candidatas=(consultas[0]?.ids??[]).map(id=>acervo.find(b=>b.id===id));
  const elegiveis=candidatas.filter(b=>idadeElegivel(c.idade,b.faixa_etaria_min,b.faixa_etaria_max));
  const ordenadas=[...elegiveis.filter(b=>b.skills_relacionadas?.includes(c.skills[0])),...elegiveis.filter(b=>!b.skills_relacionadas?.includes(c.skills[0]))];
  const ranking=ordenarPorAderencia(ordenadas,c.relato),termos=termosDoRelato(c.relato),ids=new Set(selecionadas.map(b=>b.id));
  resultados.push({...c,consultasEsperadas:undefined,parametrosEfetivos:{skills:c.skills,idade:c.idade,relato:c.relato,limite:2,statusAceitos:["ativo"],tags:[],contextoNoRanking:false},
    consultas,abstencoes,termos,candidatasAntesIdade:candidatas.length,candidatasElegiveis:elegiveis.length,
    selecionadas:selecionadas.map(b=>({...b,fonteOriginalCapturada:acervo.find(a=>a.id===b.id)})),
    ranking:ranking.itens.map((b,i)=>{const a=pontuarItem(b,termos);return{posicao:i+1,id:b.id,titulo:b.titulo,quando_usar:b.quando_usar,idadeMin:b.faixa_etaria_min,idadeMax:b.faixa_etaria_max,
      skills:b.skills_relacionadas,aderencia:a,suficiente:aderenciaSuficiente(a),selecionada:ids.has(b.id)};}),
  });
}
const out="outputs/g04-mercado-20261123";mkdirSync(out,{recursive:true});
const resultado={estado:"DIAGNÓSTICO LOCAL; seleção errada reproduzida não aprova correção",data:"2026-11-23",rede:"bloqueada",llm:"nenhuma chamada",producao:"não consultada nem alterada",
  inputs:[snapshot,pacote,...simulacoes].map(({path,sha256})=>({path,sha256})),
  codigo:{recuperar:hash(readFileSync("apps/web/src/lib/conhecimento/recuperar.ts")),aderencia:hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")),script:hash(readFileSync(new URL(import.meta.url)))},
  limites:["Rascunhos aprovados para teste tornados ativos somente na fixture, como na simulação D.","Histórico/objetivo/Perfil documentados não são argumentos do ranking; nenhuma inferência extra foi executada.","Fonte original capturada é registro editorial do snapshot, não leitura nova de PDF nem prova bibliográfica.","Contrastes não tornam uma unidade editorialmente incoerente aprovada."],resultados};
const file=`${out}/baseline.json`;
if(existsSync(file))assert.equal(JSON.stringify(JSON.parse(readFileSync(file,"utf8"))),JSON.stringify(resultado),"Baseline preservado: insumo ou código mudou; usar outro artefato, não sobrescrever.");
else writeFileSync(file,JSON.stringify(resultado,null,2)+"\n");
console.log(JSON.stringify({arquivo:file,reproducoes:resultados.filter(r=>r.tipo==="reproducao").length,contrastes:resultados.filter(r=>r.tipo!=="reproducao").length,resultados:resultados.map(r=>({id:r.id,n:r.candidatasElegiveis,selecionadas:r.selecionadas.map(b=>({id:b.id,titulo:b.titulo,pontos:r.ranking.find(x=>x.id===b.id)?.aderencia.pontos})),abstencoes:r.abstencoes}))},null,2));
