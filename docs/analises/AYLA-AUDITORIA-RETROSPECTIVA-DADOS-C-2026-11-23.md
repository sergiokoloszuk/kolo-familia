# Auditoria retrospectiva — inventário de dados e limites de reconstrução

23/11/2026. **Escopo: investigar schemas, migrações e código de leitores/escritores.** Não foram abertos dados, banco, ambiente, APIs, navegador, saídas de bancada, temporários, exports, raws, logs, QA ou históricos de famílias. Nenhum cliente foi executado. As referências a funções de log abaixo são leitura do código-fonte, não acesso a registros de log. O único arquivo criado é este documento.

**Veredito documental: PASSOU COM RESSALVAS.** Há estruturas que poderiam sustentar auditoria de conversas e demandas, se presentes e autorizadas. **Não está comprovado que existam 30–50 casos completos, em qual período ou com contexto histórico suficiente.** O Perfil atual, um resumo do Admin ou uma migração existente não substituem o estado recebido pelo modelo naquele turno. Não foi iniciada auditoria de famílias nem autorizado acesso a dados por este inventário.

## 1. O que “histórico” significa nesta investigação

Há diferenças entre horário do episódio relatado, recebimento, inserção, processamento, geração, envio aceito pelo provedor e atualização posterior. `created_at` não prova que um comportamento ocorreu naquela hora; `updated_at` é a última alteração, não uma sequência de versões. Em check-in, diário ou resumo mensal, a data do período também não prova quando a informação ficou disponível à Ayla.

**Primeira definição em migração ≠ data de implantação ≠ registro mais antigo real ≠ janela disponível.** As migrações numeradas como `0001` ou `0049` indicam ordem/estrutura, não uma data de calendário de início dos dados. Um comentário datado é referência do código. A migração de identidade com nome `20261123170000` declara ser local e não aplicada; seu nome não comprova instalação. Sem consultar dados e histórico operacional autorizado, primeira/última linha e cobertura temporal ficam desconhecidas em todos os datasets abaixo.

“Reconstruir as-of” significa aproximar ou provar o estado disponível **até o instante do turno**, separando conhecimento obtido depois. Isso não significa gerar hoje uma resposta que parece semelhante usando o Perfil de hoje.

## 2. Datasets candidatos e campos mínimos

Os campos são uma proposta de recorte mínimo para futura auditoria autorizada, não consulta/export executado. IDs de família/membro devem servir a isolamento e pseudônimos do trabalho; nome, telefone, e-mail, URLs de mídia, anexos e payload bruto de provedor não são necessários por padrão. O conteúdo textual só seria tratado no recorte de turnos efetivamente autorizado e necessário à avaliação.

