# Frente E — Combinados e feedback

Data: 28/11/2026. Escopo: auditoria de código e preparação local, sem execução funcional.

**Veredito: PASSOU COM RESSALVAS como inventário; G05/G06 NÃO encerrados.** A cadeia V5.1 completa, a integração entre canais e a confirmação de todas as escritas continuam sem prova. Nada deste relatório comprova funcionamento em produção.

## Referência e limites

Checkout: `C:\Users\karin\.codex\worktrees\dashboard-demo-20261201\Kolo Família`.
Branch: `codex/dashboard-demo-20261201`.
HEAD: `488d52f5bad3cff6861ce68370f44e6316c2218f`, **com trabalho local de outras frentes**. Os caminhos abaixo são relativos a esse checkout. O manifesto registra hashes dos arquivos examinados na coleta; eles não representam um commit integrado nem um snapshot da candidata principal.

**FATO:** foram consultados os protocolos, as fichas PEND-023/PEND-217, migrations e código local. Não houve consulta a linhas familiares, banco, Preview, valores de ambiente, modelo, rede nem disparo de mensagem. Não foram executados testes nesta frente. A lista de casos é proposta de aceite, não resultado.

**FATO:** tentativa de identificar a versão do worktree V5 separado por `git -C` retornou acesso negado. A cadeia V5.1 desse outro worktree não foi auditada; deve ser conciliada pelo integrador. A ausência apontada aqui refere-se aos contratos examinados neste checkout, não prova inexistência em outras branches.

## 1. Inventário reutilizável

| Estrutura / entrada | O que existe no código | Limite para G05/G06 e V5.1 |
|---|---|---|
| `supabase/migrations/0036_planos.sql:8` | `planos` com família, membro opcional, conversa opcional, título, tema, seções e datas | Artefato gerado não comprova escolha, tentativa nem conquista. Esquema examinado não explicita prioridade, pausado/encerrado ou os cinco estados |
| `supabase/migrations/0037_plano_feedback.sql:6` | Quatro resultados, nota, data e marca de seguimento no próprio plano | Último resultado apenas; sem histórico de tentativas, canal de cada resultado ou confirmação de conquista |
| `supabase/migrations/0075_rotina_resultado.sql:1` | Reusa os quatro campos de resultado em `rotinas` | Mesma limitação; não duplicar esse vocabulário nem tratá-lo como nota de satisfação |
| `apps/web/src/lib/ludico/rotina-resultado.ts:19` | `ResultadoRotina`, `RespostaFeedback`, tradutor e escrita conferida `gravarResultadoDaRotina` | Bom padrão de confirmação para reaproveitar, mas sem evento de tentativa individual e sem validação explícita de membro no writer |
| `apps/web/src/app/(app)/ludico/rotinas/actions.ts:587` | `registrarResultadoRotina` resolve família e chama o writer compartilhado | Atende resultado atual da rotina; não comprova continuidade de um Plano V5.1 |
| `apps/web/src/app/(app)/planos/actions.ts:34` | `registrarResultadoPlano` grava resultado, nota e data | Confere `error`, mas não confere linha afetada; veja E-F01 |
| `apps/web/src/app/(app)/planos/[id]/plano-resultado.tsx:29` | Pergunta se testou e como foi; seleção e texto inicialmente vazios quando não existe resposta | Quatro escolhas e nota opcional; não há confirmação separada de conquista nem avaliação específica da orientação |
| `apps/web/src/lib/ayla/rotina-feedback.ts:83` | Classifica relato sobre rotina e propõe preservar, ajustar, simplificar ou aposentar | Negação e recusa não são estados completos; ver E-F03/E-F04 |
| `apps/web/src/lib/ayla/rotina-guiada.ts:3361` | `lerFeedbackDaRotina` exige rotina da família/membro e âncora no artefato | Escolhe a última rotina do membro; não resolve várias rotinas/plano alvo |
| `apps/web/src/lib/ayla/rotina-guiada.ts:3388` | `editarRotina` registra relato e resultado antes de editar | Escrita paralela ao writer Web, sem conferir `error` e sem retorno de linha; ver E-F02 |
| `supabase/migrations/0001_init.sql:148` | `diarios`: família, membro obrigatório, data, conquista/desafio/observação, origem app/ayla e timestamps | Fonte de evolução fora de Plano, porém `conquista` sozinha não equivale à confirmação V5.1 |
| `apps/web/src/app/(app)/conversar/actions.ts:517` | `confirmarAtualizacao`, incluindo diário em :640, após proposta de atualização | Preserva evolução fora do Plano; origem é canal app, não procedência completa de cada enunciado; depende da auditoria G02 |
| `supabase/migrations/0020_ayla_eventos_etl.sql:141` | Diário produz evento longitudinal `conquista_relatada`, com origem/source e chave do diário | Reutilizar origem existente; evento relatado não pode virar conquista confirmada por renomeação. Trigger examinado é `AFTER INSERT` (:246), correções/exclusões precisam da validação G02 |
| `apps/web/src/app/(app)/evolucao/page.tsx:189` | Lê diários e resultados de planos filtrados por família e membro | Não substituir tela nem consolidar com feedback de orientação nesta frente |
| `apps/web/src/lib/kolo-vivo/subcampos.ts:357` | Campo de combinados de tempo no Perfil | Contexto descritivo, não contrato de compromisso aceito por plano, tentativa ou lembrete autorizado |
| `supabase/migrations/0056_feedbacks.sql:15` | Comentários qualitativos: ajuda/ayla, tipo, texto, família/usuário, status e datas | Não inclui membro/plano/turno, estrelas 1–5 ou resultado de intervenção |
| `apps/web/src/app/(app)/ajuda/actions.ts:169` | Coleta elogio/sugestão/reclamação pela Ajuda | A coleta existe, mas não confirma adequadamente gravação; ver E-F05 |
| `apps/web/src/lib/analytics/feedback.ts:19` | Leitura da coleta de feedback para o dashboard | Falha de query pode aparentar vazio; individualização tem conflito com a frente dashboard, ver E-F08 |
| `supabase/migrations/0008_beta.sql:41` e `apps/web/src/app/(app)/painel/nps-actions.ts:16` | NPS 0–10 de produto, comentário e contexto d7/d30/manual | Não reutilizar NPS como estrelas da orientação ou resposta sobre tentativa |

