# KBC — Contrato de Integração Biblioteca × Ayla × Web

Data: **23/11/2026 (BRT)**

Estado: **RFC 0.1 · PROPOSTA PARA REVISÃO · SEM IMPLEMENTAÇÃO**

Escopo: Biblioteca KBC, Ayla, Perfil/memória, Experiência Web, combinados e
materiais oficiais.

Veredito desta entrega: **PASSOU COM RESSALVAS** para preparação contratual.

Este documento consolida o trabalho já realizado. Ele não substitui o Plano
Mestre KBC, o Catálogo de Oportunidades, a consolidação das oito experiências,
o PRD Ayla versão 9 nem a especificação Web. Nenhum contrato funcional
compartilhado, Core, recuperador, skill produtiva, migração, deploy ou Faixa
Viva foi alterado.

> **Revisão posterior:** a RFC 0.2
> `KBC-REVISAO-INTELIGENCIA-DESCOBERTA-2026-11-23.md` preserva esta arquitetura,
> mas revisa a localização de mecanismos comunicativos, a classificação de E5
> e E8 e a ordem de validação. Em caso de divergência nesses três pontos, a RFC
> 0.2 é a proposta mais recente para decisão.

## 1. Resumo executivo

A integração deve ter uma única cadeia de responsabilidade:

```text
Biblioteca KBC
  produz ExperienceCandidate versionada e sem dados familiares
        ↓
Produto resolve elegibilidade e capacidade real do canal
        ↓
Ayla decide se oferece, consulta o recuperador ativo e compõe livremente
        ↓
Web recebe uma projeção pequena, autorizada e operacionalmente verdadeira
        ↓
ExperienceRun registra a experiência daquela família no produto
        ↓
Perfil, combinados e materiais recebem somente o que pertence a cada domínio
        ↓
retomada, tentativa, resultado e avaliação fecham o ciclo sem inferências
```

As duas estruturas centrais permanecem distintas:

- `ExperienceCandidate` pertence à Biblioteca. Define uma possibilidade
  editorial fundamentada, versionada e portátil. Não contém Perfil, conversa,
  família, integrante, tentativa ou resultado.
- `ExperienceRun` pertence ao Produto. Registra uma experiência familiar e
  referencia a candidata, os fatos já existentes e os artefatos oficiais. Não
  é uma segunda memória, um segundo Perfil ou um depósito de materiais.

A arquitetura recomendada é uma matriz, não uma sequência linear de telas:

| Produtor | Interface mínima | Consumidor | Prova exigida |
|---|---|---|---|
| KBC | catálogo de candidatas e referências imutáveis | resolvedor do Produto | revisão, publicação, fonte e limites verificáveis |
| dono do canal/recurso | snapshot de capacidades | resolvedor do Produto | executor, rota, autorização e versão realmente ativos |
| Produto | contexto transitório de elegibilidade | Ayla | contexto mínimo, sem escrita de dados familiares na KBC |
| Ayla | consulta ao recuperador ativo + decisão | gerador/conversa | recuperados, enviados, resposta e avaliação de aplicação separados |
| Produto | projeção de apresentação | Web | disponibilidade fail-closed e ações sem inferência |
| Web/conversa | eventos semânticos | `ExperienceRun` | abrir ≠ aceitar ≠ tentar ≠ resultado |
| domínios oficiais | `artifactRef`, recibos e readback | continuidade | criação/entrega/escrita realmente confirmadas |

### Painel de gates na data desta RFC

| Frente/gate | Estado verificável | O que esta RFC acrescenta | Condição seguinte |
|---|---|---|---|
| KBC-G0 | amarelo/parcial | versões e fronteiras reconciliadas; divergência dos três livros explicitada | inventário F1 provar os arquivos e sua incorporação |
| KBC-G1 | amarelo/proposto | contrato mínimo, ownership e interfaces agora consolidados | revisão humana de Karina + coordenação Ayla/Web |
| KBC-G2–G4 | não iniciados | ordem e casos de teste definidos | G1 aprovado e fontes autorizadas |
| KBC-G5–G7 | bloqueados | bloqueios de rastro, pipeline e publicação preservados | G2–G4 + G00–G10 + prova real isolada |
| Ayla G00 | bloqueado | nenhum bloqueio foi contornado | diagnóstico central concluído |
| Ayla G01/G02 | parciais | dependências de conhecimento e Perfil explicitadas | provas próprias das missões |
| Ayla G03/G04 | falharam na candidata/seleção | sem alteração de Core ou recuperador | correções coordenadas na missão Ayla |
| Ayla G05/G06 | abertos/preparação | sem implementação de aceite ou feedback | contratos e provas de persistência |
| Ayla G07 | parcial | rubrica e casos de integração propostos | execução real isolada |
| Ayla G08 | aberto | Web payload proposto, não implementado | contrato aprovado + capacidade real |
| Ayla G09/G10 | bloqueado/não iniciado | nenhuma publicação autorizada | gates anteriores aprovados |

Este painel deve ser atualizado somente quando houver evidência nova. Não será
usado percentual sem critério verificável.

## 2. Decisões já consolidadas

### 2.1 Registro de versões reais

| Artefato | Identidade verificável | Autoridade e ressalva |
|---|---|---|
| Plano Mestre KBC | commit `ef556543b77fb882d682a9d9a02f7307528f48d1`; SHA-256 `c7de744c…5e775` | plano proposto; KBC-G0 parcial |
| Catálogo de Oportunidades | commit `69e5747d51e125aa88ed8f5d339c85c0d90a5a34`; SHA-256 `7d9f2060…914d` | está em commit alcançável, mas não integra o HEAD deste worktree |
| Consolidação das oito experiências | commit `43dcff92ce4efdc04821949e2125a5e62b2215fc`; SHA-256 `0bf9da32…c384` | proposta, não implementação |
| Contratos KBC | commit `befb8bc10e875aa837850799862bcb1ccded5a21`; schema `kolo.knowledge-package` `1.0.0`; SHA-256 `54e30427…c02c` | módulo puro, sem consumidor no Admin, Ayla ou recuperador |
| Mapa Biblioteca × Ayla | SHA-256 `3366d388…5507` | artefato local da missão Ayla; proposta documental |
| PRD/Missão Ayla | versão 9, 23/11/2026; SHA-256 `57b3ea80…1207b` | arquivo local; nenhum gate G00–G10 encerrado |
| Contratos Ayla revisão B | SHA-256 `eadb4b47…e748` | artefato local, sem runtime comprovado |
| Memória Ayla revisão C | SHA-256 `82a0df66…92ba7` | artefato local, sem integração comprovada |
| Simulação Sofia e Lili | SHA-256 `9278b306…5770` | referência fictícia de qualidade, não roteiro nem prova |
| SPEC Nova Home/demonstração | SHA-256 `30cfe0b8…73cf` | arquivo local não commitado; flag desligada; não publicar |

