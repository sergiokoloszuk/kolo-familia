# MATRIZ JURÍDICA E DE COMPLIANCE — KOLO FAMÍLIA

**Data:** 23 de outubro de 2026  
**Natureza:** diagnóstico técnico-jurídico preliminar para revisão de advogado e contador  
**Limite:** este documento não substitui parecer jurídico, contábil ou fiscal e não reescreve os documentos oficiais.

## 1. Veredito

**BLOQUEADO para lançar a Black Friday como operação completa.** A oferta comercial já foi decidida, mas os textos públicos, os aceites, o comportamento do produto e a cobrança ainda não dizem a mesma coisa.

Os riscos mais urgentes são:

1. enviar promoção sem prova de autorização promocional;
2. anunciar regras que checkout, trial e Stripe ainda não executam;
3. cancelar e apagar dados de forma diferente do que foi informado;
4. tratar dados infantis sensíveis sem inventário, retenção e fornecedores descritos com precisão;
5. alterar estrutura do banco sem backup externo e restauração testada;
6. prometer resultado da Ayla além do que foi comprovado.

## 2. Como ler os estados

- **Concluído:** existe, está coerente e há prova suficiente para esta finalidade.
- **Parcial:** existe algo aproveitável, mas falta alinhamento, prova ou operação.
- **Bloqueado:** há risco ou dependência que impede uso seguro na campanha.
- **Não localizado:** não foi encontrado no repositório; pode existir fora dele e deve ser solicitado.

## 3. Inventário dos documentos

| Documento | Localização/versão | Estado | Compatibilidade atual | Falta principal | Risco e recomendação |
|---|---|---|---|---|---|
| Termos de Uso | `apps/web/src/app/(public)/termos/page.tsx`; 23/05/2026 | **Parcial** | Explica natureza da IA e limites clínicos; assinatura e cancelamento são vagos | preço recorrente, renovação, reajuste, Black Friday, trial, direito de arrependimento, cancelamento, suporte, versões e aceite | P0 para campanha: atualizar somente depois de fechar comportamento real e revisar com advogado |
| Política de Privacidade | `apps/web/src/app/(public)/privacidade/page.tsx`; 23/05/2026 | **Parcial** | Traz categorias gerais, finalidades e direitos | controlador e contatos completos, bases legais por finalidade, fornecedores, transferências, retenção, dados infantis detalhados, incidentes, marketing, backup e exclusão | P0/P1: produzir inventário de dados e revisão jurídica antes de nova coleta em escala |
| Política de Cookies | `apps/web/src/app/(public)/cookies/page.tsx`; 08/05/2026 | **Parcial** | Reconhece cookies essenciais, funcionais e análise | inventário real, duração, base legal, terceiros, escolha simples e mecanismo de revogação | P1: corrigir texto e criar escolha “Aceitar opcionais” / “Rejeitar opcionais”; essenciais continuam ativos |
| Regulamento Black Friday 2026 | Não localizado | **Bloqueado** | Não existe texto que consolide a oferta aprovada | público, período, elegibilidade, 7+7 dias, extensões, ex-assinantes, continuidade do preço, cancelamento, reajuste, limites e suporte | P0: criar versão curta, clara e consistente com checkout/landing |
| Consentimento promocional | Redação aprovada em conversa; sem registro próprio no banco | **Bloqueado** | O consentimento atual da Ayla cobre acompanhamento no WhatsApp, não promoção | checkbox/registro separado, versão, data, canal, origem, revogação e prova | P0: criar opt-in específico antes da campanha |
| Política de cancelamento | Trechos em Termos, página de assinatura e código | **Bloqueado** | Os pontos se contradizem | distinguir cancelar assinatura de excluir conta; acesso até fim do período; confirmação e comprovante | P0: decisão final + implementação + texto único |
| Política de reembolso e arrependimento | Página de preços diz apenas “reembolsos não automáticos” | **Bloqueado** | Não explica o direito legal nem o processo | canal, confirmação, prazo, estorno, efeito sobre acesso e cobrança | P0: procedimento operacional e revisão jurídica |
| Política de retenção e exclusão | Trechos vagos na Privacidade; mecanismos diferentes no produto | **Bloqueado** | Exclusão manual é imediata; falha de pagamento promete 7 dias mas está em simulação | prazos por categoria, backups, registros fiscais/defesa, conta/trial/cancelamento, pedido e comprovação | P0/P1: matriz de retenção aprovada e implementada |
| Registro de aceite de documentos | `api/me/aceitar-termos` + migração `0009_termos_aceite.sql` | **Parcial** | Guarda datas de aceite | não guarda versão, hash ou texto aceito; aceita Termos e Privacidade juntos | P1: versionar cada documento e registrar versão/data/origem |
| Contratos/DPA com fornecedores | Não localizados no repositório | **Não localizado** | Não é possível confirmar responsabilidades | Stripe, Z-API, Anthropic, OpenAI, Vercel, Hostinger/Easypanel/Supabase, Base44 e Brevo | P1: reunir contratos, termos, localização, suboperadores e transferências |
| Licenças e cessões de conteúdo | Não localizadas de forma consolidada | **Não localizado** | Há materiais da pós, boas práticas, imagens, personagens e conteúdo de terceiros | autoria, cessão, licença, escopo de IA, uso comercial e prazo | P1: pasta de cadeia de direitos por ativo |
| Propriedade intelectual | Cláusula genérica nos Termos | **Parcial** | Proíbe reprodução comercial | licença de uso do app, scraping, extração, engenharia reversa, concorrência, prompts, catálogo, confidencialidade e titularidade de contribuições | P1: reforçar sem prometer exclusividade sobre ideias genéricas |
| Aviso de IA e limites | Termos §3–4 | **Parcial** | Declara que não diagnostica nem substitui profissionais | limites por situação, erros, emergência, supervisão, fontes, conteúdo gerado e reclamação | P1: alinhar com telas e comportamento real |
| Plano de resposta a incidentes | Não localizado como documento operacional completo | **Não localizado** | Há logs e alertas, mas não um processo comprovado | dono, triagem, contenção, comunicação, registro e avaliação ANPD/titulares | P1: criar procedimento e exercício de mesa |
| Relatório de Impacto à Proteção de Dados | Não localizado | **Não localizado** | O produto trata dados infantis e sensíveis em escala | operações, riscos, salvaguardas, fornecedores e melhor interesse | P1: advogado/DPO deve decidir formato e prioridade; recomendável antes de escala |

