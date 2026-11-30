# V5 — avaliação de dados, memória e continuidade

25/11/2026. Frente C, somente leitura e proposta. Fontes: `C:/Users/karin/Downloads/01-especificacao-plano-ayla-v5.md` e `02-prompts-em-sequencia.md`, além do código/schema local indicado abaixo. Os prompts anexados descrevem etapas futuras; não foram executados como ordens de implementação. O protótipo HTML não foi aberto nesta frente; aparência e comportamento visual não foram validados.

**Veredito: PASSOU COM RESSALVAS como direção de produto; implementação ainda não liberada por esta revisão.** Web primeiro é compatível com a arquitetura, desde que o estado do plano pertença ao domínio compartilhado, não a um chat/estado local de tela. WhatsApp deve depois consumir o mesmo plano e suas versões. O schema sugerido não está pronto para implementação literal: mistura documento gerado, hipóteses, escolhas, execução, resultados, leitura de tela e agendamento num objeto sem revisões/atores/recibos suficientes.

Nenhum app, teste, contrato compartilhado, PEND ou migração foi alterado. Nenhum banco, API, modelo, envio, agendamento, ambiente ou dado de família real foi acessado. H02 permanece congelada. Esta fotografia de código não demonstra versão, configuração ou comportamento de produção.

**Decisões diretas posteriores incorporadas, prevalecendo sobre os anexos:** vários planos ativos por criança, um prioritário, sem pausar automaticamente ao criar outro; olhares completos por padrão, guia opcional; Perfil sem confirmação item a item, avanço normal e correção pontual, confirmação obrigatória somente de dados críticos a definir; Evolução também recebe registros pertinentes da conversa livre. As seis prioridades são reaproveitamento, prioridade/histórico, sucesso após recibo, reuso/custo de gerações, capacidades reais de áudio/cron e compatibilidade com Perfil/Evolução. Nenhuma dessas decisões autoriza implementação ou envio nesta revisão.

## 1. O que já existe de fato

Os caminhos curtos da tabela são relativos a `apps/web/src/`; SQL é relativo à raiz. São evidências de implementação/schema, não comprovação de instalação.

