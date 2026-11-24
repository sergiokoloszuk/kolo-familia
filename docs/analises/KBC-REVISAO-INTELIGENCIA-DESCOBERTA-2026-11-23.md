# KBC — Revisão de arquitetura e Inteligência de Descoberta

Data: **23/11/2026 (BRT)**

Estado: **RFC 0.2 · PROPOSTA PARA REVISÃO · SEM IMPLEMENTAÇÃO**

Documento-base: `KBC-CONTRATO-INTEGRACAO-BIBLIOTECA-AYLA-WEB-2026-11-23.md`

Veredito: **PASSOU COM RESSALVAS** para evolução documental e editorial.

Esta revisão preserva a arquitetura já consolidada e confronta as novas
premissas com o estado real do KBC, da Ayla e da Web. Não altera contratos
funcionais, Core, recuperador, skills produtivas, banco, migrações, interface,
deploy ou publicação.

## 1. Veredito, baseline e mudança real

**Inteligência de Descoberta é uma capacidade transversal da Ayla alimentada
editorialmente pela KBC.** Não é uma nona experiência, nova skill, novo Core,
RAG, classificador, memória ou sequência obrigatória de perguntas.

Ela acrescenta uma prova que ainda faltava:

```text
relato familiar
  → pistas e recursos pertinentes, sem causalidade inventada
  → possibilidades alternativas fundamentadas
  → pergunta de maior valor somente quando muda a próxima ajuda
  → atualização coerente da interpretação
  → alternativa adaptada
  → observável e retorno
  → aprendizado sem transformar hipótese em fato
```

A Biblioteca organiza o repertório e sua origem. A Ayla decide se precisa
investigar, formula a pergunta com naturalidade e compõe a ajuda. O Produto
registra somente fatos operacionais da experiência. A Web apresenta a projeção
autorizada. Perfil, combinados e materiais mantêm seus próprios domínios.

### Evidências novas consideradas

| Referência | Estado real | Contribuição | Limite |
|---|---|---|---|
| Caderno de Pistas, 8 páginas, SHA-256 `befdb009…46479` | recebido e lido; não normalizado/publicado | acontecimentos anteriores, repetição, recursos, apoio ao adulto e próximo cuidado | generalizações sobre “bateria/birra” e prescrição fixa precisam revisão; páginas 3–4 têm rótulo repetido a revisar |
| Manual das Habilidades de Neurodivergência, 185 páginas OCR, SHA-256 `4961e6f1…e79e` | recebido e lido; não normalizado/publicado | autocompaixão, interesses, necessidades individuais, funções executivas, sobrecarga, linguagem afirmativa e autodefesa | público principal adulto; exercícios CFT/ACT não migram automaticamente para crianças; licença/edição e OCR exigem validação |
| PEND-231 | oficial, pendente | já é dona do desenho “descobrir possibilidades, perguntar o mínimo e aprender com o retorno” | não há oferta/cadência implementada |
| PEND-251 | oficial, parcial | prova que perguntar o dado que decide ainda falha em bancada | não corrigir só com prompt; há decisão em código |
| PEND-256 | ficha local posterior em outro worktree; não existe na fonte oficial deste checkout | caminho de Admin que pode enviar texto livre a IA ao carregar | precisa reconciliação antes de ser dependência oficial; runtime não comprovado |

PEND-256 foi localizada em
`C:\Users\karin\.codex\worktrees\ayla-conversa-manual-20261123\Kolo Família\docs\PENDENCIAS.md`:
“Dashboard de demandas pode enviar texto livre a IA ao carregar”, estado
`PENDENTE — CAMINHO CONFIRMADO EM CÓDIGO; RUNTIME NÃO COMPROVADO`. A evidência
local diz que `AnalisePlanos` chama análise ao carregar e pode enviar trechos de
temas à Anthropic sem desidentificação prévia. A ficha não pertence ao
commit-base `5003f3c`; portanto, deve ser reconciliada com `origin/main`, não
copiada ou considerada concluída.

### Gates após esta revisão

| Gate | Estado | Mudança |
|---|---|---|
| KBC-G0 | parcial | PDFs identificados, mas não incorporados; PEND-256 não reconciliada |
| KBC-G1 | amarelo/proposto | arquitetura e fixtures de descoberta agora estão definidas para revisão |
| KBC-G2–G4 | não iniciados | esta RFC oferece critérios, não execução |
| KBC-G5–G7 | bloqueados | nenhuma prova com Ayla real, rastro completo ou publicação |
| Ayla G00–G10 | sem mudança | a missão Ayla mantém seus próprios estados e ownership |

## 2. Matriz preservar, ampliar, revisar, substituir e investigar