Os hashes completos permanecem nos artefatos de origem e nas auditorias desta
missão. Arquivo local não é tratado como código integrado ou disponível em
produção.

### 2.2 Decisões comuns às três frentes

1. A Biblioteca fundamenta; a Ayla compreende, escolhe, compõe e acompanha.
2. A integração reutiliza o recuperador vigente. Não cria outro RAG, Core ou
   sistema de memória.
3. Conhecimento, experiência, skill e produto têm relações muitos-para-muitos
   por referência e versão. Texto científico não é copiado para cada
   experiência.
4. A conversa deve entregar valor antes de oferecer um cartão. Quando a
   necessidade está clara, menu não substitui condução contextual.
5. Perfil fornece apenas o contexto mínimo em runtime. A KBC recebe categorias
   abstratas de personalização, nunca valores familiares.
6. Publicação editorial não prova disponibilidade Web, WhatsApp, gerador,
   entrega ou salvamento.
7. Abrir, escolher, aceitar, pedir material, tentar, relatar resultado e avaliar
   são fatos diferentes.
8. Rotina, história, plano, avatar e combinado continuam nos seus domínios
   oficiais e são referenciados.
9. Retirada impede novo uso, mas preserva a revisão que fundamentou o histórico.
10. Recuperar ou enviar uma fonte ao modelo não prova que ela foi aplicada
    corretamente.
11. A aplicabilidade etária é explícita: criança, adolescente, cuidador ou
    transversal com condições. A apresentação não infantiliza adolescentes.
12. Uma nova experiência não precisa virar uma nova skill. Quando houver nova
    capacidade comportamental, usa-se `SkillCandidataPortatil`, com ativação
    humana e separada.

### 2.3 Divergências que não podem ser apagadas

- O Plano Mestre e o Catálogo não localizaram os três livros recentes como
  fontes normalizadas ou conteúdo comprovadamente indexado. O PRD Ayla versão
  9, produzido depois em outro checkout, menciona curadorias dos três livros.
  A reconciliação correta é importar e verificar arquivos, hashes, páginas,
  unidades e publicação em F1; não declarar incorporação por referência textual.
- A especificação Web comprovada é principalmente da demonstração pública. A
  experiência autenticada de família ainda não tem contrato canônico
  implementado. O preview local é experimento visual, não disponibilidade.
- O catálogo entregue em commit posterior ainda aparece como “aguardado” em
  artefatos Ayla locais. A coordenação deve reconciliar pelo commit/hash, sem
  reescrever silenciosamente o histórico.

### 2.4 Referências novas avaliadas nesta consolidação

Dois PDFs foram recebidos depois da primeira versão desta RFC e avaliados como
inspiração editorial. Recebimento e leitura não equivalem a aprovação,
publicação ou disponibilidade no recuperador.

| Material | Prova de leitura | O que inspira | Ressalvas antes de curar/publicar |
|---|---|---|---|
| **O caderno de pistas da nossa família**, Kolo Inclusão | 8 páginas; SHA-256 `befdb00924cfa0ea2f0479de6fdcc2a28ff8e9db59d8de489ee8bcc674046479` | investigação leve; sinais anteriores; mapa de repetição; apoios/recarregadores; plano “quando aparecer, nós vamos”; participação da criança e cuidado do adulto | autoria/licença/versão editorial precisam ser registradas; “toda criança” e “não é birra: é falta de carga” são afirmações universais/causais fortes; “respire três vezes” não pode virar prescrição universal; as fichas das páginas 3–4 repetem o rótulo “Bateria do adulto” e exigem revisão visual/editorial |
| **Manual das Habilidades de Neurodivergência para Autismo e TDAH**, Jennifer Kemp e Monique Mitchelson | 185 páginas OCR; SHA-256 `4961e6f13ce5522843ad0102f3fd4cf6383810162e14c71b93c2c826b140e79e` | autocompaixão ativa; necessidades e apoios individuais; interesses; sobrecarga; funções executivas; linguagem afirmativa; comunicação clara/direta; revisão de expectativas; autodefesa | o público principal é a própria pessoa neurodivergente adulta; exercícios usam CFT/ACT e não podem ser transplantados automaticamente para crianças; tabelas de tendências não definem indivíduos; licença e edição precisam ser comprovadas; páginas fotografadas/OCR exigem validação humana por página |

O Caderno é forte como **instrumento de observação e continuidade**, não como
fonte científica suficiente para causalidade. O Manual é forte como repertório
neuroafirmativo e de desenvolvimento do cuidador/adulto, não como roteiro
parental pronto. Ambos podem alimentar hipóteses e casos de laboratório depois
da curadoria, preservando origem, página, público, limites e estado editorial.

Decisão editorial proposta: **“Conversas que abrem caminhos”** é uma família
provisória de possibilidades comunicativas dentro das affordances existentes.
Não é nova skill, menu, coleção de frases, recuperador ou terceiro contrato de
ciclo de vida.

## 3. Contratos e responsabilidades

### 3.1 `ExperienceCandidate` — responsabilidade KBC

Contrato editorial mínimo proposto:

```ts
type ExperienceCandidate = {
  schemaVersion: string
  id: string
  revision: number
  state: "draft" | "review" | "approved" | "published" | "retired"

  familyNeed: string
  objective: string
  knowledgeRefs: KnowledgeUnitRef[]
  skillIds: string[]
  themes: string[]
  audiences: ("child" | "adolescent" | "caregiver" | "transversal")[]
  applicability: ApplicabilityRule[]
  productPublications: ProductPublicationRef[]

  profileRequirements: {
    required: string[]
    helpful: string[]
    mustNotInfer: string[]
    askOnlyIfMissing: string[]
  }
  eligibility: {
    whenOffer: string[]
    whenNotOffer: string[]
    exclusions: string[]
    safety: string[]
  }

  narrativeAffordances: NarrativeAffordance[]
  eligibleFormats: ("conversation" | "card" | "material")[]
  capabilityRequirements: CapabilityRequirement[]
  fallbackPolicy: FallbackPolicy
  persistencePolicy: PersistencePolicy
  consentPolicy: ConsentPolicy
  continuationPolicy: ContinuationPolicy
  qualityRubricRef: string
  evaluationCaseIds: string[]

  presentation: LocalizedPresentation[]
  supersedes?: ExperienceRef
  retiredAt?: string
  retirementReason?: string
}
```

`KnowledgeUnitRef` precisa fixar, no mínimo, `sourceId`, `sourceVersion`,
`unitId`, `unitRevision` e `contentHash`. Hoje `UnidadePortatil` ainda não tem
revisão/hash próprios; essa lacuna deve ser resolvida antes de um run probatório.

A candidata nunca contém IDs de família/integrante, nome, telefone, e-mail,
texto de conversa, valores do Perfil, diagnóstico familiar, tentativa,
resultado ou conteúdo de material personalizado.

#### Possibilidade comunicativa dentro de `narrativeAffordances`

Para elevar “o que falar” e “como falar” sem criar um banco de frases, cada
affordance comunicativa pode declarar:

```ts
type CommunicationAffordance = {
  id: string
  mechanism:
    | "anticipate"
    | "make_concrete"
    | "invite_participation"
    | "offer_multimodal_choice"
    | "reframe_without_blame"
    | "request_directly"
    | "externalize_first_step"
    | "close_or_continue_a_narrative"
  knowledgeRefs: KnowledgeUnitRef[]
  contextsThatMayHelp: string[]
  contextsToAvoid: string[]
  hypothesisNotCertainty: string
  adaptationAxes: string[]
  nonOralAlternatives: string[]
  refusalOrMismatchBranches: string[]
  authoredExamples: string[]
  qualityCriteria: string[]
}
```

Esses dados pertencem à candidata/revisão; não ganham store ou lifecycle
paralelo. `authoredExamples` são exemplos de avaliação e inspiração, nunca fala
obrigatória. O mecanismo explica **por que** uma formulação pode mudar a
interação: antecipar, concretizar, reduzir ambiguidade, devolver participação,
usar interesse de forma funcional ou retirar culpa. Beleza sem mecanismo e
sem adequação não recebe nota alta.

### 3.2 `ExperienceRun` — responsabilidade Produto

Contrato operacional mínimo proposto:

```ts
type ExperienceRun = {
  id: string
  revision: number
  candidateRef: ExperienceRef
  familyAccountId: string
  memberId: string
  product: string
  channel: string
  episodeRef?: string
  conversationRef?: string
  turnRef?: string
  eligibilityReason: string

  knowledgeSnapshot: {
    units: KnowledgeUnitRef[]
    retrieverVersion: string
    behaviorVersion: string
    profileContextRef?: string
    modelVersion?: string
  }
  capabilitySnapshotRef: string
  presentation: PresentationSnapshot

  explorationState: ExplorationState
  decisionState: DecisionState
  applicationState: ApplicationState
  materialState: MaterialState
  evaluationState: EvaluationState

  consents: ConsentRef[]
  artifactRefs: ArtifactRef[]
  attemptRefs: AttemptRef[]
  outcomeRef?: OutcomeRef
  retrievalTraceRef?: string
  applicationEvaluationRef?: string
  evaluationRefs: string[]
  continuation: ContinuationState

  idempotencyKey: string
  createdAt: string
  updatedAt: string
  supersededBy?: string
}
```

Regras de fronteira:

- `profileContextRef` referencia o recibo/contexto usado; não copia o Perfil.
- fatos confirmados permanecem no Perfil, com origem, data, natureza e readback;
- combinado aceito permanece no domínio de combinados;
- material permanece no domínio de história, rotina, plano ou outro artefato;
- o run guarda `artifactRef` somente depois da existência confirmada;
- texto livre continua na conversa quando não precisa virar fato estruturado;
- `ExperimentRun` do laboratório KBC é outra coisa e deve receber nome
  inequivocamente laboratorial para não se confundir com `ExperienceRun`.

### 3.3 Contratos KBC já existentes e reutilizados

| Contrato atual | Responsabilidade reutilizada | Lacuna para integração |
|---|---|---|
| `FontePortatil` | origem, versão, hash, páginas e licença | nenhuma substituição de cadastro operacional |
| `UnidadePortatil` | conteúdo curado, público, idade, consulta, limites e estado | falta revisão/hash imutável da própria unidade |
| `PublicacaoProduto` | aprovação separada Família/Escola/Terapeuta/externa | não prova ativação em canal |
| `SkillCandidataPortatil` | proposta de nova capacidade | ativação continua proibida automaticamente |
| `PacoteBiblioteca` | portabilidade sem PII ou credenciais | candidata ainda não integra o pacote aprovado |
| `EvidenciaUso` | separa publicação, consulta, recuperados, enviados e aplicação | precisa ligação exata a revisão, resposta, claims e produto |
| `ErroBiblioteca` | etapa, operação, ID, mensagem segura e reprocessamento | precisa ser projetado para a camada de experiência |

### 3.4 Responsabilidade por domínio

| Domínio | Guarda | Não guarda |
|---|---|---|
| KBC | fontes, unidades, revisões, limites, candidatas, publicação editorial | famílias, Perfil, conversa, decisões ou resultados |
| Ayla | decisão contextual e composição da resposta | catálogo paralelo, Perfil paralelo ou material oficial |
| Produto | run, seleção, foco, pausa, recusa, tentativa, resultado e retomada | cópia integral de Perfil/conversa/material |
| Perfil/memória | fatos confirmados e autorizados, com temporalidade | estado completo de uma experiência |
| Combinados | acordo realmente aceito e seu referente | simples oferta ou clique |
| Materiais | conteúdo, versão, pessoa, entrega e edição do artefato | fonte bibliográfica ou estado geral do run |
| Web | projeção e ações de interface | verdade editorial, elegibilidade ou disponibilidade inferida |

## 4. Fluxo completo de informação

### 4.1 Fluxo nominal

1. **Curadoria:** KBC aprova uma unidade e uma revisão, com origem, páginas,
   licença, aplicabilidade, limites e produtos autorizados.
2. **Candidata:** KBC publica uma `ExperienceCandidate` que referencia essas
   unidades; nenhuma família está envolvida.
3. **Carga do catálogo:** o Produto carrega um catálogo imutável e verificável
   de candidatas publicadas para seu produto.
4. **Capacidade:** um registro operacional informa se conversa, cartão,
   gerador, rota, salvamento e retomada realmente funcionam naquele canal e
   para aquela autorização.
5. **Consulta contextual:** dentro do limite do Produto, o resolvedor combina
   turno, Perfil autorizado, histórico e capacidade. Nenhum valor retorna à KBC.
6. **Elegibilidade:** candidatas são filtradas por publicação, idade, segurança,
   contexto suficiente e capacidade. Estado desconhecido falha fechado.
7. **Decisão Ayla:** a Ayla pode não oferecer nada, oferecer uma principal ou
   apresentar alternativas pertinentes. Crise, escuta emocional ou resposta
   suficiente prevalecem sobre a oferta.
8. **Recuperação:** a Ayla consulta o recuperador ativo usando objetivo,
   skill/temas, público, contexto e limites. O rastro distingue candidatos,
   recuperados e enviados.
9. **Composição:** a Ayla produz uma entrega fiel com liberdade narrativa sob
   a régua R30.
10. **Registro:** o Produto cria/atualiza o run de forma idempotente somente
    quando houver fato operacional a registrar.
11. **Apresentação:** a Web recebe apenas a projeção autorizada e o estado real.
12. **Ação:** cada ação atualiza somente sua dimensão sem inferir as outras.
13. **Artefato/combinado:** após consentimento, o domínio oficial executa,
    devolve recibo e `artifactRef`; falha permanece falha.
14. **Continuidade:** a retomada começa do último fato confirmado, admite “não
    testei” e respeita correção, pausa e recusa.
