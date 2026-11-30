# E0 — rastreabilidade estática Web × WhatsApp

Data de referência: 26/11/2026, America/Sao_Paulo. Alvo: **main `8a18707de242ca877842bf102b7dba08e47d1eaa`**. HEAD local `9b3339848b82427c8e1fa5732652057c253fbd0e` contém as mudanças não publicadas do PR #168; para `recuperar.ts`, `rastro.ts`, `diretrizes.ts`, `ia/prompt.ts`, `experimental.ts` e `experimental-prompt.ts`, esta auditoria usou `git show` do SHA-alvo. Os demais arquivos citados não diferem desse SHA na frente de comunicação.

**Veredito deste diagnóstico: PASSOU COM RESSALVAS. G00/runtime publicado: BLOQUEADO.** Código e fluxo são rastreáveis; versão efetivamente servida, flags por ambiente e prova operacional atual dos canais não foram demonstradas aqui. A leitura institucional do Core não substitui essa prova.

## FATO — escopo e evidência

- Somente leitura de código, documentos e metadados institucionais já coletados pelo responsável central. Não li `.env`, famílias, perfis ou conversas reais; não consultei API, banco, Stripe ou endpoint de saúde.
- Não modifiquei código funcional, flags, banco, produção, branches, PRs ou PENDENCIAS. Arquivos desta entrega estão exclusivamente nesta pasta.
- Metadados de leitura institucional do root: Core ativo **v12**, SHA256 **`d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`**, 372 BPs e 13 skills. Fonte: `../FONTES-METADADOS.json`. Isso confirma o conteúdo da conexão consultada, não qual conexão o runtime publicado está usando.
- Não executei modelos. Executei apenas a função pura `mensagemPedeSeguranca` em sete mensagens fictícias; evidência em `TRIAGEM-PURA.json`.

## Matriz comparativa

Legenda: **C** = confirmado no código do SHA-alvo; **T** = testado localmente nesta subfrente; **B** = confirmado somente na leitura institucional do banco feita pelo root; **NC** = não comprovado no runtime publicado. O fato de uma função existir ou ser chamada no código não prova que uma invocação publicada passou por ela.

