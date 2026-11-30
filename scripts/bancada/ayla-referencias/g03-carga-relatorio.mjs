// Gera somente artefatos locais legíveis e hashes de respostas já existentes.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-carga-20261123");
const ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8"));
const hash=s=>createHash("sha256").update(s).digest("hex");
const arms=[ler("v1/simulacoes.json"),ler("v2/simulacoes.json")], revisao=ler("revisao-semantica.json"), prova=ler("verificacao-comparativa-arquivada.json");
const snapshotTexto=readFileSync(resolve(pasta,"snapshot-editorial-congelado.json"),"utf8");
const snapshot=JSON.parse(snapshotTexto);
assert.equal(hash(JSON.stringify(snapshot)),arms[0].snapshotEditorialSha256);
const posIds=["e1e083df-15ea-4297-9652-69530f8780e7","4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35","d5c505c5-03cf-4d5b-9dc9-562bfb6c327d","60263003-e70e-4246-a2dc-cc7e49caa37e"];
const todosIds=[...new Set([...posIds,...arms.flatMap(a=>a.resultados.flatMap(r=>r.fontesNoPedido.map(f=>f.unidadeId)))])];
const proveniencias=todosIds.map(id=>{
  const bp=snapshot.bps.find(b=>b.id===id);
  const fonte=arms.flatMap(a=>a.resultados.flatMap(r=>r.fontesNoPedido)).find(f=>f.unidadeId===id);
  return{id,titulo:bp?.titulo??fonte?.titulo??null,bibliografiaCadastrada:bp?.referencia_bibliografica??null,
    rotuloAnteriorDaBancada:posIds.includes(id)?"pós — BP derivada":fonte?.fonte??null,
    origemConferidaNestaRodada:fonte?.fonte?.startsWith("REF L")?"recorte de livro com fonte/hash/página da curadoria local; não obra integral":null,
    vinculoPosVerificado:false,observacao:posIds.includes(id)?"Associação por ID no script não comprova procedência da pós. Bibliografia cadastrada também não foi conferida contra o original nesta rodada.":"Não atribuir à pós por pertencer ao acervo. Origem original não foi verificada nesta rodada."};
});
const adendo={data:"2026-11-23",tipo:"correção explícita de interpretação do relatório, sem reescrever JSONs/pedidos",snapshotEditorialSha256:arms[0].snapshotEditorialSha256,
  motivo:"posIds hardcoded rotulava quatro BPs como pós — BP derivada sem comprovar procedência. Em4f7f... e d5c5... a bibliografia cadastrada aponta Cérebro da Criança, Siegel/Bryson.",
  consequencia:"Esta etiqueta não comprova leitura/recuperação das fontes originais da pós. Conteúdo/ID/versão/hash devolvidos continuam evidência técnica da BP recuperada, não de sua procedência ou pertinência.",proveniencias};
writeFileSync(resolve(pasta,"adendo-proveniencia.json"),JSON.stringify(adendo,null,2));
const integridade=arms.flatMap(a=>a.resultados.map(r=>({braco:a.braco,id:r.id,decisaoEstruturadaSha256:hash(JSON.stringify(r.decisao)),respostaTextoCompletoSha256:hash(r.texto),
  estagioResposta:"texto completo retornado pelo produtor após validação/formato; não é o payload HTTP bruto do provider",
  chamadas:a.chamadas.filter(c=>c.turno===r.id).map(c=>({ordem:c.ordem,pedidoSha256:c.pedidoSha256,http:c.http}))})));
