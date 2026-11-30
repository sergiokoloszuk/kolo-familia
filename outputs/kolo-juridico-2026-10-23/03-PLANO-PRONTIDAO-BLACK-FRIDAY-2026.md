# PLANO DE PRONTIDÃO — BLACK FRIDAY 2026

**Data-base:** 23 de outubro de 2026  
**Campanha pública aprovada:** até 30/11/2026, 23h59, horário de Brasília  
**Veredito atual:** **BLOQUEADO** para envio, cobrança promocional e declaração de produção pronta  
**Regra operacional:** nenhuma IA envia campanha sozinha; Karina decide texto, público e disparo; campanha real exige autorização humana registrada e canário.

## 1. O que já foi decidido

| Regra | Decisão aprovada |
|---|---|
| Preço | R$ 39,90 por mês |
| Fim da divulgação pública | 30/11/2026 às 23h59 BRT |
| Novo cadastro elegível | 7 dias completos de trial |
| Prazo após trial | mais 7 dias para contratar por R$ 39,90 |
| Trial em andamento | completar 15 dias no total, sem encurtar quem já tiver mais |
| Trial encerrado | 15 novos dias |
| Pagantes atuais | excluídos da promoção |
| Cortesias | preservadas e excluídas da promoção |
| Ex-assinantes | grupo separado, com regra específica e sem mensagem de “primeiro teste” |
| Plano anual | oculto durante a campanha |
| Continuidade do preço | base de R$ 39,90 enquanto a assinatura seguir ativa e sem interrupção |
| Volta após cancelar | preço e condições disponíveis na nova contratação |
| Reajuste | primeiro dezembro após 12 meses completos; depois todo dezembro; IPCA |
| Marketing | somente para autorização promocional válida |

Consentimento promocional aprovado:

> Quero receber novidades sobre funcionalidades, parcerias e promoções da Kolo por WhatsApp e e-mail. Posso cancelar essa autorização quando quiser.

## 2. Fotografia real de produção

Consulta de health em 23/10/2026 às 12h41 BRT:

- ambiente: produção;
- SHA servido: `25e8891daf1e0d5bd881512e6f128742fdcd0184`;
- banco: saudável na consulta;
- Stripe: modo live;
- mensal normal: R$ 54,90, ativo;
- anual: R$ 603,90, ativo;
- preço promocional: não aparece no health e não está ligado ao checkout;
- anual: continua ativo e visível.

O preço Black Friday `price_1UTQfzPAH1xSrJeSwmrOEor2` existe no Stripe e foi validado em leitura como R$ 39,90 mensal, ativo e em BRL. Isso é apenas uma peça; ainda não autoriza compra real.

## 3. Situação do PR #148 e da Central

