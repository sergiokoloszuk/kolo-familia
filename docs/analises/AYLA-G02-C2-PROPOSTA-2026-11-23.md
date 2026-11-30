# G02 C2 — procedência até o modelo e contrato com combinados

23/11/2026. Frente C, após congelamento de C1. Primeiro **INVESTIGAR e
PROPOR**; após baseline e revisão central, foi autorizada **implementação
local da fundação C2**, detalhada na seção 10. Sem rede/env/produção. Não
foram editados actions, UI, orquestrador ou leitores de outra frente.
A proposta de G05/G06 não é implantação.

**Veredito: PASSOU COM RESSALVAS para proposta e fundação local. C2 integrada
não está comprovada e G02 continua aberto.** A mudança mínima segura não é adicionar um campo ao tipo:
há perdas no retorno, nos schemas de confirmação, em dois escritores Web e
na leitura derivada. A integração precisa preservar um único dono do fato.

## 1. Escopo e versões das evidências

As referências de linha abaixo são do checkout local em 23/11/2026 e podem
mudar na integração. HEAD: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`.
Código correspondente ao SHA declarado pelo health não equivale a prova do
pedido realmente executado em produção.

| Fonte principal | SHA256 lido | Relação com HEAD |
|---|---|---|
| `conhecimento/extrair.ts` | `687291cdd4ba0fdececb162487a98fc3fe2020ebd81982f5472b7d1407e447bb` | Igual |
| `app/(app)/conversar/actions.ts` | `1d521cfed3b0338579ee3fa2cb19eb985b5560c00ae1f536c73a70338e7a8178` | Igual |
| `app/(app)/registrar/diario/actions.ts` | `1ebd0ddf6822198081ef871ccf847bf0bd7b4b54be5489431d611673bf35139c` | Igual |
| `kolo-vivo/incorporar.ts` | `fe4e0c3cc4b7e569c9b59f959583e0f62df583cee24710f7ec8d12444dfdb49b` | Candidata anterior local |
| `ayla/memoria-temporal.ts` | `3189fbcd39722d13d99f7da49a9db016af16cf273cc99b75e226457c0a323a7c` | C1 local congelada |

Os caminhos de biblioteca são relativos a `apps/web/src/lib`; `app/` é relativo
a `apps/web/src`. Nenhuma coleta operacional nova foi feita por esta frente.

## 2. Cadeia real e pontos de perda

### Contrato canônico e extrator compartilhado

`conhecimento/fato.ts:133,166,238` define procedência e `FatoAceito` e aplica
guardas. Sobrevivem no objeto canônico: `habilidade_id`, camada, campo,
subcampo, valor, operação, citação, `inferido` e procedência `por/via/em`.
O pipeline define autoria/canal/data, em vez de aceitar origem inventada pelo
modelo. Citação literal é necessária no modo estrito, mas não comprova que o
valor preservou o significado ou a incerteza da frase.

`habilidade_id` identifica o endereço semântico (ex.: `gostos.hiperfocos`),
não a criança, a contribuição ou sua revisão. O contrato também não carrega
ID/papel da mensagem-fonte, alvo explícito, certeza da própria fonte nem
distinção entre registro e observação. Portanto preservar os campos atuais
sem estender seu significado ainda não resolve C2.

`conhecimento/extrair.ts:394–442` transforma itens em candidatos, avalia e
devolve duas representações. `fatos` conserva o contrato canônico aceito;
`koloVivo` conserva só camada/campo/subcampo/texto/operação. **É a primeira
perda explícita de procedência, citação e inferência.** As hipóteses sem âncora
ficam fora da escrita e são contadas na auditoria; não há retorno de uma lista
de hipóteses persistentes. Isso não autoriza começar a guardar toda inferência
produzida pela IA: é uma decisão de finalidade, não um campo a preencher.

### WhatsApp — origem estrita, incorporação pelo legado

`ayla/extrator-sombra.ts:172–229` faz `transcript` do turno atual, passa o
histórico em contexto separado, a entrada original para a citação e modo
estrito. Não é o mesmo contrato de entrada atualmente usado pela Web.

`metricasDaProposta`, no mesmo arquivo, `:133–151`, devolve os itens completos
de `koloVivo`; o filtro em si não precisa descartá-los. Porém,
`ayla/orchestrator.ts::escreverKoloVivoComExtrator` (`:5981–6078`) usa
`m.camada1` e constrói novamente cinco campos em `FatoParaEscrever` (`:6006`).
`planejarEscritaDeFatos` agrupa subcampos por domínio e produz texto consolidado.
O objeto canônico de cada contribuição não acompanha esse resultado.

`aplicarSugestaoNoMembro` (`orchestrator.ts:5847`) grava o texto/data e os
marcos detectáveis de seletor. Depois da escrita, há auditoria em
`sugestao_perfil_vivos` (`:6037–6052`): `texto_sugerido` é o domínio consolidado;
`origem_detalhe` tem auto/escritor/turno/subcampos/operação; status depende do
sucesso da aplicação. **Não conserva o pacote canônico por contribuição.**
`aprovada` com `auto:true` significa aplicação automática, não aceite de um
combinado nem validação humana de cada hipótese.

### Web — transcrição, preview, schema e persistência própria

`app/(app)/conversar/actions.ts::proporAtualizacao` (`:380–443`) monta
transcrição de falas do Responsável **e da Kolo** e corta os primeiros 8.000
caracteres (`:401`). Esse corte pode excluir a parte mais recente de uma
conversa longa. A chamada não fornece modo estrito nem entrada extraível
composta somente das falas da família. O modo padrão do extrator é compatível.
A recomendação da Ayla pode assim existir dentro da transcrição usada como
entrada de conferência; a separação de papéis depende do modelo/prompt.
Isso demonstra uma fronteira mais fraca, não que um caso real tenha sido salvo
indevidamente nesta coleta.

O retorno contém `proposta.fatos`, mas o contrato de confirmação
`confirmarSchema` (`:448`) aceita somente os cinco campos legados. Uma extensão
opcional de `ItemKoloVivo` não atravessaria esse schema sem revisão. **Não
resolver com passthrough de metadados recebidos do navegador:** o cliente não
pode se declarar origem profissional, confirmação independente ou outro membro.

`confirmarAtualizacao` (`:477–600`) tem sua própria persistência de membro e
família. Usa `aplicarTextoCampo`, mas **não chama `aplicarItensNoMembro`**.
A leitura de Perfil em `:509` aproveita `data` sem conferir `error`; os
upserts gravam texto/data. Logo, a guarda local anterior no incorporador
compartilhado não cobre essa porta de confirmação da conversa Web. O comentário
de consolidação do helper textual não significa consolidação do escritor.

No diário, `proporKoloVivoDoDiario` (`registrar/diario/actions.ts:186–219`)
devolve somente `proposta.koloVivo`; `salvarKvSchema` (`:225`) admite o legado,
e `salvarKoloVivoDoDiario` (`:240–252`) chama o incorporador compartilhado.
Nesse caminho a própria resposta do preview já perde `fatos` antes da confirmação.

### Aplicador compartilhado e leitura

`kolo-vivo/incorporar.ts::aplicarItensNoMembro` (`:154–214`) atualiza o
campo/subcampo no texto do domínio e `atualizado_em`; a família tem escritor
análogo (`:218–254`). Reescrita e marca temporal da seção não preservam a data
da observação ou da confirmação de cada contribuição. O `em` do fato é data
do registro, não necessariamente quando o acontecimento ocorreu.

As próximas leituras não consultam a auditoria como fonte canônica:

| Caminho | O que chega à montagem | O que falta |
|---|---|---|
| WhatsApp: `experimental-contexto.ts:872` → `experimental.ts:578–637` → `montarContextoBase` | Perfil lido, textos de domínio, arrays legados e datas disponíveis | Não recebe citação/autor/natureza por contribuição nem confirmação por interesse |
| `interessesAtuais` (`experimental-contexto.ts:90`) → `classificarInteresses` (`memoria-temporal.ts:125`) | União de arrays e evidências de menção/data geral | Recência por item e certeza da fonte não estão no contrato |
| Web: `ia/context.ts:457–487` → `ia/prompt.ts::buildContextBlock` (`:302,363`) | Seções resolvidas como strings | Objetos de procedência já não acompanham os trechos |
| `kolo-vivo/consultar.ts:19–28,179` | Visão por subcampo, vazio/preenchido/negativo | O próprio módulo declara não conhecer autoria/data; nada permite chamar tudo de “a família contou” |
| `montarKoloVivoResumo` (`incorporar.ts:37`) | Texto atual para o próximo extrator | Não recompõe a proveniência que se perdeu; pode alimentar a mesma leitura sem qualificador |

Acrescentar campos arbitrários ao JSON sem rever esses leitores também é
arriscado: helpers genéricos percorrem strings/arrays quando não há `texto`.
Metadados técnicos ou datas podem ser tratados como conteúdo do Perfil. A
visão do modelo precisa selecionar explicitamente conteúdo e qualificadores;
não deve despejar hash, protocolo ou objetos internos na fala da família.

## 3. Perfil recém-atualizado não é confirmação por item

Foram executados dois probes puros no C1 congelado, via Node com transformação
de tipos e `fetch` bloqueado. Entrada comum: interesses `[dinossauros,trens]`,
alvo fictício Mila, fala “Talvez ela goste de dinossauros; será que gosta?”,
instante de referência 23/11/2026 14h UTC.

| Variante | Datas fornecidas | Saída observada |
|---|---|---|
| Perfil recém-criado | criação em 22/11 | Ambos em `recentes`, nenhum em `semConfirmacao` |
| Perfil antigo, gaveta recém-editada | criação em janeiro, preferências em 22/11 | Mesma saída |

É o fallback `perfilNovo` (`memoria-temporal.ts:134–150`), preservado em C1 por
compatibilidade. A fala hipotética não é aceita como evidência nova, mas o
fallback geral mantém a lista elegível. **Não é prova de confirmação por item.**

Também não é prova de que se deve apagar ambos os interesses: pode ter havido
uma confirmação válida independente antes da pergunta. Sem sua origem/data,
os mesmos parâmetros não distinguem os dois cenários. C2 precisa preservar a
confirmação anterior e não renovar sua data por hipótese, pergunta ou simples
reescrita da seção. A dúvida atual também não deve apagar automaticamente um
relato confirmado independente; uma retirada/correção explícita tem outra semântica.

## 4. Menor consolidação proposta, sem outro store

### Um contrato e um escritor, antes de mudar armazenamento

1. Reutilizar `FatoAceito` como o contrato do conteúdo aceito, com adaptador
   legado derivado, em vez de recopiá-lo em interfaces divergentes. Contrato
   canônico é decidido no servidor. Os chamadores não podem descartar a
   natureza/identidade da contribuição ao agrupar texto por domínio.
2. Consolidar persistência da conversa Web e do diário nos incorporadores
   compartilhados, com identidade/autorização, leitura disponível e resultado
   conferidos. A action decide permissão e intenção; o aplicador decide a
   escrita. Corrigir somente o helper de texto deixa duas persistências.
3. Separar fonte extraível de contexto em todos os canais. Na Web, selecionar
   uma janela explícita de falas da família com IDs/data, mantendo falas da
   Ayla e histórico apenas como contexto. Não precisa imitar “turno atual” do
   WhatsApp se o pedido é guardar vários turnos ainda não registrados; precisa
   documentar a janela e não cortar sempre a parte mais recente.
4. Preservar a diferença entre autoria e certeza. Uma mãe dizendo “talvez”
   continua sendo a fonte de uma hipótese da mãe; isso não vira `por=ayla` para
   caber numa flag de inferência. Uma leitura da Ayla ancorada continua sendo
   leitura, não relato da família.

O contrato atual não expressa integralmente certeza da fonte, temporalidade
ou data aproximada do acontecimento. A extensão deve ocorrer **nesse contrato
existente**, com valores explícitos de incerto/histórico/desconhecido e data
de registro separada da observação/confirmação; não por um segundo extrator.
Legado sem metadados não ganha autoria/certidão inventadas por default.

### Reaproveitar registro e revisão já existentes

`sugestao_perfil_vivos` (migração 0001, `:129–145`) já possui ID, família,
membro, camada/campo/texto, origem, metadados JSON, status e decisão. A tela
do Perfil e `kolo-vivo/actions.ts::decideSugestao` (`:192–225`) já têm uma
decisão de aprovar/rejeitar sugestão. Essa é a primeira estrutura a avaliar,
sem criar `perfil_fatos` em paralelo apenas porque existe um desenho antigo.

Proposta de evolução a testar:

- identificar explicitamente uma revisão/formato canônico de contribuição no
  registro existente; texto original aceito e fonte preservados, sem trocar
  seu conteúdo a cada consolidação da seção;
- ligar habilidade/subcampo/operação, citação, autoria, canal e datas no
  `origem_detalhe` existente; o valor não precisa ser duplicado em outro texto
  canônico se `texto_sugerido` for a contribuição original;
- distinguir registro novo por contribuição de linhas legadas que armazenam
  domínio inteiro. Não tratar uma linha legada como evidência de todos os itens;
- no preview, transportar referência estável à proposta/versão. Na confirmação,
  o servidor relê a proposta da família/alvo e registra a decisão; não aceita
  origem/certeza/autor enviados livremente pelo cliente;
- uma edição feita pela pessoa é nova revisão identificada, não alteração
  retroativa da citação. Recusar a proposta não altera o fato anterior;
- aprovação automática do pipeline e aprovação humana permanecem distintas.
  “Guardar como hipótese” não é “confirmar como fato clínico”.

**Essa evolução não está pronta só porque a tabela aceita JSON.** Hoje os
consumidores leem sugestão por status/origem e alguns escolhem a última pendente
de até duas horas (`orchestrator.ts::confirmarSugestaoPendente`, `:6730–6789`).
Inserir novos registros canônicos sem adaptar esses consumidores pode fazer
um “sim” confirmar a proposta errada. Tela/layout/painel contam pendências;
`ayla/metrics.ts:141–159` conta aprovações. Formato, cardinalidade, referente e
definição das métricas precisam ser reconciliados antes da ativação.

### Perfil atual como projeção, não outra verdade

O Perfil textual existente pode continuar como a visão derivada que os
consumidores conhecem. A identidade e o histórico pertencem às contribuições;
texto consolidado não cria uma nova data de confirmação para tudo que contém.

Avaliar duas formas de entregar os qualificadores, sem outro store:

| Alternativa | Benefício | Condição para ser segura |
|---|---|---|
| Ler contribuições aprovadas da estrutura existente, em lote e em paralelo com o contexto | Fonte canônica preservada; não duplica outro armazenamento | Consulta limitada, escopo por família/membro, ordenação/revisão, orçamento medido; não acrescentar busca serial por campo |
| Perfil existente contém projeção compacta e referências/versionamento derivado das contribuições | Qualificadores chegam na mesma leitura atual do Perfil | Uma única autoridade e atualização atômica da origem/projeção; detectar projeção desatualizada por versão/hash. Metadado derivado não pode ser editado como nova origem |

Escolher com medição e teste. Não implantar as duas como autoridades concorrentes.
Se houver projeção, sua versão deve poder ser reconstruída a partir da origem.
Todos os escritores (chat, diário, onboarding, edição manual, aprovação) devem
obedecer ao mesmo contrato ou marcar explicitamente origem legada/desconhecida.
Não retroatribuir fatos antigos a uma pessoa só por estarem no Perfil.

Escrita da contribuição, decisão e projeção exige atomicidade/recuperação.
Uma operação do banco atual pode reunir as alterações e devolver o registro
confirmado, sem tabela nova; isso ainda requer proposta de migração/RPC,
permissões e teste antes de produção. Dois awaits sem conferir erro não são
uma transação. Se a projeção falhar, não anunciar “salvei e atualizei tudo”.

## 5. Contrato compartilhado com G05/G06, sem misturar significados

| Estrutura existente | Reuso permitido | O que seu estado não significa |
|---|---|---|
| `sugestao_perfil_vivos` aprovada/rejeitada | Origem, revisão e decisão sobre uma atualização do Perfil | Não é aceite/recusa de seguir uma orientação. `auto:true` não é consentimento da família |
| `ayla_aprofundamento_ofertas` escolhida/respondida (migração 0090) | Referências às falas e padrão de escolha condicionada/idempotente | Escolher receber uma explicação não significa experimentar a estratégia; respondida não é resultado |
| `planos` e `rotinas.resultado` (0037/0075) | Resultado relatado, comentário e data de um artefato identificado | Artefato gerado não prova aceite/uso; `nao_testou` é execução ausente, não resultado negativo |
| `eventos_membro` (0063) | Linha do tempo de evento concreto com família/membro/data/fonte | Não é registro completo de acordos/versões/tentativas; descrição livre não fornece todos os vínculos |
| `feedbacks` (0056) | Trabalho de revisão de elogio/sugestão/reclamação e sua ação pela equipe | Arquivar/revisar reclamação não muda execução/resultado da estratégia |
| `feedback_beta` (0008) | NPS e seu padrão de validação/autorização | Zero a dez não é 1–5 estrelas nem eficácia de intervenção |

Mínimo compartilhável: o mesmo alvo explícito, referências de fonte/turno,
datas com significado, versão do objeto e confirmação de escrita. Manter
separados os contratos lógicos:

- **Informação:** o que foi relatado/inferido, por quem, com qual certeza e
  temporalidade. Não precisa gerar uma tarefa.
- **Recomendação:** proposta da Ayla, ainda sem acordo. Referência ao conteúdo
  oferecido permite resolver o “sim” sem procurar a última oferta genérica.
- **Decisão:** aceita, recusada, ajustada ou sem resposta, pela família e para
  aquela versão. Recusa não vira compromisso ativo.
- **Execução:** planejada, não experimentada, tentativa relatada ou interrompida.
  Aceite não comprova tentativa; tentativa pode existir sem oferta anterior.
- **Resultado:** desconhecido, ajudou, parcial, não ajudou ou não observado,
  ligado à tentativa/contexto. “Não testou” não deve apagar êxito anterior.
- **Satisfação:** utilidade/viabilidade/estrelas opcionais da interação, distintas
  de resultado da estratégia e NPS.

Não há estrutura existente examinada que comprove todo o ciclo de um combinado
pequeno com versão, aceite, pausa/encerramento e tentativas. G05 deve escolher
a extensão mínima depois do inventário, sem disfarçar plano vazio de acordo
(hoje `secoes=[]` aciona “montando”). Este documento não cria o objeto ou sua
tabela. Ele fixa as referências e significados que C2 não deve corromper.

## 6. Proposta testável por fronteira

| Caso | Prova exigida |
|---|---|
| Afirmação atual explícita | Fonte/data/alvo sobrevivem da extração à gravação e ao pedido; não precisa perguntar novamente |
| “Talvez dinossauros” da família | Fonte continua família; incerteza permanece; não entra como confirmação nova por item |
| Pergunta “Será que gosta?” | Não cria fato; confirmação independente anterior não some nem ganha data nova |
| Leitura da Ayla ancorada | Continua identificada como leitura, inclusive no legado, persistência e renderização |
| Conselho da Ayla dentro de transcrição Web | Não vira fato da família só por sua citação existir no texto completo |
| Nova preferência numa gaveta recém-editada | Só a contribuição realmente nova ganha origem/data; item antigo não é renovado pelo updated_at geral |
| Retirada/correção explícita | Muda a visão vigente; original e razão/data permanecem rastreáveis |
| Preview adulterado ou ID de outro filho/família | Servidor rejeita alvo/origem/versão falsificados; não confia no cliente |
| Aceite de material versus acordo | Referente resolve uma ação; não aprova simultaneamente Perfil, combinado e nota |
| “Ainda não tentei” depois de resultado antigo | Último relato e resultado histórico não se confundem nem são apagados |
| Falha de leitura/escrita/retorno vazio | Indisponível difere de ausente; nenhuma confirmação falsa; retry é idempotente |
| Escrita de origem funciona e projeção falha | Estado recuperável, sem falsa atualização completa; reconstrução/reversão demonstrada |
| Dois filhos, dois canais e dia seguinte | Mesmo ID/versão/alvo, rótulo e decisão reencontráveis; sem propagação ao irmão |
| Legado sem metadados | Conteúdo preservado com origem/atualidade desconhecidas; não inventar confirmação nem apagar o registro |

Os testes devem capturar fonte → proposta canônica → decisão → operação e
registro retornado → leitura → contexto/pedido efetivo → resposta avaliada.
Modelo controlado prova transporte; modelo real avaliado prova uso semântico.
Nenhum deles, isoladamente, comprova Postgres/RLS/concorrência ou produção.

Medir consultas, volume selecionado, contexto e P50/P95 dos dois canais. A
extração e o registro de estados não autorizam outra chamada ao modelo por
interesse ou por combinado. Preservar orçamento e leitura em lote; não declarar
ausência de impacto a partir da proposta.

## 7. Baseline executável das portas Web

Bancada `scripts/bancada/ayla-referencias/g02-c2.test.mts` executa as actions
reais `proporAtualizacao` e `confirmarAtualizacao`, o extrator e o aplicador de
texto reais. Auth, DB em memória e saída do modelo são controlados; `fetch`
falha se usado. A tarefa bônus de `after()` não é executada. Não há chamadas
a API, banco ou família real. As três fontes principais têm hashes idênticos
ao HEAD no artefato `outputs/g02-c2-20261123/baseline.json`.

Comando real:

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-c2.config.mts --reporter=json --outputFile=outputs/g02-c2-20261123/vitest.json
```

