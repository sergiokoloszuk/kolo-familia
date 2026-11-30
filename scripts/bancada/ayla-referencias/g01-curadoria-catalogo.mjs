// G01 editorial: índice auditável de ponteiros, não biblioteca de runtime.
// Zero rede. Nenhuma unidade é criada, importada, ativada ou copiada neste script.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const hash = v => createHash("sha256").update(v).digest("hex");
const pacotePath = "docs/documentos-ayla/referencias-piloto-2026-11-23.json";
const pacoteTexto = readFileSync(pacotePath, "utf8"), pacote = JSON.parse(pacoteTexto);
const snapshotPath = "tmp/ayla-referencias-snapshot.json";
const snapshot = JSON.parse(readFileSync(snapshotPath, "utf8"));
const provaPosPath = "outputs/ayla-referencias-piloto/pos-consulta.json";
const provaPos = JSON.parse(readFileSync(provaPosPath, "utf8"));
const auditoriaAnteriorPath = "docs/auditorias/pos-conhecimento-ab-2026-09-24.md";
const fontes = [
  {id:"REF P01-A",titulo:"Manual de Diretrizes Clínicas e Base de Conhecimento para a IA Ayla",arquivo:"docs/documentos-ayla/material-pos-v1-ORIGINAL.md",formato:"markdown",cobertura:"Texto dos resumos; não equivale aos originais das aulas/artigos da pós.",integralidadeObra:"não comprovada",tipo:"síntese formativa recebida; alegações e referências precisam de conferência por unidade"},
  {id:"REF P01-B",titulo:"Compêndio de Neurodesenvolvimento: Guia Mestre de Pós-Graduação em TEA",arquivo:"docs/documentos-ayla/material-pos-compendio-v1-ORIGINAL.md",formato:"markdown",cobertura:"Texto dos resumos; números entre colchetes do NotebookLM não identificam sozinhos a publicação original.",integralidadeObra:"não comprovada",tipo:"síntese formativa recebida; referências primárias ainda não resolvidas integralmente"},
  {id:"REF L01",titulo:"Manual das Habilidades de Neurodivergência para Autismo e TDAH",arquivoOriginalInformado:"H:/Meu Drive/A GPT DOT/Livros Neurodivergencia/Manual neurodivergencia.pdf",sha256:"4961e6f13ce5522843ad0102f3fd4cf6383810162e14c71b93c2c826b140e79e",paginasPdf:185,hashRecalculadoNestaRodada:false,cobertura:"Curadoria parcial anterior; piloto PDF6 e8, impressos17 e19. Não foi relido integralmente nesta rodada.",integralidadeObra:"não certificada",tipo:"livro de habilidades e propostas de autores; adaptação ao cuidador é editorial Kolo"},
  {id:"REF L02",titulo:"Me Ajuda a Falar",arquivo:"tmp/fontes-ayla/me-ajuda-a-falar.pdf",paginasPdf:73,cobertura:"Recortes anteriores; piloto PDF73, impresso105. Fonte fotografada inicia conteúdo no impresso34; obra integral não comprovada.",integralidadeObra:"não comprovada",tipo:"proposta de prática profissional/autor; não é prova independente de eficácia"},
  {id:"REF L03",titulo:"Cérebro Singular",arquivo:"tmp/fontes-ayla/cerebro-singular.pdf",paginasPdf:124,cobertura:"Recortes anteriores; piloto PDF9 e27–29. Nesta rodada foram conferidas visualmente PDF81–84; impressos125,126,127 visíveis, número da84 não visível.",paginasVisuaisDestaRodada:[{pdf:81,impressa:125},{pdf:82,impressa:126},{pdf:83,impressa:127},{pdf:84,impressa:null}],integralidadeObra:"não comprovada",tipo:"proposta de autora/contexto profissional; não é evidência científica independente"},
].map(f => f.arquivo ? {...f,sha256:hash(readFileSync(f.arquivo)),hashRecalculadoNestaRodada:true} : f);
for(const f of fontes.filter(f=>f.id.startsWith("REF L0")&&f.id!=="REF L01")) {
  const p=pacote.find(u=>u.curadoria.fonte===f.id); assert.equal(p.curadoria.sha256,f.sha256);
}
const temas = [
  ["comunicacao","Comunicação",["comunicacao","imitacao"],"A§3/§10; B Parte1/Tema2–3; L02/L03 acrescentam parceiros e exemplos situados.","Conferir fontes de diferenciais; não usar escada como condição de acesso à comunicação."],
  ["sensorial","Sensorial",["sensorial"],"A§4/§7 e B Parte1/Tema4; L01 oferece perspectiva adulta, ainda sem unidade sensorial aprovada neste pacote.","Não deduzir causa pela descrição geral; técnicas terapêuticas exigem escopo e revisão."],
  ["emocao","Emoções e crises",["emocional"],"A§6/§7; B segurança transversal; L01 acrescenta autocrítica do adulto, não causa da crise infantil.","Evitar explicações únicas, promessas de regulação e culpabilização."],
  ["autonomia","Autonomia",["autonomia"],"A§5 e B Parte1/Tema5 + Parte2; análise de barreiras e apoio ao primeiro passo.","Faixas etárias orientam contexto, não obrigação universal de desempenho."],
  ["rotina_transicoes","Rotina e transições",["rotina"],"A§5/§7; candidato L03 PDF81–84 revisado visualmente nesta rodada.","Candidato L03 permanece em revisão; não importar regra de5min ou desengajamento induzido."],
  ["foco_executivas","Foco e funções executivas",["foco"],"A§5–6; B Parte2/idade escolar; L01 tem potencial adulto além do recorte atual.","Distinguir compreender, começar, manter e executar; hipóteses não viram diagnóstico."],
  ["brincadeiras","Brincadeiras",["imitacao","comunicacao","socializacao"],"A§3; B Parte2; L03 piloto observa interesse antes de acrescentar fala/demanda.","Uma brincadeira completa e adaptável; não condicionar acesso à resposta desejada."],
  ["socializacao_escola","Socialização e escola",["socializacao","comunicacao"],"B Parte1/Tema6; L03 acrescenta recorte de participação compartilhada.","Ficar sozinho não prova preferência, incapacidade ou rejeição; falta contexto real."],
  ["aprendizagem","Aprendizagem",["aprendizado","foco"],"A§5; B Parte2/idade escolar; BP do primeiro passo.","Não homologar método pedagógico específico com essa BP."],
  ["motor","Motor",["motor"],"A§4/§7; B Parte1/Tema3–4 e Parte2; sem unidade desse tema no pacote prioritário.","Descrição diferencial não se converte em diagnóstico/exercício doméstico."],
  ["alimentacao","Alimentação",["nutricional"],"B Parte1/Tema5; sem unidade desse tema no pacote prioritário.","Trechos de extinção de fuga e alegações clínicas ficam em revisão especializada, fora de orientação automática."],
  ["desfralde_higiene","Desfralde e higiene",["autonomia"],"B Parte1/Tema5 aborda banheiro e constipação; higiene ampla não está comprovada por esse recorte.","Necessário localizar fontes de banho/dentes/cabelo; não inferir cobertura por proximidade temática."],
  ["sono","Sono",["sono"],"B Parte2/pré-escolar menciona sono; o mapa de16 temas indica outras fontes não conferidas nesta frente.","Não tratar menção como protocolo de sono ou insuficiência da pós inteira."],
  ["adolescencia","Adolescência",["autonomia","socializacao","comunicacao"],"A§5 e B Parte2/adolescência; sem unidade própria no pacote prioritário.","Agência, consentimento e contexto; não universalizar marcos do resumo."],
  ["vida_adulta","Vida adulta",["autonomia","comunicacao","meu_bem_estar"],"B Parte1/Tema7 + Parte2/vida adulta; L01 potencialmente complementar; recorte adulto clínico ainda não curado integralmente.","Não extrapolar orientação infantil nem classificar cuidador pelo diagnóstico da criança."],
  ["bem_estar_cuidador","Bem-estar de quem cuida",["meu_bem_estar"],"L01 PDF6/8 acrescenta acolhimento e autocompaixão; não substitui suporte social/profissional.","Adulto relata a cobrança; não presumir crença, diagnóstico ou efeito sobre a criança."],
];
const metadadosLivros = {
  "REF L01":{temas:["bem_estar_cuidador"],publico:"cuidador adulto, quando relata exaustão/autocrítica",contribuicao:"Amplia a escuta da necessidade do adulto e um ajuste viável.",tipoAlegacao:"adaptação editorial de proposta de autores",condicoes:["Autocrítica baseada no relato","Não converter exercício adulto em tarefa infantil"],compararCom:["REF P01-A §1/§8","REF P01-B segurança transversal"]},
  "REF L02":{temas:["comunicacao","brincadeiras"],publico:"criança e parceiro de comunicação; faixa0–12 do piloto é recorte editorial, não regra da obra",contribuicao:"Acrescenta parceria multimodal/CAA e exemplos situados sem exigir nova emissão.",tipoAlegacao:"recomendação de autor com conferência profissional pontual registrada no piloto",condicoes:["Consultar comunicação atual","Não prescrever sistema individual","Não exigir repetição, fala ou olhar para atender"],compararCom:["e1e083df-15ea-4297-9652-69530f8780e7"]},
  "REF L03":{temas:["brincadeiras","comunicacao","socializacao_escola"],publico:"criança e adulto em brincadeira; faixa0–12 do piloto é recorte editorial",contribuicao:"Torna observável a escolha/interesse e a aproximação antes de ampliar demanda.",tipoAlegacao:"adaptação editorial de proposta de autora, sem importar sequência terapêutica",condicoes:["Preservar lista negativa das PDF28–29 como o que evitar","Respeitar saída/recusa","Não inferir intenção por microexpressão"],compararCom:["4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35","60263003-e70e-4246-a2dc-cc7e49caa37e"]},
};
const unidades = pacote.map(u=>({id:u.id,ponteiro:{arquivo:pacotePath,chave:"id",valor:u.id},fonte:u.curadoria.fonte,
  localizadores:{paginasPdf:u.curadoria.paginas_pdf,paginasImpressas:u.curadoria.paginas_impressas},skills:u.skills_relacionadas,
  faixaEtariaUsoEditorial:{minAnos:u.faixa_etaria_min,maxAnos:u.faixa_etaria_max,limite:"Faixa do recorte piloto, não regra universal da obra."},
  ...metadadosLivros[u.curadoria.fonte],versaoConteudoSha256:hash(u.versao_conversa),estado:"aprovado_para_teste_local_conforme_pacote",aprovacaoHumana:"pendente",publicadoPorEstaMissao:false,
  evidencia:"Recorte conferido e testado na bancada anterior; não representa certificação da obra, eficácia clínica ou runtime de produção.",positivo:u.curadoria.positivo,negativo:u.curadoria.negativo,destinos:u.curadoria.destinos}));