15. **Avaliação:** utilidade, viabilidade, segurança, fidelidade e resultado são
    medidas separadas. Somente agregados autorizados e desidentificados podem
    retornar para melhoria editorial futura.

### 4.2 Disponibilidade real

A candidata declara requisitos; não declara que a ferramenta funciona. Um
`RuntimeCapabilitySnapshot` deve ser produzido pelo dono do recurso:

```ts
type RuntimeCapabilitySnapshot = {
  id: string
  version: string
  product: string
  channel: string
  capability: string
  state: "available" | "unavailable" | "degraded" | "unknown"
  enabled: boolean
  executorReady: boolean
  routeReady: boolean
  authorized: boolean
  requirementsMet: boolean
  reasonCode?: string
  observedAt: string
}
```

`unknown`, executor ausente, rota ausente ou autorização ausente não podem ser
convertidos em cartão clicável. O fallback pode ser conversa somente se a
candidata permitir e a conversa continuar segura e completa.

### 4.3 Atualização e retirada sem perder história

- revisão publicada é imutável; correção editorial gera nova revisão;
- nova revisão não altera runs antigos;
- retirada exclui a revisão de novas elegibilidades;
- retomada de run antigo revalida a candidata e informa substituição ou
  indisponibilidade antes de orientar novamente;
- histórico preserva IDs, hashes, decisão e avaliação usados;
- licença, obrigação legal ou segurança podem exigir ocultar o conteúdo, mas
  não fabricar uma revisão que nunca existiu;
- correção da família prevalece e mantém trilha de supersessão, sem apagar o
  que ocorreu nem ressuscitar estado recusado.

### 4.4 Barreira de dados pessoais

O contexto familiar só existe do resolvedor para dentro do Produto. A chamada
à KBC usa IDs editoriais e categorias abstratas. Logs e analytics não recebem
texto cru, nome, telefone, e-mail, diagnóstico ou conteúdo do Perfil. O scanner
atual de chaves proibidas é defesa auxiliar; o contrato estrutural, os testes
semânticos, a autorização e a RLS são as defesas principais.

## 5. Campos mínimos, estados e oito experiências

### 5.1 Estados independentes do run

| Dimensão | Estados de significado | Evento que não autoriza avanço |
|---|---|---|
| Exploração | `available`, `presented`, `opened`, `revisited` | ver não prova abrir; abrir não prova interesse |
| Decisão | `undecided`, `considering`, `accepted`, `declined`, `deferred`, `revoked` | abrir não prova aceitar |
| Aplicação | `not_planned`, `planned`, `attempted`, `interrupted`, `outcome_reported`, `adjusted` | aceitar ou salvar não prova tentativa |
| Material | `not_applicable`, `not_requested`, `requested`, `generating`, `delivered`, `failed`, `saved`, `superseded` | gerar não prova entregar; abrir/salvar não prova usar |
| Avaliação | `not_requested`, `requested`, `answered`, `declined` | avaliar utilidade não prova resultado familiar |

As dimensões são derivadas de eventos e não formam uma fila obrigatória. Uma
família pode conversar sem run, retomar sem material, recusar depois de abrir,
ou relatar resultado sem avaliar a experiência.

### 5.2 Liberdade narrativa R30

`narrativeAffordances` descreve possibilidades, não blocos obrigatórios:

| Régua | Possibilidades | Limite |
|---|---|---|
| Traduzir | explicação acessível, exemplo, analogia ou metáfora | não distorcer a fonte |
| Conectar | relacionar desafio, fatos, história, apoio e contexto | não inventar memória, sentimento ou causalidade |
| Encantar | aventura, humor, surpresa, brincadeira, estética e doçura | encanto não compensa erro crítico nem induz dependência |
| Provocar | pergunta ou reenquadramento que muda a observação | sem psicoterapia, mind-reading ou crença inferida |
| Valorizar | reconhecer apoio, participação, comunicação e pequena conquista real | apoio não vira independência; episódio não prova habilidade consolidada |

Não haverá cinco blocos obrigatórios, teto universal de parágrafo, título
obrigatório ou teaser que retenha orientação necessária. Sofia e Lili é caso de
qualidade narrativa: escuta específica, perguntas agrupadas, mudança de olhar,
possibilidades contextuais, aventura pertinente, reflexão espontânea e acordo
escolhido. Não é roteiro de runtime.

### 5.3 Matriz das oito experiências

| Experiência | Conhecimento/skills | Quando é elegível | Possibilidades narrativas | Formato e continuidade | Limites/prontidão |
|---|---|---|---|---|---|
| E1 — O pedido que já existe | BP `e1e083df…`; Comunicação, Autonomia, Emocional | relato diz “não pede”, mas mostra gesto, objeto, som, CAA, palavra aproximada ou ecolalia funcional | traduzir gesto como comunicação; metáfora de ponte/primeiro sinal; fala-modelo; reconhecer iniciativa | conversa; cartão-resumo opcional; retomar nova ocorrência | sem exigir fala/olhar; laboratório, não ponta a ponta |
| E2 — Uma mudança por vez | BP `d5c505c5…`; Sensorial, Foco, Emocional, Rotina, Comunicação | dificuldade varia em ambiente intenso e existe mudança segura e reversível | “um botão por vez”; mini-experimento; celebrar resultado negativo como aprendizagem | cartão situação/mudança/observável; retomar consistência | não diagnosticar nem expor ao desconforto; laboratório |
| E3 — O primeiro passo visível | BP `4f7f16aa…`; Foco, Aprendizado, Comunicação, Emocional, Autonomia | tarefa trava e uma microação pode localizar a barreira | caminho/primeiro degrau; fala-modelo; reconhecer o começo; provocar observação do ponto de travamento | conversa + cartão Agora/Depois; retomar do ponto observado | não chamar de preguiça; apresentação adequada ao adolescente; laboratório |
| E4 — Ponte para participar | BP `60263003…`; Socialização, Comunicação, Emocional | isolamento ou entrada frustrada, após confirmar desejo, pausa e possível exclusão | ponte, papéis, cena social; mensagem família-escola; valorizar participação com apoio | conversa; material escola-família opcional; retorno da escola | bullying exige adulto; não forçar grupo; destino/consentimento ainda faltam |
| E5 — Trocar culpa por curiosidade | `crencas_adulto` das BPs; unidade offline apenas editorial; skills do caso | fala explícita fecha possibilidades e a cuidadora quer refletir | lente/pergunta observável; validação do cansaço; reenquadramento gentil | conversa; retomar pergunta escolhida | não inferir crença, culpar ou fazer psicoterapia; revisão profissional pendente |
| E6 — Brincadeira com a cara da criança | BPs pertinentes + diretrizes de brincadeira; Brincadeira e skills do objetivo | família quer ideia, há contexto suficiente e brincar pode ensaiar sem perder prazer | storytelling, humor, mecânica guiada pelo interesse, papéis e virada | cartão rico; variar mecânica/complexidade pelo retorno | interesse muda a composição, não só o título; gate editorial aberto |
| E7 — História do próximo passo | unidade aprovada + contratos oficiais de história/rotina; skills do contexto | evento previsível pode ganhar previsibilidade e existe capacidade real | narrativa, sequência, metáfora, antecipação verdadeira | material oficial após consentimento; ajustar etapa divergente | não prometer efeito; `artifactRef` só após entrega; candidata |
| E8 — Mapa do que funcionou | unidade com observáveis + memória/resultados; transversal às 13 skills | existe tentativa planejada/relatada ou relato espontâneo | mapa/timeline/padrão; reconhecer mudança sustentada pelo relato; provocar próximo ajuste | cartão de continuidade/histórico; retomar do resultado | silêncio não é resultado; PEND-106 bloqueia painel honesto |