| Necessidade V5 | Entidade/caminho existente | Reaproveitamento e limite |
|---|---|---|
| Família, responsável e coacesso | `family_accounts`, `family_profiles`, `family_acessos`; `lib/auth/current-family.ts:17` usa a mesma resolução de família do RLS; migração `0045_co_acesso.sql` | Reusar autorização existente. Família não identifica qual pessoa fez cada ato; `user/mae` é papel, não ID do ator. Não alterar billing/onboarding para suportar o plano |
| Criança/pessoa focal | `membros_atipicos`, Perfil por membro e identidade/proveniência local C2 | Reusar ID canônico e qualificação da idade/origem. Nunca eleger primeiro filho porque um campo chegou vazio. A UI atual de `conversar-form.tsx` inicializa `membros[0]`; V5 precisa esclarecer alvo em famílias com irmãos, sem presumir escolha humana |
| Conversa Web | `conversas`, `mensagens_skill` em `0001_init.sql:365–396`; `conversar/actions.ts:66,112` | Mensagens já são linhas separadas; não recriar `mensagens[]` num JSON de Conversa. Há vínculo família/membro e papel/data. Não há nessa definição ator individual, revisão de transcrição ou vínculo explícito ao ciclo do plano |
| Conversa WhatsApp | `ayla_messages` e processamento pelo `orchestrator` | Armazena entrada/saída e alvo por mensagem. H02 confere atribuição antes do modelo e preserva irmãos. Não é a mesma tabela/conversa Web; a ponte precisa referenciar o mesmo plano/ciclo, sem copiar duas histórias como autoridades |
| Plano atual | `planos`, `0036_planos.sql:8–29`: família, membro, conversa, título, tema, `secoes` JSON, origem e timestamps | Bom ponto de identidade/URL e documento renderizado. Não possui os estados V5 ativo/pausado/concluído, respostas por pergunta, revisão do combinado, semana ou histórico de tentativas |
| Criação/ajuste do plano | `conversar/actions.ts:255–359`; `planos/actions.ts:100–227`; `lib/ia/plano.ts` | Já cria uma linha e gera conteúdo em background. Esse recibo inicial significa solicitação/documento em montagem, não plano V5 ativado. Ajuste substitui seções e restaura conteúdo em erro; não é versionamento imutável ou CAS de jornada |
| Resultado percebido | `0037_plano_feedback.sql`; `planos/actions.ts:34–61` | Guarda um único resultado agregado e comentário por plano: funcionou/parcial/não funcionou/não testou. Não representa tentativas por dia, adaptação, apoio e resultado por episódio; `resultado_nota` é texto, não estrelas |
| Aprendizado anterior | `lib/ia/plano.ts:665–701` lê até oito resultados por alvo; `lib/conducao/estado-do-turno.ts:220–257` lê um último plano | Reusar como contexto legado qualificado. O leitor de estado usa `limit(1)` e não ID do plano em discussão; não prova retomada correta quando dois planos coexistem. O bloco de aprendizado exclui não testado, portanto não dá contexto completo das intenções/pendências |
| Diário e conquistas | `diarios`, `0001_init.sql:148–175`; actions e helpers C2 de origem/confirmar diário | Já há relato/hipótese do gatilho, contexto do adulto e recibo do relato. Não contém FK do plano/ciclo no schema examinado; não preencher um diário artificial por cada tela. Registro semanal pode produzir um diário somente pelo fluxo legitimamente escolhido e referenciado |
| Perfil com procedência | `kolo-vivo/conhecimento.ts:69–125,135–223`, `incorporar.ts:176–294`, `confirmar-web.ts:10–128` | Reusar leitura qualificada e escrita referenciada, com natureza, origem/data, retirada, CAS e recibo. Não criar outro retrato factual dentro do plano nem alterar o Perfil para acomodar progresso de telas |
| Lembrete/retorno existente | `0037` tem `seguimento_enviado_em`; cron `runSeguimento:1018`; `orchestrator.sendPlanoSeguimento:521` | É follow-up legado em janela de dias, não agenda semanal configurável V5. Seleciona um plano mais antigo por família. Há suspensão operacional de Plano no WA (`plano-disponibilidade.ts`); não remover/religar por causa da V5 |
| Áudio | `lib/ayla/transcribe.ts:23` e webhook WA `route.ts:105–125` | STT de URL de áudio entregue pelo provedor, com fallback. Não é captura/upload/transcrição Web. No fluxo Web examinado há textarea e stream de texto; não encontrei MediaRecorder/getUserMedia ou porta de STT Web nesse recorte |
| Feedback da orientação | Resultado do plano, NPS e feedback de produto existentes têm significados distintos | A escala verbal V5 (“me ajudou muito”, “ajudou”, “ainda não sei”, “não ajudou”) precisa de instrumento/versionamento próprios; não convertê-la em eficácia, NPS ou 1–5 sem regra aprovada |

O anexo afirma que o app está em Base44; o checkout examinado é Next.js/Supabase. Esta revisão consegue mapear esse checkout, sem acesso demonstrado ao runtime Base44. O integrador precisa fixar o alvo de entrega antes de uma migração ou integração. Isso não exige reabrir a decisão Web primeiro, já indicada pela usuária.

## 2. Correções de base antes de ligar uma nova UI

As observações abaixo são por leitura; não houve reprodução de defeito ou medição de incidência nesta revisão. São condições a provar/corrigir em etapas curtas, não autorização para editar agora.