Resultado final: **saída 0, 6/6 testes diagnósticos**. Os testes verdes
confirmam os contraexemplos abaixo; não significam que C2 passou. A primeira
rodada teve 3/6: o harness lançava em `after()`, depois da escrita; corrigido
somente o harness para não executar a tarefa bônus, a action terminou como
termina sua fase síncrona. Nenhuma implementação funcional foi corrigida.

| Caso executado | Resultado observado | Alcance da prova |
|---|---|---|
| Frase “Ela gosta de dinossauros” só numa fala da Kolo; extrator controlado a cita | `proporAtualizacao` devolve fato aceito com `por=familia` | Guarda de origem permite a promoção no modo compatível; não mede a frequência com um modelo real |
| Mesmo candidato, entrada estrita apenas da família e Kolo em contexto separado | Rejeitado por `citacao_nao_comprovada` | Controle positivo da fronteira estrita existente |
| Item com `inferido`, citação e procedência na confirmação | Schema remove os três antes do helper; banco recebe texto/data sem qualificadores | Preservar o tipo do extrator não basta; o preview/confirmador é outra fronteira |
| Leitura do Perfil retorna erro e `data:null`, havendo Perfil anterior | Upsert apaga `como_e`, `sensorial` e comunicação anteriores; action responde `ok:true` | Erro de leitura confundido com ausência nesta action real, em banco simulado |
| Mesma confirmação com leitura disponível | Campos não tocados preservados | Contraprova: perda depende da condição de falha da leitura |
| Conversa >8.000 caracteres, novidade na última fala da família | Marcador da novidade não chega ao extrator | A janela conserva o início e exclui o fim; não é problema de uso pelo modelo |