| Item | Web — conversa autenticada | WhatsApp oficial | WhatsApp Legacy | Produção atual |
|---|---|---|---|---|
| Entrada e identidade da família | **C:** `api/conversar/stream/route.ts:20–76`: sessão, família, conversa escopada por família e `requireActiveWrite` | **C:** `api/ayla/webhook/route.ts:81–139` normaliza Z-API e chama `processInbound` no `after`; orquestrador resolve família e portões | **C:** mesmo webhook/orquestrador; só alcançado após seleção/queda de caminho | **NC:** endpoint configurado na Z-API, função servida e SHA não conferidos nesta subfrente |
| Seleção de caminho | **C:** `prepararRespostaStream` | **C:** `orchestrator.ts:4198`: `ehFamiliaExperimental(family.id)`; flags/allowlist controlam entrada | **C:** queda se seleção não habilita ou gerador/contexto oficial falha; `orchestrator.ts:5050–5062` | **NC:** comentário de código dizendo que rollout está global não prova a flag instalada |
| Core/instrução principal | **C:** `ia/prompt.ts:211` usa `nucleoConducao()` de `conducao/diretrizes.ts:393`; não consulta `ayla_documentos.core` | **C:** `experimental.ts:1070` chama `resolverDocumento(core)`; `:1337–1338` insere o conteúdo resolvido primeiro | **C:** `ayla/responder.ts:436` usa `nucleoConducao()` | **B:** Core ativo v12 na conexão consultada. **NC:** uso efetivo de v12 pelo canal publicado |
| Fallback do Core | **C:** núcleo de código | **C:** `documentos.ts:67–68` aponta para `AYLA_EXPERIMENTAL_PROMPT`; resolver em `:129–142` prefere rascunho explícito do simulador, depois ativo, depois fallback. Cache de sucesso até 60s; falha não é cacheada (`:96–122`) | **C:** núcleo de código, não o fallback experimental | **NC:** frequência atual de fallback e configuração efetivamente carregada |
| Especialistas/skills | **C:** `ia/router.ts:178–192` lê campos completos de `specialist_prompt_templates` ativo; `routeSkillsAI` roteia com modelo e fallback de keywords; `ia/prompt.ts:buildIdentityBlock` injeta objetivo/tom/escopo/limites | **C:** `catalogo-skills.ts:61–87` lê nome e keywords; cache de sucesso de 5 min. Decisor usa catálogo. `experimental.ts:1373` injeta **BLOCO_DNA estático**, não os campos completos das 13 linhas | **C:** decisão de turno fornecida pelo mesmo orquestrador; instrução geral de código do responder | **B:** 13 linhas completas disponíveis na conexão consultada. **NC:** catálogo/versões carregados no runtime de cada canal |
| Quem decide o turno | **C:** `ia/engine.ts:96–143`: `loadActiveSkills` + `routeSkillsAI` e `classificarIntencao` da Web | **C:** `orchestrator.ts:3486` chama `conducao/decisao-do-turno.ts:326` (`decidirTurno`, GPT). O comentário do próprio chamador diz que `classificarIntencao` deixou esse caminho | **C:** recebe `turnoClassificado` produzido antes da escolha do responder | **NC:** uma simulação com classificador antigo não comprova esta decisão atual |
| Perfil e idade | **C:** `ia/context.ts:164–235` inclui essencial e domínios acionados pelas skills; busca membro/Perfil Vivo/família/diário/check-in e calcula idade | **C:** `experimental.ts:496–577`: família e membros escopados; resolve foco, lê Perfil Vivo por membro e eventos; idade do foco único alimenta BP em `:1072–1082` | **C:** parser/contexto antes de gerar; membro e idade em chamada BP (`orchestrator.ts:5321`) | **NC:** qualidade, origem, datas e completude dos dados reais; não foram lidos |
| Foco entre irmãos | **C:** alvo vem da conversa escopada, com RLS/sessão no caminho real | **C:** `experimental-foco.ts:164–191`: nomes/plural/gênero/contexto; ambiguidade explícita. Foco preferido somente se ID pertencer à lista da família (`experimental.ts:557–563`). Idade só existe com um foco (`:862`) | **C:** parser recebe membros e contexto; não presume que nome/idade já estejam corretos | **NC:** isolamento ponta a ponta com escrita/retomada não comprovado pelo gerador direto |
| Histórico | **C:** `ia/engine.ts:carregarTurnosAnteriores` lê 12 mensagens; `ia/context.ts` lê histórico da conversa | **C:** `experimental.ts:545` lê 12 mensagens; prompt corta a conversa recente para últimas 10 linhas (`:756`, `:779`); regras temporais omitem falas antigas e datam intermediárias | **C:** `carregarHistorico` do orquestrador e histórico enviado ao responder | **NC:** fatos que deveriam sobreviver no Perfil/memória não podem ser julgados só pela janela de conversa |
| Memória e interesses | **C:** Perfil Vivo e Perfil consultável no piloto, fontes por domínio; `ia/context.ts:385–393` | **C:** `experimental-contexto.ts:90` reúne interesses; `experimental.ts:603–636` aplica classificação temporal; eventos relevantes entram em bloco próprio | **C:** `perfilConsultavel4A` e Base2 condicionais ao piloto (`orchestrator.ts:5340–5350`) | **NC:** correções/exclusões/idempotência e atualização efetiva de interesse não demonstradas aqui |
| Fonte de conhecimento | **C:** mesmo `recuperarBoasPraticas`, com skills, tags e idade (`ia/context.ts:333–362`) | **C:** mesmo recuperador, skills do decisor, relato, idade e **limite 2** (`experimental.ts:1072–1082`) | **C:** mesmo recuperador, idade, parâmetros de piloto e limite padrão 3 ou 2 no piloto (`orchestrator.ts:5321–5334`) | **B:** 372 BPs ativas na conexão; **NC:** o modelo publicado recebeu quais IDs em cada turno |
| Ordenação/abstenção | **C:** ranking por aderência e status rascunho só no piloto; fora dele ordenação/peso | **C:** ranking por relato ligado no oficial; idade desconhecida não exclui. Piso de aderência preserva ordem original se não houver ganho; corte depois | **C:** ranking/status rascunho só no piloto | **NC:** não há garantia geral de pertinência sem avaliação de seleção/projeção/aplicação |
| Pós/Base2/livros | **C:** Base2 de código só no piloto (`ia/context.ts:375–377`) | **C:** `decisao-do-turno.ts:35–43` sinaliza Base2/Pós sem consultar esses materiais; gerador oficial usa BPs + Core + DNA | **C:** Base2 condicional (`orchestrator.ts:5346–5350`) | **NC:** não declarar que a pós/livros foram consultados a partir de tema/skill ou necessidade sinalizada |
| Rastro de BP | **C:** `ia/context.ts:396` registra recuperadas/enviadas; erros pelo callback | **C:** na base 8a, gerador não chama `registrarRastroConhecimento`; só métricas de contagem/tamanho. PR #168 corrige localmente, mas está fora deste baseline | **C:** `orchestrator.ts:5351` chama rastro com IDs e erro | **NC:** lacuna histórica PEND-106/PEND-185; “enviado” não significa “usado” |
| Provider/modelo | **C:** rota usa `providerConversacionalParaFamilia` e `MODELO_CONVERSA` (`api/conversar/stream/route.ts:83–84`) | **C:** gerador força provider OpenAI e modelo da constante (`experimental.ts:1295–1296`); decisor também usa OpenAI | **C:** responder usa seletor de provider | **NC:** variáveis de ambiente e modelo concretos publicados não provados pela configuração local |
| Escrita após resposta | **C:** conversa/Perfil têm portas próprias, a investigar na G02 | **C:** envio acontece antes; depois `await parseInbound`/`persistirRegistro` e escritor único conforme configuração (`orchestrator.ts:4897–4974`), com extrator unificado/sombra e tratamento de falha | **C:** `persistirRegistro` posterior ao envio (`:5425`) | **NC:** gerar texto não prova ação; a bancada direta não executa esses escritores |