| Dataset e primeira definição local | Campos mínimos úteis | Vínculo possível e limitação de as-of |
|---|---|---|
| **Web: `conversas` / `mensagens_skill`**, `0001_init.sql:365–395` | IDs de conversa/família/membro; `created_at`; papel e conteúdo dos turnos selecionados; skills/output_type; metadata de tema, intenção, provider/model se presentes | Conversa liga mensagens e membro. `contexto_inicial` é JSON opcional, sem garantia de ser snapshot completo. Escritor da rota stream registra fala final e alguns metadados, não todo o pedido ao modelo. Não há versão imutável de cada montagem do contexto. |
| **WhatsApp: `ayla_messages`**, `0001:398–415`; dedup `0053:15–19`; processamento `0070:23–33` | ID interno, família/membro, direção/tipo, texto dos turnos selecionados; `created_at/recebida_em/enviada_em/processada_em`; IDs de provedor e metadados estritamente necessários a ligação/lote | Ajuda a reconstruir a sequência preservada. Não há `conversa_id` obrigatório; um turno pode agregar inbounds e produzir várias bolhas. `processada_em` é claim de processamento; o backfill da migração não prova resposta recebida. Inbound antigo pode não ter membro resolvido. |
| **Tentativas de envio: `ayla_send_log`**, `0001:463`; escritores em `orchestrator.ts:6807–6962` | ID, tipo/status/erro e horários; referências internas de mensagem/provedor quando presentes | Aceitação do envio pode ocorrer antes da escrita em `ayla_messages`, que pode falhar. Status de envio não prova leitura humana, utilidade ou continuidade. O payload admite telefone/texto/resposta bruta: esses campos não devem ser copiados apenas para obter um status. |
| **Identidade canônica: `membros_atipicos` / `family_profiles`**, `0001:40–65`; DOB `0023_data_nascimento.sql`; candidata local `20261123170000:3–6` | IDs, atributos relevantes ao caso, precisão/origem quando existentes; `created_at/updated_at`; proveniência por atributo somente se realmente instalada/preenchida | Nome/DOB atuais não demonstram o que existia no turno antigo. Idade aproximada não vira nascimento exato. Histórico por atributo existe no helper candidato local, não retroativamente no legado. |
| **Perfil: `perfil_vivo_membro/familia`**, `0001:98–126`; extras `0014:22–25` | Alvo, domínios pertinentes, `created_at/updated_at`; envelope C2, unidades/fonte/datas/estado somente onde presentes | JSONs são atualizados na mesma linha. Data geral não permite restaurar texto/listas antigos. C2 preserva contribuições nas portas cobertas localmente, mas não constitui snapshot de todos os dados nem prova de aplicação em produção. |
| **Propostas: `sugestao_perfil_vivos`**, `0001:129–145` | ID, alvo, camada/campo, origem/status, `created_at/decidido_em`, referências da proposta/fonte/versão quando existentes | Permite distinguir proposta de decisão. Status aprovado não prova escrita no Perfil; fila pode ficar parcial. Propostas antigas em texto não ganham confirmação/origem familiar por inferência. |
| **Diário/check-ins**, `0001:148–202`; área `0046`; upsert `0078` | IDs/alvos; dia/semana, datas de criação/alteração; observação/área e origem pertinentes, sem recolher campos íntimos não necessários | Relato pode ser retrospectivo, editado ou refeito no mesmo dia. `possivel_gatilho` e classificação de área não são causa clínica. Upsert pode substituir estado anterior; não demonstra o valor em um instante passado. |
| **Eventos e padrões longitudinais**, `0019:28,88`; ETL `0020:134,245,320`; rastreabilidade `0022` | ID/alvo/tipo, ocorrência/inserção, IDs de fonte/evidências, estado, confiança e janela quando existentes | Há modelo de derivados e ETL por INSERT. Não garante reconciliação de edição/exclusão posterior, registro de cada estratégia ou acesso do modelo ao evento. Funções de `manual/memory` e `manual/strategies` examinadas continuam stubs. |
| **`evolucao_snapshots`**, `0049:10–20` | Alvo, período/tipo, `gerado_em/gerado_por`, resumo/áreas pertinentes | É resumo mensal, inclusive backfill posterior; não é foto do Perfil ou prompt de cada turno. Só período anterior ao turno não basta: a informação pode ter sido gerada depois e já conter revisões futuras. |
| **Core/documentos: `ayla_documentos`**, `0077:25–57`; **prompts: `ai_prompts`**, `0012:13–24` | Chave/versão/status, conteúdo daquela revisão quando preservado, datas/publicação; versão/origem efetivamente declarada no turno | `ayla_documentos` permite múltiplas versões; `ai_prompts` tem uma linha por chave e contador de versão, sem histórico completo pelo schema. Status atual e publicação não reconstroem sozinhos toda ativação/rollback/cache/fallback. |
| **Acervo: `boas_praticas`**, `0001:326–361`, extensões `0017/0018` | ID, revisão/versão/hash/status e conteúdo daquela revisão se preservado; público/objetivo/origem relevantes | Contador de versão e hash não recuperam conteúdo antigo sobrescrito. Acervo hoje ativo não prova elegibilidade ou consulta no turno histórico. Não foi localizado nesse recorte um archive imutável de cada versão de BP. |
| **Telemetria estruturada: `eventos_app` / `api_calls`**, `0006:14–29`; `0035:26–38` | IDs do evento/turno quando existentes, kind, datas, SHA/modelo/canal, contagens/durações, IDs/revisões de conhecimento, motivos de falha/abstenção | Dados auxiliares, best-effort e sujeitos a retenção. `api_calls` mede operação/tokens/custo, não conteúdo exato do prompt nem vínculo obrigatório à mensagem. Ausência de evento não prova ausência de execução. |
| **Planos**, `0036:8–21`; retorno `0037:6–12` | ID/alvo/conversa, tema/seções pertinentes, criação/alteração, resultado/comentário/data/seguimento | Artefato liga conversa quando a FK foi mantida; atualizações e resultado são mutáveis. “Não testou” e resultado são distintos. Resultado/comentário não são estrelas, e geração não comprova uso. |
| **Rotinas/tarefas**, `0039:8–21,34–46`; retorno `0075`; semana `0062` | ID/alvo, tema/status, tarefas e revisão disponíveis, horários, criação/alteração, resultado/data, vínculo real à conversa/turno quando houver | Tarefas podem ser reordenadas/substituídas, imagens/estado sobrescritos; não há histórico obrigatório por versão no schema lido. Estado pronto não comprova visualização ou efeito na família. |
| **Histórias/páginas/avatar**, `0001:507,713`; `0028:9–30`; `0029`; avatar múltiplo `0042` | IDs/alvo, descrição/páginas e status necessários, datas, referências do avatar/geração quando existentes | Objeto atual e imagem não reconstroem automaticamente a personalização original. URLs/arquivos podem mudar ou não estar disponíveis; existência não comprova entrega/leitura. Não acessar mídia nesta preparação. |
| **Feedback**, `0008:41`; `0056:15–25`; `avaliacao_maes` em `0001:703` | ID, alvo/turno quando realmente vinculados, instrumento/escala, comentário pertinente e datas/status | NPS 0–10, comentário qualitativo, resultado de estratégia e satisfação de resposta são instrumentos diferentes. Falta vínculo obrigatório por turno em várias estruturas; não atribuir avaliação a uma resposta pela proximidade temporal. |
| **Ofertas de aprofundamento**, `0090:6–37`; extensões `0092` | IDs de oferta/inbound/outbound/escolha, alvo, opções/ramo, estado e datas/expiração | Estado operacional pode ligar pergunta à escolha. Não é combinado universal; expiração ou status não demonstram que a orientação foi aceita/experimentada. FKs podem ser anuladas ou removidas com a fonte. |
| **Eventos de uso `user_events`**, `0050:15–22` | Evento, família pseudonimizada, data e detalhe mínimo da ação | Clique/visita pode contextualizar navegação, sem comprovar leitura ou adesão. Não equivale à necessidade expressa na conversa ou à tentativa de uma estratégia. |