### Encaminhamento a PEND-018/PEND-194 pelo integrador

Sem editar as fichas, registrar os seguintes achados com esta evidência:

- **P1 — integridade da escrita, porta `confirmarAtualizacao`:** leitura
  indisponível vira perfil vazio e upsert destrutivo, seguido de confirmação
  de sucesso. Causa: só `data` é lido; o escritor está duplicado fora da
  guarda de `aplicarItensNoMembro`. Evidência determinística em memória com
  antes/depois. **Incidência e perda em produção não foram investigadas.**
- **P1 — integridade semântica da fonte, porta `proporAtualizacao`:** falas
  Ayla e família compartilham o material ancorável e o modo compatível aceita
  citação da Ayla como relato da família sob a saída controlada. Causa: a
  checagem literal não conhece o papel da mensagem-fonte. A intenção do
  prompt não é guarda. **Não se afirma ocorrência real ou frequência.**
- **P2 — perda de contribuição e contexto recente:** schema de confirmação
  descarta qualificadores e janela inicial pode omitir atualização mais
  nova. Persistência/releitura passam a ter texto sem natureza/data por item.
  Provas em memória e na entrada capturada; nenhum veredito de produção.

Os dois primeiros justificam prioridade estrutural; não caracterizam P0 ativo
sem evidência de uma família afetada agora. A severidade é avaliação local da
consequência possível, não um novo estado oficial das pendências.