| Porta / evidência | Risco para V5 | Prova necessária antes de depender dela |
|---|---|---|
| `criarConversa`, actions:82–100 | Confere inserção da conversa, mas não confere erro/linha da primeira mensagem. Pode devolver conversa criada sem o relato que deveria ser fonte | Erro e zero linhas na mensagem não podem resultar em confirmação do relato; tratar criação parcial de forma recuperável e idempotente |
| `criarConversaSchema`/insert:60–87 | Recebe ID do membro, mas esse trecho não revalida pertencimento/ativo antes do insert. RLS da família e FK simples não substituem prova de coerência família↔membro | Alvo de outra família, inativo, família geral e irmãos; confirmar constraints/policies efetivamente responsáveis antes de alegar segurança |
| `adicionarMensagemUsuario:112–144` | Confere erro, mas não retorna/confere ID da mensagem gravada. V5 precisa referenciar fonte específica, não só “ok” | Retorno persistido com ID, alvo, papel, data e revisão/identidade de operação; retry sem duplicar mensagem |
| Geração/ajuste `after`: `conversar/actions.ts:334–354`, `planos/actions.ts:178–221` | Updates posteriores não conferem erro/linha e podem concorrer. Ajuste antigo pode terminar depois de um novo e sobrescrevê-lo; rollback em memória pode restaurar versão obsoleta | Revisão/operation ID esperado; resultado final conferido; stale completion rejeitado; geração/erro/ativo distintos; nunca apagar última versão válida por carregamento |
| Resultado e exclusão do plano, `planos/actions.ts:34–88` | Conferem erro, mas zero linhas não é distinguido de sucesso; não há CAS no resultado | Família/alvo, linha retornada, versão concorrente e replay. “Guardado/atualizado/excluído” só depois do recibo adequado |
| Leitura de acompanhamento e roteamento atual | Último plano do membro ou mais antigo da família pode ser diferente daquele retomado na mensagem | Carry `planoId` e ciclo/revisão no contexto da ação/retorno, relidos e autorizados no servidor; ambiguidade não escolhe arbitrariamente |

Não converter “está na tela”, resposta em estado React, seleção marcada, `passo_lido`, modelo devolveu JSON ou pergunta respondida em “salvo”. Um rascunho só está salvo após escrita confirmada e releitura; leitura de uma tela não prova compreensão/aceite do conteúdo. Erro de salvamento não pode avançar silenciosamente nem fabricar a frase “✓ Guardado no seu plano”.

## 3. O JSON monolítico sugerido precisa ser dividido por responsabilidade

JSON continua útil para conteúdo e snapshots pequenos. O problema não é o tipo JSON: é misturar tudo num único objeto que vários atores/canais/gerações substituem, sem versão e sem transição validada.

Um único `Plano` com respostas, olhares, caminhos, tentativas, lembretes, avaliação e progresso de leitura cria contenção: duas abas, dois responsáveis e uma conclusão de IA podem gravar versões diferentes. Deep merge não resolve exclusão, ordem, revisão da fonte, recusa ou dependências entre respostas. CAS impede perda silenciosa, mas ainda exige tratar conflito; sozinho não produz histórico imutável nem transação com o diário/agenda.

**Menor desenho a propor na próxima etapa, sem SQL nesta revisão:**

