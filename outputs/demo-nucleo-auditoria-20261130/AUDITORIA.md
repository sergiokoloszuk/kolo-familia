# Demo integrada ao núcleo do Plano — auditoria somente leitura

30/11/2026. Base indicada pelo integrador: HEAD `23a9fe34`, worktree `release-ludico-plano-familia`. Leituras ocorreram com outras frentes trabalhando; caminhos/linhas são evidência do arquivo observado, não congelamento dos trabalhos posteriores do integrador. Nenhum código funcional, ambiente, banco, modelo ou Git foi alterado por esta auditoria. Arquivo criado somente nesta pasta autorizada.

Veredito: **PASSOU COM RESSALVAS** para o mapa estático e proposta mínima. **BLOQUEADO** para afirmar Demo completa com 13 templates modernos, pacote78 aprovado, voz homologada ou produção validada. Preview vazio não prova falta de uso do acervo em produção.

## FATO — conflitos e donos

- `lib/plano-v51/gerador.ts`, rota/UI da Demo nesta integração: integrador root.
- `lib/demo/{servico,regras,http,previa,sugestoes}.ts` da frente `landing-previa-otp-20261127`: owner da landing/OTP. Não copiar integralmente, pois há isolamento, OTP, resumo e contratos diferentes do checkout atual.
- `lib/ia/{context,prompt,router}.ts`, `lib/conducao/diretrizes.ts`, detector de brincadeira e guardas: compartilhados com Plano, Web e WhatsApp; mudanças das frentes de voz/memória/segurança devem ser conciliadas por hunk. Não restaurar arquivos inteiros de outra frente.
- Curadoria/Karina: aprovação editorial, identidades de BP/K-ID, 13º template e Respiro. Preparação SQL ou JSON não transfere essa propriedade ao integrador.
- Core do banco e conteúdo compartilhado não devem ser alterados para resolver a rota de Preview.

## FATO — caminhos reais

### Plano Web V5.1

`plano-v51/servico.ts:iniciarPlano` → `gerador.ts:gerarParaPlano` → `engine.ts:montarContextoDeSecoes` → `loadActiveSkills` + `routeSkillsAI` + `buildContext` → `assemblePrompt` → `buildSystemTextConversa` → `nucleoConducao()` → `gerarConversacional`.

No modo conversa, o gerador usa `loadActiveSkills` + `selecionarSkillsParaConversa` sem classificador adicional; `buildContext` continua carregando contexto familiar. O histórico explicitamente fornecido substitui o histórico do contexto. A disponibilidade adulta é reconstruída com as falas do adulto, e a restrição chega ao system.

**O Plano não resolve o Core do Admin.** A identidade e a voz vêm do código em `conducao/diretrizes.ts`. O system do gerador inclui o núcleo, o formato V5.1 ou regra de conversa, contexto de plano e restrição de energia. O provider transmite o system sem acrescentar regras da Ayla. Portanto o caminho até o modelo está rastreado; obediência e qualidade da resposta não foram medidas nesta auditoria.

Risco atual é tratado antes de contexto/modelo por `encaminhamentoRiscoAtual` e `perguntaSobreEmergenciaAtual`. Depois da geração há `fronteiraAtravessada`, `validateAntiCopy` e parser de conteúdo. Uso é registrado inclusive quando a resposta é rejeitada.

### Demo atual deste checkout

`/api/demo/*` → `demo/http.ts` → `demo/servico.ts` → resolve `core` e `demonstracao` em `ayla_documentos` → `montarSystemDemonstracao` → provider. Não chama gerador do Plano e não recupera BPs/skills. `simularNoAdmin` pode usar rascunho de demonstração. Documento vazio retorna indisponibilidade. Nenhuma dessas condições foi verificada no banco nesta auditoria.

### Fonte da outra frente da landing

