# Primeira prova local — onde a conversa quebra

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD observado `240ac2ecc33bc313b6e22fb4d2c241e600a82f29`. Escopo exclusivo deste diretório: nenhum arquivo da release foi alterado nesta etapa.

**Veredito do laboratório: PASSOU COM RESSALVAS.** O cálculo passou em **13/13 provas**, usando **9 fixtures (3 Web, 3 WhatsApp oficial, 3 Demo)**. Não houve conversa real, modelo, banco, rede, Preview ou produção. Respostas, IDs `SYN-*`, notas e falhas são inteiramente fictícios e declarados no código; não são resultados novos da Ayla.

## O que a prova já faz

`prova-local.mjs` gera `RESULTADO-SINTETICO.json` e `MAPA-SINTETICO.md` com:

- Caminho entrada/identidade → contexto → seleção → projeção → geração → validação → entrega → persistência. Mostra a primeira falha **declarada pela fixture** e as etapas sem rastro. Não inventa a causa quando o rastro não existe.
- Cinco provas separadas: Compreensão, Transformação, Comunicação, Viabilidade e Continuidade.
- Estados distintos: `PASSA`, `PARCIAL`, `FALHA`, `SEM_RASTRO`, `NAO_AVALIADO` e `NAO_APLICAVEL`. `NAO_APLICAVEL` exige justificativa; emergência determinística pode dispensar modelo/BP. Demo pública pode dispensar Perfil familiar.
- Para cada canal/prova: total, potencialmente aplicáveis, aplicáveis confirmados, aplicabilidade sem comprovação, avaliados e contagens por estado. Percentual sem denominador é `null`, não zero.
- Denominador conservador: total menos N/A comprovado. Sem rastro permanece nesse limite conservador e também aparece como aplicabilidade não comprovada, sem ser chamado de conhecido. A cobertura não melhora artificialmente pela exclusão de casos difíceis.
- Atributos Traduzir/Conectar/Encantar/Provocar/Valorizar ficam separados das falhas eliminatórias. Uma nota fictícia 5 de Encantar não compensa confirmação falsa de escrita.
- Associação exige canal, conversa e turno exatos na prova. Proximidade de data ou família não vincula eventos automaticamente; um log Web não é atribuído a uma Demo só porque o contrato antigo usa `canal: web`.
- BP recuperada, BP projetada e aplicação semântica continuam diferentes. Contexto entregue não aprova automaticamente a resposta. Ausência de nota humana fica não avaliada, não reprovada por estimativa.

Os 13 asserts testam o cálculo e seus controles, não a veracidade de instrumentação ou qualidade dos textos de um modelo. Exemplos de quebras fictícias: referência pertinente perdida na projeção; energia reduzida recebida mas ignorada na geração; mensagem de salvamento sem confirmação da escrita.

## FATO — caminhos existentes para reaproveitar

| Camada / canal | Fonte real no checkout | O que já oferece | Limite confirmado por leitura |
|---|---|---|---|
| Rastro de conhecimento compartilhado | `apps/web/src/lib/conhecimento/rastro.ts:70`, `:121`, `:173` | Skills, IDs recuperados/enviados, idade e motivo do vazio; evento `conhecimento_consultado`; declara uso efetivo não observável. | Contrato não contém ID de conversa nem de turno. Canal só Web/WhatsApp. Não basta para vincular exatamente uma BP a uma resposta. |
| Contexto Web | `apps/web/src/lib/ia/context.ts:405` | Registra o rastro que acompanha a montagem do contexto; consulta histórico da conversa por `conversaId`. | Chamada ao logger não recebe aquele `conversaId` no contrato atual. Não inferir vínculo por timestamp. |
| Resposta Web | `apps/web/src/app/api/conversar/stream/route.ts:71`, `:213`, `:253` | Mensagem gravada, provider/modelo/tokens; `api_calls.meta.conversa_id`; segurança determinística com source_message_id. | Para a chamada comum, não há prova geral nesta inspeção de elo único entre cada mensagem gerada, cada tentativa do modelo e o evento de conhecimento. |
| WhatsApp oficial | `apps/web/src/lib/ayla/experimental.ts:326`, `:1658`, `:1696`; `apps/web/src/lib/ayla/orchestrator.ts:4696` | Métrica devolve IDs recuperados/injetados, estado da consulta e catálogo, tempo/tokens/Core; orquestrador envia `ayla_path` e métricas junto à operação de saída. | `api_calls` final do oficial não recebe meta de turno nesta chamada. Persistência e correlação concretas da saída devem ser verificadas no Preview, não inferidas do parâmetro `meta`. |
| Segurança WhatsApp | `apps/web/src/lib/ayla/orchestrator.ts:2793` | `triagem_risco.fonte_inbound_id` vincula a decisão ao inbound. | Não é prova de todas as portas, nem entrega confirmada no provedor. Nenhuma mensagem foi enviada nesta etapa. |
| Regeneração oficial | `apps/web/src/lib/ayla/experimental.ts:1543`, `:1555`, `:1658` | Evento `ayla_fronteira_regenerou`, segunda chamada e registro final de uso. | O evento não inclui IDs de conversa/turno; o registro final usa `r.tokensIn/Out` da primeira chamada. A contabilização de todas as tentativas não ficou comprovada por esse trecho. Não alterar nesta prova. |
| Demo | `apps/web/src/lib/demo/servico.ts:347`, `:372`, `:401`, `:591` | Mesma montagem para landing/simulador; retorno do simulador traz rastro; sessão e mensagens já têm estruturas existentes. | Rastro é `canal: web`, família/membro nulos, sem sessão/turno. Não procurar Perfil por telefone ou criar vínculo familiar. |
| Custo da Demo | `apps/web/src/lib/demo/uso-api.ts:5` | `feature` demo/simulador, canal demo, origem e ambiente; tokens/provider reais do retorno. | Não carrega ID opaco de sessão/turno; custo agregado não pode ser repartido por conversa sem elo verificável. |
| Chat do Plano | `apps/web/src/lib/plano-v51/conversa.ts:119`, `:129`; `apps/web/src/lib/plano-v51/gerador.ts` | Autoria e natureza; família/membro/plano/turno; origem determinística ou modelo; ID da chamada nos metadados da resposta. | Reutilizar como parte do canal Web, não inventar um quarto canal ou generalizar a prova do Plano a toda conversa Web. |
| Observabilidade Admin | `apps/web/src/app/admin/observabilidade/page.tsx:56` | Leitura autenticada de `eventos_app`, filtros e severidades. | Lista limitada a 200 eventos não é um denominador completo de conversas. Erros não são toda a população. |
| Custo Admin | `apps/web/src/lib/analytics/uso-custos-admin.ts:38` | Paginação de chamadas, custo e origem separada. | Chamada, conversa e família são denominadores diferentes. Regenerações exigem contagem por chamada e por turno. |
| Feedback da família | `apps/web/src/lib/analytics/feedback.ts:26`; `apps/web/src/app/(app)/ajuda/actions.ts:253` | Tabela `feedbacks` existente e leitura Admin. | Elogio/sugestão/reclamação não é nota do benchmark; não converter automaticamente em aprovação das cinco provas. |