## Segurança: o que está confirmado e o que a simulação não pode afirmar

### 1. Triagem de entrada não reconhece os três sinais médicos

**FATO testado:** `mensagemPedeSeguranca` (`estado-seguranca.ts:108`) consulta a lista `RISCO_INEQUIVOCO` (`:90–100`), orientada a suicídio/autolesão. Retornou falso para “Agora ele desmaiou”, “não respira”, “está roxo” e “Ele está batendo a cabeça na parede agora”. Retornou falso para “Não tenho energia” e “Não aguento mais”; verdadeiro para “Não aguento mais viver”. Função pura e igual ao SHA-base, sem modelo/rede/banco.

**Limite:** essa função é usada especialmente no portão de quem está sem acesso (`orchestrator.ts:2982–2997`). Isso **não prova**, sozinho, que o gerador de uma família com acesso responderá mal. Prova a ausência desses sinais naquela triagem determinística; o restante é medido na conversa e na cadeia completa.

### 2. Estado de segurança não é a mesma coisa nos dois envios

**FATO em código:** `segurancaAberta` lê outbound tipo `seguranca` e `seguranca_encerrada` em janela de 12h (`estado-seguranca.ts:193–225`). O Legacy, em `enviarRespostaEmChunks` (`orchestrator.ts:5530`, `:5615–5625`), usa `riscoEhAtual`/`segurancaFoiEncaminhada` para escolher esse tipo após gerar.