Há UI em `apps/web/src/app/(preview)/nova-home/demonstracao/{page,demonstracao}.tsx`, helpers `demo/previa.ts` e `demo/sugestoes.ts`. Essa UI tem cadastro fictício, código simulado, conversa por texto, resumo na tela e contratação bloqueada. Seu `demo/servico.ts` recupera skills/BPs, usa `nucleoConducao` e gera JSON com sugestões, mas continua sendo percurso próprio da Demo, sem reaproveitar `gerarParaPlano`. Também não encontrei `logarUsoApi` nesse serviço.

`demo/previa.ts` restringe branch, ambiente e host exatos. `demo/http.ts` da fonte exige projeto Preview `bufljbmabfknzynvgoti`, conta QA confirmada, cargo ativo e sessão específica; transporte WhatsApp real é bloqueado. Isso é reutilizável como padrão e contrato, mas não basta copiar o nome da branch antiga para a integração nova.

## FATO — Admin → recuperação → injeção → aplicação

| Item | Cadastro/controle existente | Recuperação e injeção efetivas do Plano | Aplicação comprovada nesta auditoria |
|---|---|---|---|
| Voz e escopo Core | `/admin/documentos`, tabela `ayla_documentos`; chaves core/trial/plano/cartoes_visuais/fontes_confiaveis/demonstracao | Plano usa `nucleoConducao` do código, não documento Core. Demo atual usa CoreDB e demonstracao. Documento cadastrado/ativo não implica consumidor | Somente caminho estático; nenhuma resposta nova ou estado atual de produção avaliado |
| Skills | `/admin/skills`; `specialist_prompt_templates`, ativo, objective/tone/scope/limits, campos/tags/keywords | `loadActiveSkills`; roteador; `buildIdentityBlock` injeta lentes em SYSTEM | Injeção rastreável. Uso pelo modelo não observável pela existência do bloco |
| BPs | `/admin/boas-praticas`; `boas_praticas`; status, faixas, texto e metadados | `recuperarBoasPraticas` por skills/tags/idade; top3, ou top2 e rascunhos somente no piloto autorizado; `blocoBoasPraticas` entra no contexto USER do Plano | IDs recuperados/enviados podem ser registrados. Rastro declara `uso_efetivo: nao_observavel` |
| Crença adulta | Campo `crencas_adulto` nas BPs; editor Admin atual não expõe esse campo entre os editáveis encontrados | Recuperador projeta `crenca_adulto` da BP selecionada e bloco inclui instrução interna | Não afirmar todas as crenças recebidas injetadas. Ranking não seleciona pelo campo de crença |
| Crenças infantis/adolescentes | 141 entradas locais e auditoria anterior, sem incorporação aprovada | Não há contrato tipado correspondente no retorno atual do recuperador | Não transportar para `crencas_adulto`; não criar acervo paralelo |
| Brincadeiras/atividades | Campo `atividades_praticas` nas BPs; não exposto pelo editor de BP atual entre os campos encontrados; diretriz de qualidade e detector de pedido em código | Recuperador → bloco `ATIVIDADES`; `prompt.ts` acrescenta diretriz/mecânicas em pedidos explícitos; contexto depende das BPs existentes | BPs vazias no Preview não provam ausência de atividades no acervo de produção |
| Perfil/continuidade | `family_profiles`, `membros_atipicos`, `perfil_vivo_membro`, `perfil_vivo_familia`, diários e check-ins | `buildContext` lê essas tabelas; perfil consultável/BASE2 condicionados ao piloto | Demo deve usar só relato fictício. Conta QA não pode virar contexto familiar implícito |
| Respiro da Mãe | Material rascunho e dependência da frente de bem-estar; sem fonte aprovada localizada nesta missão | Não há chave Respiro em `CHAVES_DOCUMENTO` nem injeção de módulo Respiro identificada no Plano | Não ligar. A palavra comum “respiro” de diagramação não representa o produto Respiro |
| Custos | `/admin/uso-api`, `api_calls`, snapshots do provider e `billing/prices.ts` | `gerador.ts` chama `logarUsoApi` por geração/rejeição; modelo retorna tokens reais | Persistência atual não consultada. Registro não equivale a preço atual do provider nem limite monetário |
| Segurança | Guardas de acesso, projeto/branch Preview, membros/família, risco atual, fronteira clínica e anticópia | Risco antes de contexto/modelo; fronteira e anticópia antes da apresentação; Demo não precisa carregar WA/Stripe | Código rastreado, sem novo teste operacional |
| Avaliação | Feedback geral `feedbacks`; Plano V5.1 `secoes.feedback` com nota/comentário; registro de tentativa/conquista separado | Nota da orientação é domínio do Plano; não entra automaticamente no prompt como êxito | Não confundir nota da família, juiz por IA, tentativa e conquista |

