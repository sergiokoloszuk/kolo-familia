# G02 / C2 — diagnóstico dos escritores remanescentes

23/11/2026. Frente B. **Somente investigação, baseline e proposta. Nenhum arquivo funcional desta frente foi alterado nesta etapa.** O pacote anterior de preferências/histórias continua congelado para revisão central.

**Veredito: PASSOU COM RESSALVAS para a investigação local. As portas ainda têm falhas funcionais reproduzidas; G02 permanece aberto.** Não há prova de versão, instalação dos triggers/policies ou execução destas portas em produção nesta entrega.

## Evidência e método

`scripts/bancada/ayla-referencias/g02-c2-remanescentes.config.mts` e `g02-c2-remanescentes.test.mts` executam código real de adaptações, actions de regras e eventos, com banco/autenticação/provider controlados. Para a função privada `salvarTransicoes`, o plugin Vite acrescenta apenas `export` à cópia virtual de teste; seu corpo não é reimplementado nem editado no arquivo do app. Os leitores públicos `blocoDeTransicoes` e `pontoDificilAtual` também são reais.

O baseline final `outputs/g02-c2-remanescentes-20261123/baseline-v2.json` contém 14 provas; `vitest-baseline-v2.json` registra **14/14 diagnósticos**. Isso significa que as falhas e controles descritos foram reproduzidos, não que a funcionalidade passou. O ensaio inicial 13/14 foi preservado: a fixture esperava o rótulo de estratégias históricas, mas a execução entrou no ramo de padrão atual, cujo rótulo real é `(ajudou antes)`. A segunda execução corrige somente essa asserção; o defeito de herdar resultado já estava presente.

Nenhuma chamada real de LLM, banco, WhatsApp, e-mail ou geração foi feita. O banco em memória não tem RLS, triggers, transações ou tipos Postgres; os testes não demonstram exploração de autorização nem instalação de policies. Hashes dos cinco arquivos funcionais/SQL examinados estão no baseline. SQL/ETL foi inspecionado, não executado em Postgres.

Pendências consultadas: missão de memória PEND-090/194/198/200 e PEND-148, que já exige decisão sobre a convivência entre fontes de contexto recente antes de acrescentar outra. Nenhuma ficha oficial foi criada, alterada ou concluída pela frente B.

## Estado de cada porta — sem conclusão global dos escritores Web

`Corrigida/testada` abaixo significa somente pacote local próprio, ainda sujeito à revisão central. `Diagnóstico` significa reprodução de falha/controle, sem correção. `Só código` significa leitura rastreada sem ensaio da porta. Produção não foi verificada em nenhuma destas linhas.

| Porta | Estado desta frente | Limite |
|---|---|---|
| Preferências `salvarPreferencias` | Corrigida/testada localmente; pacote B congelado | 47 testes específicos incluem as demais portas B; não contar 47 por writer. |
| História `responderEnriquecimento` | Corrigida/testada localmente; pacote B congelado | Endpoint; nenhum caller UI atual localizado. |
| História `criarHistoria` / chips `interessesDaCrianca` | Corrigida/testada localmente como **leitores** | Pedido real capturado; não prova geração nem produção. Não são novos writers de interesse. |
| Adaptar desafio / `aplicarAdaptacaoAction` | Diagnóstico | Update falho, estado parcial, formato lido divergente reproduzidos; não corrigida. |
| Reverter desafio / `reverterAdaptacaoAction` | Diagnóstico | Perda da edição posterior reproduzida; erro de cada escrita ainda sem teste próprio. |
| Descartar adaptação / action | Só código | Estado/erros/auditoria ainda sem reprodução específica. |
| Ajustar horário / reverter horário | Só código | Configuração fora da autoridade factual do Perfil; não corrigida. |
| Silenciar regra | Diagnóstico | Falha de upsert com resolução/revalidação reproduzida. |
| Dessilenciar regra | Só código | Sem reprodução específica de delete/zero linha. |
| Snooze / descartar alerta | Só código | Guarda de linha retornada localizada; logs secundários sem teste específico. |
| Engine criar proposta de adaptação | Só código | Proposta não é autoaplicação; erros/recibos de criação não foram testados neste lote. |
| `salvarTransicoes` e leitores diretos | Diagnóstico | Herança de sucesso/tipo/data e perda silenciosa reproduzidas; não corrigida. |
| `extrairESalvarEventos` | Diagnóstico | Data/dedup reproduzidos; controle de erro de insert já existente confirmado por execução. Sem avaliação semântica de modelo real. |
| Triggers ETL / backfill | Só código | Sem Postgres; não executados nem modificados. |
| Confirmação Web, editor de Perfil, diário/extrator, onboarding e demais portas do inventário anterior | Não reanalisadas nesta entrega; outros donos | O inventário anterior é ponto de partida, não prova de correção atual. Não declarar “todos escritores Web concluídos” por este pacote. |