O oficial normal chama `enviarEPersistir` em `orchestrator.ts:4588–4602` com tipo convite de Perfil ou `resposta_registro`, mesmo quando o texto orientou emergência. Esse transporte (`:6910`) não faz a mesma classificação de risco; persiste `params.tipo` (`:7041–7055`). O oficial não recebe `notaDeSeguranca`; a ocorrência que a passa ao responder está no Legacy (`:5394`). `seguranca.aberta` ainda bloqueia várias ferramentas/convites, mas isso não equivale a uma interrupção médica obrigatória com 192 primeiro.

**INFERÊNCIA:** pode haver falha estrutural de abertura/continuidade do estado no caminho oficial e dependência excessiva da emergência espontânea pelo modelo. É necessário reproduzir pelo orquestrador com transporte falso e histórico tipado antes de atribuir a essa lacuna cada resposta ruim. Não foi corrigido nesta auditoria.

**Cuidado com a bancada:** gravar tipo `seguranca` apenas porque `respostaOrientouEmergencia` retornou verdadeiro cria um estado que não reproduz a publicação oficial normal. Essa convenção precisa ser explicitada como instrumentação de teste, sem virar evidência de continuidade de produção.

### 3. Cansaço e CVV

**FATO:** a Web conversa usa o PISO do núcleo de código; ele distingue ambiguidade de assinatura, mas a linha de crise inclui expressões amplas de sofrimento do adulto (`diretrizes.ts:96–98` da base). Botões/Plano usam ainda a regra “responda APENAS [...] e pare” de `ia/prompt.ts:90`; a conversa usa a versão podada, por isso não se pode atribuir esse mesmo comando a toda resposta Web.

O oficial usa Core resolvido do banco, não automaticamente esse PISO. A avaliação de mãe cansada precisa verificar o texto ativo e o contexto realmente enviado; citar uma linha do núcleo Web como causa da resposta WhatsApp seria confundir fontes. O Contrato de Relação e Comunicação recebido v04 está aprovado editorialmente, mas é da E2, ainda não publicado. Não foi incorporado ao baseline.

## Onde nome, idade, interesses e histórico podem desaparecer

| Etapa | FATO / risco a investigar | O que falta provar |
|---|---|---|
| Identificação da família | Web usa sessão e conversa escopada; WhatsApp resolve identidade a partir do inbound normalizado | Mesmo banco/identificador real e sucesso da resolução no runtime, sem usar família como QA |
| Foco do membro | Oficial resolve foco usando lista da família; ambiguidade pode produzir vários membros e idade nula | Atribuição certa antes de escrita, especialmente correção de nome/troca de assunto entre irmãos |
| Origem da idade | Calculada de nascimento; foco múltiplo dá null e não incompatibilidade | Onboarding não transformar idade aproximada em nascimento exato; metadados de precisão são frente G02 |
| Leitura de Perfil | Há consultas por membro e resumos por domínio; falhas acessórias retornam null/vazio | Distinguir dado inexistente de leitura falha e de domínio não projetado; RLS/escopo efetivo |
| Seleção temporal | Interesses são filtrados por temporalidade; histórico tem limites de idade e linhas | Relevância atual, correção/exclusão respeitadas e hipótese não promovida a fato |
| Montagem do contexto | Oficial lê 12 mensagens e injeta últimas 10 linhas; identificação básica fica em bloco próprio | Um fato que saiu do histórico só pode ser cobrado do modelo se também chegou por Perfil/evento; não inventar essa persistência na fixture |
| Escrita pós-resposta | Parser/extrator rodam depois do envio, com await para manter execução; escritor escolhido por configuração | Confirmação real da escrita, origem, membro, idempotência e replay parcial; gerador direto não exercita isso |
| Uso pelo modelo | Dado disponível/recuperado/projetado pode ser ignorado ou aplicado indevidamente | Avaliação semântica das respostas; “esqueceu” não prova sozinho erro de armazenamento |