Observação do Admin: `documentos/[chave]/page.tsx` contém aviso genérico para documentos não-Core ainda não usados. O consumidor de `demonstracao` já existe, portanto o aviso não substitui rastreamento de chamada. Não foi corrigido nesta auditoria.

## FATO — voz aprovada e fontes

`C:/Users/karin/Downloads/pacote-comunicacao-v04/LEIA-ME.md` registra aprovação do texto do Contrato de Relação e Comunicação em 26/11; a condução v04 continua rascunho não aprovado. O cabeçalho histórico do pacote não desfaz a aprovação específica registrada no LEIA-ME; aplicação ao banco/produção é etapa separada.

O Contrato §4 aparece literalmente como `VOZ` em `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/diretrizes.ts:285`. Hash SHA256 do arquivo fonte observado: `9ca33a6635deec146ec85bb42e25ff6784a52d46abd316b59fa5e0a148b93dbd`. A mesma fonte tem `REGRA_CRENCAS` e `comRegraCrencas`. O checkout auditado ainda possuía `VOZ` iniciado por “Como você conversa”; portanto chamar o gerador atual não garante sozinho o Contrato aprovado integral.

Essa fonte alterou outros blocos de condução e segurança. O menor patch editorial é conciliar o contrato e retirar as regras concorrentes específicas, preservando o owner e os guardas atuais; copiar o arquivo inteiro pode regredir segurança e outras frentes. A auditoria de voz da frente dashboard registra correções posteriores de abertura, energia e pedidos lúdicos; seus testes de contrato não homologam voz nem segurança clínica.

## FATO — catálogo13 e pacote78

Catálogo histórico real localizado em:

`C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/data/import/pacote-ayla-v01/CATALOGO-SNAPSHOT.json`

SHA256 conferido nesta auditoria: `450800f6151bfce6b63f822a5f7e78ebb76309bd76be348e9dad19235394b179`.

13 nomes: emocional, rotina, meu_bem_estar, sensorial, comunicacao, sono, motor, autonomia, foco, socializacao, imitacao, aprendizado, nutricional. **O arquivo tem apenas name e routing_keywords.** Não contém UUIDs nem os treze templates completos atuais. Não é exportação completa de runtime.

Na frente dashboard, `outputs/ayla-conhecimento-minimo-20261129/SKILLS-12-PREVIEW-PROPOSTA-UPSERT.json` reúne 12 templates a partir dos YAMLs canônicos, com proveniência por campo. Hash registrado no manifesto: `d8e9225c2a479480249e59d34ffdda81de8084496ae486f2f05bbb7fae96d03a`. `meu_bem_estar` completo não foi localizado; o pacote declara 12≠13 e não foi aplicado segundo o manifesto. Os sete templates históricos de `0003_seed.sql` são explicitamente provisórios e insuficientes; não usá-los como catálogo moderno.

Fontes locais do pacote78 na mesma pasta histórica do catálogo:

| Arquivo | SHA256 registrado na auditoria anterior |
|---|---|
| PACOTE-RECEBIDO.json, 78 unidades | `5ba282bf45c242026618ac3a355d15f0db9c4c55de941e849984d1658486f410` |
| MAPEAMENTO-78.json | `1eeee0823ab3671fc8f759ef75a28f6702406e973d17aa33ce4bd7f952daedb4` |
| BASELINE-BPS.json, 372 linhas históricas | `2527f1306110180492c5e47f1e68e0f35e614d8d0eefdf90ea3a608c2dcb4f85` |
| CANDIDATA-BPS.json | `dda7592a6a5f66df7a3ea6ffe036c57c9a529e4f05a8379a582092b09126eecd` |

Fonte de estado: `dashboard-demo-20261201/outputs/conhecimento-prontidao-20261128/PRONTIDAO-CONHECIMENTO.md` e `outputs/ayla-conhecimento-minimo-20261129/{MANIFESTO,MANIFESTO-IMPORT-PREVIEW,PRONTO-PARA-REVISAO-IMPORT}.json/.md`.

- 23 unidades enriquecem 12 BPs; 36 unidades propõem 18 novas BPs; 16 cobertas; três não incorporar no mapa antigo.
- K-SEG-01 a K-SEG-07 e K-EVO-03 misto continuam retidos. N17/N18 bloqueadas integralmente. As demais 28 linhas só passam pelo filtro de retenção; isso não significa aprovação editorial.
- As 18 novas têm peso100 incompatível com CHECK0..1. Faixas numéricas derivadas não estão homologadas; não normalizar ou fabricar faixa.
- 35 de39 de-paras v04 sem UUID comprovado no snapshot. K-CONV-10/11 e K-EST-26/28 citados no v04 não localizados entre os78; não inventar identidade.
- O pacote mínimo de quatro BPs/12templates é proposta de Preview, não acervo atual completo, não aprovação das141crenças e não prova de uso em produção.

## FATO — custo, limites e regeneração

Plano: OpenAI + `MODELO_CONVERSA.openai`; default do código `gpt-5.6-luna`, substituível por configuração existente. Conversa2048 e conteúdo6000 de teto, raciocínio low. `routeSkillsAI` do conteúdo pode chamar Anthropic leve e principal com fallback; esse custo não aparece no uso da geração e o próprio metadado declara `geracao_apenas_roteador_legado_nao_incluido`. Não se consultou o modelo efetivamente configurado.

O gerador não regenera automaticamente por fronteira/anticópia/formato: registra e rejeita. Cada chamada recebe `chamada_id`; nova regeneração feita pelo caller gera novo uso. `logarUsoApi` é best effort: falha registra `billing_nao_gravou`, mas não aborta a resposta. Falha de provider sem usage registra custo desconhecido, sem afirmar zero. `prices.ts` retorna0 para modelo desconhecido; isso deve aparecer como estimativa indisponível, não gratuidade.

Tabela local: default GPT0.249USD/M entrada e1.199USD/M saída, documentados como derivação de fatura histórica; não é verificação de preço atual. Cache não é descontado pela função de custo. Não se navegou para preço, pois a missão é código local sem chamadas externas; nenhum número desta auditoria deve ser usado como orçamento vigente confirmado.

**Isolamento do logger:** `logarUsoApi` usa o cliente de auditoria injetado, mas `logEvent` cria o cliente global por `NEXT_PUBLIC_SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`. `registrarRastroConhecimento` e erros do gerador chamam esse logger. Injetar somente db/auditoria QA não prova isolamento de todos os efeitos. Antes de qualquer execução Preview, conferir o projeto global ou permitir logger seguro pelo contrato interno; não alterar o logger compartilhado silenciosamente. Esta auditoria leu apenas os nomes no código, sem ler valores de ambiente.

