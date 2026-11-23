# KBC — Consolidação das experiências da Ayla com Evolução da Ayla e Nova Experiência Web

Data: **23/11/2026 (BRT)**

Estado: **PROPOSTA INTEGRADA PARA REVISÃO · SEM IMPLEMENTAÇÃO · SEM PUBLICAÇÃO**

Veredito: **PASSOU COM RESSALVAS**

## 1. Decisão em uma página

As oito experiências já identificadas permanecem no catálogo. Este documento
não cria um catálogo novo: consolida o que a Biblioteca fundamenta, o que a
Ayla decide e conduz e o que a Web pode apresentar.

O desenho comum é:

```text
KBC: FontePortatil + UnidadePortatil + publicação por produto
  → ExperienceCandidate versionada, sem dados de família
  → Ayla verifica necessidade, segurança, conhecimento e contexto suficiente
  → Web apresenta conversa, cartão ou rota de material realmente disponível
  → ExperienceRun registra a utilização daquela família
  → Perfil, memória e artefatos oficiais conservam somente o que pertence a eles
```

Não será criado um objeto paralelo para “Caminho Vivo”, cartão, combinado ou
material. `ExperienceCandidate` é o template editorial da Biblioteca.
`ExperienceRun` é a execução no produto. Um material gerado continua no domínio
oficial de rotina, história ou outro artefato e é apenas referenciado por
`artifactRef`.

### Responsabilidade de cada frente

| Frente | Responsabilidade | Não deve fazer |
|---|---|---|
| Biblioteca/KBC | fontes, unidades, limites, aplicabilidade etária, produtos, candidata e testes | guardar Perfil/conversa ou decidir sozinha quando oferecer |
| Evolução da Ayla | compreender o desafio, consultar conhecimento e Perfil, oferecer/conduzir, respeitar recusa e segurança | criar outro recuperador ou prometer recurso indisponível |
| Nova Experiência Web | apresentar sem interromper, abrir rota oficial, permitir voltar e mostrar estados reais | inferir aceite, tentativa ou resultado a partir de clique |
| Perfil e memória | fornecer fatos mínimos, tentativas e resultados pertinentes | receber cópia integral da Biblioteca ou transformar hipótese em fato |
| Artefatos/combinados | guardar o recurso ou acordo confirmado e sua continuidade | virar fonte bibliográfica ou duplicar `ExperienceRun` |

### Regra de oferta recomendada

1. A conversa entrega ajuda útil primeiro; menu ou cartão não é pedágio.
2. A Ayla pode oferecer **uma experiência principal pertinente** e permitir
   explorar outras, sem exibir as oito como menu fixo.
3. Crise, risco, identidade ambígua ou falta de capacidade real suspendem a
   oferta e acionam as guardas próprias.
4. Contexto suficiente significa informação suficiente para a próxima ajuda,
   não Perfil completo nem quantidade fixa de perguntas.
5. Abrir não é aceitar; aceitar não é tentar; salvar não é concordar; gostar da
   resposta não prova resultado na vida real.

## 2. Base real disponível

As fontes citadas abaixo têm graus diferentes de prova:

- **Base da Pós em Neurodesenvolvimento — material canônico v1**, organizada em
  Manual e Compêndio. Quatro conhecimentos foram incorporados cirurgicamente
  como boas práticas ativas e testados antes da incorporação. Título
  bibliográfico, autoria, edição, páginas e licença ainda não estão normalizados
  como `FontePortatil` completa.
- **372 boas práticas ativas**, com proveniência histórica majoritariamente em
  texto livre. São recuperáveis, mas não equivalem a 372 livros comprovados.
- **45 unidades offline da pós**, lidas e estruturadas, porém não publicadas,
  indexadas ou recuperáveis pela Ayla real. Só podem indicar fila editorial.
- **Três livros recentes** não foram localizados nem comprovados no baseline e
  não sustentam nenhuma das oito experiências.
- Documentos de skill, Core e contratos de artefato orientam comportamento e
  formato; não são livros nem fonte científica por si mesmos.

As quatro unidades com melhor prova atual são:

| ID | Conhecimento | Skills |
|---|---|---|
| `e1e083df…` | gesto, objeto, som, palavra aproximada ou ecolalia podem ser comunicação funcional | comunicação |
| `d5c505c5…` | em ambiente intenso, testar uma variável antes de atribuir causa | sensorial, foco, emocional, rotina, comunicação |
| `4f7f16aa…` | “não quer fazer” não distingue compreender, iniciar, sustentar, executar ou pré-requisito | foco, aprendizado, comunicação, emocional, autonomia |
| `60263003…` | participação social pode precisar de dupla, papéis claros e ponte adulta inicial | socialização, comunicação, emocional |