1. Preservar `planos.id`/família/membro e compatibilidade das telas antigas. Distinguir plano legado de jornada V5 por versão explícita de schema; não inferir “ativo” de seções preenchidas nem marcar plano antigo como consentido.
2. Manter conteúdo gerado como versão/snapshot referenciado: modelo/comportamento/schema e versões editoriais efetivamente usadas, fonte do caso e revisão das respostas. Separar estado da geração de estado do plano. Regerar uma leitura não reescreve o aceite dado à leitura anterior.
3. Dar identidade estável e versão às perguntas/opções/desafios/caminhos; título e posição na lista não são IDs. Respostas revisadas guardam ator, fonte/canal, instante e a versão da pergunta. “Não sei”, “nenhuma”, recusou, não respondeu e falhou ao salvar são estados diferentes.
4. Combinado é uma revisão vinculada às escolhas reais e ao plano/ciclo. A sugestão pré-preenchida do primeiro caminho deve continuar identificada como sugestão até o ato de escolha/ativação correspondente; não atribuir à família horário/participante sugerido pelo modelo. **Prioridade de plano é outra relação:** vários ativos podem coexistir; selecionar/criar outro não pausa os anteriores. A eleição do único prioritário por membro precisa ser conferida e concorrente, não uma flag independente que permita dois prioritários. Propor constraint/transação apropriada somente no diff posterior; uma leitura `limit(1)` não garante a regra.
5. Ciclos semanais e tentativas têm cardinalidade própria. O schema examinado não possui equivalente completo de `RegistroSemanal`; propor registros vinculados ao plano/ciclo, em vez de acumular indefinidamente um array no mesmo JSON ou sobrescrever o único `resultado`. Essa é história do uso do plano, **não segunda memória factual da pessoa**. A decisão de tabela/coleção exata vem após mapear consultas e transações necessárias.
6. Preferência de lembrete, intenção agendada e comprovante de envio são entidades/estados distintos. A agenda não pode nascer como efeito implícito de salvar rascunho ou de ativar o plano Web nesta primeira fase.

É necessário definir autoridade para cada campo antes do diff de schema. Perfil C2 continua autoridade dos relatos qualificados sobre a pessoa; conversa continua autoridade da fala; plano mantém suas decisões/versões; recurso continua autoridade de geração/entrega; agenda futura mantém seus próprios estados. Usar referências, evitando cópias divergentes que a Ayla depois leria como fatos independentes.

## 4. Campos de integridade ausentes ou ambíguos na proposta

| Grupo | Precisão mínima a especificar |
|---|---|
| Escopo e atores | Família, membro explícito ou geral; usuário autenticado responsável pelo ato Web; papel da IA/sistema; canal. “Mãe” não identifica automaticamente a pessoa, sobretudo com coacesso; WhatsApp da conta não prova `user_id` do dono em cada fala |
| Revisão e concorrência | `schemaVersion`, revisão esperada e operação idempotente; timestamps de criação/alteração, relação supersede/corrige; ator e razão de correção; ordem da geração e revisão das respostas que a sustentou |
| Fonte citável | ID da mensagem/ação autorizada, revisão ou hash do conteúdo, papel, alvo, data da fonte e trecho/contexto sustentador. Resolver/reler no servidor; não confiar no `trecho_citado` devolvido pelo modelo ou navegador |
| Hipótese e adesão | Autor/natureza da hipótese, suporte e limites; aceitação/recusa/ajuste da leitura pela família, com referente e versão. Aceitar hipótese não muda sua natureza, nem prova estado mental da criança |
| Tempo e precisão | Data do relato ≠ data do acontecimento ≠ registro ≠ confirmação; desconhecido não vira hoje/zero. Episódio com apoio não vira habilidade independente. Bateria da semana é estado/limite informado, não explicação causal |
| Ciclo de vida | Rascunho, ativo, pausado, concluído e falha/pendência de geração separados. Arquivar/recusar/cancelar agenda/excluir/corrigir não são sinônimos; definir releitura e retry após cada um |
| Semana/tentativa | ID de ciclo e combinado usado; data/ocasião e precisão; conforme/adaptado; o que foi feito e apoio; resultado conhecido/desconhecido; relato original e revisão da ficha. Sem oportunidade não é tentativa fracassada |
| Auditoria e privacidade | Ato, referência, versão e resultado; não armazenar pensamentos/transcrição/corpo da conversa em log técnico. Conteúdo sensível permanece no registro autorizado, com política de acesso/retenção a definir |
| Artefatos e agenda | IDs reais do recurso/job, revisão de origem, estado e recibos separados; tema sugerido não é recurso criado; preferência de lembrete não é envio agendado/aceito/entregue |
| Avaliação | Instrumento/versão, referente (orientação/revisão/ciclo), resposta verbal e comentário; satisfação e utilidade percebida separadas de resultado da tentativa/efeito na criança |