## 8. Contrato estrutural mínimo para revisão central

Esta é a proposta concreta para a próxima fatia **local**, não uma liberação
de edição. O pacote de conversa D e C1 permanecem congelados. B inventaria
escritores independentemente e o integrador reconcilia os donos.

### Unidade, fonte e estados

Estender `FatoAceito` e o avaliador existentes; não criar um segundo contrato
de extração. O envelope de persistência vincula cada contribuição a:

| Parte | Mínimo e regra |
|---|---|
| Identidade | ID estável da contribuição, revisão, eventual revisão substituída; `habilidade_id` continua endereço, não ID |
| Alvo | família + membro ou camada família, resolvidos/autorizados pelo servidor; sem copiar alvo livre do LLM ou navegador |
| Fonte | canal, papel, ID(s) das mensagens ou ação manual/diário, citação e autor; IDs devem resolver somente fontes autorizadas para o alvo |
| Natureza | relato, hipótese da fonte, leitura da Ayla ou sugestão; `inferido` é derivado/compatível, não substitui a distinção |
| Certeza | afirmado, incerto ou desconhecido, sem transformar relato familiar em comprovação clínica |
| Tempo | registrado em; observado em/período quando informado; confirmado em apenas com confirmação real; atual/histórico/retirado/desconhecido |
| Decisão de registro | automática, aprovada, rejeitada, corrigida; aprovação para guardar não é confirmação do conteúdo nem aceite para seguir uma recomendação |

Uma fala familiar pode ser `por=familia`, natureza hipótese e certeza incerta.
Uma leitura da Ayla pode citar relato real e continuar `por=ayla`. Pergunta
isolada não vira contribuição factual. “Sim” só decide o objeto/versão
explicitamente pendente, não três contratos ao mesmo tempo. Não gerar datas
observadas a partir da hora de gravação nem renovar `confirmado_em` pelo
`updated_at` geral. Legado preserva conteúdo com origem/certidão desconhecidas.

Sugestão, aceite/recusa, tentativa e resultado têm o **mesmo contrato de
fonte/alvo/revisão**, mas tipos/eventos distintos. A ocorrência de sugestão
na fala Ayla não cria execução. “Vamos tentar” cria intenção/aceite; “tentamos
ontem” cria tentativa; “não sei se ajudou” cria resultado desconhecido. Podem
existir tentativa sem sugestão anterior e resultado histórico com pausa atual.
Não gravar isso tudo como uma preferência, nem usar `funcionou=true` para pausa.

### Recomendação de armazenamento mínimo

Entre as alternativas da seção 4, **preferir primeiro avaliar contribuições
canônicas dentro dos próprios JSONs de domínio do Perfil existente**, com o
texto como projeção derivada no mesmo objeto e versão explícita. Não criar
tabela ou biblioteca paralela. Isso evita mais uma leitura serial na montagem
do contexto. A `sugestao_perfil_vivos` continua fila/auditoria de propostas e
decisões, sem tornar-se segunda autoridade do conteúdo vigente.

Essa escolha depende de prova de que os escritores inventariados podem
preservar/consolidar o envelope. Não é acrescentar `fatos?:[]` e continuar
escrevendo `{texto,atualizado_em}`: todas as portas devem passar por uma única
mutação, que deriva o texto e preserva revisões/retiradas. Dados estruturados
existentes (interesses, temas, experimentos, evitar) não podem desaparecer.
Somente texto pré-existente vira uma contribuição legada marcada como tal,
sem atribuição retroativa à família e sem pergunta obrigatória sobre tudo.

A mutação precisa conferir versão/CAS ou operação transacional do banco
existente; retries usam identidade de fonte/operação e não duplicam fatos.
Ler JSON, alterar e dar upsert integral sem controle continua sujeito a perda
concorrente. Auditoria que falha e conteúdo que falha precisam resultados
distintos; só conteúdo confirmado pode alimentar “salvei”. Se a solução
in-place não satisfizer o corpus de concorrência/reconstrução, retornar à
alternativa de autoridade em registros existentes, explicitando o motivo.

### Formato e APIs propostas para a primeira implementação

Formato de domínio versionado proposto (não é schema já existente):

```text
{
  ...chavesEstruturadasExistentes,
  texto: <projeção para compatibilidade>, atualizado_em: <última mutação>,
  conhecimento: {
    versao: 1, revisao: <inteiro>,
    contribuicoes: [{
      id, revisao, substitui_id?, habilidade_id, camada, campo, subcampo, valor,
      alvo: { family_account_id, membro_atipico_id | null },
      fonte: { tipo, canal, papel, referencia_id, citacao, ocorrida_em },
      procedencia: { por, via, em },
      natureza, certeza, temporalidade,
      observado_em: <data/período informado ou null>,
      registrado_em, confirmado_em: <confirmação explícita ou null>,
      registro: { decisao, proposta_id?, decidida_em? },
      estado: <vigente | retirado | substituido>
    }]
  }
}
```

Cada domínio conserva sua revisão; a linha conserva `updated_at` como CAS.
Não acrescentar `estrategia_tentada=true` a qualquer contribuição textual:
uma contribuição tipo estratégia/sugestão referencia seu objeto, e os relatos
de decisão, tentativa e resultado têm IDs e relações próprias. A primeira
fatia não implanta o ciclo G05/G06. Sua natureza não deve ser perdida enquanto
G05 define a extensão mínima de seus objetos existentes.

Fatos legados recebem `fonte.tipo=legado`, `papel=null`, natureza/certidão e
atualidade desconhecidas, sem citação ou datas fabricadas. O texto original
fica preservado como contribuição legada e não é reparsado pela IA para
inventar autoria. Coleções estruturadas legadas continuam disponíveis com
os mesmos limites. Um registro novo não migra silenciosamente todo o histórico
para “confirmado hoje”. Versão desconhecida/futura falha com segurança e
preserva o domínio, em vez de reinterpretá-lo como array vazio.

APIs a manter em um único núcleo, usando `FatoAceito` estendido:

| Dono | API proposta | Contrato |
|---|---|---|
| `conhecimento/fato.ts` | `avaliarFatos` com fontes autorizadas por papel/alvo; parser do envelope aceito | Saída canônica; modelo propõe conteúdo/natureza, servidor resolve referência, autoria e alvo. Citação familiar precisa pertencer a mensagem familiar autorizada, não ao texto do contexto |
| Novo helper puro `kolo-vivo/conhecimento.ts` | `lerDominioConhecimento`, `reduzirContribuicoes`, `projetarDominioConhecimento` | Um decoder/versionador/reducer; resolve revisão e retirada; seleciona vigentes para leitores. Não é novo store, extrator nem busca |
| `kolo-vivo/incorporar.ts` | `aplicarContribuicoesNoMembro/NaFamilia`; adaptadores antigos delegam | Fonte/alvo verificados; leitura real; merge + CAS + linha retornada. Retorna união `aplicado`, `sem_mudanca`, `conflito`, `falhou`, com IDs/revisão; quantidade zero não vira sucesso implícito |
| Actions Web e diário | propor com proposta/versão persistida na fila existente; confirmar por referência e decisões | Relê fonte/escopo/proposta no servidor; edição vira nova revisão de autoria humana; valida por item. Proposta rejeitada não altera Perfil |
| Orquestrador WhatsApp | adaptador do resultado canônico para mesma mutação | Não volta ao mapa de cinco campos. Referência de turno e membro resolvido acompanha todo o caminho; auditoria só IDs/estados/códigos |
| Leitores de contexto/artefatos | `projetarDominioConhecimento` compartilhado | Mesma semântica vigente e qualificada nos dois canais e nas entregas; não gera novo modelo/chamada por item |

Não persistir corpo de conversa em log/auditoria. A fonte usa referência
autorizada à mensagem/diário/ação e trecho necessário/limitado à contribuição;
papel e data vêm do registro lido no servidor. Se a mensagem não existir ou
não pertencer à família/janela/alvo, a confirmação não ganha uma citação
substituta. Conteúdo sensível não precisa aparecer em métricas de falha.

