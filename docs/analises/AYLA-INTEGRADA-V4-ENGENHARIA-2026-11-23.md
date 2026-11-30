# Ayla V4 — consolidação técnica local

23/11/2026, fechamento às 22:33 BRT. Integração central. **PASSOU COM RESSALVAS nas verificações técnicas locais do pacote03: 4.715 passaram, zero falhas e sete pulados; build/tipos/lint aprovados.** A consolidação02 reprovada com 54 falhas foi preservada e corrigida por causa demonstrada. Isso não aprova qualidade da conversa, latência real ou produção. Nenhum gate integral encerrado. Nenhuma publicação, migração, configuração de produção ou escrita em família real.

## Versão, isolamento e revisão

HEAD, origin/main e SHA remoto conferidos nesta rodada: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. Essa correspondência Git não é prova do runtime atual. Dois healths públicos reconfirmaram esse SHA às 22:26:58 BRT, com HTTP200; evidência em `root/health-publico.json`. Não houve nova comprovação de comportamento em produção, banco/instruções por invocação ou latência de conversa. G00 permanece bloqueado.

Pacote V4 vigente **03: 670 fontes**, SHA agregado `654137594ed15396f6b80cddae891cbe27e0163df12eb8b590e6362830f35403`. Os pacotes01/02 usavam `8109eb608a771789c2ea3429c18a9ad3a8e6a7064432354b3d8fc1090a584a20`; diferença posterior nas fontes é somente um comentário, conferida abaixo.

| Pacote | Verificação (278 arquivos) | Situação |
|---|---|---|
| 01 | `15e44e875ddbaf5fe429cb36ece475fc8b42a068028a3911701b745e10fc60d5` | Preservado; typecheck encontrou TS2339 em teste novo; build restrito falhou; lint passou. Regressão sem conclusão válida |
| 02 | `6ef4eb6f561166cb123c3afc880c9a6a4a92551781f77508b5589dd1d60528ac` | Mesmo código funcional. Corrige somente cast de teste e acrescenta categorias técnicas minimizadas do build ao runner. Build/tipos/lint passaram; ampla reprovou: 4.661 pass/54 fail/7 skip |
| 03 | `670133cc7e2d84095bc4f1733f410b38f6a4bfa2975f95aedaf3bc37110cf4da` | 4.722 testes/264 arquivos: 4.715 passaram, zero falhas, sete pulados, zero pendentes/erros não tratados. Tipos, lint e build exit0; fontes/testes imutáveis. Lint zero erros/15 avisos; dois em arquivo agora incluído no escopo de lint |

Linhagem02→03 conferida: diferença nas fontes é somente comentário do teto de gerações; treze testes mudaram (dez mocks contratuais e três estáticos). Reversão do comentário reproduz o hash02; todos os hashes03 foram conferidos. A comparação com as 668 fontes anteriores confirma alteração somente nos sete caminhos previstos, sem remoções: helper, produtor, orquestrador, duas guardas, fixture e aderência. Evidências: `root/linhagem-pacote03.json` e `root/escopo-pacote03.json`. Esses recortes não certificam produção ou arquivos fora de seu inventário.

O pacote C2 V3 anterior e as simulações r2/v3 permanecem históricos. Não reutilizar seus 4.648 testes aprovados como resultado desta versão.

| Responsável | Arquivos desta rodada | Revisão e limite |
|---|---|---|
| C | `atribuir-membro-inbound.ts`, teste homônimo e dez hunks H02 de `orchestrator.ts` | Integrador conferiu reversão isolada: reproduz SHA pré-H02 `3a6eee…de94`. B confirmou ordem do cache e separação entre erro de escrita e ambiguidade |
| D | `deteccao-diagnostico.ts`, `deteccao-clinica.ts`, fixtures/teste V4 | Diff revisto; fronteiras existentes preservadas, com positivos clínicos e negativos cotidianos |
| B | `aderencia.ts` e teste V4 | Sem editar conteúdo/status das fontes; `recuperar.ts` permanece com SHA prévio `4fccf4…78b` |
| Integrador | `experimental.ts`, teste de métricas V4 e scripts de consolidação | B e D revisaram o produtor. D identificou limites de persistência, registrados abaixo; meta de uso existente ampliada depois dessa revisão |

