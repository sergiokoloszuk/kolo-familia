# G02 — proposta de correção local dos estados

23/11/2026. Novo ciclo da frente C. Modo desta entrega: INVESTIGAR e PROPOR.
Karina autorizou correções locais, sem publicação. A edição funcional foi
retida durante a conferência de donos e depois **liberada pelo integrador
somente para C1**. A seção 8 registra a execução local. C2 permanece proposta.
Relações: PEND-018, PEND-091, PEND-194 e PEND-254.

## 1. Causa demonstrada e baseline congelado

Os onze casos em `outputs/g02-estados-20261123/diagnostico.json` mostram que
origem/certeza se perdem no legado e que componentes podem converter menção
hipotética em gosto atual ou resultado desconhecido em sucesso. Foram
reexecutados pelo integrador, sem transformar o diagnóstico em gate aprovado.

Baseline adicional, antes de edição, executado com saída zero:

```text
node --experimental-transform-types scripts/bancada/ayla-referencias/g02-correcao-baseline.mjs
```

`outputs/g02-correcao-20261123/baseline.json` preserva **oito casos de interesse
e sete de feedback**, entradas/expectativas e saídas atuais, com fontes iguais
ao HEAD `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. O script recusa sobrescrever
o baseline congelado. Dados fictícios; sem rede, env ou produção. Expectativa
é contrato de aceitação proposto, não uma função nova criada para passar.

| Contraexemplo | Saída atual | Resultado exigido |
|---|---|---|
| “Talvez goste de dinossauros, mas agora prefere trens” | Ambos recentes | Só trens confirmado pela fala |
| “Antes gostava de dinossauros; agora gosta de trens” | Ambos recentes | Dinossauros histórico; trens atual |
| “Não gosta mais de dinossauros, agora adora trens” | Nenhum recente | Retirada de um interesse não apaga a novidade confirmada |
| “Será que gosta de dinossauros?” | Dinossauros recente | Pergunta não confirma preferência |
| “Ela não gosta de dinossauros” | Dinossauros recente | Negação não confirma preferência |
| “A terapeuta sugeriu dinossauros; não sabemos se gosta” | Dinossauros recente | Sugestão de terceiro não confirma o interesse da criança |
| “Ainda não testei os cartões” | Feedback nulo | Não experimentada, sem sucesso ou edição inventados |
| “Você falou que ajudou, mas eu ainda não testei” | Funcionou | Fala da Ayla não vira experiência da família |
| “Você acha que funcionou?” | Funcionou | Pergunta não é resultado |

Controles legítimos também estão preservados: gosto atual explícito, pedido
espontâneo de objeto/livro, resultado positivo com execução, fracasso direto,
recusa de recomendação sem resultado e “não quero mudar, ajudou” (não apagar
sucesso só porque existe a palavra “não”).

## 2. Correção recomendada em duas fatias

### C1 — guardas de estado nos consumidores atuais

**Interesses (`memoria-temporal.ts`):** avaliar a evidência por interesse e
trecho/cláusula, sem rejeitar a fala inteira por causa de outro interesse.
Não promover por pergunta, dúvida explícita, projeção futura, relato passado,
negação/retirada ou sugestão sem confirmação. Preservar as demais afirmações
atuais na mesma fala e o escopo do membro. Manter os valores antigos como
históricos/sem confirmação, sem apagar o Perfil. A própria menção da Ayla não
renova interesse. Evitar uma proibição genérica de toda frase com “não” ou
“talvez”, que esconderia o fato confirmado em outra cláusula.

Essas guardas são conservadoras e têm limites de linguagem; não serão vendidas
como compreensão universal de todo texto. Na ambiguidade, deixar de promover
essa evidência é diferente de apagar um fato já confirmado por outra evidência.

**Datas por item:** não apresentar data de atualização da gaveta como data de
confirmação de cada item. A função atual não recebe evidência estruturada por
item e possui atalho de perfil/preferências recentes. Modificar esse atalho
sem distinguir a declaração inicial do cadastro de uma simples edição geral
pode ocultar interesses legítimos recém-informados. Portanto, o integrador deve
coordenar o contrato de entrada/consumidores antes de retirar o fallback de
compatibilidade. C1 não declara resolvida a recência por item se esse elo faltar.

**Feedback (`rotina-feedback.ts`):** reconhecer ausência explícita de tentativa
antes de casar “funcionou/ajudou”; devolver o resultado já existente
`nao_testou`, sem inventar outra escala. Pergunta e atribuição de fala alheia
não autorizam sucesso próprio. Resultado positivo/negativo explicitamente
experimentado continua sendo reconhecido. `instrucaoDeAjuste` precisa dar
tratamento específico a `nao_testou`: sem comemorar resultado nem editar
cartões. Não basta devolver `acao=nenhum` e cair na instrução atual “FUNCIONOU”.

**Transições (`rotina-guiada.ts`):** separar estratégias de resultado positivo,
negativo e desconhecido. Somente `funcionou===true` recebe o cabeçalho “já
ajudou”. `false` conserva que foi tentada e não ajudou. `null/undefined`
conserva a estratégia mencionada sem pressupor execução ou resultado. Mesmo
assim, não inferir que toda sugestão foi aceita. Datas/contexto de episódios
antigos continuam explícitos; não convertê-los em acontecimento atual.

**Chamadores de feedback:** conferir `lerFeedbackDaRotina`/`editarRotina` antes
de religar o novo retorno. `nao_testou` deve registrar, quando autorizado e
com confirmação real, a ausência de tentativa e responder sem executar o
editor/gerador de cartões. Não regenerar material nem fazer chamada de modelo
adicional para dizer que ainda não foi experimentado. O orquestrador pertence
ao integrador e deve consumir o mesmo resultado, sem segunda classificação.

### C2 — procedência atravessando o legado e a leitura

O contrato `FatoAceito` já contém habilidade, valor, citação, inferência,
origem/canal/data. Reutilizá-lo; não criar outro extrator ou uma biblioteca de
memória. `perfil_fatos` está descrito em `docs/perfil-vivo-fatos-versionados.md`,
mas não foi encontrada tabela/migração/caller desse nome no código inspecionado.
O desenho não é armazenamento disponível.

Proposta de transporte compatível: um item legado pode carregar opcionalmente
a referência ao **mesmo objeto canônico de fato**, sem reinterpretar origem.
Consumidores atuais ainda leem campo/texto/operação. O extrator deixa de
descartar procedência ao criar o item, e o aplicador recebe a mesma natureza
da informação. Testar todos os chamadores/validações que possam remover campos
desconhecidos: adicionar uma propriedade ao tipo não prova que ela atravessa
ações ou chega ao banco.

Para persistência, aproveitar primeiro o registro de auditoria já existente
`sugestao_perfil_vivos.origem_detalhe`, mantendo a ligação ao turno/membro e
à operação. O integrador é dono dessa gravação no orquestrador. Não fingir que
o texto plano passa a ser canônico só porque o objeto rico foi retornado.

**Decisão de integração ainda necessária:** como a leitura do Perfil recupera
essa natureza por item sem acrescentar uma consulta serial por turno e sem
criar dois donos do fato? A persistência em auditoria, sozinha, não resolve a
visão derivada. A alternativa mínima para o legado é conservar uma etiqueta
humana de origem/incerteza/data no texto que realmente será lido, sobretudo
para inferências; isso requer tratar seletores, listas e reescritas para não
trocar valores válidos por rótulos ou marcar a seção inteira como hipótese.
Não aplicar uma prefixação indiscriminada de todos os domínios.

Antes de implementar C2, fechar com o integrador quais metadados já existentes
serão consumidos e como preservar a evidência anterior na reescrita. Não
adicionar um array de fatos paralelo ou migração apenas para completar este
relatório. Uma solução parcial pode corrigir as promoções indevidas de C1,
mas **não fecha G02** enquanto a origem se perder na gravação/leitura.

## 3. Donos e arquivos candidatos

| Arquivo | Mudança proposta | Dono / restrição |
|---|---|---|
| `ayla/memoria-temporal.ts` | Evidência por interesse/cláusula; não renovar por hipótese/passado/negação | Frente C somente após liberação |
| `ayla/rotina-feedback.ts` | Não tentativa e pergunta/atribuição antes de sucesso; instrução sem celebração/edição | Frente C após liberação |
| `ayla/rotina-guiada.ts` | Rótulos true/false/null e caminho sem edição para não testada | Frente C após conferir colisão de donos |
| `conhecimento/extrair.ts` | Preservar ligação ao fato canônico no retorno legado; não eliminar modalizadores | Frente C após contrato C2 aprovado pelo integrador |
| `kolo-vivo/incorporar.ts` | Consumir natureza do item e confirmar escrita sem apagar conteúdo não tocado | Frente C após liberação; já contém correções locais anteriores de outra fatia |
| `ayla/orchestrator.ts` | Transporte da procedência/auditoria e consumo único do feedback | **Somente integrador**, sem edição pela frente C |
| Montadores/leitores e validações do app | Conferir se preservam os metadados ou a etiqueta segura | Integração a coordenar; não ampliar escopo silenciosamente |
| Testes específicos | Converter expectativas dos contraexemplos em testes de correção e ampliar os controles legítimos | Frente C nos arquivos liberados ou novos artefatos exclusivos |

Fora de escopo: `conhecimento/recuperar.ts`/`aderencia.ts` (frente B), Core,
`estado-do-turno.ts`, UI/landing/demo, planos/actions, PEND/SPEC/centrais e
qualquer publicação. Nome/idade canônicos e autorizações de acesso continuam
regressões obrigatórias, sem alterar silenciosamente cadastro ou outro filho.

## 4. Plano de testes e critérios de integração

1. Congelar os quinze casos adicionais e os onze diagnósticos anteriores com
   fontes/hashes. Já realizado nesta fase sem edição funcional.
2. Testes unitários dos casos negativos e controles legítimos por cláusula,
   membro, data válida/inválida, histórico e sinal explícito de retirada.
3. Não tentativa → instrução → chamador: zero celebração de resultado, zero
   geração/edição de cartões, persistência conferida quando aplicável; retry
   não transforma desconhecido em sucesso.
4. Transições true/false/null: nenhuma estratégia removida por ser histórica;
   rótulo correto e nenhuma promoção indevida de sugerida para experimentada.
5. Extrator controlado → contrato canônico → legado → escrita → leitura →
   pedido ao modelo: origem/data/incerteza sobrevivem. Fato confirmado
   permanece; inferência não ganha voz de família; citação não elimina “talvez”.
6. Dois filhos e duas famílias; ausência versus erro de leitura/escrita;
   adição preserva itens, correção explícita muda o vigente, histórico
   permanece auditável. Atualização simultânea precisa de prova própria;
   um teste em banco em memória não garante concorrência de Postgres.
7. Rodar testes diretamente afetados e regressão necessária; verificar tipos
   e build quando a integração funcional estiver pronta. Medir tamanho do
   contexto/chamadas; nova referência ou metadata não autoriza mais LLMs por
   turno. Modelo real e prova publicada continuam gates separados.

## 5. Reuso, alternativas e reversão

Reuso: `FatoAceito`, modos/guardas existentes, operações adicionar/reescrever,
resultado `nao_testou`, formato de transições, auditoria por turno e testes
do banco em memória. Não remover fatos para “resolver” falta de recência.

Descartado: somente adicionar instrução ao Core; eliminar toda frase com
negação; datar toda lista ao editar um item; tratar `null` como sucesso;
criar extrator, fact-store ou consulta ao modelo paralelos; aproveitar
`resultado_nota` de Plano como estrela; alterar UI/produção fora do escopo.

Rollback local: restaurar **somente os diffs desta fatia revisados pelo
integrador**, preservando as candidatas anteriores e trabalho de outras
frentes. Sem migração ou publicação nesta proposta. Se houver mudança futura
de contrato serializado, manter compatibilidade com leitores antigos e
documentar recuo antes de ativar.

## Estado desta entrega

Na entrega inicial, a proposta e o baseline foram revisados antes da edição.
Fontes de produção não foram acessadas. C1 foi posteriormente liberada;
C2 não foi liberada. G02 continua aberto; não há validação operacional ou
autorização de publicação. A execução e os resultados atuais estão abaixo.

Arquivos exclusivos novos: este relatório,
`scripts/bancada/ayla-referencias/g02-correcao-baseline.mjs` e
`outputs/g02-correcao-20261123/baseline.json`. Nenhuma ficha foi criada,
alterada ou encerrada pela frente C nesta etapa.

## 8. Execução C1 após liberação do integrador

**Estado: implementada e testada somente localmente; revisão central pendente.**
As três mudanças funcionais são:

- `memoria-temporal.ts`: evidência por cláusula/interesse; pergunta, dúvida,
  passado e sugestão não renovam a preferência. Retirada recente prevalece
  sobre confirmação antiga e fallback geral. Uma cláusula negativa não apaga
  a novidade afirmada em outra. Menções são ordenadas pelo instante real com
  `Date.parse`, inclusive quando os offsets dos timestamps diferem. O filtro
  existente por membro foi preservado e exercitado contra informação da irmã.
- `rotina-feedback.ts`: não tentativa é tratada antes de resultado; pergunta e
  atribuição à Ayla não viram sucesso da família. O resultado já existente
  `nao_testou` usa ação `nenhum`, com instrução própria sem comemorar/editar.
  Singular/plural de ajudou/ajudaram e suas negativas mantêm a mesma polaridade.
- `rotina-guiada.ts`: resultado true/false/null recebe rótulos distintos;
  desconhecido não ganha “já ajudou”. Gravação de feedback confere erro e linha
  retornada com família/membro. `nao_testou` não aciona editor nem geração de
  cartões, não apaga um resultado conhecido anterior e usa condição de escrita
  para não substituir um resultado que tenha chegado depois da leitura.

Não foram alterados extrator, incorporador, montadores, orquestrador, Core,
UI ou componentes de outras frentes. Não houve migração, novo campo de banco
ou nova chamada ao modelo. A consulta existente da rotina inclui a coluna de
resultado; o update usa retorno da própria operação, sem uma leitura serial
adicional. Isso não é prova de impacto zero na latência percebida.

### Contrato mantido com o orquestrador

`classificarFeedbackRotina` pode retornar `nao_testou/nenhum`. O leitor mantém
a exigência de rotina do membro e âncora no artefato. `editarRotina` retorna:

- `null` para continuar a conversa oficial, sem editor, quando não há edição
  a fazer; isso inclui não tentativa e preservação de resultado anterior;
- mensagem explícita de que não conseguiu registrar, sem editar os cartões,
  quando há erro de persistência ou ausência inesperada de registro retornado;
- o contrato histórico de edição para os demais casos, sem alterar seu dono.

O integrador não precisa criar uma segunda classificação. **A instrução de
`nao_testou` não é injetada automaticamente no gerador comum por esse retorno**:
ele continua recebendo a fala atual e as instruções candidatas. A resposta
semântica da IA — inclusive não comemorar — precisa dos testes integrados
G03/G07. Um teste de que o editor não foi chamado não comprova o texto do modelo.

### Provas e arquivos

O baseline original permanece com SHA256
`941ff369fcfacec545438c3045c575e2d705e9f04cf38defbd945b987b088692`.
`g02-correcao-baseline.mjs --depois` preserva em `depois.json` as mesmas quinze
entradas e compara com o contrato: **15/15 atendidas**, contra nove divergências
anteriores. São controles sintéticos, não taxa de acerto populacional.

Testes de aceitação C1 foram acrescentados aos arquivos diretamente relacionados
`memoria-temporal.test.ts`, `rotina-feedback.test.ts` e
`transicoes-temporais.test.ts`; criado `rotina-feedback-escrita.test.ts`.
O teste novo exercita o aplicador real com banco/modelo controlados: gravação,
erro, zero linhas, corrida condicionada, preservação de resultado e irmã.

Comandos de validação (a partir de `apps/web`, salvo o baseline/verificador):

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/rotina src/lib/ayla/transicoes-temporais.test.ts src/lib/ayla/memoria src/lib/ayla/identidade-no-modelo.test.ts src/lib/ayla/contexto-genero.test.ts src/lib/ayla/experimental-onboarding.test.ts --reporter=json --outputFile=../../outputs/g02-correcao-20261123/vitest-regressao.json
node ../../node_modules/typescript/bin/tsc --noEmit --incremental false
node ../../node_modules/eslint/bin/eslint.js src/lib/ayla/memoria-temporal.ts src/lib/ayla/rotina-feedback.ts src/lib/ayla/rotina-guiada.ts src/lib/ayla/memoria-temporal.test.ts src/lib/ayla/rotina-feedback.test.ts src/lib/ayla/transicoes-temporais.test.ts src/lib/ayla/rotina-feedback-escrita.test.ts
```

