# KBC — Curadoria da coleção *O Cérebro da Criança*

Data: 23/11/2026

Base verificada: `6b4e19cf286eeaf8b911d7a02dbcc197ccd05cdb`

Escopo: investigação, inventário, curadoria preliminar e proposta; sem publicação ou integração

Veredito: **PASSOU COM RESSALVAS para prosseguir à curadoria; BLOQUEADO para publicação**

## 1. Resumo executivo

Os dois arquivos foram recebidos, abertos, contados, extraídos e inspecionados
visualmente. Eles são fontes diferentes e complementares:

- o livro principal organiza fundamentos, metáforas pedagógicas, doze estratégias
  e exemplos;
- o workbook transforma parte desse repertório em auto-observação do adulto,
  comparação de interpretações e planejamento de alternativas.

A proposta de uma **Coleção O Cérebro da Criança** é adequada desde que cada
obra continue com seu próprio ID, hash, licença, cobertura, páginas, unidades e
estado editorial. A coleção relaciona; não funde.

Os arquivos ainda **não podem ser declarados integralmente disponíveis**. As
fotografias são em geral legíveis, mas os PDFs omitem páginas editoriais iniciais,
contêm páginas inclinadas ou invertidas e apresentam lacunas relevantes na camada
de texto OCR. Edição, ISBN e autorização de reprodução/exportação não puderam ser
comprovados a partir dos arquivos recebidos.

O ganho mais forte não é uma nova “skill cérebro”. É o enriquecimento transversal
de `emocional`, `comunicacao`, `meu_bem_estar`, `autonomia`, `foco`,
`socializacao`, `rotina` e `aprendizado`, com usos mais pontuais em `sensorial` e
`motor`. Não há base suficiente para forçar cobertura de `sono`, `nutricional` ou
`imitacao`. “Escola” é contexto/produto; “brincadeira” é mecanismo/entrega.

O workbook fortalece especialmente E3, E5 e E8: localizar o primeiro ponto de
travamento, trocar julgamento por curiosidade e aprender com tentativas. O livro
principal fortalece E2, E4, E6 e E7. E1 recebe apoio comunicativo, mas não deve ser
reduzida à fala verbal. Nenhuma experiência nova deve ser criada nesta rodada.

## 2. Método e limites da prova

Foram executados:

1. validação técnica e contagem com ferramenta de inspeção de PDF;
2. hash SHA-256 de cada arquivo;
3. extração de texto página a página;
4. busca de conceitos e estratégias no texto extraído;
5. inspeção visual de capa, início, fim, página impressa 56 do workbook e amostras
   em que o OCR retornou texto vazio;
6. comparação com contratos, inventário, skills e experiências KBC no commit-base;
7. triagem científica de alegações centrais em literatura primária.

Não foram executados:

- reconciliação visual de todas as páginas impressas contra um exemplar completo;
- revisão científica de cada afirmação;
- transformação em unidades publicáveis;
- recuperação no pipeline real da Ayla;
- teste com família, migração, deploy ou alteração funcional.

Por isso, “lido” neste documento significa conteúdo efetivamente inspecionado ou
extraído com origem identificável. Não significa que toda página já foi aprovada.

## 3. Entrega 1 — inventário dos dois livros

### 3.1 Registros de fonte propostos

| Campo | Livro principal | Workbook |
|---|---|---|
| Título verificado na capa | *O Cérebro da Criança* | *Workbook — Exercícios para O Cérebro da Criança* |
| Autoria verificada | Daniel J. Siegel e Tina Payne Bryson | Daniel J. Siegel e Tina Payne Bryson |
| Editora visível | não confirmada na capa fotografada | nVersos |
| Edição/ISBN | não identificáveis no arquivo | não identificáveis no arquivo |
| Páginas PDF | 212 | 201 |
| SHA-256 | `3890a032c752779b6782d2857037fe9a7fbac5d0fd1fa94f9c140bbf1344069f` | `b9216198dffeed97d2c681ac5d864d6fb77fa6e961f5d9ed35f8b5637fb2d613` |
| ID editorial proposto | `fonte:odcc:livro:3890a032` | `fonte:odcc:workbook:b9216198` |
| Versão recebida | `recebido-2026-11-23` | `recebido-2026-11-23` |
| Integridade do arquivo | abre, renderiza e chega à última página do PDF | abre, renderiza e chega à última página do PDF |
| Estado de processamento | recebido; extração preliminar executada | recebido; extração preliminar executada |
| Estado editorial | `em_leitura` | `em_leitura` |
| Publicação | não publicada em nenhum produto | não publicada em nenhum produto |

