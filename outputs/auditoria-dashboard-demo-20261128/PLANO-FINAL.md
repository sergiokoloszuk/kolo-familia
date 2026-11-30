# Dashboard demo→pagamento — plano final antes da implementação

28/11/2026. Este documento incorpora os cinco ajustes aprovados pela Karina, a autorização específica de escopo das chaves e a orientação posterior de publicar correções verificadas progressivamente. O levantamento anterior continua preservado em `PLANO-PARA-APROVACAO.md`; suas condições de acesso Preview descrevem o momento anterior à alteração autorizada das chaves.

## FATO

- Branch de auditoria: `codex/ayla-b03-coerencia-20261127`, SHA `d87e969a818a0b974f5783329eb7b22d17ea371f`. Nenhum arquivo funcional do dashboard foi alterado nesta etapa.
- O painel da Vercel apontou o deployment de Production do app para `37d61eabceb63b1abddf834792aa7c7818f3e88f`. O checkout principal tem HEAD `76dbad99286be6d20a9628c82ba0be2c8f909932` e alterações locais. Nem a branch de voz nem o HEAD isolado do principal são substitutos dessa comparação.
- Foram comparados seis arquivos de atribuição/contagem por SHA-256, sem copiá-los para a branch da voz. Jornada, exclusão de internos e teste de internos coincidem com o objeto publicado examinado. **Página do dashboard, `jornada-regras.ts` e `jornada-regras.test.ts` diferem no principal**, inclusive após normalizar quebras de linha. A matriz está em `CONCILIACAO-ATRIBUICAO.json`.
- A paginação da jornada e a classificação de origem já existem na referência publicada. Devem ser preservadas juntamente com as diferenças úteis do principal. Não há autorização para substituir seis arquivos indiscriminadamente.
- Feedback da Ajuda já grava em `feedbacks`, com origem `ajuda`; a aba atual já lê essa tabela. A lacuna envolve origem/cobertura/erro visíveis e privacidade, não a criação de outra coleta.
- `checkout_iniciado` é gravado após criar a sessão e receber sua URL. Isso não prova o clique inicial nem o carregamento da página de pagamento.
- O resumidor usa Anthropic, suprime causas de erro e inicia todas as classificações como “Outro”. O sintoma está localizado; não foi feita chamada ao provedor para atribuir a causa operacional a chave, modelo ou quota.
- Existem listas identificáveis em `/dashboards`, inclusive CRM, fichas e feedback. A nova regra requer separação no servidor, não apenas esconder links.

### FATO — alteração de escopo das duas chaves, concluída

Após confirmação específica da Karina no momento da ação, alterei apenas as caixas de ambiente dos registros existentes de `OPENAI_API_KEY` e `ANTHROPIC_API_KEY` no projeto `kolo-familia-web`.

| Nome | Estado anterior do registro geral | Estado confirmado após salvar |
|---|---|---|
| `OPENAI_API_KEY` | Production | Production and Preview, sem restrição de branch |
| `ANTHROPIC_API_KEY` | Production | Production and Preview, sem restrição de branch |

- A Vercel confirmou sucesso nas duas operações e informou que um novo deployment é necessário para aplicar as alterações.
- Não revelei, li, copiei, digitei, troquei ou rotacionei o valor de nenhuma chave. Os campos de valor não foram preenchidos. As chaves continuaram classificadas como Secret.
- Os overrides das duas branches antigas foram preservados. Não comparei seus valores nem afirmo que sejam iguais aos registros gerais.
- Não cliquei em Redeploy, não criei um deployment, não alterei flags, Stripe ou banco. Nenhuma funcionalidade nova foi publicada.
- **Configuração para herança das chaves no próximo Preview: confirmada pelos nomes e escopos. Leitura pelo runtime do Preview novo: ainda não testada**, pois esse deployment ainda não foi criado.
- Comprovante focado: `VERCEL-DUAS-CHAVES.jpg`; captura completa: `VERCEL-ESCOPO-PREVIEW.jpg`. As capturas contêm nomes e escopos; não contêm valores das chaves.

## INFERÊNCIA

- O bloqueio de escopo das duas chaves para branches novas foi removido na configuração. Permanecem a comprovação de validade/quota/modelos e, sobretudo, a identificação do banco isolado antes de executar páginas ou rotas que consultam dados.
- É viável entregar filtros, linguagem, privacidade e estados honestos de medição independentemente da conclusão da atribuição de pagamento pelo backend.
- Apenas mudar o rótulo do evento atual produziria uma prova incorreta de checkout aberto. A distinção exige capturar o clique e ter evidência adequada da abertura; os dois fatos precisam permanecer separados.

## PROPOSTA — sequência mínima de implementação