## 3. Quadro único das oito experiências

| # | Experiência | Sustentação atual | Quando oferecer | Entrega inicial | Continuidade | Prontidão |
|---|---|---|---|---|---|---|
| E1 | O pedido que já existe | BP `e1e083df…` + Comunicação | relato contém uma via de pedido não reconhecida | conversa; resumo visual opcional | observar nova ocorrência e ajustar a ajuda | laboratório |
| E2 | Uma mudança por vez | BP `d5c505c5…` + Sensorial | dificuldade muda em ambiente intenso e há teste seguro possível | cartão de ação/observação | registrar resultado e testar consistência | laboratório |
| E3 | O primeiro passo visível | BP `4f7f16aa…` + Foco/Aprendizado/Autonomia | tarefa trava sem barreira localizada | conversa + cartão Agora/Depois | partir do ponto de travamento encontrado | laboratório |
| E4 | Ponte para participar | BP `60263003…` + Socialização | há isolamento, entrada frustrada ou conflito em grupo | conversa + material escola–família opcional | retorno da escola orienta o próximo passo | laboratório com ressalva |
| E5 | Trocar culpa por curiosidade | crenças das BPs revisadas; unidade offline apenas editorial | fala explícita traz conclusão que fecha possibilidades | conversa reflexiva | retomar uma pergunta observável | desenho editorial |
| E6 | Brincadeira com a cara da criança | BPs pertinentes + diretrizes de brincadeira + Perfil | brincar pode ensaiar sem perder prazer e a família quer a ideia | cartão rico/brincadeira | variar mecânica ou complexidade pelo retorno | gate editorial aberto |
| E7 | História do próximo passo | conhecimento aprovado + história/rotina existentes | situação previsível se beneficia de preparação narrativa/visual | material oficial após consentimento | revisar etapa divergente e versionar | candidata |
| E8 | Mapa do que funcionou | estratégias com observáveis + memória/resultados | existe tentativa planejada ou relatada a retomar | cartão de continuidade | resultado leva ao próximo ajuste | bloqueada pelo rastro |

“Laboratório” não significa pronta para família. Significa que há base suficiente
para construir casos e testá-los no pipeline real isolado. Nenhuma das oito foi
comprovada de ponta a ponta por esta entrega.

## 4. Experiências consolidadas

### E1 — O pedido que já existe

**1. Livros, conhecimentos e skills**

- Fonte verificável: Base da Pós canônica, Manual §1/§3 e Compêndio Tema 2,
  conforme proveniência da BP ativa `e1e083df…`.
- Conhecimento: reconhecer primeiro a via comunicativa real e modelar somente
  um próximo passo, sem exigir fala ou olhar.
- Skill principal: Comunicação. Apoios possíveis: Autonomia e Emocional.
- Aplicabilidade: criança ou adolescente, com forma e linguagem adequadas;
  transversal quanto ao valor de comunicação multimodal.

**2. Quando a Ayla oferece**

Quando a família diz “não pede” ou “não se comunica”, mas o próprio relato ou
Perfil mostra gesto, objeto, som, script, CAA, palavra aproximada ou ecolalia
funcional. Não oferecer como cartão se a resposta conversacional já resolveu a
necessidade ou se a família só quer ser ouvida naquele momento.

**3. O que precisa conhecer**

Pessoa e idade; como pede hoje; fala espontânea ou provocada; gesto/CAA; item e
situação reais; tentativas anteriores; se reter o item eleva sofrimento. Nunca
inferir ausência de compreensão ou habilidade a partir de campo vazio.

**4. Exemplo completo para a família**

> **Ele já encontrou um jeito de pedir**
>
> Puxar sua mão até a água já comunica alguma coisa. O próximo passo não precisa
> ser uma frase inteira. Quando acontecer, acompanhe o gesto, pare perto da água
> e modele apenas **“água”**, apontando para ela. Se ele apontar, olhar para a
> água, fizer um som ou aproximar a palavra, entregue e responda: **“Você pediu
> água.”**
>
> Hoje, observe qual forma aparece de novo espontaneamente. Não peça contato
> visual e não repita “fala água” como condição para entregar.
>
> **Quer que eu deixe esse passo resumido para vocês retomarem depois?**

**5. Formato**

Conversa como padrão. Opcionalmente, cartão curto “O que ele fez → o que o
adulto modela → resposta imediata”. Não exige material novo.

**6. O que salvar e onde**

- `ExperienceRun`: candidata/versão, oferta, escolha, apoio acordado e estado.
- Perfil: somente forma comunicativa confirmada e autorizada, pela porta própria.
- Resultado: ocorrência posterior ligada ao run; não salvar “não quer falar”.
- KBC: somente template e unidades; nenhum dado familiar.

