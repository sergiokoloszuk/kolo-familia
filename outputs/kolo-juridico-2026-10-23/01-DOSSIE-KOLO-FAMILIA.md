# DOSSIÊ KOLO FAMÍLIA

**Data da fotografia:** 23 de outubro de 2026  
**Natureza:** rascunho de auditoria técnica, comercial e operacional para revisão humana  
**Não é:** parecer jurídico, aprovação de campanha ou autorização para enviar mensagens ou cobrar  
**Veredito geral:** **BLOQUEADO** para declarar a Black Friday pronta; o produto-base está no ar, mas a campanha ainda não forma uma jornada completa e comprovada.

## 1. Resumo em linguagem simples

A Kolo Família é uma plataforma de apoio ao cotidiano de famílias de crianças neurodivergentes. Ela combina um aplicativo com a Ayla no WhatsApp. A proposta é guardar o contexto da família e transformar relatos do dia a dia em orientações, rotinas, estratégias, registros e relatórios.

Hoje existe um produto real em produção. O health consultado em 23/10/2026 respondeu saudável no SHA `25e8891daf1e0d5bd881512e6f128742fdcd0184`, com banco, IA, Stripe e Z-API configurados. Isso prova disponibilidade técnica naquele momento; não prova que todas as jornadas comerciais ou respostas da Ayla estejam corretas.

A diferença mais importante é esta:

- **O que já existe:** cadastro, perfil familiar e infantil, app, Ayla no WhatsApp, registros, rotinas, histórias, relatórios, trial, preços, Stripe, Admin e telemetria.
- **O que ainda não foi comprovado de ponta a ponta:** a experiência D0–D7 do trial, convite de assinatura para todas as famílias certas, compra real da promoção, cancelamento coerente, exclusão coerente, central segura de campanhas, consentimento promocional e qualidade consistente da Ayla.
- **O que está apenas preparado localmente:** simulação da Black Friday, validação do novo preço e protótipo do catálogo Kolo Brinca. Nada disso está publicado.

## 2. Identidade do produto

### Para quem foi criado

Famílias e responsáveis por crianças neurodivergentes ou em investigação, com foco em apoio prático entre consultas, terapias, escola e situações do cotidiano. A Kolo fala com o adulto responsável; a criança não é tratada como usuária contratante.

### O que a Kolo promete entregar

- acolhimento e orientação prática pelo WhatsApp;
- um perfil vivo da criança e da família;
- memória de acontecimentos, desafios e conquistas;
- rotinas, estratégias, histórias, conteúdos e recursos lúdicos;
- relatórios para apoiar conversas com escola e profissionais;
- continuidade: lembrar o que foi tentado e ajustar a orientação.

**Cuidado comercial:** expressões amplas da página de preços, como “conteúdo personalizado ilimitado” e “relatórios pra terapeuta e escola”, precisam corresponder ao que é efetivamente disponibilizado e testado. A existência de uma tela ou de um gerador não prova qualidade nem adequação para todos os casos.

### Canais

| Canal | Papel desejado | Situação comprovada |
|---|---|---|
| Aplicativo/PWA | Jornada da família, perfil, registros e recursos | Existe em produção, com áreas autenticadas e Admin |
| WhatsApp | Conversa com a Ayla, orientações e continuidade | Existe em produção pela Z-API; qualidade e proatividade têm pendências |
| Site público | Cadastro, informações e preços | O app tem páginas públicas; a landing principal está fora deste repositório, no ambiente Base44, e não foi auditada por completo nesta missão |
| Stripe | Checkout, assinatura recorrente e portal | Ativo em modo live; preço normal está configurado; preço Black Friday ainda não está ligado ao checkout |

## 3. Como a Ayla funciona de verdade

### Camada em produção

A camada operacional atual recebe mensagens, busca contexto, usa regras, modelos de IA e conteúdos estruturados, compõe uma resposta e envia pelo WhatsApp. Ela também possui mensagens proativas, limites de cadência e registros em `ayla_messages` e `ayla_send_log`.

Fontes técnicas principais:

- `apps/web/src/lib/ayla/orchestrator.ts`
- `apps/web/src/lib/ayla/parser.ts`
- `apps/web/src/lib/ayla/rules.ts`
- `apps/web/src/lib/ayla/whatsappSender.ts`
- `apps/web/src/lib/ayla/README.md`

### Memória e perfil

A intenção correta é que a Ayla use fatos informados pela família, histórico recente, perfil e conteúdos aprovados. Inferências não deveriam alterar silenciosamente o perfil; deveriam virar sugestões revisáveis.

Isso está **parcialmente comprovado**. Há mecanismos e testes, mas permanecem riscos:

- PEND-209: resposta com pouco contexto já inventou características da criança; há correção local, mas falta validação comportamental e publicação.
- PEND-090, PEND-136 e PEND-137: prioridade, escrita e uso de memória ainda têm lacunas.
- PEND-240: logs técnicos podem conter telefone ou conteúdo familiar; correções locais não estão publicadas.

### Conhecimento usado

- base de Boas Práticas;
- documentos e prompts ativos da Ayla;
- contexto e histórico da família;
- alguns recortes do material da pós, curados cirurgicamente.

Não é correto dizer que “todo o material da pós está integrado”. A PEND-104 mostra que quatro fichas foram ativadas, mas o corpus completo continua em auditoria e sem prova de uso adequado. A PEND-225 também exige demonstrar que o conhecimento selecionado melhora a resposta, e não apenas que foi recuperado.

### Limites declarados

Os Termos dizem que a Kolo não diagnostica, não substitui profissionais, não prescreve e não emite laudos. O código possui guardas de segurança. Ainda assim, a prova humana no canal real está incompleta, e uma orientação inadequada continua possível. A Ayla deve ser apresentada como apoio educacional e organizacional, não como atendimento clínico.

## 4. Funcionalidades: disponível, parcial ou planejada

| Área | Estado | O que a evidência permite afirmar |
|---|---|---|
| Cadastro e autenticação | Disponível | Há signup, login, onboarding e criação de conta |
| Perfil da família e criança | Disponível com ressalvas | Há dados e telas; memória e atualização correta ainda têm pendências |
| Conversa com Ayla no WhatsApp | Disponível com ressalvas | Canal ativo; formato, profundidade, contexto e segurança precisam de prova contínua |
| Registros e evolução | Disponível | Diários, check-ins, conquistas, desafios e relatórios existem |
| Rotinas, histórias e recursos lúdicos | Disponível em partes | Há rotinas, histórias, desenhos, meditação e timer; encontrabilidade e qualidade variam |
| Trial de 7 dias | Estrutura disponível, jornada parcial | Início controlado existe; D0–D7 proativo e fechamento não estão comprovados |
| Assinatura Stripe | Disponível com monitoramento | Checkout/webhook/reconciliação existem; a primeira compra promocional ainda não foi validada |
| Central de campanhas | **Bloqueada para envio** | Admin antigo envia de forma insegura; PR #148 melhora públicos e redação, mas não resolve fila e pausa |
| Black Friday 2026 | **Não publicada** | Regras aprovadas e preço criado; integração, documentos e QA faltam |
| Kolo Brinca | Planejada | Protótipo local e contrato de seleção; sem banco, família, links ou imagens publicados |
| Ayla v2 | Fundação | Tipos e desenho existem; não é a camada que atende as famílias hoje |

## 5. Jornada atual do consumidor

### Cadastro e onboarding

O onboarding pede dados da criança antes do WhatsApp. Uma medição histórica da PEND-153 mostrou que 51 de 57 abandonos aconteceram antes de avançar da primeira pergunta. A causa exata ainda não foi isolada.

Há dois aceites visíveis no onboarding conversacional: Termos/Privacidade e autorização para a Ayla escrever no WhatsApp. Porém, o botão só permite continuar se ambos estiverem marcados. Na prática, o consentimento de WhatsApp fica obrigatório nesse fluxo, embora seja apresentado separadamente. Isso deve ser corrigido ou juridicamente justificado.

### Trial