## 4. Obrigações de consumo e comportamento atual

A legislação de consumo exige informação clara, acesso prévio ao contrato, atendimento eletrônico eficaz, respeito à oferta e mecanismo para arrependimento. O [Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) prevê sete dias para desistência em contratação fora do estabelecimento. O [Decreto do Comércio Eletrônico](https://planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm) exige resumo do contrato, confirmação, acesso ao contrato, atendimento eletrônico e meio claro para arrependimento.

| Momento | O que existe | Divergência | Estado |
|---|---|---|---|
| Cadastro | Signup e aceite de Termos/Privacidade | aceite não registra versão; WhatsApp vira obrigatório no onboarding conversacional | Parcial |
| Trial | 7 dias sem cartão; estado no banco | jornada e entrega D0–D7 não comprovadas; extensão Black Friday não persistida | Bloqueado para a campanha |
| Oferta | Página `/precos` com mensal R$ 54,90 e anual R$ 603,90 | promoção não está publicada; anual continua visível | Bloqueado |
| Checkout | dois caminhos validam preços canônicos | não aceitam o price da Black Friday nem validam elegibilidade individual | Bloqueado |
| Recorrência | Stripe live e webhooks | promoção e reajuste futuro ainda não têm automação/regra publicada | Parcial |
| Renovação | mensal/anual pelo Stripe | termos não explicam de forma suficiente renovação e comunicação | Parcial |
| Cancelamento | ação na conta | apaga conta e dados imediatamente; pode eliminar acesso já pago | Bloqueado |
| Arrependimento | contato genérico | sem fluxo claro na mesma ferramenta, confirmação e estorno operacional | Bloqueado |
| Reembolso | “não automático; contate-nos” | não descreve direitos, critérios nem prazo | Bloqueado |
| Falha de pagamento | gate com aviso de prazo | exclusão automática está desligada; texto promete o que não ocorre | Bloqueado |
| Suporte | `/ajuda`, `/contato`, e-mail | precisa comprovar confirmação, prazo e trilha de cancelamento/arrependimento | Parcial |
| Exclusão | exclusão imediata por ação autenticada | retenção legal, backups e comprovante não estão explicados | Parcial com risco alto |

### Reajuste anual

A regra comercial aprovada foi:

- R$ 39,90 permanece como base enquanto a assinatura continuar ativa;
- primeiro reajuste no primeiro dezembro após a assinatura completar 12 meses;
- depois, reajuste anual em dezembro pelo IPCA;
- cancelamento e nova contratação usam o preço vigente.

A [Lei nº 10.192/2001](https://planalto.gov.br/ccivil_03/leis/leis_2001/l10192.htm) admite reajuste em contrato com duração igual ou superior a um ano e veda periodicidade inferior à anual. A redação, o marco de cálculo, o índice, eventual IPCA negativo, comunicação prévia e execução no Stripe precisam ser validados por advogado e contador.

O Stripe consegue alterar assinaturas existentes, mas isso exige trocar o price ou usar programação de assinatura. A mudança pode produzir rateio se for feita incorretamente. A [documentação do Stripe](https://docs.stripe.com/api/subscriptions/update) recomenda prever o efeito da alteração. A orientação do Stripe para faturamento recorrente também recomenda comunicar mudanças de termos de cobrança e fornecer instruções claras de cancelamento ([fonte](https://support.stripe.com/questions/guidance-for-mastercard-recurring-billing-compliance-updates?locale=pt-BR)).

**Conclusão:** o Stripe não “decide sozinho” o reajuste e não substitui a obrigação da Kolo de informar. A Kolo precisa calcular quem já completou 12 meses, comunicar, programar a mudança e guardar a prova. O prazo exato do aviso deve ser fechado com o jurídico e com as regras aplicáveis das bandeiras; este dossiê não presume 30 dias como obrigação legal geral.

## 5. Os três consentimentos que não podem ser misturados

| Registro | Para que serve | Pode ser obrigatório? | Situação atual |
|---|---|---|---|
| Aceitação contratual | Usar o app segundo Termos e Privacidade | Necessário para contratar/usar, com informação clara | Existe, mas sem versão/hash |
| WhatsApp de serviço/Ayla | Receber acompanhamento e responder à Ayla | Deve ser explicado e separado; não prova interesse em propaganda | Existe, porém é forçado no onboarding conversacional |
| Marketing/promocional | Receber novidades, parcerias e promoções por WhatsApp/e-mail | Deve ser livre, específico, comprovável e revogável | Não existe como prova própria |

Redação de marketing aprovada pela dona do produto:

> Quero receber novidades sobre funcionalidades, parcerias e promoções da Kolo por WhatsApp e e-mail. Posso cancelar essa autorização quando quiser.

O registro mínimo precisa conter pessoa/família, texto ou versão, canais, data/hora, origem, estado atual e revogação. Desmarcar “ofertas” em `categorias_optout` não prova que a pessoa autorizou inicialmente.

Mensagens estritamente necessárias para prestar o serviço, segurança, cobrança, recibo ou atender pedido da pessoa não devem ser tratadas como marketing. A base legal e o conteúdo de cada categoria precisam ser mapeados.

## 6. LGPD e dados infantis

A [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) exige finalidade, adequação, necessidade, transparência, segurança e direitos dos titulares. O artigo 14 exige que o tratamento de dados de crianças e adolescentes observe o melhor interesse. A ANPD esclarece que podem ser usadas as bases legais dos artigos 7º e 11, desde que o melhor interesse prevaleça no caso concreto ([Enunciado CD/ANPD nº 1](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html)).

### Matriz preliminar de tratamento

| Operação | Dados | Finalidade | Base a confirmar | Risco | Medida necessária |
|---|---|---|---|---|---|
| Criar conta | e-mail, nome, credencial | autenticar e prestar serviço | execução de contrato/procedimentos preliminares | médio | transparência e minimização |
| Montar perfil infantil | idade, desenvolvimento, diagnóstico/investigação, rotina, sensorial | personalizar apoio | análise jurídica específica; melhor interesse sempre | alto | consentimento/hipótese destacada, campos necessários e revisão pelo responsável |
| Conversar com Ayla | texto, áudio, imagem, contexto e histórico | responder e acompanhar | execução do serviço + bases específicas para sensíveis | alto | informar fornecedores, reduzir logs e impedir invenção/mutação silenciosa |
| Gerar relatórios/links | histórico e perfil infantil | compartilhar com escola/profissional | instrução explícita do responsável | alto | links temporários, acesso, revogação e registro |
| Processar pagamento | identificação, cobrança, CPF fiscal no Stripe | contratar, cobrar e cumprir obrigações | contrato e obrigação legal | médio/alto | separar Kolo/Stripe e retenção fiscal |
| Medir uso | eventos de navegação e ações | melhorar produto e funil | legítimo interesse ou consentimento, conforme dado/finalidade | médio | teste de balanceamento, minimização e retenção |
| Enviar promoção | contato, consentimento e segmento comercial | marketing | consentimento promocional | alto | opt-in comprovado, revogação e supressão global |
| Treinar/avaliar IA | conversas ou amostras | qualidade | não definido no material auditado | alto | proibir uso secundário sem base, anonimização robusta e contrato com fornecedor |

**Importante:** esta coluna não é decisão jurídica final. A base legal não deve ser escolhida apenas porque é mais conveniente; precisa refletir a operação real, o tipo de dado e o melhor interesse da criança.

### Retenção e exclusão

A vontade aprovada pela dona do produto é apagar os dados quando a conta for excluída. Isso deve ser respeitado na base ativa. Porém, “apagar tudo imediatamente e de todos os lugares” pode conflitar com obrigações fiscais, defesa de direitos, prevenção de fraude e cópias de segurança.

A solução não é esconder a exceção. É definir e informar:

- o que é apagado imediatamente da base ativa;
- quais registros mínimos precisam permanecer, por qual obrigação e por quanto tempo;
- quando o dado deixa de aparecer para operação normal;
- como backups são sobrescritos ou expiram;
- quem pode acessar os resíduos legais;
- como a Kolo confirma o pedido.

O hash de e-mail/telefone usado para impedir novo trial também é dado pessoal se puder ser ligado a uma pessoa e precisa de finalidade, retenção e proteção.

## 7. Cookies

Foram localizados:

- cookies de sessão do Supabase;
- cookie de criança ativa;
- `kolo_utm` por 30 dias;
- `kolo_ref` de afiliado;
- cookie temporário de teste de onboarding;
- armazenamento local para convite beta, aceite pendente, tour e rascunhos.

O pacote PostHog está instalado, mas não foi localizado uso ativo nesta inspeção. A política afirma que não há publicidade/rastreamento de terceiros e descreve análise opcional, mas não há banner real encontrado que permita aceitar ou rejeitar opcionais.

Para o modelo simples pedido:

- botão **Aceitar opcionais**;
- botão **Rejeitar opcionais** com o mesmo destaque;
- link curto para a Política de Cookies;
- cookies essenciais funcionam sem escolha;
- afiliados e analytics opcionais não devem ser ligados antes do aceite;
- permitir mudar a escolha depois.

A ANPD recomenda botão visível para rejeitar cookies não necessários e mecanismo simples de revogação ([Guia de Cookies](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais)).

## 8. Fornecedores e transferência de dados

| Fornecedor/camada | Dado possível | Evidência técnica | Documento que falta conferir |
|---|---|---|---|
| Anthropic | prompt, contexto, conversas selecionadas | integração de IA no servidor | termos, DPA, retenção, treinamento e localidade |
| OpenAI | geração de imagens e outras rotas de IA | chave ativa no health | termos, DPA, retenção e treinamento |
| Z-API/WhatsApp | telefone, texto, mídia e status | integração e webhook | contrato, segurança, suboperadores e retenção |
| Stripe | nome, e-mail, CPF fiscal, pagamento e assinatura | checkout/webhook live | DPA, retenção fiscal, comunicações e responsabilidades |
| Supabase/Easypanel/Hostinger | banco, storage e backups | infraestrutura auto-hospedada | contrato, segurança, localização, backup e acesso |
| Vercel | app, logs e metadados técnicos | produção servida pela Vercel | DPA, retenção e logs |
| Base44 | landing e possíveis leads | domínio público fora deste repo | fluxo de dados, cookies, formulários e DPA |
| Brevo | e-mail transacional | citado nas pendências operacionais | contrato, base legal, opt-out e retenção |

## 9. Segurança, incidentes e backup

### Backup

A PEND-092 registra que há apenas dumps manuais no mesmo servidor do banco e que nenhuma restauração foi testada. O banco já foi perdido uma vez em 08/06/2026 e recuperado por snapshot do host.

**Risco:** alto, especialmente porque contém dados infantis e sensíveis.  
**Conclusão:** qualquer migração, nova tabela ou gravação em massa permanece bloqueada até haver backup automático, cópia fora do servidor, retenção definida e restauração comprovada.

### Logs

A PEND-240 mostra que o SHA de produção pode escrever telefone, trecho de fala ou payload em logs/eventos. Há correções locais, mas não publicadas. Logs não deixam de ser dados pessoais apenas por serem “técnicos”.

### Incidentes

Há observabilidade e tabelas de eventos, mas não foi localizado um plano completo com papéis, severidade, contenção, preservação de evidência, comunicação e decisão sobre notificação à ANPD/titulares.

## 10. Propriedade intelectual

A proteção útil combina contratos, registro e controles técnicos. Uma cláusula forte não impede sozinha cópia de ideias genéricas.

### O que já tem proteção legal básica

- O software é protegido pelo regime de direito autoral de programa de computador mesmo sem registro, conforme a [Lei nº 9.609/1998](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm).
- Textos, ilustrações e outros conteúdos originais podem ser protegidos por direito autoral, conforme sua autoria e cessões.
- Marca registrada gera exclusividade no ramo correspondente; pedido em andamento ainda não deve ser apresentado como registro concedido. O [INPI](https://www.gov.br/inpi/pt-br/acesso-a-informacao/perguntas-frequentes/marcas) explica que a exclusividade decorre do registro.

### O que precisa ser organizado

- número e status do pedido da marca Kolo;
- uso correto de “marca em processo de registro”, sem símbolo ® antes da concessão;
- contratos de cessão/licença de código, textos, materiais da pós, planilhas, imagens, personagens Laura/Theo e contribuições de prestadores;
- termos de uso com licença pessoal, limitada, intransferível e revogável;
- proibição de copiar, revender, raspar, extrair catálogo/prompt, contornar acesso ou usar o serviço para criar concorrente, nos limites legais;
- evidência de autoria, versões e datas;
- análise especializada antes de falar em “patente”: software “em si” normalmente se enquadra em direito autoral; patente exige invenção técnica que cumpra os requisitos legais.

## 11. Matriz de riscos e prioridades

| Tema | Estado | Evidência | Tipo de risco | Ação necessária | Prioridade |
|---|---|---|---|---|---|
| Oferta BF não executada | Bloqueado | produção ainda mostra R$ 54,90 e anual | consumidor/técnico | ligar regra única a landing, app, checkout e Stripe | P0 |
| Consentimento promocional | Bloqueado | só há consentimento de Ayla/opt-out | LGPD/comercial | opt-in separado, versionado e revogável | P0 |
| Cancelamento/exclusão | Bloqueado | tela e ação apagam imediatamente; Termos vagos | consumidor/LGPD | separar operações e alinhar textos | P0 |
| Arrependimento/reembolso | Bloqueado | só existe contato genérico | consumidor | fluxo, confirmação, estorno e SLA | P0 |
| Backup/restauração | Bloqueado | PEND-092 | segurança/LGPD | backup externo automático e restore testado | P0 |
| Central de mensagens | Bloqueado | PEND-109; PR #148 parcial | LGPD/técnico | fila, pausa, idempotência, opt-out e relatório | P0 |
| Dados infantis | Parcial | coleta ampla e política genérica | LGPD | inventário, bases, melhor interesse e RIPD | P1 |
| Logs com dados | Parcial | PEND-240 | segurança/LGPD | publicar correção, retenção e acesso | P1 |
| Termos e Privacidade | Parcial | versões de maio | consumidor/LGPD | atualizar após comportamento final | P1 |
| Cookies | Parcial | política sem controle real | LGPD | inventário e escolha simples | P1 |
| Fornecedores | Não localizado | integrações técnicas sem pasta contratual | contratual/LGPD | reunir DPA, termos e suboperadores | P1 |
| Propriedade intelectual | Parcial | cláusula genérica | IP/comercial | cadeia de direitos e termos reforçados | P1 |
| Métricas/feedback | Parcial | NPS não ligado e sem utilidade por resposta | experiência/LGPD | coleta mínima, finalidade e painel | P1 |
| Biblioteca Kolo Brinca | Planejada | PEND-243 | IP/infantil/experiência | só após BF, com aprovação e direitos | P2 |

## 12. O que exige advogado e contador

### Advogado

- versão final de Termos, Privacidade, Cookies e Regulamento Black Friday;
- bases legais por operação e dados infantis/sensíveis;
- política de consentimento, retenção, exclusão e incidentes;
- arrependimento, reembolso, cancelamento e reajuste;
- contratos/DPA e transferência internacional;
- propriedade intelectual, marca, cessões e eventual patente;
- avaliação da necessidade e conteúdo do Relatório de Impacto.

### Contador/fiscal

- emissão e retenção de documentos fiscais;
- tratamento de CPF e dados no Stripe;
- efeitos contábeis de estorno/reembolso;
- reconhecimento da receita recorrente e promoções;
- índice, data e execução financeira dos reajustes.

## 13. Critério de conclusão desta frente

Esta matriz só pode passar de diagnóstico para “compliance pronto” quando:

1. o comportamento real estiver decidido e implementado;
2. os documentos refletirem esse comportamento;
3. os aceites guardarem versão e prova;
4. a exclusão/retenção estiver comprovada;
5. fornecedores e cadeia de direitos estiverem documentados;
6. advogado e contador aprovarem os pontos sob sua responsabilidade;
7. uma revisão final conferir site, app, WhatsApp, checkout, Stripe e Admin com o mesmo texto e as mesmas regras.