**7. Como voltar e continuar**

Pela conversa ou área de caminhos recentes: “Da última vez ele puxou sua mão e
depois apontou. Aconteceu de novo?”. O retorno decide manter, reduzir a dica ou
usar outra via já disponível.

**8. Existe / falta**

Existe BP ativa, recuperador, skill, Perfil e conversa. Faltam candidata
versionada, seleção/retomada do run, cartão contextual e prova integrada de que
a fonte foi recuperada e aplicada corretamente.

### E2 — Uma mudança por vez

**1. Livros, conhecimentos e skills**

- Base da Pós canônica, Manual §4/§7 e Compêndio Tema 4; BP ativa
  `d5c505c5…`.
- Conhecimento: mudar uma variável do ambiente e comparar antes de concluir
  desatenção ou causa sensorial.
- Skills: Sensorial, Foco, Emocional, Rotina e Comunicação.
- Aplicabilidade: criança/adolescente; transversal para teste contextual seguro.

**2. Quando a Ayla oferece**

Quando a dificuldade aparece em ambiente com muito som, luz, movimento ou
pessoas e há uma mudança reversível e segura. Não oferecer exposição a
desconforto, “dessensibilização” ou teste que reduza segurança.

**3. O que precisa conhecer**

Idade; risco de fuga; canal sensorial conhecido e evidências contrárias;
horário, lotação, luz, ruído e duração; comportamento em local calmo; forma de
comunicação; apoio adulto e de segurança disponível.

**4. Exemplo completo para a família**

> **Vamos testar o ambiente, não uma causa**
>
> Na próxima ida ao mercado, se for possível, escolha um horário mais vazio e
> mantenha o restante igual. Observe apenas duas coisas: **ele corre menos?** e
> **responde mais quando você fala perto?**
>
> Nesse primeiro teste, não acrescente prêmio, treino ou nova regra, porque não
> saberíamos o que fez diferença. Se melhorar, teremos uma pista de contexto —
> não um diagnóstico. Se não mudar, tiramos peso dessa hipótese e olhamos outra
> barreira. Mantenha o apoio de segurança que vocês já usam.
>
> **Depois você poderá marcar:** ajudou · ajudou em parte · não mudou · não deu
> para testar.

**5. Formato**

Cartão contextual `Situação habitual / Uma mudança / O que observar`, precedido
por conversa curta. Não é material clínico.

**6. O que salvar e onde**

`ExperienceRun` guarda contexto mínimo, variável escolhida, observáveis,
tentativa e resultado. Memória pode resumir o resultado pertinente. Perfil não
recebe diagnóstico sensorial derivado do teste.

**7. Como voltar e continuar**

O cartão reaparece nos caminhos recentes e a Ayla pergunta o resultado sem
pressupor execução. Se ajudou, repete para testar consistência; se não, troca
uma hipótese; se não foi tentado, adapta à rotina.

**8. Existe / falta**

Existe BP, recuperação, Perfil e semântica de resultados em artefatos atuais.
Faltam run genérico, cartão, leitura do resultado no turno seguinte e prova de
segurança/latência.

### E3 — O primeiro passo visível

**1. Livros, conhecimentos e skills**

- Base da Pós canônica, Manual §5/§6/§7; BP ativa `4f7f16aa…`.
- Conhecimento: diferenciar compreensão, início, permanência, execução e
  pré-requisito antes de atribuir preguiça, oposição ou foco.
- Skills: Foco, Aprendizado, Comunicação, Emocional e Autonomia.
- Aplicabilidade: criança/adolescente; apresentação nunca infantiliza.

**2. Quando a Ayla oferece**

Quando a família relata que a pessoa não começa, abandona ou “não quer fazer”,
e uma microação pode ajudar e produzir observação útil. Ajuda vem antes de uma
bateria longa de perguntas.

**3. O que precisa conhecer**

Tarefa real; primeiro ponto de travamento; compreensão da instrução; apoio
visual/demonstração eficaz; capacidade motora; interesse pertinente; fadiga,
tempo disponível e tentativas anteriores.

**4. Exemplo completo para a família**

> **Só o começo precisa aparecer agora**
>
> Hoje não é preciso terminar a lição. Deixe visível apenas a primeira ação:
> **abrir na página 12 e circular a primeira pergunta**. Cubra o restante e
> diga: **“Vamos descobrir só por onde começa.”**
>
> Se ele entrar depois disso, a barreira pode estar no início ou no excesso de
> informação. Se começar e parar, reduzimos o trecho ou combinamos uma retomada.
> Se nem com demonstração conseguir, não trate como recusa: pode faltar
> compreensão ou um pré-requisito.
>
> **Agora:** abrir e circular. **Depois:** escolher o próximo trecho.

