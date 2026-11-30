// Diagnóstico local anterior à correção: recuperador/ranking reais, corpus capturado.
// Não lê env, não usa rede, não escreve no app nem em produção.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { consultaBp } from "./bp-memory.mjs";
registerHooks({resolve(spec,ctx,next){if(spec.startsWith(".")&&!/\.[a-z]+$/.test(spec)) return next(`${spec}.ts`,ctx); return next(spec,ctx);}});
globalThis.fetch = async()=>{throw new Error("Rede proibida no baseline G04");};
const hash = v=>createHash("sha256").update(v).digest("hex");
const {recuperarBoasPraticas,idadeElegivel}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/recuperar.ts")).href);
const {pontuarItem,termosDoRelato,ordenarPorAderencia,PISO_ADERENCIA}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/aderencia.ts")).href);
const snapshotTexto=readFileSync("tmp/ayla-referencias-snapshot.json","utf8"),snapshot=JSON.parse(snapshotTexto);
const pacoteTexto=readFileSync("docs/documentos-ayla/referencias-piloto-2026-11-23.json","utf8"),pacote=JSON.parse(pacoteTexto);
const simulacoesTexto=readFileSync("outputs/ayla-g03-multiturn-20261123/simulacoes.json","utf8"),simulacoes=JSON.parse(simulacoesTexto);
const acervo=[...snapshot.bps,...pacote.map(u=>({...u,status:"ativo"}))];
const casos=simulacoes.resultados.filter(r=>["comunicacao-2","comunicacao-3","comunicacao-4"].includes(r.id)).map(r=>({
  id:r.id,relato:r.mensagem,skills:r.decisao.skills,idade:4,tema:r.decisao.tema,objetivo:r.decisao.temaConhecimento,
  necessidadeConhecimento:r.decisao.necessidadeConhecimento,historicoRecebido:r.historicoRecebido,
  fontesNoPedidoAnterior:r.fontesNoPedido.map(f=>f.unidadeId),
}));
casos.push(
  {id:"contraste_hostilidade_verbal",relato:"Minha filha gritou eu te odeio e você é a pior mãe quando neguei o que pediu. Como responder a essa fala dura?",skills:["comunicacao"],idade:4},
  {id:"contraste_transicao",relato:"Quando acaba a brincadeira e precisamos sair de casa, ela chora. Quero ajudar essa transição entre atividades.",skills:["comunicacao"],idade:4},
  {id:"contraste_poucas_palavras",relato:"Ela fala poucas palavras, diz água e mamãe e me leva até o que quer. Quero ampliar a comunicação sem exigir repetição.",skills:["comunicacao"],idade:4},
  {id:"contraste_pedido_generico",relato:"Você pode me dar um exemplo completo e explicar melhor o conselho que sugeriu?",skills:["comunicacao"],idade:4},
);
const resultados=[];
for(const c of casos) {
  const consultas=[];
  const supabase={from(t){if(t!=="boas_praticas")throw new Error("Tabela fora do escopo");return consultaBp(acervo,q=>consultas.push(q));}};
  const selecionadas=await recuperarBoasPraticas({supabase,skills:c.skills,idade:c.idade,relato:c.relato,limite:2});
  const primeira=consultas[0];
  const antesIdade=(primeira?.ids??[]).map(id=>acervo.find(b=>b.id===id));
  const elegiveis=antesIdade.filter(b=>idadeElegivel(c.idade,b.faixa_etaria_min,b.faixa_etaria_max));
  const principal=c.skills[0];
  const ordenadas=[...elegiveis.filter(b=>b.skills_relacionadas?.includes(principal)),...elegiveis.filter(b=>!b.skills_relacionadas?.includes(principal))];
  const ranking=ordenarPorAderencia(ordenadas,c.relato);
  const selecionados=new Set(selecionadas.map(b=>b.id));
  resultados.push({...c,parametrosEfetivos:{skills:c.skills,idade:c.idade,relato:c.relato,limite:2,status:["ativo"],contextoAdicionalNoRecuperador:false},
    termos:termosDoRelato(c.relato),consultas:consultas.map(q=>({colunas:q.colunas,quantidade:q.ids.length,ids:q.ids})),
    candidatasAntesIdade:antesIdade.length,candidatasElegiveis:elegiveis.length,rankingInterferiu:ranking.interferiu,
    selecionadas:selecionadas.map(b=>({id:b.id,titulo:b.titulo,aderencia:ranking.aderencias.get(b.id),
      versao:b.versao??null,status:b.status??null,hashConteudo:b.hash_conteudo??null,revisaoConferida:b.revisao_conferida??false})),
    candidatas:ranking.itens.map((b,posicao)=>({posicao:posicao+1,id:b.id,titulo:b.titulo,quandoUsar:b.quando_usar,
      skills:b.skills_relacionadas,idadeMin:b.faixa_etaria_min,idadeMax:b.faixa_etaria_max,peso:b.peso_relevancia,
      aderencia:pontuarItem(b,termosDoRelato(c.relato)),selecionada:selecionados.has(b.id)})),
  });
}
const out="outputs/g04-correcao-20261123";mkdirSync(out,{recursive:true});
const prova={estado:process.argv.includes("--depois")?"APÓS CORREÇÃO LOCAL; não é aprovação operacional":"BASELINE ANTERIOR À CORREÇÃO; diagnóstico, não aprovação",data:"2026-11-23",ambiente:"somente memória, sem rede/env/produção",
  fonteCodigo:{recuperarSha256:hash(readFileSync("apps/web/src/lib/conhecimento/recuperar.ts")),aderenciaSha256:hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts"))},
  snapshotSha256:hash(snapshotTexto),pacoteSha256:hash(pacoteTexto),simulacoesSha256:hash(simulacoesTexto),piso:PISO_ADERENCIA,
  limite:"Rascunhos são ativos exclusivamente na fixture; não há importação ou prova operacional. Objetivo/histórico são documentados, mas não chegam como parâmetros ao ranking atual.",resultados};
const nome=process.argv.includes("--depois")?"depois.json":"baseline.json";
if(nome === "baseline.json" && existsSync(`${out}/${nome}`)) {
  const anterior=JSON.parse(readFileSync(`${out}/${nome}`,"utf8"));
  if(JSON.stringify(anterior.fonteCodigo)!==JSON.stringify(prova.fonteCodigo)) throw new Error("Baseline congelado: código mudou. Use --depois e preserve o antes.");
}
if(nome === "depois.json") {
  const anterior=JSON.parse(readFileSync(`${out}/baseline.json`,"utf8"));
  for(const chave of ["snapshotSha256","pacoteSha256","simulacoesSha256"]) {
    if(anterior[chave]!==prova[chave]) throw new Error(`Os insumos mudaram: ${chave}. Não comparar como se fosse o mesmo corpus.`);
  }
}
writeFileSync(`${out}/${nome}`,JSON.stringify(prova,null,2)+"\n");
console.log(JSON.stringify(resultados.map(r=>({id:r.id,candidatas:r.candidatasElegiveis,selecionadas:r.selecionadas})),null,2));