Na coluna de origem, migrações são de `supabase/migrations/`. Caminhos de módulos citados adiante são de `apps/web/src/`. Este inventário descreve a possibilidade do schema/código, não linhas efetivamente disponíveis ou migrações instaladas.

## 3. Leitores e escritores que alteram o significado da evidência

| Caminho/linhas do código local | Consequência para uma auditoria retrospectiva |
|---|---|
| `app/api/conversar/stream/route.ts:36–70,161–185` | Recarrega mensagens por conversa, prepara contexto e persiste fala final com tema/intenção/provider/model/tokens. Resposta bruta pode ter sido regenerada ou substituída antes de salvar. O schema permite metadata, mas não exige que contenha prompt, Perfil ou revisões do Core. |
| `app/(app)/conversar/actions.ts:187–245` | Outro caminho de ajuda por output_type reúne relatos e faz novo preparo; não presumir mesmo histórico, roteador ou metadados da rota stream. `conversa_id` comum não prova caminho de execução igual. |
| `lib/ayla/experimental.ts:532–559` | Lê membros/Perfil atuais e últimas doze mensagens da família; depois resolve foco/escopo. Reler hoje não reproduz automaticamente quais doze existiam e foram aceitas naquele turno. Uma auditoria precisa da ordem, do alvo e da versão do caminho histórico. |
| `lib/ayla/orchestrator.ts:2693–2760,6807–6962` | Inbound deduplicado, lote/processamento e persistência de outbound são etapas diferentes. IDs do provedor e `registroDeEnvio` ajudam quando existem; não inventar pareamento 1:1 entre cada inbound e cada bolha. Envio pode ter sido aceito sem a mensagem final ser gravada. |
| `lib/kolo-vivo/incorporar.ts:170–291`; `conhecimento.ts:70–150,170–208` | C2 escreve envelope no próprio domínio, com CAS/recibo e origem/datas. Guarda histórico por contribuição nas portas cobertas, mas estado vigente é modificado e não há snapshot completo por turno. Não usar essa correção local posterior como explicação de dados antigos. |
| `lib/identidade/proveniencia.ts:7–16,143–173` | Guarda atual/histórico por atributo, natureza/precisão/fonte e registro/remoção, onde o contrato local existir. Legado anterior entra sem origem/data inventadas. A migração necessária declara não aplicada. |
| `lib/kolo-vivo/contexto-conhecimento.ts:27–59` | Projeção seleciona unidades/datas e limita itens/trechos; possuir envelope não prova que toda unidade foi enviada. Recuperar o mesmo Perfil não garante o mesmo contexto truncado de uma versão histórica. |
| `lib/ayla/documentos.ts:95–153` | Cache de processo de 60 segundos e fallback de código podem mudar a origem efetiva em relação ao documento então ativo no banco. Versão/origem por turno seriam evidência mais forte que inferência por calendário de publicação. |
| `lib/conhecimento/rastro.ts:120–207` | Registra recuperadas e enviadas separadamente, com revisões/hash quando disponíveis e `uso_efetivo:nao_observavel`. Não registra texto do prompt, e não inclui ID obrigatório de mensagem/turno nesse contrato. Família+canal+horário podem produzir junção ambígua. |
| `lib/log.ts:41–78`; `app/api/ayla/cron/route.ts:1327–1356` | Escrita de observabilidade é best-effort. Há código de purga de info/debug após 30 dias e graves após 180; não foi verificada execução/configuração real. Um rastro de operação normal persistido como info pode ter sido removido. |
| `lib/ayla/turno-rastro.ts:27–62,230–235` | Turno externo pode trazer SHA, modelos, marcos e duração. Primeira aceitação do provedor não equivale a leitura humana ou primeira resposta útil; falta conferir qual conteúdo foi a primeira bolha e se os tempos cobrem todas as chamadas/regenerações. |

