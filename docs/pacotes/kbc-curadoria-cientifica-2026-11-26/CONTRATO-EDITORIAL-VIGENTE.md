# Contrato editorial vigente para a curadoria

## 1. Fonte de verdade e limite deste documento

A fonte de verdade técnica é
`apps/web/src/lib/biblioteca/contratos.ts`, schema
`kolo.knowledge-package@1.0.0`. Este documento apenas traduz o contrato para o
trabalho editorial. Se houver divergência, prevalece o TypeScript.

O módulo é puro e, no estado auditado, ainda não é importado pelo Admin, pela
Ayla, pelo recuperador ou pela Web. Portanto, “válido no contrato” não significa
“integrado”.

## 2. Entidades reais

### 2.1 `FontePortatil`

| Campo | Obrigatório | Regra editorial |
|---|---|---|
| `id` | sim | estável, 3–128 caracteres, minúsculas/dígitos e `._:-`; identifica a obra, não o arquivo temporário |
| `versao` | sim | revisão da fonte/exemplar; mudar quando o conteúdo-fonte mudar |
| `titulo` | sim | título bibliográfico verificado |
| `autoria` | sim | lista de autores/responsáveis |
| `edicao` | não | registrar edição/ano/ISBN quando disponível |
| `idioma` | sim | idioma do exemplar efetivamente lido |
| `sha256` | sim | 64 caracteres hexadecimais do arquivo auditado |
| `paginasPdf` | sim | inteiro maior que zero; não confundir com página impressa |
| `licenca` | sim | nome, permissão de exportar unidades, permissão de exportar original e observação |

Uma fonte recebida não está automaticamente lida, extraída, aprovada ou
publicada. `EstadoProcessamento` é separado: `recebido`, `validando`,
`extraindo`, `extraido`, `falhou`.

### 2.2 `UnidadePortatil`

| Campo | Obrigatório | Regra editorial |
|---|---|---|
| `id` | sim | estável; não reutilizar P01–P05 como ID definitivo |
| `fonteId`, `fonteVersao` | sim | devem apontar para a fonte exata presente no mesmo pacote |
| `paginasPdf` | sim | lista não vazia e rastreável |
| `paginasImpressas` | não | strings, pois podem incluir romanos, intervalos ou rótulos |
| `tema` | sim | assunto principal em linguagem editorial |
| `finalidade` | sim | capacidade que o conhecimento muda |
| `destinoEditorial` | sim | um dos quatro valores abaixo |
| `plataformasAlvo` | sim | pelo menos uma; intenção, não autorização de publicação |
| `publicacoes` | sim | estados independentes por produto |
| `aplicabilidadeEtaria` | sim | criança, adolescente, transversal ou cuidador, com faixa/condições |
| `skillsExistentes` | sim | slugs reais; lista pode ser vazia somente com justificativa editorial |
| `skillCandidataIds` | sim | candidatos relacionados; exportar nunca ativa skill |
| `publico` | sim | quem pode se beneficiar, sem descrever pessoa real |
| `quandoConsultar` | sim | sinal/contexto que torna a unidade pertinente |
| `quandoNaoAplicar` | sim | contraste, contraindicação ou ausência de evidência |
| `conteudoParafraseado` | sim | núcleo útil; sem reprodução extensa da obra |
| `oQueEvitar` | sim | erros, extrapolações e ações inadequadas |
| `limitesProfissionais` | sim | encaminhamento, escopo e segurança |
| `estadoEditorial` | sim | um dos oito estados abaixo |

Valores de `destinoEditorial`:

- `enriquecer_skill_existente`;
- `propor_nova_skill`;
- `somente_referencia`;
- `rejeitar`.

Valores de `estadoEditorial`:

`recebido` → `em_leitura` → `em_revisao` → `aprovado_para_teste` → `testado`
→ `publicado` → `validado_no_produto`; `retirado` é um estado explícito e não
apaga o histórico.

### 2.3 Público e faixa etária

`AplicabilidadeEtaria` permite:

- `crianca`: ao menos `minMeses`, `maxMeses` ou `rotulo`;
- `adolescente`: a mesma regra;
- `transversal`: `condicoes` não vazias;
- `adulto_cuidador`: `papeis` não vazios.

