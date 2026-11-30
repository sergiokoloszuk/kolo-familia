import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const R=process.cwd(),D=path.join(R,'data/import/pacote-ayla-v01'),O=path.join(R,'outputs/pacote-ayla-v01');
const pacote=JSON.parse(fs.readFileSync(path.join(D,'PACOTE-RECEBIDO.json'))),base=JSON.parse(fs.readFileSync(path.join(D,'BASELINE-BPS.json')));
const porId=new Map(pacote.unidades.map(u=>[u.id,u]));
const grupos=[
 ['gestos-pedidos','e1e083df',['K-COMP-07','K-EST-01','K-EST-05','K-EST-06','K-REG-01','K-CONV-03'],['comunicacao']],
 ['barreiras-ambiente','d5c505c5',['K-COMP-05'],['foco','sensorial']],
 ['compreender-iniciar','4f7f16aa',['K-COMP-08','K-EST-11'],['aprendizado','autonomia']],
 ['modular-estimulos','540d3cd8',['K-COMP-06','K-EST-16'],['sensorial','emocional']],
 ['crise-apoio','b6830df8',['K-EST-17','K-REG-05'],['emocional']],
 ['transicao-previsivel','854864cc',['K-EST-14'],['rotina']],
 ['escolha-real','c33b7a5f',['K-EST-18'],['autonomia','comunicacao']],
 ['autonomia-estudos','8e723425',['K-EST-19'],['autonomia','aprendizado']],
 ['modelar-linguagem','552e5358',['K-EST-09','K-CONV-02'],['comunicacao']],
 ['imitar-musica','c108eae1',['K-EST-10','K-BRI-05','K-BRI-09'],['imitacao','comunicacao']],
 ['dramatizacao','64f90e54',['K-BRI-12'],['socializacao','imitacao']],
 ['regulacao-sem-interrupcao','5df76c49',['K-REG-08'],['sensorial','foco']],
 ['caa-parceria',null,['K-EST-03','K-EST-04','K-REG-03','K-REG-04'],['comunicacao']],
 ['comportamento-como-pista',null,['K-COMP-02','K-EST-15'],['emocional','comunicacao']],
 ['apoio-situacional',null,['K-COMP-03'],['autonomia','aprendizado']],
 ['proximo-passo-comunicacao',null,['K-COMP-09','K-EVO-02'],['comunicacao']],
 ['interesses-para-participar',null,['K-EST-02','K-COMP-04','K-EST-07'],['comunicacao','aprendizado']],
 ['narrativa-concreta',null,['K-EST-08','K-BRI-06','K-BRI-11'],['comunicacao']],
 ['atencao-sem-exigir-olhar',null,['K-EST-12','K-REG-02','K-BRI-10'],['comunicacao','socializacao']],
 ['sentimentos-dor',null,['K-EST-13','K-BRI-08'],['emocional','comunicacao']],
 ['generalizar-na-rotina',null,['K-EST-20','K-EST-21'],['comunicacao','socializacao']],
 ['licao-acessivel',null,['K-EST-22'],['aprendizado','foco']],
 ['familia-escola',null,['K-EST-23'],['aprendizado','socializacao']],
 ['familia-profissionais',null,['K-EST-24'],['meu_bem_estar']],
 ['seguir-brincadeira',null,['K-BRI-01','K-BRI-03'],['socializacao','comunicacao']],
 ['pausa-convite',null,['K-BRI-02','K-BRI-07'],['comunicacao','imitacao']],
 ['caixa-surpresa',null,['K-BRI-04'],['comunicacao','aprendizado']],
 ['comentar-sem-interrogar',null,['K-CONV-01'],['comunicacao']],
 ['oscilacao-perda',null,['K-EVO-03','K-SEG-04','K-SEG-05'],['comunicacao','emocional']],
 ['risco-recorrente-historico',null,['K-SEG-02','K-SEG-03'],['emocional']],
];
const naoBP={
 'K-COMP-01':['ja_coberto','Core v12 + lib/conducao/diretrizes.ts','Escuta e contexto são condução transversal; sem novo roteiro fixo de perguntas.'],
 'K-CONV-04':['ja_coberto','lib/conducao/composicao.ts','Valorizar fatos do contexto sem elogios inventados.'],
 'K-CONV-05':['ja_coberto','lib/conducao/diretrizes.ts','Acolhimento e escolha conforme disponibilidade já pertencem à condução.'],
 'K-CONV-06':['ja_coberto','lib/conducao/fronteiras.ts + Core v12','Linguagem e limites permanecem no dono existente.'],
 'K-CONV-07':['ja_coberto','lib/conducao/fronteiras.ts','Sem promessas clínicas ou diagnóstico; nenhuma alteração do Core.'],
 'K-CONV-08':['ja_coberto','lib/onboarding/diagnostico.ts + lib/conducao/fronteiras.ts','Hipótese e diagnóstico têm representação existente.'],
 'K-CONV-09':['ja_coberto','lib/conducao/formas.ts + PR167','Blocos curtos no WhatsApp não significam orientação rasa ou limite artificial de profundidade.'],
 'K-EVO-01':['ja_coberto','PR167/lib/plano-v51/dominio.ts','Implementado no Plano candidato; integração WhatsApp pendente. Melhoria e confirmação explícita prevalecem sobre repetição obrigatória.'],
 'K-EVO-04':['ja_coberto','PR167/components/plano-v51/plano-v51.tsx','Formulário e natureza do evento são domínio, não boa prática.'],
 'K-EVO-05':['ja_coberto','PR167/lib/plano-v51/dominio.ts','Feedback separado já implementado na candidata; não é eficácia da estratégia.'],
 'K-EVO-06':['ja_coberto','PR167/lib/plano-v51/dominio.ts + PEND-248','Estado do plano não comprova interrupção de envio no WhatsApp.'],
 'K-SEG-01':['nao_incorporar','revisao_humana','Primeiros socorros e números novos bloqueados pela Karina. Proteções existentes são preservadas.'],
 'K-SEG-06':['nao_incorporar','revisao_humana','Revisão explícita obrigatória; nenhum texto ou número incorporado.'],
 'K-SEG-07':['nao_incorporar','revisao_humana','Revisão explícita obrigatória; nenhum texto ou número incorporado.'],
 'K-REG-06':['ja_coberto','lib/conducao/fronteiras.ts','Reutilizar a fronteira clínica/diagnóstica existente.'],
 'K-REG-07':['ja_coberto','Core v12 + lib/conducao/fronteiras.ts','Sem marcas ou promessas; preservação de regra, não duplicação no Core.'],
 'K-REG-09':['ja_coberto','Core v12 + PR167 + G02','Regra existe; uso/salvamento real exige prova G02 e não se corrige com outra BP.'],
 'K-REG-10':['ja_coberto','lib/conhecimento/recuperar.ts::blocoBoasPraticas','Rastro interno separado da paráfrase enviada à família.'],
 'K-REG-11':['ja_coberto','lib/conhecimento/recuperar.ts::idadeElegivel + PEND-100','Filtro existente parcial: idade ausente e contexto ainda exigem validação; não declarar pertinência garantida.'],
};
const uuid=key=>{const h=crypto.createHash('sha256').update('kolo-laboratorio-pacote-v01:'+key).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const semIds=s=>String(s??'').replace(/\(?K-[A-Z]+-\d+(?:,?\s*K-[A-Z]+-\d+)*\)?/g,'orientação pertinente').replace(/\s+/g,' ').trim();
const unicos=a=>[...new Map(a.filter(Boolean).map(s=>[norm(s),s])).values()];
const lista=v=>Array.isArray(v)?v:typeof v==='string'?v.split(/[;\n]/).map(s=>s.trim()).filter(Boolean):[];
const mapa=[],patches=[],proveniencia=[];
for(const [chave,prefixo,ids,skills] of grupos){
 const us=ids.map(id=>porId.get(id));if(us.some(u=>!u))throw Error('ID inexistente no pacote');
 if(ids.some(id=>naoBP[id]))throw Error('Destino duplicado');
 const antiga=prefixo?base.find(b=>b.id.startsWith(prefixo)):null;if(prefixo&&!antiga)throw Error('ID sugerido não existe no snapshot: '+prefixo);
 const id=antiga?.id??uuid(chave);
 const passos=unicos(us.flatMap(u=>u.conteudoParafraseado).map(semIds));
 const evitar=unicos(us.flatMap(u=>u.oQueEvitar).map(semIds));
 const regras=unicos(us.map(u=>u.quandoNaoAplicar).filter(t=>t&&t!=='—').map(semIds));
 const consultar=unicos(us.map(u=>semIds(u.quandoConsultar)));
 // Condições reais fazem parte da unidade, sem alterar recuperador ou Core.
 const corpo=unicos(us.flatMap(u=>u.conteudoParafraseado).map(semIds)).join(' ');
 if(/\b(?:192|193|190|188|100)\b|primeiros socorros|estancar|torniquete/i.test(corpo))throw Error('Conteúdo reservado vazou: '+chave);
 const row={...(antiga??{}),id,titulo:antiga?.titulo??us[0].titulo,versao:(antiga?.versao??0)+1,status:'rascunho',versao_conversa:unicos([antiga?.versao_conversa,corpo]).join('\n'),
   quando_usar:unicos([antiga?.quando_usar,...consultar,...regras.map(t=>'Não aplicar a estratégia sem considerar: '+t)]).join(' '),
   passos_praticos:unicos([...lista(antiga?.passos_praticos),...passos]),erros_comuns:unicos([...lista(antiga?.erros_comuns),...evitar]),atividades_praticas:unicos([...lista(antiga?.atividades_praticas),...us.filter(u=>u.id.startsWith('K-BRI')).flatMap(u=>u.conteudoParafraseado.map(semIds))]),
   crencas_adulto:antiga?.crencas_adulto??null,skills_relacionadas:unicos([...(antiga?.skills_relacionadas??[]),...skills]),
   tags:unicos([...(antiga?.tags??[]),...chave.split('-').filter(x=>x.length>=3)]),peso_relevancia:antiga?.peso_relevancia??100,
   faixa_etaria_min:antiga?antiga.faixa_etaria_min:null,faixa_etaria_max:antiga?antiga.faixa_etaria_max:(us.every(u=>u.aplicabilidadeEtaria.every(a=>a==='crianca'))?12:null)};
 // Sem exigência de olhar, retenção ou imposição de apoio. Preservar a utilidade por contexto.
 if(chave==='transicao-previsivel')row.titulo='Aviso prévio e previsibilidade adaptados à transição';
 if(chave==='caixa-surpresa'){row.erros_comuns.push('Não retirar itens de necessidade, conforto ou acesso à comunicação; a caixa é uma brincadeira voluntária, não retenção para exigir resposta.');}
 if(chave==='comportamento-como-pista')row.passos_praticos=row.passos_praticos.map(s=>s.replace('Formular no máximo duas hipóteses','Formular hipóteses pertinentes, sem quantidade obrigatória'));
 patches.push({acao:antiga?'enriquecer_existente':'nova_unidade',idOficial:antiga?.id??null,idCandidato:id,identidadeNova:'UUID técnico local, não é ID oficial nem deriva do K-ID',antes:antiga,depois:row,unidades:ids});
 for(const u of us){mapa.push({kId:u.id,destino:antiga?'enriquecer_existente':'nova_unidade',idOficial:antiga?.id??null,idCandidato:id,arquivo:'data/import/pacote-ayla-v01/CANDIDATA-BPS.json',coberturaBaseline:372,nota:antiga?'ID conferido no snapshot; preservar faixas existentes.':'Candidata no recorte disponível; a afirmação de 383 não foi comprovada. Conferir os 11 registros ausentes antes de importação real.'});
  const fontes=u.fontes.map(f=>({...f,...pacote.fontes[f.fonte]}));
  const primaria=fontes.find(f=>String(f.estado).startsWith('APROVADO'))??fontes[0];
  proveniencia.push({kId:u.id,idCandidato:id,fontePrimaria:primaria,fontesComplementares:fontes.filter(f=>f!==primaria),estado:'aprovado_para_teste_local',tipoEvidencia:'síntese editorial; não elevar confiança do pacote a nível de evidência científica',limites:u.limitesProfissionais,aplicabilidadeEtaria:u.aplicabilidadeEtaria,notaEtaria:u.notaEtaria,quandoNaoAplicar:u.quandoNaoAplicar,sinalDeQueAjudou:u.sinalDeQueAjudou});
 }
}
for(const [kId,[destino,arquivo,motivo]]of Object.entries(naoBP))mapa.push({kId,destino,arquivo,motivo,ativado:false});
if(mapa.length!==78||new Set(mapa.map(m=>m.kId)).size!==78)throw Error('Cobertura incompleta: '+mapa.length);
const escrever=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n');
escrever(path.join(D,'CANDIDATA-BPS.json'),patches);escrever(path.join(D,'MAPEAMENTO-78.json'),mapa.sort((a,b)=>a.kId.localeCompare(b.kId)));escrever(path.join(D,'PROVENIENCIA-INTERNA.json'),proveniencia);
fs.mkdirSync(O,{recursive:true});
fs.writeFileSync(path.join(O,'MAPEAMENTO-78.md'),'# Destinos das 78 unidades — somente laboratório\n\nSnapshot disponível: 372 BPs, não 383. Novas identidades são candidatas locais; nenhuma escrita de banco ou ativação real.\n\n| K-ID | Destino | ID/arquivo | Observação |\n|---|---|---|---|\n'+mapa.map(m=>`| ${m.kId} | ${m.destino} | ${m.idOficial??m.idCandidato??m.arquivo} | ${m.motivo??m.nota} |`).join('\n')+'\n');
console.log(JSON.stringify({unidades:mapa.length,patches:patches.length,destinos:Object.fromEntries([...new Set(mapa.map(m=>m.destino))].map(d=>[d,mapa.filter(m=>m.destino===d).length])),CoreAlterado:false,recuperadorAlterado:false,bancoAlterado:false}));