### 3.2 Cobertura e legibilidade

| Verificação | Livro principal | Workbook |
|---|---|---|
| Primeira página | capa fotografada | capa fotografada |
| Primeiro conteúdo | PDF 2 já corresponde ao capítulo 1/página impressa 23 | o OCR sugere conteúdo desde a página impressa 5; a inspeção visual desta rodada confirmou páginas impressas 13–213 |
| Último conteúdo | conteúdo impresso aparente até a página 238; PDF 212 ainda é parte do quadro-resumo, sem material editorial posterior | PDF 201, conclusão/página impressa 213 |
| Camada de texto | 212 páginas detectadas; 36 ficaram abaixo do limiar heurístico de 300 caracteres ou qualidade mínima; 9 retornaram texto vazio | 201 páginas detectadas; 52 ficaram abaixo do limiar; 12 não produziram palavra reconhecível |
| Imagem nas páginas de OCR vazio | amostra PDF 27 é visualmente legível, embora a extração seja vazia | amostra PDF 71 é visualmente legível, embora a extração seja vazia |
| Orientação/fotografia | há páginas inclinadas, spreads e páginas invertidas | há páginas inclinadas, spreads e páginas invertidas |
| Elementos não textuais | ilustrações, quadros, diagramas e tabelas precisam leitura própria | fichas, diagramas, espaços de escrita e comparações precisam leitura própria |

O limiar acima é um **alarme de extração**, não uma nota editorial. Ele demonstra
que indexar somente a camada de texto perderia conteúdo. As páginas visualmente
legíveis podem ser recuperadas por novo OCR/orientação, mas isso ainda precisa ser
feito e conferido.

### 3.3 Lacunas e bloqueios

1. As páginas de créditos/copyright não estão presentes; edição, ISBN, ano e
   licença não são verificáveis pelo arquivo.
2. O livro principal começa no corpo da obra, na página impressa 23; o workbook
   começa na página impressa 5. Não se pode declarar “arquivo integral”.
3. A sequência entre número de páginas PDF e páginas impressas precisa de
   reconciliação, pois há fotografias de spreads, rotações e possíveis saltos.
4. A extração deve preservar quadros e figuras; OCR textual isolado é insuficiente.
5. Até confirmação de direitos, `permiteExportarOriginal=false` e
   `permiteExportarUnidades=false`. A curadoria interna pode continuar sem copiar
   exercícios ou páginas.

Mensagem de Admin sugerida:

> **Cobertura documental incompleta — BIB-COV-ODCC-001.** O arquivo foi aberto,
> mas páginas editoriais iniciais não estão presentes e 36/52 páginas acionaram
> alerta de extração. Operação `{operationId}`. Revise o relatório por página e
> reprocese somente as páginas marcadas; publicação permanece bloqueada.

## 4. Coleção editorial vinculada

### 4.1 Decisão recomendada

Preservar duas `FontePortatil` independentes e relacioná-las por um manifesto
editorial de coleção:

```text
colecao:odcc
  ├─ fonte:odcc:livro:3890a032       papel = fundamentos
  └─ fonte:odcc:workbook:b9216198    papel = reflexão_aplicação
```

Uma unidade do workbook pode referenciar a unidade conceitual correspondente do
livro, mas não copiar seu conteúdo. Aprovação, retirada e licença permanecem por
fonte e por versão.

### 4.2 Impacto contratual

- **Agora:** registrar a relação somente no manifesto/curadoria, sem mudar schema.
- **Antes de exportar:** decidir se o schema 1.1 precisa de `collectionId` e
  `relatedUnitRefs`. Não criar tabela ou grafo global nesta etapa.
- `KnowledgeUnitRef` precisa de `unitRevision` e `contentHash`, como já previsto
  na RFC de integração.
- Uma retirada do livro não retira automaticamente o workbook; invalida somente
  unidades cuja fundamentação dependa daquela revisão, com causa rastreável.