Faixa etária não deve ser inferida apenas do público geral de um livro. Deve
descrever a unidade e suas condições. Conteúdo de adulto cuidador não deve ser
anexado ao perfil da criança.

### 2.4 Produtos e publicação

`PlataformaAlvo` aceita Kolo `familia`, `escola`, `terapeuta` ou plataforma
`externa` com ID próprio. Cada `PublicacaoProduto` registra plataforma, versão e
estado `nao_publicado`, `aprovado_para_publicar`, `publicado` ou `retirado`.

Publicação é fail-closed. O avaliador real bloqueia quando faltar: fonte
extraída, páginas, aplicabilidade, curadoria testada, aprovação humana, teste de
conteúdo, plataforma alvo ou revisão de candidata de skill. Publicação exige
`aprovadoPor` e `aprovadoEm` rastreáveis.

### 2.5 `PacoteBiblioteca`

Contém `schema`, `schemaVersion`, `pacoteId`, `exportadoEm`, `fontes`, `unidades`
e `skillsCandidatas`. O validador rejeita IDs duplicados, fonte/versão ausente,
licença incompatível, publicação fora do alvo e chaves proibidas como PDF,
dados de família, conversas, mensagens, telefone, e-mail e credenciais.

Não há hoje campo funcional de `ExperienceCandidate` dentro do pacote 1.0.
Experiências E1–E8 e seus contratos continuam propostas documentais.

## 3. Relações editoriais

```text
FontePortatil@versao
  └─ UnidadePortatil (uma fonte primária no schema 1.0)
       ├─ skillsExistentes[]
       ├─ skillCandidataIds[]
       ├─ plataformasAlvo[]
       └─ publicacoes[] por produto

UnidadePortatil + outras unidades
  └─ podem fundamentar uma ExperienceCandidate proposta
       └─ uma ExperienceRun futura pertence ao Produto, nunca à Biblioteca
```

O contrato 1.0 permite uma fonte principal por unidade. A necessidade editorial
de uma unidade acumular contribuições de múltiplos livros ainda não tem relação
formal no schema. Até uma RFC coordenada, não comprimir várias fontes em
`fonteId`, não concatenar IDs e não fabricar uma fonte sintética. A curadoria
deve devolver uma matriz externa “unidade existente × contribuição da fonte” e
manter cada recorte rastreável.

## 4. Qualidade científica

Antes de recomendar publicação, a revisão humana deve responder:

1. A população, contexto, idade e objetivo da fonte são compatíveis?
2. O texto distingue observação, interpretação, hipótese, mecanismo e
   recomendação?
3. A afirmação é sustentada pela página citada e preserva as condições da
   fonte?
4. Há convergência, tensão ou contradição com o acervo já ativo?
5. O mecanismo muda uma capacidade da Ayla ou apenas repete outra bibliografia?
6. Há risco de diagnóstico, causalidade indevida, regra universal, culpa do
   cuidador ou transposição adulto→criança?
7. Limites, alternativas, critérios de acompanhamento e encaminhamento estão
   explícitos?
8. Direitos autorais permitem derivar e exportar a unidade?

Classificação editorial de evidência a registrar na planilha/ficha de revisão,
enquanto não existir campo no schema:

- **consenso/diretriz:** recomendação de entidade profissional identificável;
- **revisão sistemática/meta-análise:** síntese com método explícito;
- **estudo primário:** desenho, população e limites identificados;
- **modelo teórico/mecanismo proposto:** útil para hipótese, não para certeza;
- **prática clínica/consenso de especialistas:** experiência profissional,
  generalização limitada;
- **material pedagógico/editorial:** explicação ou exercício, sem inferir nível
  de evidência superior;
- **relato/exemplo:** ilustra, não prova efeito;
- **incerta/não verificada:** bloqueia afirmação forte e publicação.

Essa classificação **não é campo oficial de `UnidadePortatil`**. É uma lacuna
do contrato 1.0 e deve virar RFC separada, junto com proveniência por afirmação.

## 5. Duplicação, enriquecimento e desmembramento

Comparar nesta ordem:

1. mesma situação e mesmo mecanismo;
2. mesma pergunta discriminativa;
3. mesma mudança de estratégia;
4. mesmas condições de aplicação e de não aplicação;
5. mesmos observáveis de acompanhamento;
6. somente então título, tags e palavras.