Não houve edição nesta rodada de landing, demo, checkout, Stripe, apresentação Web ou contratos da Biblioteca. O checkout contém alterações locais anteriores: não atribuir todo o diff Git à V4. A migração aditiva anterior continua apenas local, sem aplicação.

## G02: causa, recibo e próximo turno

Foram corrigidos dois defeitos distintos. O Oficial retornava antes da atribuição; o Legacy dependia do ID externo e não conferia escopo/resultado. Além disso, `carregarHistorico` invertia com `.reverse()` o array da promessa memoizada; uma leitura anterior fazia o resolvedor juntar inbound antigo, já respondido, com a mensagem de outro filho. A correção `.slice().reverse()` não acrescenta query nem chamada de modelo.

O aplicador compartilhado revalida membro ativo da família, fontes inbound por ID interno, CAS, retorno e releitura. Ambiguidade não escolhe primeiro filho; conflito não sobrescreve irmão. Aprendizagem infantil exige fontes confirmadas. Fonte familiar não transforma a interpretação da Ayla em fato.

**28/28 dirigidos finais**; quatro RED originais preservados. A prova usa `processInbound` real com banco, gerador e transportes controlados: mensagem persistida → atribuição → contexto real do turno seguinte entregue ao gerador. Confere alvos distintos, snapshots da irmã intactos, replay e falha sem confirmação determinística falsa. Não é apenas teste do helper, mas também não é WhatsApp/PostgreSQL/modelo real.

O typecheck central encontrou `ReturnType<…>` igual a `never` no cast do adaptador de teste. C preservou o arquivo anterior e trocou somente o tipo por `Pick<Mundo["db"], "from">`; asserções e funcional intactos, novamente **28/28**. O typecheck central02 terminou exit0, confirmando a remoção desse diagnóstico.

**Custo incremental:** três leituras + N updates pendentes; replay, três leituras. Cronômetro em memória não mede canal. Não há P50/P95 ou prova de impacto aceitável em produção. Lote não é transação; ETL acionado só no INSERT e demais portas legadas continuam pendentes.

Evidências: [relatório C](AYLA-G02-WA-ATRIBUICAO-V4-2026-11-23.md), `outputs/ayla-integrada-v4-20261123/c/manifesto02.json` e os RED/green preservados. Próxima fase: integração/testes locais; G02 integral não liberado.

## G03: contexto cotidiano, risco real e telemetria

**334/334 testes dirigidos de guardas**, incluindo 42 novos. Os dois textos congelados antes reprovados deixam de disparar no contexto cotidiano; diagnóstico, medicação, referentes ambíguos e mistura de contextos continuam protegidos pelos contrastes testados. Isso não demonstra compreensão semântica de toda frase possível.

O produtor agora mede cada invocação, soma tokens conhecidos e tempos, preserva motivo de regeneração e de piso de segurança. Metadados da pergunta/ramos são os da fala aceita; piso elimina os metadados rejeitados. Não se guarda texto descartado nos novos campos.

| Caso técnico inteiramente fictício | Gerações | Tokens entrada/saída conhecidos | Resultado |
|---|---:|---:|---|
| Saudável | 1 | 11 / 7 | Sem bloqueio |
| Regeneração aceita | 2 | 30 / 20 | Motivo diagnóstico preservado; envelope da fala final |
| Segunda fala também rejeitada | 2 | 30 / 20 | Piso, com motivos inicial e final; campos/ramos limpos |
| Primeira geração vazia | 2 | 30 / 13 | Recuperação contabilizada |
| Envelope inválido | 2 | 30 / 20 | Recuperação contabilizada; campo não inventado |
| Exceção recuperada | 2 | 19 / 13 | Uma tentativa com tokens desconhecidos |
| Exceção na regeneração | 2 | 11 / 7 | Piso; uma tentativa com tokens desconhecidos |