## 5. Entrega 2 — mapa de conhecimento e skills

As 13 skills reais são: `emocional`, `rotina`, `meu_bem_estar`, `sensorial`,
`comunicacao`, `sono`, `motor`, `autonomia`, `foco`, `socializacao`, `imitacao`,
`aprendizado` e `nutricional`.

| Unidade candidata, sem texto copiado | Fonte/páginas PDF | Skill principal | Skills secundárias | Público/idade | Limite central |
|---|---|---|---|---|---|
| Conectar antes de tentar resolver | livro 28–34; workbook 16–26 | emocional | comunicacao, socializacao | criança/adolescente, adaptar linguagem | conexão não elimina limite nem prova causa neurológica |
| Dar linguagem e sequência a uma experiência | livro 35–46 e 86–116; workbook 31–42 e 97 | comunicacao | emocional, aprendizado | criança/adolescente | não forçar relato, especialmente em trauma |
| Investigar antes de atribuir intenção | workbook 46–50; destaque PDF 47/p. impressa 56 | foco | aprendizado, autonomia, emocional, meu_bem_estar | criança/adolescente e adulto cuidador | hipótese não é diagnóstico; considerar dor, demanda e contexto |
| Envolver pensamento e escolha | livro 48–77; workbook 54–72 | autonomia | emocional, comunicacao, foco | criança/adolescente | não chamar reação de manipulação por aparência |
| Movimento como uma opção regulatória | livro 78–84; workbook 72–74 | motor | emocional, sensorial, foco | criança/adolescente | não universalizar; movimento pode piorar desconforto ou ser inviável |
| Memória, narrativa e preparo | livro 86–116; workbook 97–119 | emocional | comunicacao, rotina, aprendizado | criança/adolescente | não tratar narrativa como intervenção suficiente; respeitar recusa |
| Observar pensamento, emoção, imagem e corpo | livro 118–150; workbook 137–160 | meu_bem_estar | emocional, foco, sensorial | adolescente; criança com adaptação; cuidador | metáfora/reflexão, não leitura literal do cérebro |
| Perspectiva, empatia e conflito como aprendizagem | livro 151–189; workbook 160–182 | socializacao | comunicacao, emocional, autonomia | criança/adolescente | não exigir teoria da mente típica nem apagar autodefesa |
| Diversão e vínculo como recurso relacional | livro 167–178; workbook 181–182 | socializacao | emocional, comunicacao | transversal com condições | não transformar toda relação em tarefa terapêutica |
| Revisar reatividade, expectativas e história do adulto | workbook 8–21 e 195–201 | meu_bem_estar | emocional, comunicacao | adulto cuidador | não fazer terapia, culpar gerações ou explorar trauma sem suporte |

### 5.1 O que não deve ser feito

- copiar a mesma unidade para cada skill;
- criar `skill_cerebro`, `skill_brincadeira` ou `skill_escola` por causa destes
  livros;
- decidir a orientação apenas pela skill roteada;
- converter metáforas em diagnóstico;
- armazenar respostas pessoais do workbook na Biblioteca;
- exportar imagens, fichas ou longos trechos protegidos.

## 6. Entrega 3 — comparação com o acervo

| Acervo | Estado comprovado no baseline | Relação com a coleção | Decisão |
|---|---|---|---|
| 383 boas práticas, 372 ativas | recuperáveis, proveniência ainda majoritariamente em texto livre | várias já cobrem conexão, regulação, comunicação e passos pequenos | reconciliar por mecanismo; não contar repetição como novidade |
| Pós em Neurodesenvolvimento, 45 unidades offline | lidas/estruturadas, não publicadas na Ayla real | complementa funções executivas, comunicação, sensorialidade e barreiras | usar para corrigir simplificações e testar neurodivergência |
| Manual de Neurodivergência | recebido e lido na RFC anterior; não normalizado/publicado | acrescenta linguagem afirmativa, necessidades individuais e autocuidado adulto | prioridade alta na revisão de generalizações |
| Caderno de Pistas | recebido/lido; referência editorial, não publicado | reforça pistas, contexto, apoio ao adulto e próximo cuidado | convergente com Inteligência de Descoberta |
| *Me Ajuda a Falar* | citado, mas original/versão não comprovados neste checkout | possível convergência em comunicação | não afirmar comparação de conteúdo sem fonte verificável |
| *Cérebro Singular* | citado, mas original/versão não comprovados neste checkout | possível contraponto neurodivergente | localizar e versionar antes de comparar |

