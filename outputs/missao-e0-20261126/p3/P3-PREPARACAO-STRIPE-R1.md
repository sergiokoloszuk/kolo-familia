# P3 — preparação do Stripe R1, somente leitura

Data de referência: 26/11/2026, Brasília. Código inspecionado: HEAD `9b3339848b82427c8e1fa5732652057c253fbd0e`, sobre main `8a18707de242ca877842bf102b7dba08e47d1eaa`. As mudanças do PR #168 são de comunicação; não constituem uma entrega comercial. PR #167 é Plano Web V5.1. Ambos devem permanecer em rascunho.

**Veredito da preparação: PASSOU COM RESSALVAS. Liberação para produção: BLOQUEADO.** Há contratos e testes reaproveitáveis, mas o retorno do Lauro, o pacote R1 final e as provas operacionais não estão confirmados. Este relatório não autoriza intervenção no Stripe, webhook, banco, flags, cobrança ou produção.

## FATO — fontes efetivamente examinadas

| Contrato/caminho | Arquivo e linha | Comportamento visto no código |
|---|---|---|
| Fatos comerciais para os dois canais | `apps/web/src/lib/billing/fatos-comerciais.ts:39`, `:50`, `:56` | Define teste normal de sete dias e exceção individual Black Friday. Não contém aqui a nova jornada sem dias grátis nem um corte automático em 1º/12. |
| Conclusão do onboarding | `apps/web/src/app/onboarding/actions.ts:653` e `lib/trial/iniciar.ts:59` | Chama `iniciar_trial_se_apto`. A decisão de iniciar o trial depende da função do banco; só ler o chamador não prova a definição instalada. |
| Histórico do gatilho de cadastro | `supabase/migrations/0082_trial_sai_do_cadastro.sql:22` e `0083_rollback_0082.sql:32` | Há duas definições incompatíveis no histórico: uma retira a criação da linha de assinatura do cadastro, outra a restaura com sete dias. Nenhuma foi executada nesta preparação; a definição ativa do banco é desconhecida. |
| Checkout por API | `apps/web/src/app/api/stripe/checkout/route.ts:21`, `:51`, `:82` | Exige sessão autenticada, família inicializada e dados fiscais. Consulta a linha de acesso com `maybeSingle`, que pode não existir, e chama a porta fiscal comum. |
| Checkout pela tela | `apps/web/src/app/(app)/assinatura/actions.ts:56` | Reutiliza `criarCheckoutFiscal`, sem segunda implementação de preço/pagamento. |
| Porta fiscal única | `apps/web/src/lib/fiscal/checkout.ts:27`, `:40`, `:55`, `:85`, `:124` | Confere dados e assinatura/checkout prévio, usa preço conferido e metadata de família, preserva trial promocional e usa chave de idempotência específica da campanha. Não cria a linha local de acesso. |
| Preço válido | `apps/web/src/lib/billing/planos.ts:183` | `exigirPlanoCobravel` fecha o checkout quando o preço consultado não satisfaz as regras de recorrência/estado. Não consultei o preço no Stripe. |
| Validação e resposta do webhook | `apps/web/src/app/api/stripe/webhook/route.ts:45`, `:74`, `:110`, `:119` | Confere assinatura, distribui eventos e devolve erro de processamento como HTTP 500. A assinatura criptográfica real não foi exercitada pelos testes com Stripe falso. |
| Ativação após checkout | `apps/web/src/app/api/stripe/webhook/route.ts:133`, `:169`, `:190` | Resolve família, distingue pagamento pendente, preserva trial promocional e faz `UPDATE` da linha de acesso com conferência. `no_payment_required` também é considerado pago neste ramo, salvo o tratamento de trial promocional. |
| Escrita crítica | `apps/web/src/lib/stripe/acesso.ts:82`, `:122` | `conferirEscrita` verifica erro e zero linhas; falha lança, impedindo falso HTTP 2xx. Não cria linha ausente. |
| Renovação/fatura | `apps/web/src/app/api/stripe/webhook/route.ts:397`, `:420`, `:442` | Fatura com valor pago zero é ignorada; pagamento positivo atualiza acesso e faz upsert de alerta fiscal com chave da fatura. |
| Decisão de uso | `apps/web/src/lib/auth/acesso.ts:137` e `lib/auth/assinatura.ts:52` | A regra compartilhada considera staff, cortesia, assinatura, trial com prazo e graça por falha de pagamento. Ausência de linha sem isenção não concede acesso. |
| Reconciliação | `apps/web/src/lib/stripe/reconciliacao.ts:172`, `:212`, `:249` e `sync.ts:36`, `:96` | A semeadura e a sincronização também usam `UPDATE`. Conferem `error`, mas nesses pontos não conferem o número de linhas afetadas. A semeadura consulta a primeira página de até 100 assinaturas e não pagina `has_more`. Não executei esses caminhos contra serviço externo. |
| Direitos Black Friday | `docs/specs/black-friday-2026.md:15`, `:28`, `:32`; `lib/billing/black-friday-2026.ts:3`, `:36`; `oferta-familia.ts:99` | Encerramento público em 30/11 às 23:59 de Brasília; teste individual de 15 dias, preço recorrente contratado preservado e janela individual até o prazo aplicável. O calendário público não elimina direitos individuais já adquiridos. |

