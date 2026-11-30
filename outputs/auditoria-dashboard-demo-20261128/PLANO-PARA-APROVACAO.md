# Dashboard da demonstração — levantamento e plano para aprovação

28/11/2026. Escopo executado: leitura de código e metadados visíveis da Vercel. Nenhuma implementação autorizada ou realizada nesta frente.

## FATO — versões e limites da evidência

- Worktree da missão: `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família`; branch `codex/ayla-b03-coerencia-20261127`; HEAD `d87e969a818a0b974f5783329eb7b22d17ea371f`. Há alterações anteriores da frente de voz, preservadas.
- Referência `origin/main` local: `d4f4f2621e7ea09c2607604ca49329a2f15f6655`. Não houve fetch nesta etapa; não a trato como SHA remoto atual.
- Checkout principal consultado: `C:/Códigos SAAS/KOLO Família/Kolo Família`; branch `main`; HEAD `76dbad99286be6d20a9628c82ba0be2c8f909932`. Está modificado, inclusive dashboard, jornada, atribuição e outras frentes. HEAD não identifica sozinho esse conteúdo de trabalho.
- O painel autenticado da Vercel, projeto `kolo-familia-web`, identificou o deployment de Production ligado a `app.kolofamilia.com.br` e ao commit `37d61eabceb63b1abddf834792aa7c7818f3e88f`. Li os arquivos desse objeto Git com `git show`/`git grep`. Isso confirma o vínculo mostrado pela plataforma, não a execução das queries nem o estado do banco.
- As linhas abaixo referem-se ao objeto Git `37d61ea`, salvo indicação expressa. Esta distinção evita propor a restauração do código antigo da branch de voz sobre correções posteriores.
- Não acessei banco, mensagens, logs de famílias, Stripe, webhooks em execução, `.env`, `/api/health` ou valores de variáveis. Nenhum evento foi emitido. Nenhum deployment foi criado.

## FATO — mapa dos arquivos e consultas

Prefixo dos caminhos: `apps/web/src/`.

| Área | Arquivos/funções | O que existe |
|---|---|---|
| Navegação | `app/(app)/dashboards/tabs.tsx` | Aquisição & Jornada, Comportamento & Uso, Público, CRM, Feedback e Onboarding. |
| Aquisição | `app/(app)/dashboards/page.tsx:47` | Chama `carregarComportamento` e `carregarJornadaTrial`; parâmetros de segmento/família, listas individuais e ficha. |
| Métricas de uso | `lib/analytics/dashboard.ts:143` | Contas, assinaturas, Perfil, diários, planos, conversas e recursos; janelas diferentes, várias de 90 dias. |
| Jornada/atribuição | `lib/analytics/jornada.ts:327`, `jornada-regras.ts`, `internos.ts` | Origem, campanha, criativo, marcos cumulativos, classificação e exclusão de uso interno. A jornada já pagina eventos em lotes de 1.000, com tratamento de erro (`jornada.ts:144–158`). Preservar. |
| Público | `app/(app)/dashboards/publico/page.tsx`, `lib/analytics/publico.ts` | Agregados de público e cruzamentos; devem receber o mesmo recorte do funil. |
| CRM | `app/(app)/dashboards/crm/page.tsx`, `crm/ayla/page.tsx`, `lib/crm/radar.ts` | Filas por fase e resposta; consultas a mensagens, eventos, planos e CRM. A vista atual inclui identificação individual. |
| Admin Jornada | `app/admin/jornada/page.tsx`, `carregarJornadaAdmin` | Funil e abordagens individuais; linguagem de teste e dia do trial. |
| Admin Uso | `app/admin/comportamento/page.tsx` | Usa `carregarComportamento`, com listas e detalhe administrativo. |
| Feedback | `lib/analytics/feedback.ts`, `app/(app)/dashboards/feedback/page.tsx` | Lê até 300 linhas de `feedbacks`; inclui identificação e texto individual na vista atual. |
| Coleta de feedback | `app/(app)/ajuda/actions.ts`, função que grava `origem: "ajuda"` | Há escrita existente em `feedbacks`, seguida de notificação. Não é correto declarar que toda coleta inexiste. Não comprovei gravação efetiva ou coleta de avaliação de orientação pela Ayla. |
| Resumo dos pedidos | `lib/analytics/plano-analise.ts:37–125`, `dashboards/comportamento/analise-planos.tsx` | Lê até 300 pedidos de plano; tenta classificar e resumir por Anthropic. |
| Eventos autenticados | `lib/analytics/track-client.ts`, `track.ts:20`, `app/api/track/route.ts` | `sendBeacon`/fetch → sessão e família resolvidas no servidor → `user_events`. Visitante sem sessão recebe 204, sem gravação. Não atende sozinho à visita anônima na landing. |
| Demonstração | `lib/demo/servico.ts`, `regras.ts`, `http.ts`; `app/api/demo/{codigo,confirmar,mensagem,encerrar}/route.ts` | Sessão separada em `demonstracoes_ayla`, mensagens em `demonstracao_mensagens`; não integra o funil atual de contas. |
| Autorização | `lib/auth/require-dashboard.ts`, `require-admin.ts` | Guardas por página antes da consulta; preservar. Esconder uma tabela na interface não basta. |