| Classe | Decisão anterior | Avaliação e motivo | Componentes | Custo / latência | Prova |
|---|---|---|---|---|---|
| **Preservar** | KBC fundamenta; Ayla interpreta/compõe; Web projeta; Produto registra | fronteira continua correta | todos | nenhum | ownership e testes de fronteira |
| **Preservar** | `ExperienceCandidate` sem PII; `ExperienceRun` no Produto | descoberta não justifica misturar acervo e história familiar | contratos | nenhum | PII, RLS e referências |
| **Preservar** | cinco estados independentes | abrir, aceitar, tentar, material e avaliar continuam distintos | Run/Web | nenhum | eventos negativos e idempotência |
| **Preservar** | Perfil por recibo; artefatos por `artifactRef`; combinados no domínio oficial | evita segunda memória | Produto/Perfil/materiais | nenhum | readback e isolamento |
| **Preservar** | publicação ≠ capacidade operacional | descoberta não cria ferramenta | KBC/capabilities/Web | nenhum | disponibilidade fail-closed |
| **Preservar** | R30 como régua, não cinco blocos | investigação deve ampliar a liberdade, não engessá-la | KBC/Ayla | nenhum | avaliação humana e corpus |
| **Preservar** | recuperado/enviado ≠ aplicado | a nova prova exige ainda mais essa distinção | rastro/laboratório | nenhum | PEND-106 + claims |
| **Ampliar** | unidade de conhecimento | precisa representar caminhos de descoberta de modo compacto e rastreável | KBC | editorial médio; runtime só se recuperado | fixtures, fonte/página e exportação |
| **Ampliar** | `KnowledgeUnitRef` | falta `unitRevision` e `contentHash` | KBC | médio; zero runtime | round-trip, retirada e histórico |
| **Ampliar** | avaliação de aplicação | medir hipótese prematura, pergunta discriminativa, exceção/recurso, adaptação e desencontro | laboratório | alto offline; zero família | revisão humana + ablação |
| **Ampliar** | Admin futuro | curar padrões, alternativas, casos e rejeições sem reconstruir Core/skill | Admin KBC | médio/alto | estados, erro, privacidade e auditoria |
| **Revisar** | `CommunicationAffordance` completa dentro de cada candidata | repete conhecimento e tende a virar banco de frases | Candidate/unidades | reduz contexto | refs a padrões + corpus separado |
| **Revisar** | exemplos autorais no payload runtime | exemplos são avaliação/inspiração, não conhecimento operacional | corpus de testes | reduz tokens | provar composição nova sem copiar exemplo |
| **Revisar** | começar E1–E4 por serem mais prontas | prontidão não equivale a valor; E5–E8 avançam editorialmente em paralelo | roadmap | baixo | matriz valor × risco × evidência |
| **Revisar** | sempre oferecer uma experiência principal | antes do discriminador, a principal é provisória; pode haver uma pergunta primeiro | resolvedor/Ayla | um turno adicional quando necessário | pergunta muda a decisão e não vira formulário |
| **Revisar** | políticas longas inline em cada candidata | políticas comuns devem ser referenciadas | Candidate | reduz duplicação | compatibilidade/versionamento |
| **Substituir** | mecanismos comunicativos exclusivos da candidata | mecanismo fundamentado vive na unidade; candidata referencia e combina | KBC | baixo | integridade de refs |
| **Substituir** | `ExperimentRun` ambíguo | usar nome explicitamente laboratorial | laboratório | baixo | nenhum consumidor quebrado |
| **Investigar** | grafo global entre unidades | pode ser complexidade prematura | KBC | potencialmente alto | só criar se refs simples falharem nos casos |
| **Investigar** | candidatas no pacote KBC 1.0 | consumidor e round-trip ainda não existem | portabilidade | médio | decidir schema 1.1 ou catálogo separado |
| **Investigar** | três livros recentes e PDFs novos | referência não prova conteúdo recuperável/aplicado | F1 | alto editorial | cobertura, licença, página e teste real |
| **Investigar** | PEND-256 | não está na fonte oficial deste checkout | coordenação/Admin | crítico de privacidade | reconciliar ficha e comprovar runtime |

Objeção central: **não implementar uma entidade “Inteligência de Descoberta”**.
Ela seria um novo lifecycle sem necessidade. Primeiro, os padrões devem ser
fixtures editoriais; somente depois de provarem utilidade nos cinco casos e em
E1–E8 pode haver um value object opcional no schema.

## 3. Modelo de Inteligência de Descoberta

### 3.1 Duas lentes complementares

| Lente | Pergunta | Exemplos de conteúdo |
|---|---|---|
| A — o que está dificultando? | onde a situação muda e que barreiras ainda são alternativas? | transição, compreensão, ambiente, demanda, etapa específica, dor/segurança |
| B — o que já é possível? | que exceções, vias de comunicação, apoios e competências já aparecem? | gesto espontâneo, participação com apoio, conforto em outro contexto, estratégia parcialmente eficaz |

“Recurso” não minimiza sofrimento. “Pista” não prova causa. “Exceção” não prova
habilidade consolidada. A Ayla deve poder dizer “ainda não temos evidência”.

### 3.2 Modelo editorial mínimo

Fase 1, agora: representar os padrões somente em fixtures e curadoria, sem
alterar o schema.

Fase 2, depois da revisão: considerar um único value object opcional,
versionado junto da unidade:

```ts
type DiscoveryPattern = {
  id: string
  lens: "barrier" | "resource" | "exception"
  possibility: string
  cues: string[]
  differentiators: Array<{
    informationGoal: string
    changesChoiceBetween: string[]
    favors?: string[]
    weakens?: string[]
  }>
  options: Array<{
    kind: "ask" | "communicate" | "act" | "narrate" | "observe" | "recover"
    mechanism: string
    when?: string[]
    adaptations?: string[]
  }>
}
```

