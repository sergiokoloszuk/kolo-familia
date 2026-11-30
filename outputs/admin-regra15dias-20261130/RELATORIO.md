# Admin — regra de 15 dias e IDs de skills

## FATO

Base local: 7c4e92eb, branch cursor/admin-publicacao-20261201-e6dc. Main permaneceu intocada nesta entrega. A autorização é para Preview; não houve escrita em conta, prazo, assinatura, flags, Stripe, webhook ou envio WhatsApp.

A regra aprovada em 30/11/2026 foi aplicada somente à leitura do Admin: entrada até 30/11 em Brasília recebe projeção histórica de 15 dias desde family_accounts.created_at; entradas a partir de 01/12 às 00h em Brasília têm assinatura direta. Data ausente mantém incerteza. O fim calculado fica separado do fim registrado; divergência aparece e o registro original não é modificado. A decisão real de liberar acesso continua usando os dados já persistidos, fora desta projeção.

Jornada, Aquisição, Famílias e as duas vistas do CRM usam o mesmo resumo. O contexto de leitura do Copiloto e sua fase exibida foram alinhados; nenhuma função de envio foi alterada. Nomes internos de fases foram preservados para compatibilidade. Reta final histórica passou aos dias 14–15, sem aplicar essa fase a contas novas.

Qualidade reconhece strings legadas e os campos id/name realmente registrados pelo streaming. Objetos não reconhecidos não viram texto genérico, fonte vazia ou aprovação: ficam SEM RASTRO. Nomes de exibição isolados não são inventados como ID.

## Testes

Antes do patch: quatro falhas e três passes nos controles negativos fixos (IDs em objeto, 15 dias, corte de Brasília, entrada ausente). Depois: 111 testes aprovados em 19 arquivos relacionados de analytics e Admin, incluindo imutabilidade do fim registrado, conta nova sem trial e dados de skill ilegíveis. Três testes antigos de resumo foram atualizados explicitamente porque a decisão de 30/11 substituiu o antigo oráculo de sete dias.

Typecheck: passou. Lint focal: sem erros; o aviso novo da constante criado foi removido. Há um aviso anterior em lib/crm/contexto.ts (idadeAnos importado e não usado), preservado. Build local Next 16.2.5 com VERCEL_ENV=preview e placeholders: passou, 108/108 páginas. Mais três testes de guardas passaram (114 testes relacionados no total). Reteste autenticado no novo Preview ainda pendente; teste local não aprova produção.

## Outras menções encontradas

| Local | Situação |
|---|---|
| app/admin/jornada/page.tsx; lib/analytics/jornada.ts | Corrigidos: duração, fim por conta, fase e linguagem |
| app/admin/aquisicao/page.tsx | Corrigido /7 e conversão rotulada pelo denominador real, cadastro→pago |
| app/admin/familias/page.tsx; lib/admin/resumo-trial.ts | Corrigidos: prazo histórico por conta e assinatura direta para novas |
| app/admin/crm/page.tsx; app/admin/crm/ayla/page.tsx; lib/crm/radar.ts | Corrigidos: resumo por conta, sem /7 universal |
| lib/crm/contexto.ts; lib/crm/fase-scripts.ts | Projeção de leitura corrigida; rascunho individual não recebe /7 |
| lib/crm/playbook.ts:11, seção de cadência D0–D7 | Ainda contém regra antiga: system do Copiloto comercial, não alterado nesta fatia. Proposta: usar regime individual e prazo comprovado, sem D7 universal |
| app/admin/virada/page.tsx:46,64,99; actions.ts:69 | Controles comerciais legados ainda podem voltar ao prazo antigo. Aviso explícito acrescentado à tela; ações e flags não alteradas. Não usar esses controles para implementar a nova regra |
| lib/admin/notificacoes.ts:93 | Aviso de cadastro enviado ao WhatsApp do Admin ainda cita sete dias; não alterado porque envios ficaram fora desta missão |
| app/admin/comportamento/page.tsx, aquisicao/page.tsx, beta/page.tsx, uso-api/page.tsx | Sete dias são janelas legítimas de atividade, retenção ou custo; preservadas |
| lib/billing/fatos-comerciais.ts | Constante e textos comerciais fora do Admin continuam sob a frente comercial; não alterados |

## INFERÊNCIA

O patch corrige a apresentação e o rastreio pedidos. Ele não prova que as regras comerciais globais, os rascunhos do Copiloto antigo ou avisos de WhatsApp já obedecem à nova decisão. Também não prova acesso real de contas novas nem homologação da Ayla.

## PROPOSTA / volta

Retestar o Preview com a conta fictícia QA-GROK-20261130 antes de pedir o sim da Karina. Para desfazer apenas esta entrega, voltar ao deployment de 7c4e92eb; não há SQL a reverter nem dados a restaurar. A volta geral combinada de produção continua em 5a9bc579 e não foi executada.

Veredito local: PASSOU COM RESSALVAS. Publicação: não autorizada nesta execução; aguardar o sim final após Preview.
