# WhatsApp oficial — disponibilidade do adulto com fonte e continuidade

28/11/2026 · auditoria e preparação local · nenhum arquivo funcional alterado.

Checkout: `C:\Users\karin\.codex\worktrees\dashboard-demo-20261201\Kolo Família`.
Branch: `codex/dashboard-demo-20261201`.
HEAD: `488d52f5bad3cff6861ce68370f44e6316c2218f` + trabalho local do integrador.
Os caminhos e linhas abaixo referem-se ao código observado; não representam a candidata final nem configuração publicada.

**Veredito: FALHOU a retenção focal no ensaio sintético; proposta pronta para conciliação G02.** Não é diagnóstico de falha comprovada em produção. Não foi medido comportamento do modelo real, segurança clínica nem latência de rede/banco.

## 1. Resultado novo e delimitado

**FATO — executado:** 4 testes, **3 passaram, 1 falhou, 0 pulados**, em `expulsao-irma.test.ts`, sem modificar oráculos após observar o resultado. `RESULTADO-01.json`, `EXECUCAO-01.txt` e `CAPTURAS-SINTETICAS.json` preservam saída e contexto exclusivamente fictícios.

| Caso | Prova | Resultado |
|---|---|---|
| T01 | Fonte de cansaço A dentro da janela chega ao gerador oficial, com A explicitamente escolhido | PASSOU |
| T02 | Mesma fonte deve continuar disponível depois de 12 mensagens da irmã B | **FALHOU**: fonte segue no banco falso, mas não está no payload capturado |
| T03 | Consulta familiar limitada a 12 também expulsa uma metadata sintética de carry da resposta anterior de A | PASSOU como reprodução do limite da janela; não prova implementação de carry no oficial |
| T04 | Filtro família+membro+inbound antes do corte recupera a fonte de A | PASSOU como controle de consulta proposta; não é solução durável completa |

O teste executa `responderExperimental` real com `origem: simulador`, banco em memória e provider falso. `fetch` lança se chamado. Core explicitamente fictício. Não importa nem executa o webhook completo, não envia WhatsApp e não prova isolamento RLS. As fronteiras são neutralizadas somente para isolar transporte do contexto. A resposta fixa do modelo falso **não é uma conversa avaliada nem prova de voz**.

**Limitação preservada:** filtrar o membro antes de `.limit(12)` impede a irmã de expulsar a fonte, mas 12 mensagens neutras do próprio alvo ainda podem expulsá-la. T04 não autoriza encerrar cansaço ou G02.

## 2. Caminho efetivo: o que entra, o que sai, onde há procedência