O objeto é embutido; não tem tabela, store ou lifecycle próprios. Fonte,
versão, páginas, público, idade, não aplicação e limites continuam na
`UnidadePortatil`. Uma referência é `KnowledgeUnitRef + patternId`.

O campo `informationGoal` descreve a informação que muda a decisão, não uma
frase fixa. A Ayla formula a pergunta de acordo com o turno, idade, canal e
linguagem. Exemplos completos ficam no corpus de avaliação.

### 3.3 Projeção transitória para a Ayla

O runtime não recebe todos os padrões da Biblioteca. Depois da recuperação
seletiva, um adaptador futuro pode projetar:

```ts
type DiscoveryBundle = {
  knowledgeRefs: KnowledgeUnitRef[]
  possiblePaths: Array<{
    patternRef: string
    possibility: string
    cues: string[]
    counterCues: string[]
  }>
  highValueQuestion?: {
    informationGoal: string
    changesChoiceBetween: string[]
  }
  resourcesAlreadyPresent: string[]
  optionRefs: string[]
  followUpRefs: string[]
}
```

`DiscoveryBundle` é projeção efêmera, não memória. Deve caber no orçamento do
recuperador vigente, sem nova chamada LLM ou consulta sequencial. O orçamento,
top-k, tokens, p50/p95, custo e qualidade precisam ser medidos; esta RFC não
declara latência desprezível sem teste.

### 3.4 Regra de decisão

1. se há segurança/crise, apoiar primeiro;
2. se a ajuda segura não depende da lacuna, entregar valor sem interrogatório;
3. se duas possibilidades levam a ajudas materialmente diferentes, fazer uma
   pergunta de maior valor;
4. usar o que o Perfil/conversa já confirmou; não perguntar de novo;
5. após a resposta, mudar a interpretação ou declarar inconclusão;
6. oferecer uma alternativa adaptada e um observável;
7. se não funcionou, reabrir investigação; não repetir a mesma dica com nova
   embalagem.

Isso coincide com PEND-231/PEND-251. A KBC fornece repertório; a missão Ayla
continua dona da decisão e deve provar onde essa lógica já existe ou falha.

## 4. Evolução contratual mínima

### 4.1 `UnidadePortatil`

Prioridade independente da descoberta:

- adicionar revisão própria e hash do conteúdo;
- fixar aprovação à revisão imutável;
- preservar fonte/página/licença e retirada.

Depois das fixtures aprovadas:

- considerar `discoveryPatterns?: DiscoveryPattern[]`;
- publicar um padrão somente se sua procedência e limite forem verificáveis;
- não criar relações globais/grafo antes de necessidade comprovada.

### 4.2 `ExperienceCandidate`

Preserva necessidade, objetivo, público, elegibilidade, formatos, capacidades,
apresentação e affordances R30. Evolução mínima:

```ts
type CandidateDiscovery = {
  discoveryRefs: Array<{ unit: KnowledgeUnitRef; patternId: string }>
  policySetRef?: string
}
```

A candidata combina padrões por referência; não copia mecanismo, fonte, frase
ou Perfil. `profileRequirements` continua em categorias `required`, `helpful`,
`mustNotInfer` e `askOnlyIfMissing`.

### 4.3 `ExperienceRun`, Perfil e rastro

- o run não copia padrões/unidades; guarda `discoveryTraceRef` e os eventos
  familiares realmente ocorridos;
- hipóteses consideradas ficam na auditoria da decisão, não no Perfil;
- fato confirmado pode ir ao Perfil apenas com pessoa, origem, data, natureza,
  autorização, readback e correção;
- tentativa/resultado ficam no run; material no artefato; combinado no domínio
  oficial;
- “descoberta valorizada” é fala/avaliação explícita, não elogio ou clique;
- não criar sexto estado: a descoberta atravessa os cinco eixos existentes.

### 4.4 `ExperiencePresentation`

Sem mudança estrutural. A Web recebe a candidata/run, título, resumo, formato,
disponibilidade, ações, cinco estados, refs de artefato e continuidade. Não
recebe hipóteses internas, conteúdo bruto da fonte ou valores do Perfil.

### 4.5 Impacto, risco e teste

| Evolução | Custo relativo | Latência | Risco | Teste exigido |
|---|---:|---:|---|---|
| revisão/hash de unidade | médio | zero | pacote incompatível | import/export, retirada e histórico |
| fixtures de descoberta | médio editorial | zero | modelo insuficiente/excessivo | cinco casos + E1–E8 |
| bloco opcional na unidade | baixo/médio | zero isolado | schema prematuro | validação, PII e portabilidade |
| refs na candidata | baixo | desprezível | órfãs/retiradas | integridade e supersessão |
| recuperação seletiva | médio | a medir | prompt inflado/precisão menor | ablação, tokens, p50/p95 e escala |
| avaliação semântica | alto offline | zero na família | juiz premiar prosa bonita | claims + revisão humana |
| novo router/LLM | alto | alto | duplicação e opacidade | **não recomendado** sem falha comprovada |

## 5. Reavaliação das oito experiências