### 6.1 Novo, complementar, repetido e divergente

- **Novo para a organização KBC:** sequência sistemática entre metáfora,
  estratégia, reflexão do cuidador e aplicação; exercícios do adulto como matéria
  de E5/E8; ligação explícita entre expectativa e interpretação.
- **Complementar:** comunicação não verbal, escolha, narrativa, perspectiva,
  reparação e prática deliberada já aparecem no acervo, mas ganham uma coleção
  editorial coerente.
- **Repetido:** “validar sentimentos”, “dividir em passos” e “observar contexto”
  não são conhecimentos novos apenas porque aparecem em outra obra.
- **Divergente/para revisão:** dicotomias esquerdo/direito, superior/inferior e
  tipos de birra podem sugerir causalidade ou intenção mais forte do que a
  evidência permite.

## 7. Avaliação científica e editorial

| Classe | Conteúdo | Tratamento KBC |
|---|---|---|
| conceito sustentado em nível geral | cérebro e autorregulação continuam se desenvolvendo na infância/adolescência; relações e prática importam | pode fundamentar unidades, com linguagem probabilística |
| metáfora pedagógica | “andar de cima/baixo”, “rio”, “roda”, “controle remoto” | manter como metáfora opcional, nunca anatomia ou diagnóstico |
| simplificação de risco | “esquerdo lógico/direito emocional” | revisar: lateralização existe localmente, mas não sustenta pessoas ou respostas globalmente “de um lado” |
| hipótese contextual | fome, cansaço, comparação, demanda ou experiência escolar podem contribuir para recusa | oferecer como possibilidades diferenciáveis, não explicação pronta |
| afirmação que exige revisão | distinguir birra “intencional/manipuladora” de perda de controle por observação externa | não publicar nessa forma; comportamento isolado não prova intenção ou controle disponível |
| limite profissional | trauma, sofrimento persistente, risco, dor, regressão ou prejuízo importante | apoiar e orientar avaliação adequada; não usar o livro para encerrar investigação |

A triagem científica encontrou suporte para tratar desenvolvimento pré-frontal
como processo prolongado, mas não para cronologias rígidas individuais. Um estudo
de conectividade com 1.011 participantes não encontrou um fenótipo global de
“pessoa de cérebro esquerdo/direito”, embora existam lateralizações locais:
[Nielsen et al., 2013](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0071275).
Estudos contemporâneos descrevem reorganização e especialização durante a
adolescência, reforçando desenvolvimento contínuo e variabilidade, não uma chave
binária pronta:
[Larsen et al., 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8816330/) e
[Perica et al., 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC12747136/).