## Lista exata de eventual correção — proposta, ainda não liberada

Primeiro lote sugerido para revisão central de preservação/reversão:

- `apps/web/src/lib/regras/adaptacoes.ts`: aplicar/retirar contribuição pelo aplicador C2; preservação de revisões posteriores; recibos/erros de estado e auditoria. Sem substituir o domínio inteiro na reversão.
- `apps/web/src/app/(app)/configuracoes/regras/actions.ts`: alvo familiar explícito/contrato de erro e revalidação coerente; preservar configuração como configuração.
- Novo teste exclusivo `apps/web/src/lib/regras/adaptacoes-conhecimento.test.ts`: ações reais, CAS, idempotência, reversão, natureza de hipótese/sugestão e erros. Pode também cobrir as actions com mocks de sessão; não precisa de outro helper/writer.

Não há necessidade demonstrada de criar módulo funcional novo para esse primeiro lote. A API existente recebe itens, retiradas e planner; se surgir necessidade não coberta, submeter extensão à frente C antes de editar seus módulos. Logs/status e Perfil são tabelas distintas: não afirmar atomicidade entre elas apenas por usar CAS no Perfil.

Lotes separados que **não estão liberados**: `rotina-guiada.ts`/contrato de fonte e projeção de transições; `eventos.ts` e seus leitores/schema; SQL ETL/backfill; engine/registry e UI. Não editar orquestrador, WhatsApp, onboarding, Core, arquivos de C ou produção por inferência desta proposta.

## Matriz das portas e dos leitores

Linhas referem-se à fotografia local desta investigação; outros donos continuam trabalhando no checkout.

| Porta | Família, membro e autorização | Origem, natureza e datas | Resultado/erro conferido | Próximo leitor e risco |
|---|---|---|---|---|
| `configuracoes/regras/actions.ts:133/140/148` aplicar/descartar/reverter | `requireUser`; passa cliente da sessão e usuário, não uma família explícita ao helper. | Ato humano de aceitar/descartar/reverter; não equivale a relatar que uma hipótese clínica é verdadeira. | `Promise<void>` revalida após helper resolver. Depende dos erros que o helper efetivamente lança. | Página de regras e Perfil. Reproduzido revalidar Perfil como aplicado após update rejeitado. |
| `regras/adaptacoes.ts:51` aplicar | Adaptação lida por ID; família vem da própria linha. Checa estado pendente. Depende de RLS para sessão. | `aplicada_em/por` descrevem o ato. Não há citação/data/natureza por conhecimento adicionado ao Perfil. | Checa leitura inicial da adaptação; não checa update de Perfil, status nem log. | Perfil pode ficar intacto com adaptação marcada aplicada; ou Perfil alterado com status ainda pendente. Ambos reproduzidos. |
| `adaptacoes.ts:168` adicionar desafio | Leitura de Perfil por membro+família; não confere vínculo do membro separadamente. Update final filtra só membro; insert mínimo usa ambos. | `payload.valor` vem da sugestão, não de nova declaração literal de comportamento. | Leitura de Perfil ignora erro, podendo seguir ramo de criação; escritas não conferem `error` nem linha afetada. | Grava `desafios_regulacao.items`. Se já existe `.texto`, o leitor de contexto prioriza texto antigo e pode ignorar o item. Com envelope canônico, a nova escrita também não atualiza suas contribuições. |
| `adaptacoes.ts:218` reverter desafio | Membro+família no update. | Restaura snapshot pré inteiro, sem verificar revisões posteriores. | Não confere erro nem CAS. | Reproduzida perda de edição familiar posterior no mesmo domínio. Também pode remover metadados posteriores, pois substitui o objeto inteiro. |
| `adaptacoes.ts:94/121` descartar/reverter status | Adaptação por ID/estado; RLS é a defesa da sessão. | Há `revertida_em`, sem `revertida_por` nesta escrita; descarte não carimba data de descarte. | Leitura ignora erro; ausência gera erro genérico. Update/log ignoram erros. | UI pode mostrar sucesso sem alteração persistida; falta contraprova específica de cada erro antes de corrigir estes ramos. |
| `adaptacoes.ts:239/275` ajustar/reverter horário | `ayla_preferences` por família da adaptação. | Preferência de configuração, não conhecimento factual da criança. | Update ignora erro; reversão aplica snapshot antigo integral dos dois horários. | Proativas/horários. Está inventariado, mas não deve ser transformado em fato do Perfil só para usar C2. |
| `configuracoes/regras/actions.ts:16/44` snooze/descartar alerta | Sessão; updates por ID/estado, família vem da linha retornada. | Estado do alerta, não relato da criança. | Não checa `error`, mas exige linha retornada; assim, falha/zero linha já impedem seguir como sucesso principal. Logs secundários não são checados. | Regras/painel. Preservar a proteção existente, melhorar distinção de erro e auditoria sem duplicar memória. |
| `actions.ts:79/108` silenciar/dessilenciar | `requireUser` + `loadFamilyContext`; upsert/delete por família. | Ato de configuração, com motivo/data de silêncio. | Upsert/delete e log sem conferir erro; silenciar com erro foi reproduzido resolvendo e revalidando. | Engine consulta `regras_overrides`. A família pode acreditar que silenciou sem silenciar. |
| `rotina-guiada.ts:908` salvar transições | Função privada recebe somente membro; chamador em `:2617` usa membro da rotina. Sem família/fonte na assinatura. Não presumir que o helper arbitra a identidade. | Cada entrada mistura momento, estratégia, resultado, tipo e uma única data. Nada vincula cada campo a uma mensagem/fonte ou ato humano. | Read/update ignoram `error`; catch observa apenas exceção. Sem Perfil, não grava nem reporta perda. | `carregarTransicoes`, `blocoDeTransicoes`, `pontoDificilAtual`. Nova estratégia pode herdar sucesso da antiga; padrão antigo pode ser rejuvenescido sem nova classificação. |
| `eventos.ts:106` extrair/salvar eventos | Recebe família/membro resolvidos; nome focal opcional. Dois chamadores atuais localizados no orquestrador `:4836/5440`; a busca atual não encontrou chamador Web adicional. | Modelo recebe mensagem/histórico e guarda descrição, tipo, data e `fonte=ayla`; não guarda source ID, citação, natureza ou motivo da data. | Insert já confere erro e registra log persistente. Dedup select ignora erro. Função retorna void e não confirma gravação ao chamador. | `experimental-memoria.ts:128/156` e linha do tempo. Data inferida e data declarada não são distinguíveis; dedup por tipo em 14 dias pode perder outro marco legítimo. |
| ETL `0020_ayla_eventos_etl.sql:62/154/255` | Famílias/membros copiados da linha fonte; check-in da mãe deliberadamente sem membro. | Cópia derivada: mensagem, diário e check-in têm `source_key/source_id`, timestamp/coluna original. Não é novo relato independente. | INSERT de mensagem captura exceção e emite WARNING; diário/check-in não têm esse mesmo bloco EXCEPTION. Não foi executado aqui. | `ayla_eventos_longitudinais`, avaliador de padrões. Repetições derivadas não devem contar como evidências independentes. |
| Backfill `apps/web/scripts/ayla-eventos-backfill.mjs:52` | Script administrativo existente; não executado nesta missão. | Reaproveita IDs/source_key da fonte. | Confere erro do upsert; usa `ignoreDuplicates=true`. | Não corrige automaticamente um evento derivado já existente após atualização da linha original. Isso é propriedade do código, não prova de estado real do banco. |

