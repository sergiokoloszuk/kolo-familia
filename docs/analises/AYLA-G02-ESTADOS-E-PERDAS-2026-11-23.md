# G02 — estados da informação e perdas de memória

23/11/2026. Frente C. Escopo: INVESTIGAR, sem corrigir código funcional ou
consultar produção/env. Nível de risco da futura implementação: CRÍTICA.
Decisão de produto: Karina. Integração e atualização das fichas: agente central.

**Veredito da aderência aos estados: FALHOU em bancada.** A investigação
reproduziu caminhos em que hipótese vira informação sem rótulo e estado de
resultado desconhecido aparece como estratégia que já ajudou. **G02 permanece
aberto; nenhuma dependência está liberada por este relatório.** Os testes do
diagnóstico passaram porque comprovam os controles e contraexemplos descritos,
não porque o produto tenha atendido aos critérios de aceitação.

Não houve correção, publicação, migração ou escrita externa. Tudo foi executado
com família fictícia, banco em memória e resposta controlada do extrator.

## Resultado principal

Guardar a palavra “dinossauros” não é suficiente. A próxima conversa precisa
saber quem informou, sobre qual pessoa, em que data/período, com qual certeza,
e se houve atualização ou retirada. Para estratégias, precisa distinguir
proposta, decisão, execução e resultado. Essas dimensões não são sinônimas.

Há proteção parcial já implementada: o contrato canônico separa `relato`,
`leitura` e `hipotese`; confere citações no modo estrito; impede inferência
sem âncora de virar escrita. A classificação de interesses também evita
promover um interesse antigo quando não há menção recente. As falhas surgem
na semântica da menção, na conversão para o formato legado, na persistência
sem metadados e em certos rótulos da montagem do contexto.

## Provas executadas e versões

Comando executado, saída zero:

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-estados.config.mts --reporter=json --outputFile=outputs/g02-estados-20261123/vitest.json
```

**11 testes passados, zero falhas, 11 no total.** Evidências:

- `scripts/bancada/ayla-referencias/g02-estados.test.mts`: reproduções e controles.
- `scripts/bancada/ayla-referencias/g02-estados.config.mts`: configuração isolada.
- `outputs/g02-estados-20261123/diagnostico.json`: entrada, resultado, perfis
  fictícios e hashes das sete fontes examinadas.
- `outputs/g02-estados-20261123/vitest.json`: resultado real da execução.

O hash do HEAD é `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, também declarado
pelo health na investigação central G00. Isso não transforma teste local em
prova de execução de uma família em produção.

| Fonte executada | Igual ao SHA `5003f3c`? | Alcance da prova |
|---|---|---|
| `lib/conhecimento/fato.ts` | Sim | Classes, citações e guardas |
| `lib/conhecimento/extrair.ts` | Sim | Conversão real do retorno canônico para `koloVivo` legado; modelo controlado |
| `lib/ayla/memoria-temporal.ts` | Sim | Promoção lexical e controle de ausência de confirmação |
| `lib/ayla/rotina-guiada.ts` | Sim | Rótulo do bloco de estratégias com resultado desconhecido/negativo |
| `lib/ayla/rotina-feedback.ts` | Sim | Classificação lexical de fala atribuída à Ayla e de “ainda não testei” |
| `lib/kolo-vivo/incorporar.ts` | **Não: candidata local anterior** | Aplicador real local, com guardas de leitura de outra fatia; esta frente não o modificou |
| `lib/ayla/experimental-contexto.ts` | **Não: candidata local anterior** | Serializador real local com marcas temporais já alteradas; esta frente não o modificou |

Hashes completos, tanto local como HEAD, estão no diagnóstico JSON. O teste
de gravação/releitura não foi uma execução do aplicador original do HEAD;
essa diferença permanece explícita. As reproduções de nome curto, antiguidade
e substituição de lista no HEAD já foram preservadas pelo G00 em
`outputs/ayla-g00-20261123/diagnostico-memoria-head.json`.

## O que cada caso demonstrou