| Exp. | Pistas e possibilidades a diferenciar | Pergunta de maior valor / observável | Affordances e falha | Natureza e decisão |
|---|---|---|---|---|
| E1 — O pedido que já existe | pedido espontâneo por gesto/objeto/som/CAA × só após prompt × barreira de acesso | “Antes de você perguntar, o que ela faz para te levar ao que quer?”; observar via espontânea e efeito da modelagem | reconhecer e modelar sem pedágio; se frustrar, atender sem nova demanda | **experiência própria**; reconhecer comunicação também é transversal; preservar |
| E2 — Uma mudança por vez | transição × ambiente/etapa × sequência × mudança recente × apoio | “Começa no aviso ou só no ambiente/etapa?”; uma variável e resposta comparável | mini-experimento seguro; piora/sem efeito reabre hipótese | **experiência própria**; raciocínio experimental transversal; ampliar |
| E3 — Primeiro passo visível | compreender × escolher início × iniciar × sustentar × executar × pré-requisito | “Em qual parte emperra?”; microação, ponto de parada e apoio | fala direta, demonstração ou mapa neutro; sem pressão/infantilização | **experiência própria**; preservar e ampliar adolescente/autonomia |
| E4 — Ponte para participar | quer entrar × prefere ficar fora × sobrecarga × exclusão/bullying × apoio inadequado | “Tenta entrar e não consegue ou prefere ficar fora?”; participação voluntária/recusa | ponte/papéis/mensagem; bullying muda para atuação adulta | **experiência própria**; Kolo Escola só com destino/consentimento |
| E5 — Trocar culpa por curiosidade | quer acolhimento × quer investigar; culpa global × pista/apoio real | “Quer só que eu fique com você ou quer olhar o que pesou e ajudou?” | reenquadramento gentil; recusa não vira ficha | **capacidade transversal por padrão**; candidata explícita só se reflexão escolhida |
| E6 — Brincadeira com a cara da criança | interesse real × presumido; prazer × treino; mecânica adequada × decoração | “Em que brincadeira entra por vontade própria e o que faz nela?”; adesão/prazer/saída | humor, papéis, escolha multimodal; falha muda mecânica, não título | **experiência própria**; alto valor, gate editorial ainda aberto |
| E7 — História do próximo passo | transição × compreensão × sensorial × medo × autonomia; fatos verdadeiros | “Qual parte exata fica difícil ou imprevisível?”; uso/entendimento/ajuste | história, sequência ou mapa direto; mismatch revisa o artefato | **experiência material própria**; consentimento e capacidade permanecem |
| E8 — Mapa do que funcionou | não testou × parcial × interrompeu × efeito localizado × causalidade indevida | “O que mudou, com qual apoio e em que contexto?”; tentativa/efeito/correção | mapa/timeline e reconhecimento proporcional; silêncio não é resultado | **capacidade transversal/visão derivada de runs**; rever antes de Candidate |

Prontidão não é valor. E1–E4 podem seguir como primeiras candidatas de
laboratório, enquanto E5–E8 avançam editorialmente. E6/E7 não são menos
importantes; só têm dependências e riscos diferentes.

## 6. Cinco casos comparativos completos

Todos são fictícios e autorais. As BPs citadas estão ativas, mas sua
proveniência bibliográfica ainda precisa normalização. Os PDFs novos são apenas
inspiração editorial; nenhum caso presume que eles foram consultados pela Ayla.

### A. Resistência ao banho com causas alternativas

**Relato inicial:** “Todo banho é uma guerra. Eu aviso, dou duas opções e o
Caio foge quando ligo o chuveiro. Parece provocação.”

**Fatos simulados:** 8 anos; fala em frases; pior à noite; às vezes permanece
bem depois de entrar; cabelo é pior que corpo; na avó usa balde/caneca com menos
resistência; aviso/escolha já foram testados; dor, pele, ouvido, temperatura e
evento assustador são desconhecidos.

**Pistas e hipóteses:** entrada/transição; som/pressão/temperatura/rosto; etapa
do cabelo; cansaço; previsibilidade/controle; desconforto físico. A diferença
chuveiro × balde é pista, não diagnóstico. Rejeitar oposição/manipulação,
exposição para “acostumar” e várias mudanças simultâneas.

**Pergunta de maior valor:** “Depois que ele entra, costuma se acalmar ou
continua querendo sair?”. Se fica bem, a entrada ganha peso; se o sofrimento
continua, investigar condições dentro do banho e segurança.

**Fontes/lacunas:** BP `d5c505c5…`; Rotina, Sensorial, Autonomia e Comunicação.
Caderno inspira rebobinar/comparar; Manual inspira necessidades individuais.
Nenhuma unidade desses PDFs está publicada; orientação de saúde específica
continua ausente.

**Nova perspectiva e alternativas:** “banho” contém etapas diferentes. Se
entrada é a barreira, apoiar só o primeiro passo. Se chuveiro/cabelo é pista,
comparar uma variável segura como caneca no cabelo. Sinal de dor interrompe o
experimento. Adolescente exige privacidade e linguagem direta.

**Conversa natural:**

> **Ayla:** Você já testou aviso e escolha; repetir isso como novidade não
> ajudaria. Quero separar entrar do banho em si: depois que ele entra, costuma
> se acalmar ou continua querendo sair?
>
> **Mãe:** Depois que entra, fica. O pior é o barulho e lavar o cabelo.
>
> **Ayla:** Então há duas pistas, não uma recusa ao banho inteiro. Na próxima
> vez, mude só uma coisa: mantenha o restante e use a caneca no cabelo, como na
> avó. Depois observem entrada, permanência e a etapa do cabelo.