**5. Formato**

Conversa + cartão simples “Agora / Depois”. Só vira sequência ou rotina visual
se a família pedir/aceitar e o fluxo oficial estiver disponível.

**6. O que salvar e onde**

No run: tarefa, microação, ajuda oferecida, se começou, sustentou ou pediu
ajuda. No artefato oficial: somente se uma rotina for realmente criada, com
`artifactRef`. Não salvar rótulos como “preguiçoso”.

**7. Como voltar e continuar**

Retomar o ponto observado: início, permanência, compreensão ou execução. Não
repetir uma estratégia que falhou sem explicar o que mudou.

**8. Existe / falta**

Existe conhecimento ativo, conversa, `atoSobreArtefato` e rotina visual.
Faltam candidata/run, cartão Agora/Depois e ligação segura ao fluxo de rotina.
A PEND-252 impede tratar “sim” após oferta como integração pronta.

### E4 — Ponte para participar

**1. Livros, conhecimentos e skills**

- Base da Pós canônica, Compêndio Tema 6; BP ativa `60263003…`.
- Conhecimento: observar como a entrada falha e testar dupla, papéis claros e
  apoio adulto inicial.
- Skills: Socialização, Comunicação e Emocional.
- Aplicabilidade: criança/adolescente; ponte natural para Kolo Escola, sujeita
  a publicação própria da unidade para esse produto.

**2. Quando a Ayla oferece**

Quando há isolamento, tentativa de aproximação sem entrada ou conflitos no
recreio/grupo. Antes, confirmar se a pessoa quer participar, prefere pausa ou
está sofrendo exclusão. Bullying exige atuação adulta, não treino da criança.

**3. O que precisa conhecer**

Idade; padrão atual de aproximação; vontade de participar; pessoa/par possível;
adulto de referência; interesses atuais; comunicação; ambiente; atualidade das
informações escolares.

**4. Exemplo completo para a família**

> **Uma ponte concreta para o recreio**
>
> Você pode enviar à escola:
>
> **“Vocês conseguem observar o que acontece antes de ela ficar sozinha? Para
> testar, escolham uma colega tranquila e uma atividade curta com dois papéis
> claros. Um adulto ajuda apenas a começar e se afasta aos poucos. Queremos
> observar se ela se aproxima, troca ou permanece, sem exigir que converse.”**
>
> Se hoje ela prefere ficar sozinha, a meta não será forçar grupo. Primeiro
> precisamos distinguir pausa escolhida de falta de caminho para entrar.

**5. Formato**

Conversa primeiro. Material breve escola–família somente com autorização, sem
diagnóstico ou informação íntima desnecessária.

**6. O que salvar e onde**

Run com decisão, apoio combinado e retorno. O produto guarda o material
compartilhável e consentimento no domínio oficial a definir; o KBC guarda só o
template. Não guardar nome de outra criança na Biblioteca.

**7. Como voltar e continuar**

Família ou escola retorna: não tentou; tentou sem entrada; entrou com apoio;
houve conflito; preferiu pausa. A Ayla usa esse estado para o próximo passo.

**8. Existe / falta**

Existe BP, conversa e possibilidade de exportação por produto no KBC. Faltam
destino oficial do material, consentimento, retorno escola–família e adaptador
Kolo Escola. A recência do Perfil é ressalva obrigatória.

### E5 — Trocar culpa por curiosidade

**1. Livros, conhecimentos e skills**

- Campos `crencas_adulto` das BPs verificadas. A unidade offline
  `pos-a-02-culpa` é somente fila editorial, não base publicada.
- Conhecimento: trocar conclusão fechada por pergunta observável que mude a
  ação, sem culpar nem fazer psicoterapia.
- Skills variam conforme o caso: Comunicação, Foco, Sensorial, Emocional e
  Autonomia. Tema transversal: desenvolvimento do cuidador.
- Aplicabilidade: adulto/cuidador; nunca transformar conteúdo da mãe em
  atributo da criança.

**2. Quando a Ayla oferece**

Somente quando uma fala explícita traz interpretação como “não quer”, “só
conta se falar” ou “está escolhendo não ouvir” e há espaço para refletir. Não
inferir crença pelo diagnóstico, não interromper crise e respeitar se a pessoa
quer apenas uma ação prática.

**3. O que precisa conhecer**

Frase real da cuidadora; situação e comportamento observáveis; peso emocional;
tentativas; preferência entre entender, agir ou refletir.

**4. Exemplo completo para a família**

