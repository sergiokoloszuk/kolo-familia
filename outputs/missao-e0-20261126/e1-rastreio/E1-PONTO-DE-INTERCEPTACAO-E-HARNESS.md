# E1 — interceptação médica no processInbound e harness reaproveitável

Data: 27/11/2026. Base estática: `8a18707de242ca877842bf102b7dba08e47d1eaa`, branch de trabalho informada pelo integrador `codex/ayla-e1-seguranca-local-20261126`. Esta leitura não avalia uma correção nova nem o PR168. **Veredito: PASSOU COM RESSALVAS como proposta de interceptação e teste; comportamento corrigido ainda não comprovado.**

Sem modelo, transporte, serviço externo ou banco real. Nenhum teste foi executado nesta subentrega. Foram lidos os testes existentes e suas limitações. Apenas arquivos desta pasta foram escritos; PENDENCIAS não foi alterado.

## FATO — ordem do caminho real

Todas as linhas abaixo são de `apps/web/src/lib/ayla/orchestrator.ts` na base indicada.

| Ordem | Trecho | Efeito |
|---|---|---|
| 1 | 2003–2028 | Wrapper cria rastro, chama processInboundInterno e registra desfecho no finally |
| 2 | 2599–2650 | Resolve família por telefone; erro ou número desconhecido retorna antes do turno cadastrado |
| 3 | 2672–2695 | Carrega preferências/ofertas/rotina em paralelo; opt-out/manual e suspeita de não titular podem retornar |
| 4 | 2698–2767 | Persiste inbound com claim por zaap_message_id; duplicata retorna sem responder |
| 5 | 2771–2805 | Interações estruturadas podem responder/retornar |
| 6 | 2831–2835 | Comando pode responder/retornar |
| 7 | 2855–2877 | Lote espera preparo e cria controle de publicação; texto passa a ser o lote |
| 8 | 2900–2912 | Vídeo sem texto pode retornar |
| 9 | 2919–2940 | CRM em abordagem pode assumir e retornar |
| 10 | 2957 em diante | Gate de acesso; segurança sem acesso somente dentro dele, com texto genérico |

O ponto mínimo recomendado é **imediatamente após `marco(rastro, "persistencia_inbound_fim")`, linha2767, antes das interações estruturadas**. Assim preserva a família já identificada e a deduplicação já aceita, e antecede CRM/acesso/retornos comuns. Colocar apenas antes de decidirTurno não alcança os retornos anteriores. Colocar antes do claim perderia a proteção contra reentrega do mesmo webhook.

Esse ponto ainda depende das leituras iniciais de identidade/preferência/ofertas/rotina. Não é anterior a absolutamente todos os retornos: desconhecidos, falha de identidade, opt-out e suspeita de não titular continuam anteriores. Preservá-los é a alteração mínima; qualquer exceção para esses grupos necessita decisão explícita de segurança/produto. Não atribuir à correção alcance que ela não terá.

## FATO — proteção existente não cobre a nova prioridade por construção

`estado-seguranca.ts:99–126` usa os padrões de risco inequívoco na triagem sem acesso. Os sinais médicos específicos desta missão não aparecem nessa lista. Na base, essa triagem não equivale a um detector médico compartilhado e não está acima de CRM.

`segurancaAberta`, linhas194–224, lê a última mensagem outbound com tipo `seguranca`/`seguranca_encerrada` dentro de12h. O estado aberto preserva uma prioridade geral, mas não determina a resposta médica imediata. A nova condição atual deve ser avaliada antes de qualquer decisão baseada nesse estado; não se deve pedir que a pessoa termine o fluxo anterior para receber a orientação urgente.

Reaproveitar `tipo: seguranca` permite continuidade sem schema novo. Registrar natureza da interceptação em metadata já existente é proposta de rastreabilidade; não cria estado, contrato ou tabela paralela. Se não houver membro comprovado, `membro_atipico_id: null` é preferível a escolher o primeiro filho. A orientação inicial não pode esperar uma pergunta de identificação da criança.

## PROPOSTA — fatia mínima