## Falhas reproduzidas e controles

| Caso do baseline | Resultado observado no código real | Implicação |
|---|---|---|
| `adaptacao_sucesso_sem_perfil` | Update do Perfil rejeitado; action resolve; status vira aplicada e revalida `/kolo-vivo`. | Estado da operação não comprova escrita útil. |
| `adaptacao_parcial_status_falhou` | Perfil recebe item; status update rejeitado; adaptação segue pendente sem erro. | Retry e auditoria ficam inconsistentes. |
| `reversao_apaga_posterior` | Reverter troca domínio atual pelo snapshot anterior e perde relato/chave adicionados depois. | Snapshot não é reversão segura sob concorrência/continuidade. |
| `formato_items_diverge_texto` | Item novo existe, texto continua anterior. | Não basta gravar algo que o leitor canônico não usa. O leitor legado só concatena arrays se não há `.texto`; não dizer que todos os casos ignoram items. |
| `silencio_sucesso_sem_override` | Upsert rejeitado; action resolve e revalida. | Família recebe aparência de sucesso. |
| `estrategia_nova_herda_resultado_velho` | Música antiga tinha `funcionou=true`. Cartão visual novo com resultado nulo herda true e o leitor diz `cartão visual sugerido (ajudou antes)`. | Sugestão passa a estratégia experimentada/eficaz sem relato correspondente. |
| `renova_tipo_e_data_da_entrada_inteira` | Padrão de janeiro não é atual antes; nova menção com tipo nulo herda padrão e data de hoje; `pontoDificilAtual` retorna banho. | Data e recorrência não são propriedade isolada de cada alegação. |
| `transicoes_write_error_silencioso` | Update retorna erro, função resolve void, Perfil intacto, sem aviso. | Catch de exceção não cobre erro devolvido pelo Supabase. |
| `transicoes_sem_perfil_perdidas` | Sem linha, função resolve sem escrita. | Não existe garantia de “entra na próxima” só pelo comentário. |
| `evento_data_fallback_hoje` | Evento sem data do modelo recebe hoje e `fonte=ayla`. | A migração admite data do acontecimento **ou de quando foi notado**; o fallback não é por si uma data falsa. A lacuna é perder a distinção no leitor, que mostra uma data única. |
| `evento_distinto_suprimido_por_tipo` | Marco prévio “aprendeu a apontar” impede salvar “começou a falar palavras”, mesmo distintos. | Dedup grosseiro é perda de memória legítima. |
| Três controles | Adaptação não pendente é rejeitada; resultado explicitamente falso da rotina é preservado; insert de evento rejeitado já gera log de erro. | Não desfazer controles reais nem registrar como defeito algo já coberto. |

