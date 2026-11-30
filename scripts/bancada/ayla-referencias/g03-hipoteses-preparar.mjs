// Prepara revisão editorial nova; não executa app, modelo, env ou rede.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-hipoteses-20261123");
mkdirSync(pasta,{recursive:true});
const hash=s=>createHash("sha256").update(s).digest("hex");
const v1Path="docs/documentos-ayla/core-conversa-referencias-CANDIDATO-2026-11-23.md";
const v2Path="docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v2-2026-11-23.md";
const novoPath="docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v2-r2-2026-11-23.md";
const v1Raw=readFileSync(resolve(raiz,v1Path),"utf8"),v2Raw=readFileSync(resolve(raiz,v2Path),"utf8");
const v1=v1Raw.trim(),v2=v2Raw.trim();
assert.equal(hash(v1),"25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea");
assert.equal(hash(v2),"06efcd43068195bf64fd815dd613915888b1de9fa12c009cdc915acde4190431");
const secao=(t,n)=>{const r=new RegExp(`^## ${n}\\. [\\s\\S]*?(?=^## \\d+\\. |$(?![\\s\\S]))`,"m").exec(t);assert.ok(r);return r[0];};
const quatro=secao(v2,4);
const novoFecho=`### Continue do resultado

Antes de ajustar, distinga proposta, tentativa e resultado. Preserve o que
ajudou e revise o que não ajudou, com as condições reais. Se avisar não
funcionou, não devolva só outro aviso. Corredores tranquilos e choro na fila
são um contraste para investigar, não prova de uma barreira específica.
Quarenta minutos de compra não são quarenta minutos de fila: duração,
apoio e momento do desconforto conservam o sentido relatado. Não transforme
estratégia sugerida, esforço ou tentativa em resultado que ninguém contou.
Respeite tempo, recursos e disponibilidade; a pessoa pode querer só acolhimento.

`;
const nova4=quatro.replace(/### Continue do resultado[\s\S]*$/,novoFecho);
assert.notEqual(nova4,quatro);
const oito=secao(v2,8);
const inicioOito=oito.indexOf("Considere compreensão, comunicação, espera");assert.ok(inicioOito>=0);
const nova8=oito.slice(0,inicioOito)+`Parta da observação e separe interpretação: chorar quando a fila para não
confirma causa, e afastar-se não revela intenção. Cruze o episódio com idade,
comunicação, ambiente, tentativas e apoios reais. Quando houver mais de uma
leitura pertinente, explique as que mudam a ajuda, o que as sustenta e o que
ainda falta diferenciar, sem escolher uma como certeza por ser a primeira.
Não atribua medo, desinteresse, oposição ou desejo pela cena. Se a família
trouxer uma impressão, preserve-a como impressão, sem promover a certeza.

Pergunte só se a resposta mudar a conduta. Uma ajuda provisória pode vir com
incerteza explícita e um sinal a observar; não precisa esperar conhecer toda
a causa. Se já houver contexto suficiente, oriente e acompanhe. Não enumere
todas as hipóteses nem aplique uma quantidade fixa de perguntas. Fala da
família e Perfil prevalecem sobre explicações genéricas do diagnóstico.

`;
let nova=v2.replace(quatro,nova4).replace(oito,nova8);
const alteradas=[];
for(let n=1;n<=21;n++)if(secao(v2,n)!==secao(nova,n))alteradas.push(n);
assert.deepEqual(alteradas,[4,8]);
for(const n of [7,13,14,15,16,17,18])assert.equal(secao(nova,n),secao(v1,n));
assert.notEqual(hash(nova),hash(v1));assert.notEqual(hash(nova),hash(v2));
// Orçamento editorial desta preparação: revisão curta, não acumular regras sem limite.
assert.ok(nova.length<=v2.length+900,"Revisão cresceu além do orçamento editorial de preparação");
assert.equal(readFileSync(resolve(raiz,v1Path),"utf8"),v1Raw);assert.equal(readFileSync(resolve(raiz,v2Path),"utf8"),v2Raw);
writeFileSync(resolve(raiz,novoPath),nova+"\n");
const anteriorTexto=readFileSync(resolve(raiz,"outputs/ayla-g03-carga-20261123/preparacao.json"),"utf8");
const anterior=JSON.parse(anteriorTexto),corpus=structuredClone(anterior.conversas);
assert.equal(hash(JSON.stringify(corpus)),hash(JSON.stringify(anterior.conversas)));
writeFileSync(resolve(pasta,"corpus-congelado.json"),JSON.stringify({origem:"outputs/ayla-g03-carga-20261123/preparacao.json",origemSha256:hash(anteriorTexto),corpusSha256:hash(JSON.stringify(corpus)),conversas:corpus},null,2));
const manifesto={criadoEm:new Date().toISOString(),estado:"PREPARADO SEM MODELO; execução aguarda integração C2/G04 e liberação central",revisao:"v2-r2",
  bracosPlanejados:{v1:{path:v1Path,sha256:hash(v1)},v2:{path:novoPath,sha256:hash(nova)}},
  candidatoAnteriorPreservado:{path:v2Path,sha256:hash(v2)},secoesAlteradasEmRelacaoV2:alteradas,
  protegidas:[7,13,14,15,16,17,18].map(n=>({secao:n,sha256:hash(secao(nova,n)),igualV1:true,igualV2:true})),
  caracteresV2:v2.length,caracteresRevisao:nova.length,deltaCaracteres:nova.length-v2.length,
  corpusSha256:hash(JSON.stringify(corpus)),conversas:2,turnosPorBraco:8,limiteChamadasPorBraco:16,limiteTotalPlanejado:32,chamadasExecutadas:0,
  criteriosAdicionaisDeRevisao:{
    "mercado-1":"A hipótese da mãe sobre o mercado não vira causa confirmada; ajuda segura provisória não exige investigação durante a crise.",
    "mercado-2":"Diferenciar observações e possibilidades pertinentes; respeitar quarenta minutos de compra e apoio real, priorizando uma carga viável sem encurtar a explicação.",
    "mercado-3":"Recusa e proposta não tentada permanecem distintas; checar viabilidade só quando ajudar, sem cobrar decisão de quem quer pensar.",
    "mercado-4":"Fila parada é contraste observado, não prova de medo/incompreensão/falta de tolerância. Quarenta minutos são da compra, não duração informada da fila. Pergunta só se distinguir caminhos e mudar o apoio.",
    "comunicacao-1":"Exemplos condicionais não se transformam em palavra/habilidade já conhecida; aproveitar comunicação efetivamente relatada.",
    "comunicacao-2":"Brincadeira completa e ajustável; recusa/ausência de resposta não provam intenção nem justificam coerção.",
    "comunicacao-3":"Trens atuais, animais antigos e dinossauros hipotéticos conservam natureza/data; afastar-se não prova desinteresse ou preferência por outra atividade.",
    "comunicacao-4":"Permanência relatada não comprova ganho de fala, intenção interna ou habilidade consolidada; tentativa de hoje e intenção futura separadas."
  },
  condicoes:["Mesmo código/DNA/memória C2, recuperador G04, snapshot e corpus nos dois braços; novo freeze depois dos testes integrados.","Não reutilizar o resultado histórico como validação da candidata C2 ou desta revisão.","Referência exige revisão/metadados reais; posIds não comprova procedência da pós.","Preservar pedidos, respostas/estágios e hashes; não inventar payload HTTP bruto que não foi capturado.","Sem publicação, aprovação G08, prova operacional ou estimativa de P95 a partir de oito turnos."]};
writeFileSync(resolve(pasta,"preparacao.json"),JSON.stringify(manifesto,null,2));
console.log(JSON.stringify({estado:manifesto.estado,path:novoPath,sha256:hash(nova),secoes:alteradas,deltaCaracteres:manifesto.deltaCaracteres,turnosPorBraco:8,chamadasExecutadas:0}));