As linhas apontam para o checkout desta missão, não para o SHA atualmente servido. Nenhum estado do banco, Stripe, webhook instalado ou família real foi consultado.

## INFERÊNCIA — risco prioritário do R1

**Retirar o trial não pode retirar acidentalmente a estrutura necessária para receber um pagamento.**

Se a nova jornada permitir pagar sem nunca passar pelo início do teste e isso deixar `subscription_accesses` sem linha, o checkout pode prosseguir com uma família válida, mas o webhook faz `UPDATE`, afeta zero linhas e falha. A falha do webhook é visível e retentável; porém, retentar não cria o registro que falta. A reconciliação inspecionada pode contar semeadura/sincronização sem erro mesmo que nenhuma linha exista, porque seus `UPDATE`s não conferem linhas afetadas.

Esse é um risco estrutural condicional confirmado por leitura dos caminhos, **não um caso observado em produção nem uma reprodução nova completa do R1**. É preciso testar a jornada direta sem trial, com a definição real de inicialização de conta. Não é suficiente testar somente uma conta cujo trial expirou: nesse caso a linha já existe.

Outras verificações necessárias:

- A idempotência explícita vista no checkout está associada à Black Friday. Na contratação direta, não há nessa função uma chave equivalente para a criação da sessão. A guarda contra assinatura existente não comprova, sozinha, segurança de dois cliques concorrentes antes da assinatura existir.
- `no_payment_required` e fatura zero têm tratamentos distintos. Isso pode corresponder a regras legítimas de campanha/cupom, mas o R1 deve fixar qual evidência autoriza acesso em cada caso; não chamar sessão concluída de pagamento positivo por inferência.
- O webhook se orienta por metadata/vínculo de cliente, sem um discriminador explícito de produto visível nos ramos examinados. Não foi demonstrada interferência com Kolo Escola; é obrigatório um teste negativo de evento pertencente ao outro produto antes da virada.
- Alterar apenas o texto `TRIAL_DIAS` não encerra os criadores de trial, gatilhos, RPCs ou mensagens agendadas. Um desligamento global também pode ferir direitos antigos; novas entradas e direitos adquiridos precisam ser distinguidos.

## Status do Lauro e conciliação com a frente comercial

Foi consultado somente leitura o chat **“Planejar nova landing page”**, id `01a1f974-f90b-7460-bd83-4f3082aa7f86`, quatro turnos recentes. Há um checklist a ser respondido pelo Lauro e uma solicitação de provas; **não localizei resposta dele nesse recorte**. Isso não prova que não exista devolutiva em e-mail ou outro meio. Nenhuma mensagem foi enviada.

