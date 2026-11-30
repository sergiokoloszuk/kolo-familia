# Ayla × Biblioteca — revisão coordenada B

23/11/2026. **PASSOU COM RESSALVAS a compatibilidade conceitual; BLOQUEADA a integração compartilhada sem reconciliação dos contratos.** Essa restrição refere-se à implementação dos novos contratos Experience; as correções críticas já autorizadas e sua integração seguem em paralelo. O fluxo existente deve ser preservado. “Inteligência de Descoberta” pode qualificar seleção, investigação e composição sem criar outro Core, classificador, recuperador ou memória.

Escopo: investigação somente leitura, com um documento novo. Foram lidos o pedido da usuária `17c037eb-324b-419b-9482-d3f57068ed16/Texto colado.txt` e o alinhamento anterior `e6c17e5d-ce84-48e2-a7ce-50fc7ea5d1b4/Texto colado.txt`. Exemplos abaixo são ficcionais e propostas de avaliação, não aconselhamento clínico validado.

**Produção confirmada nesta revisão: nenhum componente.** “Existe” abaixo significa código/documento local conferido. Não houve API/modelo, banco, env, histórico, Perfil, export ou áudio real. Nenhum código, contrato compartilhado, skill, referência, status editorial, PEND ou arquivo da Biblioteca foi alterado.

## 1. Bases consultadas e estado real dos três conceitos

Prefixos de caminho usados nas evidências:

- **Ayla:** `C:/Users/karin/.codex/worktrees/ayla-conversa-manual-20261123/Kolo Família/`.
- **KBC:** `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/`.