## 2. Correspondência dos cinco estados aprovados

| Estado V5.1 | Correspondência possível | O que NÃO pode ser inferido |
|---|---|---|
| Proposto | Conteúdo de seção de plano / proposta conversacional | Gerar, abrir ou ler não significa escolha |
| Escolhido | Relato explícito de escolha no histórico; conciliar contrato da candidata V5.1 | Escolher não prova tentativa nem autoriza lembrete |
| Tentado | Relato de execução da família | Marcar tarefa pronta, abrir Experimentar ou dizer “vou tentar” não comprova tentativa de estratégia |
| Resultado observado | `resultado`, `resultado_nota`, `resultado_em` existentes, depois de confirmar o alvo | `funcionou`/`parcial` não promove automaticamente para conquista |
| Conquista confirmada | Diário/evento existentes podem guardar o relato após melhoria descrita e confirmação, conforme contrato G02/V5.1 | Não copiar todo resultado positivo para `diarios.conquista`; não transformar inferência da Ayla em fala familiar |

**FATO:** não foi localizada nos contratos acima uma cadeia explícita com os cinco eventos, histórico por tentativa e confirmação separada. **PROPOSTA:** conciliar o que a V5.1 já representa, antes de decidir qualquer extensão. Não está sendo criado contrato compartilhado, tabela ou migração nesta entrega. Campos JSON existentes não devem virar um depósito informal para contornar garantias de histórico e isolamento.

**PROPOSTA:** “Aprendizado” permanece dentro do resultado relatado, e não sexto estado. “Recomendação recusada”, “não experimentado”, “tentativa sem melhora” e “resultado positivo” continuam distintos; a satisfação com a conversa também é independente.

## 3. Identidade, procedência, datas e confirmação

