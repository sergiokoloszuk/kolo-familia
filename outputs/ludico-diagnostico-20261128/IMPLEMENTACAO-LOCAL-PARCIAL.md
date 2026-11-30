# Rotina Visual — fatia backend local, parcial

Data: 28/11/2026. Branch `codex/dashboard-demo-20261201`; base local observada `488d52f5bad3cff6861ce68370f44e6316c2218f` + diff. Sem commit, push, merge, deploy, migração, alteração de env ou banco real por esta subfrente.

O bloqueio da reprodução basal autenticada no Preview foi registrado pelo integrador em `outputs/ludico-preview-20261128/PREVIEW-PREFLIGHT-OBSERVADO.json`; depois disso foi autorizada a implementação local independente. O diagnóstico somente leitura anterior e os baselines continuam preservados.

**Veredito da integridade concorrente integral: FALHOU.** A recuperação parcial melhorou nos testes locais, mas uma corrida entre duas tabelas permanece reproduzida. Não homologar nem publicar esta fatia com base apenas nos testes usuais verdes. Preview pode servir à prova controlada com ressalva explícita, conforme decisão do integrador; não é autorização de produção.

## FATO — arquivos desta subfrente

1. `apps/web/src/lib/ludico/rotina-cards.ts`: reserva CAS, validação de identidade/vínculo, releitura das tarefas, persistência incremental, retomada do design existente, confirmação e marcação de erro com versão encadeada.
2. `apps/web/src/lib/ludico/gerar.ts`: callbacks opcionais de personagem/cartão, índices permitidos e espera por todos os workers antes de propagar erro de persistência.
3. `apps/web/src/lib/ludico/rotina-cards.test.ts`: contrato novo explícito com duplo que simula gatilho `updated_at`; preserva controles de falso pronto e adiciona concorrência/isolamento.
4. `apps/web/src/lib/ludico/gerar-persistencia.test.ts` (novo, nome aprovado pelo integrador): teste pequeno do ilustrador real com provider e Storage fictícios.

Callers, UI, rotas, Storage compartilhado, Core, Comunicação, Stripe, pagamentos e migrações não foram alterados por esta subfrente. O integrador altera os callers separadamente, conciliando os contratos abaixo.

Hashes e resultados em `MANIFESTO-FATIA-LOCAL.json`; diff dos três arquivos rastreados em `BACKEND-DIFF.patch`. O teste novo está no caminho próprio acima e consta no manifesto.

## FATO — mudança de contrato preservada

O oráculo antigo exigia que um resultado de ilustração 1/2 deixasse todas as URLs de tarefa nulas. Isso mantém o requisito antigo de tudo ou nada e contraria a recuperação parcial aprovada agora. O teste antigo completo foi copiado para `rotina-cards.TESTE-ANTIGO.ts.snapshot` **antes** de alterar o teste atual; seu resultado 11/11 está em `BASELINE-TESTES-ANTIGOS.json`.

Os doze critérios novos foram escritos e executados antes da alteração funcional: 2/12 passaram, 10/12 falharam. Depois, por solicitação do integrador, a fixture ganhou apenas o vínculo válido `membros_atipicos.id + family_account_id`, necessário para imitar o contrato real. Os oráculos permaneceram iguais; a fixture anterior também foi preservada em snapshot próprio.

## Contratos finais para callers

### Reserva

`reservarGeracaoCardsRotina(supabase, { rotinaId, familyAccountId, statusAnterior, updatedAtAnterior, tema? })`

Retorna `{ iniciada, updatedAt }`. Atualiza `cards_status='gerando'` com filtros no ID, família, status anterior e `updated_at`; status nulo usa `.is`. Se já está `gerando`, não reserva. Erro de banco lança; reserva perdida devolve `iniciada:false`. `updatedAt` vem do banco e deve entrar no gerador. O chamador confere arte pronta e não inicia só por reabrir a tela.

### Geração/retomada

`gerarEConfirmarCardsRotina` mantém os parâmetros anteriores e acrescenta opcionais:

- `membroAtipicoId`: confere com o vínculo da rotina; membro não nulo também é consultado por ID + família antes de modelo/escrita.
- `geracaoIniciadaEm`: `updated_at` confirmado pela reserva (ou pelo insert inicial em `gerando`). Não usar relógio do app.
- `tarefaAlvoId`: retry individual, pertencente à mesma sequência. Só o índice alvo é enviado ao gerador.
- `retomar`: reutiliza roteiro/cenas/mascote persistidos; não usa um avatar atual diferente por conveniência.

`preservarArte:true` da edição WhatsApp continua permitindo que novos passos sem cena ganhem roteiro, preservando cena e imagem de slots prontos. Os dados recebidos em `arteExistente` não substituem a origem do banco. URL pronta nunca é sobrescrita por essa fatia.

Para retry individual, se faltarem cenas ou personagem originais, há recusa clara. Para primeira geração sem nenhum progresso salvo, o mecanismo existente continua gerando o roteiro e a referência. Rotina legada sem membro permanece genérica, sem avatar nem idade assumida, sem criar vínculo novo.