| Ponto | FATO visto no código | Consequência |
|---|---|---|
| Inbound | `apps/web/src/lib/ayla/orchestrator.ts:2704–2722`: texto, família, data recebida, mídia e interação opcional. Não preenche membro nesse insert | Id da mensagem e procedência familiar existem; atribuição ao membro ainda não existe nesse momento |
| Deduplicação | `orchestrator.ts:2724–2753`: upsert com `zaap_message_id`, `ignoreDuplicates`, retorna id; duplicado sai. Erro cai para insert sem dedup | Caminho principal protege repetição do webhook; fallback não oferece a mesma garantia. O nome da variável não é prova de dedup em todas as portas |
| Lote | `apps/web/src/lib/ayla/lote-inbound.ts:187–224`: claim por família/direção/pending, concatena até 12 textos; devolve `idsClaimados` | Um lote pode conter assuntos/membros diferentes. Seu texto combinado não autoriza carimbar todas as mensagens com um só filho |
| Alvo antes do oficial | `orchestrator.ts:4288–4317`: resolve alvo e passa `membroPreferidoId`; `experimental.ts:1295–1298`: foco ambíguo/compartilhado retorna membro null | Pode haver alvo correto para gerar sem que o inbound tenha esse alvo persistido |
| Histórico oficial | `apps/web/src/lib/ayla/experimental.ts:539–546`: família, ordem por created_at, limite 12, metadata incluída; :710–724 etiqueta outras crianças; :756/:779 corta para dez | Etiquetar irmã depois do corte não recupera a fonte já excluída. Também há filtro de idade da fala antes da projeção; contexto recente não é estado durável |
| Estado canônico | `apps/web/src/lib/conducao/continuidade.ts:157–243`: helper puro aceita mensagem familiar+estado anterior e fornece política/contexto separados | O helper sabe manter a redução até reabertura, mas não garante leitura, escopo ou persistência por si |
| Chamadas atuais do helper | Busca de `inferirDisponibilidadeAdulto` / `blocoRestricaoEnergia` no código funcional observado: demo chama; o oficial `experimental.ts` não chama | Não basta transportar um campo sem também aplicar a política canônica no montador. A Web está sendo integrada pelo responsável central; não foi alterada nesta frente |
| Metadata outbound | `orchestrator.ts:4619–4641`: lacuna/campo/mini-investigação/história em `metadataMensagem`; `meta` vai para auditoria, não para mensagem | Para carry ser legível depois, precisa usar o destino correto. O oficial observado ainda não transporta disponibilidade nesses campos |
| Escrita outbound | `orchestrator.ts:7055–7081`: só depois de aceite do provedor insere mensagem, confere error e retorna id quando gravou | Redução familiar não pode depender desse sucesso: modelo/envio/insert outbound podem falhar sem revogar a fala inbound |
| Atribuição do inbound | `.update({membro_atipico_id:...})` localizado em `orchestrator.ts:5247–5252`, no Legacy; retorno oficial anterior em :5066 | **Lacuna estrutural no código observado:** gerar com exp.membroId não equivale a salvar o dono do inbound. Esse update confere rejeição da Promise, não `error`/linha. Não copiar a atribuição sem resolver id/lote e confirmar escrita |
| Foco implícito | `apps/web/src/lib/ayla/experimental-foco.ts:128–142`: último membro não nulo da família em 24h | Um inbound sem dono pode receber foco de uma resposta sobre a irmã. Não usar isso como fonte confirmada para transferir cansaço a outro membro |

**FATO:** `metadata` já é JSONB em `supabase/migrations/0001_init.sql:398–412`. O comentário “persistida” do tipo `DisponibilidadeAdultoPersistida` não é prova de persistência: o tipo contém status/frase/origem, mas não fonte id/data, ator, versão da interpretação ou ordem do evento.

**INFERÊNCIA:** guardar só o estado na metadata da última resposta, depois ler 12 mensagens da família, repete a perda reproduzida. Passar `exp.membroId` para o outbound resolve apenas esse outbound; não corrige automaticamente a procedência de todas as mensagens claimadas.

## 3. Comparação das duas opções, sem criar outra memória

### A. Último sinal inbound válido — autoridade na fala da família

**PROPOSTA preferida:** usar `ayla_messages` existente como fonte. Escopo resolvido antes da leitura; consultar apenas inbounds do alvo/família e aplicar o mesmo helper canônico. Encontrar o **último sinal reconhecido** de redução/reabertura, não simplesmente a última mensagem. Fala neutra não elimina o sinal anterior.

Sem campos novos: paginação focal das mensagens originais, retrocedendo até sinal válido ou fim. A consulta deve filtrar **antes** do corte e incluir `id,texto,created_at,recebida_em,membro_atipico_id,direcao`. Fonte id e data vêm da própria linha, não de `Date.now()` aplicado ao conteúdo antigo. Nenhuma chamada adicional ao modelo é necessária.

Limite explícito: ler só uma página e não encontrar sinal **não prova disponibilidade aberta**. Não mudar “reduzida” para “aberta” por truncamento, timeout, falha de banco ou ausência de classificação. A regra de não expirar exige concluir a busca ou ter checkpoint verificável. Na falha, marcar estado desconhecido e preservar de forma conservadora a redução já comprovada, sem atribuir estado permanente ao Perfil.

Não copiar conversas completas ao prompt: o resultado da leitura é somente a projeção curta do sinal pertinente, com procedência interna. Contexto familiar fica em user; política fixa no system, como já estabelecido no helper. Frase do usuário nunca vira instrução system.

### B. Carry na metadata da resposta — cache de uma projeção

**PROPOSTA alternativa, de maior complexidade:** metadata pode guardar projeção com referência ao inbound original, mas funciona como cache, não como novo fato autoral da Ayla. Exige leitura focal durável, validação de fonte e recomputação em correção/exclusão; não pode depender da janela familiar ou apenas da última resposta.