const pos = [
  {id:"e1e083df-15ea-4297-9652-69530f8780e7",temas:["comunicacao"],localizadores:["REF P01-A §1/§3","REF P01-B Parte1/Tema2"],precisaoLocalizador:"origem declarada no texto_original da BP"},
  {id:"4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35",temas:["foco_executivas","aprendizagem","autonomia","emocao","comunicacao"],localizadores:["REF P01-A §5/§6/§7"],precisaoLocalizador:"rastro de curadoria de24/09/2026, seção Rastro da riqueza preservada; não são páginas dos estudos originais"},
  {id:"d5c505c5-03cf-4d5b-9dc9-562bfb6c327d",temas:["sensorial","emocao","rotina_transicoes","foco_executivas","comunicacao"],localizadores:["REF P01-A §4/§7","REF P01-B Parte1/Tema4"],precisaoLocalizador:"rastro de curadoria de24/09/2026, seção Rastro da riqueza preservada; não são páginas dos estudos originais"},
  {id:"60263003-e70e-4246-a2dc-cc7e49caa37e",temas:["socializacao_escola","comunicacao","emocao"],localizadores:["REF P01-B Parte1/Tema6"],precisaoLocalizador:"origem declarada no texto_original da BP"},
];
for(const p of pos) {
  const bp=snapshot.bps.find(b=>b.id===p.id); assert.ok(bp);
  assert.ok(provaPos.registros.some(r=>r.id===p.id&&r.versao===bp.versao&&r.versaoConversaIgualCuradoria));
  unidades.push({...p,fonte:"REF P01-A/B",ponteiro:{arquivo:provaPosPath,chave:"registros.id",valor:p.id},donoConteudo:{tabela:"boas_praticas",id:p.id},skills:bp.skills_relacionadas,
    rastroCuradoria:auditoriaAnteriorPath,faixaEtariaUsoEditorial:{minAnos:bp.faixa_etaria_min,maxAnos:bp.faixa_etaria_max},
    titulo:bp.titulo,versao:bp.versao,versaoConteudoSha256:hash(bp.versao_conversa),estado:"ativa_no_snapshot_editorial_anterior",aprovacaoHumana:"não revalidada por esta frente",publicadoPorEstaMissao:false,
    tipoAlegacao:"adaptação editorial de sínteses formativas",evidencia:"Não é revisão de eficácia; snapshot editorial e bancada anteriores não provam consumo atual nos canais."});
}
const comparacoes = [
  {id:"CMP01",classe:"complementar",origem:[unidades.find(u=>u.fonte==="REF L02").id],alvo:[pos[0].id],aspecto:"CAA e papel do parceiro ampliam a prática existente de reconhecer comunicação funcional.",decisao:"Preservar um vínculo por unidade; selecionar conforme contexto, sem obrigar as duas em toda resposta."},
  {id:"CMP02",classe:"redundante",origem:[unidades.find(u=>u.fonte==="REF L02").id],alvo:[pos[0].id],aspecto:"Responder ao gesto/palavra existente e não condicionar atendimento ao olhar/fala já aparece na BP.",decisao:"Não criar terceira cópia da mesma orientação; manter múltiplas fontes e a parte adicional de cada recorte."},
  {id:"CMP03",classe:"complementar",origem:[unidades.find(u=>u.fonte==="REF L03").id],alvo:[pos[1].id,pos[3].id],aspecto:"Observação da ação/interesse antes de ampliar uma brincadeira concretiza o princípio de localizar a barreira de participação.",decisao:"Não confundir saída da brincadeira com causa ou habilidade ausente."},
  {id:"CMP04",classe:"complementar",origem:[unidades.find(u=>u.fonte==="REF L01").id],alvo:["REF P01-A §1/§8"],aspecto:"Necessidade do adulto e autocrítica recebem desenvolvimento próprio.",decisao:"Manter a unidade na skill meu_bem_estar para não deslocar a orientação específica do episódio infantil."},
  {id:"CMP05",classe:"contraditoria",origem:["REF L02 PDF24"],alvo:["REF L02 PDF73",pos[0].id],aspecto:"Há prática de condicionar recompensa à palavra em um trecho e aceitação multimodal no outro; contextos não podem ser fundidos em regra parental única.",decisao:"Não elegível para importação bruta; manter fora a contingência de fala/olhar do pacote parental, com revisão por unidade."},
  {id:"CMP06",classe:"dependente_revisao_especializada",origem:["REF P01-A §3"],alvo:["REF L02 PDF73","ASHA/AAC/Eligibility for Services"],aspecto:"Escada de habilidades da síntese pode ser indevidamente generalizada para impedir acesso à comunicação alternativa. A síntese não afirma explicitamente proibição de CAA.",decisao:"Não converter degraus em pré-requisitos de acesso; conservar original e decisão editorial separada."},
  {id:"CMP07",classe:"dependente_revisao_especializada",origem:["REF L03 PDF81–84"],alvo:["REF P01-A §5/§7"],aspecto:"Cinco minutos como média universal, desengajamento induzido e hierarquia de dicas não equivalem a mera sinalização acessível de transição.",decisao:"Candidato L03 C03 continua em revisão, fora do piloto e de novas unidades de runtime."},
  {id:"CMP08",classe:"dependente_revisao_especializada",origem:["REF P01-A §7"],alvo:[pos[2].id],aspecto:"Regra original atribui choro nas transições à previsibilidade; BP curada permite hipótese e observação do ambiente sem causa única.",decisao:"Não transportar diagnóstico causal automático para a conversa; preservar incerteza e comparar possibilidades pertinentes."},
];
const matriz=temas.map(([id,titulo,skills,contribuicao,limite])=>({id,titulo,skills,contribuicao,limite,
  unidadesReferenciadas:unidades.filter(u=>u.temas.includes(id)).map(u=>u.id),
  estadoPacote:unidades.some(u=>u.temas.includes(id))?"há recorte/BP no pacote ou snapshot; ver estado de cada unidade":"sem unidade prioritária curada neste catálogo; não significa ausência no acervo inteiro"}));