**Cuidado do caller:** não mudar tema/avatar silenciosamente em uma rotina que já tem arte e depois alegar redesenho; o backend preserva os sucessos. Retry usa o tema persistido. Mudança completa de design exige operação explícita separada, não foi implementada aqui.

### Persistência incremental

O ilustrador existente recebe `aoMascotePronto(url)`, `aoCardPronto(indice,url)` e `indicesParaGerar`. Os callbacks são opcionais, sem novo gerador. Personagem e cena são persistidos antes das ilustrações; cada imagem bem-sucedida é gravada antes da próxima etapa do worker.

Cada cartão usa update condicional por ID, rotina, texto, cena, título e URL esperados e exige linha devolvida. Exclusão/correção detectada não é sobrescrita. Há releitura final de identidade e conteúdo, além de URL; só então o quadro completo vira `pronto`. Retry individual bem-sucedido com outros slots pendentes mantém o estado global `erro`, sem apagar cartões prontos.

O `updated_at` da rotina é encadeado após cada gravação de história/personagem/estado, usando o valor retornado pelo banco. Callbacks são serializados localmente apenas para coordenar as escritas desta execução; isso **não** é lock entre processos.

### Erro

`marcarGeracaoCardsComoErro` recebe `geracaoIniciadaEm` opcional e só escreve com esse token, família e estado `gerando`. Sem token, apenas registra a falha e preserva o estado. O gerador já marca falhas com a versão corrente após progresso; catches dos callers podem usar o token inicial para cobrir falhas anteriores à entrada, mas não podem adotar a versão mais recente por releitura. Assim um catch antigo não marca uma geração nova como erro.

## FATO — provas locais

| Rodada | Resultado |
|---|---|
| Baseline testes antigos | 11/11 passaram |
| Baseline do contrato novo | 2/12 passaram; 10 falharam |
| Doze critérios após a correção, V03 | 12/12 passaram; zero pulados |
| Regressão backend/ilustrador/modelos, V03 | 33/33 passaram; zero pulados |
| Negativo de interleaving, V02 | 25 controles passaram; uma falha específica permanece |

Nenhum resultado é prova de provider real, Storage real, RLS Postgres ou produção. O teste do ilustrador usa o pipeline real, mas substitui geração e download por funções fictícias e proíbe fetch externo. A validação integrada de typecheck/lint/build é do responsável central após congelar estes arquivos.

## FATO — corrida residual demonstrada

Arquivo: `corrida-entre-tabelas.test.ts`; resultado: `CORRIDA-ENTRE-TABELAS-ABERTA-V02.json`.

Sequência concreta:

1. Execução A confirma `rotinas.updated_at = V1`, família, membro e estado `gerando`.
2. Antes de A atualizar uma tarefa ainda vazia, execução B inicia outra geração e muda a rotina para `V2`.
3. A faz `UPDATE rotina_tarefas` com ID, rotina, texto, cena e imagem anterior; a tarefa ainda coincide com o snapshot, pois sua tabela não guarda V1/V2.
4. A imagem antiga é aceita naquele slot. Na operação seguinte A percebe a versão nova, aborta e não muda o estado de B; o catch também não marca B como erro.

O teste reprova porque a imagem antiga **já foi gravada** antes da detecção posterior. Não é um teste por regex: a fixture intercala a troca de versão imediatamente antes da escrita de tarefa. Impacto possível: uma tentativa nova adotar arte antiga de um slot ainda vazio; o desenho pode divergir do contexto novo. Correção ou exclusão do próprio cartão está protegida pelo CAS do cartão, mas isso não equivale à atomicidade entre tabelas.

## Busca de reuso e proposta mínima separada

Busca curta nas migrações e chamadas RPC não encontrou operação transacional/lock existente para rotinas ou tarefas. `rotina_tarefas` na 0039 tem `created_at`, não `updated_at` ou versão de geração; não foi encontrada migração acrescentando versão reutilizável. A reserva CAS da rotina usa a coluna existente e funciona para dois concorrentes na mesma versão, mas não fecha o intervalo entre as tabelas.

Proposta para etapa própria, **não implementada nem executada**: uma única operação transacional no banco que trave/valide a rotina pelo ID + família + membro + versão + estado, confira o snapshot da tarefa e persista o cartão dentro da mesma transação. Não é outra biblioteca, fila ou gerador. Precisa revisão técnica e autorização de esquema/RPC separadas. Sem essa operação, manter o bloqueio de homologação integral da concorrência.

## Preview e produção

Reprodução autenticada basal e teste de reabertura no Preview ainda dependem do integrador. Um objeto no Storage e assinatura autenticada precisam ser conferidos; URL não nula não comprova acesso. Falha de assinatura/expiração deve renovar o acesso, não gerar imagem paga automaticamente.

Nenhum dado real, migração, flag, produção ou Stripe foi alterado. Nenhum gate de produção encerrado por esta subfrente. Acrescentar o risco e a prova à PEND-004/PEND correspondente cabe ao integrador, preservando as fichas das demais frentes.