Para as oito, a candidata guarda repertório e limites; a Ayla escolhe
livremente explicação, metáfora, história, brincadeira, fala-exemplo, reflexão e
reconhecimento apropriados ao turno. Nenhuma candidata contém uma resposta
fixa.

### 5.4 Perfil e conversa necessários

| Categoria | Uso permitido | Regra |
|---|---|---|
| pessoa/idade e apresentação | adequar linguagem, autonomia e formato | ausência não autoriza inferência |
| contexto atual | decidir relevância e segurança | usar fato com origem e recência |
| comunicação e apoios | oferecer vias reais de participação | não reduzir capacidade a fala/olhar |
| interesse atual | alterar narrativa ou mecânica | não usar como decoração genérica |
| sensibilidades/risco | impedir proposta inadequada | não diagnosticar a partir de um episódio |
| tentativa anterior | evitar repetição cega e orientar retomada | “não testei” é válido |
| preferência da família | entender se quer acolhimento, ação, reflexão ou material | não interromper escuta com oferta |

O contrato declara `required`, `helpful`, `mustNotInfer` e `askOnlyIfMissing`.
A Ayla agrupa perguntas quando necessário e usa o mínimo que muda a próxima
ajuda; não exige Perfil completo nem questionário fixo.

### 5.5 Cinco exemplos contrastivos de “Conversas que abrem caminhos”

Os exemplos abaixo são autorais e servem para avaliar o contrato. Não foram
extraídos literalmente dos PDFs e não devem ser recuperados como scripts.

#### Caso 1 — sair do parque sem deixar a brincadeira “quebrada”

**Resposta convencional**

> Eu entendo que você está triste, mas precisamos ir embora. Podemos voltar
> outro dia.

**Proposta enriquecida**

> Parece que a brincadeira ainda não encontrou um final. Quer escolher a última
> missão: tirar uma foto do lugar preferido, levar uma folha para a caixa de
> lembranças ou dar tchau no mapa? Depois você me mostra qual foi a escolha.

**O que sustenta a diferença:** o Caderno registra mudança sem aviso como pista
possível e sugere antecipação; o Manual mostra que interesses podem organizar
atenção e engajamento. O mecanismo é **antecipar + tornar o fim concreto +
devolver participação**, não apenas embelezar a despedida.

**Personalização:** idade, compreensão de tempo, interesse atual, linguagem,
se imagem/objeto ajuda e quanto tempo realmente resta. Para adolescente, pode
ser direto: “faltam cinco minutos; você prefere encerrar agora ou fazer uma
última volta e sair?”.

**Limites:** não usar fantasia quando aumenta confusão; não prometer retorno;
se há risco, a saída segura prevalece. Recusa leva a menos palavras e apoio
concreto, não a uma aventura mais insistente.

#### Caso 2 — adolescente travado para começar uma tarefa

**Resposta convencional**

> Você consegue. É só se concentrar e começar.

**Proposta enriquecida**

> Não vou chamar isso de falta de esforço. Quero localizar onde a tarefa
> emperra: entender o pedido, escolher o primeiro passo ou sustentar o trabalho?
> Se quiser, eu cuido só do começo com você e depois saio.

**O que sustenta a diferença:** BP ativa `4f7f16aa…` separa compreensão,
iniciação, sustentação, execução e pré-requisito; o Manual questiona culpa e
expectativas sobre funções executivas. O mecanismo é **retirar julgamento +
localizar a barreira + oferecer ajuda delimitada**.

**Personalização:** tarefa real, ponto de travamento, autonomia desejada,
experiências anteriores e preferência por fala, exemplo ou checklist.

**Limites:** não infantilizar nem concluir TDAH/autismo; se a pessoa quer espaço,
a fala precisa respeitar isso. “Não sei” pode levar a mostrar duas opções, não a
um interrogatório.

#### Caso 3 — sobrecarga em um mercado

**Resposta convencional**

> Calma. Respira e me diz o que está acontecendo.

**Proposta enriquecida**

> Tem muita coisa chegando ao mesmo tempo. Você não precisa explicar agora.
> [mostrar duas opções] **pausa lá fora** ou **fone e terminar rápido**?

**O que sustenta a diferença:** o Caderno prioriza menos luz, barulho e
explicação durante a crise e investiga depois; BP `d5c505c5…` recomenda mudar
uma variável antes de atribuir causa; o Manual reconhece necessidades
sensoriais individuais. O mecanismo é **reduzir demanda de linguagem + oferecer
escolha multimodal + investigar depois**.

**Personalização:** risco de fuga, sinais já confirmados, comunicação, objeto
de apoio e plano de segurança. A alternativa não oral pode ser cartão, gesto,
ícone ou apontar.

**Limites:** “tem muita coisa” é hipótese, não diagnóstico; não reter saída para
obter resposta; não prescrever respiração ou exposição. Se nenhuma opção serve,
o adulto reduz estímulos e prioriza segurança.

#### Caso 4 — uma criança pede puxando a mão do adulto

**Resposta convencional**

> Use suas palavras. Fala o que você quer.

**Proposta enriquecida**

> Você me levou até a água. Eu entendi o seu pedido. **Água.**
> [apontar para a água e entregar]

**O que sustenta a diferença:** BP ativa `e1e083df…` reconhece comunicação por
gesto, objeto, som, palavra aproximada, script ou CAA. O Manual reforça que
estilos de comunicação diferem e que necessidades devem ser descritas
individualmente. O mecanismo é **reconhecer a via que já funciona + modelar um
passo sem torná-lo pedágio**.

**Personalização:** como a pessoa pede, se a fala é espontânea/provocada, CAA,
compreensão, item real e risco de sofrimento pela espera.

**Limites:** não exigir contato visual ou imitação; não supor compreensão; não
segurar água/necessidade básica para treinar. Se a modelagem incomoda, o adulto
responde ao pedido sem acrescentar demanda.

#### Caso 5 — cuidadora se culpa depois de um episódio difícil

**Resposta convencional**

> Não se culpe. Você está fazendo o seu melhor.

**Proposta enriquecida**

