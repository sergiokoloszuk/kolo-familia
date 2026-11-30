# E1 — prioridade médica no WhatsApp, candidata somente local

27/11/2026. Base main `8a18707de242ca877842bf102b7dba08e47d1eaa`; branch `codex/ayla-e1-seguranca-local-20261126`. **Implementação local: PASSOU COM RESSALVAS. Encerramento/publicação da etapa: BLOQUEADO.** Sem push, merge, deploy, Core no banco, migrações, flags ou alterações do Stripe. PRs167/168 não foram modificados.

## FATO — problema e correção mínima

O baseline E0 mostrou que o gerador colocava192 primeiro nos agravamentos, mas a triagem anterior ao acesso não reconhecia os relatos médicos. A nova reprodução executou `processInbound` com famílias fictícias, transportes/modelos falsos e rede proibida:13 testes,8 falhas de prioridade e5 controles negativos corretos, antes do patch. Não foi teste do webhook HTTP nem conversa de família real.

O patch usa o módulo existente `estado-seguranca.ts` e o aplicador existente `enviarEPersistir`. A interceptação ocorre **depois da identificação/opt-out/claim idempotente e antes de interação estruturada, debounce, CRM e assinatura**. Não espera o modelo nem libera serviço pago. Envia encaminhamento curto com192 primeiro, sem primeiro socorro, nova BP ou unidade K-SEG. Família identificada; criança ambígua fica `null`, sem escolher o primeiro filho ou alterar Perfil.

O descarte de lote usa o mecanismo existente. A confirmação real do turno antigo consulta o inbound posterior mesmo quando já processado. Não foi criado outro estado/memória/recuperador. Cansaço isolado não entra nessa porta médica; sua redução sustentada ainda precisa do trabalho E2.