- regra normal: 7 dias sem cartão;
- início pretendido: após onboarding concluído e WhatsApp verificado/consentido;
- o estado é derivado de `subscription_accesses`;
- a jornada contextual D0–D7 foi construída, mas não está comprovada para todas as famílias;
- o baseline histórico da PEND-126 encontrou 94,4% dos trials encerrados sem qualquer aviso; essa taxa precisa ser medida novamente, mas a lacuna continua aberta;
- PEND-152 encontrou 27 famílias engajadas no D2+ sem convite de assinatura.

### Compra e assinatura

O Stripe de produção está em modo live. Em 23/10/2026 o health confirmou:

- mensal normal: R$ 54,90, ativo;
- anual: R$ 603,90, ativo;
- ambos válidos e conectados ao produto.

O preço promocional `price_1UTQfzPAH1xSrJeSwmrOEor2`, de R$ 39,90 por mês, foi criado e conferido em leitura, mas não aparece no health nem está ligado aos caminhos de checkout. O anual continua visível.

### Cancelamento e exclusão

Hoje a tela de assinatura diz que cancelar apaga a conta e todos os registros. O código reaproveita a exclusão da conta: tenta cancelar a assinatura no Stripe e apaga o usuário e os dados em cascata imediatamente.

Isso conflita com a experiência comum de assinatura até o fim do período pago e também com documentos públicos vagos. A política precisa ser decidida, implementada e escrita da mesma forma em todos os pontos. Cancelamento comercial e exclusão de dados não devem ser apresentados como sinônimos sem escolha explícita e informação clara.

### Falha de pagamento

A tela promete exclusão após prazo de regularização, mas o mecanismo de exclusão está em modo de simulação porque `DUNNING_DELETE_ENABLED` não está ligado (PEND-118). Não havia população afetada na última medição, mas a promessa e o comportamento não coincidem.

## 6. Black Friday aprovada, mas ainda não implementada

Regras aprovadas pela dona do produto:

- campanha pública até **30/11/2026 às 23h59**, horário de Brasília;
- R$ 39,90 por mês;
- novos elegíveis: 7 dias completos de trial;
- depois do trial: 7 dias adicionais para contratar pelo preço promocional;
- trial em andamento: completar 15 dias totais;
- trial encerrado: receber 15 novos dias;
- pagantes excluídos; cortesias preservadas;
- ex-assinantes tratados separadamente;
- anual escondido durante a campanha;
- preço promocional mantido enquanto a assinatura ficar ativa e sem interrupção;
- cancelou e voltou depois: vale o preço disponível na nova contratação;
- primeiro reajuste no primeiro dezembro posterior a 12 meses completos; depois, anualmente em dezembro, pelo IPCA;
- promoção só para quem tiver autorização promocional válida.

Essas regras ainda não formam uma implementação completa. A prévia local cobre apenas parte da classificação e extensão de trial. Faltam persistência da elegibilidade, checkout, landing, documentos, consentimento, central segura, relatórios e teste controlado.

**Exemplo importante:** uma pessoa que entrar em 30/11 termina seus 7 dias em 07/12 e pode comprar até 14/12. Portanto, encerrar a divulgação pública em novembro não pode apagar a elegibilidade individual em dezembro.

**Reajuste:** quem assinar em dezembro de 2026 pode chegar a 01/12/2027 sem ter completado 12 meses. Nesse caso, o primeiro reajuste não pode ocorrer nessa data; deve ser o primeiro dezembro posterior à conclusão de 12 meses, conforme a regra aprovada e sua revisão jurídica.

## 7. Dados tratados

### Responsável

Nome, e-mail, WhatsApp, relação com a criança, faixa etária, horário e fuso, credenciais de acesso, preferências, consentimentos, uso do produto, suporte, feedback, assinatura e identificadores Stripe.

### Criança e família

Nome, idade/data de nascimento, gênero quando informado, diagnóstico ou investigação relatada, interesses, desafios, rotina, comunicação, comportamento, sensorial, alimentação, sono, regulação, desenvolvimento, relações familiares e escolares, conquistas e registros do cotidiano.

### Dados especialmente sensíveis