> Antes de decidir que você falhou, vamos separar duas coisas: o que já estava
> pesando antes e o que você conseguiu fazer quando percebeu. Qual foi a
> primeira pista — espera, fome, barulho, mudança ou outra? E o que ajudou nem
> que fosse um pouco? Isso pode virar um cuidado para a próxima vez, não uma
> sentença sobre você.

**O que sustenta a diferença:** o Caderno propõe rebobinar pistas, registrar o
que ajudou e incluir a “bateria do adulto”; o Manual trata autocompaixão como
reconhecer necessidades e agir com menos julgamento, além de revisar padrões
inatingíveis. O mecanismo é **trocar culpa global por observação + reconhecer
ação real + construir próximo cuidado**.

**Personalização:** fala exata da cuidadora, peso emocional, desejo de acolher
ou investigar, contexto e apoio disponível.

**Limites:** não inferir “crença”, não fazer psicoterapia, não garantir que a
estratégia evitará outra crise. Se a pessoa quer apenas ser ouvida, a Ayla não
transforma o momento em ficha.

### 5.6 Régua específica para comunicação

Além de R30, uma proposta de fala só passa se comprovar:

| Critério | Pergunta de avaliação |
|---|---|
| fundamento | o mecanismo decorre de conhecimento publicado e rastreável? |
| naturalidade | uma pessoa real poderia dizer isso sem soar como roteiro ou propaganda? |
| utilidade | a fala oferece uma ação, escolha ou compreensão diferente? |
| personalização | idade, comunicação, interesse, sensibilidade e situação mudaram a composição? |
| criatividade pertinente | a surpresa ajuda o mecanismo ou é floreio vazio? |
| acessibilidade | existe alternativa não oral ou mais direta quando necessária? |
| resposta ao desencontro | está definido o que fazer se houver recusa, incompreensão ou reação diferente? |
| fidelidade e segurança | hipóteses permanecem hipóteses, sem diagnóstico, culpa, coerção ou promessa? |

Nota alta não exige poesia. Para um adolescente, clareza, respeito e precisão
podem ser mais encantadores do que metáfora infantil.

## 6. Interfaces existentes e faltantes

### 6.1 Interfaces reutilizáveis hoje

| Interface/capacidade | Uso possível | Limite comprovado |
|---|---|---|
| contratos puros KBC em `lib/biblioteca` | fonte, unidade, publicação, skill candidata, evidência e erro | ainda sem candidata/run ou consumidores |
| recuperador ativo em `lib/conhecimento` | consulta e ranking das BPs | não deve ser modificado nesta frente; rastro semântico incompleto |
| Perfil/Kolo Vivo | fatos confirmados e contexto temporal | não é store de experiência |
| conversa autenticada e streaming | entrega textual, erro e repetição | não possui catálogo/run genéricos |
| `ato-artefato` | distinguir criar, editar, reenviar, conversar, recusar e ambiguidade | não prova que um material foi criado ou entregue |
| rotas de história, rotina e plano | artefatos oficiais | disponibilidade precisa ser resolvida por recurso/canal |
| `Card` e markdown seguro | primitivos de apresentação Web | não trazem semântica de experiência |
| aprofundamento WhatsApp | padrão de expiração, claim e idempotência | estados são de oferta curta; não reutilizar como `ExperienceRun` |

### 6.2 Interfaces faltantes

| Interface futura | Entrada | Saída | Dono sugerido |
|---|---|---|---|
| `ExperienceCatalogPort` | produto, revisão conhecida | candidatas publicadas e imutáveis | KBC + adaptador coordenado |
| `RuntimeCapabilityPort` | produto, canal, recurso, família/integrante autorizado | snapshot fail-closed | dono de Web/WhatsApp/artefato |
| `ExperienceEligibilityResolver` | candidatas + contexto transitório + capacidades | nenhuma, principal e alternativas com motivos | Produto/Ayla, sem alterar Core isoladamente |
| `KnowledgeQueryPort` | objetivo, skills/temas, idade, contexto e limites | ranking, recuperados, enviados, vazio/abstenção | recuperador ativo + Ayla |
| `ExperienceRunRepository` | eventos semânticos idempotentes | run revisionado e recibo | Produto |
| `ExperiencePresentationProjection` | run/candidata/capacidade autorizados | payload mínimo Web | adaptador compartilhado |
| `ArtifactCommandPort` | consentimento, ato, pessoa e conteúdo confirmado | `artifactRef`, estado e erro | dono do artefato |
| `ExperienceHistoryQuery` | família/integrante autorizado | runs retomáveis e estados reais | Produto/Web |
| `ApplicationEvaluationPort` | pergunta, fontes, trechos, resposta e claims | fidelidade, não sustentado, segurança e adequação | laboratório KBC/Ayla |

### 6.3 Projeção mínima para a Web

```ts
type ExperiencePresentation = {
  candidateRef: { id: string; revision: number }
  runRef?: { id: string; revision: number }
  title: string
  summary: string
  format: "conversation" | "card" | "material"
  primary: boolean
  availability: {
    state: "available" | "unavailable" | "degraded" | "unknown"
    capabilityVersion?: string
    reasonCode?: string
  }
  actions: Array<{
    kind: "explore" | "select" | "resume" | "request_material" | "open_material"
    label: string
    href?: string
  }>
  states: {
    exploration: ExplorationState
    decision: DecisionState
    application: ApplicationState
    material: MaterialState
    evaluation: EvaluationState
  }
  artifactRefs?: ArtifactRef[]
  continuation: {
    canResume: boolean
    lastMeaningfulStepLabel?: string
    resumeLabel?: string
  }
}
```

A interface recebe uma experiência principal contextual e outras possibilidades
pertinentes, nunca um menu fixo derivado dos quatro caminhos do preview. O
servidor calcula disponibilidade. A Web não recebe o contrato editorial
completo, texto bruto das fontes ou valores do Perfil.

Semântica mínima dos eventos:

| Ação | Pode mudar | Não pode inferir |
|---|---|---|
| exibir | exposição/disponibilidade | abertura ou interesse |
| abrir | exploração | aceite |
| escolher explicitamente | decisão | tentativa |
| pedir material | material | aplicação |
| abrir/salvar material | material | tentativa ou resultado |
| informar tentativa | aplicação | êxito |
| relatar efeito | aplicação/resultado | avaliação de utilidade |
| avaliar | avaliação | efeito familiar |

## 7. Matriz de arquivos compartilhados e propriedade