CAS existente é candidato suficiente **para mutação de uma linha de Perfil**:
as tabelas têm `updated_at` e triggers em `0001_init.sql:98–126`. Ler o valor
exato, atualizar filtrando família/membro e `updated_at`, exigir uma linha
retornada por `.select(...).maybeSingle()`. Zero linhas significa conflito,
não sucesso; releitura/redução limitada ou erro recuperável. Quando não há
linha, usar insert e tratar colisão única por releitura, sem upsert cego.
Um teste Postgres deve provar dois escritores, IDs repetidos, timestamp do
trigger e RLS. Todos os escritores ativos precisam aderir; um escritor antigo
cego pode apagar o envelope mesmo com CAS perfeito no novo.

Isso **não** torna Perfil+status de proposta/auditoria atômicos entre tabelas.
Para a primeira fatia, o conteúdo de Perfil é autoridade; confirmação grava
IDs de origem/proposta/operação no domínio e o retry reconhece o mesmo
resultado, podendo reconciliar a fila. Se o produto exigir commit indivisível
de conteúdo+decisão, CAS JSON sozinho é insuficiente e requer função/RPC
transacional sobre as tabelas existentes. Não criar migração por antecipação;
demonstrar esse requisito e testar antes de escolher. JSON sem limites de
tamanho/histórico tampouco serve: medir payload e não prometer histórico
ilimitado no contexto do modelo.

### Arquivos e fatias propostas, ainda sem edição funcional

| Fatia | Caminhos existentes afetados | Responsabilidade/condição |
|---|---|---|
| Contrato e guardas | `lib/conhecimento/fato.ts`, `extrair.ts`; reexport em `lib/ia/atualizar.ts` preservado | `ItemKoloVivo` hoje mora em `extrair.ts:62`; um tipo canônico, fonte por papel/ID, alvo e natureza não controlados livremente pelo modelo; preservar controles estritos |
| Mutação comum | `lib/kolo-vivo/incorporar.ts` e, se necessário, migração/RPC **no banco existente** | Aplicar adição/atualização/retirada + revisão, ler erro distinto de ausência, conferir resultado/CAS; nenhum store novo |
| Confirmação Web/diário | `app/(app)/conversar/actions.ts`, `conversar/[id]/conversa-acoes.tsx`, `registrar/diario/actions.ts`, `registro-rapido.tsx`, `diario-form.tsx` | Janela familiar recente identificável, proposalRef/versão resolvidos no servidor, mesma mutação; cliente só escolhe/edita/rejeita |
| WhatsApp | `lib/ayla/extrator-sombra.ts`, `orchestrator.ts` e planejador usado por ele | Transportar contribuições sem reduzir a cinco campos; usar mesmo escritor; resolver aceite específico; root é dono do orquestrador |
| Edição manual e enriquecimentos | `app/(app)/kolo-vivo/actions.ts`, `configuracoes/preferencias/actions.ts`, `historias/actions.ts`, onboarding e demais escritores inventariados por B | Não substituir domínio inteiro e perder contrato; edição humana nova tem fonte explícita; idade incerta não sobrescreve nascimento confirmado |
| Leitura e contexto | `lib/kolo-vivo/consultar.ts`, `incorporar.ts::montarKoloVivoResumo`, `lib/ayla/experimental-contexto.ts`, `experimental.ts`, `memoria-temporal.ts`, `lib/ia/context.ts`, `prompt.ts` | Preferir unidades vigentes qualificadas, conservar legado; não ingerir metadata como texto; mesmos rótulos Web/WA, perfilNovo não é confirmação por item |
| Rotina/história/avatar | Leitores reais inventariados e já usados por cada entrega | Mesma projeção de interesse/estratégia vigente; nenhuma geração com hipótese tratada como preferência confirmada; sem alterar landing/demo/comercial |

Os caminhos nessa tabela são relativos a `apps/web/src`. O nome do tipo
legado e todos os consumidores precisam conferência por `rg` antes da edição.
Esta entrega não delega novos donos nem amplia silenciosamente o escopo C1.

Inventário independente B em
`docs/analises/AYLA-G02-PORTAS-ESCRITA-2026-11-23.md` complementa a tabela;
os seguintes caminhos não podem ficar fora da verificação de compatibilidade:

- `app/onboarding/actions.ts` (`saveTela1/2/3/4`, remoção de membro) e
  `actions-conversacional.ts` → `lib/onboarding/salvar-conversacional.ts`
  (`cpRascunho/cpMembro/cpConcluir`); checkpoints são fonte de escrita,
  rascunho não vira confirmação de cada fato;
- `lib/regras/adaptacoes.ts::applyAddDesafio/revertAddDesafio`, acionados por
  `app/(app)/configuracoes/regras/actions.ts`: adição/reversão não pode apagar
  outro domínio ou conferir origem humana a uma regra;
- `app/(app)/kolo-vivo/actions.ts::descartarConflito` e
  `orchestrator.ts::sinalizarConflitoCrossCampo`: ambos alteram metadados de
  domínio e devem preservá-los, sem tratar alerta como correção confirmada;
- identidade em `app/(app)/configuracoes/conta/actions.ts`,
  `configuracoes/membros/actions.ts`, `painel/genero-actions.ts` e
  `lib/ayla/crianca-especifica.ts`: contrato distinto de relato incerto e dado
  de nascimento; conferir os caminhos exatos no inventário B antes de editar;
- leitores adjacentes `lib/ludico/interesses.ts`, `lib/ayla/plano-guiado.ts`,
  `rotina-guiada.ts`, `mensagemEspontanea.ts`, e os geradores que os chamam;
  `lib/relatorio/data.ts`, `gerar.ts`, `lib/evolucao/snapshot.ts`,
  `lib/analytics/ficha.ts`, `dashboard.ts` e páginas Perfil/painel/evolução.
  Auditoria de leitura deve provar que o envelope novo não vaza como texto
  nem é tratado como fonte confirmada por fallback genérico.

Admin de teste com seed/reset é exclusão/recriação explícita de fixture,
não aprendizado conversacional; atualizar suas fixtures quando o contrato
for escolhido, preservando sua finalidade. Exportação deve conservar o JSON
canônico sem fabricar autoria. Não tocar landing, demo comercial ou Stripe.

O inventário ainda não comprova que todos esses caminhos preservam o contrato:
ele mostra exatamente por que a liberação de C2 depende de testar/adaptar os
escritores ativos e leitores relevantes, e não apenas o extrator. Os nomes
abreviados acima não são autorização para edição de arquivo inexistente.

Sequência: congelar baseline → escolher contrato/autoridade → aplicar escritor
com teste de falhas/concorrência → transportar Web/WA → adaptar escritores
adjacentes → provar releitura/contexto → uso semântico e dia seguinte nos dois
canais. Não ativar um escritor novo com leitor que perde a natureza, nem
declarar C2 entregue antes de reconciliar todos os escritores ativos.

### Corpus adicional de aceitação estrutural

Além da seção 6, exigir: quote ancorada numa fala Ayla não aceita como fonte
familiar; texto idêntico repetido em papéis diferentes tem mensagem-fonte
precisa; proposta editada/adulterada não fabrica citação; irmão não herda
hipótese; falha de leitura nunca vira ausência; dois escritores concorrentes
não apagam fatos; retry não duplica; rejeição não altera fatos anteriores;
legado e campos estruturados sobrevivem à edição manual; nova hipótese numa
gaveta recente não renova confirmação antiga; retirada atual não apaga o
histórico; objeto aceito/recusado é o mesmo reaberto amanhã. Capturar também
o pedido efetivo aos dois modelos/canais, com qualificadores mantidos e sem
IDs técnicos expostos na resposta familiar.

## 9. Fechamento e próximos passos

Confirmado nesta entrega: leitura dos caminhos/contratos, dois probes puros
do fallback recente e seis reproduções/controles reais em memória.
**Nenhuma comprovação nova em produção.** Os resultados
de C1 permanecem congelados em sua entrega própria; não foram reexecutados
ou reinterpretados como integração de C2.