| Pacote | O que fazer | Aceite específico |
|---|---|---|
| D0 — Conciliação | Usar branch própria do dashboard. Comparar as três versões dos seis arquivos; portar as correções necessárias de atribuição, paginação e contagem do principal, preservando as já publicadas. Resolver os três diffs de conteúdo antes do primeiro Preview. Não transportar voz, billing, Home ou alterações de outras frentes. | Matriz por arquivo e hash final; nenhuma regressão dos casos de atribuição, exclusão de internos e contagem acima de 1.000 eventos. |
| D1 — Funil e recortes | Filtro global de período/origem/coorte; pós-1/12 padrão, histórico e tudo. Sete etapas na ordem pedida, denominadores visíveis e visão semanal. Datas em Brasília. Cadastro e pagamento sem demo vinculada ficam separados. | Todas as vistas usam o mesmo recorte; zero medido, etapa não medida, erro e vínculo ausente são distintos. Conversão indisponível quando não há denominador confiável. |
| D2 — Eventos de intenção e checkout | Capturar “clicou assinar” no botão real, com contrato de medição próprio. Preservar `checkout_iniciado` como fato histórico de sessão criada. Separar “checkout aberto” como segundo fato, com evidência e sem dupla contagem. | Clique não vira checkout aberto em erro/cancelamento. Criar sessão não é prova de carregamento. Se a abertura depender de Stripe/webhook, a etapa permanece “ainda não medimos esta etapa” e a instrumentação é especificada para o Lauro. Nomes técnicos novos serão identificados como propostos, não como eventos já existentes. |
| D3 — Feedback e resumo | Reaproveitar a coleta da Ajuda e `feedbacks`. Exibir origem e estado de coleta sem nomes na vista de tráfego. No resumo, mostrar categoria segura do erro e fallback de temas estruturados com contagem. Preservar “não classificado” quando não houve classificação. | Falha de consulta/provedor/JSON não vira “Outro” nem falso vazio. Sem reprodução de tema livre, contato, mensagem ou erro bruto sensível. Stack técnico fica no canal interno autorizado; nada de exibir dados da família. |
| D4 — Privacidade e CRM | `/dashboards` só agregado. Levar listas, abordagem e fichas ao Admin, reaproveitando componentes e contratos. Rotas antigas também recebem a guarda adequada. CRM padrão pós-1/12 e expirados no histórico; manter registros. | Visitante/analista não recebe dado individual nem por URL direta, HTML, RSC ou JSON. Admin mantém a operação. Onboarding, cadência e textos de mensagens não são publicados junto. |
| D5 — Validação e entrega | Criar Preview com código conciliado e banco isolado comprovado. Validar filtros, funil parcial, semanas, retorno WhatsApp, abandono/falha, feedback, resumo, privacidade e IA quando as dependências estiverem disponíveis. | URL real e evidências do Preview; nenhuma chamada Stripe, webhook ou mensagem real em QA; pendências explícitas. Separar validação do painel de prova de pagamento/acesso. |

### PROPOSTA — eventos e dependências do Lauro

1. **Demo:** reutilizar `demo_iniciada`, que já é logada com persistência pretendida, e o instante da sessão verificada. Confirmar a disponibilidade e o vínculo autorizado à conta; não criar outro evento equivalente.
2. **WhatsApp:** usar inbound com data para retorno; resumo enviado não conta. Se faltar vínculo demo→família, o recorte de assinatura após retorno fica sem atribuição comprovada.
3. **Checkout:** comprovar abertura e expiração/abandono com a fonte correta. Quando exigir backend do pagamento, entregar ao Lauro contrato mínimo, gatilho e idempotência; não editar Stripe/webhooks nesta frente.
4. **Pagamento/acesso:** fontes e instantes verificáveis de pagamento e liberação, sem confundir fatura gratuita, assinatura ativa e acesso utilizável. `updated_at` não será apresentado como primeira compra comprovada.
5. **Preview:** Karina/Lauro confirmam banco isolado e demais dependências. A configuração dos nomes das duas chaves já foi concluída; chamadas reais de IA ainda não foram executadas.
6. **Feedback:** a coleta de Ajuda já existe; somente eventual coleta adicional de avaliação de orientação continua como dependência, se não houver implementação existente.

### PROPOSTA — publicação progressiva, conforme nova autorização

- A orientação mais recente autoriza avançar para produção com correções verificadas deste escopo. Esta etapa entregou o plano final; **não foi executada publicação funcional**.
- Cada pacote deve ter diff revisado, evidência específica no Preview, riscos e reversão antes da liberação. A autorização não transforma backend de pagamento não comprovado em pronto nem amplia a missão para Stripe, webhooks, banco real ou outras frentes.
- Alterações de dashboard ficam em commit isolado para reversão de código. Nenhuma migração é proposta nesta entrega. Dados e direitos antigos permanecem preservados.
- A herança Preview das chaves é uma alteração de configuração separada, realizada e confirmada. Sua reversão consiste em remover apenas Preview dos dois registros gerais, com nova autorização de mudança; não apagar/rotacionar chaves nem remover Production.
- O conflito Black Friday R$ 39,90 × nova oferta R$ 54,90 será sinalizado e preservado; não se resolve alterando preço ou desligando campanha no dashboard.

## Situação ao entregar este plano

**PASSOU COM RESSALVAS** para diagnóstico e preparação. **PASSOU** para a gravação dos dois escopos na Vercel. Implementação funcional, runtime de IA no novo Preview e conversão real ainda **não testados**.

Nenhuma ficha PEND foi alterada nesta fase. PEND-127/256/259 permanecem relacionadas. Nenhum gate Ayla foi encerrado, nem os resultados de voz ou conhecimento foram promovidos por esta atividade.