Naquele registro, 1º/12 ainda era uma previsão sujeita à aprovação da Karina; o direcionamento atual desta missão mantém o preparo para antes de 1º/12. A data efetiva da virada não será alterada automaticamente por este relatório.

Comparação de conteúdo com o checkout comercial `C:\Códigos SAAS\KOLO Família\Kolo Família`:

| Arquivo | Relação com esta missão |
|---|---|
| `apps/web/src/app/api/stripe/webhook/route.ts` | DIFERENTE: exige conciliação antes de qualquer edição/integração. |
| `apps/web/src/lib/fiscal/checkout.ts` | DIFERENTE. |
| `apps/web/src/lib/billing/fatos-comerciais.ts` | DIFERENTE. |
| `apps/web/src/lib/billing/black-friday-2026.ts` | DIFERENTE. |
| `apps/web/src/lib/stripe/acesso.ts`, `sync.ts`, `reconciliacao.ts` | Mesmo conteúdo no momento da comparação. |
| `docs/PENDENCIAS.md` | DIFERENTE; há também conflito de numeração: PEND-247 é memória na main desta missão e landing no checkout comercial. Não unificar fichas por número sem conciliação. |

Não determinei o autor de cada alteração local divergente apenas pelo hash. O responsável deve ser confirmado pelo histórico/retorno da frente comercial antes de propor patch. Não há autorização para sobrescrever essas alterações.

## Testes executados agora — somente falsos em memória

Comando local, usando Vitest já instalado, cinco arquivos:

- `src/app/api/stripe/webhook/route.test.ts`;
- `src/lib/fiscal/checkout.test.ts`;
- `src/lib/billing/black-friday-remediacao.test.ts`;
- `src/lib/billing/oferta-familia.test.ts`;
- `src/lib/auth/acesso.test.ts`.

**75 testes, 75 aprovados, zero falhos, zero pulados.** Stripe, banco e logger relevantes são falsos/mocks nos testes. Nenhuma credencial foi lida e nenhuma API Stripe/banco foi chamada para esta preparação. Saída e evidência: `TESTES-LOCAIS.json` e `TESTES-LOCAIS.log` neste diretório. Isso comprova os casos existentes; não comprova o pacote R1 completo, a criptografia do endpoint instalado ou a produção.

## PROPOSTA — menor sequência segura para P3

1. **Receber o retorno do Lauro:** branch/commit, mudanças já feitas, ambiente, testes, pendências e responsável pela virada; sem valores de segredo. Confrontar com os quatro arquivos divergentes. A nova landing não precisa estar aprovada para essa leitura.
2. **Congelar o contrato R1:** novas entradas sem dias grátis; preço/periodicidade confirmados; direitos antigos preservados; início da vigência definido; distinção entre demo e conta; regras de cupom, pagamento pendente e cancelamento. O contexto da usuária aponta assinatura direta mensal e preservação da Black Friday, mas a configuração ativa não está provada.
3. **Bancada descartável, depois de escopo confirmado:** executar os casos abaixo antes/depois, sem famílias, cartões, e-mails ou WhatsApp reais. Reaproveitar as tabelas e portas existentes; não presumir necessidade de migração nem criá-la nesta preparação.
4. **Apresentar pacote técnico concreto:** arquivos, diff conciliado, SHA, resultados, risco, monitoramento e reversão. Só então solicitar a aprovação explícita para ações em Stripe/webhooks e a autorização da virada em produção.
5. **Após aprovação específica:** aplicação coordenada e prova operacional, incluindo SHA servido, configuração/mode do Stripe, endpoint e eventos de QA autorizados. Este passo NÃO foi executado nem está autorizado pelo preparo da P3.

### Casos de aceitação que faltam à bancada R1