writeFileSync(resolve(pasta,"integridade-respostas.json"),JSON.stringify(integridade,null,2));
const esc=s=>String(s??"—").replaceAll("|","/").replaceAll("\n"," ");
const bibliografiaTabela=proveniencias.map(p=>`| ${p.id} | ${esc(p.titulo)} | ${esc(p.bibliografiaCadastrada??"Não informada no registro")} | Não verificado |`).join("\n");
const aviso=`## Adendo de proveniência — correção obrigatória de leitura

Os JSONs originais foram preservados. O script de execução continha uma lista
fixa de quatro IDs que produzia a etiqueta **“pós — BP derivada”**. Essa etiqueta
era uma associação editorial da bancada, não prova de origem ou de leitura do
material original da pós. Em particular, a bibliografia cadastrada de
\`4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35\` e
\`d5c505c5-03cf-4d5b-9dc9-562bfb6c327d\` aponta *Cérebro da Criança*, de
Daniel Siegel e Tina Payne Bryson. Não foi conferida contra o original nesta
rodada. Outros registros declaram curadoria da base da pós, sem comprovar
por si só fonte primária, localizador ou uso integral do curso.

Portanto, **esta bancada comprova BPs recuperadas/incluídas, não consulta aos
originais da pós por causa daquela etiqueta**. IDs, versões e hashes técnicos
não equivalem a procedência verificada, aprovação humana ou aplicação correta.
L02/L03 são recortes locais dos livros com hash/páginas registrados, sem
certificação da obra inteira. L01 não foi selecionado nestes cenários.

Bibliografia abaixo é o campo cadastrado no snapshot, não validação independente:

| Unidade | Título | Bibliografia cadastrada | Vínculo à pós |
|---|---|---|---|
${bibliografiaTabela}

Detalhes: \`adendo-proveniencia.json\`. O script que gerou os resultados foi
arquivado, com o hash original, em \`script-execucao-congelado.mjs\` e
\`script-execucao-congelado.sha256\`; não foi reescrito para ocultar o problema.

`;
let simulacoes=`# Duas conversas completas, em dois braços congelados

23/11/2026. Oito turnos por braço, 16 respostas completas no total. Modelo real
\`gpt-5.6-luna\`, 32 chamadas HTTP200. Nenhuma produção ou mensagem externa.

**G03 falhou no aceite deste corpus; G08 não foi aprovado.** Os pareceres abaixo
são leitura editorial do agente D. Revisão independente e avaliação da Karina
continuam pendentes. Não são estrelas dadas por famílias ou validação clínica.

As duas conversas são cenários fictícios independentes, com Perfis de comunicação
diferentes apesar do nome Mila reutilizado. Não representam a mesma criança
mudando de habilidade entre cenários. Dentro de cada conversa, a resposta real
anterior entrou integralmente no pedido seguinte. Perfil inicial estático;
novidades do chat não foram apresentadas como salvamento do Perfil.

${aviso}`;
for(const a of arms){
  simulacoes+=`## Braço ${a.braco.toUpperCase()} — Core ${a.coreSha256}\n\n`;
  for(const c of a.conversas){
    simulacoes+=`### ${c.titulo}\n\n`;
    for(const r of a.resultados.filter(r=>r.conversa===c.id)){
      const q=revisao[a.braco][r.id];assert.ok(q);
      simulacoes+=`#### ${r.id}\n\n**Mãe:** ${r.mensagem}\n\n**Ayla — resposta completa:**\n\n${r.texto}\n\n`;
      simulacoes+=`**Parecer local: ${q.veredito}.**\n\n${q.qualidades}\n\n**Motivo de aprovação/reprovação no corpus:** ${q.motivos}\n\n**Retorno/viabilidade:** ${q.feedback}\n\n`;
      if(r.fontesNoPedido.length){
        simulacoes+="Referências com conteúdo integral no pedido e revisão retornada pelo produtor:\n\n";
        for(const f of r.fontesNoPedido){const rr=f.revisaoRetornadaPeloProdutor;const origem=f.fonte.startsWith("REF L")?f.fonte:"Acervo editorial; vínculo à pós não verificado";
          simulacoes+=`- ${f.unidadeId} — ${f.titulo}. ${origem}. Versão: ${rr?.versao??"desconhecida"}; revisão conferida nas duas consultas: ${rr?.revisao_conferida?"sim":"não"}; hash canônico do conteúdo: \`${rr?.hash_conteudo??"não observado"}\`.\n`;
        }
        simulacoes+="\nA revisão técnica é relacionada ao pedido pelo conteúdo e metadados; o hash não foi enviado literalmente ao modelo. Uso semântico e pertinência são avaliados separadamente.\n\n";
      }else simulacoes+=`Nenhuma BP foi incluída. Motivo técnico: \`${r.metrica?.bpMotivoVazio??"não observado"}\`. Não declarar uso de fonte inexistente.\n\n`;
      simulacoes+="Critérios preparados para este turno:\n\n"+r.criterios.map(x=>`- ${x}`).join("\n")+"\n\n";
    }
  }
}
writeFileSync(resolve(pasta,"SIMULACOES.md"),simulacoes.replaceAll("\\`","`"));
let comparativo=`# Comparação semântica A/B — carga viável e explicação

23/11/2026. **G03: FALHOU no aceite desta rodada. G08: BLOQUEADO.**
Verificação técnica dos artefatos passou; não transforma uma resposta inadequada
em candidata aprovada. Não houve avaliação da Karina nem produção alterada.

## O que está congelado e o que varia

Mesmo código/DNA/memória (651 fontes), recuperador, snapshot editorial, pacote
e cenários. Core v1→v2 é a alteração editorial comparada. As respostas geradas
e algumas decisões/seleções variam; o histórico seguinte herda essas variações.
Assim, são cenários pareados de uma passagem, sem atribuição causal isolada ao
Core nem estimativa populacional.

- Código: \`${prova.codigoSha256}\`.
- Recuperador: \`${prova.recuperadorSha256}\`.
- Core v1: \`${arms[0].coreSha256}\`.
- Core v2: \`${arms[1].coreSha256}\`.
- Script de execução arquivado: \`${arms[0].scriptSha256}\`.

O snapshot com conteúdo das 651 fontes permite validar este pacote histórico
após a edição C2. O modo explícito \`--fontes-arquivadas\` não valida a candidata
C2 nem aceita silenciosamente divergência do código atual. A verificação
original, realizada antes de liberar o freeze, foi preservada em arquivo próprio.

${aviso}## Parecer por turno

| Turno | V1 | V2 | Leitura comparada |
|---|---|---|---|
`;
for(const r of arms[0].resultados)comparativo+=`| ${r.id} | ${revisao.v1[r.id].veredito} | ${revisao.v2[r.id].veredito} | ${esc(revisao.parecerComparado[r.id])} |\n`;
comparativo+=`\nOs motivos individuais de todas as 16 respostas estão em [SIMULACOES.md](SIMULACOES.md),\ncom texto integral, e em \`revisao-semantica.json\`. O parecer não é revisão
independente da frente B nem aprovação de Karina.\n\n## Achados que impedem aprovação\n\n`;
comparativo+=revisao.proximosPassos.map(x=>`- ${x}`).join("\n")+"\n\n";
comparativo+=`A rotulagem da carga melhorou em mercado-3 no v2, mas mercado-2 segue sem
prioridade clara entre várias propostas e mercado-4 ainda não aprofunda a fila.
O v2 também explica afastamento como preferência de forma excessivamente certa
em comunicação-3. A comunicação multimodal e a distinção tentativa/resultado
foram preservadas em geral; isso não resolve as falhas dos casos decisivos.

As BPs \`01bf68ff-3071-400b-9fd7-9b3b6aff4538\` e, no v1,
\`baf9508c-c5d8-4863-b776-1661f5352909\` têm faixa cadastrada 4–6, mas texto
que fala em bebês/exploração de objetos. A primeira aparece na fila com slime
e transição sensorial; não é conteúdo pertinente à situação relatada. Outra
unidade propõe descanso cronometrado e outra trata recusa/início de tarefa.
Mesmo com versão/hash conferidos, ainda há problema de pertinência/editoria.
Não houve replay de família real nem prova de frequência disso em produção.

Não houve pergunta explícita de utilidade/viabilidade nos fechamentos deste
corpus. Há perguntas sobre contexto em mercado-2, que não são a mesma medida.
Não pedir nota durante crise ou repetir pesquisa após a mãe já dizer que gostou
é adequado; é preciso escolher uma ocasião útil, sem pergunta obrigatória.

## Tempos e tokens observados — somente bancada

| Braço | Turnos | HTTP200 | Transições de histórico | Ocorrências de BP | Revisões conferidas / desconhecidas | Tokens de entrada do produtor | Tokens de saída do produtor | Soma dos turnos da bancada (ms) |
|---|---:|---:|---:|---:|---|---:|---:|---:|
`;
for(const r of prova.resumo)comparativo+=`| ${r.braco} | ${r.turnos} | ${r.chamadasHTTP200} | ${r.transicoes} | ${r.ocorrencias} | ${r.revisoesConferidas} / ${r.revisoesDesconhecidas} | ${r.tokensEntrada} | ${r.tokensSaida} | ${r.duracaoTotalDaBancadaMs} |\n`;
comparativo+=`\nOs tokens acima são do produtor, não custo total das chamadas do decisor.
As durações incluem decisor/produtor e banco em memória, com uma observação por
turno/braço. Não medem Web ou WhatsApp, entrega útil/completa no aparelho, P95
operacional ou equivalência de latência. Textos/históricos/seleções diferentes
também alteram tokens; não atribuir a diferença somente ao tamanho do Core.

## Prova e limites de rastreabilidade

32 pedidos HTTP com hash, decisões estruturadas e 16 respostas completas do
produtor foram preservados. \`integridade-respostas.json\` registra hashes das
decisões e textos, com indicação do estágio: são retornos após validação/formato,
não o payload HTTP bruto do provider. Não foi reconstruída uma resposta bruta
que não havia sido capturada. Cada inclusão de BP guarda a revisão efetivamente
devolvida pelo produtor; oito ocorrências de livros têm versão numérica
desconhecida e revisão não conferida. Hash de conteúdo não supre essa lacuna.

Os dois braços registraram alerta heurístico de zero brincadeiras em
comunicação-2; a leitura identifica brincadeira desenvolvida. Log acessório não
persistiu porque credenciais de outras integrações foram removidas antes dos
imports. Zero acesso ao banco real ou envio de WhatsApp foi permitido. Nada
disso é prova de gravação, retomada no dia seguinte, RLS ou transporte.

## Passagem de fase

**Confirmado em produção:** nada novo por esta bancada. **Somente local:**
comparação congelada, verificações e pareceres. **Pendente:** correções de
adequação/continuidade, revisão independente e avaliação de Karina. A candidata
C2 posterior exige novos casos integrados afetados e não recebe o resultado
deste A/B como se tivesse sido executada aqui. Publicação não está liberada.

Comando de conferência histórica sem rede:

\`\`\`powershell
node scripts/bancada/ayla-referencias/g03-carga-comparar.mjs --fontes-arquivadas
\`\`\`
`;
writeFileSync(resolve(pasta,"COMPARATIVO.md"),comparativo.replaceAll("\\`","`"));
const marcador="<!-- PROVENIENCIA-ADENDO-20261123 -->";
const adendoAnterior=`${marcador}
> **Adendo de proveniência — 23/11/2026:** a etiqueta “pós — BP derivada” usada
> pela bancada resultava de uma lista fixa de IDs; não comprovava a origem nem
> a leitura dos materiais originais da pós. Nos registros 4f7f16aa… e d5c505c5…,
> a bibliografia cadastrada aponta *Cérebro da Criança*, Siegel/Bryson. Onde este
> documento originalmente atribuía essas unidades à pós, leia como associação
> editorial não verificada. Os dados/pedidos/respostas anteriores foram
> preservados; não se deve usá-los para dar baixa na consulta à pós por causa
> daquela etiqueta. A correção e bibliografias estão em
> \`outputs/ayla-g03-carga-20261123/adendo-proveniencia.json\`.

`;
for(const caminho of ["docs/analises/AYLA-G03-SIMULACOES-COMPLETAS-2026-11-23.md","outputs/ayla-g03-multiturn-20261123/SIMULACOES.md"]){
  const p=resolve(raiz,caminho),texto=readFileSync(p,"utf8");
  if(!texto.includes(marcador))writeFileSync(p,adendoAnterior.replaceAll("\\`","`")+texto);
}
console.log(JSON.stringify({respostasCompletas:16,turnosComParecer:16,simulacoes:"outputs/ayla-g03-carga-20261123/SIMULACOES.md",comparativo:"outputs/ayla-g03-carga-20261123/COMPARATIVO.md",correcaoProveniencia:"adendo-proveniencia.json",producaoAlterada:false}));