Informações de saúde, neurodesenvolvimento, comportamento, crise, medicação ou terapia eventualmente relatadas; imagens, áudios, documentos e texto livre; DASS-21 do adulto. Mesmo quando o nome é curto ou um telefone é transformado em hash simples, o dado pode continuar identificável.

### Histórico e produtos derivados

Conversas, mensagens recebidas e enviadas, eventos, planos, rotinas, histórias, relatórios, links vivos, imagens geradas, sugestões de perfil, métricas, logs técnicos e dados de campanha.

### Fornecedores identificados no produto

- Supabase auto-hospedado em infraestrutura gerida por Easypanel/Hostinger;
- Vercel para o app;
- Anthropic e OpenAI para IA;
- Z-API para WhatsApp;
- Stripe para pagamentos e dados fiscais;
- Base44 para a landing externa;
- Brevo aparece no histórico operacional de e-mail.

A existência de contratos, termos de tratamento, transferências internacionais, suboperadores, retenção e anexos de proteção de dados não foi comprovada dentro do repositório. Esses documentos podem existir fora dele e devem ser solicitados.

## 8. Métricas e capacidade de perceber valor

Já existem peças úteis:

- eventos de uso em `user_events`;
- funis e visão por família no Admin;
- feedback de ajuda em `feedbacks`;
- tabela e tela de NPS em `feedback_beta` e `/admin/beta`;
- eventos de checkout, conversa, registros e uso de funcionalidades.

Mas há três problemas:

1. O componente `NpsBanner` não está usado por nenhuma tela atual encontrada. Logo, a coleta não está garantida.
2. NPS mede recomendação geral, não se uma resposta específica da Ayla ajudou.
3. Atribuição de origem e funil unificado continuam pendentes (PEND-127 e PEND-113).

O mínimo antes de escalar aquisição é:

- pergunta leve e opcional após momentos de valor: “Isso ajudou?” com **Sim**, **Mais ou menos** e **Não**;
- campo opcional “O que faltou?”;
- ligação do feedback à resposta, tema, dia do trial e versão do caminho da Ayla;
- reação prática: feedback ruim entra no Admin e orienta revisão, sem a Ayla tentar se defender;
- painel de ativação, retorno D2/D7, ajuda útil, convite entregue, clique, checkout e assinatura;
- segmentação entre silêncio, não entrega e escolha de não responder.

## 9. Experiência desejada versus experiência comprovada

| Promessa/desejo | Prova atual | Estado |
|---|---|---|
| Ayla lembra e personaliza sem inventar | Há contexto e memória; casos de invenção e cortes ainda abertos | Parcial |
| Respostas claras no formato Kolo | Testes e regras existem; auditorias encontraram formato inconsistente | Parcial |
| Brincadeiras criativas e adequadas | Auditoria encontrou baixa qualidade e risco sensorial; catálogo ainda não está ligado | Bloqueado para prometer consistência |
| Material especializado melhora a orientação | Quatro recortes ativos; corpus completo e ganho de qualidade não provados | Parcial |
| Trial demonstra valor durante 7 dias | Jornada técnica existe; entrega proativa e fechamento não comprovados | Bloqueado |
| A família recebe convite para assinar | Há mecanismo; 27 engajadas históricas não receberam | Parcial |
| Pagou, ganhou acesso | Código e reconciliação existem; primeira compra promocional real não validada | Parcial |
| Cancela facilmente | Há ação, mas ela apaga tudo imediatamente e diverge dos documentos | Risco alto |
| A Kolo sabe se a ajuda foi útil | Há infraestrutura antiga de feedback, mas não uma medição por resposta ativa | Não atendido |

## 10. Funcionalidades planejadas, mas não publicadas

- catálogo textual Kolo Brinca no Admin e consulta pela Ayla;
- biblioteca de brincadeiras para famílias, imagens e links permanentes;
- personalização opcional “Para fazer com <nome>”;
- preço e painel operacional da Black Friday;
- jornada completa D0–D7 e extensão promocional;
- central de comunicação com fila, pausa, deduplicação, anexos e relatório;
- camada v2 completa da Ayla;
- conhecimento temático com prova de qualidade;
- correções de privacidade de logs;
- ajustes de resposta com pouco contexto.