## Autoridade e limites de prova

As migrations locais `0002_rls.sql:39` e `0007_rules_engine.sql:167` contêm policies por família para Perfil e adaptações. Portanto, ausência de filtro familiar no helper **não prova acesso cruzado em produção**; o duplo não implementa RLS. Faltam guardas de aplicação independentes e a prova da policy efetiva pertence ao G00/segurança autorizado, não a esta investigação.

No código de migration examinado, `regras_eventos_log` permite SELECT à família e ALL ao admin (`0007:181–189`). Não foi localizada outra definição desse log nas migrations. É uma possível incompatibilidade com inserts pelo cliente autenticado familiar; instalação/efeito real não foram verificados. Não corrigir criando acesso amplo ou usando service role no caminho familiar sem revisão própria.

O ETL tem três triggers `AFTER INSERT`. A busca por redefinições desses nomes/funções e `AFTER UPDATE` nas migrations não encontrou manutenção equivalente após update destas fontes. Isso sustenta a lacuna arquitetural de atualização, mas **não é teste runtime de trigger**. O backfill com `ignoreDuplicates` também não atualiza versões existentes. A consulta real de produção e um ensaio em Postgres isolado continuam pendentes.

`eventos_membro` e `ayla_eventos_longitudinais` são estruturas existentes, com consumidores diferentes. Esta frente não criou outra memória e não propõe acrescentar uma nova fonte ao prompt. PEND-148 exige primeiro decidir convivência e deduplicação das fontes já presentes.

## Proposta mínima para revisão central

1. **Adaptação de conhecimento:** usar o aplicador canônico C2, alvo explícito conferido na sessão e membro validado. Identificar o ato por adaptação/payload, sem LLM novo. Registrar hipótese/sugestão aceita com origem do algoritmo e do ato, sem converter o clique em novo relato factual sobre a criança. Guardar IDs aplicados no JSON de snapshot/resultado existente e reverter por retirada desses IDs, preservando outras revisões. Checar status/log separadamente, com recibo de sucesso parcial e retry idempotente; não chamar tudo de transação atômica se são tabelas diferentes.
2. **Configuração de regras/horários:** conferir erro e linha/recibo; separar sucesso principal de falha de auditoria; família explícita. Não transformar horário, snooze ou silêncio em fatos da criança. Rever a policy de auditoria em missão autorizada antes de presumir log garantido.
3. **Transições:** primeiro passar alvo e fonte autorizados do turno ao mesmo aplicador, eliminando a escrita paralela. Estratégia, resultado, recorrência e data não podem ser herdados como uma alegação única: nova estratégia sem novo resultado começa sem resultado; editar/observar momento não rejuvenesce tipo/resultado antigos. O namespace existente `regulacao.transicoes` tem lista de estratégias; definir o mapeamento e a projeção do array atual com a frente C antes de implementar, sem inventar subcampo ou ampliar silenciosamente a whitelist estrutural. Não duplicar ledger nem criar segundo writer de JSON.
4. **Eventos:** preservar log de erro existente. Revisar dedup por identidade/conteúdo/fonte em vez de só tipo, e registrar a distinção entre data declarada e data notada. O schema atual exige `data NOT NULL` e não tem metadata de fonte/certeza; a solução integral pode exigir alteração de schema e leitores — explicitar essa dependência, sem presumir resolvê-la apenas por prompt.
5. **ETL:** em Postgres isolado, testar insert → atribuir membro por update, diário → corrigir texto por update, repetição/idempotência, retirada/exclusão e falha controlada. Só depois propor manutenção por chave de origem/revisão nas estruturas existentes. Não rodar backfill real nem instalar migration nesta etapa.

Testes futuros necessários: erro e zero linha em cada escrita; alvo de outra família/irmão; CAS concorrente; retry após Perfil aplicado e status falho; reversão após edição posterior; proposta aceita versus relato; estratégia sugerida/recusada/tentada/resultado; datas distintas por alegação; dedup de dois eventos legítimos do mesmo tipo; manutenção de origem/revisão do ETL. A execução funcional depende de liberação central e escopos de arquivos isolados.