> **Da culpa para uma pergunta útil**
>
> Faz sentido pensar “ele não quer” quando todo pedido termina em recusa — isso
> cansa muito. Podemos trocar essa conclusão por uma pergunta: **em que parte
> ele trava — entender, começar, continuar ou fazer o movimento?**
>
> Hoje, mostre apenas o primeiro passo. Se ele entra, aprendemos algo sobre a
> barreira de início; se não entra, isso não prova desobediência, apenas indica
> que precisamos observar outro ponto. Você não precisa abandonar limites. A
> diferença é escolher limite e apoio com base no que acontece de verdade.

**5. Formato**

Conversa. Um cartão frente/verso pode existir depois, mas não é necessário na
primeira versão e não deve parecer avaliação psicológica.

**6. O que salvar e onde**

Por padrão, nada sobre “crença da mãe”. Se ela quiser acompanhar, o run guarda
a pergunta escolhida e o retorno; não se cria rótulo psicológico no Perfil.

**7. Como voltar e continuar**

Retomar a observação concreta e coconstruir hipótese mais útil. Se o foco virar
sofrimento da cuidadora, acolher e respeitar os limites profissionais.

**8. Existe / falta**

Existem crenças editoriais nas BPs e limites de conversa. Faltam revisão
editorial/profissional específica, candidata versionada e corpus negativo que
prove ausência de culpa, inferência mental e psicoterapia indevida.

### E6 — Brincadeira com a cara da criança

**1. Livros, conhecimentos e skills**

- BPs publicadas pertinentes ao objetivo; diretrizes e auditorias de
  brincadeira. Os chunks offline sobre liderança/microvariação não podem ser
  usados como conhecimento ativo.
- Conhecimento: interesse precisa mudar a mecânica; participação multimodal é
  válida; diversão não pode ser engolida por treino.
- Skills possíveis: Brincadeira, Comunicação, Imitação, Motor, Foco,
  Socialização e Sensorial.
- Aplicabilidade: criança/adolescente, com estética e autonomia adequadas.

**2. Quando a Ayla oferece**

Quando a família quer uma ideia e o desafio pode ser ensaiado com prazer, sem
forçar habilidade ou estímulo. Não oferecer em sobrecarga atual, quando falta
dado crítico de sensibilidade ou quando o gerador não tem qualidade aprovada.

**3. O que precisa conhecer**

Interesse atual; comunicação; sensibilidade e saída; capacidade motora; idade;
jogos anteriores; se quer uma ideia ou alternativas. Interesse deve alterar o
jogo, não apenas seu título.

**4. Exemplo completo para a família**

> **A entrega secreta dos dinossauros**
>
> Separe três potinhos e uma colher. Você é o restaurante; a criança decide
> para qual dinossauro vai cada pedido. Diga: **“O T-Rex pediu uma colher. Vai
> para o pote vermelho ou azul?”** Ela pode apontar, pegar o pote ou falar. Faça
> o dinossauro reagir à escolha e devolva: **“Você escolheu o azul; agora eu
> faço um pedido para você.”** Na segunda rodada, troquem os papéis. Se ela não
> quiser escolher, deixe que invente o pedido ou encerre.
>
> **O convite:** escolha e comunicação compartilhada, sem exigir fala. Precisa
> continuar divertido mesmo que nada seja “treinado”.

**5. Formato**

Cartão rico de brincadeira com cenário, materiais, fala do adulto, ações
possíveis e virada. Imagem é opcional e deve respeitar o Perfil.

**6. O que salvar e onde**

Run com versão, categorias de fatos usadas, proposta entregue, abertura,
salvamento e feedback. Quando existir artefato oficial de brincadeira, usar
`artifactRef`; nunca copiar o Perfil ao KBC.

**7. Como voltar e continuar**

“Quer variar a mesma mecânica ou prefere outra brincadeira?”. Resultado ajusta
complexidade e evita repetição, sem afirmar aquisição de habilidade.

**8. Existe / falta**

Existem BPs, Perfil e infraestrutura lúdica parcial. Falta fechar o gate
editorial que já encontrou jogos superficiais, repetição, estímulo inadequado e
viradas vagas; também faltam run, rota oficial estável e prova semântica humana.

### E7 — História do próximo passo

**1. Livros, conhecimentos e skills**

- Unidade aprovada pertinente ao caso + contratos existentes de história e
  rotina visual. O contrato do artefato não é fonte científica.
- Conhecimento: preparar uma sequência verdadeira, com apoio e limites; não
  prometer que a história resolve a situação.
- Skills: Rotina, Emocional, Comunicação, Autonomia, Escola e a skill do
  contexto.
- Aplicabilidade: criança/adolescente; para adolescente usar roteiro, agenda ou
  mapa discreto.

**2. Quando a Ayla oferece**

Quando existe evento previsível e a narrativa/visual pode aumentar
previsibilidade. Só gerar ou editar após pedido/consentimento claro e capacidade
real disponível.