Contagens finais e hashes são conferidos por
`scripts/bancada/ayla-referencias/g02-correcao-verificar.mjs` e registrados em
`outputs/g02-correcao-20261123/manifesto-local.json`; diff revisável em
`diff-c1.patch`, com caminho/hash do teste novo no manifesto. Os testes
específicos são subconjunto da regressão, não devem ser somados como amostras
independentes. Os testes antigos `g02-estados.test.mts` documentavam os defeitos
do baseline; não são a suíte de aceitação corrente depois da correção.

Resultado final executado: **102/102 específicos** e **580/580 na regressão
pertinente**, zero falhas ou pulados. O typecheck inicial saiu zero, mas a
reexecução no checkout compartilhado encontrou **quatro TS2339 em
`conhecimento/recuperar.test.ts:215–216`** (propriedades `curadoria` e `id`),
arquivo da frente B. Portanto, **typecheck final não está aprovado** até a
reconciliação pelo dono/integrador. O comando composto terminou zero por causa
do lint posterior; isso não foi tratado como prova de typecheck verde. A frente
C não alterou o arquivo de B. Lint dos sete arquivos saiu zero, com nova
conferência dos dois alterados após a revisão de ordenação cronológica.
`git diff --check` e o verificador de artefatos passaram. O diff C1 tem SHA256
`5776258c72a6d18e8c8a6cf83a794a635896ecc7e94a0a09568aa34c8a736e4b`.