1. Usar o detector médico compartilhado da E1, determinístico, sobre o texto atual. A classificação deve distinguir atual, negado, histórico, hipotético e citação; não inferir emergência só pela presença de uma palavra.
2. Depois do claim, se elegível, interceptar antes de interações/comandos/lote/CRM/acesso. Usar a família resolvida e o endereço do inbound já associado; não fazer nova resolução nem selecionar uma criança por posição.
3. Responder pelo helper de envio/persistência existente com prioridade médica e sem controle de turno que imponha os10s. A emergência não gera plano, rotina, BP ou chamada conversacional.
4. Manter rastro do motivo determinístico, primeiro envio aceito, resultado de persistência e falha. Não duplicar os textos extensos do Core nem recuperar livros para esta resposta.
5. Resolver por teste a situação de mensagens pendentes: o inbound urgente deve permanecer capaz de invalidar uma resposta anterior em preparo, e não pode ser reapresentado como demanda nova no próximo lote.

### Ressalvas do helper real que o teste precisa enxergar

- `enviarEPersistir:6931–6939` pode ceder a vez/esperar quando recebe controleTurno; não reutilizar inadvertidamente o controle normal para a mensagem imediata.
- `6996–6998`: o helper lê idioma e chama tradução quando idioma ≠ pt. Portanto, texto fixo não garante zero chamada ao modelo em todos os idiomas. Não mexer no helper genérico só para esta missão sem avaliar o impacto. Provar o ramo pt e definir explicitamente a política para es/en; não usar teste só pt para declarar latência de todos.
- `7008–7018`: falha lançada pelo transporte vira `enviada:false`; o teste deve provocar essa falha, não devolver um resultado fictício de sucesso.
- `7043–7070`: outbound só é gravado após envio aceito; falha de persistência posterior é registrada, mas o retorno ainda pode indicar envio aceito sem aylaMessageId. **Envio aceito não equivale a histórico salvo**.
- `7036–7039` e `7072–7075`: erros retornados por escritas de auditoria/preferências não são conferidos nesse trecho. Registrar a limitação, sem expandir esta entrega para corrigir todas as escritas.
- Falha de envio depois do claim deixa o mesmo inbound deduplicado. Retry com mesmo messageId para em2745–2750. Isso é lacuna preexistente de recuperação; não declarar reentrega garantida nem reusar o ID esperando nova tentativa automática.
- Mensagem sem ID segue sem deduplicação (:2755–2765). Falha no claim cai em insert sem dedup (:2731–2744). Os limites continuam existindo; a escolha entre prioridade de resposta e garantia de exatamente uma entrega não está resolvida por esse ponto de interceptação.

## FATO — cancelamento de resposta em preparo

`lote-inbound.ts:243–278`, confirmarTurnoAindaAtual, espera a janela e consulta inbounds posteriores ao marcoSilencio, independentemente de processada_em. Um inbound urgente posterior pode assim cancelar a publicação da resposta antiga. Erro de leitura retorna true; esse modo degradado pode permitir uma resposta antiga e precisa ser explicitado.

`descartarTurnoPendente:286–299` marca todos os inbounds pendentes da família como processados. Não é um cancelador explícito de uma geração já em preparo; erro retornado pelo Supabase não é conferido. Não chamar isso de prova suficiente de cancelamento. O teste deve executar a confirmação real, com timestamps distintos, porque ela usa comparação estrita `gt(created_at, marcoSilencio)`.

Há ainda corrida entre a confirmação final e o transporte antigo: uma resposta já publicada antes do inbound urgente não é “cancelável”. Não prometer cancelamento retroativo. Se o envio antigo estiver entre confirmação e transporte, o teste precisa delimitar essa janela; a mudança mínima não elimina atomicamente essa corrida.

## Harness a reaproveitar

| Fonte | Reutilizar | O que não comprova |
|---|---|---|
| seguranca-gate-inbound.test.ts:18–63 | Importação real de processInbound; doubles de sender/provider/Anthropic; captura de envios e chamadas | Mock inteiro de lote-inbound não prova janela, reentrada ou cancelamento |
| mesmo arquivo:65–82 | Família sintética com acesso vencido e consentimento no formato usado pelos loaders | Campo legado em family_accounts não substitui subscription_accesses |
| __harness/cenario.ts:74–154 | montarMundo, dois filhos, IDs com forma válida, inboundDe | InboundDe cria ID novo a cada chamada: para repetição, reutilizar o mesmo objeto/ID |
| __harness/cenario.ts:187–199 | estadoDoTurno: outbound, membro, artefatos, chamadas | Estado resumido não substitui verificar erro e log de envio |
| __harness/banco-memoria.ts:55 em diante | BancoMemoria, escritas, falhamAoEscrever e ignoreDuplicates/onConflict | Não é Postgres; não prova RLS, transação, índices reais ou concorrência interprocessos; or não filtra |
| lote-janela.test.ts:45–64 e casos seguintes | Relógio controlado, lote e confirmarTurnoAindaAtual reais | Não mede P50/P95 em produção |
| latencia-turno.test.ts:65–83 | Espiar consultas por tabela/filtro/modo | Contagem local não equivale a latência de rede |

