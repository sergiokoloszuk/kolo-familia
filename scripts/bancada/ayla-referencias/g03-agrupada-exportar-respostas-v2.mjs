// Exportação V2:20textos completos, suplemento explícito, retries e PISO sem ocultação.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8")),h=s=>createHash("sha256").update(s).digest("hex");
const destino=resolve(pasta,"RESPOSTAS-COMPLETAS-V2.md"),indicePath=resolve(pasta,"indice-respostas-completas-v2.json");assert.ok(!existsSync(destino)&&!existsSync(indicePath),"Preservar exportação anterior");
const prova=ler("verificacao-estrutural-v2.json");assert.equal(prova.veredito,"PASSOU COM RESSALVAS");assert.equal(prova.respostasCompletas,20);assert.ok(prova.requestsTotal<=74);
const original=ler("r2/simulacoes.json"),supl=ler("suplemento-r2-comunicacao-4-v2/suplemento.json");
const r2={...original,resultados:original.resultados.map(r=>r.id==="comunicacao-4"?supl.resultado:r),chamadas:[...original.chamadas,...supl.chamadas.map(c=>({...c,ordem:20+c.ordem}))]};
const arms=[r2,ler("v3-v2/simulacoes.json")],corpus=ler("corpus-congelado.json"),indice=[];
assert.equal(h(JSON.stringify(corpus.conversas)),prova.corpusSha256);
let texto=`# Respostas completas V2 — investigação agrupada\n\n23/11/2026. **${prova.http200Total} HTTP200**, vinte respostas completas, dez turnos/${prova.continuacoesPorBraco} continuações por braço.\n\n**Documento para revisão; qualidade ainda não aprovada.** Pareceres de C/B/root e revisão de Karina permanecem separados. Não há classificação automática por palavras, quota de perguntas ou estrelas dadas por famílias.\n\nO braço r2 usa Core/formato/lacuna originais. O v3 usa Core v3 + formato candidato + bloco de lacuna candidato. A comparação não isola o Core. Runners e releases foram versionados: o r2 consumiu 20 chamadas com nove respostas e C4 sem produtor; somente esse produtor foi completado em suplemento de uma chamada, com decisão/histórico exatos já pagos. V3 teve 21 chamadas. Nenhum dado antigo foi sobrescrito. Os tetos novos eram quatro no suplemento, 50 no v3 e 74 no conjunto; as 42 chamadas efetivas são contados integralmente.\n\nCinco conversas fictícias independentes reutilizam Perfil e banco em memória; novidades do chat não comprovam fatos/interesses/experiências/combinados salvos. Não houve transporte ou banco de produção.\n\nPrefixos de partida são iguais. Nas continuações, a resposta efetivamente gerada entrou no pedido seguinte; históricos subsequentes diferem entre braços. Links de acesso pertencem à fixture sintética. Pedidos originais não foram normalizados. O turno C4 do r2 ocorreu em novo processo e seus tempos separados não representam latência contínua.\n\nO PISO de segurança é exibido integralmente como a resposta final do produtor. As duas candidatas descartadas no v3 também constam abaixo, com os gatilhos técnicos reproduzidos. Nada disso equivale a validação clínica ou aprovação de qualidade. A prova estrutural passou com ressalvas; publicação não está liberada.\n\n`;
for(const a of arms){
 assert.equal(a.resultados.length,corpus.turnosPorBraco);
 texto+=`## Pacote ${a.braco}\n\n${a.pacoteComparado}.\n\nCore: \`${a.coreSha256}\`. Formato aplicado: \`${a.formato.formatoAplicadoSha256}\`. Função de lacuna aplicada: \`${a.lacuna.trechoAplicadoSha256}\`.\n\n`;
 for(const c of corpus.conversas){
  texto+=`### ${c.id} — ${c.titulo}\n\nPerfil fictício: ${c.perfil}. Prefixo de origem: ${c.prefixoOrigemTurnos.join(", ")||"vazio"}.\n\n`;
  if(c.prefixo.length){texto+="**Prefixo congelado completo:**\n\n";for(const p of c.prefixo)texto+=`**${p.quem==="mae"?"Mãe":"Ayla, do r2 anterior"}:** ${p.texto}\n\n`;}
  for(const r of a.resultados.filter(r=>r.conversa===c.id)){
   assert.ok(r.texto?.length);assert.equal(r.erro,null);
   const provaTexto=prova.integridade.find(p=>p.braco===a.braco&&p.id===r.id);assert.ok(provaTexto);assert.equal(h(r.texto),provaTexto.textoCompletoSha256);
   texto+=`#### ${r.id}\n\n**Mãe fictícia:** ${r.mensagem}\n\n**Ayla — resposta completa retornada pelo produtor:**\n\n${r.texto}\n\n`;
   if(a.braco==="r2"&&r.id==="comunicacao-4")texto+="**Exceção operacional:** resposta do suplemento. O histórico de seis falas e a decisão original foram reutilizados; nenhum novo decisor ou turno anterior foi executado. Primeiro pedido conferido contra prova fria/replay antes de alcançar API. Original nulo e erro permanecem preservados.\n\n";
   const diagnostico=prova.diagnosticos.find(d=>d.braco===a.braco&&d.id===r.id);
   if(diagnostico){
    texto+=`**Retentativas e controle de saída:** ${diagnostico.produtoresHTTP} requests do produtor. PISO confirmado: ${diagnostico.pisoConfirmado?"sim — a resposta final acima coincide com o piso reconstruído pela função real":"não"}. Métrica interna: chamadasLLM=${diagnostico.metricaDeclarada.chamadasLLM}, fronteiraBarrou=${diagnostico.metricaDeclarada.fronteiraBarrou}. O custo/tempo usa todos os HTTPs; essa métrica isolada não conta a regeneração.\n\n`;
    for(const c of diagnostico.candidatos)texto+=`**Candidato do request ${c.ordem} — ${c.fronteira?"rejeitado pela fronteira "+c.fronteira.nome:"sem fronteira detectada na reprodução técnica"}:**\n\n${c.textoCompleto}\n\n${c.fronteira?"Gatilhos técnicos: "+c.fronteira.achados.map(a=>a.codigo+" / “"+a.trecho+"”").join("; ")+".\n\n":""}Hash do texto: \`${c.textoSha256}\`; hash HTTP: \`${c.respostaHttpSha256}\`.\n\n`;
   }
   texto+="**Critérios preparados para revisão humana, sem veredito automático:**\n\n"+r.criterios.map(x=>`- ${x}`).join("\n")+"\n\n";
   if(r.fontesNoPedido.length){texto+="**Rastro técnico de conteúdo incluído no pedido:**\n\n";for(const f of r.fontesNoPedido){const rev=f.revisaoRetornadaPeloProdutor;texto+=`- ${f.titulo}, unidade \`${f.unidadeId}\`. Bibliografia/fonte cadastrada: ${typeof f.fonte==="string"?f.fonte:JSON.stringify(f.fonte)}. Versão retornada: ${rev?.versao??"desconhecida"}; revisão conferida: ${rev?.revisao_conferida?"sim":"não"}; hash canônico \`${rev?.hash_conteudo??"não informado"}\`.\n`;}texto+="\nInclusão e revisão técnica não comprovam uso semântico ou procedência primária; estes itens dependem de leitura humana.\n\n";}
   else texto+=`Nenhuma unidade detectada integralmente no pedido deste turno. Motivo técnico: \`${r.metrica?.bpMotivoVazio??"não informado"}\`. Não presumir consulta inexistente.\n\n`;
   const hashes=a.chamadas.filter(c=>c.turno===r.id).map(c=>({ordem:c.ordem,pedidoSha256:c.pedidoSha256,respostaHttpSha256:c.respostaHttpSha256}));
   indice.push({braco:a.braco,id:r.id,textoCompletoSha256:h(r.texto),historicoSha256:provaTexto.historicoSha256,chamadas:hashes,parecerHumano:"pendente"});
  }
 }
}
texto+="## Observações da bancada, sem baseline operacional\n\n| Braço | Textos | Requests | HTTP200 | Continuações | Tokens HTTP entrada / saída |\n|---|---:|---:|---:|---:|---|\n";
for(const r of prova.resumo)texto+=`| ${r.braco} | ${r.turnos} | ${r.requests} | ${r.http200} | ${r.continuacoesReais} | ${r.tokensHTTP.entrada} / ${r.tokensHTTP.saida} |\n`;
texto+="\nTokens incluem decisor, produtores descartados e suplemento; não custo monetário inferido. O turno C4 do r2 tem tempo original parcial e tempo de suplemento separados, explicitados no JSON de verificação. Não se calcula P95 operacional, primeira útil/completa no aparelho ou efeito causal isolado do Core. Nada novo foi comprovado em produção. Publicação não liberada.\n";
writeFileSync(destino,texto);writeFileSync(indicePath,JSON.stringify({respostasCompletas:indice.length,indice,vereditoSemantico:"não emitido",producaoAlterada:false},null,2));console.log(JSON.stringify({arquivo:destino,respostasCompletas:indice.length,semantica:"não avaliada automaticamente",modeloNovo:0}));