| Superfície/arquivo | Dono principal | Consumidores | Regra de edição nesta missão |
|---|---|---|---|
| `apps/web/src/lib/biblioteca/contratos.ts` | coordenação KBC | futuro Admin/adaptadores | congelado; mudança só após KBC-G1 |
| `apps/web/src/lib/biblioteca/contratos.test.ts` | coordenação KBC | CI | nenhuma alteração agora |
| `apps/web/src/lib/conhecimento/recuperar.ts` e `rastro.ts` | missão Ayla/G04 | Web e WhatsApp | edição exclusiva/coordenada; KBC não toca |
| `apps/web/src/lib/ayla/catalogo-skills.ts` | missão Ayla | roteamento e Admin | KBC apenas referencia IDs |
| orquestrador/Core/rotas de conversa | missão Ayla G00–G10 | canais | nenhuma alteração isolada |
| `apps/web/src/lib/kolo-vivo/**` | Perfil/memória G02 | Ayla e Produto | run referencia recibos; não duplica |
| `apps/web/src/lib/conducao/estado-do-turno.ts`, `decisao-do-turno.ts`, `continuidade.ts` | missão Ayla | Produto/canais | integração coordenada futura |
| `apps/web/src/lib/conducao/ato-artefato.ts` | condução/artefatos | Ayla/Produto | reutilizar sem prometer execução |
| `apps/web/src/lib/ludico/**`, histórias, rotinas, planos e avatar | donos dos artefatos | run/Web | somente `artifactRef`; não copiar conteúdo |
| `apps/web/src/app/(app)/conversar/**` | Web × Ayla | família autenticada | integração somente após payload aprovado |
| `apps/web/src/lib/ayla/aprofundamento*.ts` | missão Ayla/WhatsApp | WhatsApp | padrão parcial, não store genérico |
| `components/ui/card.tsx` e markdown | Web | apresentação | pode reutilizar; sem semântica implícita |
| documentos/preview da Nova Home local | frente Web | revisão de design | referência experimental, não baseline funcional |
| `docs/PENDENCIAS.md` e índice | coordenação central | todas as frentes | atualizar apenas com prova e reconciliação em `origin/main` |
| `supabase/migrations/**` e RLS | coordenação central | Produto | proibido nesta etapa |
| Landing/demonstração pública | frente comercial/demonstração | visitante | não reutilizar persistência autenticada |

Depois da aprovação, uma fronteira neutra como `lib/experiencias/` pode abrigar
adaptadores compartilhados e `components/experiencias/` a apresentação Web.
Os caminhos físicos e o dono final são decisão D1; esta RFC não os cria.

## 8. Dependências e riscos

### 8.1 Dependências

| Dependência | Por que importa | Efeito atual |
|---|---|---|
| G01/Ayla | define comportamento, contexto suficiente e aplicação | KBC não pode declarar uso real sem prova da Ayla |
| G02/Ayla | Perfil, recibo, recência e correção | run não deve virar memória paralela |
| G04/Ayla | seleção e recuperação rastreáveis | bloqueia prova fonte → trecho → resposta |
| G05/G06 | aceite, artefato, feedback e continuidade | bloqueia semântica operacional completa |
| G07/G08 | prova humana e interface | bloqueia oferta autenticada integrada |
| PEND-100 | Admin Biblioteca depende do fluxo documental e estados | Admin funcional continua fora do escopo |
| PEND-106 | rastro experimental WhatsApp incompleto | bloqueia painel honesto de utilização transversal |
| PEND-252 | aceite curto/artefato não comprovados | impede tratar “sim” como criação/entrega |
| F1 KBC | localizar e provar os três livros | impede declarar cobertura do acervo recente |

### 8.2 Riscos prioritários

| Risco | Consequência | Mitigação contratual |
|---|---|---|
| publicação confundida com disponibilidade | cartão promete recurso inexistente | `RuntimeCapabilitySnapshot` fail-closed |
| clique confundido com aceite/tentativa | histórico falso e condução inadequada | cinco dimensões + eventos explícitos |
| revisão de unidade mutável | não se prova qual conhecimento sustentou a resposta | revisão/hash próprios e snapshot no run |
| Perfil copiado para KBC/run | PII, divergência e memória paralela | refs/recibos; barreira estrutural e testes negativos |
| preview local tratado como produto | taxonomia rígida e capacidade fictícia | classificar como experimento não canônico |
| oito experiências virarem templates | Ayla perde alma e contexto | affordances R30, sem texto/ordem obrigatórios |
| artefato prometido antes da entrega | falso sucesso | comando oficial + recibo + `artifactRef` posterior |
| retirada apagar histórico | auditoria e retomada incorretas | revisão imutável, supersessão e revalidação |
| retries/duplo clique | runs ou materiais duplicados | idempotência e concorrência testadas |
| crise interrompida por oferta | dano e experiência inadequada | exclusões e prioridade de segurança |
| dados em analytics | vazamento de PII | eventos sem texto cru e validação semântica |
| latência/custo crescerem com acervo | resposta lenta ou recuperação pior | testes por volume; contexto continua seletivo |

## 9. Testes de integração necessários

Nenhum teste abaixo pode ser substituído apenas por mocks quando o gate exigir
prova real. Mocks servem para contrato; a aprovação de uso exige pipeline real
isolado, dados sintéticos e artefatos oficiais autorizados.

| Grupo | Prova | Critério de aprovação |
|---|---|---|
| compatibilidade | candidata → resolvedor → projeção Web → run | mesmas referências/revisões, sem perda ou duplicação |
| PII | pacote/candidata rejeitam família, conversa, Perfil e credenciais | testes estruturais e semânticos negativos passam |
| elegibilidade | idade, público, segurança, contexto e publicação | ausência/ambiguidade falham fechado com motivo |
| capacidade | combinações de flag, executor, rota, autorização e versão | somente capacidade comprovada fica `available` |
| semântica Web | abrir ≠ aceitar; salvar ≠ tentar; avaliar ≠ resultado | cada evento altera somente sua dimensão |
| idempotência | duplo clique, retry e concorrência | um fato/artefato, recibo consistente |
| RLS/autorização | duas famílias e múltiplos integrantes | nenhum acesso cruzado, inclusive histórico e URLs |
| recuperação real | começo/meio/fim, paráfrase, relação e ausência de evidência | fonte/unidade/revisão corretas e abstenção adequada |
| aplicação real | pergunta, skill, candidatos, recuperados, enviados, resposta e claims | claims sustentados; não sustentados visíveis; segurança aprovada |
| R30 | Traduzir, Conectar, Encantar, Provocar e Valorizar | qualidade contextual sem distorção, inferência ou template rígido |
| comunicação enriquecida | cinco casos contrastivos + variações por idade, comunicação e recusa | mecanismo útil e natural; criatividade pertinente; alternativa não oral; sem frase universal |
| artefato | pedido, geração, falha, retry, entrega e edição | nunca marcar entregue sem recibo; conteúdo correto no artefato |
| continuidade | recarga, troca de tela e retorno posterior | retoma último fato real e respeita pausa/recusa/correção |
| atualização/retirada | revisão nova e candidata retirada | impede nova oferta; preserva histórico; revalida retomada |
| acessibilidade/mobile | teclado, foco, leitor, toque, títulos longos, contraste | experiência utilizável nos alvos aprovados |
| escala | volumes crescentes de documentos/candidatas | medir latência, custo, precisão e qualidade sem pôr tudo no contexto |
| observabilidade | erro de curadoria, consulta, geração, persistência e entrega | código, etapa, operação, ID, mensagem segura e reprocessamento |