| Caso fictício | Resultado obrigatório |
|---|---|
| Nunca iniciou trial e paga por contratação direta | Identidade e linha de acesso existem por mecanismo explícito; gravação confirmada; Web e WhatsApp reconhecem acesso sem iniciar teste gratuito. |
| Checkout concluído com pagamento pendente/recusado | Sem acesso indevido; estado e mensagem coerentes; pagamento posterior atualiza corretamente. |
| Dois cliques/requisições concorrentes | Não criar duas assinaturas/cobranças; resultado idempotente e verificável. |
| Webhook repetido, fora de ordem, falha parcial e replay | Convergência sem acesso revertido por evidência transitória, sem alertas ou boas-vindas duplicados; escrita sem linha e erro de banco não viram sucesso. |
| Reconciliação sem linha local e além da primeira página | Nenhum falso contador de reparo; caso não reparado continua observável; assinaturas pertinentes não ficam invisíveis pela paginação. |
| Black Friday com direito individual após a janela pública | Prazo e preço contratados mantidos; nova família sem direito não herda oferta; rollback não apaga direito adquirido. |
| Família pagante, cortesia válida ou trial antigo em curso | Não rebaixar nem substituir sua condição pela nova jornada. |
| Fatura zero, cupom/desconto e `no_payment_required` | Conceder somente conforme contrato explícito do R1; distinguir pagamento positivo, benefício legítimo e ausência de evidência. |
| Evento legítimo da Kolo Escola | Não alterar acesso, fiscal ou mensagens da Kolo Família; sem interferência entre produtos. |
| Contratação direta e retomada no dia seguinte | Sem mensagens oferecendo dias grátis/fim de trial para nova contratante; Perfil, memória e plano preservados. |

### Cinco provas para a etapa comercial

- **Compreensão:** oferta, família e direito individual resolvidos com origem; visitante não confundido com participante de campanha.
- **Transformação:** pagar altera o acesso efetivo; sucesso de tela/HTTP não substitui escrita confirmada.
- **Comunicação:** preço, prazo e estado correspondem ao contrato e à operação; sem “ativa” antes de confirmação.
- **Viabilidade:** jornada direta funciona sem trial, com dados fiscais e tratamento de falhas/concorrência, nos dispositivos e canais previstos.
- **Continuidade:** retomada e reconciliação funcionam; direitos antigos, memória e planos continuam íntegros.

### Reversão e monitoramento propostos

Reverter o pacote de código/entrada comercial ao SHA/configuração anterior, preservando eventos, pagamentos e direitos concedidos. Não cancelar assinaturas, apagar contas ou restaurar um dump antigo por automatismo. Uma eventual reversão de esquema exige plano próprio aprovado antes da aplicação. Conferir pagamento sem acesso, erro/zero linhas, duplicidade, diferença entre produtos, mensagens indevidas e conversão real nas primeiras 48 horas.

## Dependências e limites atuais

- **Pendente:** devolutiva do Lauro e identificação do pacote comercial final.
- **Não comprovado:** função de inicialização instalada no banco, versões e preços ativos, endpoint e modo do Stripe, isolamento entre produtos, backup/restauração e SHA servido para o R1.
- **Sem ação externa:** não consultados Stripe, banco real, clientes, assinaturas ou famílias; nenhum envio, cobrança, migração, flag, merge ou publicação.
- **Próxima autorização necessária:** etapa técnica e ações Stripe/webhook apresentadas concretamente. A autorização atual é apenas preparação em paralelo à E0.

## Pendências existentes que o responsável central deve conciliar

**PEND-002** (pagamento/acesso e reparo sem linha), **PEND-092** (backup/restauração), **PEND-119** (aplicação de esquema quando necessária), **PEND-120** (configuração local não prova produção), **PEND-122** (coerência da política de retenção), **PEND-123** (autoridade de estados/cancelamento), **PEND-212** (dados fiscais legados), **PEND-244** (privilégios administrativos), **PEND-245** (BF/duplicidade/fatura zero) e **PEND-246** (nova oferta versus direito contratado). Não dei baixa, criei ou alterei nenhuma ficha. O conflito PEND-247 entre checkouts deve ser resolvido antes de qualquer integração documental.