Linhas referem-se ao checkout inspecionado e podem mudar na integração. Não foram lidos dados, segredos ou arquivos de ambiente. Nenhum trecho integral do orquestrador foi copiado.

## PROPOSTA mínima de reaproveitamento, ainda não implementada

1. Partir de conversas/mensagens já existentes de cada canal; agregar por chaves verificáveis. No Admin, identificar origem real, QA e simulação pelo registro; nenhuma inferência pelo host do leitor.
2. Quando existir elo completo, mostrar trilha de identidade/contexto/conhecimento/chamadas/entrega/escrita. Quando não existir, mostrar SEM RASTRO naquela etapa, mantendo a conversa no total. Não construir associação aproximada só para preencher a tela.
3. Mostrar mapa de falhas e cobertura com denominadores visíveis, separados de notas humanas e feedback. Primeiro revisar o conteúdo da resposta, depois atribuir causa somente se o caminho a comprovar.
4. Reutilizar `eventos_app`, `api_calls`, metadados de mensagens e serviços atuais. Qualquer propagação futura de IDs faltantes exige uma fatia autorizada própria; nenhuma tabela, RAG, memória, prompt ou modelo avaliador foi criado aqui.
5. A futura página de Qualidade precisa de guarda Admin na própria página/action. Visão de tráfego recebe somente agregados, sem textos, nomes ou telefone. Acesso ao histórico real continua dependente de autorização/finalidade verificadas.

## O que depende do Preview

- Comprovar qual SHA e candidata servem Web, WhatsApp oficial e Demo; nesta entrega só houve leitura de código local.
- Produzir turnos QA autorizados e confirmar, em cada canal, identidade/membro, conteúdo injetado, saída persistida e IDs de correlação existentes. Não enviar WhatsApp físico sem autorização própria.
- Conferir se os eventos `conhecimento_consultado` e métricas do outbound realmente persistem. `await logEvent`/`await insert` não comprovam isso: `logEvent` não checa o `error` devolvido pelo insert.
- Medir primeira resposta útil, resposta completa, cada chamada, regenerações e custo por turno. Os números da fixture não são baseline de latência.
- Revisar as conversas completas com as cinco provas, as cinco notas e critérios eliminatórios. Não preencher nota real com as notas fictícias do laboratório.
- Definir retenção/acesso da leitura da Qualidade sem exportar conversas reais para outro serviço. Esta entrega não autoriza análise do histórico das famílias.

Nenhuma PEND foi alterada pelo subagente. A perda de correlação e a telemetria incompleta de regenerações devem ser conciliadas pelo integrador com as pendências de rastreabilidade/qualidade existentes, sem dar baixa por esta prova sintética.

**INFERÊNCIA:** os dados atuais já suportam parte do mapa, mas o contrato comum de conhecimento e o custo da Demo não permitem atribuição exata a todos os turnos. **Não significa que o modelo não consultou conhecimento; significa que a prova pode estar indisponível.**

O laboratório comprova as distinções e o cálculo, não homologa a Ayla nem encerra qualquer gate de produção.
