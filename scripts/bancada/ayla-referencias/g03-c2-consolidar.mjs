// Composição dos pareceres qualitativos dos agentes, revisados pelo coordenador.
// Não avalia qualidade por regex, não chama modelo e não altera o app.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const pasta="outputs/ayla-g03-c2-20261123",destino=`${pasta}/revisao-semantica.json`;
assert.ok(!existsSync(destino),"Preservar parecer anterior");
const ler=p=>JSON.parse(readFileSync(`${pasta}/${p}`,"utf8")),h=v=>createHash("sha256").update(v).digest("hex");
const conversa=ler("revisao-conversa-c.json"),fontes=ler("revisao-fontes-b.json"),prova=ler("verificacao-comparativa.json");
assert.equal(prova.veredito,"PASSOU");assert.equal(prova.totalChamadasHTTP200,32);
const texto=v=>typeof v==="string"?v:Array.isArray(v)?v.join("\n\n"):JSON.stringify(v);
const resultado={
  criadoEm:new Date().toISOString(),veredito:"FALHOU",escopo:"Aprovação integral da candidata; não reprova a integridade estrutural da bancada",
  resumo:"A comparação integrada foi executada e preserva 16 respostas completas. Os checks locais do pacote C2 V3 passaram, mas a candidata v2-r2 ainda FALHOU para aprovação integral: a carga de ações permanece em mercado-2/4 e a seleção/contexto de referências falhou em mercado-3. Houve ganhos observáveis em comunicação sem cobrança e respeito a recusa/não tentativa; eles não anulam os bloqueios. Esta é uma prévia para revisão da Karina, sem publicação.",
  "v1":{},"v2-r2":{},parecerComparado:{},
  limitacoes:[
    "Uma passagem por oito turnos/braço, com histórias efetivamente encadeadas. Os contextos posteriores divergem pela própria geração; não isola causalidade nem variância do Core.",
    "Perfis fictícios e declarados; a bancada não executa escritores de memória, combinados, estrelas, lembretes ou ferramentas de criação. Falas não comprovam ações.",
    "Representa o motor experimental WhatsApp/simulador; não homologa o system separado da Web, transporte, RLS/PostgREST ou todos os escritores legados.",
    "Os recortes de Me Ajuda a Falar e Cérebro Singular estavam nos pedidos pertinentes. Manual neurodivergência não foi observado neste corpus; nenhuma inclusão comprova leitura integral dos livros ou dos originais da pós.",
    "Revisão/hash conferidos entre leituras não significam aprovação editorial humana. Os rascunhos dos livros foram habilitados somente na fixture de teste.",
    "Scores e motivos individuais de descarte não foram registrados. A revisão distingue candidatas SQL, fontes injetadas, aplicação observável e inferências não comprovadas.",
    "Tempos/tokens desta bancada não medem P95, primeira resposta útil ou resposta completa em aparelhos/canais reais. Não há garantia de latência em produção.",
    "As avaliações são qualitativas dos agentes e do integrador, não estrelas de famílias, validação clínica, aprovação da Karina ou fechamento dos gates. Não houve mudança funcional durante os braços."
  ],
  proximosPassos:[
    "Submeter os diálogos completos à revisão da Karina no G08, incluindo as falhas, sem considerar essa revisão autorização de publicação.",
    "Corrigir a condução de mercado-2/4 preservando profundidade e hipóteses, com uma estratégia efetivamente escolhida e carga compatível com quarenta minutos sozinha, sem preparo extra. Contingências de segurança ficam separadas das tarefas planejadas.",
    "Revisar editorialmente BP-SEN-06 e a pertinência contextual de BP-TRA-05, confrontando originais/campos/público/objetivo no mecanismo existente. Não aplicar blacklist ou quarentena silenciosa nem validar a substituta automaticamente.",
    "Reproduzir os novos erros como negativos e preservar controles legítimos antes de corrigir; novo código exige outra versão e verificações afetadas. Não apenas acrescentar instrução genérica.",
    "Concluir portas legadas e prova de escrita/leitura no G02, rastreabilidade/latência de canal no G00/G07, aprovação editorial G01/G04 e contratos integrados G05/G06 antes da aprovação integral/publicação."
  ],
  pareceresOriginais:{conversa:{path:"revisao-conversa-c.json",sha256:h(readFileSync(`${pasta}/revisao-conversa-c.json`))},fontes:{path:"revisao-fontes-b.json",sha256:h(readFileSync(`${pasta}/revisao-fontes-b.json`))}},
  revisaoCoordenador:"Leu integralmente os 16 textos; confrontou quadro do corpus, Perfil, fontes SEN-06/TRA-05 e os pareceres independentes. Mantém a separação entre falha de seleção e texto que não a reproduziu.",
  aprovacaoKarina:"pendente",gatesEncerrados:[],producaoAlterada:false,publicacaoAutorizada:false
};
for(const braco of ["v1","v2-r2"]) {
  const r=ler(`${braco}/simulacoes.json`);assert.equal(r.resultados.length,8);
  for(const turno of r.resultados){
    const c=conversa[braco]?.[turno.id],b=fontes[braco]?.[turno.id];assert.ok(c&&b,`Parecer ausente ${braco}/${turno.id}`);
    assert.ok(c.veredito&&c.motivos&&c.feedback&&b.fontes&&b.vereditoFonte);
    const falhou=c.veredito==="FALHOU"||b.vereditoFonte==="FALHOU";
    const ressalvas=c.veredito==="PASSOU COM RESSALVAS"||b.vereditoFonte==="PASSOU COM RESSALVAS";
    resultado[braco][turno.id]={veredito:falhou?"FALHOU":ressalvas?"PASSOU COM RESSALVAS":"PASSOU",vereditoConversa:c.veredito,vereditoFontes:b.vereditoFonte,
      motivos:`${texto(c.motivos)}\n\nCondução: ${c.veredito}. Seleção/aplicação de referências: ${b.vereditoFonte}.${b.vereditoFonte==="FALHOU"?" Em mercado-3, o bloqueio de fontes existe mesmo sem repetição literal dos fragmentos inadequados na resposta.":""}`,
      fontes:texto(b.fontes),feedback:texto(c.feedback)};
  }
}
for(const r of ler("v1/simulacoes.json").resultados){
  const comparado=conversa.parecerComparado?.[r.id];assert.ok(comparado,`Comparação ausente ${r.id}`);
  resultado.parecerComparado[r.id]=texto(comparado)+(r.id==="mercado-3"?" A conversa da candidata ficou mais focada, mas sua seleção de fontes foi reprovada; os dois vereditos não se anulam.":"");
}
assert.equal(resultado["v2-r2"]["mercado-4"].veredito,"FALHOU");
assert.equal(resultado["v2-r2"]["mercado-3"].vereditoFontes,"FALHOU");
writeFileSync(destino,JSON.stringify(resultado,null,2));console.log(JSON.stringify({veredito:resultado.veredito,pareceres:16,producaoAlterada:false}));