**3. O que precisa conhecer**

Pessoa; situação; sequência real; ponto difícil; linguagem/compreensão;
interesse; sensibilidade; quem estará presente; promessa e horário verdadeiros.

**4. Exemplo completo para a família**

> **Quando eu chego à escola**
>
> 1. Eu chego com minha mochila.
> 2. A professora Clara me encontra no portão.
> 3. Posso ir primeiro ao cantinho tranquilo.
> 4. Quando estiver pronto, escolho desenho ou atividade curta.
> 5. Minha mãe volta no horário combinado.
>
> **Frase do adulto:** “Primeiro o portão, depois o cantinho. Eu volto depois da
> atividade curta.”
>
> Se uma etapa não for verdadeira, vamos corrigir antes das imagens.

**5. Formato**

Material oficial: história ilustrada ou sequência de cartões. A conversa faz a
preparação e entrega link real somente depois da criação confirmada.

**6. O que salvar e onde**

Run com consentimento e origem; artefato oficial com pessoa, versão, sequência
confirmada e imagens; `artifactRef` no run. Preservar versão anterior.

**7. Como voltar e continuar**

Abrir pela conversa, caminhos recentes ou área oficial do material. Depois do
uso: ajudou, em parte, não usamos ou quero ajustar. Divergência da realidade é
revista antes de nova versão.

**8. Existe / falta**

Existem história, rotina, `atoSobreArtefato`, edição e rotas. Faltam candidata,
run, ponte de consentimento/entrega comprovada e teste de que o material recebeu
o conteúdo correto. PEND-252 permanece relevante para aceite curto.

### E8 — Mapa do que funcionou

**1. Livros, conhecimentos e skills**

- Unidades publicadas que declaram observáveis; memória temporal e histórico
  de artefatos. Não depende de um livro único.
- Conhecimento: tentativa e resultado precisam fechar o ciclo; “não testamos”
  é informação válida.
- Transversal às 13 skills e a criança/adolescente/cuidador, porque organiza
  continuidade, não prescreve conteúdo novo.

**2. Quando a Ayla oferece**

Não é sugestão inicial. Aparece quando há estratégia realmente entregue e
oportunidade de tentativa, ou quando a família espontaneamente conta o que
aconteceu. Silêncio nunca dispara conclusão de falha ou sucesso.

**3. O que precisa conhecer**

Run/estratégia/versão; pessoa; data/contexto; observável combinado; se houve
oportunidade real; material relacionado; resultado corrigido mais recente.

**4. Exemplo completo para a família**

> **O que aconteceu com o primeiro passo?**
>
> Da última vez vocês testariam deixar só o começo da tarefa visível. Qual
> opção descreve melhor?
>
> - começou com menos ajuda;
> - começou, mas parou logo;
> - não conseguiu começar;
> - ainda não deu para testar.
>
> Se começou e parou, não voltamos ao começo: o próximo ajuste pode ser reduzir
> o trecho ou combinar uma retomada. Se não testaram, adaptamos sem tratar isso
> como falha.

**5. Formato**

Cartão/linha de continuidade `Tentativa → resultado → próximo ajuste`, dentro
do histórico ou da conversa. Não vira material separado.

**6. O que salvar e onde**

No `ExperienceRun`: tentativa, resultado, contexto, data, versão e próxima
decisão. Artefatos mantêm seus resultados próprios e são referenciados. Texto
livre permanece na conversa quando não precisa virar fato estruturado.

**7. Como voltar e continuar**

Pela conversa ou histórico de caminhos. O próximo turno começa do resultado e
não reapresenta a ideia. Correção da família substitui leitura anterior sem
apagar a trilha.

**8. Existe / falta**

Existem memória, histórico e semântica parcial de resultado em planos/rotinas.
Faltam run transversal, leitura no turno seguinte, isolamento/recibo/readback e
rastro de conhecimento do WhatsApp. PEND-106 bloqueia painel honesto de uso.

## 5. Como os contratos existentes são reutilizados

### 5.1 `ExperienceCandidate` — Biblioteca, sem dados pessoais

Uma candidata referencia, sem copiar:

- `FontePortatil` e `UnidadePortatil` com versões, páginas, licença e estado;
- `AplicabilidadeEtaria` e `PublicacaoProduto` por Família, Escola, Terapeuta ou
  plataforma externa;
- skills/temas, necessidade familiar, requisitos mínimos de Perfil, formatos
  elegíveis, exclusões, personalização, persistência, continuidade, rubrica e
  casos de avaliação.

A candidata não ativa skill, não publica unidade e não prova que o recurso está
disponível em um canal. Uma nova skill usa `SkillCandidataPortatil`; uma nova
experiência não precisa virar skill.