## 4. Reconstrução as-of: possível, parcial e não demonstrável

| Pergunta | O que as fontes poderiam sustentar, se existirem | O que não se pode concluir com este inventário |
|---|---|---|
| O que a mãe contou e qual fala final foi persistida? | Mensagens com IDs, direção/papel, ordem e tempo no recorte autorizado | Que todas foram preservadas, que o texto foi entregue/lido ou que o bruto do modelo era igual ao final |
| Qual criança estava em foco? | FK explícita de conversa/mensagem/artefato e metadados de resolução, se presentes e coerentes | Que o membro hoje ativo era o de então, ou que inbound sem alvo pertencia ao primeiro filho |
| Qual Perfil era conhecido? | Snapshot histórico contemporâneo, ou contribuições datadas cuja evolução esteja preservada | Perfil atual “como se fosse antigo”. Data geral e data de nascimento atual não demonstram o que chegou ao modelo |
| O que C2 poderia recuperar historicamente? | Unidades registradas até o turno, fonte/observação/confirmação separadas, retiradas datadas e links de substituição, se preservados | História universal anterior ao C2; origem do legado; estado completo de listas/chaves não versionadas; prompt exato sem prova de projeção/versão |
| Qual Core/skill/instrução foi usado? | Versão/origem declarada no turno ligada a conteúdo preservado e SHA do código correspondente | Versão mais próxima por data como certeza, sobretudo com cache, fallback e rollback. `ai_prompts.versao` sozinho não recupera revisões sobrescritas |
| Que referência sustentou a resposta? | Rastro de consulta, IDs selecionados, revisões/hash e análise semântica do conteúdo exato daquela revisão | Fonte atual ativa como prova retroativa; hash como recuperação do texto; injeção como prova de uso correto |
| O que foi combinado ou testado? | Escolha/recusa ancorada na oferta, relato de tentativa e resultado contextual, cada qual com fonte/alvo/data | Seleção, elogio, silêncio ou “sim” sem referente como tentativa. Artefato pronto não é estratégia executada |
| A pessoa gostou? | Avaliação explícita ligada a instrumento/alvo/interação conhecidos | NPS ou comentário próximo como estrelas daquela resposta; permanência na atividade como eficácia |
| Qual a latência percebida? | Timestamps compatíveis e rastro de primeiro conteúdo aceito/completo, com limitações de relógio e transporte | `created_at` de duas linhas como duração exata, tempo de modelo como total, ou aceitação de provedor como leitura/utilidade |