Um hash **detecta mudança**, mas não prova autoria, verdade, sujeito ou fidelidade ao áudio. `substring` prova apenas presença literal naquele conteúdo: a mesma expressão pode aparecer em duas mensagens, em fala da Ayla ou em citação que retira “talvez”. Reusar a resolução por fonte e cláusula C2, com escopo e natureza, sem acrescentar um segundo extrator factual ou confiar em um hash enviado pelo cliente.

Há precedente de origem no diário local (`kolo-vivo/origem-diario.ts:5–40`): recibo HMAC do RAW capturado após escrita autenticada. Ele atesta conteúdo/escopo capturado, não certeza semântica ou pessoa falante no áudio. Seu propósito não deve ser reaproveitado como token genérico do plano; qualquer adaptação precisa de escopo/versão próprios e revisão, sem expor segredo nem inventar retroatribuição para legado. Esta revisão não acessou o segredo nem executou o helper.

## 5. “Não mexer no Perfil” e “Certo/Mudou”

A restrição é compatível com **ler** Perfil C2 qualificado e preservar sua interface/schema e sua aprendizagem legítima. Não é compatível com uma V5 que silenciosamente mantenha outro Perfil factual dentro de `respostas` ou que atualize o Perfil canônico por qualquer clique no plano.

A decisão nova elimina a revisão obrigatória item a item. A pessoa avança normalmente e corrige pontualmente quando necessário. A correção factual deve usar o mutador existente com fonte, alvo, natureza, CAS, recibo e releitura; não criar um perfil provisório paralelo no plano. Um relato comum, afirmado e com fonte suficiente pode seguir a aprendizagem C2 normal, sem novo modal de aprovação. Só a alteração crítica/ambígua exige conferência específica antes de promovê-la a dado confirmado. A prévia de Perfil é contexto de ajuda, não formulário compulsório.

**Proposta de dados críticos para a revisão de produto:**

- Troca de alvo/identidade que possa levar registro de uma pessoa a outra; correção de nome de identificação e nascimento exato quando substituir identidade existente ou houver ambiguidade. Idade/faixa aproximada nunca confirma uma data exata por cálculo.
- Diagnóstico/laudo e condição de saúde que seriam armazenados como confirmados; diferenciar suspeita, relato de profissional, documento e interpretação da Ayla. Não exige perguntar novamente se a fonte qualificada já resolve o dado e seu status.
- Medicação, dose, início/interrupção ou restrição clínica relevante, quando houver intenção de registrar como informação atual. A confirmação de cadastro não autoriza aconselhar alteração de tratamento.
- Contato/destino de compartilhamento e mudança de vínculo de acesso, se a jornada vier a permiti-los; continuam sujeitos aos fluxos existentes e fora de uma correção comum do Perfil. Não usar essa lista como autorização para ampliar a área comercial/autenticação.

Os limiares e a UX desses dados ainda são proposta. Confirmação de **ação** (ativação/alteração de agenda, envio/compartilhamento, exclusão ou troca do plano prioritário) é outra categoria: pode ser necessária mesmo sem novo fato sobre a pessoa. Ler uma hipótese, escolher uma frase ou dizer “faz sentido” não executa essas ações.

A Evolução não é saída exclusiva de `RegistroSemanal`. Conversa livre, diário e eventos pertinentes continuam alimentando os escritores existentes com as mesmas guardas de fonte/membro/precisão; um vínculo ao plano pode ser opcional. Não exigir criar/ativar plano para reconhecer uma conquista real, nem duplicar o mesmo episódio por ele aparecer na conversa e no retorno semanal. “Ainda não tentei” e interpretação da Ayla nunca viram conquistas por efeito do fluxo.

Separar também:

- “Faz sentido” → acolhimento/adesão a uma interpretação; não prova fato, diagnóstico, intenção nem eficácia.
- “Quero usar a frase” → escolha de fala de apoio; não prova que foi pronunciada, compreendida ou útil.
- “Quero experimentar” → intenção/aceite específico; não prova tentativa. “Gostei” não é automaticamente combinado aceito.
- “Contar como foi” → relato novo, que pode corrigir o combinado ou a leitura anterior; não preencher lacunas por conveniência.
- Confirmação do rascunho semanal → valida o que a pessoa conferiu, sem transformar inferência em observação direta ou marcar apoio como autonomia.

Olhares completos são o padrão; leitura guiada é opcional. Não condicionar persistência do relato, avanço ou aceite a percorrer quatro passos. `passo_lido` pode servir à retomada visual quando o guia for usado, mas não prova que a hipótese foi compreendida, aceita ou confirmada como fato.

O resumo exemplificado contém uma frase que pode soar como explicação certa sobre a criança (“o pedido ainda não chegou até ela”). Isso precisa continuar hipótese/contexto, se for usado, e não sair no WhatsApp como descoberta factual confirmada. Retirar pensamentos privados da mãe do resumo é necessário, mas não basta se a seleção de frases revelar essas leituras ou as converter em certezas.

## 6. Áudio Web: uma frente real, não só um campo de transcrição

No recorte examinado, o formulário atual usa `texto` com limite de 2.000 caracteres, envia para `criarConversa` e navega a `/conversar/[id]`; a V5 pede conversa na própria home e áudio longo. O pipeline WA baixa áudio por URL temporária e retorna uma string; a existência dele não comprova upload/captura, revisão ou persistência de áudio Web.

Antes de prometer áudio, especificar e provar: captura/permissão/formatos/tamanho; upload autorizado e isolamento; falha/cancelamento; transcrição ligada ao ID de entrada; texto reconhecido versus texto corrigido; ID/versão da pergunta; proposta de marcação pelo modelo versus opções conferidas pela família; política de retenção do áudio. Negar microfone, interromper upload ou falhar STT não pode virar resposta vazia já salva ou opções marcadas como humanas.

Pode-se priorizar o fluxo Web de texto e expor áudio apenas quando a ponta inteira estiver pronta; não simular uma capacidade por ícone. Se o primeiro incremento exige áudio, ele precisa entrar na etapa técnica anterior às telas que dele dependem. Não inventar duração/contagens a partir de relato impreciso nem preencher “tentativas por dia” como se um áudio resumido fosse diário exaustivo.

## 7. Web primeiro e WhatsApp depois: mesmo estado, portas distintas

Compatibilidade não exige unificar tabelas de mensagens. Exige o mesmo identificador de plano, membro, ciclo e revisão nas ações dos dois canais. A porta relê esse alvo, a versão e o consentimento antes de aplicar a ação; resposta solta “sim” ou “foi melhor” não escolhe entre dois planos. Trocar de assunto não apaga desafio guardado nem ativa outro plano por inferência. Plano prioritário é o fallback contextual explicitamente escolhido quando pertinente, não autorização para atribuir qualquer relato livre a esse plano; um referente a outro plano continua prevalecendo.

O estado atual de acompanhamento seleciona o plano mais recente do membro; o cron seleciona um mais antigo por família. Nenhuma política equivale a “aquele plano” em coexistência. O retorno no WA precisa carregar/reconstruir referência confiável à oferta/semana, com fallback que esclareça ambiguidade, sem escolher primeiro filho/plano. Leitura do Web no dia seguinte e leitura no WA devem respeitar pausa, correção e versões anteriores do combinado.

Durante a fase Web, “próxima conversa” pode ser uma preferência/intenção guardada e ação manual “Contar como foi”. Não mostrar data como compromisso de envio se não houver agendamento autorizado e recibo. O botão atual da especificação que abre uma prévia/cópia pode existir sem transporte; o texto deve descrever copiar/prévia, não confirmar que enviou.