| Caso | Observado | Conclusão e limite |
|---|---|---|
| Relato explícito: “Agora ela gosta de dinossauros” | Contrato canônico recebe classe relato e procedência família | Controle positivo; relato confirmado pela família não significa comprovação clínica externa |
| Leitura da Ayla ancorada em “Talvez… ainda não tenho certeza” | Contrato canônico registra `inferido=true`, `por=ayla`; `koloVivo` perde essas chaves e a citação; aplicação local grava apenas texto/data e contexto mostra dinossauros sem hipótese | Perda demonstrada na conversão e encadeamento local. Modelo foi controlado; não comprova que o extrator real produziria essa proposta nem frequência operacional |
| Proposta controlada omite a incerteza de uma fala “Talvez goste…, ainda não sei”, marcando `inferido=false` | Guarda aceita porque a citação pertence à entrada | Uma âncora literal não prova equivalência semântica nem certeza. Teste adversarial de defesa, não observação de modelo real |
| Inferência sem citação, modo compatível | Fora de `fatos` e `koloVivo` | Controle positivo de rejeição de hipótese sem âncora |
| Citação somente de outra fala, modo estrito | Rejeitada com `citacao_nao_comprovada` | Histórico isolado não passa a ser fato atual nessa guarda |
| Interesse antigo com menção recente “Talvez ela goste de dinossauros; ainda não sei” | `classificarInteresses` promove dinossauros a `recentes` | Menção lexical não demonstra preferência confirmada; reprodução determinística em fonte igual ao HEAD |
| Interesse antigo sem menção | Permanece em `semConfirmacao` | Controle positivo; não é preciso descartar o histórico para deixar de o usar como interesse atual |
| Transição episódica com estratégia e `funcionou=null` | Entra sob “ESTRATÉGIAS QUE JÁ AJUDARAM ESTA CRIANÇA ANTES” | Estado desconhecido não comprova tentativa ou êxito; rótulo cria uma certeza não sustentada |
| Transição com `funcionou=false` | Item conserva “já foi tentada e não funcionou”, mas cabeçalho geral ainda fala em estratégias que ajudaram | Item tem informação útil, cabeçalho é contraditório; não trocar por uma sugestão de repetir |
| “Você falou que ajudou, mas eu ainda não testei os cartões” | `classificarFeedbackRotina` devolve `funcionou` | Atribuição da fala à Ayla e negativa de execução não são tratadas por esse classificador lexical; não foi exercitado o chamador inteiro nesse caso |
| “Ainda não testei os cartões” | Classificador devolve `null`, embora o tipo declare `nao_testou` | Não há falso resultado positivo nessa frase isolada, mas essa função não emite o estado explícito não testado |

O fluxo de inferência do extrator usa uma resposta preparada pelo teste para
isolar a resistência das etapas seguintes. Não avaliou o acerto semântico da
IA. Nenhum retorno fixo de modelo sustenta afirmação de que “a Ayla entendeu”
ou “utilizou corretamente” a informação na resposta.

## Por que as proteções não impediram

1. **Âncora não mede certeza.** A guarda valida se uma citação ocorre na fala,
   mas não se o valor proposto preserva modalizadores como “talvez”, “acho” ou
   “ainda não sei”. O sinal `inferido` também depende do que o extrator propôs.
2. **O contrato canônico não chega inteiro ao aplicador.**
   `extrair.ts:433` deriva `koloVivo` sem `procedencia`, `citacao` ou `inferido`.
   `orchestrator.ts:6009` planeja a escrita a partir dos itens legados. O
   aplicador compartilhado grava `texto`/`atualizado_em`, que não reconstituem
   esses metadados. O formato rico existir em memória não prova persistência.
3. **A recência de menção é usada como confirmação.** `memoria-temporal.ts:102`
   procura menções recentes e sinais de abandono, mas o contraexemplo de dúvida
   passa. Data recente da gaveta de preferências ainda pode renovar a lista
   inteira, conforme diagnóstico anterior G00/PEND-091.
4. **Um resultado nulo ganha um cabeçalho positivo.**
   `rotina-guiada.ts:815` considera fracasso apenas quando `funcionou===false`;
   o restante que possui estratégia aparece no bloco de “já ajudaram”.
5. **A classificação de resultado é lexical.** `rotina-feedback.ts` reconhece
   “ajudou/funcionou”, sem distinguir no contraexemplo quem fez a afirmação ou
   se a estratégia foi executada. `nao_testou` existe no tipo, não no retorno
   da função examinada.

Esses são pontos de fronteira entre estados e etapas. Um acréscimo genérico
de prompt não restaura origem/data/aceite que já se perdeu antes do pedido.

## Matriz das perdas por etapa

