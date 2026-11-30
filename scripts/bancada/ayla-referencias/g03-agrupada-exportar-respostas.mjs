// Exporta vinte respostas COMPLETAS após validação estrutural; não dá parecer semântico.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8")),h=s=>createHash("sha256").update(s).digest("hex");
const destino=resolve(pasta,"RESPOSTAS-COMPLETAS.md"),indicePath=resolve(pasta,"indice-respostas-completas.json");assert.ok(!existsSync(destino)&&!existsSync(indicePath),"Preservar exportação anterior");
const prova=ler(process.argv.includes("--fontes-arquivadas")?"verificacao-estrutural-arquivada.json":"verificacao-estrutural.json");
assert.equal(prova.veredito,"PASSOU");assert.equal(prova.http200Total,40);
const arms=[ler("r2/simulacoes.json"),ler("v3/simulacoes.json")],corpus=ler("corpus-congelado.json"),indice=[];
assert.equal(h(JSON.stringify(corpus.conversas)),prova.corpusSha256);
let texto=`# Respostas completas — investigação agrupada\n\n23/11/2026. Vinte respostas completas em dois pacotes de instruções; dez turnos por braço, com ${prova.continuacoesEsperadasPorBraco} continuações geradas por braço.\n\n**Documento para revisão; qualidade ainda não aprovada.** Pareceres de C/B/root e revisão de Karina permanecem separados. Não há classificação automática por palavras, quota de perguntas ou estrelas dadas por famílias.\n\nO braço r2 usa Core/formato/lacuna originais. O v3 usa Core v3 + formato candidato + bloco de lacuna candidato. A comparação não isola o Core. Cinco conversas fictícias independentes reutilizam Perfil e banco em memória; novidades do chat não são prova de fatos, interesses, experiências ou combinados salvos. Nenhum transporte ou banco de produção foi utilizado.\n\nOs prefixos de partida são literais e iguais entre braços. Nas continuações, a resposta efetivamente gerada entrou no pedido seguinte; por isso os históricos subsequentes diferem entre braços. Links de acesso eventualmente apresentados pertencem à fixture sintética e não devem ser usados como acesso real. Os pedidos originais não foram normalizados.\n\nA verificação estrutural passou; isso não certifica acervo, origem da pós, qualidade, eficácia, persistência, produção ou publicação.\n\n`;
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
   texto+="**Critérios preparados para revisão humana, sem veredito automático:**\n\n"+r.criterios.map(x=>`- ${x}`).join("\n")+"\n\n";
   if(r.fontesNoPedido.length){texto+="**Rastro técnico de conteúdo incluído no pedido:**\n\n";for(const f of r.fontesNoPedido){const rev=f.revisaoRetornadaPeloProdutor;texto+=`- ${f.titulo}, unidade \`${f.unidadeId}\`. Bibliografia/fonte cadastrada: ${typeof f.fonte==="string"?f.fonte:JSON.stringify(f.fonte)}. Versão retornada: ${rev?.versao??"desconhecida"}; revisão conferida: ${rev?.revisao_conferida?"sim":"não"}; hash canônico \`${rev?.hash_conteudo??"não informado"}\`.\n`;}texto+="\nInclusão e revisão técnica não comprovam uso semântico ou procedência primária; estes itens dependem de leitura humana.\n\n";}
   else texto+=`Nenhuma unidade detectada integralmente no pedido deste turno. Motivo técnico: \`${r.metrica?.bpMotivoVazio??"não informado"}\`. Não presumir consulta inexistente.\n\n`;
   const hashes=a.chamadas.filter(c=>c.turno===r.id).map(c=>({ordem:c.ordem,pedidoSha256:c.pedidoSha256,respostaHttpSha256:c.respostaHttpSha256}));
   indice.push({braco:a.braco,id:r.id,textoCompletoSha256:h(r.texto),historicoSha256:provaTexto.historicoSha256,chamadas:hashes,parecerHumano:"pendente"});
  }
 }
}
texto+="## Observações da bancada, sem baseline operacional\n\n| Braço | Turnos | HTTP200 | Continuações geradas | Tokens HTTP entrada / saída | Soma dos turnos | Mediana observada |\n|---|---:|---:|---:|---|---:|---:|\n";
for(const r of prova.resumo)texto+=`| ${r.braco} | ${r.turnos} | ${r.http200} | ${r.continuacoesReais} | ${r.tokensHTTP.entrada} / ${r.tokensHTTP.saida} | ${r.tempoBancada.somaMs} ms | ${r.tempoBancada.medianaObservadaMs} ms |\n`;
texto+="\nTokens HTTP incluem decisor e produtor. Dez observações por braço, com banco em memória e históricos diferentes, não estimam P95 operacional, primeira resposta útil/completa no aparelho ou efeito causal isolado do Core. Nada novo foi comprovado em produção. Publicação não liberada.\n";
writeFileSync(destino,texto);writeFileSync(indicePath,JSON.stringify({respostasCompletas:indice.length,indice,vereditoSemantico:"não emitido",producaoAlterada:false},null,2));console.log(JSON.stringify({arquivo:destino,respostasCompletas:indice.length,semantica:"não avaliada automaticamente",modeloNovo:0}));