O envio e a agenda ficam em etapa própria: seleção do plano/ciclo, fuso e horário, duração, edição/cancelamento, consentimento granular, resumo permitido, dedup por ocorrência, reserva/recibo e revogação antes de publicar. Coacesso pode editar o plano, mas quem pode autorizar mensagem para um telefone precisa seguir a política existente/aprovada. Não aplicar modo “só meu número” por configuração implícita nem disparar teste real nesta revisão.

## 8. Convivência, migração e rollback

Não apagar/substituir Estratégias, Meus Planos, Diário ou Evolução para obter a V5. Preservar IDs/URLs e comportamento de leitura dos planos legados; eles não ganham respostas, consentimento, tentativas, status ou versões de origem que não existem. Um plano legado pode ser exibido como documento anterior; eventual conversão requer revisão explícita, sem backfill que invente jornada vivida.

Propor migração aditiva somente depois do inventário de consumidores e dono de cada campo. Verificar numeração/conflitos em todas as frentes, sobretudo identidade/onboarding e checkout comercial. **Nenhuma necessidade V5 justifica alterar trial, cobrança, OTP, aceite comercial ou coacesso em silêncio.** Reusar autorização/limites existentes; corrigir integridade de conteúdo em missão isolada quando autorizado. Schema encontrado no repositório não comprova schema aplicado.

Rollback precisa desligar a entrada V5 sem perder rascunhos/resultados e sem fazer leitores antigos interpretarem payload novo como `secoes` tradicionais. Planejar expandir→conviver→provar leitura nos dois formatos→só então considerar retirada de implementação antiga. Campo de versão desconhecida deve falhar de modo explícito/conservador; não apagar JSON para “voltar ao legado”. Agenda futura deve ser cancelável/reconciliável separadamente; revert de código não desfaz mensagem enviada nem dados gravados.

Limites C2 preservados: natureza/fonte/data por contribuição, família/membro, histórico/retirada, replay sem ressuscitar dado e CAS com erro/linha conferida. Limites H02 preservados: atribuição de fonte antes do modelo, irmãos intactos e cache do histórico sem mutação. O custo H02 documentado é três leituras + N updates pendentes; isso **não** mede latência Web/WA nem prova que a V5, com múltiplas gerações/transcrições, manterá a latência.

## 9. Sequência recomendada de entregas pequenas

| Etapa proposta | Resultado revisável / gate antes de seguir |
|---|---|
| A — fixar alvo e contrato mínimo | Checkout/runtime de entrega confirmado; um mapa de autoridades/IDs/estados e decisões de coexistência. Sem UI/SQL aplicado |
| B — integridade da base | Reproduzir e corrigir, em escopo autorizado, mensagem inicial/recibos dos planos, CAS/stale generation e vínculo do alvo. Negativos: erro, zero linhas, retry, duas abas, outro membro/família. Não ligar V5 sobre falso sucesso conhecido |
| C — diff de dados e convivência | Proposta aditiva versionada; leitura antiga intacta; rascunho pausa/retoma e um ciclo com fontes/atores, sem agenda. Revisão de conflito comercial e rollback antes de aplicar migração |
| D — fatia vertical Web de texto | Um relato→um desafio→uma distinção relevante→uma hipótese qualificada→uma escolha→combinado salvo→retomada após reload. Interface expressa pendências reais. Não é necessário implementar todas as telas para provar o núcleo |
| E — revisão e múltiplos planos | Voltar/corrigir invalida ou marca revisão dos dependentes; um combinado não muda silenciosamente. Vários ativos/um prioritário, sem pausa automática; duas crianças/dois responsáveis/duas abas; nenhum último/primeiro plano escolhido por conveniência |
| F — áudio Web, se aprovado | Captura→transcrição corrigível→opções sugeridas→conferência→fonte/recibo; falha não avança. Só depois remover a indisponibilidade da UI |
| G — ciclo semanal manual | Ficha rascunho→conferência→registro por episódio/revisão→conquistas proporcionais→próximo passo. Avisos/apoios, participação/repetição e estado adulto distintos; “não deu” sem fracasso |
| H — ponte e acompanhamento WA | Primeiro prévia/cópia e consumo do mesmo plano por leitura; depois envio/agendamento em etapa aprovada com recibos. Manter suspensão vigente até decisão própria |
| I — candidata integrada | Regressão, testes dos dois canais pertinentes, latência útil/completa, revisão humana e rollback. Publicação continua submetida aos gates e à aprovação prevista |