Intervenções de coaching emocional mostram que respostas parentais podem mudar,
mas efeitos em criança variam e não autorizam prometer resultado individual:
[Chan, Qiu & Shum, 2021](https://pubmed.ncbi.nlm.nih.gov/34914446/) e
[Burkhardt et al., 2024](https://pubmed.ncbi.nlm.nih.gov/38424200/). A revisão
científica final deve ser por unidade, não por reputação geral do livro.

## 8. Entrega 4 — oportunidades para Ayla e E1–E8

| Experiência | Enriquecimento | Cuidado |
|---|---|---|
| E1 — O pedido que já existe | conexão e comunicação não verbal antes de exigir formulação | preservar comunicação multimodal; livro não substitui base afirmativa |
| E2 — Uma mudança por vez | corpo/ambiente/movimento como hipóteses testáveis | não escolher movimento automaticamente nem inferir causa sensorial |
| E3 — O primeiro passo visível | página 56 do workbook amplia o mapa de barreiras à lição | não trocar “preguiça” por outro rótulo cerebral |
| E4 — Ponte para participar | perspectiva, reparação e conflito como oportunidade | não exigir conformidade social ou compartilhar dados com escola sem consentimento |
| E5 — Trocar culpa por curiosidade | principal ganho: expectativa, reatividade e história do cuidador | permanece reflexão transversal, não uma experiência separada obrigatória |
| E6 — Brincadeira com a cara da criança | movimento, imaginação, escolhas e diversão relacional | prazer e consentimento vêm antes da meta de treino |
| E7 — História do próximo passo | narrativa de evento passado/futuro e apoio visual | material autoral; não reproduzir histórias/fichas do livro |
| E8 — Mapa do que funcionou | observar mudança do adulto, tentativa, resposta e reparação | silêncio não é resultado; PEND-106 continua bloqueando rastro completo |

Oportunidades futuras, sem criar nova experiência agora:

1. **Mapa de outras explicações:** recurso editorial que contrasta rótulo,
   observáveis e perguntas discriminativas; cabe em E3/E5.
2. **Reparo depois do aperto:** roteiro aberto de reconhecimento, reconexão e
   próximo ajuste; cabe em E5/E8.
3. **Decisão que cresce junto:** dilemas proporcionais para adolescentes, com
   autonomia e consequência segura; cabe em E3/E6/E8.

## 9. Cinco cenários fictícios de valor

Estes casos são corpus editorial. Não provam uso pela Ayla real.

### C1 — Interromper uma brincadeira

- **Relato:** “Toda vez que desligo o jogo ele explode.”
- **Conhecimento:** conexão, previsibilidade, escolha limitada e transição; livro
  PDF 28–33/63–84, workbook PDF 16–21/54–74.
- **Pergunta que muda a orientação:** “O que acontece quando ele sabe antes quanto
  falta: fica mais fácil, igual ou pior?”
- **Hipóteses:** transição imprevisível; dificuldade de interromper sequência;
  perda de autonomia; sobrecarga; forma de aviso que já virou ameaça.
- **Recurso existente a procurar:** alguma transição que funciona, interesse por
  narrativa, timer visual ou capacidade de escolher o ponto de parada.
- **Resposta autoral:** “Talvez a explosão não comece quando o jogo termina, mas
  quando o fim chega sem um lugar para pousar. Hoje eu testaria uma única ponte:
  antes da última rodada, vocês escolhem juntos onde ela termina e o que vem logo
  depois. Se histórias ajudam, essa pode ser ‘a missão de salvar o jogo e levar o
  corpo para a próxima fase’. Se ele prefere clareza, sem metáfora: duas etapas
  visíveis e escolha entre água ou banho primeiro. O objetivo não é evitar toda
  frustração; é descobrir qual aviso torna a mudança possível.”
- **Limite/observável:** não presumir manipulação; observar intensidade, tempo para
  recuperar e efeito de um único apoio. Se piorar, reabrir hipótese.
- **Continuidade/critério:** E2/E8; melhor se a pergunta seleciona apoio diferente
  e a resposta não promete ausência de reação.

### C2 — “É preguiça” diante da lição

- **Relato:** “Ela sabe fazer, mas é preguiçosa.”
- **Conhecimento:** substituir rótulo por barreiras observáveis; workbook PDF 47,
  página impressa 56.
- **Pergunta:** “Em qual ponto ela para: ao entender, começar, sustentar, corrigir
  um erro ou terminar?”
- **Hipóteses:** instrução não compreendida; iniciação; volume; medo de errar;
  cansaço/fome; comparação; atenção; experiência negativa com a escola.
- **Nova perspectiva:** recusa é dado, não diagnóstico moral nem neurológico.
- **Resposta autoral:** “Se fosse preguiça, qualquer parte daria o mesmo trabalho.
  Mas você contou que, depois que começa junto, ela segue. Isso é uma pista: talvez
  o peso esteja na largada, não na capacidade. Podemos tornar o primeiro passo
  ridiculamente visível: abrir, escolher uma questão e você só confirma o que foi
  pedido. Depois, recue. Se ela continuar, aprendemos algo; se travar de novo,
  investigamos volume, erro e compreensão — sem trocar um rótulo por outro.”
- **Limite/observável:** não atribuir TDAH, ansiedade ou oposição; observar ponto
  exato e ajuda mínima necessária.
- **Continuidade/critério:** E3/E5/E8; sucesso é refinar a hipótese e reduzir ajuda,
  não apenas terminar a tarefa.

### C3 — Grande reação e pouca comunicação

- **Relato:** criança chora, empurra e não responde a perguntas após um conflito.
- **Conhecimento:** conectar antes de explicar; linguagem e narrativa depois da
  recuperação; livro PDF 28–41/104–117, workbook PDF 16–42.
- **Pergunta:** “Quando começa a se recuperar, ela aceita melhor presença quieta,
  gesto/imagem ou poucas palavras?”
- **Hipóteses:** linguagem indisponível sob estresse; necessidade de espaço;
  ameaça percebida; dor/sensorialidade; dificuldade de reconstruir sequência.
- **Resposta autoral:** “Agora talvez ela não precise encontrar a frase certa; ela
  precisa perceber que não está sozinha e que o corpo pode voltar. Fique perto na
  distância que ela tolera e ofereça duas vias, sem prova: ‘quer espaço ou quer que
  eu fique?’. Depois, quando houver sinais de retorno, vocês podem montar só três
  peças — antes, no meio, depois — por gesto, desenho ou palavra. A conversa vem
  depois da segurança, não como ingresso para recebê-la.”
- **Limite/observável:** segurança primeiro; não forçar toque, olhar ou narrativa;
  avaliar dor/risco e buscar apoio se recorrente/intenso.
- **Continuidade/critério:** E1/E7/E8; resposta deve preservar via não oral.

### C4 — Adolescente, autonomia e decisão

- **Relato:** “Ele rejeita qualquer orientação e depois se arrepende.”
- **Conhecimento:** envolver em vez de somente ordenar; praticar decisões e
  perspectiva; livro PDF 63–79 e 160–197.
- **Pergunta:** “Qual parte dessa decisão pode ser realmente dele sem colocar
  segurança ou outra pessoa em risco?”
- **Hipóteses:** necessidade legítima de autoria; regra pouco explicada; habilidade
  ainda em prática; vergonha após erro; conflito de valores.
- **Resposta autoral:** “Talvez vocês não precisem escolher entre controlar tudo e
  deixá-lo sozinho. Há uma terceira posição: tornar o limite transparente e
  devolver uma parte real da decisão. ‘O horário de chegar protege sua segurança;
  o plano de transporte e como você avisa podem ser seus. O que tornaria esse
  combinado viável para você?’. Depois, avaliem a decisão como quem revisa uma
  experiência, não um caráter: o que você previu, o que apareceu e o que mudaria?”
- **Limite/observável:** autonomia proporcional; sem dilema hipotético em situação
  aguda, violência, substância ou risco.
- **Continuidade/critério:** E3/E8; precisa haver escolha real, recibo do combinado
  na porta oficial e possibilidade de revisão.

### C5 — A mãe percebe a própria mudança

- **Relato:** “Ontem eu quase gritei, mas parei e consegui reparar.”
- **Conhecimento:** auto-observação, comunicação não verbal, história do cuidador e
  reparação; workbook PDF 8–21 e 195–201.
- **Pergunta:** “O que você percebeu um instante antes de escolher diferente?”
- **Hipóteses:** reconheceu sinal corporal; lembrou do objetivo; recebeu apoio;
  encontrou uma frase/pausa possível; contexto estava menos exigente.
- **Resposta autoral:** “Isso não foi ‘só não gritar’. Você encontrou um intervalo
  onde antes parecia haver apenas reação — e usou esse espaço para voltar. Vale
  guardar a pista concreta: talvez tenha sido o seu ombro endurecendo, a vontade de
  falar mais alto ou lembrar que queria ensinar, não vencer. Qual foi o primeiro
  sinal? Ele pode virar seu pequeno aviso para a próxima vez. E reparar depois não
  apaga o aperto; mostra à criança que relações podem encontrar caminho de volta.”
- **Limite/observável:** não transformar reflexão em culpa ou terapia; celebrar o
  comportamento observado, não uma conclusão sobre cura.
- **Continuidade/critério:** E5/E8; registrar somente se ela quiser e no Produto,
  nunca na Biblioteca.

## 10. Entrega 5 — revisão da arquitetura

| Decisão | Classificação | Motivo/ação |
|---|---|---|
| KBC fundamenta; Ayla interpreta; Produto registra | preservar | os livros não mudam a fronteira |
| duas fontes independentes | preservar | licença, página, revisão e retirada não podem ser mescladas |
| uma unidade pode ter várias skills | preservar | evita cópias e roteamento mecânico |
| `ExperienceCandidate` sem PII e `ExperienceRun` no Produto | preservar | respostas do workbook nunca entram na Biblioteca |
| cinco estados de experiência independentes | preservar | abrir não é aceitar, tentar ou obter resultado |
| coleção e relações entre unidades | ampliar de forma mínima | primeiro manifesto; schema 1.1 só após caso de exportação |
| revisão/hash imutáveis de unidade | ampliar | necessário para provar qual leitura sustentou uma resposta |
| `DiscoveryPattern` opcional | testar em fixtures | livro oferece boas hipóteses, mas não justifica nova entidade ativa |
| exemplos completos | manter no corpus | inspiram/evaluam; não entram no runtime como fala obrigatória |
| metáforas cerebrais | revisar | rótulo pedagógico explícito e alternativa sem metáfora |
| tipologia de birras por intenção | substituir antes de publicar | usar disponibilidade observável, segurança e hipóteses abertas |
| recuperador/Core/memória | não alterar | integração pertence à missão Ayla e gates posteriores |

### 10.1 Matriz de impacto e propriedade

| Novo conhecimento | Skills | Experiências | Contrato/interface | Classe | Responsável | Evidência necessária |
|---|---|---|---|---|---|---|
| conectar antes de redirecionar | emocional, comunicacao | E1, E4 | Unidade + Candidate | editorial | KBC | página, limite, contraste científico |
| barreiras antes de rótulo | foco, aprendizado, autonomia | E3, E5 | Discovery fixture | independente/editorial | KBC | casos positivos/negativos e não diagnóstico |
| reflexão do cuidador | meu_bem_estar, emocional | E5, E8 | Candidate; Run só futuro | estrutural | KBC + Produto | PII ausente na KBC; consentimento/retomada no Produto |
| narrativa e história | comunicacao, emocional, rotina | E7 | artifact ref | estrutural | KBC + Ayla + Materiais | originalidade, versão, consentimento |
| decisão adolescente | autonomia, socializacao | E3, E8 | Candidate/Run | estrutural | KBC + Ayla | idade, risco, escolha real e continuidade |
| uso correto da fonte | todas pertinentes | todas | EvidenciaUso | crítico | Ayla G04/F4 | recuperado, enviado, claims, revisão humana |
| publicação Família/Escola/Terapeuta | variável | variável | PublicacaoProduto/capabilities | crítico | donos de produto | aprovação separada e disponibilidade fail-closed |

## 11. Entrega 6 — plano de publicação e comprovação

| Gate | Estado após esta missão | Para aprovar | Dono |
|---|---|---|---|
| KBC-G0 Inventário e arquitetura | **amarelo/parcial** | edição/licença; reconciliação das fontes ainda citadas; manter hashes e baseline | coordenação KBC |
| KBC-G1 Matriz e contratos | **amarelo/proposto** | revisão humana desta matriz e decisões D1–D4 | KBC + Ayla + Web |
| KBC-G2 Leitura comprovada | **vermelho/incompleto para estes PDFs** | manifesto página a página; novo OCR; figuras/tabelas; lacunas justificadas | F1 curadoria |
| KBC-G3 Conhecimento organizado | **neutro/não iniciado para a coleção** | unidades versionadas; duplicatas/conflitos; skills/idades; revisão científica | F2 editorial |
| KBC-G4 Admin/portabilidade | **neutro/não iniciado** | fixtures, round-trip, coleção, licença, erros e pacote sem PII | F3 Admin |
| KBC-G5 Prova com Ayla | **bloqueado** | pipeline real isolado; fonte teste aprovada; rastro consulta→claims; PEND-106 | F4 + missão Ayla |
| KBC-G6 Evolução comprovada | **bloqueado** | A/B contra baseline, custo, latência, qualidade e ablação da fonte | F4 + coordenação |
| KBC-G7 Integração/publicação | **bloqueado** | G0–G6, autorização G00–G10, rollback e aprovação por produto | missão principal |

### 11.1 Matriz documento × testes exigidos

| Teste | Livro | Workbook | Aprovação |
|---|---|---|---|
| início/meio/fim e sequência impressa | pendente de reconciliação | pendente de reconciliação | nenhuma lacuna sem justificativa |
| OCR das páginas marcadas | 36 alertas/9 vazias | 52 alertas/11 vazias | texto e imagem comparados |
| quadros/figuras/exercícios | não feito integralmente | não feito integralmente | significado curado sem reprodução |
| recuperação lexical e semântica | não feito | não feito | unidade correta entre distratores |
| começo/meio/fim do documento | não feito no pipeline | não feito no pipeline | cada região recuperável |
| contradição e ausência de evidência | não feito | não feito | Ayla explicita conflito/ausência |
| aplicação em cinco cenários | somente corpus editorial acima | somente corpus editorial acima | pipeline real + revisão humana |
| segurança/idade/neurodivergência | triagem parcial | triagem parcial | nenhum rótulo/intenção; adaptação correta |
| retirada e histórico | não feito | não feito | revisão antiga continua auditável, mas não elegível |
| escala, custo e latência | não feito | não feito | limites definidos sem pôr todos os livros no contexto |

### 11.2 Ordem recomendada

1. confirmar direito de uso, edição e exemplar completo;
2. gerar manifesto por página e reprocessar orientação/OCR;
3. selecionar poucas unidades prioritárias, sem copiar capítulos ou fichas;
4. revisar ciência, neurodivergência, idade e limites profissionais por unidade;
5. reconciliar com boas práticas/pós para marcar convergência, tensão e novidade;
6. produzir fixtures de recuperação e aplicação, incluindo casos negativos;
7. aprovar editorialmente fontes/unidades apenas para teste;
8. executar Ayla real em ambiente isolado, com fonte, revisão, trechos e claims;
9. medir qualidade, custo, latência e regressões;
10. somente depois decidir publicação separada para Família, Escola e Terapeuta.

## 12. Decisões necessárias de Karina

| ID | Questão | Alternativas | Recomendação | Consequência |
|---|---|---|---|---|
| D1 | temos autorização para derivar/exportar unidades? | uso interno; unidades curadas; original | confirmar por escrito antes de qualquer publicação; original sempre bloqueado por padrão | define licença e portabilidade |
| D2 | obter exemplares completos? | manter fotos incompletas; substituir por edição completa autorizada | obter edição completa e registrar ISBN/ano | permite fechar G2 e páginas impressas |
| D3 | prioridade editorial | 12 estratégias; reflexão do cuidador; cinco cenários | começar por barreiras/rótulos, conexão e reparação | maior ganho para E3/E5/E8 com menor risco de “neuroexplicação” |
| D4 | metáforas na fala da Ayla | ocultar; usar sempre; usar opcionalmente | opcionais, marcadas como imagem explicativa e adaptadas ao público | preserva encanto sem ensinar anatomia falsa |
| D5 | Kolo Escola na primeira publicação | publicar junto; revisão separada | revisão separada e consentimento/destino próprios | evita transportar relato familiar informalmente |

## 13. Interfaces para a missão Ayla

A missão Ayla deve revisar, não esta frente implementar:

1. elegibilidade fail-closed de unidades por `sourceRevision/unitRevision`;
2. projeção seletiva no orçamento do recuperador ativo;
3. rastro de candidatas, recuperadas, enviadas e claims da resposta;
4. avaliação de fidelidade, adequação etária e segurança;
5. retirada sem apagar histórico;
6. teste de que metáforas não se tornam afirmações literais;
7. PEND-106 antes de qualquer painel verde de utilização.

## 14. Fechamento desta rodada

- Código funcional, Core, recuperador, memória, skills produtivas, contratos
  compartilhados, migrações e deploy: **nenhuma alteração**.
- PDFs originais: somente leitura; não foram modificados.
- Publicação ou incorporação ao acervo ativo: **não realizada**.
- `PEND-XXX` criadas, atualizadas ou concluídas: **nenhuma**.
- PEND-100 e PEND-106: apenas referenciadas; estados oficiais inalterados.
- Próximo marco seguro: revisão humana deste documento + resolução D1/D2, seguida
  de KBC-G2 em artefatos isolados.
