import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const git=(args,options={})=>execFileSync('git',args,{encoding:'utf8',maxBuffer:50*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe'],...options}).trimEnd();
const rep=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/BRANCHES-ENVIADAS.json','utf8'));
if(!rep.mainUnchanged||rep.rows.some(r=>!r.pushed))throw Error('Pushes não comprovados');
const all=rep.rows.slice().sort((a,b)=>a.branch.localeCompare(b.branch));
const report=`# Repasse para continuidade na nuvem —30/11/2026

Repositório: [sergiokoloszuk/kolo-familia](https://github.com/sergiokoloszuk/kolo-familia).

## Resultado confirmado

29branches de trabalho enviadas e seus hashes conferidos por git ls-remote. Main remota antes/depois: ${rep.mainAfter}. Main local preservada. Sem merge, deploy de produção, promote, alias ou alteração de ambiente/banco nesta operação. Preview automático no push autorizado pela Karina; nenhum vercel.json/build foi alterado para bloquear Preview. A Vercel mostrou Production rastreando somente main.

O índice fica na branch codex/repasse-nuvem-20261130; a lista abaixo cobre as29branches de conteúdo, anteriores ao commit deste índice. Consulte o HEAD da branch do índice para seu próprio SHA.

## Branches e commits completos

| Branch | SHA confirmado no GitHub |
|---|---|
${all.map(r=>`| ${r.branch} | ${r.sha} |`).join('\n')}

## Excluído e preservado localmente

- codex/ayla-logs-privados, ${rep.omitted[0]?.sha??'verJSON'}: alterações em arquivo de ambiente/template no histórico ainda não revisado; não enviado. Não se afirma que contenha chave real.
- Arquivos de ambiente, chaves, sessões, cookies, links de acesso, backups integrais protegidos e os17arquivos já excluídos anteriormente não foram transportados.
- Relatórios/capturas brutos, casos identificados e laudos históricos sem desidentificação comprovada; binários/documentos ainda sem revisão de privacidade/licença; caches e cópias de deploy. Não foram apagados.
- Duas imagens da landing permanecem locais aguardando conferência; não se deve interpretar o commit como landing visualmente completa.
- Dois arquivos de Atribuição com caminho duplicado ficaram fora do código funcional. O destino correto e o teste estrutural pendente devem ser conciliados antes do próximo build.

A lista por caminho e motivo está em EXCLUSOES.json. Inventário não significa homologação. Arquivos que já existiam no histórico remoto não foram reescritos ou apagados por esta missão.

## Continuidade e provas pendentes

- Plano: referência definitiva é prototipo-v51.html, V5.1 aprovado em26/11, cópia exata com SHA em outputs/plano-v51-fidelidade-20261130/. Sem nova escolha de layout. Auditoria está pronta; a conversa inicial e a ficha progressiva ainda precisam de correção funcional.
- Admin: base23a9 passou73testes/build/typecheck/lint; correções posteriores WIP tiveram42/43testes e ainda não têm fechamento integrado. Área Testes local50/50; não publicada. Alerta80% efetivamente visto no bancoQA após orçamento fictício.
- Voz/segurança: base d87e969a preservada integralmente na branch de contrato; WIP posterior separado na branch B03. Não homologado com a rodada completa real.
- Conhecimento: não alegar13skills ou Respiro usados porque existe cadastro ou relatório. Exigir prova das fontes no prompt real, aplicação pertinente, memória com proveniência e Evolução lendoV5.1. Respiro final ainda precisa ser localizado; não inventar conteúdo.
- Lúdico:62telas comparadas visualmente, não15atividades implementadas. Rotina Visual, Primeiro e depois e Kit de espera continuam como primeiro bloco funcional.
- Gates:0/11encerrados; este repasse não altera esse número. PEND-108, PEND-127 e PEND-244 receberam atualização documental, sem baixa.

## Documentos e acessos

Fonte oficial: docs/PENDENCIAS.md de cada branch. Regras: AGENTS.md, docs/AI-ENGINEERING-PROTOCOL.md, apps/web/AGENTS.md. Relatórios: outputs/ e a ordem de leitura em LEIA-ME.md nesta pasta.

Build/testes: Node>=20.9, npm ci, next typegen, typecheck, testes, lint e build--webpack. A CI usa placeholders; chaves reais não são necessárias para testes unitários/build. Lista dos NOMES de variáveis e acessos de integração em LEIA-ME.md. Nunca usar secrets de produção para simulação.

Veredito do repasse: PASSOU COM RESSALVAS. Hashes enviados confirmados; implementação e homologação continuam pendentes conforme cada frente.
`;
fs.writeFileSync('outputs/repasse-nuvem-20261130/RELATORIO-REPASSE.md',report);
const branch='codex/repasse-nuvem-20261130';
const base=git(['rev-parse','codex/admin-trafego-previa-20261130']);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kolo-handoff-final-'));
const index=path.join(dir,'index');const env={...process.env,GIT_INDEX_FILE:index};
const selected=['docs/PENDENCIAS.md','outputs/repasse-nuvem-20261130/LEIA-ME.md','outputs/repasse-nuvem-20261130/BRANCHES-ENVIADAS.json','outputs/repasse-nuvem-20261130/EXCLUSOES.json','outputs/repasse-nuvem-20261130/RELATORIO-REPASSE.md','outputs/repasse-nuvem-20261130/enviar-branches.mjs','outputs/repasse-nuvem-20261130/fechar-indice.mjs'];
try{
 git(['read-tree',base],{env});
 git(['add','--',...selected],{env});
 git(['diff','--cached','--check'],{env});
 const tree=git(['write-tree'],{env});
 const sha=git(['commit-tree',tree,'-p',base],{input:'docs(repasse): indexar branches enviadas e decisão definitiva do Plano V5.1\n\nSem homologação ou autorização de produção.\n'});
 git(['update-ref',`refs/heads/${branch}`,sha,'0000000000000000000000000000000000000000']);
 console.log(JSON.stringify({branch,sha,files:selected.length,base}));
 fs.writeFileSync('outputs/repasse-nuvem-20261130/INDICE-LOCAL.json',JSON.stringify({branch,sha,base},null,2));
}finally{if(fs.existsSync(index))fs.unlinkSync(index);fs.rmdirSync(dir)}