| Caminho | Família / membro / plano | Origem e data disponíveis | Escrita realmente conferida no código? | Leitura posterior |
|---|---|---|---|---|
| Web, resultado de plano | Resolve família; filtro plano+família; membro herdado do plano, sem nova validação no writer | Data da gravação; nota da UI; sem canal/autor por versão | `error` apenas (:41–55); zero linhas ainda pode devolver sucesso | `ia/plano.ts:666–700` lê resultados por família e membro; `evolucao/page.tsx:231` os mostra |
| Web, resultado de rotina | Resolve família; filtros rotina+família; membro herdado da rotina | Data da gravação; nota WA é preservada | **Sim, error + linha retornada** (`rotina-resultado.ts:80–97`) | Leitura na página e exclusão da fila de follow-up por resultado existente |
| WhatsApp, resultado de rotina | Resolve membro antes do feedback; leitor filtra família+membro; seleciona última rotina | Texto do turno truncado a 500 e data do processamento | **Não** (`rotina-guiada.ts:3446–3455`); update filtra só id após leitura restrita | Resultado alimenta artefato/follow-up; envio ao gerador da conversa seguinte não demonstrado |
| Web, atualização confirmada e diário | Conversa recuperada na família; membro da conversa | Data local de gravação; origem app | Insert confere `error` (:641–650) | Diário/Evolução; procedência do conteúdo/modelo depende G02 |
| Ajuda, comentário | Lookup de família pelo user_id dono; pode ficar null; sem criança/plano | origem ajuda + created_at | **Não** (:253–259); catch externo também não interrompe resposta | Dashboard lê `feedbacks`; sem vínculo ao turno de orientação |
| Painel, NPS | Família pelo contexto autenticado, usuário autenticado | d7/d30/manual + created_at | Insert confere `error` | Métrica produto; sem vínculo a tentativa |

**INFERÊNCIA:** o writer de rotina que retorna id é o padrão mais próximo de “só afirmar que salvou depois de confirmar”. Reusar o padrão não resolve sozinho procedência, concorrência, histórico nem duas crianças: essas provas continuam necessárias.

**FATO:** `resultado_em` é data de gravação, não necessariamente a data em que a tentativa ocorreu. `origem=app/ayla` distingue canal/fluxo, não fato relatado de hipótese. Na ausência de prova, registros legados não devem ganhar autoria familiar nem precisão temporal inventada.

## 4. Continuidade entre canais

| Capacidade | Web | WhatsApp oficial | Legacy |
|---|---|---|---|
| Resultado no artefato existente | Actions/telas reais em código | Handler compartilhado do orchestrator fica antes da escolha do gerador (:3733–3768 vs oficial :4176+); pode atuar antes do oficial | Mesmo handler anterior ao gerador; não é necessário reimplementar resultado em cada personalidade |
| Identidade de criança | Herdada da conversa/artefato e família autenticada | `alvoDaRotina`, pergunta quando ambíguo (:3733–3736) | Mesmo percurso comum para rotina |
| Várias rotinas/planos do mesmo membro | Artefato pelo id da página | Última rotina por membro não prova que é o artefato mencionado | Mesmo limite |
| Aprender para próximo plano | `carregarAprendizado` no gerador de planos, filtro família+membro | Não comprova que o mesmo resumo chega ao Core oficial em toda resposta | Não comprova uso em toda resposta Legacy |
| Link de retomada | `/planos/[id]`, `/ludico/rotinas/[id]` | Helpers geram magic link; resultado da tentativa não é consentimento de envio | Mesmos links quando caminho é acionado |
| Orientação 1–5 vinculada a turno | Não encontrada nos contratos examinados | Não encontrada | Não encontrada |

**FATO:** geração/retomada/follow-up de planos no WhatsApp são guardados por `planosWhatsappLigados()` (`plano-disponibilidade.ts:9`), com suspensão registrada em PEND-217. O valor ativo não foi consultado. Não religar a flag sob a justificativa de integrar G05.

**FATO:** `sendPlanoSeguimento` (:520) e `sendRotinaSeguimento` (:586) usam `podeEnviarProativa`, geram link e só tentam marcar seguimento após `r.enviada`. A marca de seguimento (:566/:635) não confere erro/linha e não faz reserva anterior ao envio. Isso não comprova “no máximo um” sob concorrência. Tampouco comprova consentimento com canal+frequência+horário de um lembrete V5.1.

**PROPOSTA:** manter lembretes V5.1 desligados até consentimento específico. Não tratar políticas gerais de envio, trial, marketing ou oferta comercial como autorização para acompanhar um combinado. Não executar proativas nesta bancada.

## 5. Falhas e lacunas para conciliação — nada corrigido