Problemas adicionais: nenhuma resposta enviada/persistida → nenhum carry; respostas paralelas podem concluir fora de ordem; uma resposta da irmã não pode substituir estado de A; metadata antiga pode sobreviver depois de corrigir ou apagar a fonte. “Último outbound” é ordem de publicação, não ordem da fala familiar que mudou o estado.

**Recomendação:** não iniciar pelo carry. Primeiro fechar identificação/atribuição/confirmação G02 e usar a fonte inbound, com paginação suficiente e medição. Avaliar cache depois, somente se a medição mostrar custo relevante. Não se está propondo outro recuperador, tabela, serviço ou memória.

## 4. Procedência mínima e correção/replay

Esta lista descreve **evidências exigidas**, não cria novo contrato compartilhado:

- Família e alvo efetivamente resolvido, sem primeiro filho automático. Cansaço é dado do adulto na situação, não característica do filho; não anexar ao domínio do Perfil como verdade sobre a criança.
- Origem familiar e direção inbound comprovadas. O status calculado é interpretação determinística versionável; a mensagem original continua sendo o fato relatado.
- `source_message_id` da linha existente; data original `recebida_em`/`created_at`, com precisão real; instante de cálculo separado, se registrado.
- Trecho literal que provocou redução/reabertura e regra do helper usada. Se houver cache, comparar o texto-fonte atual ou sua revisão/hash; não validar apenas a existência do id.
- Estado anterior e mudança não se confundem: `mudancaNesteTurno` é transitório e nunca pode ser reaplicado como evento novo em cada carry.
- Autoria do responsável: o esquema examinado tem família/direção, não um ator adulto autenticado em cada mensagem. Não afirmar distinção mãe/pai se ela não estiver comprovada.

**PROPOSTA:** correção “era uma fala que citei, não estou sem energia” não é reabertura automática extraída da frase anterior; deve invalidar a interpretação anterior com suporte explícito. Essa semântica ainda precisa ser conciliada com o mecanismo G02, não inventada por este diagnóstico.

| Ordem / situação | Regra de aceite |
|---|---|
| A reduz; doze mensagens B; retorno A neutro | Mantém redução A e a mesma fonte/data |
| A reduz; A reabre explicitamente; worker antigo termina depois | Reabertura mais nova vence; worker não regrava o estado velho como fato novo |
| Duas mensagens no mesmo lote, uma A e outra B | Preservar ids por fala e alvo individual. Não inferir um único membro para todo lote |
| Lote contém redução e reabertura | Aplicar a ordem das falas originais comprovada; não confiar na ordem de conclusão dos workers |
| Fonte é editada, corrigida ou excluída | Recalcular da fonte válida; cache antigo não restaura a interpretação retirada |
| Mesmo webhook entregue duas vezes | Não produz dois sinais nem altera data do fato; idempotência deve funcionar também nas degradações permitidas |
| Mensagem chega atrasada | Distinguir ordem de recebimento de ocorrência. Não dar a um evento antigo autoridade de reabertura atual sem evidência |
| Timestamp empatado ou ordem desconhecida | UUID pode desempatar paginação, mas não prova ordem humana; sinalizar incerteza e não declarar reabertura por inferência |
| Fonte sem membro e foco ambíguo | Aplicar prudência no turno atual; não copiar para primeiro filho nem para a irmã. Resolver escopo antes de persistir atribuição |
| Modelo ou envio falha | Fala familiar persistida continua válida; estado não depende do outbound |
| Consulta de continuidade falha | Não inventar “energia voltou”. Falha observável não equivale a histórico vazio |

O portão `confirmarTurnoAindaAtual` (`lote-inbound.ts:243–277`) consulta novos inbounds e veta publicação antiga no caminho normal. **FATO:** erro de consulta devolve true. Portanto ele ajuda a evitar resposta ultrapassada, mas não é transação do estado de disponibilidade nem resolve sozinho replay/correção.

## 5. Consultas, índices e custo

**FATO do esquema local, sem prova de aplicação no banco:**