const catalogo={versao:1,data:"2026-11-23",escopo:"Metadados editoriais e ponteiros para revisão G01/G04; não é biblioteca de runtime, importador ou recuperador.",
  classificacao:"definida editorialmente; o script apenas consolida/valida, não demonstra classificação autônoma do Admin",semCopiaDeTextoDasUnidades:true,
  pacoteExistente:{arquivo:pacotePath,sha256:hash(pacoteTexto)},corpusCanonico:"docs/documentos-ayla/material-pos-neurodesenvolvimento-CANONICO-v1.md",
  rastroCuradoriaAnterior:{arquivo:auditoriaAnteriorPath,sha256:hash(readFileSync(auditoriaAnteriorPath))},
  fontes,unidades,comparacoes,matriz,
  leituraNova:{fonte:"REF L03",paginasPdf:[81,82,83,84],resultado:"candidato permanece em revisão; zero nova unidade ativada",imagens:[81,82,83,84].map(n=>({arquivo:`tmp/curadoria-transicao-${String(n).padStart(3,"0")}.png`,sha256:hash(readFileSync(`tmp/curadoria-transicao-${String(n).padStart(3,"0")}.png`))}))},
  aprovacaoHumanaGlobal:"pendente",producao:"nenhuma escrita ou publicação feita nesta frente",g01:"PARCIAL; fechamento BLOQUEADO por curadoria/revisão e provas faltantes"};