| ID local | Evidência / causa | Correção mínima proposta e aceite |
|---|---|---|
| E-F01 | Plano devolve sucesso com erro nulo mesmo sem linha afetada (`planos/actions.ts:41–55`) | Conferir linha do plano da família; família errada/plano inexistente/falha devolvem erro e UI não confirma |
| E-F02 | WA escreve resultado fora do writer Web; `.then(undefined,...)` não inspeciona `error` retornado pelo Supabase (`rotina-guiada.ts:3446–3455`) | Reconciliar com aplicador de resultado já existente; teste antes/depois de erro, zero linha e retomada. Não trocar silenciosamente assinatura compartilhada |
| E-F03 | “Quero ajustar” vira `nao_funcionou` (`rotina-resultado.ts:31–34`). **Confirmado por leitura, não reproduzido por execução nesta auditoria** | Ajustar não implica tentou/falhou; preservar estado até relato. Positivo: “usei e não ajudou” registra resultado; negativo: “ainda nem usamos, quero ajustar” não |
| E-F04 | Classificador usa “sozinho” sem negação e “não usamos mais” como funcionou (`rotina-feedback.ts:50–54,89,99`) | Casos contrastivos com e sem negação/abandono; não promover habilidade ou eficácia. **Achado de leitura, ainda não reproduzido por execução** |
| E-F05 | Ajuda não checa retorno do insert; catch preserva resposta de confirmação (`ajuda/actions.ts:169–173,253–261`) | Confirmar escrita antes de falar em registro; notificação é independente e não substitui persistência. Teste nunca pode chamar o notificador real |
| E-F06 | Identidade da rotina é “última” do membro, não escolha inequívoca de artefato (`rotina-guiada.ts:3368–3382,3421–3429`) | Reusar alvo explícito da conversa/rota se houver; ambiguidades perguntam antes de escrever. Dois planos/rotinas do mesmo filho têm teste próprio |
| E-F07 | Um conjunto de colunas é sobrescrito a cada resultado; data de processamento apenas | Não prometer história de múltiplas tentativas. Conciliar eventos/histórico da V5.1 e G02 antes de extensão separada |
| E-F08 | Leitor do feedback mistura erro e vazio (`analytics/feedback.ts:21–26`); tela de dashboard individualiza comentários | Separar erro de vazio; conciliar com responsável do dashboard agregado/Admin. Não alterar contagem comercial ou contratos da outra frente |
| E-F09 | Marcas de follow-up sem conferência nem reserva atômica | Prova de concorrência/idempotência antes de afirmar envio único; não inventar lock em memória nem duplicar fila |
| E-F10 | UI de rotina marca resultado otimista e agradece antes do retorno (`rotina-editor.tsx:810–824,853–857`), embora reverta ao falhar | Distinguir salvando de confirmado; resposta atrasada não deve reverter escolha mais nova. Teste de duas respostas em ordem invertida |

Esses IDs E-F são índices deste relatório, **não PEND novas**. PEND-023 já registra o problema de feedback transformar orientações futuras; G02/PEND-018 cobre a integridade da memória. O integrador decide como conciliar os achados sem duplicar fichas. Nenhuma ficha PEND foi editada por esta frente.

### Vínculos às fichas existentes — para atualização pelo integrador

| Ficha existente | Achados a conciliar | Motivo |
|---|---|---|
| **PEND-023 — Feedback da família e aprendizado** (`docs/PENDENCIAS.md:4114`) | E-F01, E-F02, **E-F03**, E-F05, E-F07, E-F08 e E-F10 | Distinguir desejo de ajuste de resultado; confirmar escrita e leitura posterior; avaliar a orientação sem inventar eficácia |
| **PEND-004 — Rotina Visual** (`docs/PENDENCIAS.md:1768`) | E-F02, **E-F03**, E-F04, E-F06 e E-F09 | A rotina já possui feedback e seguimento; não entregar uma segunda implementação nem confundir edição com tentativa |
| **PEND-018 — Memória e retrato da criança** (`docs/PENDENCIAS.md:3698`) | E-F01, E-F02, E-F06, E-F07 e E-F10 | Identidade, procedência, correções, replay e histórico; conferir a própria escrita é necessário para não afirmar memória inexistente |
| **PEND-217 — Reavaliar Plano** (`docs/PENDENCIAS.md:10877`) | G05 / integração com V5.1 | Preservar suspensão e planos antigos; conciliar a decisão posterior da V5.1 sem religar a flag por inferência |