### Limites mantidos

1. C2 não foi implementada: origem/citação/inferência ainda precisam atravessar
   a gravação e a visão derivada do Perfil. Não declarar resolvida a perda dos
   rótulos do contrato canônico.
2. Fallback de criação/edição geral de preferências continua por compatibilidade.
   C1 não entrega confirmação/datas por item nem prova atualização canônica de
   nome/nascimento por conversa. A menção hipotética não é uma nova evidência,
   mas dados anteriores ainda podem ser elegíveis por esse fallback.
3. As guardas de cláusula são conservadoras, não uma interpretação universal de
   linguagem. A confirmação independente recente é preservada; dúvida não é
   tratada como retirada automática de um fato confirmado em outra evidência.
4. O contrato legado de aposentadoria continua associando “não usamos mais” a
   `funcionou/aposentar`. Isso **não comprova** resultado positivo na realidade;
   separar disposição de resultado demanda contrato de estados da integração.
   A compatibilidade foi mantida, sem declarar todos os estados corrigidos.
5. O schema atual tem último resultado, não histórico de todas as tentativas.
   C1 protege resultado anterior contra `nao_testou`, mas não entrega o ciclo
   completo de recomendação/aceite/execução/resultado de G05/G06.
6. Corrida foi exercitada em banco de memória com comparação condicionada; não
   foi validada em Postgres/RLS. Sem prova operacional, publicação ou medição de
   primeira resposta útil/completa nesta frente.

**Veredito local C1: PASSOU COM RESSALVAS**, sujeito à revisão central e à
integração. G02 continua aberto. Reversão consiste em retirar só os diffs C1
revisados, preservando alterações anteriores e arquivos de outras frentes.