**Registro/continuidade:** conversa pode ocorrer sem run. Se aceitar o teste,
E2 registra variável, observáveis, decisão e resultado. Hipótese não vai ao
Perfil. Na retomada, perguntar se foi testado e em qual etapa mudou.

**Falha demonstrada:** declarar causa, repetir estratégia fracassada, ignorar
dor, mudar várias variáveis, marcar tentativa por clique ou prometer material.

### B. Pedido não oral interpretado como ausência de comunicação

**Relato inicial:** “A Luísa não pede nada. Ela me puxa até a geladeira e grita
até eu adivinhar.”

**Fatos simulados:** 5 anos; poucos sons; leva a mão do adulto; às vezes alcança
um item; a escola usa fotos, disponibilidade em casa desconhecida; esperar
palavra aumenta choro; compreensão, visão, movimento e CAA são desconhecidos.

**Pistas e hipóteses:** puxar o adulto é iniciativa; alcançar torna o pedido
mais específico; grito pode ser urgência/frustração; faltam opções acessíveis ou
continuidade do apoio escolar. Rejeitar “não comunica/não entende”, exigir
fala/olhar e adivinhar o item.

**Pergunta de maior valor:** “Na geladeira, ela aponta/alcança algo ou espera
você mostrar opções?”. Isso decide entre reconhecer pedido específico e
oferecer escolha multimodal.

**Fontes/lacunas:** BP `e1e083df…`; Comunicação, Autonomia, Emocional. O Manual
inspira individualização, mas é adulto. Faltam sistema escolar, acessibilidade e
orientação existente.

**Nova perspectiva e alternativas:** a palavra acompanha o pedido; não vira
pedágio. Se alcança, nomear uma vez e entregar. Se ambíguo, duas opções reais
por objeto/foto/símbolo/gesto. CAA existente prevalece. Necessidade básica não é
retida.

**Conversa natural:**

> **Ayla:** Levar você até a geladeira já é uma forma de pedir. Quando chega,
> ela aponta algo ou espera você mostrar?
>
> **Mãe:** Se mostro iogurte e água, ela pega um.
>
> **Ayla:** Então ela inicia e escolhe quando as opções ficam visíveis. Diga
> “você me mostrou que quer alguma coisa”, ofereça duas opções e nomeie a escolha
> uma vez. Não peça que repita, olhe ou fale para receber.

**Registro/continuidade:** E1 registra apoio e ocorrência, não incapacidade.
Forma comunicativa só vai ao Perfil se confirmada/autorizada. Retomar se a
escolha ajudou ou se surgiu outra via.

**Falha demonstrada:** exigir fala/olhar, reter alimento, presumir compreensão,
salvar rótulo ou ignorar CAA existente.

### C. Adolescente com dificuldade de iniciar tarefa

**Relato inicial:** “Rafael tem 15 anos, olha o trabalho por uma hora e não
começa. Se ajudo, diz que não é criança. Acho que é preguiça.”

**Fatos simulados:** usa a plataforma sozinho; critérios espalhados em três
telas; abre e alterna abas, mas não cria o arquivo; continuou depois de um
colega iniciar um slide; recusou checklist infantilizado; sono, humor, domínio e
prazo são desconhecidos.

**Pistas e hipóteses:** entregável pouco claro; escolher/iniciar primeiro passo;
tamanho; sustentação; pré-requisito; pressão/cansaço não comprovados. Rejeitar
preguiça, diagnóstico, “concentre-se”, ferramenta infantil e mãe fazer por ele.

**Pergunta de maior valor:** “O que trava primeiro: entender o que entregar,
escolher por onde começar ou continuar depois que começa?”.

**Fontes/lacunas:** BP `4f7f16aa…`; Foco, Aprendizado, Comunicação, Emocional e
Autonomia. Manual inspira funções executivas/expectativas, sem autorizar
diagnóstico. Falta a voz do adolescente e o pedido real da escola.

**Nova perspectiva e alternativas:** localizar o ponto onde o começo some.
Resumir o entregável, criar só o arquivo/título, usar bloco curto ou buscar um
exemplo conforme a barreira. Rafael escolhe fala, nota neutra ou nenhuma ajuda.

**Conversa natural:**

> **Ayla:** Antes de chamar de preguiça, eu localizaria o ponto. Ele não entende
> o produto final, não escolhe o primeiro passo ou começa e para?
>
> **Mãe:** Entende, mas nem cria o arquivo. Com alguém começando, vai.
>
> **Ayla:** Você pode dizer: “Não vou organizar o trabalho por você. Posso ficar
> só até você criar o arquivo e escrever o título; depois eu saio.” Se recusar,
> respeite: “Tudo bem; se quiser, ajudo apenas a conferir o primeiro passo.”

**Registro/continuidade:** E3 guarda tarefa, ponto observado e apoio no episódio
ou run, não como traço pessoal. Preferência estável pode ir ao Perfil com
consentimento. Retomar se criou, continuou e que apoio aceitou.

**Falha demonstrada:** infantilizar, diagnosticar, excluir sua voz, persistir a
tarefa como atributo ou marcar tentativa por abertura do cartão.