Fichas continuam com seu estado oficial. As relações acima não representam baixa nem criam incidente operacional comprovado.

## 6. Dependências e ordem mínima

1. **Auditoria concluída neste recorte:** guardar inventário/casos e conciliar com o contrato V5.1 já desenvolvido. Não implementar outro Plano ou memória.
2. **G02 primeiro para gravações:** alvo família/membro/plano inequívoco, confirmação, procedência, data, correções/exclusões e replay. Aplicadores já em correção têm prioridade sobre alterações locais em paralelo nos mesmos arquivos.
3. **G03:** conversar sobre um combinado e colher avaliação de forma opcional; não converter cansaço/recusa em tarefa nem pedir nota em crise. Resultado, satisfação e conquista separados. Não elogiar eficácia sem relato.
4. **G04:** guardar vínculo interno às referências realmente usadas quando o rastro já existir. Isso ajuda explicar uma intervenção; não prova que funcionou para a família.
5. **G05:** só ligar combinado ao contrato existente depois da conciliação, com escolha ≠ tentativa e sem lembrete automático. Casos de retomada e duas crianças antes de Preview homologável.
6. **G06:** reaproveitar Ajuda para comentário qualitativo; não mudar seu tipo para rating nem usar NPS como estrelas. Se a nota por orientação exigir vínculo/campo inexistente, apresentar limitação e ajuste separado, sem migrar nesta frente.

**G08 não deve esperar o fechamento integral de G05/G06 para uma prévia de conversa fictícia.** A prévia pode avaliar voz, investigação, orientação e reflexão com ressalva explícita de que não comprova persistência/seguimento. Não pode mostrar sucesso de uma operação que não executou, nem valer como homologação G02/G05/G06/G07/publicação.

## 7. Casos de aceite preparados

O arquivo `CASOS-ACEITE.json` contém 18 casos fictícios com estado inicial, ação, oráculo e camadas. Todos estão **NÃO EXECUTADOS**. Usar modelos e banco simulados ou banco descartável confirmado, sem notificador real. Os nomes A/B são alvos abstratos, não IDs de famílias existentes.

Suítes existentes localizadas e lidas: `lib/ludico/rotina-resultado.test.ts` (vocabulário, isolamento, erro/zero linha, preservação de nota); `lib/ayla/rotina-feedback.test.ts` (classificação, âncora, membro, seguimento); `lib/ia/plano-aprendizado.test.ts` (carregar uma vez). Não foram executadas, e várias verificam texto-fonte, portanto não constituem prova de isolamento operacional ou continuidade integral.

## 8. Risco, latência e reversão

**FATO:** não há diff funcional desta frente e não houve medição de latência ou tokens. Nenhuma afirmação de latência constante pode ser feita.

**PROPOSTA:** em eventual implementação, comparar o mesmo caso/canal antes/depois: número de queries, p50/p95, erro/zero linha, payload/tokens de contexto e número de chamadas ao modelo. Confirmar linha por `.select` pode reutilizar a escrita existente, mas o impacto precisa ser medido. Não acrescentar chamada ao modelo para converter feedback em “certeza”.

**PROPOSTA:** mudanças de confirmação podem ser entregues separadas da evolução de estados. Preservar contratos atuais e recuperar a versão anterior de cada mudança aprovada, sem apagar resultados existentes. Mudança que depender de esquema exige plano específico; não inferir reversão segura de dados por mero rollback de código.

## Fechamento

- Confirmado em produção: **nada nesta frente**.
- Confirmado em código local: estruturas e caminhos listados; lacunas de checagem e de semântica acima.
- Não testado: banco, isolamento real, continuidade de turnos/canais, estado V5.1 integrado, lembretes e rating por orientação.
- G05: preparação; G06: preparação; nenhum gate encerrado por esta auditoria.
- Próxima liberação: conciliação do contrato V5.1 e dos writers com o integrador/G02 antes de qualquer mudança compartilhada; prévia G08 continua possível com as ressalvas indicadas.
- Arquivos funcionais alterados por esta frente: **nenhum**. PEND criadas/alteradas/concluídas: **nenhuma**.