Decisões:

- **preservar:** fonte nova não muda nenhuma capacidade;
- **enriquecer:** reforça/limita uma unidade existente e acrescenta proveniência;
- **fundir:** duas unidades editoriais descrevem o mesmo mecanismo e a fusão
  reduz ambiguidade sem apagar fontes;
- **desmembrar:** uma ficha reúne mecanismos que recuperam em situações
  diferentes ou têm riscos distintos;
- **criar:** não há equivalente e a unidade muda uma capacidade testável;
- **rejeitar:** fonte, licença, segurança ou ganho não sustentam incorporação.

Uma nova edição ou nova fonte não cria automaticamente nova unidade. Nova
revisão de conteúdo não deve sobrescrever silenciosamente a versão usada em
uma resposta histórica.

## 6. Princípios transversais

Os princípios abaixo orientam a composição; não devem ser repetidos como
“conhecimento novo” em todas as unidades:

| Princípio | Dono predominante | Quando a Biblioteca participa |
|---|---|---|
| compreender antes de transformar | Core/comportamento + DNA de especialistas | unidade traz pergunta/mecanismo específico |
| observar antes de interpretar | Core/diretrizes + recuperador | unidade define contraste e observável próprio |
| reconhecer potencialidades | comportamento/skills | fonte sustenta habilidade concreta a reconhecer |
| respeitar singularidade | Core/limites | unidade define para quem e quando não aplicar |
| explorar perspectivas alternativas | condução/skills | unidade oferece hipóteses que mudam próxima pergunta |
| respeitar escolhas e recusas | Core/segurança/Produto | conhecimento explica apoio sem coerção |
| acompanhar experiências e resultados | Produto/continuidade | unidade fornece observáveis e critérios |
| considerar capacidade do adulto | comportamento + `meu_bem_estar` + Produto | conhecimento específico muda plano e preserva limites |

## 7. Exemplo completo com unidade real

O exemplo abaixo é uma leitura editorial da BP real da migração 0089; não é um
objeto `UnidadePortatil` pronto para importação, porque a fonte ainda não está
normalizada como `FontePortatil` e a licença não foi comprovada.

| Campo | Valor auditado/proposto |
|---|---|
| ID operacional existente | `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` |
| versão operacional | `2` |
| título | Não quer fazer: distinguir compreender, começar, sustentar e pré-requisito |
| fonte declarada | Base da Pós canônica, via migração 0089; falta `FontePortatil@versao` |
| finalidade | localizar a primeira barreira antes de atribuir oposição, preguiça ou falta de foco |
| quando consultar | recusa ampla de atividade/tarefa sem ponto de travamento localizado |
| quando não aplicar | risco imediato; recusa/consentimento que deva ser respeitado; barreira já conhecida que exija outro apoio |
| conteúdo parafraseado | reduzir e tornar visível apenas o primeiro passo; observar entrada, permanência e execução; usar o efeito para escolher o próximo apoio |
| evitar | despejar hipóteses; concluir preguiça/oposição; investigar longamente sem ajuda reversível |
| skills | `foco`, `aprendizado`, `comunicacao`, `emocional`, `autonomia` |
| faixa operacional | 1–18 anos no legado; precisa tradução cuidadosa para meses/condições no contrato portátil |
| estado editorial portátil | não atribuído; migração ativa não equivale a ciclo KBC completo |
| recomendação para P03 | enriquecer esta unidade; não criar duplicata |

Esse exemplo demonstra relação multi-skill: uma única unidade pode ajudar a
selecionar compreensão, início, sustentação, comunicação, regulação ou
autonomia. A recuperação deve escolher a unidade pelo relato e pelos contrastes,
sem enviar cinco skills completas ao modelo.

## 8. Lacunas formais do contrato 1.0

Registrar, sem implementar nesta missão:

- `unitRevision` e `contentHash` imutáveis por unidade;
- contribuição de múltiplas fontes para uma mesma unidade;
- proveniência e classificação de evidência por afirmação;
- relacionamento formal unidade↔experiência;
- divergências científicas e decisão editorial estruturadas;
- histórico de revisão/aprovação além do estado final;
- manifesto/checksum de exportação e teste de round-trip;
- estados distintos de cobertura documental e extração por página.

