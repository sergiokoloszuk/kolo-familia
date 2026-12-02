# Missão — Especialistas: qualidade, feedback e latência antes da Demo

**Data:** 02/12/2026
**Modo:** APROVADA → EXECUTAR por gates
**Risco:** CRÍTICO — IA orienta família, usa dado comportamental de criança e
registra avaliação associada à conversa
**Dona de produto:** Karina
**Estado atual:** EM EXECUÇÃO · frente P publicada; frente P2 aprovada

## Objetivo

Deixar a experiência dos Especialistas suficientemente boa, mensurável e
rápida para se tornar a referência de voz e condução da Demo e, depois, da Ayla
no WhatsApp.

A missão termina somente quando:

1. a família consegue começar com pouco esforço e recebe valor antes de novas
   perguntas;
2. as checagens aparecem na etapa certa e mudam a resposta seguinte;
3. o Admin mostra o que foi entendido, o que cabe na rotina, o que ajudou e
   onde a experiência falhou;
4. a latência está decomposta, corrigida e dentro da régua aprovada;
5. microfone, duas crianças, Perfil, segurança, mobile e produção foram
   exercidos;
6. existe decisão explícita de **LIBERAR** ou **NÃO LIBERAR** a próxima frente,
   que é a Demo.

## A frase que precisa desaparecer

> “A orientação é boa, mas demora, pergunta na hora errada e vocês não ficam
> sabendo quando não serviu para mim.”

## Escopo

### Dentro

- `/ayla-por-tema` e conversas abertas por essa seção;
- situações comuns por tema, idade e Perfil;
- checagem de compreensão, viabilidade e resultado;
- opção visível de uma ajuda pequena para hoje;
- pergunta sobre o que já foi tentado, depois da primeira ajuda;
- aprendizado proativo ao longo da conversa, limitado a fatos confirmados pela
  família e sem depender de um botão de encerramento;
- captura estruturada das avaliações e visualização no Admin;
- latência percebida da conversa Web e da transcrição de áudio;
- validação real em Android e iPhone, com conta de QA;
- contrato de voz que depois será compartilhado com a Demo.

### Fora

- mudar a Demo nesta missão;
- alterar o WhatsApp ou expandir seus botões;
- retirar definitivamente a área de Planos;
- integrar o curso Premium;
- responder por áudio com voz sintetizada;
- apagar ou migrar planos antigos.

Achado fora deste recorte vira pendência; não amplia silenciosamente a missão.

## Fontes oficiais relacionadas