### D. Mãe pede ajuda para conversar em situação difícil

**Relato inicial:** “Bia empurrou o irmão quando ele entrou no quarto. Hoje está
calma. Como converso sem ela achar que estou só brigando?”

**Fatos simulados:** 11 anos; irmão entrou sem bater e pegou uma peça da
construção; ninguém se feriu; mãe separou e adiou; Bia disse “ele estragou
tudo”; a mãe quer segurança e reparação; não há padrão ou diagnóstico.

**Pistas e hipóteses:** há fato de segurança; possível limite de espaço/objeto;
perda da construção; faltou forma de pedir pausa/ajuda. Isso não justifica o
empurrão nem prova motivação. Rejeitar ciúme inventado, confissão/desculpa
forçada e ficha reflexiva automática.

**Pergunta de maior valor para a mãe:** “Hoje você precisa mais compreender,
combinar segurança ou preparar uma reparação?”.

**Fontes/lacunas:** Comunicação, Emocional, Socialização; E5 pode sustentar o
enquadramento. Caderno inspira episódio→pista→cuidado; Manual, comunicação
direta. Falta unidade publicada/profissionalmente revisada para essa formulação;
os PDFs não bastam para produção.

**Nova perspectiva e alternativas:** acolhimento e limite coexistem. Descrever
o fato, manter segurança, convidar perspectiva e construir alternativa. Pode
ser fala curta, bilhete ou escolha. Se não quer falar, manter o limite e outro
momento. Padrão de risco exige plano profissional.

**Conversa natural:**

> **Ayla:** Você pode dizer: “Ontem, quando seu irmão entrou e pegou a peça,
> você o empurrou. Eu não vou deixar ninguém se machucar. Quero entender o que
> ficou difícil e pensar em outra forma de proteger seu espaço.” Depois, uma
> pergunta: “O que aconteceu primeiro para você?”.
>
> **Mãe:** E se ela disser “não sei”?
>
> **Ayla:** Não pressione. Ofereça possibilidades sem afirmar motivo: “Foi ele
> entrar, pegar a peça ou perceber a construção mudada?”. Se não quiser,
> encerre com o limite e alternativas: dizer “para”, chamar você ou sair.

**Registro/continuidade:** conversa isolada não exige run. Se houver combinado,
o run o referencia. Motivos hipotéticos não vão ao Perfil. Retomar oportunidade
e alternativa usada, sem chamar ausência de episódio de sucesso.

**Falha demonstrada:** inventar motivo, relativizar segurança, forçar desculpa,
psicologizar, salvar crença ou criar material desnecessário.

### E. Estratégia que não funcionou

**Relato inicial:** “Usei cronômetro para desligar o tablet. Funcionou dois dias
e ontem foi pior. Então a estratégia não serve.”

**Fatos simulados:** 8 anos; avisos de dez/dois minutos; dois resultados
favoráveis; no terceiro, partida em andamento, jantar atrasado e avisos
repetidos por vinte minutos; sem ferimento/dano; regra de encerramento ambígua.

**Pistas e hipóteses:** o contexto mudou; momento do jogo, sequência posterior,
aviso móvel, regra de etapa e cansaço são possibilidades. Rejeitar “faltou
firmeza”, “cronômetro nunca funciona”, sucesso validado por dois dias ou
repetição idêntica.

**Pergunta de maior valor:** “O que estava diferente: o que vinha depois, o
momento da partida ou a forma como o aviso terminou?”.

**Fontes/lacunas:** E8 e E2; Caderno inspira comparar antes/apoios; Manual,
revisar expectativas sem culpa. PEND-106 bloqueia rastro produtivo e ainda não
há run canônico.

**Nova perspectiva e alternativas:** tentativa variável é comparação, não
sentença. Manter os avisos e mudar apenas a regra “terminar etapa e não iniciar
outra”, se viável; definir o que acontece se jantar atrasa; piora/risco leva a
revisão, não endurecimento.

**Conversa natural:**

> **Ayla:** O terceiro dia não apaga os dois primeiros, mas também não prova
> sucesso. Mudaram o jantar, o momento do jogo e a duração dos avisos. Qual
> dessas diferenças você consegue manter estável na próxima tentativa?
>
> **Mãe:** Posso evitar que comece outra partida depois do aviso final.
>
> **Ayla:** Mantenha o restante e ajuste só isso. Se continuar difícil, veremos
> se o ponto é encerrar a partida ou passar para o jantar. Se piorar, revisamos
> o plano; não endurecemos automaticamente.

**Registro/continuidade:** atualizar o run original: `attempted` →
`outcome_reported` → `adjusted`; não criar duplicata. Material só é superseded
se nova versão foi criada/entregue. Retomar do ajuste; “não testei” é válido.

**Falha demonstrada:** culpar, registrar sucesso pelo silêncio, repetir sem
explicar a mudança, criar run novo ou marcar material entregue sem recibo.

## 7. Matriz de impacto Ayla × Biblioteca × Web