## 11. Visão crítica em dez respostas

1. **O que está realmente pronto?** O app-base, autenticação, banco, Ayla v1, WhatsApp, registros, parte dos recursos, Stripe normal, Admin e observabilidade estão em produção. O health estava verde no SHA informado.
2. **O que parece pronto, mas não foi comprovado?** A jornada D0–D7, convites, qualidade consistente da Ayla, preço promocional, cancelamento, exclusão por falha de pagamento, central de mensagens e métricas de valor.
3. **Quais documentos precisam ser criados ou atualizados?** Termos, Privacidade, Cookies, Regulamento Black Friday, consentimento promocional, cancelamento, reembolso/arrependimento, retenção, incidentes, fornecedores/DPA e cadeia de licenças.
4. **O que pode gerar reclamação de consumidor?** Preço ou prazo diferente do anúncio, anual visível, cobrança/acesso divergentes, convite que não chega, cancelar e perder dados/acesso sem esperar, reembolso sem processo e promoção enviada sem autorização.
5. **Quais riscos existem nos dados infantis?** Coleta ampla, dados sensíveis em conversa e perfil, logs com conteúdo, fornecedores não descritos, retenção indefinida, backup frágil, inferência incorreta e compartilhamento por links.
6. **O que pode impedir a Black Friday?** PEND-092, documentos, consentimento promocional, elegibilidade persistente, checkout, trial, PEND-109, cancelamento/reembolso e falta de prova integrada.
7. **O que é indispensável antes de receber novos usuários?** Primeira ajuda útil, trial entregue, preço correto, compra que libera acesso, suporte, cancelamento claro, proteção dos dados e medição de falhas.
8. **O que pode ficar para depois?** Imagens e página familiar do Kolo Brinca, integração Drive, afiliados, geração interna de imagens, biblioteca pública e Ayla v2 completa.
9. **Quais decisões ainda exigem aprovação de Karina?** Regra final de ex-assinantes, texto e horário do primeiro disparo, política final de cancelar versus excluir, textos legais/comerciais e autorização de cada teste real/canário.
10. **O que deve ser revisado por advogado ou contador?** Bases legais, documentos, dados infantis, consentimentos, retenção, fornecedores, arrependimento, reajuste, IP, documentos fiscais, estorno e reconhecimento de receita.

## 12. Evidências principais

- `README.md` — proposta e stack; algumas partes estão desatualizadas e não servem como prova de produção.
- `apps/web/src/lib/ayla/README.md` — diferença entre Ayla v1 ativa e v2 apenas fundacional.
- `apps/web/src/app/(public)/precos/page.tsx` — oferta pública atual.
- `apps/web/src/app/(public)/termos/page.tsx`
- `apps/web/src/app/(public)/privacidade/page.tsx`
- `apps/web/src/app/(public)/cookies/page.tsx`
- `apps/web/src/app/(app)/configuracoes/conta/actions.ts` — exclusão real.
- `apps/web/src/app/onboarding/conversacional.tsx` — aceites atuais.
- `apps/web/src/lib/trial/estado.ts` e `apps/web/src/lib/trial/jornada.ts`
- `apps/web/src/app/api/stripe/checkout/route.ts`
- `apps/web/src/app/api/stripe/webhook/route.ts`
- `docs/PENDENCIAS.md` — fonte oficial das pendências.
- [PR #148 — Central de comunicação](https://github.com/sergiokoloszuk/kolo-familia/pull/148) — aberto, em rascunho, CI verde, não integrado.

## 13. Conclusão do dossiê

A Kolo não é uma ideia vazia: há uma plataforma real, infraestrutura conectada, funcionalidades úteis e base técnica considerável. O risco está em confundir “há código e tela” com “a jornada funciona e está juridicamente alinhada”.

Para a Black Friday, o trabalho prioritário não é produzir mais funcionalidades. É fechar a cadeia essencial: oferta clara → consentimento válido → trial entregue → convite recebido → checkout correto → acesso após pagamento → suporte/cancelamento coerentes → exclusão e retenção verdadeiras → medição de utilidade.