Com as fontes inspecionadas, **não é demonstrável restaurar integralmente e para qualquer turno antigo o request exato ao modelo**, incluindo Perfil, instruções, catálogo e recortes. Isso não afirma que backups ou rastros externos inexistam: eles não foram inspecionados e não podem ser presumidos. Se um caso não tiver contexto histórico confiável, deve receber limite explícito de julgamento; a ausência não deve ser preenchida com suposição.

Resumos de períodos passados gerados hoje não ficam automaticamente disponíveis no passado. Para uma reconstrução futura, `registrado_em/gerado_em <= instante do turno` é condição relevante, mas não suficiente: a fonte pode ter sido editada depois, uma versão pode ter sido substituída e a leitura/projeção pode ser diferente. Não apagar ou reprocessar registros para fazer a reconstrução parecer completa.

## 5. Origem, disponibilidade e uso são provas diferentes

| Etapa | Evidência a procurar futuramente | Limite |
|---|---|---|
| Fonte original | Documento/edição/origem preservados e ligação à unidade | Possuir o livro ou cadastro não prova extração, revisão ou uso |
| Unidade/projeção editorial | Conteúdo e revisão exatos, origem, público/objetivo e aprovação correspondente | Contador de versão sem conteúdo anterior não basta; projeção pode diferir do original |
| Disponível naquele momento | Estado editorial e capacidade de canal/conta/recurso no tempo | Estado atual não prova disponibilidade histórica |
| Recuperada/selecionada | IDs e revisões devolvidos pelo recuperador, critérios/abstenção | Consulta pode retornar itens que não entram no prompt |
| Injetada/enviada ao modelo | Recorte/IDs/revisões efetivamente montados, ligados ao turno | Rastro best-effort não é pedido HTTP imutável. Ausência ou junção ambígua fica sem comprovação |
| Aplicada corretamente na fala final | Leitura semântica entre contexto/fonte/revisão e resposta final | Não inferir pelo título, tag, contador ou citação autorreferida do modelo |

O contrato `conhecimento_consultado` ajuda a distinguir recuperação e envio. Sem chave inequívoca de turno, correlação temporal não pode ser apresentada como junção certa. Um caso pode comprovar a fala, mas não comprovar qual referência sustentou a orientação.

## 6. Dados do Admin sobre o que as famílias buscam

O integrador inventariou as rotas Admin separadamente; aqui foram conferidos **apenas código de analytics e joins**, sem abrir telas ou chamar carregadores.

| Fonte de análise | Unidade real de contagem/transformação no código | Limitação para amostra e interpretação |
|---|---|---|
| `lib/analytics/dashboard.ts:182–190` — desafios/uso recente | Diário usa `desafio_area` com janela de 90 dias; mensagens e conversas têm consultas próprias | Número de registros por área não é número de famílias, dias ou desafios únicos. Classificação de área não é avaliação da causa pela mãe |
| `dashboard.ts` — Perfil/domínios e temas de plano | Perfil preenchido é estado atual; temas de planos são outra coleção; o integrador mapeou ranking de temas sem janela e top 12 | Preenchimento não indica demanda atual nem cobertura de conversas. Tema de plano não prova texto original literal de pedido, pois pode vir de transformação da conversa |
| `lib/analytics/plano-analise.ts:36–62,65–108,113–125` | Lê os 300 planos mais recentes; depois exclui internas. Faz join `family_account_id → family_profiles`. Classifica temas com LLM e conta uma classe por plano; fallback é “outro” | Não é censo de famílias ou de conversas Web/WA. Filtrar depois do limite pode reduzir cobertura externa. Join de nome atual não é identidade histórica e é dispensável para a auditoria pseudonimizada |
| Mesmo analisador — resumo e lista individual | Resumo instruído a agregar; lista individual de tema/nome/área é produzida separadamente. Cada tema vai ao classificador truncado em 200 caracteres | Resumo agregado e registro individual não têm o mesmo grau de detalhe. Truncamento perde contexto. Classificação/resumo são automáticos, não relato familiar ou revisão de curador |
| `lib/analytics/internos.ts:10–25` | Exclui famílias pelos usuários de controle de acesso/co-acesso ativos atuais | Identificação atual de interna não é flag histórica no turno. Ausência nessa lista não comprova que o caso seja de uma família externa elegível |
| `lib/analytics/publico.ts:88–105` e `user_events` | Produz agregações com filtros próprios; eventos de uso representam navegação/ação | Agregado demográfico, visita ou clique não comprova demanda na conversa. Repetição por mensagem/dia e presença de múltiplos membros exigem denominadores distintos |