Demo existente:20min,30turnos,1500caracteres; reserva turno antes do modelo na tabela `demonstracoes_ayla`, com CAS por contagem. Turno perdido por modelo indisponível permanece consumido. Os limites de tempo/turnos não são um teto monetário. A implementação Preview deve preservar reserva/idempotência persistentes se aceitar chamadas pagas concorrentes; Map ou estado do navegador não substituem esse contrato.

## INFERÊNCIA — causa raiz da integração ausente

A UI faltante não é a única lacuna: religar só a tela colocaria uma Demo com CoreDB/condução próprios ao lado do Plano com núcleo de código. Copiar a Demo mais nova da outra frente aproximaria a voz e o conhecimento, mas manteria geração/custo/guardas em percursos diferentes. Forçar uma família QA a passar por `buildContext` faria a identidade de teste parecer família de domínio, com risco de contexto indevido e FKs de auditoria.

## PROPOSTA — menor patch reviewável

1. Restaurar apenas UI da rota `/nova-home/demonstracao`, com linguagem clara de Preview, conversas fictícias e links/contratação sem efeito real. O componente atual da outra frente é ponto de partida, com adaptação do endpoint.
2. Endpoint/serviço Preview dedicado, com ambiente+branch+host+autenticação QA+origem+projeto aprovados e limites reais. Preservar20min/30turnos/1500chars e a reserva antes do custo. Não acionar as rotas/transportes de WA, signup ou Stripe.
3. Acrescentar contrato opcional e interno `contextoPronto` ao gerador do Plano, como já existe no engine de seções; default mantém o comportamento familiar. Esse contrato não vem do corpo HTTP. O adaptador monta `ContextoSkillResposta` somente das falas fictícias e fontes curadas disponíveis, sem consultas às tabelas familiares. Reusar `selecionarSkillsParaConversa`, `recuperarBoasPraticas`, `assemblePrompt` e validadores; nenhum RAG/personalidade novos.
4. Telemetria da Demo sem family FK fictícia: family_account_id nulo, IDs de sessão/turno/chamada em meta, feature/origem próprias, tokens retornados, rejeição e motivo. Cada regeneração deve ser outra chamada registrada. Contexto vazio/indisponível distinguido de conhecimento consultado. A adaptação não pode contornar os guardas do Plano.
5. Conciliar voz aprovada em código com seu owner, sem CoreDB; registrar qual contrato/hash chega ao modelo. Não incluir rascunho de condução nem Respiro. Guardar o público/sujeito da crença e a distinção oferta≠aceite≠tentativa≠conquista.
6. Caso fonte moderna disponível seja12, apresentar e registrar12; caso não haja fonte autorizada suficiente, bloquear esse requisito visivelmente. Não completar13com seed, modelo genérico ou invenção. Não importar pacote78 no escopo da UI.

Provas mínimas propostas: captura de payload de modelo falso passando pelo gerador real; nenhuma consulta familiar com contexto pronto; contrato aprovado no system; BP real selecionada e enviada sem inventar origem; cansaço/recusa/idade incerta/múltiplas crianças; risco antes de modelo; anticópia/fronteira; custos de rejeição/regeneração; concorrência/limites; rota bloqueada fora do Preview; nenhuma chamada WA/Stripe. Depois, smoke humano autorizado com conversa fictícia no Preview. Essas provas não foram executadas nesta auditoria.

## Fechamento operacional

- Arquivo alterado: somente este relatório em outputs/demo-nucleo-auditoria-20261130/.
- Testes, build, banco, modelo, produção, deploy, health e env: não executados/consultados por escopo de leitura.
- Nenhuma alteração de persistência, concorrência, infraestrutura, segurança ou rollback operacional; a proposta exige validação do integrador.
- PEND-259 e PEND-100 consultadas, permanecem abertas; nenhuma criada, atualizada ou concluída por este subagente. O integrador deve vincular as lacunas às fichas corretas preservando o protocolo de reconciliação.
- Nenhum commit/push/deploy. Rollback deste artefato é restrito ao relatório; não há dado ou código funcional a restaurar.