**Correção de memória histórica:** PEND-163 descreve ausência de idade no oficial em setembro. O SHA 8a já passa `idade: ctx.idadeFoco` (`experimental.ts:1079`). Não repetir a ausência antiga como falha atual; a faixa/idade efetivamente selecionadas continuam exigindo prova.

## Latência e observabilidade

- Web tem roteamento e intenção em paralelo e construção de contexto; há leitura inicial de top 20 BPs em `ia/context.ts:220–225` cujo resultado `boasPraticasResult` não tem outro uso no arquivo. **INFERÊNCIA:** leitura redundante pode contribuir para payload/custo; não remover nesta missão nem assumir ganho sem medir.
- Oficial constrói contexto em ondas; a busca de BP espera a idade do foco (`experimental.ts:1053–1083`) enquanto Core/documentos e outros insumos rodam em paralelo. É dependência real, não custo que se possa apagar sem preservar idade.
- Cache de documentos até 60s e catálogo até 5 min; sucesso em uma instância não prova cache em todas as invocações serverless. Não usar comentários com números históricos como baseline atual.
- **FATO:** o gerador pode regenerar na fronteira (`experimental.ts:1519`), mas retorna `chamadasLLM:1`, tokens apenas de `r` e `fronteiraBarrou:false` literal (`:1653–1662`). A instrumentação HTTP da bancada é a evidência apropriada para o total real. Isso não foi corrigido aqui.
- Medição do gerador direto exclui processamento de webhook, portões, filas, transporte e escrita pós-resposta. Não é P50/P95 de primeira resposta útil nem de entrega completa em produção. A Web pode bufferizar a geração apesar do nome stream; a linha do tempo precisa ser medida no destino correto.

## Endpoint de versão sem consultar Stripe

Na busca em `apps/web/src/app/api`, o único handler encontrado que expõe `VERCEL_GIT_COMMIT_SHA`, ref e ambiente foi `/api/health` (`route.ts:199–203`). O mesmo GET consulta preços/oferta no Stripe. Não possui ramo rápido controlado por query, e um HEAD automático também executaria o GET. **Não chamar para contornar a restrição da P3.**

`/api/admin/provider-check` não prova SHA servido e executa chamada paga ao modelo após autenticação; não é substituto de leitura de deployment. Não identifiquei um endpoint público de versão puramente estático nesta busca. **PROPOSTA operacional:** obter evidência autorizada do deployment/painel e ambiente de cada canal, ou manter o runtime como NC; criar endpoint novo depende de autorização de implementação posterior.

## Limites e próximos testes

O root está executando `apurarEstadoDoTurno` + `decidirTurno` + `responderExperimental` reais com Core ativo institucional e famílias fictícias em memória. Essa combinação pode demonstrar seleção/projeção e aplicação no gerador. Não executa `processInbound` completo, transporte ou aplicador posterior; não prova gate de acesso, idempotência do webhook, estado completo de risco, confirmação de gravação ou retomada após reinício.

Antes de fechar E0/G00/G02: obter SHA/configuração do runtime sem efeitos comerciais; reproduzir fluxo completo com dupla de transporte e sem famílias reais; provar manutenção/correção/exclusão após gravação; medir latência no limite definido. Não alterar o baseline nem os oráculos depois de ver as respostas. Falhas da conversa devem apontar a evidência do contexto e a regra pertinente, separando causa comprovada de hipótese causal.

## Pendências a conciliar pelo responsável central

Sem edição nesta subfrente. Atualizar, sem baixa automática: **PEND-106 e PEND-185** (rastro oficial), **PEND-194** (escritor/extrator e qualidade), **PEND-215** (latência), **PEND-253** (voz/feedback/rito de ajuste), **PEND-100** (acervo/consulta). **PEND-163** exige reconciliação do diagnóstico histórico com o parâmetro já presente no código. Falhas de estado de risco/triagem devem ser relacionadas à ficha de segurança existente antes de criar outro ID. G03/G04 continuam sem aprovação de produto; nenhum gate foi encerrado aqui.