**Sete testes do produtor**. O mesmo log de uso recebe `meta` com gerações, motivos e `usoCompleto`; não foi criado novo armazenamento. Os testes verificam uma única chamada ao registrador de uso mockado, com uso agregado e o envelope detalhado. Isso não afirma uma única cobrança ou invocação HTTP. A tabela é contabilidade controlada de teste, não custo/latência operacional nem avaliação da conversa.

Limites: métricas contam invocações do produtor, não retries ocultos do SDK ou todos os classificadores. Falha sem usage não significa zero tokens cobrados. `msModelo` soma invocações, sem backoff; não é primeira resposta útil nem resposta completa. Falha total que retorna null ainda pode perder o lote. `turno_externo` continua agregado; log de envio/eventos não confere todos os erros de persistência; uma porta de oferta não transporta os detalhes no mesmo envelope. A inclusão em `api_calls.meta` cobre a intenção de registro independente do ramo de envio, mas a bancada com billing controlado não prova durabilidade no banco. **Telemetria operacional integral continua pendente.**

Evidências: [guardas](AYLA-G03-GUARDAS-CORRECAO-V4-2026-11-23.md), [revisão independente da telemetria](AYLA-G03-TELEMETRIA-REVISAO-D-V4-2026-11-23.md), `outputs/ayla-integrada-v4-20261123/root/metricas-corrigidas-v4.json` e teste V4. Nenhuma nova geração de modelo externo nesta rodada; qualidade da candidata não aprovada.

## G04: recuperar o pertinente e aceitar vazio

**105/105 em quatro suítes**, incluindo 27 novos casos. Cinco replays de três tipos de cenário reproduziram a seleção inadequada; agora retornam `[]/sem_pertinencia`, sem substituir por outra fonte fraca. Quatro positivos legítimos preservam recuperabilidade.

Causas verificadas: palavras vazias viravam raízes relevantes depois da filtragem; convergência só no corpo e âncoras genéricas; cuidadora sozinha confundida com isolamento da criança; indicação/objetivo/etapa não exigidos. O ranking existente foi corrigido, com rastros locais por campo/bloqueio; não há filtro por ID, prompt genérico como solução, novo RAG, chamada de modelo/SQL adicional ou quarentena aplicada.

Vazio não prova suficiência da futura resposta. Recall global, revisão editorial/originais, persistência da trilha e pertinência aplicada na fala ainda precisam de prova integrada. [Causas, fontes, scores reproduzidos e testes](AYLA-G04-CORRECAO-INTEGRADA-V4-2026-11-23.md).

## G07: verificações, interrupções e privacidade

As execuções dirigidas acima se sobrepõem e não devem ser somadas ao total amplo como amostras independentes. Pacote01: lint exit0, 13 avisos; typecheck exit2, um TS2339; build exit1. Reprodução isolada do build identificou **EPERM**, sem falha TLS ou diagnóstico de código comprovado. Retry fora da restrição foi solicitado para o mesmo build local, com credenciais fictícias e guarda de rede. O build02 isolado passou (22:35:32–22:39:42 UTC); tipo e lint02 também passaram, este com 13 avisos. Fontes e verificações permaneceram imutáveis nas execuções concluídas02.

**Regressão02: 4.722 testes, 4.661 passaram, 54 falharam, sete pulados; zero erros não tratados.** Terminou 22:49:52 UTC, exit1. Evidência minimizada em `pacote-02/regressao-minimizada.json`; não publicar candidata ou iniciar comparação como se G07 estivesse aprovado.

Diagnóstico posterior, sem apagar a rodada: **51 falhas em dez arquivos com mocks de debounce incompletos e três asserções estáticas**. As duas primeiras reproduções runtime falharam por controle ausente e, depois de completá-lo, por export da guarda real omitido no mock integral. O partial mock mantém `confirmarTurnoAindaAtual` real no banco controlado; IDs opcionais ausentes usam o ID interno persistido no SUT. Os dois casos originais passaram; a execução posterior dos dez arquivos concluiu **135/135**, com as mesmas 51 identidades de falha da ampla agora verdes. A reversão exclusiva dos mocks reproduz os dez hashes02, conservando asserções, identidades e restante do código. Evidência minimizada: `c/runtime-diagnostico-final.json`; não é execução ampla03.