Próxima fase proposta: o integrador escolhe autoridade/projeção e contrato de
confirmação, define os arquivos/donos e só então libera uma fatia C2 local.
Consolidar os escritores e resolver os consumidores antigos antes de ativar
novos registros de formato canônico. Não editar todos os módulos em paralelo.

Dependências documentais para o integrador: PEND-018/PEND-091/PEND-194/PEND-254;
G05/G06 e PEND-023 nos contratos de decisão/execução/resultado. Sem baixa,
novo schema, store paralelo ou liberação de publicação. Arquivos desta entrega:

- `docs/analises/AYLA-G02-C2-PROPOSTA-2026-11-23.md`;
- `scripts/bancada/ayla-referencias/g02-c2.config.mts`;
- `scripts/bancada/ayla-referencias/g02-c2.test.mts`;
- `outputs/g02-c2-20261123/baseline.json`;
- `outputs/g02-c2-20261123/vitest.json`.

## 10. Fundação C2 local autorizada e entregue para integração

Após a revisão do baseline 6/6 pelo integrador e o congelamento do pacote D,
foi liberada esta fatia: contrato/extrator, helper puro in-place e incorporador.
O integrador assumiu actions, confirmação, orquestrador e leitores. As seções
anteriores conservam a fotografia de diagnóstico/proposta; não descrevem
como já resolvidos os consumidores que permanecem em integração.

### Implementado nesta fatia

- `conhecimento/fato.ts`: `FonteFato` com referência/papel/data/alvo do
  servidor; fontes autorizadas opcionais no avaliador; origem ambígua/Ayla
  não aceita como relato familiar; natureza/certidão/temporalidade; pergunta
  não confirma, hipótese continua hipótese da fonte. Mantido o contrato
  estrito anterior e suas guardas de vocabulário/citação. `resolverFonteFamiliar`
  resolve vínculo literal, sem alegar certeza semântica; `qualificarFonteFato`
  compartilha guardas conservadoras, incluindo conselho atribuído à Ayla,
  sugestão, tentativa efetiva versus não experimentada e resultado.
- `conhecimento/extrair.ts`: `.fato` transporta a mesma unidade canônica no
  adaptador legado. `ParamsExtracao.fontes` segue ao avaliador. A **mesma
  chamada** aceita citações opcionais das notas e retorna `registros`
  ancorados; sem fonte/citação, notas legadas não ganham registro factual.
- `kolo-vivo/conhecimento.ts`: envelope `conhecimento.versao=1` no domínio
  existente, contribuições com IDs/revisão/alvo/fonte/citação/natureza/certidão/
  datas/estado e operações idempotentes. Legado conserva texto e coleções sem
  origem ou confirmação inventadas. Leitura legada da Ayla conserva natureza
  inferida e procedência disponível, sem fabricar mensagem-fonte. Reescrita
  afirmada conserva substituídos; hipótese não substitui relato independente;
  retirada preserva o original e registra operação/data/fonte. Versão inválida,
  alvo errado, datas inválidas e limites falham preservando o estado anterior.
  Texto é projeção qualificada; metadados não viram texto.
- `kolo-vivo/incorporar.ts`: duas APIs novas e wrappers antigos delegam a um
  único mutador. Leitura por família/alvo, erro distinto de ausência, versão
  `updated_at` congelada antes de escrever, update com CAS e linha retornada,
  insert sem upsert cego, colisão/zero linhas como conflito. Mantidas coleções
  estruturadas, demais domínios e detecção de marcos. Não há tabela nova,
  nova recuperação ou chamada ao modelo no mutador.

### API exata para os chamadores do integrador

```ts
type FonteFato = {
  id: string;
  alvo: { family_account_id: string; membro_atipico_id: string | null };
  papel: "familia" | "ayla" | "profissional" | "desconhecido";
  texto: string; // somente em memória de extração/validação
  em: string | null;
};
type ContextoEscritaConhecimento = {
  alvo: FonteFato["alvo"];
  fontes: readonly FonteFato[]; // lidas/autorizadas no servidor
  instante: string;
  operacaoId: string; // estável por tentativa lógica/retry
  confirmacao?: { fonteId: string; em: string }; // ato explícito daquele objeto
};
// Exportadas por incorporar.ts; os tipos de contexto/alvo por conhecimento.ts.
aplicarContribuicoesNoMembro(supabase, alvo, itens, contexto);
aplicarContribuicoesNaFamilia(supabase, alvoFamilia, itens, contexto);
// Recibo: {status:"aplicado"|"sem_mudanca", quantidade, ids}
//       | {status:"falhou"|"conflito", erro}
// Wrappers numéricos mantêm 4 argumentos, aceitam 5º contexto e lançam falha/conflito.
aplicarItensNoMembro(supabase, familyId, membroId, itens, contexto);
aplicarItensNaFamilia(supabase, familyId, itens, contexto);
```

Família camada2 admite fonte da mesma família numa conversa vinculada a uma
criança; a contribuição familiar mantém membro `null`. Camada1 exige ambos
os IDs. O fato canônico com `fonte.id` exige fonte relida e validada no
contexto; não degrada silenciosamente para família se a referência não existe.
Item legado sem fato fica desconhecido; nunca se declara confirmação humana.

Exemplo de chamada de quatro argumentos:

```ts
const alvo = { family_account_id: family.id, membro_atipico_id: membro.id };
const contexto = {
  alvo,
  fontes: [{ id: `mensagens_skill:${msg.id}`, alvo, papel: "familia" as const,
    texto: msg.conteudo, em: msg.created_at }],
  instante: now, operacaoId: `mensagens_skill:${msg.id}:perfil`,
};
const recibo = await aplicarContribuicoesNoMembro(supabase, alvo, proposta.koloVivo, contexto);
```

`confirmado_em` só é preenchido com `contexto.confirmacao` vinculado à mesma
fonte, relato afirmado e ato explícito. Hipótese/leitura nunca ganha essa data.
Observação não é inferida da data de registro. O helper não recebe nem grava
corpo da conversa: fonte persistida é ID/papel/data/alvo e citação limitada.
Não há logger de conteúdo. Limites atuais: 8.000 caracteres por valor, 2.000
por citação, 256 contribuições, 512 operações, 128.000 caracteres no envelope;
exceder recusa a mutação, sem truncar histórico silenciosamente.

`RegistroAncorado` e `resolverRegistroAncorado` são exportados de `fato.ts`:
`{texto,citacao,fonte:Omit<FonteFato,"texto">,natureza,certeza,temporalidade}`.
`PropostaAtualizacao.registros?:{conquista?:RegistroAncorado,desafio?:RegistroAncorado}`.
Sem âncora, a propriedade respectiva não existe. Guardar sugestão/hipótese em
uma nota exige rótulo e referente; não promove o texto a conquista ou resultado.

### Validação real e limites

Baseline congelado: SHA256
`6bcefb80095bbbf2beffead8edaaf1ca38937e4fecae5adc1b622d5360956633`.
O harness nunca mais o sobrescreve; nova execução grava `reexecucao.json`.

- Núcleo selecionado: `vitest-c2-nucleo.json`, 107/107 no momento daquela
  execução. Testa transporte real do extrator com SDK controlado, legado,
  fonte, releitura, confirmação explícita, hipótese, substituição/retirada,
  alvo, limites, leitura/escrita/zero linhas/CAS, ausência do Perfil e família.
- Regressão inicial: `vitest-c2-regressao-inicial.json`, 427/430. Três
  asserções exigiam a arquitetura anterior: cinco campos sem `.fato` e Web
  obrigatoriamente fora do estrito. Atualizadas com autorização, preservando
  asserções positivas do transporte/fonte familiar. As falhas originais ficam
  no artefato.
- Regressão final: `vitest-c2-regressao.json`, **437/437, saída 0**. A execução
  inclui testes adicionados pelo integrador no mesmo subtree durante esta
  rodada; não atribuir os 437 casos exclusivamente a esta frente. Os testes
  do núcleo estão contidos na regressão e não devem ser somados.
- ESLint: dez arquivos da fatia, saída 0; após últimos ajustes, três arquivos
  alterados novamente verificados, saída 0. O lint inicial encontrou sete
  `any` no teste de banco, substituídos por tipos explícitos.