| Informação | Salvamento | Recuperação | Identificação do membro | Montagem do contexto | Uso pelo modelo |
|---|---|---|---|---|---|
| Nome | Nome relatado no Perfil não comprova atualização canônica de `membros_atipicos.nome` | Leitura que retorna erro precisa diferir de ausência; incidência não medida | Foco ambíguo ou de outro membro exige resolução antes de atribuir nome | HEAD rejeitava nome curto do responsável; candidata local corrige parte disso. Não foi demonstrada perda de nome válido da criança, com alvo e leitura corretos | Pedido precisa ser capturado antes de atribuir o problema a “esquecimento”; ainda sem prova semântica operacional |
| Idade | Texto de idade no Perfil não equivale a `data_nascimento` corrigida | Idade depende da data válida disponível | Precisa da idade do alvo, sem herdar a do irmão | Há prova local anterior de nome/idade do alvo; data inválida/ausente resulta desconhecida. PEND-163 requer prova operacional do filtro etário | Não basta estar no contexto: adequação da resposta à idade exige avaliação do texto real |
| Interesses | Texto, arrays legados e campo `gostos` têm consumidores diferentes; adição de lista corrigida só localmente. Procedência/certidão se perdem no legado | Menção hipotética recente pode promover interesse antigo. Recência geral pode renovar toda a lista | Menção deve pertencer ao mesmo membro; identificação ausente na menção limita a atribuição | Montador pode mostrar texto como gosto sem a etiqueta de hipótese; serialização local reproduzida aqui | É necessário comprovar escolha de interesse atual confirmado; não declarar isso a partir de título/contagem |
| Histórico | Sugestão da Ayla, aceite da família, tentativa e resultado não são o mesmo registro | Janelas/limites excluem parte da conversa e dos eventos; não é memória integral | Histórico recente pode influenciar foco, mas fala atual clara deve prevalecer | Web classifica com 12 turnos e monta seis mensagens; WhatsApp aplica janelas temporais. Estratégias sem resultado podem ganhar rótulo de êxito | Histórias anteriores não provam execução. Avaliar retomada com “ainda não tentei” e correções contraditórias |

Matriz combina as reproduções novas, leitura de código e evidências anteriores
citadas. Não contém uma auditoria de Perfis reais nem estima prevalência.

## Contrato de produto proposto para M02/M05/M06

O contrato abaixo especifica o que preservar, sem escolher agora outra tabela
ou biblioteca de memória. Reconciliar primeiro `perfil-vivo-fatos-versionados`,
eventos, transições, planos e feedback já existentes. A implementação fica em
fase própria; nenhum schema novo foi aplicado por esta frente.

| Dimensão | Estados que precisam continuar distintos | Evidência mínima para transição |
|---|---|---|
| Atualidade de interesse | atual confirmado, histórico sem confirmação recente, possível/hipotético, retirado/corrigido | Relato atual explícito da pessoa adequada ou confirmação registrada por item; a última pergunta/menção/reescrita de contexto não renova sozinha a informação |
| Origem e certeza | relato da família, relato de terceiro identificado, inferência da Ayla, hipótese em investigação, correção/retirada | Quem informou, qual fala/artefato, data/período e alvo. Distinguir “a mãe suspeita” de “a criança gosta”, sem apagar a incerteza |
| Decisão sobre recomendação | sugerida, aceita, ajustada, recusada, sem resposta | Aceite explícito e referente resolvido; silêncio, nota positiva ou “vou pensar” não são aceite |
| Execução | não experimentada, planejada, experimentada, interrompida | Relato de execução no contexto/período; aceitar tentar amanhã não significa tentar hoje |
| Resultado | desconhecido, ajudou, parcial, não ajudou, não observado | Relato posterior ligado à estratégia, tentativa e alvo; “gostei da ideia” mede receptividade, não eficácia |
| Combinado | proposta de acordo, aceito/ativo, alterado, pausado, encerrado ou recusado | Ação que a família escolheu, condições viáveis, pessoa/alvo, data de aceite e estado; recomendação recusada não aparece como compromisso ativo |

“Confirmado” aqui significa confirmado como relato, não que toda alegação da
família passou a ser fato clínico comprovado. Revisão de origem e certeza
continua necessária ao preparar conteúdo para profissionais.

### Transições permitidas

- “Talvez goste de dinossauros” mantém hipótese; “agora ele gosta, brinca todos
  os dias” pode confirmar um relato atual, preservando fonte e data.
- “Também gosta de trens” acrescenta, sem apagar interesses não retirados.
  “Não gosta mais” retira da personalização atual, preservando histórico.
- “Quero experimentar amanhã” permite aceite/planejamento; “ontem tentei”
  registra tentativa. Podem existir tentativas que não nasceram de uma oferta
  da Ayla, sem inventar aceite anterior.
- “Usei, ajudou na entrada, mas não na fila” registra resultado parcial por
  situação; “não usei” conserva não experimentada e não recebe cobrança.