### 5.2 `ExperienceRun` — produto, família específica

O run referencia `candidateId@version`, membro, versões de conhecimento,
recuperador, comportamento, Perfil e modelo, categorias de fatos usadas,
apresentação, consentimento, eventual `artifactRef`, evidências e avaliação.

Seus estados devem ser dimensões separadas:

| Dimensão | Estados de significado |
|---|---|
| Exploração | disponível, aberto, revisitado |
| Decisão | em consideração, aceito, dispensado |
| Aplicação | não tentado, planejado, tentado, resultado relatado, ajustado |
| Material | não aplicável, solicitado, gerando, entregue, erro, salvo |
| Avaliação | não solicitada, utilidade respondida, viabilidade respondida, recusada |

Isso substitui a interpretação perigosa de uma sequência única como
`sugerido → aceito → aberto → salvo → tentado → avaliado`. Eventos podem ocorrer
em outra ordem e nenhum deles autoriza inferir os demais.

### 5.3 Contratos KBC já existentes

| Contrato | Uso nesta proposta |
|---|---|
| `FontePortatil` | origem, versão, hash, páginas e licença |
| `UnidadePortatil` | conhecimento, faixa, quando consultar/não aplicar e limites |
| `PublicacaoProduto` | aprovação separada para Família, Escola e Terapeuta |
| `SkillCandidataPortatil` | capacidade nova que não cabe nas 13 skills, sem ativação automática |
| `EvidenciaUso` | separar fonte publicada, consulta, recuperados, enviados e aplicação |
| `PacoteBiblioteca` | exportar conhecimento/testes sem Perfil, conversa ou credencial |
| `ErroBiblioteca` | falha rastreável de curadoria, consulta, aplicação ou exportação |

## 6. Integração com a Nova Experiência Web

### Faixa Viva / Caminhos Vivos

- Não é um menu estático com oito opções.
- Surge depois de ajuda útil, quando há uma ou mais experiências realmente
  pertinentes e disponíveis.
- Mostra uma principal e permite “ver outros caminhos”, preservando conversa e
  liberdade de escolha.
- O botão Caminhos reúne progressivamente experiências daquela conversa e runs
  anteriores, sem misturar crianças ou famílias.
- Cartão mostra título, explicação, formato, CTA, estado real e rota oficial.
- Abrir mantém a conversa; material abre em rota própria e permite voltar ao
  mesmo ponto.
- Acessibilidade e celular: título curto, uma ação principal, foco visível,
  leitura por tela, área de toque adequada e nenhuma informação apenas por cor.

### O que a Web pode reutilizar

- componente visual `Card` e rotas atuais;
- conversa Web e apresentação progressiva;
- rotina visual e histórias para artefatos oficiais;
- aprofundamento contextual como padrão de oferta opcional;
- autorização e isolamento já exigidos para links de artefato.

Essas peças não constituem, sozinhas, `ExperienceCandidate`, `ExperienceRun`
ou uma integração pronta.

## 7. Decisões pendentes para revisão

| ID | Decisão | Recomendação desta consolidação | Quem decide antes de distribuir |
|---|---|---|---|
| D1 | Campos finais e dono físico de `ExperienceCandidate`/`ExperienceRun` | preservar os nomes e semântica; RFC única, sem tipos paralelos | KBC + Ayla + Web |
| D2 | Estados do run | aprovar dimensões independentes; rejeitar sequência única | Produto + engenharia |
| D3 | Regra de foco | um desafio ativo por conversa guiada; não impor ainda bloqueio rígido “um por dia” no Core | Produto + Ayla |
| D4 | Oferta visual | uma experiência principal + outras opcionais; nunca oito cards fixos | Produto + Web |
| D5 | Persistência | run no produto; Perfil apenas fatos; artefato em domínio oficial; KBC sem PII | Arquitetura + privacidade |
| D6 | Avaliação por estrelas | separar utilidade da perspectiva e viabilidade prática; decidir se serão duas perguntas ou, no máximo, uma por episódio | Produto + metodologia + G06 |
| D7 | Material escola–família | escolher rota/domínio oficial e política de compartilhamento; não criar tabela KBC | Família + Escola + jurídico |
| D8 | Brincadeiras | manter fora do primeiro rollout até aprovação editorial/semântica | Editorial + Ayla |
| D9 | Idade e plataformas | aprovar por `AplicabilidadeEtaria` e `PublicacaoProduto`, não por tema | KBC + donos Família/Escola/Terapeuta |
| D10 | Fontes ausentes | localizar os três livros e normalizar autoria/edição/licença/páginas da Base da Pós | Curadoria/KBC-F1 |
| D11 | Instrumentação | fechar PEND-106 e provar consulta → recuperados → enviados → aplicação | G00–G10 + KBC-G5 |
| D12 | Aceite curto de material | resolver PEND-252 antes de prometer abertura por “sim” | Ayla + dono do artefato |