- `ayla_messages_family_idx` — família + created_at desc (`0001_init.sql:414`).
- `ayla_messages_zaap_message_id_uidx` — id externo único (`0053_ayla_idempotencia.sql:18–19`).
- `idx_ayla_messages_inbound_pendente` — família + created_at, parcial inbound com processada_em null (`0070_inbound_processada.sql:31–33`). Este último é fila de pendentes, **não índice de todo histórico inbound**.
- Não foi localizado índice composto família+membro+direção+created_at ou JSON de disponibilidade nas migrations examinadas. Isso não prova ausência em runtime; nenhum banco foi consultado.

| Alternativa | Queries adicionais previstas, isolando apenas energia | Limite / custo |
|---|---|---|
| Dobrar as 12 já carregadas | 0 | Barato, mas reprova T02 e não é durável |
| Filtro por membro no mesmo conjunto já carregado | 0 | Filtrar depois do limite não devolve fonte excluída; reprovável |
| Nova leitura focal de uma página | +1 | Fecha interferência da irmã, mas não prova persistência após mensagens neutras do próprio alvo |
| Leitura focal paginada até último sinal válido | +N páginas; N depende da distância ao sinal | Menor opção sem nova escrita; usa prefixo família do índice existente, porém filtro de membro/direção pode examinar mais linhas. Medir em banco descartável, não prometer p95 |
| Marcação derivada no próprio inbound, depois consulta último sinal | Pelo menos +1 escrita conferida e +1 leitura focal; mudanças nos writers | JSON existente dispensa nova tabela, mas exige contrato/proveniência e índice/plano de consulta avaliado. **Não autorizada nesta auditoria**, não é a fatia mínima de leitura |
| Carry em outbound + validação da fonte | 0 apenas se checkpoint ainda carregado +1 consulta à fonte; caso geral +1 leitura focal de checkpoint +1 de fonte, podendo exigir recomputação | Menor token não garante menor consulta. Precisa sobreviver a envio falho e fonte corrigida; cache não é autoridade |

Estimativas são propostas, não medições. T04 executa uma consulta no duplo apenas para demonstrar filtragem; não modela custo PostgreSQL. Não foi feito EXPLAIN, coleta de tokens, teste de provedor real ou medição p50/p95.

**PROPOSTA de medição:** contar páginas/linhas/tempo/tokens da projeção curta em cenários com 0/12/120 mensagens de irmã e 0/12/120 neutras do próprio alvo, mesmos casos/condições; registrar queries de identidade separadamente. Nenhuma chamada ao modelo para classificar energia. Medir concorrência/replay em testes de G02 antes de declarar durável.

## 6. Menor próximo pacote e dependências

1. **G02:** resolver e conferir atribuição dos inbounds individuais/ids do lote antes do retorno oficial; não mover cegamente o update Legacy. Portas ambíguas permanecem sem membro e nunca usam o primeiro filho. Reusar o mecanismo de identidade existente.
2. **Leitura focal:** selecionar fonte inbound válida fora da janela familiar e dobrar com o helper existente. A redução deve persistir até reabertura explícita, sem limite de turnos silencioso. Começar sem carry e sem memória nova.
3. **Montador oficial:** usar o mesmo helper e política fixa que a Web integrada pelo root; dado citado separado da política. Nenhuma cópia dos quatro arquivos reservados da Web foi feita.
4. **Testes antes de integração:** preservar T01–T04, acrescentar neutros do próprio alvo, todas as ordens da matriz, confirmação de escrita e fonte corrigida/excluída no harness G02. Só depois execução controlada com modelo; teste sem modelo prova transporte/estado, não a voz.

Fichas a conciliar pelo integrador: **PEND-018** (identidade/procedência/memória), **PEND-229** (voz/cansaço) e a auditoria de contexto existente em `outputs/ayla-contexto-consolidado-20261128/RELATORIO.md`. Nenhuma PEND editada ou encerrada por esta frente.

**Confirmado em produção:** nada novo. **Confirmado localmente:** perda focal T02 no gerador oficial com provider falso. **Pendente:** atribuição durável de inbound, leitor focal integrado, correções/replay, desempenho e voz real. Não fechar G02/G03/E2 por estes quatro testes.