O HEAD local Ayla consultado é `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, com alterações locais da missão; não descreve sozinho o conteúdo nem produção. A consulta opcional de HEAD do outro checkout recebeu Permission denied; não houve tentativa de contornar essa restrição. Arquivos KBC explicitamente autorizados puderam ser lidos. Seus hashes, e não uma suposição sobre branch remota ou deploy, delimitam a fotografia ao final.

| Conceito | Evidência efetivamente localizada | Veredito |
|---|---|---|
| `ExperienceCandidate` | **KBC** `docs/analises/KBC-CATALOGO-OPORTUNIDADES-EXPERIENCIA-AYLA-2026-11-23.md:735–754`, bloco text dentro de “desenho futuro”. | **Proposta documental**, não tipo executável. Campos: id/version/state, familyNeed, knowledgeUnitIds, skillIds/themes, profileRequirements, eligibleFormats, personalizationRules, exclusions, persistencePolicy, continuationPolicy, qualityRubric, evaluationCaseIds, productTargets. |
| `ExperienceRun` | Mesmo documento :756–771. | **Proposta documental**. Candidate@version, memberId no produto, versões de knowledge/retriever/behavior/profile/model, categorias de fatos usadas, presentation/artifactRef, consentState, attemptState/outcome, evidence/evaluation. Não comprova writer, leitura ou estado persistido. |
| `ExperiencePresentation` | Nome não localizado nas buscas em `KBC/apps/web/src/lib`, `KBC/docs/analises` ou nos três diretórios Ayla `apps/web/src`, `packages` e `docs/analises`. O catálogo :797–811 descreve **payload Web futuro**, sem esse tipo nominal. | **Contrato citado pelo novo pedido, proposta ainda não verificada nesta fotografia**. Não declarar inexistência global; solicitar ao coordenador Biblioteca o arquivo/versão atual se estiver em outro caminho/checkout ou ainda em elaboração. |
| Contratos KBC executáveis | **KBC** `apps/web/src/lib/biblioteca/contratos.ts:1–6,52–124`. FontePortatil, UnidadePortatil, PublicacaoProduto, SkillCandidataPortatil, PacoteBiblioteca e helpers de validação/uso/erro. | Módulo puro local e isolado. Busca por importação encontrou o teste `contratos.test.ts:11`; não localizou consumidor Admin/Ayla/recuperador no src desse checkout. Não foi executado/importado nesta revisão. |

O plano KBC declara “PLANO PROPOSTO · KBC-G0 PARCIAL · SEM INTEGRAÇÃO” (:7), contrato puro sem consumidor (:63–70) e necessidade de receber o mapa canônico G00–G10 (:72–78). O catálogo menciona 13 skills e estatísticas de acervo como seu baseline (:34–80). **Não são comprovação de catálogo atualizado, cobertura completa ou runtime atual por esta revisão.** Contagens e consultas de produção relatadas por aquela frente não foram repetidas aqui.

## 2. Fronteira de responsabilidade recomendada

**Biblioteca** organiza conhecimento, indicação/exclusão, origem/revisão, tipo de alegação, público e possibilidades editoriais. Pode oferecer perguntas e mecanismos de comunicação sustentados pelo material. Não interpreta uma família concreta ou registra resultados da criança no pacote.

**Ayla** cruza essas possibilidades com os fatos mínimos do Perfil e do turno, considera hipóteses, escolhe perguntas úteis, explica e compõe uma fala original. Fonte consultada não é frase obrigatória. Metáfora, hipótese e aventura criadas não viram fato ou tratamento de eficácia demonstrada.

**Recuperador existente** mantém elegibilidade e pertinência, retorna unidades relevantes ou abstenção e preserva revisão/hash. Não vira gerador de planos, motor paralelo de experiências ou juiz do resultado da família.

**Produto/memória/Web** são donos de ações, identidade/alvo, entrega, salvamento e leitura posterior. Uma experiência pode permanecer conversa livre. A Biblioteca não recebe cópia do Perfil ou histórico para tornar uma oportunidade “personalizada”.

Essa separação corresponde ao catálogo KBC :701–733,773–830 e ao pedido da usuária. Reutilizar não implica importar agora o módulo isolado ou criar uma tabela nova.

## 3. O que precisa chegar a cada camada

| Informação | Recuperador/seleção | Gerador Ayla | Produto/continuidade |
|---|---|---|---|
| Fonte, unidade e revisão | ID estável, vínculo com original, hash/revisão, estado autorizado, indicação e público. | Apenas recortes pertinentes e limites necessários; procedência suficiente para não inventar autoridade. | Versões efetivamente usadas, inclusive quando a unidade foi alterada/retirada depois. |
| Pergunta discriminativa | Metadado editorial de quando a informação muda a indicação; não mecanismo de pontuação baseado em número de perguntas. | Uma pergunta ou pequeno conjunto que separe caminhos **ainda desconhecidos**; explicar seu valor quando útil. | Origem/data/membro do que foi respondido; pergunta feita não significa informação obtida. |
| Mecanismo de comunicação | Objetivo, pré-condições, exclusões e recursos, sem recuperar só por “fala” ou “brincadeira”. | Raciocínio que transforma a interação, exemplos autorais, adaptação literal/figurada e não oral; não uma coleção de frases a copiar. | Conhecer o recurso realmente disponível e o que a família escolheu; sem ganho atribuído a mera exposição. |
| Hipóteses e alternativas | Unidade pode explicitar alternativas/limites; não marcar hipótese clínica como causa individual. | Considerar alternativas, exceções e recursos já relatados; mudar orientação com a resposta. | Fonte/citação, natureza e certeza separadas; não salvar a interpretação gerada como relato familiar. |
| Adaptação | Requisitos e exclusões editoriais, idade/condições. | Interesse atual, compreensão, comunicação, viabilidade, momento, consentimento e recusa; criatividade com fidelidade ao mecanismo. | Entrega/artefato correspondente à escolha, sem inferir aparência de avatar a partir de interesse. |
| Disponibilidade | Publicação de conhecimento, versão e produto-alvo. | Saber se pode oferecer somente orientação, gerar, abrir, salvar ou retomar naquele canal. | Capability e autorização reais de cada ação, recibo e erro; não prometer por haver título de experiência. |

**Campos concretos existentes no KBC:** FontePortatil guarda versão/hash/licença (:52–62); UnidadePortatil liga fonteId/fonteVersao/páginas/finalidade/publicações/idade/skills/público/quandoConsultar/quandoNaoAplicar/paráfrase/evitar/limites/estadoEditorial (:72–93). Não há nesses tipos um campo explícito de mecanismo comunicativo, pergunta discriminativa, evidência científica vs recomendação/hipótese/relato ou revisão imutável própria da unidade. A versão de publicação e a versão do original não devem ser tomadas silenciosamente por versão de conteúdo da unidade.

Esses são pontos de reconciliação, **não uma ordem para acrescentar todos esses campos ou um novo schema**. Parte pode caber na curadoria e nos campos existentes; antes decidir o significado, exemplos positivos/negativos e quem valida.

## 4. Arquitetura local Ayla: preservar e qualificar

| Componente/evidência local | Decisão | Necessidade diante do novo pedido |
|---|---|---|
| Decisão do turno, `lib/conducao/decisao-do-turno.ts:80–94`; experimental :1014–1020. | **Preservar / Investigar** | Já separa natureza emocional, necessidade de conhecimento e tema. Decisão explícita de dispensar consulta é legítima. `temaConhecimento` existir não demonstra que direciona a query: o chamador :1093–1105 usa skills + mensagem + idade, não esse tema ou um catálogo de experiências. |
| `lib/conhecimento/recuperar.ts:35–80,248–266,296–334,345–404`. | **Preservar / Ampliar após acordo** | Um mecanismo, filtro por status/skills/idade, ranking, topK máximo e duas fases. Retorna indicação, conversa, evitar, passos, atividades, crença, revisão/hash. Não retorna contrato ExperienceCandidate, aprovação editorial vinculada a hash, fonte original/página/licença ou capacidades de UI. |
| `lib/conhecimento/aderencia.ts:288–362`, correção B V4. | **Preservar / Investigar cobertura** | Distingue indicação/corpo, sujeito/pares e etapa explícita; abstenção reduz os falsos positivos reproduzidos. É determinístico e não entende integralmente causalidade, todas as anáforas ou o catálogo inteiro. Não virar promessa de “Inteligência de Descoberta concluída”. |
| Web `lib/ia/context.ts:311–320`; experimental :1090–1106. | **Preservar / Revisar adaptador** | Mesmo recuperador chega aos canais por contextos diferentes. Saber qual recorte foi selecionado/enviado/aplicado é condição anterior à integração; status ativo não equivale a aprovação humana provada. |
| Perfil C2 `lib/kolo-vivo/conhecimento.ts:9–38,69–88,111–125`. | **Preservar / Ampliar consumo específico** | Alvo, fonte, natureza, certeza, datas e retirada já fornecem dimensões para não misturar fato/hipótese/interesse. Tentativa/resultado tipados não constituem Run ou combinado genérico, nem provam domínio/autonomia. Não criar outro Perfil. |
| `lib/ayla/lacuna-decisiva.ts:445–490,729–759`. | **Preservar / Revisar alcance** | Usa Perfil/temas/informações resolvidas; campos do envelope observam o que foi perguntado. Campos/enums atuais não representam toda pergunta discriminativa sobre banho ou adolescente. Etiqueta de campo não prova que a pergunta tinha valor informativo. |
| `lib/ayla/mini-investigacao.ts:1–34,197–262,265–280`. | **Revisar** | Guarda explícita ainda aprova alimentação/atividade; regulação/comunicação constam no mapa mas não estão aprovadas pelo portão. A possibilidade geral de investigação agrupada não deve ser confundida com implantação em todos os temas. Revisar conflitos com a candidata e testar informação suficiente antes de mudar guardas. |
| `lib/ayla/aprofundamento-tipos.ts:1–16`; `aprofundamento.ts:143–167,409–450`. | **Preservar / Revisar encaixe** | Três ramos atuais e flag, guardas para desabafo/crise/pergunta/menu repetido; geração checa output_type ativo. Não são catálogo de experiências nem autorização universal. Só haver “brincar” no envelope não confirma que a criação está disponível ou que foi aceita/experimentada. |
| `lib/ayla/plano-disponibilidade.ts:9–29`. | **Preservar / Investigar capabilities** | Há restrição de artefato por canal e orientação para oferecer só o realmente disponível. Não foi localizado neste levantamento um descritor unificado de disponibilidade de experiência/ação/canal servido ao modelo. |
| Contratos KBC portáteis e validação `contratos.ts:175–286,289–334`. | **Preservar / Revisar antes de conectar** | Boa separação entre publicação e aplicação. Indicador de uso compara presença de arrays, não identidade/revisão dos mesmos IDs; sinal “validada” recebido não é avaliação semântica executada. Associar verde à cadeia comprovada, não ao booleano ou volume. |
| Core, skills e recuperador como arquitetura. | **Não substituir nesta revisão** | Não há causa demonstrada que justifique substituição. Traduzir/Conectar/Encantar/Provocar/Valorizar e descoberta devem ser avaliados sobre a sequência e os dados, sem adicionar outro cérebro ou sete blocos ao produto. |

A matriz não recomenda editar essas fontes agora. Uma falha pode ser de seleção, contexto, identidade, conflito de instruções, guarda, uso pelo modelo ou ação. Não atribuir tudo ao Core ou tentar resolver curadoria apenas pedindo ao gerador que ignore entradas inadequadas.

## 5. Perguntas que mudam caminhos: prova a preparar

Uma pergunta discriminativa precisa demonstrar **qual decisão pode mudar**, usar dados já conhecidos e permitir ajuda quando a resposta não vier. Não são sete perguntas fixas, nem uma entrevista completa. O valor deve ser avaliado por pares de conversas sintéticas com contexto igual e uma resposta diferente.

| Contraste ficcional | Pergunta útil se a informação ainda faltar | Mudança que a candidata deve mostrar |
|---|---|---|
| Banho: transição × desconforto ao ligar chuveiro. | “A dificuldade começa quando você avisa ou só no banheiro/ao ligar o chuveiro?” | Considerar passagem de atividade no primeiro; aspectos concretos do banho no segundo, sem diagnosticar. Não oferecer a mesma aventura trocando o nome. |
| “Não participa” × episódio anterior com apoio. | Recuperar o episódio pertinente com procedência; perguntar o que foi diferente agora somente se necessário. | Usar recurso/exceção como pista, sem declarar que domina a habilidade ou que repetirá sozinho. |
| Tentativa ajudou na entrada, não na fila. | “O que mudou na entrada e o que permaneceu difícil na fila?”, se não relatado. | Preservar resultado parcial e atuar sobre a etapa restante, sem reiniciar um “primeiro teste” já feito. |
| “Não funcionou” × “não consegui experimentar”. | Distinguir recusa, preparação inviável, tentativa e resposta da pessoa. | Mudar mecanismo/carga conforme o ocorrido. Não celebrar tentativa inexistente ou insistir no recurso recusado. |
| Adolescente quer autonomia × criança que gosta de faz de conta. | Verificar objetivo, compreensão e participação que a própria pessoa deseja. | Comunicação direta/respeitosa pode ser mais adequada que metáfora. A escolha de estilo não deriva só da idade ou de um gosto antigo. |
| Comunicação não oral × suposição do adulto. | Perguntar/observar como mostra escolha, recusa ou pedido, aproveitando o Perfil. | Orientação multimodal e resposta ao que comunica; não exigir fala/olhar nem inventar intenção interna. |

São critérios não executados nesta revisão. A pergunta não deve prometer separar causas de modo conclusivo; serve para ajustar uma hipótese de trabalho e uma orientação.

Para “o que falar”, o material editorial deve explicar **por que a formulação muda a interação** — participação, escolha, compreensão, previsibilidade, limite, reconhecimento ou alternativa não oral — e oferecer exemplo autoral adaptável. Uma frase poética inadequada não pontua alto. Biblioteca oferece possibilidades/limites; Ayla compõe e pode escolher uma fala simples.

## 6. Divergências a reconciliar

| Classe | Divergência/risco | Dependência/dono |
|---|---|---|
| **Crítica — bloquear publicação/interface dependente** | Prometer experiência, área, clique, áudio, salvamento ou retomada com base em conhecimento publicado ou `eligibleFormats`, sem capacidade/ação real. | Ayla + Web + coordenação: demonstrar disponibilidade/recibo por canal e identidade correta antes de oferecer o ato como executável. |
| **Crítica — bloquear publicação** | Misturar rascunho, revisão retirada/desatualizada ou fonte apenas temática com autorização editorial; atribuir aplicação correta só por ID no prompt. | KBC curadoria/publicação + G04; alinhar mesma unidade/revisão na cadeia. Ranking V4 não substitui esse gate. |
| **Estrutural** | Candidate/Run são pseudocódigo; Presentation não verificado. Separação é adequada, mas estados, família/alvo, versão de unidade, capability, erro/retry e leitura posterior não estão reconciliados. | Contrato versionado conjunto; não implementar tipos compartilhados ou tabela em paralelo. |
| **Estrutural** | `knowledgeUnitIds[]` sem revisão própria explícita e `PublicacaoProduto.versao` sem semântica de revisão imutável acordada. | Dono KBC define proveniência/revisão; consumidor preserva qual revisão foi efetivamente usada. Não presumir tokens já enviados revogados por retirada. |
| **Estrutural** | Capacidade produto-alvo Família/Escola/Terapeuta não representa canal Web/WhatsApp, tipo de artefato, geração, permissão de salvar ou entrega disponível. | Coordenadores KBC/Ayla/Web, antes do contrato Presentation. |
| **Estrutural** | Run não pode duplicar Perfil/memória, nem colapsar sugerido/aceito/recusado/aberto/salvo/tentado/resultado em um status linear. | G02/G05; reusar autoridade e actions existentes, com referência do episódio/artefato e erro honesto. Recusa não é zero nem fracasso. |
| **Estrutural** | Planos KBC ainda pedem mapa canônico G00–G10; catálogo de skills atualizado permanece dependência. | Integrador envia contrato/gates vigentes com versão; números históricos não fecham cobertura. |
| **Editorial** | Mecanismo comunicativo, perguntas discriminativas, alternativas e limites ainda não são campos explícitos nos tipos portáteis lidos. | Curadoria pode avançar independente, propondo mapeamento nos campos existentes antes de novos campos. Sem coleção de mil frases fixas. |
| **Editorial** | Transferir exercício adulto para criança, transformar metáfora em crença/fato, encantar ignorando recusa, supor ganho por participação. | G01/G08: público/indicação/prova; cinco capacidades com evidência e limites, não média que compense falha crítica. |
| **Independente** | Ler/estruturar materiais autorizados, preparar exemplos contrastivos e rubrica sintética, inventariar campos e conflitos. | Pode continuar sem runtime, nova API, contrato implantado ou gate G00 fechado. Não equivale a publicação/entrada autônoma. |

A simples adição de propriedades não garante o comportamento. Por exemplo, perguntar “quando começa?” sem mudar a orientação quando a resposta muda continua falhando na descoberta.

## 7. Gates, paralelismo e liberação

| Gate | Preservar/ampliar | Prova necessária e ordem |
|---|---|---|
| **G01 — curadoria** | Manter originais, público, indicação, limites e revisão humana. Acrescentar contribuição por mecanismo comunicativo, hipótese alternativa, pergunta discriminativa e exemplo autoral. | Rastreabilidade da alegação até unidade/original; fonte/paráfrase separadas da criação. Catálogo atualizado reconciliado; não declarar leitura integral ou revisão científica por metadado. Pode avançar editorialmente em paralelo. |
| **G04 — consulta/uso** | Preservar recuperador, status/idade/pertinência/abstenção e regressões V4. Ampliar vínculo de revisão editorial e cenário de pergunta que altera a indicação. | Unidade pertinente → revisão autorizada → recorte enviado → uso correto → resposta completa em ambos os canais; positivos e negativos com mesmo tema/idade. Só documentos/duplos não fecham o gate. |
| **G05 — escolha/combinados/continuidade** | Separar Candidate de Run; reusar Perfil/artefato e contratos existentes, sem transformar conversa em acordo obrigatório. | Escolha, recusa, intenção, tentativa, resultado parcial, ajuste/pausa e reencontro com alvo/fonte/versão corretos, erro/retry e confirmação. Reconciliar com C e dono do produto antes de implementação conjunta. |
| **G08 — simulações/revisão** | Preservar Sofia/Lili e falhas antigas; acrescentar pares de banho, autonomia, não oral, parcial/não funcionou, conquista com apoio e dois membros. | Respostas completas, fonte e contexto registrados; cinco capacidades e descoberta avaliadas por turno; recusa/falso salvamento/alvo errado não passam por média. Revisão da usuária antes de publicação. |

**Dependências cruzadas:** G00 continua dono da prova de runtime/canais/latência; G02 da autoridade de identidade/memória; G03 da condução; G07 da regressão/integridade. Esta revisão não muda o estado dos 11 gates nem redefine sua ordem global; o integrador consolida esse quadro. As quatro linhas acima são impactos da interface Biblioteca, não gates fechados.

Em paralelo: KBC pode preparar curadoria/RFC, Ayla pode preparar critérios e corpus sintético, C pode mapear Run às autoridades existentes e Web pode revisar Presentation como proposta. **Não avançar** na implementação compartilhada antes de reconciliar as versões/ownership; não publicar enquanto persistirem as restrições da missão.

## 8. Latência e informação mínima

A consulta atual usa duas fases e detalha somente escolhidas (`recuperar.ts:248–266,345–349`). No experimental, espera idade do contexto e corre ao lado de outras operações (:1090–1106). Preservar esses caminhos e medir antes de lhes atribuir custo.

Proposta mínima: manter conteúdo editorial/versões no acervo existente; selecionar recorte e metadados pertinentes, aproveitando dados já carregados; carregar estado de experiência/artefato só quando necessário e dentro da autoridade existente. Evitar passar catálogo completo, sete competências ou todos os exemplos ao prompt; não adicionar chamada serial de classificação de descoberta ou novo RAG.

Capability/versão/cache exigem invalidação coerente: rapidez não autoriza servir experiência retirada ou dizer que salvou antes de confirmar. Geração de um artefato escolhido tem tempo/erro próprios; separar primeira resposta útil, resposta completa e confirmação do ato. Nenhuma medição nova ou promessa de latência foi feita nesta auditoria.

## 9. Decisões a levar à reconciliação

1. Onde está a versão mais recente de Candidate/Run/Presentation, quem a revisa e qual semântica de versão une unidade, publicação, candidato e entrega?
2. Qual é a menor representação de mecanismo, pergunta e exclusão que o acervo atual suporta sem duplicação? Como preservar evidência científica/recomendação/hipótese/relato sem pedir ao modelo que invente a classe?
3. Que prova de disponibilidade/ação pode ser dada ao gerador por canal, mantendo conversa livre e recusando promessa indevida?
4. Qual autoridade existente guarda escolha/episódio/resultado e qual referência de Run basta para reencontrar sem copiar Perfil ou conversa bruta?
5. Quais pares sintéticos mostrarão **mudança de condução** e não só vocabulário mais bonito? Que diferenças de idade/comunicação/estado emocional importam antes do estilo?
6. Qual informação mínima entra no turno sem consulta serial nova, e quais medições por canal/ato permitirão avaliar a troca entre valor, carga e latência?

Nenhuma dessas perguntas solicita acesso a casos reais, implantação ou uma nova skill. São decisões de escopo/contrato para os responsáveis, com avanços documentais independentes permitidos.

**Entrega:** somente este documento. **Veredito:** PASSOU COM RESSALVAS o desenho e o reaproveitamento; BLOQUEADA a integração dependente dos contratos ainda não reconciliados. Sem implementação, prova de produção, gate encerrado ou alteração de PEND-100/185. O relatório informa lacunas ao integrador sem substituí-lo na decisão.

## Fotografia dos arquivos consultados

Hashes cobrem arquivos de código/documentos; leitura de trechos está indicada no corpo, não auditoria integral de cada módulo. Arquivos de outras frentes permanecem intocados.

| Arquivo | SHA-256 |
|---|---|
| `C:/Users/karin/.codex/attachments/17c037eb-324b-419b-9482-d3f57068ed16/Texto colado.txt` | `1cb1c904a399fd303f7316015efe5c15f7d1a43634e42257d348247e2b2d224d` |
| `C:/Users/karin/.codex/attachments/e6c17e5d-ce84-48e2-a7ce-50fc7ea5d1b4/Texto colado.txt` | `757c959a05996abc75496e151d9cc1de9f8761081a3a08e4e760803332e9582f` |
| `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/apps/web/src/lib/biblioteca/contratos.ts` | `54e30427fa6358c1f2a4b6983a0b9db68a25ce2a5a07e0e11033c3b6cfa1c02c` |
| `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/docs/analises/KBC-CATALOGO-OPORTUNIDADES-EXPERIENCIA-AYLA-2026-11-23.md` | `7d9f2060cec17ea9798aca2451aa6d362badafb40a7b57fedef4397190b1914d` |
| `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/docs/analises/KBC-PLANO-MESTRE-2026-11-23.md` | `c7de744c8d9ee19e21e19f6f20bbff81ea7bf3b4a16e339c5a9054cd2f95e775` |
| `apps/web/src/lib/conhecimento/aderencia.ts` | `682415ef2178f20f8a779a44b272575f472c0b47a57cc7632908ebcb22511ffb` |
| `apps/web/src/lib/conhecimento/recuperar.ts` | `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b` |
| `apps/web/src/lib/ia/context.ts` | `7a971be001a0252aa7e5f888efbbdd9e91b43c58f8251c383427a59a809356ab` |
| `apps/web/src/lib/conducao/decisao-do-turno.ts` | `dc9d0c2cc32469258edfc39f304732f58e00dcb3438b0299bf7611c42525de7d` |
| `apps/web/src/lib/ayla/experimental.ts` | `4c8416a00f16e8cb337c66dcc02117685d67331e1d8f57624cb325c790967d09` |
| `apps/web/src/lib/ayla/lacuna-decisiva.ts` | `6f6f8c679471add18716fc405d242e72490f5a09fe365cdedd9e720a94bbbb47` |
| `apps/web/src/lib/ayla/mini-investigacao.ts` | `009de2769cca5250241431047aad80cb5f0f263f3b9432accc94f21c97f78dd7` |
| `apps/web/src/lib/ayla/aprofundamento.ts` | `1369f668aac6c2b8d342600a0f66e699b5f09c6fcfb80638739f8219437ca427` |
| `apps/web/src/lib/ayla/aprofundamento-tipos.ts` | `678441e41770bbdef647e8e3428eb1129c18296c9acf39241ecf8ff891c25291` |
| `apps/web/src/lib/ayla/plano-disponibilidade.ts` | `e2f28361b8479bf5272673190bbac625189c019a071faa8c7bdc2e3d635507f0` |
| `apps/web/src/lib/kolo-vivo/conhecimento.ts` | `828b6a576fd3a40fe158d9522a4c9f01727f916d719ff4324f86e2e77d2d889b` |