Para cada uma das oito experiências, o corpus deve ter caso positivo, caso
negativo, falta de contexto, contraindicação, fonte retirada, paráfrase e
aplicação concreta. Verde somente quando cobertura, recuperação, fidelidade,
aplicação e segurança forem comprovadas separadamente; amarelo para parcial ou
inconclusivo; vermelho para falha demonstrada.

## 10. Ordem recomendada de implementação

| Ordem | Entrega | Pode ocorrer em paralelo? | Gate de saída |
|---|---|---|---|
| 0 | aprovar esta RFC, ownership e decisões D1–D9 | coordenação conjunta | KBC-G1 humano |
| 1A | reconciliar F1: acervo, três livros, hashes, páginas e lacunas | sim, KBC | inventário verificável |
| 1B | definir revisão/hash imutáveis e política de retirada em fixtures | sim, KBC isolado | testes puros e revisão |
| 1C | inventariar capacidades reais de Web/WhatsApp/artefatos | sim, donos dos recursos | snapshot documentado |
| 1D | fechar corpus R30 e casos das oito experiências | sim, KBC + Ayla documental | revisão editorial/profissional |
| 2 | selecionar inicialmente E1–E4 e produzir candidatas de laboratório | após D2 | KBC-G2/G3, sem publicação familiar |
| 3 | contrato/adaptador do catálogo e resolvedor, sem alterar Core isoladamente | coordenado com Ayla | G01/G04 e contrato aprovado |
| 4 | repositório `ExperienceRun`, RLS, recibos e idempotência | coordenado com Perfil/G05 | prova de isolamento e retomada |
| 5 | projeção Web e protótipo inerte com payload aprovado | Web pode antecipar visual após D1 | sem capacidade fictícia |
| 6 | integração ao recuperador e pipeline real em ambiente isolado | não antes de G04 | KBC-G5/Ayla G07 |
| 7 | artefatos e continuidade reais | coordenado com G05/G06 | recibos e conteúdo comprovados |
| 8 | piloto controlado e publicação gradual | não antes de todos os gates | G09/G10/KBC-G7 e autorização |

As frentes 1A–1D são paralelizáveis porque produzem evidências diferentes e
não editam os mesmos módulos funcionais. As etapas 3–8 são pontos de integração
e exigem merge/ownership coordenados.

## 11. Decisões ainda necessárias de Karina

| ID | Decisão | Recomendação desta RFC | Consequência |
|---|---|---|---|
| D1 | aprovar semântica e dono físico de `ExperienceCandidate`/`ExperienceRun` | KBC candidata; Produto run; adaptador neutro compartilhado | evita tipos paralelos |
| D2 | escopo inicial do laboratório | começar E1–E4; manter E5–E8 em desenho/gates próprios | reduz risco sem abandonar catálogo |
| D3 | regra de oferta | uma principal + alternativas pertinentes; conversa pode não oferecer cartão | preserva contexto e escolha |
| D4 | foco de continuidade | um foco ativo por episódio guiado, sem bloqueio rígido diário | permite trocar/pausar sem apagar escolhas |
| D5 | avaliação | utilidade e viabilidade separadas; resultado em outro momento | evita chamar satisfação de efeito |
| D6 | material escola–família na primeira fase | deixar E4 conversacional até destino, consentimento e Kolo Escola aprovados | impede fluxo informal de dados escolares |
| D7 | transparência de fontes para a família | definir nível editorial; rastro completo permanece interno | equilibra clareza e simplicidade |
| D8 | retenção/visibilidade do histórico | família pode ver, corrigir, pausar e retirar; prazo precisa de política | impacta Produto, LGPD e RLS |
| D9 | nomes de interface | adiar “Faixa Viva/Caminhos Vivos” até validar jornada | evita cristalizar preview como contrato |
| D10 | nome editorial “Conversas que abrem caminhos” | aprovar como rótulo de curadoria/avaliação, não menu ou skill | permite desenvolver mecanismos sem banco de frases |

Decisões técnicas derivadas — IDs, revisão, owner do capability registry,
local do repositório de run e caminhos de arquivo — devem ser formalizadas pela
coordenação de arquitetura depois das decisões de produto, sem exigir que
Karina escolha detalhes de implementação.

## 12. O que pode avançar imediatamente sem depender da missão Ayla

Pode avançar, ainda sem integração funcional:

1. reconciliar o inventário dos três livros e dos materiais existentes por
   hash, páginas, seções, lacunas, licença e estado editorial;
2. preparar, em área KBC isolada, exemplos e fixtures de
   `ExperienceCandidate` para E1–E4;
3. desenhar a política de revisão, substituição e retirada, incluindo casos de
   licença e segurança;
4. ampliar testes puros de portabilidade e rejeição de PII sem adicionar
   consumidor ao runtime;
5. consolidar o corpus positivo/negativo R30 das oito experiências;
6. mapear mecanismos de “Conversas que abrem caminhos” por fonte, página,
   público, adaptação, alternativa não oral, recusa e limite;
7. criar inventário somente leitura de capacidades reais por produto/canal;
8. preparar exemplos estáticos do payload Web, sem Faixa Viva, persistência,
   clique funcional ou promessa de recurso;
9. manter o painel de gates com evidência, bloqueio, próxima ação e arquivos
   tocados, apresentando atualização em toda mudança material.

Não pode avançar sem alinhamento:

- alterar Core, orquestrador, recuperador ativo, skill produtiva ou voz;
- criar `ExperienceRun` em banco, migração ou RLS;
- conectar Perfil/memória, combinados ou artefatos;
- modificar rotas de conversa/streaming ou componentes autenticados;
- ativar Faixa Viva, Caminhos Vivos, Kolo Escola ou outro produto;
- publicar conhecimento, aplicar migração, fazer deploy ou testar com família
  real.

### Critério de aprovação desta RFC

A RFC pode ser aprovada documentalmente quando Karina e os donos KBC, Ayla e
Web confirmarem D1–D9, a fronteira de PII, os cinco estados independentes, a
regra de disponibilidade real, a matriz de ownership e a ordem de integração.

Essa aprovação não significa que a integração está pronta. O veredito
operacional continuará bloqueado até a Ayla real recuperar, aplicar e entregar
o conhecimento correto em ambiente isolado, com versões, claims, segurança,
artefatos e continuidade verificáveis.

### Alterações e pendências desta etapa

- Arquivo criado: somente esta RFC documental.
- Referências lidas: os dois PDFs novos, mantidos como recebidos/não aprovados;
  nenhuma incorporação ao acervo ou recuperador.
- Código funcional, contratos compartilhados, migrações e deploy: **nenhuma
  alteração**.
- `PEND-XXX` criadas, atualizadas ou concluídas: **nenhuma**.
- PEND-100, PEND-106 e PEND-252 foram apenas referenciadas; seus estados não
  foram modificados.