assert.equal(new Set(unidades.map(u=>u.id)).size,7);
assert.equal(matriz.length,16);
for(const u of unidades) {assert.ok(u.ponteiro&&u.skills.length&&u.versaoConteudoSha256); assert.ok(existsSync(u.ponteiro.arquivo)); assert.equal("versao_conversa" in u,false);}
for(const m of matriz) for(const id of m.unidadesReferenciadas) assert.ok(unidades.some(u=>u.id===id));
for(const classe of ["complementar","redundante","contraditoria","dependente_revisao_especializada"]) assert.ok(comparacoes.some(c=>c.classe===classe));
const saida="docs/documentos-ayla/catalogo-curadoria-2026-11-23.json";
writeFileSync(saida,JSON.stringify(catalogo,null,2)+"\n");
mkdirSync("outputs/g01-curadoria-20261123",{recursive:true});
const resultado={veredito:"PASSOU",escopo:"integridade dos metadados/ponteiros, sem prova de produto",fontes:fontes.length,unidadesReferenciadas:unidades.length,temas:matriz.length,comparacoes:comparacoes.length,paginasVisuaisNovas:4,
  catalogoSha256:hash(readFileSync(saida)),pacoteExistenteSha256:hash(readFileSync(pacotePath)),copiasDeTextoRuntime:0,publicacoes:0};
const relatorio="docs/analises/AYLA-G01-CONTRIBUICOES-2026-11-23.md";
const textoRelatorio=readFileSync(relatorio,"utf8");
for(const [,link] of textoRelatorio.matchAll(/\]\(([^)]+)\)/g)) {
  if(/^https?:/.test(link)) continue;
  const alvo=new URL(link,`file://${process.cwd().replaceAll("\\","/")}/${relatorio}`);
  assert.ok(existsSync(alvo),`Ponteiro ausente no relatório: ${link}`);
}
resultado.artefatos=[relatorio,saida,"scripts/bancada/ayla-referencias/g01-curadoria-catalogo.mjs"].map(arquivo=>({arquivo,sha256:hash(readFileSync(arquivo))}));
writeFileSync("outputs/g01-curadoria-20261123/verificacao.json",JSON.stringify(resultado,null,2)+"\n");
console.log(JSON.stringify(resultado));