[PR #148](https://github.com/sergiokoloszuk/kolo-familia/pull/148):

- aberto e em rascunho;
- branch `codex/central-publicos-admin`;
- SHA `e9bb47832def8d9e89834a6c349afd98cd7ef725`;
- mergeável, estado limpo;
- build do GitHub Actions verde;
- prévia Vercel verde;
- não integrado à `main` e não publicado em produção.

O PR melhora públicos, contatos, seleção vazia, paginação, texto assistido e testes. A PEND-241 deixou de ser “CI vermelho” e agora está **corrigida no PR, mas não integrada**.

O PR não entrega fila segura, pausa, agendamento comprovado, anexos, deduplicação durável, consentimento promocional, relatório completo ou canário. Logo, a PEND-109 continua bloqueada.

## 4. Ordem obrigatória de execução

Os gates abaixo devem ser fechados nesta ordem. Trabalho de descoberta pode ocorrer em paralelo, mas um gate posterior não autoriza pular um bloqueio anterior.

### Gate 0 — Congelar as regras e responsáveis

**Estado:** **CONCLUÍDO COM RESSALVA**

**Evidência:** decisões comerciais registradas acima; price criado; dona do produto identificada; proibição de disparo automático confirmada.

**Falta:** fechar por escrito a regra de ex-assinantes, o horário do primeiro disparo e quem dá a autorização final de cada campanha.

**Dependências:** Karina, operação e jurídico.

**Próxima ação:** transformar as decisões em uma especificação única versionada, sem alterar produção.

**Critério objetivo:** tabela comercial assinada/aprovada, sem campos “a definir”, usada por jurídico, produto e engenharia.

### Gate 1 — Backup recuperável antes de alterar banco

**Estado:** **BLOQUEADO** — PEND-092

**Evidência:** dois dumps manuais no mesmo servidor; nenhuma cópia automática externa; restauração nunca testada; perda anterior do banco em junho.

**Dependências:** infraestrutura e local seguro para restauração de teste.

**Próxima ação:** criar backup automático, cópia fora do host, retenção e ensaio de restauração sem tocar na produção.

**Critério objetivo:** job automático observado, cópia externa encontrada, restore concluído em ambiente separado e procedimento documentado.

### Gate 2 — Modelo jurídico e operacional da oferta

**Estado:** **BLOQUEADO**

**Evidência:** Termos e Privacidade de maio não descrevem a promoção; não existe regulamento; reembolso, arrependimento, cancelamento e retenção estão incompletos ou contraditórios.

**Dependências:** Gate 0; decisão final de cancelamento/exclusão; advogado e contador.

**Próxima ação:** preparar e revisar Termos, Privacidade, Cookies, Regulamento Black Friday, política de cancelamento/reembolso e textos de oferta.

**Critério objetivo:** os mesmos preço, datas, recorrência, reajuste, trial, elegibilidade, cancelamento e suporte aparecem em documentos, landing, app e checkout; advogado/contador aprovam suas partes.

### Gate 3 — Consentimentos e preferências

**Estado:** **BLOQUEADO**

**Evidência:** onboarding registra Termos/Privacidade e Ayla no WhatsApp; não há opt-in promocional separado. `categorias_optout` registra recusas, não prova autorização inicial.

**Dependências:** Gate 2 e, se houver mudança de banco, Gate 1.

**Próxima ação:** criar consentimento promocional específico por canal, versão, origem, data e revogação; tornar o WhatsApp de serviço verdadeiramente opcional ou justificar seu papel no serviço.

**Critério objetivo:** uma família de teste consegue aceitar ou recusar marketing sem perder acesso, revogar depois, e o Admin demonstra a prova e impede envio quando ela não existe.

### Gate 4 — Público e elegibilidade persistentes

**Estado:** **PARCIAL**

**Evidência:** código local simula grupos e PR #148 melhora a visualização; produção ainda não possui regra única Black Friday. Público do PR não é, sozinho, elegibilidade de promoção.

**Dependências:** Gates 0, 1 e 3.

**Próxima ação:** criar uma fonte única para elegibilidade individual com datas de entrada, fim do trial e fim da janela de compra. Separar pagante, cortesia, trial ativo, trial encerrado, ex-assinante, cancelamento pendente, cobrança em recuperação e dado incompleto.

**Critério objetivo:** tabela de casos cobre entradas de 01/11 a 30/11, inclusive a pessoa que inicia 30/11 e compra até 14/12; dois cálculos no mesmo instante retornam o mesmo resultado; nenhuma pessoa aparece duas vezes.

### Gate 5 — Trial e extensão promocional

**Estado:** **BLOQUEADO** — PEND-021, PEND-074 e PEND-126

**Evidência:** leitor de estado e jornada contextual existem; entrega D0–D7 não foi provada. Baseline histórico encontrou 94,4% sem aviso. Simulação local dos 15 dias passou em testes, mas não escreve no banco.

**Dependências:** Gates 1 e 4; cadência e mensageria seguras.

**Próxima ação:** implementar extensão idempotente, sem encurtar acesso; registrar motivo, antes/depois e operador; provar jornada e convite em contas controladas.

**Critério objetivo:** casos sintéticos e contas QA mostram datas corretas, reexecução não soma dias novamente, pagantes/cortesias ficam intactos e uma coorte controlada atravessa os marcos previstos.

### Gate 6 — Stripe e checkout promocional

**Estado:** **PARCIAL** — PEND-001, PEND-002, PEND-079 e PEND-123 relacionadas

**Evidência:** price R$ 39,90 existe; Stripe live e preços normais estão saudáveis; checkout atual aceita somente os preços canônicos normal/anual; webhook/reconciliação têm melhorias publicadas, mas a compra promocional nunca foi validada.

**Dependências:** Gates 2 e 4.

**Próxima ação:** ligar o price promocional somente a pessoas elegíveis; recusar price vindo do navegador; congelar o valor no servidor; decidir e implementar cancelamento; manter reconciliação e rastro de recusa do webhook.

**Critério objetivo:** teste técnico sem cobrança valida bloqueios; depois, com autorização explícita, uma compra real controlada confirma valor, recibo, assinatura, acesso e relatório. Estorno/arrependimento também tem roteiro testável.

### Gate 7 — Landing, preços e experiência comercial

**Estado:** **BLOQUEADO**

**Evidência:** `/precos` mostra R$ 54,90 e anual; landing principal externa não foi auditada. Não há texto público do 7+7, manutenção do preço ou reajuste.

**Dependências:** Gates 0, 2, 4 e 6.

**Próxima ação:** atualizar landing externa, `/precos`, assinatura e checkout; ocultar anual na campanha; exibir prazo em Brasília e resumo da recorrência; prever estado depois de 30/11 para quem mantém direito individual.

**Critério objetivo:** captura e teste em celular mostram o mesmo preço e regra em todos os pontos; anual não aparece; links levam ao checkout correto; pessoa não elegível não consegue forçar o price.

### Gate 8 — Central segura de comunicação

**Estado:** **BLOQUEADO** — PEND-109; PR #148 parcial

**Evidência:** botão atual pode tentar 200 envios na requisição e cron 500; não há reserva única por destinatário, pausa durante envio ou relatório suficiente. PR #148 não resolve isso.

**Dependências:** Gate 1 para estrutura; Gate 3 para permissão; Gate 4 para público.

**Próxima ação:** implementar fila durável, lotes pequenos, prioridade para mensagens recebidas, pausa imediata, retomada, estado incerto, deduplicação, agendamento BRT, links/anexos validados e relatório por contato.

**Critério objetivo:** testes de concorrência, duplo clique, retry, falha de banco/provedor e pausa passam; um contato QA recebe uma única mensagem; retomar não duplica; relatório mostra enviado, falhou ou pulado e o motivo.

### Gate 9 — Experiência mínima da Ayla

**Estado:** **BLOQUEADO PARA PROMESSA FORTE** — PEND-074, PEND-104, PEND-152, PEND-208, PEND-209 e PEND-225

**Evidência:** auditorias recentes encontraram respostas pouco lúdicas, formato inconsistente, risco de inventar contexto e baixa entrega de convites. O catálogo Kolo Brinca está só em protótipo local.

**Dependências:** não depende de publicar imagens ou biblioteca; pode ser trabalhado com conteúdo textual aprovado.

**Próxima ação mínima antes da campanha:** provar respostas de primeiro valor, formato simples, uso correto de perfil, segurança sensorial e convite de assinatura. Não prometer imagem nem link de brincadeira.

**Critério objetivo:** bancada com casos representativos aprovada por revisão humana; nenhuma invenção de perfil; nenhuma orientação clínica indevida; atividades respeitam idade/limites; convite chega aos elegíveis; formato WhatsApp é legível.

### Gate 10 — Métricas de ativação, utilidade e conversão

**Estado:** **PARCIAL** — PEND-110, PEND-113, PEND-127, PEND-152 e PEND-153

**Evidência:** há `user_events`, feedbacks, NPS, dashboards e eventos de checkout. O NPS atual não está ligado à página encontrada; não mede utilidade por resposta; atribuição UTM pode não existir em produção.

**Dependências:** definir eventos antes do lançamento; Gate 1 para eventual mudança estrutural.

**Próxima ação:** painel único com cadastro, onboarding, WhatsApp verificado, primeira conversa, primeira ajuda útil, retorno D2/D7, convite entregue, clique, checkout, pagamento e retenção. Acrescentar “Isso ajudou?” por resposta/momento de valor.

**Critério objetivo:** consulta paginada e reproduzível; números fecham por família; Admin distingue não enviado, não entregue, não visto e sem resposta; feedback ruim tem fila de revisão.

### Gate 11 — Testes e reconciliação

**Estado:** **BLOQUEADO**

**Evidência:** PR #148 tem CI verde, mas isso cobre apenas aquela mudança. Não há QA integrado da campanha.

**Dependências:** Gates 2 a 10.

**Próxima ação:** suíte dirigida + typecheck + build + preview; teste do Admin; cenários de datas/fuso; permissão; checkout técnico; webhook; falhas; cancelamento; exclusão; mobile; acessibilidade.

**Critério objetivo:** CI verde no SHA final; lista de casos aprovada; nenhum teste usa família real; nenhum WhatsApp ou cobrança ocorre sem autorização específica.

### Gate 12 — Produção e canário

**Estado:** **BLOQUEADO**

**Evidência:** produção saudável, mas ainda serve o produto normal; não existe prova real da campanha.

**Dependências:** todos os gates anteriores.

**Próxima ação:** publicar de forma controlada, conferir SHA/health/configuração/migrações, rodar simulação sem envio, testar somente o celular autorizado, exercitar pausa/retomada e então fazer canário pequeno autorizado.

**Critério objetivo:** health aponta o SHA aprovado; preço/públicos/documentos coincidem; teste isolado chega uma vez; pausa funciona; compra controlada concede acesso; relatório é reconciliado; Karina aprova antes do lote.

## 5. O que exatamente impede o disparo seguro hoje

- ausência de opt-in promocional comprovável;
- fila atual síncrona e lotes grandes;
- nenhuma reserva única durável por campanha/família;
- pausa não interrompe o que ainda não saiu;
- retry pode lidar mal com estado incerto;
- seleção comercial ainda não é a regra completa de elegibilidade;
- pagantes/cortesias/ex-assinantes precisam de classificação final;
- links e anexos não têm jornada comprovada;
- agendamento não tem prova de respeito ao horário;
- relatório por contato é insuficiente;
- falta canário no celular autorizado;
- backup impede mudança estrutural;
- campanha e checkout ainda não estão publicados.

## 6. O que precisa mudar em cada superfície

| Superfície | Mudança mínima |
|---|---|
| Documentos | Termos, Privacidade, Cookies, Regulamento BF, cancelamento e reembolso |
| Landing Base44 | oferta, prazo, recorrência, trial, elegibilidade, reajuste, cancelamento e links legais |
| `/precos` | R$ 39,90 para elegíveis; anual escondido; resumo transparente |
| App/assinatura | estado individual, prazo de oferta, cancelar sem confundir com excluir |
| Admin BF | simular, aprovar, aplicar extensão, ver exceções e exportar relatório |
| Admin campanhas | públicos únicos, consentimento, prévia, agendamento, fila, pausa e relatório |
| Stripe | price conectado, checkout validado, comunicação/recibo e futura estratégia de reajuste |
| Trial | 7+7 novos; 15 total/novo; idempotência; jornada e convite |
| Ayla | formato, primeiro valor, personalização sem invenção, convite e feedback |
| Analytics | funil único, atribuição, utilidade, cohortes e alertas |

## 7. Sequência operacional recomendada

### Fase A — agora, sem risco externo

1. Aprovar este dossiê e a regra de ex-assinantes.
2. Resolver backup externo e restore.
3. Fechar cancelamento, exclusão, arrependimento e retenção.
4. Produzir documentos jurídicos e textos comerciais para revisão.
5. Definir eventos do funil e feedback de utilidade.

### Fase B — implementação sem envio/cobrança

6. Persistir elegibilidade e extensão do trial.
7. Criar opt-in promocional e preferências.
8. Ligar price ao checkout com validação no servidor e ocultar anual.
9. Concluir a central segura.
10. Ajustar Ayla/trial e provar em bancada.
11. Atualizar landing, app e documentos no mesmo pacote.

### Fase C — validação controlada

12. CI/build/preview e auditoria do diff.
13. Simulação completa de públicos e datas.
14. Deploy controlado e verificação de health/SHA.
15. Teste de transporte no celular autorizado, sem lote.
16. Compra real controlada somente com autorização, seguida de conferência de acesso e recibo.
17. Canário pequeno, pausa exercitada e relatório reconciliado.

### Fase D — lançamento

18. Karina revisa texto e público final.
19. Operação registra autorização da campanha.
20. Inicia lote gradual, acompanha falhas e respostas.
21. Pausa ao primeiro sinal de público errado, duplicação, preço incorreto ou acesso não concedido.

## 8. Melhorias obrigatórias da Ayla e do trial

Não é necessário resolver toda a visão futura antes da Black Friday. É necessário garantir:

- primeira orientação útil em poucas trocas;
- resposta em linguagem simples e em poucas bolhas;
- uso apenas de dados reais do perfil;
- uma pergunta por vez quando realmente necessária;
- atividade/brincadeira com papel claro da criança e alternativas quando pertinente;
- respeito a comunicação não oral, sensorial, mobilidade e autonomia;
- sem diagnóstico, prescrição ou promessa terapêutica;
- convite de assinatura entregue no momento correto;
- retorno ao que foi tentado, sem repetir a mesma orientação;
- botão/pergunta de utilidade e destino para feedback ruim.

O Kolo Brinca com imagens, página familiar e links pode esperar. Antes da campanha, o máximo útil é um catálogo textual interno aprovado e consultável, desde que não exija furar o backup e passe na prova de qualidade.

## 9. Indicadores para saber se estão gostando

### Valor percebido

- porcentagem de respostas marcadas como “Ajudou”;
- “Mais ou menos” e “Não” por tema e versão;
- comentários sobre o que faltou;
- retorno espontâneo da família após uma orientação;
- relato de que tentou a sugestão e resultado percebido.

### Ativação

- cadastro concluído;
- WhatsApp verificado;
- primeira conversa;
- primeira orientação concreta;
- primeiro registro/rotina/plano criado;
- retorno no D2 e D7.

### Conversão

- convite elegível;
- convite realmente enviado/entregue;
- link aberto quando houver medição válida;
- checkout iniciado;
- pagamento confirmado;
- acesso liberado;
- cancelamento, reembolso e falha de pagamento.

### Guardas de qualidade

- resposta sem invenção de perfil;
- resposta sem risco clínico/sensorial;
- tempo e número de trocas até valor;
- reclamações e pedidos de parar;
- mensagens duplicadas;
- assinatura paga sem acesso.

Silêncio não deve ser contado como satisfação. “Aceito pelo provedor” não deve ser chamado de “entregue”.

## 10. O que pode ficar para depois da Black Friday

- imagens em escala das brincadeiras;
- biblioteca aberta às famílias;
- links públicos de brincadeiras;
- personalização visual do box “Para fazer com <nome>”;
- integração automática com Google Drive;
- geração interna paga de imagens;
- programa de afiliados;
- motor completo Ayla v2;
- recursos lúdicos adicionais sem relação direta com trial ou compra.

## 11. Dez prioridades executivas

1. **Backup externo com restore provado** — sem isso, mudanças estruturais ficam bloqueadas.
2. **Regra única de elegibilidade Black Friday** — datas, públicos e janela individual persistidos.
3. **Documentos e oferta coerentes** — Regulamento, Termos, Privacidade, Cookies, cancelamento e reembolso.
4. **Consentimento promocional separado** — prova por canal e revogação simples.
5. **Checkout de R$ 39,90 seguro** — validação no servidor, anual oculto e bloqueio a não elegíveis.
6. **Central com fila, pausa e deduplicação** — PR #148 é só parte da solução.
7. **Trial realmente entregue** — extensões idempotentes, D0–D7 e convite para elegíveis.
8. **Cancelamento e exclusão sem contradição** — não apagar acesso pago por surpresa; cumprir a escolha informada.
9. **Ayla útil e mensurável** — formato simples, sem invenção e feedback “Isso ajudou?”.
10. **Prova integrada antes de escala** — CI, health/SHA, celular autorizado, compra controlada, canário e relatório.

## 12. Veredito final por frente

| Frente | Veredito |
|---|---|
| Produto-base em produção | **PASSOU COM RESSALVAS** |
| Regras comerciais decididas | **PASSOU COM RESSALVAS** |
| Preço criado no Stripe | **PASSOU COM RESSALVAS** |
| Documentos jurídicos da campanha | **BLOQUEADO** |
| Checkout Black Friday | **BLOQUEADO** |
| Trial/extensões | **BLOQUEADO** |
| Central de comunicação | **BLOQUEADO** |
| Experiência mínima da Ayla | **BLOQUEADO para promessa forte** |
| Métricas e feedback | **PASSOU COM RESSALVAS** |
| Envio e cobrança em produção | **BLOQUEADO** |

**Não fazer ainda:** disparo em lote, cobrança promocional, migração estrutural, extensão em massa de trial ou declaração de campanha pronta.