## 8. Distribuição sugerida depois da revisão

Nenhuma tarefa abaixo está autorizada por este documento.

| Frente | Entrega futura, após decisões | Gate mínimo |
|---|---|---|
| KBC | RFC/fixtures de candidata e run; matriz unidades × experiências × idade × produto | KBC-G1 |
| Curadoria | manifestos, cobertura e páginas das fontes que realmente sustentam cada candidata | KBC-G2/G3 |
| Evolução da Ayla | elegibilidade, oferta, abstenção, consulta e retomada com casos sintéticos | G03/G04 + KBC-G5 |
| Web | protótipo da Faixa Viva com estados independentes, celular e acessibilidade | decisões D1–D6 |
| Produto/dados | persistência mínima, consentimento, recibo/readback, isolamento e exclusão | RFC + privacidade |
| Artefatos | links oficiais, entrega comprovada, edição e retorno ao run | gates próprios + PEND-252 |
| Laboratório | perguntas, fontes, trechos, resposta, claims, segurança, valor, custo e latência | KBC-G5/G6 |

## 9. Critérios de aprovação desta proposta

Esta consolidação pode ser aprovada para distribuição somente se a revisão
confirmar:

1. as oito experiências e seus exemplos;
2. que as quatro primeiras entram primeiro no laboratório, sem confundir
   prontidão editorial com valor percebido;
3. candidata no KBC e run no produto, sem PII na Biblioteca;
4. estados independentes de exploração, decisão, aplicação, material e
   avaliação;
5. uma experiência principal contextual, sem menu rígido;
6. materiais nas rotas oficiais, com consentimento e `artifactRef`;
7. idade e publicação aprovadas por produto;
8. decisões D1–D12 encaminhadas com dono;
9. nenhuma afirmação de “funciona” antes de prova no pipeline real isolado.

## 10. Estado dos gates após a consolidação

| Gate | Estado | Motivo |
|---|---|---|
| KBC-G0 | amarelo | acervo e dependências auditados; três livros e metadados completos seguem ausentes |
| KBC-G1 | amarelo | candidata/run e ownership estão consolidados conceitualmente, aguardando RFC conjunta |
| KBC-G2 | bloqueado | cobertura documental por página dos materiais originais não está comprovada |
| KBC-G3 | bloqueado | depende de fontes e leitura comprovadas |
| KBC-G4 | não iniciado | Admin/portabilidade não fazem parte desta etapa |
| KBC-G5 | bloqueado | experiências não executadas no pipeline real; PEND-106 afeta o rastro |
| KBC-G6 | não iniciado | não há baseline A/B integrado |
| KBC-G7 | não autorizado | sem integração, migração, deploy ou publicação |

G00–G10 da missão Ayla mantêm seus próprios estados e autoridade. Esta proposta
não fecha nenhum gate, não substitui o catálogo de skills e não libera a Faixa
Viva funcional.

## 11. Evidências consultadas

- Catálogo de Oportunidades de Experiência, arquivo
  `docs/analises/KBC-CATALOGO-OPORTUNIDADES-EXPERIENCIA-AYLA-2026-11-23.md`
  no commit local `69e5747` da frente coordenadora.
- [Plano Mestre KBC](KBC-PLANO-MESTRE-2026-11-23.md), baseline `ef55654`.
- `apps/web/src/lib/biblioteca/contratos.ts`, contratos puros KBC.
- `supabase/migrations/0089_pos_neurodesenvolvimento_cirurgica.sql`, quatro
  conhecimentos incorporados.
- Mapa conceitual, revisão de contratos e memória da frente Evolução da Ayla,
  lidos no worktree isolado dessa missão em 23/11/2026.
- Estudo da Nova Experiência Web/Faixa Viva e decisões de produto registradas na
  frente “Planejar nova landing page”, lidos em 23/11/2026.
- PEND-100, PEND-106 e PEND-252 em `docs/PENDENCIAS.md`.

## 12. Alterações desta etapa

- um documento de consolidação criado;
- nenhum contrato compartilhado alterado;
- nenhum código funcional, Core, skill, recuperador, Perfil ou memória alterado;
- nenhuma migração, deploy, publicação ou dado de família criado;
- nenhuma pendência criada, atualizada ou concluída.

**Veredito: PASSOU COM RESSALVAS.** O catálogo e as responsabilidades estão
integrados o suficiente para revisão conjunta. A distribuição de desenvolvimento
continua bloqueada pelas decisões D1–D12 e pelos gates indicados.
