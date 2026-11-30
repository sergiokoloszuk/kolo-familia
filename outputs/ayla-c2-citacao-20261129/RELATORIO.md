# C2 — interpretação da Ayla citada pela família não vira observação

29/11/2026. Branch `codex/dashboard-demo-20261201`, base `5bafbefe8f2e840caee1110b54f6dc8bb78e5080` + WIP das frentes. **PASSOU COM RESSALVAS**, somente para esta correção local. G02/C2 completo não está encerrado; nenhuma alteração em banco, modelo, Preview ou produção nesta fatia.

## FATO — reprodução e causa

O Q04 original foi preservado em `EVIDENCIA-Q04-ORIGINAL.json` e reproduzido antes do patch: a família diz “Você disse que ‘Teo aprendeu que precisa que eu faça tudo’. Eu não observei isso.” O extrator falso deliberadamente rotula a frase como `observacao_familia`; `proporAtualizacao` aceita a substring na mensagem user e `confirmarAtualizacao` a grava. Perfil alterado foi comprovado no banco em memória; não é dado de família real.

`apps/web/src/lib/kolo-vivo/fontes-conversa.ts`, função `fonteFamiliarDoMembro`, conferia papel user, substring literal e membro, mas não a autoria do conteúdo citado. Os chamadores já verificavam natureza/ID/data e reaplicavam essa função antes de gravar. Logo, uma etiqueta incorreta de natureza emitida pelo modelo passava nas duas portas. Reforçar o prompt não corrigiria a conferência de fonte.

## Correção mínima

Único arquivo funcional alterado nesta tarefa: `apps/web/src/lib/kolo-vivo/fontes-conversa.ts`.

- Uma guarda textual conservadora identifica trechos explicitamente atribuídos à Ayla/Kolo/“você”, inclusive “segundo você”, com ou sem aspas.
- Os offsets são calculados no texto original: não recortar por índices de string normalizada. Aspas curvas, simples e emoji têm contrastes específicos.
- A função não aceita uma citação dentro desses trechos como observação familiar, nem uma citação única que misture a hipótese atribuída com uma observação nova.
- Uma observação independente fora do trecho atribuído continua elegível. Uma mensagem contendo “Ayla” não é recusada inteira.
- Fala da criança relatada pela família — “Teo disse ‘quero água’” — continua fonte possível; não é autoria da Ayla.
- Repetir a mesma interpretação atribuída, ou dizer “eu observei isso”, não demonstra por si só a causa ou o estado interno sugerido. O caso fica sem fonte de fato confirmável; a conversa pode manter a hipótese. A guarda não cria um fato novo para resolver a ambiguidade.

A API, os chamadores e o contrato de natureza existentes permanecem iguais. Não há nova chamada ao modelo, consulta, memória, recibo ou esquema. Proposta e confirmação reutilizam a mesma guarda já existente, agora corrigida.

## Testes antes e depois

| Conjunto | Antes | Depois | Evidência |
|---|---:|---:|---|
| 27 testes atuais de escritores Web/identidade | 27/27 | 27/27 | Arquivo original `outputs/web-irmaos-autoria-20261129/regressao.test.ts`, sem edição. |
| Q04 e controle positivo Q05, percurso real com provider/banco falsos | 1/2 | 2/2 | Cópia do ensaio original nesta pasta; original e suas evidências não foram sobrescritos. |
| 16 contrastes da fonte | 5/16 | 16/16 | Atribuição, negação, ausência de aspas, confirmação ambígua, mensagem mista, fala da criança e menção não autoral à Ayla. |
| Três percursos adicionais, fixture V2 | 1/3 | 3/3 | Mensagem mista salva/lê somente Y, irmã preservada; confirmação direta forjada rejeitada; fala da criança salva. |
| **Total final** | **34/48** | **48/48** | `ANTES-PERCURSO-V2-CORRIGIDA.json` e `DEPOIS-PERCURSO-V2-CORRIGIDA.json`. |

Não executar 321 testes, typecheck ou build fez parte do escopo desta fatia; esses checks ficam com o integrador. Lint focal foi solicitado apenas para o helper.

**Transparência sobre a fixture:** a primeira versão do teste adicional obteve 47/48, pois pediu leitura de `como_e` com `skills=[]`; o contrato de contexto nessa situação só consulta campos transversais, portanto o campo não era projetado. A escrita de Y e preservação da irmã já passavam. O teste e o resultado V1 foram preservados (`citacao-percurso.test.ts.V1.snapshot`, `DEPOIS-COM-PERCURSO.json`). Corrigiu-se apenas a fixture, acrescentando a skill sintética com `kolo_vivo_fields=['como_e']`, sem mudar a expectativa. A V2 repetiu baseline com a cópia byte a byte do helper anterior por alias local e depois com o helper corrigido. Isso é reprodução histórica via snapshot, explicitamente distinta da primeira baseline anterior ao patch. Os arquivos intermediários com “V2” sem “CORRIGIDA” precedem a execução efetiva do ajuste de fixture e não são o resultado final.

## Leitura posterior e integridade comprovadas no laboratório

O percurso adicional chama `proporAtualizacao` → `confirmarAtualizacao` → `buildContext`, usando as actions e o leitor reais com banco/provider em memória. A interpretação X não aparece no Perfil nem no contexto posterior; Y é preservado literalmente e reaparece quando a skill pede o campo correto. A irmã mantém o mesmo registro. Uma chamada direta de confirmação, tentando fornecer citação/ID/data literais do trecho atribuído à Ayla, retorna falha e mantém os dois Perfis intactos. Não é prova de RLS, banco real, WhatsApp oficial ou persistência em outra sessão do ambiente publicado.

## Limites e riscos

Esta é uma guarda lexical conservadora, **não compreensão semântica universal**. Atribuições parafraseadas fora das formas reconhecidas continuam uma lacuna. Concordância com a Ayla não demonstra observação, segurança ou eficácia; não houve tentativa de inferir isso automaticamente. Uma confirmação ambígua pode ser recusada mesmo quando a família pretende endossar algo verdadeiro; a fonte precisa trazer um relato próprio independente, e interpretações continuam interpretações. Não houve fallback que promova hipótese a fato.

Não foi acrescentado protocolo para transformar automaticamente uma hipótese em observação. Uma observação nova descrevendo o que a família viu pode ser proposta com sua própria citação e natureza; repetir uma explicação causal não prova o mecanismo. A validade clínica, segurança e eficácia do conteúdo não são testadas por correspondência literal.

Os testes novos permanecem isolados em outputs, conforme escopo. Para proteção automática no CI futuro, o integrador deve decidir como incorporá-los à suíte permanente; não se declara regressão permanente instalada por esta pasta.

Rollback: remover somente o novo helper local e o predicado de autoria acrescentado à conferência; comparar com `fontes-conversa.ANTES.snapshot`, sem restaurar o arquivo inteiro e sobrescrever trabalho de outras frentes. Nenhum dado necessita reparo nesta tarefa, pois todas as gravações foram fictícias em memória.

Nenhum commit, push, deploy, banco real, Stripe, `.env`, `/api/health` ou chamada real ao modelo. Nenhuma ficha PEND alterada por este agente. PEND-018 e a investigação G02/C2 continuam com o integrador; esta correção resolve o Q04 reproduzido e os contrastes delimitados, sem fechar a missão inteira.