| Classe | Descoberta | Decisão anterior afetada | Contrato/superfície | Responsável | Revisão/prova | Sincronização |
|---|---|---|---|---|---|---|
| **Crítico** | hipótese não vira fato/diagnóstico | preserva R01–R32 e segurança | unidade/candidata/Run/Perfil | KBC + Ayla G03/G04 + Perfil G02 | casos contraste, vazio e abstenção | antes de interface/runtime |
| **Crítico** | pergunta de maior valor, não interrogatório | ajuda imediata e foco continuam | `askOnlyIfMissing` + decisão Ayla | Ayla G01/G03 | contar perguntas; provar que resposta muda ajuda | após G00, antes de alterar prompt/código |
| **Crítico** | uso exige fonte/revisão e mudança de resposta | recuperado/enviado não bastam | refs + rastro + avaliação | KBC + Ayla G04 | pipeline real, claims e retirada | antes de KBC-G5/G07 |
| **Crítico** | aprender com recusa/resultado sem inventar memória | cinco estados permanecem | Run/Profile/continuidade | Produto + G02/G05/G06 | não testou, parcial, correção, dois membros | antes de persistência |
| **Estrutural** | padrões compactos | Candidate atual não cobre discriminação de modo reutilizável | unidade + refs Candidate | KBC/arquitetura | fixtures E1–E8 e portabilidade | KBC-G1 antes de adaptador |
| **Estrutural** | E5/E8 são transversais | nem toda capacidade vira Candidate/card | catálogo/Run/Presentation | KBC + Produto + Ayla + Web | conversa sem cartão e visão derivada | decisão de Karina antes do roadmap |
| **Estrutural** | descoberta cabe no fluxo existente | nenhum novo router/RAG | recuperador/adaptador | Ayla G03/G04 | qualidade, tokens, custo e p50/p95 | depois da evidência G03/G04 |
| **Estrutural** | Web não expõe raciocínio interno | projeção pequena permanece | Presentation/Web | Web + Produto | payload/eventos sem PII | antes de G08 |
| **Editorial** | comunicação é mecanismo, não frase | exemplos saem do runtime | unidade/corpus R30 | KBC + qualidade Ayla | naturalidade, adaptação, recusa e segurança | pode avançar já |
| **Editorial** | lente barreira + recurso/exceção | acervo precisa registrar o que já funciona | curadoria | KBC/profissional | fonte/página/público/limite | independente |
| **Independente** | inventário/licença/cobertura | pré-condição editorial | Fonte/Unidade | KBC F1 | auditoria documental | agora |
| **Independente** | fixtures/PII/payload estático | sem consumidor | contratos/testes/docs | KBC/Web | testes puros e acessibilidade | agora |

### O que a missão Ayla deve revisar, sem mudança prescrita

1. localizar no fluxo real onde pistas, aprofundamento, recuperação, guardas e
   composição ocorrem em cada canal;
2. provar se R01–R32 já permitem uma pergunta discriminativa única sem conflito;
3. demonstrar se Perfil/memória trazem exceção, apoio, tentativa, correção,
   origem/data/membro e estado “com ajuda” sem ressurreição;
4. executar o corpus banho, não oral, adolescente, acolhimento e falha;
5. atribuir a causa de falha a instrução, contexto, roteamento, guarda, memória,
   fonte ou outro componente — não presumir que é prompt;
6. verificar recuperação por objetivo/paráfrase, alternativas, limites, vazio e
   revisão rastreada;
7. mapear seleção, recusa, pausa, tentativa, parcial, “não funcionou”, resultado
   e avaliação sem inferência;
8. manter G09/G10 bloqueados até prova real isolada e autorização.

Ponto de sincronização: KBC fecha classificação E5/E8 e fixtures; Ayla retorna
evidência G03/G04; só então a arquitetura congela o contrato compartilhado.

## 8. Futuro do Admin e prova operacional

O Admin não precisa de uma tela para cada conceito. A edição pode ter quatro
áreas por unidade/candidata:

1. **Fonte e cobertura:** arquivo, hash, páginas, OCR, elementos não textuais,
   licença e lacunas.
2. **Conhecimento curado:** conteúdo, público, idade, publicação, quando usar,
   não usar e limites.
3. **Caminhos de descoberta:** cartões compactos de barreira, recurso ou
   exceção, com pistas, diferenciadores, mecanismos/adaptações e recuperação.
4. **Casos e prova:** positivo, negativo, inconclusivo, rejeição, fonte
   recuperada/enviada/aplicada e erro rastreável.

Um livro novo pode acrescentar unidades, padrões, mecanismos comunicativos,
affordances narrativas, candidatas e testes sem reconstruir skill/Core. O Admin
compara duplicações/contradições; nunca mescla ou publica automaticamente.

### Estados visíveis

| Indicador | Verde | Amarelo | Vermelho |
|---|---|---|---|
| cobertura documental | páginas/seções/elementos justificados | lacuna conhecida/em revisão | lacuna oculta, extração inválida |
| curadoria | fonte/página/público/limite aprovados | parcial/inconclusiva | contradição ou segurança reprovada |
| recuperação | revisão correta recuperada/enviada | parcial/vazio justificado | fonte errada/retirada/falha |
| descoberta | hipótese permaneceu hipótese e pergunta mudou a decisão | inconclusiva | causa inventada/interrogatório |
| aplicação | claims sustentados e ajuda coerente | parcial | não sustentada/insegura |
| utilização | tentativa/resultado explicitamente relatados | não testou/sem retorno | inferência por clique/silêncio |

### Privacidade e PEND-256