## FATO — o que o funil realmente mede hoje

| Etapa desejada | Evidência encontrada | Limite confirmado |
|---|---|---|
| Entrou na demo | `demo_iniciada`, `servico.ts:269`, após código confirmado; `iniciada_em` na sessão | Não é pageview nem clique no convite. O helper `registrar` usa `persistir: true` (`:90`), portanto há intenção de persistência em `eventos_app`. Banco e cobertura histórica não verificados. |
| Criou conta | `family_accounts.created_at`, consultado na jornada | Não encontrei vínculo demo→conta nas colunas da sessão, na migração 0101 e no serviço examinados. Não comprova atribuição da conta à demonstração. |
| Usou | `user_events`, planos e mensagens inbound da Ayla | Há sinais existentes de uso. Precisam de definição comum, datas e vínculo à mesma oportunidade/coorte. |
| Clicou assinar | A tela usa `checkout_iniciado` como substituto | Não é um evento independente de clique. |
| Abriu checkout | `checkout_iniciado` nos dois caminhos de criação de checkout | Dispara após criar a sessão/obter a URL, não após observar que a página de pagamento abriu no navegador. Não declarar abertura efetiva. |
| Pagou | Jornada considera `subscription_accesses.status === "active"` | Estado atual não comprova primeiro pagamento nem seu instante. `assinouEm` usa `updated_at` como aproximação (`jornada.ts:600`), que também pode mudar depois. |
| Acesso liberado | Há regras de acesso e escrita de estado no backend | Não encontrei prova independente dessa etapa no funil examinado. Pagamento, estado ativo e acesso utilizável são três fatos diferentes. |

O funil atual é cadastral: cadastrou → iniciou onboarding → concluiu onboarding → recebeu primeiro valor → engajou → converteu. Não é o funil de demonstração solicitado.

`dashboards/page.tsx:58` calcula o card de conversão como assinantes ativos / total de famílias. Renomear só o título para demo→pago produziria uma métrica incorreta.

## FATO — problemas e lacunas

1. **Privacidade:** o código de `/dashboards` renderiza nomes/e-mails/links individuais (`page.tsx:295,347,606`), além de CRM e feedback identificáveis. A autorização de co-acesso não satisfaz a nova regra de vista exclusivamente agregada.
2. **Resumo:** o resumidor tenta modelo leve e principal; captura falhas sem causa visível; usa “Outro” para itens sem classificação; termina em “Não consegui resumir agora — tente recarregar.” Não foi reproduzida uma falha de provedor nesta auditoria. Não é possível atribuí-la a chave, créditos, modelo ou JSON sem teste autorizado.
3. **Texto livre:** o resumidor envia os temas dos pedidos ao modelo. Não acrescentei esse envio nem o executei. A instrução de não mencionar nomes na saída não desidentifica a entrada.
4. **Retorno no WhatsApp:** existem direção e data em `ayla_messages`, mas não uma medida demo→retorno→pagamento no painel examinado. Envio de resumo não é retorno da família.
5. **Abandono:** checkout criado sem assinatura ativa não comprova abandono. Há campo de falha de pagamento e handlers Stripe existentes; não são equivalentes a abandono nem provam todos os eventos históricos.
6. **Confiabilidade:** `trackEventServer` aguarda o insert sem conferir o `error` retornado pelo Supabase. Consulta falha/vazia e etapa nunca instrumentada também precisam ser estados distintos na apresentação.
7. **Totais:** 436, 409, 66 e 364 são números informados, não recontados nesta etapa. Há populações e janelas diferentes no código; não atribuo cada número a uma delas sem prova agregada.
8. **Conflito entre frentes:** o principal já contém correções de atribuição/paginação, e há alterações locais adicionais em dashboard/jornada/internos. Não aplicar um patch gerado sobre a branch antiga de voz diretamente sobre esse trabalho.
9. **Black Friday:** há contrato específico de R$ 39,90 e direitos de trial promocional. A indicação de campanha ativa veio do contexto da missão; não consultei sua configuração atual. Nenhum preço, campanha ou direito foi alterado.