As três falhas estáticas: extração direta da fala passou a preservar também o envelope aceito; antigo update por ID externo foi delegado ao aplicador com família/CAS/recibo; contagem fixa de uma chamada ocultava regenerações. Atualizados os contratos sem enfraquecer as exigências. A primeira leitura central classificou incorretamente o caso de envelope como falha da âncora `const msModelo`: a âncora era frágil, mas não o teste reprovado. Foi também corrigida, com limites explícitos e mantendo `campoInvestigado=null`. A evidência intermediária 60/61 foi preservada; após corrigir a asserção efetivamente reprovada, **61/61** (três arquivos estáticos + sete métricas) passaram. Isso exigiu o novo freeze03 e a regressão posterior, registrados neste relatório.

Execuções concorrentes deixaram de concluir; foram interrompidas para retomar verificações isoladas. Não há total amplo aprovado dessas tentativas, nem diagnóstico comprovado de RAM/CPU. Preservar o que foi produzido e registrar tentativas sem conclusão, sem chamá-las de testes aprovados. A alteração de tipagem ocorreu durante a primeira ampla; não reivindicar imutabilidade do conjunto de testes nessa execução.

Nova ampla exclui explicitamente `provider.test.ts` (contrato externo) e `experimental-contexto.test.ts` (declaração de fixtures copiadas de Perfis QA, condições ainda não comprovadas). A leitura inicial desse último arquivo revelou a declaração e um trecho; não foi reutilizado para os novos fixtures. PEND-257 registra verificação de procedência/substituição sintética futura. Não houve abertura de conversas no banco ou execução da auditoria histórica de famílias.

O reporter minimiza nomes dos testes, erros e console; armazena caminhos, índice/hash do caso, estado e contagens. Isso reduz exposição de saída, sem certificar todo o acervo de fixtures como desidentificado. Tentativas iniciais dos agentes via pnpm acessaram metadados do registro e falharam; foram interrompidas, com manifests/locks sem mudança observada. Não declarar zero rede de todo o trabalho. A bancada dirigida nova utiliza binários instalados e mocks/guarda de rede.

### Resultado final03 e limites da cobertura

Regressão03 terminou às 22:32:21 BRT (24/11, 01:32:21 UTC): **4.722 total, 4.715 pass, zero fail, sete skip**, 264 arquivos e zero erros não tratados. Build/typecheck/lint03 exit0, hashes de fontes/testes imutáveis em cada etapa; lint com 15 avisos, sem erros. A ampla02 reprovada não foi reescrita.

Os sete pulados estão em quatro arquivos: `conversa-e2e.test.ts` (um), `latencia.live.test.ts` (três), `prova-parser-real.test.ts` (um) e `rede-diagnostico.live.test.ts` (dois). As exclusões adicionais continuam sendo os dois arquivos indicados acima. Portanto, não chamar essa rodada de execução sem exclusões ou prova de latência/modelo/canal reais. Os resultados completos minimizados e metadados estão em `outputs/ayla-integrada-v4-20261123/pacote-03/`.

Não houve alteração funcional adicional para obter verde após a ampla02: dez mocks passaram a cumprir o contrato real e três contratos estáticos acompanharam as correções. A frequência real de geração é verificada pelos sete casos do produtor; um único callsite estático, sozinho, não demonstraria isso. Revisões independentes de B/D apontaram ajustes documentais e índices estáticos, incorporados antes do fechamento.

## Próxima passagem

Verificações técnicas locais03 concluídas; preparação local da próxima comparação pode avançar com as ressalvas. Core V4 e bancada V3×V4 estão preparados, sem ativação ou geração externa; a direção coordenada recebida depois do freeze fica documental até conciliação. A próxima candidata deve provar ganhos semânticos, receber diálogos completos e notas nas cinco capacidades; checks técnicos não substituem G08. Não exigir G05/G06 integrais para uma prévia explicitamente limitada, nem usar a prévia para liberar produção.

Nenhum G00–G10 integral pode ser encerrado com esta entrega. Produção: **nenhuma mudança funcional nova confirmada**. Mantêm-se G00, migração/portas legadas, latência, revisão editorial, contratos conciliados, avaliação humana e autorização de publicação como dependências distintas.