O carregador `analisarPlanos` contém chamada de modelo; **abrir a tela que o aciona poderia gerar nova classificação**. Ele não foi executado. O resumo atual não é necessariamente uma classificação produzida à época da conversa. O código instrui omitir nomes no resumo agregado, mas envia temas ao modelo; isso não demonstra anonimização do texto livre. Nenhum tema individual foi lido ou enviado por esta investigação.

Dados Admin podem orientar estratos de interesse e prioridades da auditoria. Não comprovam que exista cobertura de todas as famílias ou de todas as conversas; em particular, não autorizam dizer que representam “400 famílias”. Antes de interpretar percentuais, distinguir explicitamente `n_famílias`, `n_membros`, `n_conversas`, `n_turnos`, `n_mensagens`, `n_planos`, `n_diários` e dias cobertos, com filtros e exclusões documentados. Uma família recorrente pode gerar muitos registros.

## 7. O que precisaria ser conhecido antes de auditar 30–50 casos

Estes são critérios de desenho para a coordenação, sem consultas ou coleta realizadas nesta etapa:

1. Definir “caso”: desafio/episódio com início e continuação suficientes, em vez de confundir cada bolha com um caso. Manter canal e membro corretos, distinguir casos relacionados da mesma família e evitar duplicar retries.
2. Determinar a janela real por canal e dataset **a partir de evidência autorizada futura**, não da data de uma migração. Verificar retenção, exclusões, falhas de escrita e mudanças de runtime sem preencher lacunas com o código atual.
3. Usar metadados primeiro para saber quantos candidatos existem e quanta reconstrução é possível. Não começar por abrir todas as conversas para encontrar trinta exemplos convenientes.
4. Separar origem familiar, classificação automática, inferência Ayla, revisão humana e avaliação da família. Temas/resumos do Admin podem ajudar a estratificar, mas não rotular verdade ou qualidade antes da leitura pertinente.
5. Registrar para cada caso futuro se há só conversa final, contexto parcial ou snapshot contemporâneo verificável; não comparar os três como se tivessem a mesma força de evidência. Marcar o que ficou sem comprovação.
6. Distinguir amostragem por demanda/canal/continuidade de prevalência na população. Trinta a cinquenta casos podem revelar mecanismos e falhas, sem estimar satisfação ou frequência global representativa.
7. Manter avaliação de conversa, ação executada, persistência, artefato entregue e satisfação como resultados separados. Erro de gravação ou ausência de avaliação não viram sucesso, nota zero ou desinteresse.

## 8. Entrega, checagens e pendências de prova

Foi lido somente texto de migrações e arquivos de código-fonte pertinentes. Não houve execução de Supabase, carregador Admin, modelo, geração de mídia, consulta a variáveis de ambiente ou acesso a logs/exports/saídas/históricos. Não se calculou earliest/latest real nem uma quantidade de casos. Não foi aplicada migração ou alterado código.

Permanecem **sem comprovação**: quais tabelas/revisões estão instaladas no runtime histórico, retenção efetiva, tamanho da população elegível, intervalo de dados, vínculos por turno, completude de metadata e possibilidade de restaurar conteúdo editorial/Perfil antigos. Esses pontos delimitam a auditoria futura; não autorizam ampliá-la nesta etapa.

O documento é subsídio à missão/PEND-254 e às frentes de memória/rastreabilidade, sem editar fichas, mapa central ou outros arquivos. Nenhuma PEND foi criada, alterada ou baixada; nenhum gate foi encerrado. Esta etapa termina com inventário e limitações explícitas, sem acessar família real.