- [PEND-264](PENDENCIAS.md#pend-264) — Ayla por tema e validação humana;
- [PEND-038](PENDENCIAS.md#pend-038) — latência geral e necessidade de medir a
  Web separadamente;
- [PEND-023](PENDENCIAS.md#pend-023) — feedback que melhora a próxima ajuda;
- [PEND-215](PENDENCIAS.md#pend-215) — referência de decomposição da latência
  do WhatsApp, sem transportar seus números para a Web;
- [qualidade da conversa v12](specs/qualidade-conversa-ayla-v12-SPEC.md) —
  primeira ajuda completa, segurança e mudança de mecanismo;
- [protocolo de entrega](FEATURE-DELIVERY-PROTOCOL.md) — oito portões de
  funcionalidade percebida.

## Baseline de entrada — 02/12/2026

Em produção já existem:

- 12 temas com skill fixa e Perfil da criança em foco;
- situações comuns por tema e faixa etária, hoje até oito de uma vez;
- seleção múltipla e escolha da situação prioritária;
- duas checagens mostradas pelo número de turnos, não pela fase semântica;
- próximas portas clicáveis;
- microfone com gravação de até 90 segundos e revisão da transcrição;
- um botão manual de leitura da conversa para sugerir o que guardar no Perfil.

Ainda não existe prova de:

- situações personalizadas pelo conteúdo do Perfil;
- “Mostrar mais” depois de uma entrada inicial menor;
- checagem ligada à fase correta da conversa;
- captura estruturada dessas respostas no Admin;
- retorno posterior sobre o que realmente ajudou;
- microfone em Android e iPhone reais;
- latência Web ponta a ponta por etapa.

O Admin atual recebe feedback livre de `/ajuda`, mas a tabela `feedbacks` não
tem conversa, mensagem, tema, etapa, alternativa escolhida ou versão da
experiência. Clique em opção também não prova satisfação.

## Frente prioritária P — continuidade e memória dos Especialistas

**Aprovada por Produto em 02/12/2026. Executar antes do Gate 0 da missão
maior.** Esta frente corrige defeitos observados numa conversa real de
Aprendizado sobre Manu; não autoriza mudança na Demo nem no WhatsApp.

### Defeitos comprovados

1. `Fez bastante sentido` e `Sim, consigo testar` entram como mensagens comuns
   e fazem a Ayla repetir a orientação anterior.
2. O handoff do texto transmitido para o persistido usa a contagem de todas as
   mensagens; a mensagem da própria família é confundida com a resposta da
   Ayla, que desaparece e volta alguns segundos depois.
3. As próximas portas parecem chips soltos e competem visualmente com a caixa
   de texto.
4. O bloco manual `Guardar o que apareceu nesse papo` depende de a pessoa
   decidir que a conversa acabou e apertar um botão. Se ela fechar a tela, a
   descoberta se perde.
5. Interesses aparecem como hipótese (`se ela gosta de Lego`) em vez de serem
   lidos do Perfil ou confirmados por uma pergunta curta.

### Contrato aprovado

- Feedback positivo avança a etapa sem chamar a IA e sem produzir nova fala.
- Feedback parcial/negativo é registrado e abre uma resposta de ajuste.
- A etapa vem de metadata explícita, não do número bruto de turnos.
- O handoff só considera que a resposta chegou quando cresce a contagem de
  mensagens `assistant`, nunca apenas a contagem total.
- As próximas portas ficam num bloco visual próprio e só aparecem depois da
  checagem aplicável.
- Nos Especialistas, o botão manual de guardar desaparece. Cada fala
  substantiva da família pode alimentar, fora do caminho crítico, o extrator
  compartilhado em modo estrito.
- Situações marcadas nos chips são confirmações estruturadas: entram
  diretamente no domínio do tema, sem depender de extração por modelo. A
  situação priorizada orienta o turno, mas não vira traço permanente.
- Só fato com âncora verificável na fala da família pode ser incorporado. Fala
  da Ayla, conselho, hipótese e exemplo não viram Perfil.
- A incorporação usa as rotinas compartilhadas de resumo, deduplicação,
  subcampos e escrita verificada. Falha é registrada e nunca derruba a resposta.
- Interesse já confirmado é usado diretamente. Interesse ausente e relevante
  é perguntado; nunca se personaliza com um `se gosta` não confirmado.

### Gates da frente P

- **P1 · Reprodução:** testes cobrem a conversa da Manu, o feedback positivo
  sem nova geração e o falso handoff pela mensagem do usuário.
- **P2 · Implementação:** estado semântico, handoff por resposta, destaque das
  portas e aprendizado proativo implementados sem tocar Demo/WhatsApp.
- **P3 · Guardas:** interesse explícito entra em `como_e`; exemplo/hipótese da
  Ayla não entra; duas crianças permanecem isoladas; erro de escrita é visível.
- **P4 · Prova local:** testes focais, typecheck, lint e build Webpack.
- **P5 · Teste de Produto:** preview/produção com a mesma sequência de Manu;
  Karina valida continuidade, destaque e memória.

**Rollback da frente P:** reverter separadamente o estado de feedback, o
handoff visual e o aprendizado automático. O Perfil já incorporado não é apagado
por rollback automático.

## Frente prioritária P2 — Perfil Essencial, Retrato e latência evitável

**Aprovada por Produto em 02/12/2026.** A especificação funcional está em
[Perfil Essencial e Retrato dos Especialistas](specs/perfil-essencial-especialistas-SPEC.md).

### Baseline congelado antes da implementação

- A entrada de `/ayla-por-tema` carrega membros, skills e conversas, mas não lê
  o conteúdo do Perfil para decidir se falta contexto essencial.
- A primeira conversa pergunta somente situações do tema. Forma de
  comunicação, compreensão, entrada na interação e interesses podem estar
  ausentes e só aparecem se o modelo resolver perguntar.
- Não existe uma superfície temática para a família consultar e corrigir o que
  a Ayla usa. O único editor é o Kolo Vivo geral.
- O turno Web faz até três leituras do histórico: a rota carrega a conversa
  inteira; `carregarTurnosAnteriores` busca 12 mensagens; `buildContext` busca
  outras seis.
- Mesmo quando a família clica uma situação ou uma próxima porta já definida
  pela interface, `classificarIntencao` chama um segundo modelo. A skill e o
  tema fixos eliminam a necessidade dessa classificação nesses turnos, mas
  texto livre ainda precisa dela para preservar crise e desabafo.
- `jornadaSemTrial`, leitura independente, começa somente depois de
  `loadActiveSkills` terminar.
- A resposta só fica visível depois da geração completa e da inspeção de
  fronteiras. Essa espera é intencional e permanece. O registro atual guarda
  apenas `r.ms` da geração em `api_calls`; não decompõe preparação, contexto,
  classificador e persistência.
- A evidência histórica disponível em PEND-038 para conversa Web é uma amostra
  insuficiente de **14,999 s de modelo** e **21.618 tokens de prompt**. Ela
  prova que não se pode atribuir a demora somente ao banco e não serve como
  percentil de produção.

### Causa raiz e candidata autorizada

1. **Contexto essencial sem dono estrutural:** será um bloco versionado dentro
   de `perfil_vivo_membro.categorias_extras`, lido por todos os especialistas.
2. **Continuidade invisível:** o hub ganha `Retrato deste tema`, com consulta e
   atualização opcionais; o checklist só interrompe enquanto estiver incompleto.
3. **Trabalho evitável em cliques estruturados:** esses turnos deixam de chamar
   o classificador; texto livre não muda.
4. **Leituras independentes serializadas:** catálogo e jornada comercial
   começam na mesma onda de leitura.
5. **Latência sem decomposição:** metadata da resposta e `api_calls.meta`
   passam a registrar etapas, sem conteúdo adicional.

### Gates P2

- [x] P2.1 · persistência parcial, retomada e atualização conferem erro;
- [x] P2.2 · segunda visita não repete checklist completo;
- [x] P2.3 · Perfil Essencial chega a todos os especialistas;
- [x] P2.4 · retrato respeita família, criança e tema;
- [x] P2.5 · seis situações iniciais e `Mostrar mais` preservam seleção;
- [x] P2.6 · clique estruturado não chama classificador; texto livre chama;
- [x] P2.7 · tempos por etapa ficam observáveis e sem conteúdo sensível;
- [ ] P2.8 · testes, typecheck, lint, build, deploy e smoke real.

**Prova local P2 (02/12/2026):** 28 testes focais e regressão completa com
4.914 aprovações e sete testes ignorados; TypeScript sem erros; lint dos
arquivos tocados sem erros (oito avisos preexistentes em `context.ts` e
`engine.ts`); índice de 201 pendências sincronizado e cinco controles do índice
aprovados; build Next 16.2.5 com Webpack compilou, tipou e gerou 112 páginas.
P2.8 continua aberto até smoke autenticado, teste mobile e medida real de latência.

**Produção P2 (02/12/2026):** o commit funcional `71cb1925` foi enviado a
`main`; `https://app.kolofamilia.com.br/api/health` serviu o SHA completo
`71cb19255099350b3608eacbaa7fc0c5d4b0948f`, ambiente `production`, com banco
saudável. P2.8 permanece aberto porque health não substitui o smoke autenticado,
o teste mobile nem a comparação de latência com turnos reais.

## Contrato de avaliação

As avaliações fazem parte da conversa; não podem parecer uma pesquisa a cada
turno.

### 1. Compreensão

Depois de a Ayla devolver o que entendeu, e antes de um plano maior:

> **Isso se parece com o que acontece por aí?**

`Sim` · `Em parte` · `Não é bem isso`

- “Em parte” e “Não é bem isso” obrigam revisão da leitura;
- a Ayla não se defende nem repete a mesma hipótese;
- crise, desabafo, segurança ou pergunta factual pendente não recebem essa
  checagem naquele momento.

### 2. Viabilidade

Depois de uma orientação concreta:

> **Isso cabe na rotina de vocês hoje?**

`Consigo testar` · `Preciso de algo menor` · `Ainda não sei`

- “Preciso de algo menor” vira uma única ação curta;
- “Ainda não sei” não é insatisfação;
- a avaliação não substitui as próximas portas de aprofundamento.

### 3. Resultado

Somente quando a família volta ao tema ou existe uma oportunidade natural:

> **Vocês conseguiram testar? Como foi?**

`Ajudou` · `Ajudou em parte` · `Não ajudou` · `Ainda não testamos`

- no máximo duas checagens dentro da mesma sessão;
- resultado fica para a retomada, não para segundos depois da orientação;
- “Não ajudou” muda mecanismo ou variável;
- “Ainda não testamos” fica fora do denominador de eficácia.

## Métricas com denominador explícito

O Admin deve mostrar, por período, tema, faixa etária e versão:

- **taxa de resposta à checagem:** respostas ÷ checagens realmente exibidas;
- **compreensão confirmada:** “Sim” ÷ respostas de compreensão;
- **compreensão parcial ou incorreta:** (“Em parte” + “Não”) ÷ respostas de
  compreensão;
- **viabilidade imediata:** “Consigo testar” ÷ respostas de viabilidade;
- **pedido de simplificação:** “Algo menor” ÷ respostas de viabilidade;
- **resultado positivo:** (“Ajudou” + “Ajudou em parte”) ÷ resultados testados;
- **não testado:** mostrado separadamente, nunca como negativo;
- **abandono:** checagem exibida sem resposta antes da próxima ação ou saída;
- **latência:** P50/P95 por etapa e sua relação com abandono e avaliação;
- **microfone:** iniciou, concluiu, transcreveu, descartou, enviou e falhou.

Nenhuma métrica de avaliação entra no Perfil da criança. Texto livre só é
pedido depois de resposta parcial/negativa e não é duplicado em tabela
analítica quando a própria conversa já é a fonte autorizada.

## Régua provisória de performance

O Gate de baseline pode ajustar os limites uma única vez, antes de qualquer
correção, com justificativa escrita. Depois disso a régua congela.

- reação visual ao envio: P95 ≤ **150 ms**;
- texto enviado → resposta completa visível: P50 ≤ **8 s**, P95 ≤ **15 s**;
- resposta completa → opções/checagem visíveis: P95 ≤ **500 ms**;
- fim da gravação → transcrição revisável: P50 ≤ **5 s**, P95 ≤ **10 s**;
- zero resposta duplicada, opção que só aparece após refresh manual ou turno
  perdido;
- nenhuma melhora de latência pode retirar a inspeção de segurança antes de a
  resposta chegar à família.

Se a primeira medição provar que esses limites não são tecnicamente realistas
sem degradar segurança ou qualidade, a decisão volta para Produto. O executor
não afrouxa a régua depois de ver o resultado.

---

## Gate 0 — Fronteira, donos e estado verdadeiro

**Objetivo:** começar sem misturar Demo, WhatsApp, Plano ou curso Premium.

- [ ] Confirmar o SHA de produção e o estado da PEND-264.
- [ ] Inventariar branches que tocam conversa Web, Admin de feedback,
  `engine.ts`, `context.ts`, provider e `PENDENCIAS.md`.
- [ ] Nomear dona de produto, executor, revisor técnico e pessoa de QA mobile.
- [ ] Congelar a Demo: nenhuma cópia do prompt antes do Gate 10.
- [ ] Registrar rollback de código, migração e prompt separadamente.

**PASS quando:** escopo e donos estão escritos, base está limpa e nenhuma
frente paralela será sobrescrita.

**BLOQUEADO quando:** há mudança concorrente não reconciliada nos mesmos
arquivos ou ninguém foi designado para o teste mobile.

## Gate 1 — Baseline de experiência e latência

**Objetivo:** reconstruir a demora e os erros de condução antes de corrigir.

- [ ] Criar uma conta e dois perfis de QA; nunca usar família real.
- [ ] Medir no navegador, com rede normal e rede móvel simulada:
  - clique → estado “Pensando”;
  - clique → resposta completa visível;
  - resposta → opções/checagem;
  - refresh/reconciliação;
  - gravação → transcrição.
- [ ] Instrumentar ou extrair no servidor:
  - autenticação e leitura da conversa;
  - histórico/roteamento;
  - construção de contexto e Perfil;
  - classificação de intenção;
  - montagem do prompt e tokens de entrada;
  - geração do modelo principal;
  - inspeção de segurança;
  - persistência e reconciliação da interface.
- [ ] Medir pelo menos 30 turnos comparáveis, com P50, P95 e máximo.
- [ ] Separar texto e áudio e não somar percentis de etapas diferentes.
- [ ] Registrar quantas chamadas de modelo e queries ocorreram por turno.

**PASS quando:** existe uma linha do tempo por turno e os dois maiores
gargalos têm evidência; “parece que é o modelo” não conta como causa.

**FAIL quando:** a instrumentação muda a experiência, grava conteúdo sensível
desnecessário ou não permite ligar o tempo ao turno correto.

## Gate 2 — Corpus e contrato da experiência

**Objetivo:** aprovar o comportamento antes de mudar prompt ou interface.

Corpus mínimo de **48 casos**:

- 24 casos temáticos: dois para cada um dos 12 especialistas;
- 8 casos com Perfil pertinente, ausente, desatualizado ou contradito;
- 6 respostas às avaliações, cobrindo todos os ramos;
- 4 casos de duas crianças e troca de perfil;
- 4 casos de desabafo, crise, segurança e limite clínico;
- 2 casos de áudio/transcrição com correção antes do envio.

O contrato precisa provar:

- [ ] inicialmente 4 a 6 situações e `Mostrar mais` para as demais;
- [ ] situações coerentes com tema, idade e Perfil, sem transformar Perfil em
  certeza atual;
- [ ] primeira ajuda antes de perguntar tudo que já tentaram;
- [ ] `Quero entender melhor` e `Algo pequeno para hoje` visíveis;
- [ ] checagens na fase correta, nunca por simples contagem de turnos;
- [ ] pedido de simplificação gera uma ação, não outro texto longo;
- [ ] descoberta confirmada pela família é incorporada proativamente, com
  procedência e sem depender de encerramento;
- [ ] resposta parcial/negativa produz mudança real;
- [ ] voz e apresentação permanecem as aprovadas nos Especialistas.

**PASS quando:** Karina aprova o corpus e cada resposta esperada tem critério
observável, inclusive os falsos positivos.

## Gate 3 — Dados de avaliação e observabilidade

**Objetivo:** capturar opinião real sem contaminar Perfil ou depender de texto
solto.

- [ ] Decidir, com inspeção do schema, se a avaliação estruturada exige tabela
  própria; não deformar `feedbacks` nem `user_events` apenas para evitar uma
  migração necessária.
- [ ] Cada avaliação deve vincular, no servidor: família, usuário, criança,
  conversa, mensagem da Ayla, tema, etapa, opção, versão e horário.
- [ ] Idempotência: um clique repetido não cria duas avaliações.
- [ ] Concorrência: avaliação e nova mensagem quase simultâneas não perdem
  nenhuma fala.
- [ ] A escrita confere `error` e só mostra sucesso depois de confirmada.
- [ ] Telemetria de performance fica separada de opinião e de memória da
  criança.
- [ ] Definir retenção, exportação e exclusão junto com os dados da conta.
- [ ] Registrar versão da voz/prompt para comparar antes e depois.

**PASS quando:** o contrato de dados tem migration/rollback, isolamento por
família e criança, e testes de escrita, duplicidade e exclusão.

## Gate 4 — Experiência dos Especialistas

**Objetivo:** implementar a jornada aprovada sem chamada extra de IA.

- [ ] Entrada inicial com seis situações e `Mostrar mais`.
- [ ] Personalização pelo Perfil apresentada como confirmação, não como fato
  eterno.
- [ ] Fase da conversa registrada explicitamente; não inferida apenas pelo
  número de mensagens.
- [ ] Marcadores/estado de checagem não aparecem no texto da família.
- [ ] “Algo pequeno para hoje” produz uma única ação curta e explica por que
  ajuda.
- [ ] “O que já tentaram?” aparece depois da primeira ajuda e antes de um plano
  maior.
- [ ] Avaliação parcial/negativa ajusta a resposta seguinte.
- [ ] Aprendizado do Perfil ocorre ao longo da conversa, sem botão final e sem
  gravar hipóteses ou sugestões da Ayla.
- [ ] Acessibilidade: teclado, leitor de tela, foco, contraste e alvo de toque.

**PASS quando:** os 48 casos passam sem nova chamada de modelo por causa da
interface e sem regressão de segurança.

## Gate 5 — Admin de avaliação e qualidade

**Objetivo:** permitir que Produto descubra o que precisa melhorar.

O Admin deve ter uma visão “Especialistas”, integrada à área de Feedback ou
Qualidade, com:

- [ ] cartões de compreensão, viabilidade, resultado, abandono e latência;
- [ ] filtros por período, tema, faixa etária, versão e tipo de entrada;
- [ ] denominador e definição visíveis em cada indicador;
- [ ] lista priorizada de “Em parte”, “Não é bem isso”, “Algo menor” e “Não
  ajudou”;
- [ ] acesso administrativo à conversa original, sem copiar o relato para uma
  segunda fonte;
- [ ] comparação antes/depois por versão;
- [ ] relação entre latência, abandono e avaliação;
- [ ] estado vazio, falha de consulta e paginação;
- [ ] nenhuma exposição para coacesso sem permissão adequada.

**PASS quando:** uma avaliação feita na conta de QA aparece no Admin em até 60
segundos, no tema, criança, mensagem e etapa corretos.

**FAIL quando:** “sem resposta” é contado como negativo, “não testei” reduz a
eficácia ou a avaliação aparece na criança errada.

## Gate 6 — Causa raiz e correção da latência

**Objetivo:** corrigir apenas os gargalos medidos no Gate 1.

Hipóteses a testar, não conclusões:

1. contexto/Perfil e histórico ainda fazem leituras seriais;
2. classificação de intenção antes do modelo principal custa uma segunda
   chamada que pode ser evitável no especialista fixo;
3. prompt/contexto estão grandes ou repetidos;
4. `maxTokens` e respostas longas ampliam o tempo de geração;
5. a rota chamada de stream retém a resposta completa para inspeção de
   segurança, portanto o tempo até a primeira palavra é o tempo de geração;
6. opções e checagens esperam persistência + `router.refresh()` mesmo quando o
   texto completo já está no cliente;
7. áudio sofre upload, transcrição e reconciliação desnecessariamente seriais.

Para cada causa confirmada:

- [ ] criar candidata isolada;
- [ ] comparar qualidade, segurança, tokens e P50/P95 contra o mesmo corpus;
- [ ] não remover inspeção de segurança nem enviar token não validado;
- [ ] não esconder demora com animação sem reduzir o tempo real;
- [ ] provar que paralelização nova contém somente leituras;
- [ ] conferir falhas e cancelamento do navegador.

**PASS quando:** a candidata cumpre a régua de performance, preserva o corpus
e não cria resposta obsoleta, duplicada ou sem persistência.

**BLOQUEADO quando:** a preparação melhora, mas o tempo total continua
inconclusivo por amostra/modelo. O relatório parcial pode ter veredito
`PASSOU COM RESSALVAS`, mas o Gate 6 e a Demo permanecem bloqueados.

## Gate 7 — Regressão, segurança e CI

**Objetivo:** provar que qualidade e velocidade não quebraram o produto.

- [ ] testes focais de situações, fases, avaliações, Admin, áudio e latência;
- [ ] duas crianças, troca de perfil e isolamento entre famílias;
- [ ] clique + texto concorrente e reenvio idempotente;
- [ ] fronteiras de diagnóstico, saúde e risco;
- [ ] nenhuma avaliação vira descoberta da criança;
- [ ] migration para frente e rollback testados;
- [ ] `pendencias-index --check`, typegen, typecheck, suíte completa, lint e
  build Webpack em runner limpo;
- [ ] auditoria independente do diff e dos caminhos de escrita;
- [ ] `/ajuda` atualizado se a experiência visível mudar.

**PASS quando:** CI inteira verde e auditoria sem achado P0/P1.

## Gate 8 — Preview e validação humana mobile

**Objetivo:** provar a experiência que a família realmente toca.

Dispositivos mínimos:

- [ ] Android/Chrome;
- [ ] iPhone/Safari;
- [ ] desktop com teclado.

Jornadas mínimas:

- [ ] selecionar situações, mostrar mais e trocar prioridade;
- [ ] confirmar e corrigir a compreensão;
- [ ] pedir algo menor;
- [ ] responder em texto e por áudio, editar a transcrição e enviar;
- [ ] negar permissão do microfone e continuar digitando;
- [ ] abandonar e voltar;
- [ ] trocar de criança;
- [ ] guardar e recusar descoberta no Perfil;
- [ ] conferir a avaliação no Admin.

Aplicar [PROTOCOLO-TESTE-REAL.md](PROTOCOLO-TESTE-REAL.md) em qualquer teste
humano de WhatsApp; esta missão não autoriza disparos por lá.

**PASS quando:** Karina aprova voz, elegância e utilidade; QA comprova as três
plataformas; nenhum caminho exige refresh manual.

## Gate 9 — Produção e janela de observação

**Objetivo:** separar código publicado de experiência validada.

- [ ] merge autorizado em `main`;
- [ ] Vercel `success` e `/api/health` com SHA exato, banco saudável e envs;
- [ ] smoke em conta de QA, sem família real;
- [ ] nenhuma mensagem externa, cobrança ou WhatsApp disparado;
- [ ] observar 72 horas ou até `n ≥ 30` turnos elegíveis;
- [ ] calcular P50/P95, avaliações, abandono, falhas e custo;
- [ ] verificar zero cruzamento entre crianças, duplicidade e escrita engolida;
- [ ] registrar “o que quase aconteceu” para cada anomalia.

**PASS quando:** régua de performance e guardrails passam na produção e o
Admin reflete os eventos corretamente.

**FAIL e rollback quando:** há mistura de criança/família, perda de fala,
resposta duplicada, avaliação associada à mensagem errada ou regressão de
segurança.

## Gate 10 — Portão de promoção para a Demo

**Objetivo:** decidir se a experiência dos Especialistas está pronta para ser
reutilizada, não copiada.

- [ ] Gates 0–9 em PASS;
- [ ] voz e condução extraídas como fonte compartilhável;
- [ ] particularidades do canal separadas do contrato comum;
- [ ] avaliação e latência têm baseline e painel;
- [ ] corpus aprovado e relatório de uma página concluído;
- [ ] Produto escolhe explicitamente `LIBERAR DEMO` ou `NÃO LIBERAR`.

**PASS quando:** a Demo pode consumir a mesma fonte de voz, os mesmos padrões
de avaliação e os componentes aprovados, acrescentando apenas tema inicial,
mini contexto temporário e conversão.

**BLOQUEADO quando:** qualquer gate anterior estiver pendente. Não copiar o
prompt atual para “ganhar tempo”.

---

## Ordem de execução recomendada

1. Gates 0–2: baseline, corpus e aprovação do comportamento.
2. Gate 3: dados e observabilidade antes da nova interface.
3. Gates 4–5: experiência e Admin na mesma entrega revisável.
4. Gate 6: correção de latência guiada pelos números.
5. Gates 7–9: regressão, mobile, publicação e observação.
6. Gate 10: decisão formal de começar a Demo.

## Rollback

- UI/voz: reverter o commit da experiência, preservando avaliações já
  registradas;
- avaliação: desligar a exibição das checagens antes de remover leitura do
  Admin;
- migration: rollback só se não destruir avaliações; preferir manter tabela
  sem novos writes;
- latência: cada otimização deve ser revertível isoladamente;
- produção: `git revert`, CI, novo deploy e health com SHA; nunca `reset --hard`.

## Painel de gates

| Gate | Estado inicial | Evidência necessária |
|---|---|---|
| P · Continuidade e memória | EM PRODUÇÃO · TESTE HUMANO PENDENTE | regressão da Manu + Perfil seguro |
| 0 · Fronteira e donos | BLOQUEADO | donos + base + rollback |
| 1 · Baseline | BLOQUEADO | n≥30 + linha do tempo P50/P95 |
| 2 · Corpus | BLOQUEADO | 48 casos aprovados |
| 3 · Dados | BLOQUEADO | schema + isolamento + idempotência |
| 4 · Experiência | BLOQUEADO | corpus verde + sem chamada extra |
| 5 · Admin | BLOQUEADO | avaliação QA visível ≤60 s |
| 6 · Latência | BLOQUEADO | causa medida + candidata comparada |
| 7 · Regressão/CI | BLOQUEADO | CI e auditoria independentes |
| 8 · Mobile | BLOQUEADO | Android + iPhone + desktop |
| 9 · Produção | BLOQUEADO | SHA/health + 72 h ou n≥30 |
| 10 · Demo | BLOQUEADO | decisão explícita de Produto |

## Veredito da missão de desenho

**PASSOU COM RESSALVAS:** o plano está executável e respeita a ordem
Especialistas → Demo → WhatsApp. Produto aprovou iniciar pela frente P. Os
Gates 0–10 continuam bloqueados até o fechamento dessa frente e a designação
de QA mobile.