- carregar/navegar no Admin não pode enviar texto a provedor;
- assistência editorial por IA exige ação explícita, prévia do conteúdo enviado,
  minimização, autorização e trilha;
- dados familiares são proibidos no pacote e na assistência editorial;
- mensagem de erro mostra etapa, código, operação, ação possível e detalhe
  técnico separado;
- nenhuma IA do Admin fica verde apenas por retornar sem erro.

## 9. Decisões de Karina e perguntas à coordenação

| ID | Decisão | Recomendação |
|---|---|---|
| D1 | “Inteligência de Descoberta” é conceito interno ou nome de produto? | conceito interno; não menu/skill |
| D2 | E5 permanece candidata própria? | transversal por padrão; experiência só quando reflexão for escolhida |
| D3 | E8 permanece candidata própria? | visão derivada de runs/continuidade; não Candidate por padrão |
| D4 | primeiro lote | E1–E4 para integração; E5–E8 avançam editorialmente em paralelo |
| D5 | pergunta antes da orientação | autorizar quando a resposta muda materialmente a ajuda; segurança/acolhimento vêm primeiro |
| D6 | exemplos de fala | corpus de qualidade, nunca payload de runtime ou banco de scripts |
| D7 | Caderno de Pistas | revisar causalidade, prescrição e rótulos antes de curar/publicar |
| D8 | Manual adulto | autorizar somente curadoria por público; sem transferir exercício adulto a criança |
| D9 | PEND-256 | reconciliar ficha local na fonte oficial antes do desenho do Admin com IA |
| D10 | transparência das hipóteses | mostrar à família explicação humana útil, não lista interna de hipóteses |

Perguntas à coordenação:

1. Quem aprova profissionalmente unidades derivadas do Manual e os limites de
   uso com cuidador/adolescente?
2. A licença permite exportar unidades para Família, Escola, Terapeuta e
   plataformas externas?
3. Qual é a fonte canônica da PEND-256 e em qual missão será reconciliada?
4. O catálogo de candidatas integrará o pacote KBC 1.1 ou será um catálogo
   versionado separado?
5. Qual owner mantém `policySetRef` e `RuntimeCapabilitySnapshot`?
6. A família poderá ver/corrigir o histórico de runs e por quanto tempo ele será
   retido?

## 10. Backlog por dependência, valor e risco

### P0 — antes de contrato compartilhado

1. Karina decide D1–D10, com prioridade para E5/E8.
2. Reconciliar PEND-256 com a fonte oficial e preservar PEND-100/106/252.
3. Fechar revisão/hash imutáveis de `UnidadePortatil` em proposta/fixtures.
4. Reconciliar os três livros, PDFs novos, licença, páginas, OCR e estado real.
5. Transformar os cinco casos em fixtures positivas, negativas e inconclusivas.
6. Reavaliar E1–E8 por valor, risco, evidência e dependência.
7. Aprovar que não haverá novo Core, RAG, skill, memória, entidade ou chamada
   LLM só para descoberta.

### P1 — trabalho editorial e isolado

8. Curar padrões das duas lentes com fonte/página/público/limite.
9. Testar se o modelo compacto cobre os casos sem novo schema.
10. Somente se necessário, propor schema 1.1 com bloco opcional.
11. Criar corpus R30 + descoberta: idade, não oral, adolescente, recusa, crise,
    ausência de evidência e estratégia que falhou.
12. Protótipo inerte do Admin, sem IA automática e sem persistência produtiva.
13. Payloads Web estáticos e acessíveis, sem capacidade fictícia.
14. Medir offline tamanho, tokens, top-k, precisão, custo e p50/p95.

### P2 — integração coordenada

15. KBC entrega catálogo/refs; Ayla devolve evidência G03/G04.
16. Congelar adaptador e projeção seletiva, sem segundo router.
17. Implementar rastro após resolver PEND-106/G04.
18. Implementar Run/RLS/recibos/idempotência após G02/G05/G06.
19. Integrar Web e capacidades reais depois do ownership aprovado.
20. Integrar artefatos somente após semântica de aceite da PEND-252.
21. Provar no pipeline real isolado antes de piloto/publicação.

### Pode avançar em paralelo agora

- inventário, cobertura, licença e reconciliação de fontes;
- fixtures e corpus dos cinco casos;
- reavaliação editorial de E1–E8;
- política de retirada e revisão/hash em exemplos;
- análise de duplicações/contradições;
- protótipo estático do Admin e payload Web;
- testes puros de PII, refs e portabilidade;
- inventário somente leitura de capacidades;
- orçamento de tokens/latência em laboratório.

### Não pode avançar sem sincronização

- Core, recuperador ativo, skills, catálogo runtime ou voz;
- Profile/memória, `ExperienceRun` persistido ou RLS;
- rotas Web autenticadas, Faixa Viva/Caminhos Vivos;
- materiais/combinados oficiais;
- migração, deploy, publicação ou teste com família real.

### Alterações e pendências

- Criada somente esta revisão documental.
- Nenhum código funcional, contrato compartilhado, banco ou deploy alterado.
- Nenhuma `PEND-XXX` criada, atualizada ou concluída.
- PEND-100, PEND-106, PEND-231, PEND-251 e PEND-252 apenas referenciadas.
- PEND-256 permanece referência local não reconciliada neste checkout.