- TypeScript: rodada intermediária completa saída 0. Última rodada completa
  saída 1 com dez erros exclusivamente em `app/(app)/conversar/actions.ts`,
  na integração concorrente do root (import/local de resumo e imports de
  helpers removidos enquanto o corpo antigo ainda existia). Integrador
  informado; não corrigidos fora do escopo. **Não declarar o checkout inteiro
  compilável a partir dessa rodada.**
- `git diff --check`: saída 0. `g02-c2-manifesto.mjs`: saída 0; hashes dos dez
  arquivos, diff tracked e proteção do baseline em `manifesto-nucleo.json`.

Comando de regressão, executado em `apps/web`:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/kolo-vivo src/lib/conhecimento src/lib/ayla/extrator-sombra.test.ts src/lib/ayla/extrator-escrita.test.ts src/lib/ayla/memoria-temporal.test.ts src/lib/ayla/rotina-feedback.test.ts src/lib/ayla/rotina-feedback-escrita.test.ts src/lib/ayla/transicoes-temporais.test.ts --reporter=json --outputFile=../../outputs/g02-c2-20261123/vitest-c2-regressao.json
```

BancoMemoria não prova Postgres/RLS/triggers/timestamps de concorrência reais.
Falta prova integrada de todos escritores, leitores, dois canais, dia seguinte,
modelo real e latência. Guardas lexicais são conservadoras e não garantem
avaliação semântica universal: fonte literal não prova que o valor parafraseado
preservou polaridade, certeza ou causalidade. Aceite/recusa/adiamento do ciclo
G05/G06 ainda dependem do contrato de objetos correspondente; não são inferidos
do mero registro de um fato. `perfilNovo` não foi corrigido nesta fatia.

Fonte de Perfil e status da fila não são uma transação única. Recibo refere-se
ao conteúdo confirmado na linha; cabe ao integrador reconciliar a fila por
IDs de proposta/operação. Idempotência forte exige `operacaoId` estável do
servidor; wrapper legado usa hash de lote e não substitui esse contrato.
Todos os writers precisam aderir antes da ativação: editor/onboarding antigo
que substitua objetos ainda pode apagar o envelope. A proposta não foi
publicada, e nenhum gate recebe baixa por esses testes locais.

### Arquivos exatos da fatia implementada

Modificados: `apps/web/src/lib/conhecimento/fato.ts`, `extrair.ts`,
`extrair.test.ts`, `fronteira-do-fato.test.ts`, e
`apps/web/src/lib/kolo-vivo/incorporar.ts` (preservadas as guardas prévias;
diff completo inclui trabalho anterior já presente, conforme manifesto).

Novos: `apps/web/src/lib/kolo-vivo/conhecimento.ts`, `conhecimento.test.ts`,
`incorporar-conhecimento.test.ts`; `apps/web/src/lib/conhecimento/fato-fontes.test.ts`,
`extrair-proveniencia.test.ts`; `scripts/bancada/ayla-referencias/g02-c2-manifesto.mjs`.
Documento atualizado: este arquivo. Artefatos adicionais em
`outputs/g02-c2-20261123/`: `vitest-nucleo-inicial.json`,
`vitest-c2-unidades.json`, `vitest-c2-nucleo.json`,
`vitest-c2-regressao-inicial.json`, `vitest-c2-regressao.json`,
`manifesto-nucleo.json`, `diff-c2.patch`. O integrador gerou sua própria
reexecução do baseline, fora da autoria desta lista.

Rollback local deve reverter **somente os hunks desta fatia** revisados pelo
integrador, preservando mudanças prévias/concorrentes; não usar restore amplo.
Sem migração, flag ou dado de produção para reverter. PENDs: nenhuma ficha
criada/alterada/concluída por esta frente. Encaminhamentos da seção 7 continuam
sob o integrador. **Próxima fase liberada: integração local pelo root;
publicação retida e C2/G02 ainda abertos.**

## 11. Editor do Perfil e extensão para deltas no mesmo snapshot

Segunda fatia local explicitamente liberada: `app/(app)/kolo-vivo/actions.ts`
e seus testes; integração de preferências pela frente B exigiu extensões
coordenadas do **mesmo** aplicador. A fundação anterior e seu manifesto não
foram sobrescritos. Novo manifesto registra esta revisão.

### Baseline antes da edição

`g02-c2-editor.config.mts` e `g02-c2-editor-baseline.test.mts`, em
`scripts/bancada/ayla-referencias/`, executaram as actions reais com auth/DB
controlados, sem rede. Saída 0, 4/4 diagnósticos em
`outputs/g02-c2-20261123/vitest-editor-antes.json`:

1. Editar `como_e` substituía o objeto e apagava `interesses[]`.
2. Erro devolvido ao salvar família era engolido, seguido de revalidação.
3. Descartar aviso sem linha afetada terminava sem erro.
4. Rejeitar sugestão engolia erro da atualização de status.

`baseline-editor.json` está congelado, SHA256
`9f1e3cac49a1460b9652d26cee324369534dd6be24f58593268bca0b51383aa0`.
O script recusa sobrescrita; não converter esses diagnósticos antigos em
aceitação e reaplicar sobre o antes. Nenhuma incidência em produção é alegada.

### Correção do editor

- `saveSecaoMembro` e `saveSecaoFamilia` usam o único aplicador, com fonte de
  ação humana autenticada, via `perfil_manual`, operação identificada e
  confirmação explícita. Membro é conferido por ID+família. Falha de consulta,
  escrita ou CAS lança erro, sem anunciar sucesso por mera revalidação.
- `substituirDominio` só é permitido com fonte familiar e ato explícito no
  contexto servidor. Substitui as contribuições vigentes do domínio, conserva
  seu histórico e usa `dominio_inteiro` para projetar o texto completo sem
  reempacotar/duplicar subcampos. Coleções estruturadas, envelope e outros
  domínios são preservados; limpar texto é ato explícito, com história mantida.
  Hipótese digitada não recebe `confirmado_em` por ser salva.
- Completude existente permanece calculada pelo chamador, no mesmo payload
  e CAS, por callback servidor; não há segunda escrita ou leitura de Perfil.
- `decideSugestao` relê por família, confere estado/erro e exige linha ao
  decidir com CAS de status pendente. Nova proposta Web de Perfil segue o
  confirmador `confirmarPropostasConversa`, que é do integrador; não usa
  `texto_sugerido` como fato familiar. Proposta de diário/fluxo não suportado
  informa “revise no fluxo de origem”, sem escrever no Perfil. Sugestão Ayla
  legada conserva leitura incerta; outras origens sem prova ficam desconhecidas.
  Aceitar guardar não confirma o conteúdo. Se conteúdo foi aplicado e o status
  falhou, o erro diz isso; retry por `sugestao:<id>` não duplica contribuição.
- `descartarConflito` confere membro/família, leitura, chave existente,
  `updated_at`, erro e linha retornada. Dispensar aviso não edita fato nem
  envelope; concorrência/falta de aviso não vira sucesso.

### Extensões coordenadas para preferências, sem outro escritor

Tipos adicionais em `ContextoEscritaConhecimento`:

```ts
retiradas?: Readonly<Record<string, readonly string[]>>;
atualizarEstruturados?: (perfil: Readonly<Record<string, unknown>>) => PatchEstruturadoConhecimento;
planejarMutacao?: (perfil: Readonly<Record<string, unknown>>) => PlanoMutacaoConhecimento;