Cada etapa termina com diff concreto, roteiro de teste e aprovação conforme o pedido V5. A revisão atual não executa nenhum dos prompts 1–11. Priorizar o núcleo vertical e a continuidade evita uma grande UI que percorre perguntas sem garantir salvamento ou mudar a orientação conforme as respostas. **Menor PR recomendado antes de ligar UI:** corrigir e provar recibos/identidade na entrada da conversa e fechamento assíncrono do plano, preservando APIs/fluxos comerciais; se a análise de diff mostrar independência, separar essas duas correções. Só depois propor schema aditivo e uma fatia Web que o consuma. Não juntar as doze etapas num PR.

Gerações devem reutilizar a versão válida se entradas/fontes/revisão de comportamento não mudaram. Voltar de tela, reler olhar, alternar guia ou trocar prioridade não deve por si só disparar nova IA. Definir assinatura da geração com versões/referências pertinentes, sem usar hash como prova semântica; concorrência de pedidos equivalentes deve compartilhar ou rejeitar trabalho duplicado com resultado honesto. Medir chamadas, custo e primeira resposta útil/completa da fatia antes de prometer latência. Nenhum cache pode sobreviver a correção factual relevante como se nada tivesse mudado.

## 10. Decisões realmente necessárias

1. **Onde esta versão será entregue?** Confirmar que o repositório Next/Supabase examinado é o alvo, ou identificar a interface concreta com Base44. Não presumir deploy/estado comum entre produtos distintos.
2. **Quais dados críticos exigem a conferência pontual?** Revisar a proposta da seção 5; confirmar que suspeita/hipótese preservam sua natureza sem abrir confirmação para todo relato comum. A decisão de dispensar confirmação item a item já está tomada.
3. **Áudio é condição do primeiro incremento?** Se sim, captura/transcrição/revisão Web entram antes da fatia que promete essa entrada; se não, lançar/revisar primeiro o percurso de texto com a limitação explícita.
4. **Qual o limite de compartilhamento e retenção?** Definir quem da família pode consultar/alterar pensamentos da responsável, o que pode ir ao resumo e por quanto tempo áudio/transcrição/revisões são necessários. Essa decisão de produto/governança não foi presumida nesta análise.

Não é necessário perguntar novamente sobre múltiplos planos, prioridade, pausa automática, guia opcional, conferência item a item ou Evolução pela conversa livre: essas decisões já foram dadas e estão incorporadas. Também não é necessário perguntar se envios/agendamentos reais estão autorizados agora: os anexos e a missão explicitamente os proíbem nesta etapa. Reutilizar Web primeiro; manter perguntas de implementação para o momento em que houver diff revisável e alternativa concreta.

## 11. Entrega e pendências

Único arquivo criado: este documento. Sem testes novos/executados nesta revisão; constatações por código/schema não equivalem a falha reproduzida, produção validada ou garantia clínica. Aplicação das migrações e configuração WA não foram consultadas. Nenhum dado real foi aberto/exportado/enviado a modelo.

Relaciona-se a PEND-018/194/254 (memória/escrita), PEND-023 (retorno), PEND-110 (jornada), PEND-217/218 (suspensão/ponte) e gates G02/G05/G06/G07/G08/G09. Nenhuma ficha foi criada, alterada ou concluída por esta frente. O integrador deve registrar riscos aceitos e requisitos faltantes na fonte oficial antes de implementar. Produção e o fechamento integral dos gates permanecem fora desta revisão.