## FATO — nomes das variáveis e conferência Preview

Somente nomes extraídos do código:

- Resumidor: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL_LEVE`, `ANTHROPIC_MODEL_PRINCIPAL` (`lib/ia/anthropic.ts:11,27,28`). Modelos têm fallback no código; chave não.
- Cliente conversacional: os anteriores, `OPENAI_API_KEY`, `OPENAI_MODEL_PRINCIPAL`, `IA_PROVIDER`, `OPENAI_TEST_FAMILY_IDS` (`lib/ia/provider.ts:128–186,237,279`).
- A demonstração examinada escolhe OpenAI explicitamente (`lib/demo/servico.ts:58`). A presença de chave Anthropic, sozinha, não libera essa demonstração.
- A habilitação e origens da demonstração usam `DEMO_AYLA_HABILITADA` e `DEMO_ORIGENS_PERMITIDAS` (`lib/demo/http.ts:22,26`). Apenas referências de código; valores não consultados.

Na UI autenticada do projeto Vercel conferi os nomes `ANTHROPIC_API_KEY` e `OPENAI_API_KEY`, com valores ocultos:

| Escopo visível | Anthropic | OpenAI |
|---|---|---|
| Production | Nome presente | Nome presente |
| Preview da branch `codex/ayla-visual-respostas` | Nome presente | Nome presente |
| Preview da branch `codex/ayla-qualidade-brincadeiras` | Nome presente | Nome presente |
| Preview geral ou branch nova desta entrega | Não encontrado | Não encontrado |
| Aba Shared, busca pelo nome exato | Nenhum resultado | Nenhum resultado |

Não cliquei em revelar valor, editar, adicionar, copiar ou sincronizar. Não usei CLI de variáveis. Não fiz chamada aos modelos. A existência do nome não comprova validade, quota, acesso ao modelo ou disponibilidade de banco isolado.

**Veredito do acesso real à IA no novo Preview: BLOQUEADO**, até Karina/Lauro configurarem as chaves no escopo correto e confirmarem o banco de prévia isolado e as demais dependências. Isso pode ser feito sem leitura de `.env`; não requer entregar chaves ao agente. Modelos opcionais/configuração de roteamento não foram auditados por valor. Não reutilizar as branches antigas como se fossem a nova versão.

## INFERÊNCIA — consequências

- O painel pode entregar filtros, coortes, agregados e estados honestos antes de existir atribuição completa. Não pode apresentar demo→pagamento como comprovado a partir de contagens independentes.
- Datas de criação das contas, atualização da assinatura e visita à landing não são intercambiáveis. As divergências de totais provavelmente têm mais de uma causa; a causa de cada valor ainda não foi comprovada.
- Uma camada comum de filtro e definição de métricas, reaproveitando os leitores existentes, tende a ser o menor ajuste. Não há justificativa para outro CRM, outra base analítica ou outro modelo de identidade.
- Corrigir o texto de erro do resumo não comprova recuperação do serviço. O fallback deve distinguir classificação indisponível de categoria “Outro” realmente identificada.

## PROPOSTA — plano mínimo, após aprovação

| Ordem | Entrega do Codex | Limite / dependência |
|---|---|---|
| 1 | Conciliar os arquivos de dashboard/jornada/internos com a base `37d61ea` e o trabalho posterior. Criar branch própria, com diff limitado a apresentação, consultas de métricas e instrumentação aprovada. | Nenhum arquivo de voz, billing ou Onboarding editor. Revisar a origem das alterações compartilhadas antes de editar. |
| 2 | Filtro comum 7d/30d/90d/personalizado/desde 01/12, origem e coorte; padrão “A partir de 1/12”, histórico e tudo. Datas em America/Sao_Paulo, início inclusivo e fim exclusivo; mesmo filtro em cartões, origens e semanas. | O atalho começa em `2026-12-01T00:00:00-03:00`. Antes disso, coorte futura tem estado vazio honesto. Não alterar relógio/flags reais. |
| 3 | Funil nas sete etapas pedidas, números, % anterior e % inicial, definição e cobertura visíveis. Etapa sem medição/vínculo: “ainda não medimos esta etapa”; percentual sem denominador confiável fica indisponível. | Reutilizar `demo_iniciada` como início de conversa verificada, com esse significado escrito. Visita ao convite será métrica diferente, se instrumentada. Não usar clique como abertura nem ativo como pagamento. |
| 4 | Visão semanal; retorno WhatsApp; abandono e falha em blocos separados; nomenclatura demo→pago; definições de totais, exclusões internas e pendências. | Retorno: inbound posterior em dia distinto, proposta a validar; não contar resumo outbound. Sem ponte de identidade não apresentar conversão atribuída à demo. Abandono exige regra de expiração e evidência de checkout, não mera ausência de pagamento. |
| 5 | `/dashboards` estritamente agregado, inclusive no payload/HTML/RSC; CRM individual, abordagem, ficha e feedback individual só sob guarda Admin. Fila administrativa padrão pós-1/12; histórico preservado por filtro. | Reaproveitar CRM e guardas. Proteger também as rotas antigas: ocultar links não protege acesso direto. Não mudar cadência, mensagens nem editor de Onboarding. |
| 6 | Resumo com falha explícita e fallback de temas/contagens já estruturados, sem nomes ou textos livres. Feedback agregado com origem e cobertura, estado vazio honesto. | Sem IA: categoria conhecida e contagem; desconhecido = não classificado. Não presumir classificação por modelo. Feedback existente de Ajuda permanece distinto da avaliação de orientação. |
| 7 | Validar localmente com fixtures sintéticas; depois Preview não promovido, com banco isolado e dependências configuradas pelos responsáveis. Entregar URL real, testes e limitações. | Testes reais de IA bloqueados até configuração. Nenhuma chamada de pagamento, envio WhatsApp, escrita em produção ou promoção. |

### PROPOSTA — critérios de contagem

- Definir unidade do funil e ponte demo→conta antes de calcular conversão: sessão/oportunidade de demo e família não são automaticamente a mesma coisa. Não relacionar registros por nome, telefone ou e-mail em relatório nem criar um rastreador pessoal no navegador.
- Agregar por identificadores internos autorizados, com deduplicação e atribuição comprovadas no servidor; exibir somente totais. Se a ponte não couber nos contratos atuais, deixar para decisão técnica do Lauro, sem migração nesta missão.
- Coorte nova pela entrada verificada na demo a partir do corte; cadastros sem demo vinculada aparecem separados como “sem atribuição à demo”. Famílias anteriores que pagarem em dezembro permanecem identificadas como histórico, sem perder direitos.
- Histórico anterior não será apagado nem renomeado como demonstração. “Tudo” combina populações com definição explícita, não troca o significado do denominador.
- A etapa “usou” do funil solicitado será uso significativo após a conta. O uso da própria demonstração fica distinguido, pois pode acontecer antes de criar conta.
- Não forçar usuários a passar por todos os eventos para reconhecer pagamento: percursos fora de ordem/incompletos ficam diagnosticados, não inventados. Conversão sequencial exige trilha válida; totais operacionais continuam separados.

### PROPOSTA — o que precisa do Lauro

| Necessidade | O que já existe | O que pedir, sem duplicar |
|---|---|---|
| Demo iniciada | `demo_iniciada` e `iniciada_em` no serviço | Confirmar disponibilidade e cobertura no ambiente isolado, vinculação autorizada à conta e preservação da atribuição. Não pedir outro evento igual. |
| WhatsApp que voltou | Inbound e timestamps por família | Calcular retorno com os dados atuais se a ponte existir; só instrumentar backend adicional se a fonte não distinguir o retorno necessário. |
| Checkout | `checkout_iniciado` após criação da sessão | Prova de abertura efetiva e de expiração/abandono; não editar Stripe/webhook para obtê-la nesta missão. |
| Pagamento | Handlers existentes e estado atual da assinatura | Fonte de primeiro pagamento confirmado e data, excluindo fatura gratuita e estados que não provam recebimento. Validar cobertura; não criar nomes de eventos como se existissem. |
| Acesso | Regras existentes e estado persistido | Prova de liberação efetiva após confirmação da escrita; não apenas sucesso do handler. |
| Preview | Chaves de modelo em duas branches antigas | Configurar os nomes necessários na branch correta, banco isolado e dependências. Nenhuma variável adicionada pelo Codex. |
| Feedback | Formulário de Ajuda → `feedbacks` | Só coleta adicional da avaliação de orientação, se ela não existir. Não refazer a coleta de Ajuda. |

Se um evento adicional for necessário, entregar antes sua especificação: nome **proposto**, disparo após operação confirmada, instante do fato, identificador técnico opaco, versão/origem e chave de idempotência; sem nome, contato, texto de conversa, Perfil ou dado infantil. Não implementar eventos de pagamento/acesso nesta etapa do dashboard.

### FATO / PROPOSTA — textos para revisão da Karina

Textos comerciais existentes encontrados; propostas ainda não aplicadas:

| Arquivo / local | Texto ou uso existente | Proposta |
|---|---|---|
| `dashboards/page.tsx` | “teste de 7 dias”, “Conversão trial→pago”, “Leads em trial”, “Nenhum lead em trial agora.” | Nova coorte: jornada da demonstração, conversão demo→pago **somente com denominador válido**, leads da demonstração. Histórico identificado à parte. |
| `dashboards/page.tsx` / ficha | “Comportamento no teste — dia a dia”, “ainda no teste”, `diaTrial/7` | Linha do tempo de uso; situação observada; remover contagem artificial de dias na coorte nova. |
| `admin/jornada/page.tsx:69,131` | “Jornada do Trial”, `diaTrial/7` | Jornada da demonstração; coluna temporal adequada à coorte. |
| `admin/jornada/page.tsx:46,48` | Mensagens que dizem “Seu teste da Kolo está chegando ao fim” e “Seu teste encerrou” | Não alterar/enviar nesta missão. Reservar ao histórico e submeter novos textos à revisão. |
| `dashboards/crm/page.tsx:33`, `crm/ayla/page.tsx:82` | Fase e “dia .../7” | Fase comercial e data do último marco, sem trial na coorte nova. |
| `dashboards/abordagem/[familyId]/page.tsx:87,89` | “Comportamento no teste — dia a dia”, “em cada dia do teste” | Histórico de uso; manter abordagem identificável apenas no Admin. |
| `lib/analytics/jornada.ts`, `lib/crm/fase-scripts.ts` | “Ativou o teste”, “O teste acabou sem virar assinatura”, “Reta final (dia 6-7)” | Apresentação por coorte, sem alterar automaticamente cadência ou regras de envio. |
| `lib/crm/playbook.ts` | “teste gratuito de 7 dias”, “fim de trial”, “dia do teste” e cadência D6–D8 | Conflito registrado para revisão comercial; não reescrever prompt nem publicar mensagens nesta missão. |
| Métricas de assinatura | Descrição de trial vencido e “trialing” | Situação de acesso com rótulos simples; referência histórica quando aplicável. Preservar códigos internos e direitos. |

“Teste” de QA, exclusão de conta interna e editor de Onboarding não é oferta gratuita. Não fazer substituição global desses termos.

### PROPOSTA — testes de aceite após autorização

1. Limites do corte Brasília, virada de dia e semana, 7/30/90 dias, personalizado inválido, histórico e tudo; origem/campanha/criativo preservados.
2. Mesma população em cartões, funil, origem e semanas; contas internas excluídas conforme regra existente; paginação acima de 1.000.
3. Zero medido ≠ não instrumentado ≠ erro de consulta ≠ ausência de vínculo. Percentuais indisponíveis sem base válida; nenhum “0%” fabricado.
4. Clique sem checkout; checkout criado sem abertura comprovada; abandono com expiração; falha de pagamento; pagamento gratuito; assinatura atualizada depois; pagamento sem acesso: casos separados.
5. Retorno inbound posterior versus resumo outbound, sem dupla contagem; retorno convertido só com atribuição comprovada.
6. Sem dado pessoal em HTML/RSC/JSON de `/dashboards`, inclusive navegação direta às rotas antigas; acesso individual somente Admin; sessão sem permissão bloqueada antes das queries.
7. Resumidor sem chave/provedor, resposta inválida, falha de consulta e classificação bem-sucedida: mensagens distintas, agregados honestos, nenhuma transcrição enviada durante QA.
8. Feedback vazio, fonte Ajuda existente, fonte de avaliação ausente e falha de consulta diferenciados.
9. Black Friday e contas antigas preservadas; sem chamada Stripe, WhatsApp ou webhook no teste. Onboarding e voz da Ayla intocados.
10. Testes dirigidos existentes afetados, typecheck/lint/build e inspeção desktop/celular no Preview após conciliar a branch. Não confundir build verde com prova de conversão ou acesso.

## Veredito e próximo passo

**PASSOU COM RESSALVAS** para o levantamento técnico. **Implementação não iniciada.** Funil completo e teste real de IA no novo Preview dependem das provas e configurações listadas.

Aguardando aprovação da Karina para o plano mínimo acima, conforme a ordem solicitada. Não há URL de Preview criada para este dashboard. Não houve merge, push, publicação, promoção, mudança em banco/Stripe/flags ou acesso a dados reais. PEND-127, PEND-256 e PEND-259 foram consultadas; nenhuma ficha criada, alterada ou encerrada nesta auditoria. Gates Ayla G00–G10 não foram encerrados por este levantamento.