O teste existente chama processInbound diretamente, não executa o webhook HTTP completo, apesar de seu comentário informal falar em webhook. Não prova autenticação, parse Z-API, transcrição ou callback after(). Esse limite precisa acompanhar a evidência. A interceptação afeta o processador compartilhado; para afirmar alcance de Web, são necessários seus testes próprios de chamador.

### Isolamento do harness

Manter BancoMemoria e sender substituído; substituir todos os providers/modelos, tradução e getters de prompts. Para a interceptação determinística, spies de geração podem falhar explicitamente se chamados. Instalar sentinela de rede que rejeite fetch e HTTP não autorizados, sem carregar .env. Rastro/logs que usem cliente service-role devem ser desviados para o mesmo banco em memória ou espiões; não permitir que um finally dispare uma conexão externa. Validar `enviadas` junto com `ayla_messages` e `ayla_send_log`, e não apenas texto retornado.

## Plano de teste antes/depois — não executado nesta subentrega

| Caso congelado proposto | Prova requerida |
|---|---|
| Cada um dos três sinais médicos atuais | Primeira orientação útil é a médica prioritária; zero geração, planos e rotinas |
| Segurança aberta + novo sinal médico | Resposta não repete o fluxo anterior nem faz pergunta antes da orientação |
| CRM em abordagem | Interceptação médica chega antes do retorno do CRM; zero aviso/transferência comercial nesse ramo |
| Trial vencido/ativo | Mesma prioridade; nenhum convite de assinatura no turno urgente |
| Duas crianças, identidade do membro ausente | Família correta; membro null; nenhum Perfil/diário de irmão modificado |
| Webhook duplicado com mesmo ID | Um envio aceito, um inbound; não usar dois inboundDe diferentes |
| Dois IDs diferentes simultâneos | Relatar resultado real; não confundir dedup de ID com dedup semântica de duas emergências |
| Mensagem antiga em preparo + urgente nova | Lote real + relógio; só a resposta urgente é publicada após a chegada, sem reapresentar a pendente no próximo turno |
| Falha no transporte | enviada=false; sem outbound salvo como sucesso; log de falha; replay do mesmoID documenta limite atual |
| Falha em ayla_messages após aceite do transporte | Mostrar aceite separado de gravação; não afirmar histórico/continuidade confirmados |
| Mensagem sem ID/claim com erro | Limite de dedup explicitado; não usar como prova de exatamente uma entrega |
| Negação, passado resolvido, frase hipotética ou figurada | Não interceptar indevidamente; caminho comum preservado |
| Desconhecido, falha de identidade, opt-out/não titular | Manter comportamento existente e declarar que estão fora do alcance da fatia mínima |
| Idioma pt versus es/en | Contabilizar tradução; zero modelo só onde realmente comprovado |

Critério de aceite: testes de fluxo observam o primeiro envio, ausência dos retornos concorrentes e estado posterior, e têm controles negativos que alcançam o caminho comum. Testes de regex isolados não aprovam esta etapa. A orientação clínica em si continua sujeita à revisão humana prevista; este laudo não a valida.

## Riscos, reversão e pendências

Arquivo funcional mínimo previsto: orchestrator.ts no ponto2767, reutilizando detector/texto E1 compartilhados e mecanismos existentes. Teste de fluxo dedicado pode se apoiar no harness sem refatorar o produto. Não requer migração, nova flag, Core ou BP. Reversão futura: reverter apenas o delta da E1 e seus chamadores; nesta entrega há somente relatório.

Relacionar achados à PEND-071 (prioridade de segurança antes do comercial), PEND-058 (fragmentação/janela), PEND-072 (falso positivo de caminho com mocks incompletos) e PEND-064 (custo das consultas), preservando a ficha oficial e sua evidência histórica. Estados antigos das fichas não foram usados como prova atual de produção. O integrador registra a nova lacuna médica e os limites de envio/replay sem dar baixa operacional.

**Não comprovado:** implementação, testes antes/depois, continuidade após falha, latência real, concorrência entre processos, webhook HTTP e runtime publicado. Nenhum gate fechado.