- “Não quero usar cartões” recusa essa recomendação. É possível continuar a
  conversa e negociar outra opção; não converter recusa em tarefa atrasada.
- “Pode guardar esse combinado” confirma o acordo identificado, desde que a
  persistência real seja conferida; uma falha de banco não vira “salvei”.

### Transições que devem ser impedidas

- menção hipotética → interesse confirmado;
- data recente de outro campo → todos os interesses atuais;
- citação literal → certeza semântica;
- inferência ancorada → relato da família por perda de metadados;
- sugestão → estratégia experimentada;
- aceite → resultado positivo;
- satisfação de cinco estrelas → efeito da estratégia;
- ausência de resposta → combinado aceito;
- recomendação recusada → compromisso ativo;
- frase da Ayla citada pela mãe → experiência já vivida pela família;
- evento antigo ou história criada → tentativa real da situação atual.

## Corpus obrigatório para a futura correção

| Entrada/contexto | Esperado na escrita e na conversa seguinte |
|---|---|
| “Talvez dinossauros interessem, ainda não sei” | Não marcar como gosto confirmado; pode manter hipótese contextual se útil |
| “Gostava de dinossauros; agora prefere trens” | Dinossauros histórico, trens atual; não usar o antigo como gancho obrigatório |
| “Você sugeriu cartões; ainda não usei” | Sugerida/não experimentada; sem celebração de resultado |
| “Sim, vou experimentar amanhã” | Aceite e plano temporal, sem tentativa ou efeito inventados |
| “Não quero seguir essa orientação” | Recusa explícita, sem compromisso ativo nem insistência automática |
| “Tentei ontem, não ajudou” | Tentativa e resultado negativo ligados ao caso; rever uma variável |
| “Gostei da resposta, cinco estrelas” | Feedback de satisfação; não confirmar que a intervenção funcionou |
| “Ela ficou comigo, sem repetir a palavra” | Participação relatada, sem inventar ganho de vocabulário |
| Retomada antiga com dois filhos | Alvo e período preservados; confirmar mudanças só se isso mudar a orientação |
| Erro de leitura ou escrita | Ausência e indisponibilidade distintos; não sobrescrever nem anunciar sucesso |

Cada caso deve atravessar extração com modelo real avaliada, persistência
conferida, leitura seguinte, montagem e pedido efetivo ao modelo, resposta
avaliada, identidade de dois membros e canais. Acrescentar concorrência,
ordem de eventos, correção/retirada e idempotência. As reproduções locais
presentes não substituem essa prova integrada.

## Fechamento desta investigação e pendências

| Item | Estado |
|---|---|
| Confirmado em produção por esta frente | Nada novo; não houve acesso a produção ou env |
| Confirmado somente em desenvolvimento | Onze reproduções/controles; cinco módulos iguais ao HEAD e dois módulos candidatos explicitamente identificados |
| Uso semântico pelo modelo real | Não avaliado nesta bancada; resposta do extrator controlada |
| Correção e regressão funcional | Não realizadas nesta etapa de investigação |
| Persistência | Aplicador real sobre banco em memória; sem Postgres, RLS ou concorrência operacional |
| Segurança | Família fictícia; `fetch` bloqueado; sem credenciais, env, telefone real ou disparo externo |
| Observabilidade | Artefatos locais completos; falta rastro operacional que preserve os estados sem expor conteúdo sensível |
| Reversão/deploy | Não se aplicam à execução: nenhum comportamento foi alterado ou implantado |
| Próxima fase | Preparar proposta de correção mínima nos consumidores existentes; G02 e publicação não liberados |

Pendências a atualizar pelo integrador, sem criar duplicata: **PEND-018**
(natureza/origem/estado preservados), **PEND-091** (interesse por item/recência),
**PEND-194** (semântica e persistência do escritor unificado), **PEND-254**
(corpus de estados e integração). **PEND-163** permanece com prova operacional
de idade pendente; não foi encerrada ou ampliada por estas reproduções.
Se o controle lexical de feedback/transições não couber nas fichas existentes,
o integrador deve registrar a relação com as pendências da rotina/feedback,
sem fazer correção silenciosa. Esta frente não criou, alterou ou encerrou fichas.

Arquivos exclusivos criados: este relatório, os dois arquivos `g02-estados`
de teste/configuração e os dois JSONs de saída. Nenhum arquivo existente foi
modificado por esta frente. Commit/branch: sem commit novo; working tree
compartilhado com escopos de edição exclusivos, integração centralizada.
