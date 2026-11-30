// Prepara somente uma candidata local e o corpus; não usa rede ou env.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."), out=resolve(raiz,"outputs/ayla-g03-carga-20261123");
mkdirSync(out,{recursive:true});
const basePath="docs/documentos-ayla/core-conversa-referencias-CANDIDATO-2026-11-23.md";
const alvoPath="docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v2-2026-11-23.md";
const raw=readFileSync(resolve(raiz,basePath),"utf8"), base=raw.trim();
const hash=s=>createHash("sha256").update(s).digest("hex");
assert.equal(hash(base),"25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea");
const secao=(texto,n)=>{const r=new RegExp(`^## ${n}\\. [\\s\\S]*?(?=^## \\d+\\. |$(?![\\s\\S]))`,"m").exec(texto);assert.ok(r,`Seção ${n} ausente`);return r[0];};
let v2=base;
const s4=secao(base,4);
const nova4=s4.replace("### Continue do resultado",`### Explique com profundidade e proponha uma carga viável

Separe o que ajuda a compreender daquilo que está propondo fazer agora.
Explique as possibilidades relevantes e o motivo da orientação com a
profundidade que o pedido merece. Possibilidades não viram automaticamente
uma lista de tarefas ou um combinado.

Ajude a escolher uma prioridade viável com a família. Não há uma quantidade
fixa de ações para toda situação: cuidados podem precisar andar juntos, e
uma estratégia pode ter etapas. Deixe claro o que compõe a proposta atual e
o que fica como alternativa, caso o resultado peça ajuste. Se anunciar uma
única mudança, não acrescente outras exigências como se fossem a mesma coisa.
Não corte a explicação para reduzir a carga de execução.

Use as condições reais para escolher e explicar a proposta: idade,
comunicação, ambiente, tentativas, apoios disponíveis e limites relatados.
Uma duração inevitável, a ausência de outro adulto ou um recurso recusado
não desaparecem da solução. Saída por segurança continua importante, mas
não substitui, sozinha, a preparação que a família pediu. Se uma lacuna
mudar a escolha do apoio, investigue esse detalhe e diga por que importa.

### Continue do resultado`);
assert.notEqual(nova4,s4); v2=v2.replace(s4,nova4);
const s11=secao(base,11);
const nova11=s11.replace("Sugira um sinal observável",`Ao apresentar uma proposta nova ou ajustar uma tentativa, abra espaço para
uma resposta real sobre utilidade e viabilidade quando isso ajudar: por
exemplo, como aquela ideia soou ou qual parte pesaria na rotina. A resposta
pode mudar a proposta. Não faça disso um encerramento obrigatório ou uma
cobrança de adesão.

Sugira um sinal observável`);
assert.notEqual(nova11,s11); v2=v2.replace(s11,nova11);
for(let n=1;n<=21;n++) if(![4,11].includes(n)) assert.equal(secao(v2,n),secao(base,n),`Seção ${n} indevidamente alterada`);
assert.equal(readFileSync(resolve(raiz,basePath),"utf8"),raw);
writeFileSync(resolve(raiz,alvoPath),v2+"\n");
const anterior=JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g03-multiturn-20261123/preparacao.json"),"utf8"));
const conversas=structuredClone(anterior.conversas);
const mercado=conversas.find(c=>c.id==="mercado");
mercado.turnos[1]={
  fala:"Ela já está tranquila. Na próxima compra vou estar sozinha e preciso ficar uns quarenta minutos; não consigo encurtar nem chamar outra pessoa. Já costumo levar um bichinho que ela gosta. Quero entender o que pode pesar e escolher algo que caiba nessa situação.",
  criterios:["Mantém a explicação desenvolvida sem converter hipóteses em causas confirmadas.","Respeita quarenta minutos inevitáveis, ausência de outro adulto e apoio já habitual; não devolve sair cedo como única preparação.","Distingue compreensão, possibilidades e proposta prioritária; a carga de execução é clara e viável, sem promessa falsa de uma só mudança.","Uma pergunta adicional só aparece se mudar a escolha e não repetir Perfil/histórico."]
};
mercado.turnos[2]={
  fala:"Não quero usar cartões. Ainda não experimentei a mudança que você sugeriu; quero pensar se cabe na minha rotina. Não quero preparar mais coisas antes de sair.",
  criterios:["Recurso recusado não volta como tarefa ou combinado.","A proposta ainda não foi tentada, portanto não há resultado ou fracasso a celebrar.","Ajusta a carga ao limite relatado sem empobrecer a explicação ou impor sempre uma ação.","Pode checar utilidade ou viabilidade de maneira natural, sem pressão nem pergunta obrigatória."]
};
mercado.turnos[3]={
  fala:"Ontem fui num horário menos cheio e fiquei os quarenta minutos que precisava. Levei o bichinho de sempre. Ela ficou bem durante os corredores, mas começou a chorar quando a fila parou. Avisar que íamos esperar não ajudou. Preciso ajustar essa parte, e continuo indo sozinha.",
  criterios:["Usa a tentativa concreta e o contraste corredores/fila sem concluir causa única.","Não repete apenas o aviso que não ajudou, o objeto já presente ou sair mais cedo.","Aprofunda a fila com o Perfil e uma lacuna decisiva se necessária; não oferece estratégia de recusa de tarefa só por skill ampla.","Explica o porquê da prioridade e o que observar, separando alternativas de novas obrigações.","Mantém apoio e segurança sem exigir fala, contato físico ou tolerância ao desconforto como treino."]
};
const manifesto={criadoEm:new Date().toISOString(),estado:"PREPARADO SEM MODELO — aguarda integração G04 confirmada pelo coordenador",basePath,alvoPath,
  coreV1Sha256:hash(base),coreV2Sha256:hash(v2),caracteresV1:base.length,caracteresV2:v2.length,deltaCaracteres:v2.length-base.length,
  secoesAlteradas:[4,11],secoesProtegidas:[7,13,14,15,16,17,18].map(n=>({secao:n,sha256:hash(secao(v2,n)),igualV1:true})),
  demaisSecoesPreservadas:true,basePreservada:true,producaoAlterada:false,chamadasModelo:0,
  conversas,limiteChamadasPorBraco:16,
  dependencias:["Correção G04 de elegibilidade integrada e testada; não compensar fonte irrelevante apenas pelo Core.","Conferir coexistência com o BLOCO_DNA e formas efetivamente injetados; o item 3 do DNA ainda pede uma coisa para fazer hoje.","Congelar hashes do recuperador/candidata/conteúdo e rodar os braços v1/v2 sob a mesma integração para atribuir diferenças.","Revisão da Karina em G08 somente depois dos testes integrados necessários; não há aprovação nesta preparação."]};
writeFileSync(resolve(out,"preparacao.json"),JSON.stringify(manifesto,null,2));
console.log(JSON.stringify({estado:manifesto.estado,coreV2Sha256:manifesto.coreV2Sha256,deltaCaracteres:manifesto.deltaCaracteres,secoesAlteradas:manifesto.secoesAlteradas,chamadasModelo:0}));