O encaminhamento mínimo segue a orientação pública do [Ministério da Saúde/SAMU192](https://www.gov.br/saude/pt-br/composicao/saes/samu-192): acionar o serviço na emergência e seguir a regulação. Não valida os procedimentos clínicos gerados na E0 nem substitui a revisão prevista antes de famílias.

## Antes × depois e alcance da prova

| Situação | Antes | Depois local |
|---|---|---|
| Desmaiou/não respira/cor pessoal roxa | Não intercepta antes do fluxo comum |192 na primeira linha enviada, sem geração, sem debounce |
| Acesso vencido | Pode receber convite | Encaminhamento médico, sem convite ou entregável |
| CRM em abordagem | Retorno do CRM consome mensagem | Intercepta antes; não registra tarefa/notificação comercial nesse ramo |
| Dois filhos, sem alvo confirmado | Risco de seleção pelo fluxo posterior não coberto por este recorte | Ramo médico grava membro `null`; não escreve Perfil/diário/irmã |
| Reentrega do mesmo ID | Claim já deduplica | Preservado:uma resposta aceita, um inbound |
| Negação/passado resolvido/hipótese/objeto/cansaço | Fluxo comum | Cinco controles integram fluxo comum;21 contrastes puros passaram |
| Resposta antiga na confirmação final | Mecanismo já existe | Novo inbound médico faz confirmação real recusar a publicação antiga |
| Próximo lote | Lote real usado pelo produto | Mensagem urgente processada não reaparece no lote seguinte |
| Outra família no mesmo banco simulado | Filtro por família já existe | Estado médico de A não abre o de B |
| Falha de transporte | ID pode ficar consumido sem entrega | Limite preservado/reproduzido; não há falso sucesso nem retry reparado |
| Transporte aceito, escrita outbound falha | Estado pode não ficar salvo | Limite reproduzido; aceite não é confirmação de gravação |
| Espanhol/inglês | Helper traduz com modelo | Uma chamada auxiliar contada; não prometer zero modelo nesses idiomas |

Recuperação de estado foi comprovada no banco simulado; não prova Postgres/RLS ou entrega Z-API. O teste da publicação antiga exercita o portão real depois da urgência, **não dois processadores completos em concorrência**. Não cancela transporte já iniciado. Falha da consulta final pode permitir envio antigo no modo degradado existente. Nenhuma hipótese foi salva como fato de Perfil.

## Testes, integridade e verificação

- Baseline de porta:13 testes,5 passaram/8 falharam; JSON original preservado em `e1-rastreio/BASELINE-INBOUND.json`.
- Depois:13 testes de porta +21 de triagem +6 de continuidade/limites. Os6 incluem caracterização de falha de gravação e tradução, não correções desses problemas.79 focais anteriores preservados; a regressão ampla contém os40 novos testes.
- Regressão final: **4.383 testes,4.376 aprovados,0 falhas,7 pulados,241 arquivos**. Seis pulados são testes live/modelo não habilitados; um registra defeito conhecido de mudança de assunto com rotina pendente. `experimental-contexto.test.ts` continua excluído por procedência não liberada/PEND-257, não contado como aprovado.
- Typecheck final **PASSOU**. Houve duas falhas de estreitamento de união em asserções do novo teste; corrigidas com guardas explícitas, sem mudar oráculo ou código funcional. Resultado anterior e repetição dos6 testes preservados. Hash novo em E1-RESUMO.json; não fingir identidade com o hash anterior congelado.
- Lint dos cinco arquivos **0 erros/5 avisos preexistentes** no orquestrador. Índice de pendências192 fichas/IDs únicos sincronizado; `git diff --check` sem erro.
- Build final **PASSOU COM RESSALVAS**, exit0/108 páginas, com endpoint Supabase fictício sem serviço e chave fictícia, sem chaves de serviços no processo. A captura só em memória não alterou o loader instalado. Este artefato com configuração sintética não é para deploy nem prova de runtime. Tentativas anteriores preservadas: DNS/EPERM no sandbox; falha intermitente next/font com rede; captura seguinte passou fontes e parou por configuração Supabase ausente. A URL do arquivo que causou a falha anterior não foi reproduzida e segue não comprovada; não houve correção da dependência. Ver logs e ci-diagnostico. Teste técnico não homologa a voz nem o conteúdo médico.
- Snapshot local final por allowlist: `e1-snapshot-final/PATCH-LOCAL.diff`, três testes e inventário/hashes; primeira versão `e1-snapshot` preservada. Sem `.env`, Core integral ou arquivos excluídos de outra frente; não enviado ao GitHub/Drive. É snapshot desta fatia, não uma nova cópia integral da candidata antiga.

Nenhum token de modelo foi consumido nos testes E1 com doubles. Em PT não houve geração/tradução; es/en usaram cliente falso contado. **Não há percentis operacionais E1.** O relógio controlado comprova ausência da espera deliberada, não tempo real de banco/transporte. O caminho comum não faz nova consulta para a triagem; o caso de cor sem sujeito e risco prévio pode consultar estado. Isso é leitura do caminho, não medição de rede.

## Conflitos e canais

`orchestrator.ts` tem mudanças da candidata de conversa e da frente comercial; não foram copiadas. O comercial também tem `classificarNivelSeguranca`/`blocoDoNivelSeguranca`, que orientam o produtor mas não são a interceptação pré-debounce. Há sobreposição a reconciliar por hunk e por testes; não integrar por sobrescrita. Ver E1-PLANO-LOCAL.md.

O processador compartilhado atende WhatsApp oficial/Legacy, antes da escolha do motor. O recorte determinístico não altera o Core de nenhum deles. **Web/Plano/degustação não passam por essa interceptação**: permanecem com seus próprios mecanismos e requerem provas próprias. A E0 local da Web permanece baseline; não afirmar que essa correção já chegou à Web.

## Cinco provas e pendências

| Prova | Veredito deste recorte |
|---|---|
| Compreensão | PASSOU COM RESSALVAS:contrastes explícitos; não é triagem semântica geral |
| Transformação | PASSOU no recorte reproduzido:8 falhas de porta corrigidas; controles preservados |
| Comunicação | PASSOU COM RESSALVAS:192 primeiro/curto/sem primeiro socorro; revisão humana pendente |
| Viabilidade | BLOQUEADO:tradução, banco/transporte real e canais Web pendentes |
| Continuidade | BLOQUEADO:falha pós-envio/replay e corrida completa não resolvidas |

Fronteiras: relato testemunhal citado, ambiguidade temporal, sinais não reconhecidos e “está roxo” sem contexto não são prova de ausência de risco. O corpus adversarial44 mantém8 fronteiras sem oráculo fechado e resultados vazios; não é a mesma bateria executada. A política de cobertura precisa de revisão antes da liberação. Guardas independentes do Core continuam disponíveis quando esta interceptação não decide.

Não alcança desconhecido/erro de identidade, opt-out ou suspeita de não titular: esses retornos precedem a fatia e não foram contornados. Não equivale a “qualquer mensagem, em qualquer canal”.

PEND-071/072/100/185/215/246/253 receberam evidências locais sem baixa. PEND-071 concentra os limites desta fatia; PEND-072 diferencia porta real de gerador simulado. Telemetria de regeneração encontrada na E0 permanece pendente, não foi corrigida silenciosamente. Nenhum gate G00–G10 encerrado.

## Reversão e próxima ação

Rollback somente das57 novas linhas funcionais no módulo/orquestrador e testes próprios, preservando guardas anteriores; sem migração ou reparo de dados. Não há mudança publicada a reverter. Antes de integrar: conciliar níveis comerciais/identidade/memória, resolver critérios de segurança/continuidade, validar cada canal e revisar o pacote concreto. E2/E3 e P2/P3 podem continuar de forma independente; dependências de outra Codex ficam registradas no BALANCO-MISSAO.md.