type PatchEstruturadoConhecimento = {
  como_e?: { interesses?: string[] };
  preferencias?: { temas?: string[]; midia?: string[]; materiais?: string[];
    musicas?: string[]; evitar?: string[]; experimentos?: unknown[] };
};
type PlanoMutacaoConhecimento = {
  itens?: readonly ItemKoloVivo[];
  retiradas?: Readonly<Record<string, readonly string[]>>;
  estruturados?: PatchEstruturadoConhecimento;
};
```

Callbacks recebem clone profundamente congelado; não alteram o estado lido
nem sua versão. Patch é merge de whitelist, preservando `conhecimento`,
histórico, experimentos/evitar/chaves não editadas. Tentar retornar alvos,
fontes, envelope ou outras chaves é rejeitado. Patch/retirada exige fonte
familiar autorizada e passa no mesmo CAS, inclusive sem novos fatos.

O planejador resolve deltas usando **a mesma leitura** utilizada pelo CAS.
Recebe o snapshot, produz itens/IDs de retirada/projeção e é normalizado para
o caminho já existente. Não pode coexistir com itens/retiradas/patch externos;
não retorna identidade, fonte ou operação. Não há nova busca serial, LLM ou
pipeline alternativo. A frente B recebeu a assinatura e é dona dos seus
chamadores; esta entrega não os implementou nem os considerou aprovados.

Recibo técnico de `operacaoId` no envelope existente de `como_e` torna o
patch/planejador idempotente: consulta o recibo **antes** de executar callback.
Repetir um append não executa novamente a função; não cria contribuição
semântica nem renova datas dos itens inalterados. O recibo participa do mesmo
CAS; erro, zero linhas ou versão futura não persiste recibo nem perde dados.

`FatoAceito.colecao?: "temas"|"midia"|"materiais"|"musicas"|null` foi
aprovado para metadado definido somente pelo chamador servidor; não existe no
schema de saída do modelo. O envelope lê ausência como `null`, rejeita enum
forjado, inclui coleção no ID e limita substituição a habilidade+coleção.
Mesmo valor em duas listas tem unidades distintas; não se inventa subcampo
`interesses.temas` fora do vocabulário. Retirada por ID conserva área/origem
e só afeta o campo/alvo correspondente.

Qualificador conservador fornecido pelo servidor (`sugestao`, `hipotese`,
`leitura`, `desconhecida`, certeza incerta/desconhecida) não é promovido a
relato afirmado por heurística default. Isso permite que “quero uma história
de dinossauro” continue tema pedido, sem virar gosto confirmado. Ainda exige
que o chamador identifique corretamente a intenção; não é prova semântica
universal do modelo.

### Verificação desta revisão

- Actions reais do editor: **14/14**, saída 0, `vitest-editor-depois.json`.
  O caso de nova proposta Web usa spy do confirmador para provar encaminhamento;
  a revalidação completa de fontes desse helper pertence à bancada do root.
- Subtree Kolo Vivo com extensões: **90/90**, saída 0,
  `vitest-editor-extensoes.json`. Inclui fonte/história, callback congelado,
  whitelist, retirada por campo/alvo, idempotência append, operação técnica,
  coleção, duas áreas, CAS concorrente e ausência de perda por falha/versão.
- Regressão do mesmo comando da seção 10: **469/469**, saída 0,
  `vitest-editor-regressao.json`. Abrange testes concorrentes adicionados pelo
  integrador; subconjuntos não devem ser somados. Uma rodada inicial dessa
  fatia falhou na asserção que exigia import direto do helper textual na action
  Web. Ela foi atualizada, com autorização, para exigir encaminhamento ao
  confirmador/escritor comum e continuar proibindo cópias locais.
- TypeScript completo, após correções de tipo de item e do duplo de banco:
  **saída 0**, `node ../../node_modules/typescript/bin/tsc --noEmit --incremental false`.
  Esse resultado posterior substitui a limitação de compilação da seção 10
  para a fotografia desta rodada; não é declaração de produção.
- ESLint dos oito arquivos alterados nesta revisão: **saída 0**.
  `git diff --check`: **saída 0**.
- `node scripts/bancada/ayla-referencias/g02-c2-editor-manifesto.mjs`: saída 0,
  doze fontes/testes com hash, dois baselines preservados e `diff-editor.patch`.
  `manifesto-editor.json` SHA256
  `1a1897e3763b8dc169d9f24a78a90fab6ad6121cb67c0639fb0add39d6fc41f2`.

Novos arquivos exclusivos desta fatia: `lib/kolo-vivo/editor-actions.test.ts`
(relativo a `apps/web/src`); três scripts
`g02-c2-editor.config.mts`, `g02-c2-editor-baseline.test.mts`,
`g02-c2-editor-manifesto.mjs` no diretório de bancada. Modificados, além do
editor: `conhecimento/fato.ts`, `extrair.test.ts`, `kolo-vivo/conhecimento.ts`,
`conhecimento.test.ts`, `incorporar.ts`, `incorporar-conhecimento.test.ts`.
O manifesto inclui também arquivos congelados da fundação para revisão do
conjunto. Outputs novos: baseline/antes/depois/extensões/regressão/manifesto e
patch do editor, no diretório já indicado. Documento atualizado: este.

Continua pendente: preferências/enriquecimento e leitores de B; WhatsApp e
demais escritores/leitores do integrador; dia seguinte, Postgres/RLS/CAS real,
uso semântico e latência. Legado agregado não ganha precisão por item por
magia; retirar uma unidade canônica não prova remoção semântica de todas as
paráfrases em textos legados. Coleções legadas preservadas não podem ser
ressuscitadas como atuais por um leitor que ignore o envelope. Não foi criado
novo store, aplicada migração ou alterada produção. **PASSOU COM RESSALVAS
para a fatia local; próxima integração local liberada. C2/G02 continuam
abertos; publicação retida.** Nenhuma ficha PEND foi editada por esta frente.

## 12. Importação de cadastro legado e retirada explícita coordenada com B

Após leitura das fichas atuais PEND-018/091/194/254, o integrador aprovou uma
extensão pequena: exportar `idDaContribuicao(fato,contexto)` de
`kolo-vivo/conhecimento.ts`, a **mesma função** usada pelo reducer. O planejador
de preferências pode importar um valor que já estava nas listas legadas como
unidade desconhecida e retirar seu ID no mesmo lote/CAS. A frente B recebeu
a assinatura; não copia o algoritmo de hash nem cria outro writer.

Contrato dessa importação: fonte original `null`, natureza/certidão
desconhecidas, observado/confirmado `null`. `registrado_em` é hora da importação,
não idade nem confirmação do gosto. A fonte familiar autorizada pertence
**somente ao ato de exclusão** em `retirada`, sem retroatribuir autoria ao
cadastro anterior. O histórico deve dizer “valor no cadastro, removido”,
nunca que a criança efetivamente gostava daquele conteúdo.

Teste real do aplicador/planner registra e retira a unidade no mesmo CAS,
limpa arrays e confirma ausência do valor na projeção seguinte. Fontes
ausentes/Ayla/outro membro são rejeitadas sem perda. Versão futura e falha de
escrita continuam cobertas pela revisão anterior. O leitor final de B ainda
precisa demonstrar que seus fallbacks não ressuscitam esses valores; o teste
do núcleo prova seu estado/projeção, não todos os consumidores.

Artefatos finais desta extensão:

- `vitest-importacao-legado.json`: **18/18**, saída 0; inclui os controles do
  writer e a importação/retirada. Depois da revisão de B, a comparação de itens
  opcionais foi explicitada como `(plano.itens ?? []).length`; o decoder já
  retornava array vazio, e plano sem itens tem teste comportamental.
- `vitest-editor-legado-regressao.json`: **480/480**, saída 0; inclui testes
  adicionais do integrador durante a execução. Não somar aos 18 específicos.
- Lint do helper/teste alterados: saída 0; lint posterior do incorporador com
  a guarda defensiva: saída 0. TypeScript completo posterior: saída 0.
- `g02-c2-editor-manifesto.mjs --legado` gera **outro** manifesto/patch,
  preservando `manifesto-editor.json` anterior e ambos os baselines.
  `manifesto-editor-legado.json` SHA256
  `dedec61d0eac611a1042203413157d8c7c1ddf9d2a3cdfd5f4203d288c3cceec`.
  Doze fontes/testes com hash; `diff-editor-legado.patch` inclui somente os
  caminhos da fatia e mudanças prévias já declaradas.

Arquivos funcionais adicionais alterados nesta microextensão:
`kolo-vivo/conhecimento.ts` (export/função única) e `incorporar.ts` (guarda
opcional explícita). Teste alterado: `incorporar-conhecimento.test.ts`.
Script/documento próprios atualizados; nenhum arquivo de B, UI, orquestrador,
PEND ou produção alterado por esta frente. Veredito continua **PASSOU COM
RESSALVAS — local**, com C2/G02 abertos para integração e prova operacional.
