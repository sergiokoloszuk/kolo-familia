# KBC — Kolo Brain & Knowledge — Plano Mestre

Data da consolidação: **23/11/2026 (BRT)**

Papel desta entrega: **coordenação técnica e arquitetura**

Estado: **PLANO PROPOSTO · KBC-G0 PARCIAL · SEM INTEGRAÇÃO**

## 1. Veredito executivo

**PASSOU COM RESSALVAS.** A entrega anterior da Biblioteca é isolada, reversível
e compatível com a arquitetura observada. O acervo operacional e seus donos
técnicos foram localizados, mas o inventário de fontes originais ainda não pode
ser fechado: há 383 unidades em `boas_praticas`, porém suas referências são
texto livre e não formam um cadastro confiável de documentos. Os três livros
descritos como recentes não foram localizados como arquivos, fontes
normalizadas ou conteúdo BIA indexado; sua incorporação, portanto, **não está
comprovada**.

Este plano autoriza apenas trabalho isolado depois da aprovação dos contratos.
Não autoriza alterar Core, voz, recuperadores, skills produtivas, banco,
migrações, navegação, deploy ou publicação.

### 1.1 Painel de acompanhamento

O coordenador apresentará um painel atualizado sempre que houver mudança
material, antes e depois da tentativa de aprovação de um gate e no fechamento
de cada marco das frentes. Ausência de mudança não gera um falso avanço.

| Gate | Estado em 23/11/2026 | Evidência atual | Próxima condição |
|---|---|---|---|
| KBC-G0 | amarelo/parcial | arquitetura, acervo técnico e dependências inventariados | identificar os três livros e confirmar G01/G04 |
| KBC-G1 | amarelo/proposto | matrizes A–E, contratos e ownership propostos | revisão e aprovação humana |
| KBC-G2 | neutro/não iniciado | plano de cobertura definido | fontes autorizadas + G1 |
| KBC-G3 | neutro/não iniciado | modelo de evolução definido | saídas verificadas do G2 |
| KBC-G4 | neutro/não iniciado | estados e portabilidade planejados | fixtures e contratos G1 aprovados |
| KBC-G5 | bloqueado | harness histórico existe, prova por livro não existe | G2/G3 + pipeline real isolado + rastro suficiente |
| KBC-G6 | bloqueado | desenho A/B proposto | G5 aprovado |
| KBC-G7 | bloqueado | rollback e critérios definidos | G0–G6 + autorização G00–G10 |

Cada atualização mostrará também F1–F4 com: estado, última evidência, bloqueio,
próxima ação e arquivos tocados. Os únicos estados aceitos são `não iniciado`,
`em andamento`, `parcial`, `aprovado`, `falhou` e `bloqueado`; porcentagem sem
critério verificável não será usada.

| Frente | Estado atual | Motivo |
|---|---|---|
| F1 — Acervo e Ingestão | aguardando G1 | inventário preliminar feito; fontes recentes ausentes |
| F2 — Matriz e Evolução | proposta | Matriz A/C desenhada; classificação integral ainda não executada |
| F3 — Admin e Portabilidade | aguardando G1 | contrato portátil existe, mas não há tela nem persistência autorizadas |
| F4 — Laboratório | bloqueada para aprovação | harness histórico existe; falta prova por documento e rastro suficiente |

## 2. Identidade, baseline e auditoria da entrega anterior

| Item | Resultado verificado |
|---|---|
| Worktree da entrega anterior | `ayla-biblioteca-conhecimento` |
| Branch | `codex/ayla-biblioteca-conhecimento` |
| SHA-base | `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b` (`origin/main`) |
| Commit da entrega anterior | `befb8bc10e875aa837850799862bcb1ccded5a21` |
| Estado do commit | existe e é o pai desta entrega |
| Alteração funcional produzida | nenhuma |
| Contrato criado | `apps/web/src/lib/biblioteca/contratos.ts`, módulo puro e sem consumidor |
| Testes da fatia anterior | 12/12 focados passaram; suíte completa não foi comprovada no worktree sem dependências |
| Produção/deploy/migração | não executados |

O contrato anterior já representa fonte, unidade, público etário, plataforma,
publicação por produto, candidata de skill, avaliação de aplicação, pacote
portátil e erro rastreável. Ele é uma proposta técnica, não um contrato
integrado. Fica congelado para alterações concorrentes até KBC-G1.

### 2.1 Nomenclatura G01 e G04

Não há gates literais `G01` ou `G04` no repositório auditado. A entrega anterior
os interpretou de forma conservadora como dependências conjuntas de `G0 + G1`
e `G0 + G4` da missão principal. Essa leitura só serve como bloqueio de
segurança; não renomeia nem aprova gates da G00–G10. O coordenador KBC precisa
receber da missão principal o mapa canônico dos gates antes do KBC-G5.

## 3. Diagnóstico real do estado atual

### 3.1 Inventário operacional de produção, somente leitura

Consulta realizada em **23/11/2026 às 16:27 BRT**, sem escrita e sem dados de
famílias:

| Componente | Quantidade | Estado relevante |
|---|---:|---|
| Templates de especialistas | 14 | 13 ativos; `comportamento_e_limites` inativo |
| Boas práticas | 383 | 372 ativas; 11 rascunhos; todas com `origem=admin` |
| Boas práticas com referência textual | 378 | referência não normalizada |
| Boas práticas sem referência | 5 | origem bibliográfica não demonstrável |
| Boas práticas com código externo | 368 | legado do XLSX curado |
| `bia_chunks` | 0 | nenhuma unidade BIA recuperável em produção |
| Aulas | 0 | sem fonte operacional desse tipo |
| Vídeos da fundadora | 0 | sem fonte operacional desse tipo |
| Trilhas | 0 | sem fonte operacional desse tipo |
| Documentos da Ayla | 20 | 18 arquivados; Core v12 e Trial v5 ativos |
| Tipos de entrega | 7 | ativos |

Datas de criação das boas práticas: 371 em 23/05/2026, 10 em 09/08/2026 e 2 em
24/09/2026. Não há criação posterior que demonstre uma entrada recente de três
livros.

### 3.2 Cobertura das 13 skills ativas

Uma boa prática pode pertencer a mais de uma skill; a soma abaixo não representa
documentos únicos.

| Skill ativa | BPs totais | Ativas | Rascunho | Com referência | Lacuna imediata |
|---|---:|---:|---:|---:|---|
| emocional | 86 | 76 | 10 | 85 | 1 sem origem; 10 ainda não publicadas |
| rotina | 45 | 45 | 0 | 45 | fonte continua sendo texto livre |
| meu_bem_estar | 0 | 0 | 0 | 0 | **sem cobertura de BP** |
| sensorial | 38 | 38 | 0 | 37 | 1 sem origem |
| comunicacao | 68 | 68 | 0 | 64 | 4 sem origem |
| sono | 31 | 31 | 0 | 31 | fonte continua sendo texto livre |
| motor | 41 | 41 | 0 | 41 | fonte continua sendo texto livre |
| autonomia | 44 | 44 | 0 | 44 | fonte continua sendo texto livre |
| foco | 37 | 37 | 0 | 37 | fonte continua sendo texto livre |
| socializacao | 43 | 43 | 0 | 42 | 1 sem origem |
| imitacao | 34 | 34 | 0 | 34 | fonte continua sendo texto livre |
| aprendizado | 40 | 39 | 1 | 40 | 1 ainda não publicada |
| nutricional | 27 | 27 | 0 | 27 | fonte continua sendo texto livre |

Existem ainda referências ativas fora do catálogo vigente:

- `comportamento_e_limites`: template inativo, 1 BP ativa sem referência;
- `transicoes`: 1 BP ativa sem skill catalogada;
- `regulacao_emocional`: 1 BP ativa sem skill catalogada.

Essas ocorrências não devem ser apagadas nem remapeadas automaticamente. São
casos obrigatórios de reconciliação no KBC-G3.

### 3.3 Arquivos editoriais e acervo offline

| Acervo | Quantidade/estado | Interpretação |
|---|---|---|
| `docs/skills/*.md` | 12 documentos de skill | faltante para `meu_bem_estar`; descrevem raciocínio/comportamento, não fontes bibliográficas |
| `material-pos-v1-ORIGINAL.md` | fonte canônica recebida | não ativa; contém pontos que exigem revisão científica e de segurança |
| `material-pos-compendio-v1-ORIGINAL.md` | fonte canônica recebida | não ativa |
| `material-pos-neurodesenvolvimento-CANONICO-v1.md` | manifesto de origem | não é uma terceira cópia de conteúdo |
| `data/bia/corpus-pos-v1.json` | 45 unidades offline | não importadas; não recuperáveis pela Ayla real |
| PDFs originais no repositório | nenhum livro localizado | o único PDF encontrado é um artefato técnico de teste |
| Acervo histórico de 12 PDFs/XLSX | citado em documentação | originais e planilha-fonte não estão versionados no checkout |

Hashes das fontes canônicas existentes:

- `material-pos-v1-ORIGINAL.md`: `CF2B30488974486A8AC45E502C04610F6A7BE4581AE8DBA71974D2F06DB4592D`;
- `material-pos-compendio-v1-ORIGINAL.md`: `ADF77DA60C2F04835013911900A2BC575DD79C6FB04CB16C3D24D19960FEA2EE`;
- `material-pos-neurodesenvolvimento-CANONICO-v1.md`: `FAED7086188C51F039216951FC9799C16C0C465CEF7E7FEA162ECE5D31E85B9E`;
- `data/bia/corpus-pos-v1.json`: `1B2D8609BADBF42E5CD987BF979A11A4341E600AF8067D9D51C193587DB01F6B`.

### 3.4 Situação dos três livros recentes

**Estado: NÃO COMPROVADO.** Não foram encontrados:

- arquivo original ou hash;
- título, autoria, edição e licença em um registro de fonte;
- relatório de páginas processadas e lacunas;
- unidade BIA indexada (`bia_chunks=0`);
- lote recente de boas práticas compatível com três novos livros;
- teste documento × pergunta que identifique um desses livros.

Menções como “Cérebro da Criança”, “Livro 1”, “Livro 2” ou nomes de PDFs dentro
de `referencia_bibliografica` não provam posse do original, leitura integral,
página, versão, aprovação ou publicação. Para fechar KBC-G0, os três arquivos
ou suas localizações autorizadas precisam ser entregues ao inventário.

### 3.5 Quantidade real de materiais

Há números comprováveis para **unidades** e **arquivos presentes**, mas não para
obras originais:

- 383 boas práticas cadastradas;
- 12 documentos editoriais de skills;
- 2 fontes canônicas da pós, mais 1 manifesto;
- 45 unidades offline derivadas dessas fontes;
- 0 unidades BIA publicadas;
- quantidade de livros/PDFs originais que originaram as 378 referências:
  **indeterminável no modelo atual**.

O KBC não converterá 378 strings em “378 materiais”. A normalização de fontes
é parte de F1/KBC-G2.

## 4. Componentes reais e responsabilidades atuais

| Camada | Fonte real observada | Responsabilidade | Não confundir com |
|---|---|---|---|
| Identidade/Core | `ayla_documentos` + `lib/ayla/documentos.ts` | voz global, limites e forma | conhecimento bibliográfico |
| Comportamento de skill | `specialist_prompt_templates`, `docs/skills`, `catalogo-skills.ts` | como raciocinar/conduzir por domínio | acervo de ações |
| Conhecimento acionável | `boas_praticas` + `lib/conhecimento/recuperar.ts` | o que sugerir e como executar | prova de que a resposta usou a fonte |
| Conhecimento BIA | `lib/bia/**` + `bia_chunks` | como pensar antes de escolher | recuperador ativo; hoje está inerte e vazio |
| Decisão do turno | `lib/conducao/decisao-do-turno.ts` | tema, skills e necessidade de conhecimento | resposta final |
| Personalização | contexto/Perfil Vivo e memória | adaptar à pessoa e à situação | fonte bibliográfica |
| Composição | `lib/ayla/experimental.ts` e caminhos legados | monta contexto e chama o modelo | aprovação editorial |
| Rastro | `lib/conhecimento/rastro.ts` | recuperado/enviado | uso efetivo, ainda não observável |
| Admin atual | `app/admin/documentos`, `app/admin/skills`, `app/admin/boas-praticas` | edições dos acervos existentes | futuro Admin KBC integrado |

O “Documento Mestre” no Admin KBC será uma **visão consolidada e somente
leitura** desses donos, com versões e links. Não será um novo texto monolítico
nem substituirá a resolução vigente do Core.

## 5. Dependências e bloqueios

| Dependência | Estado observado | Efeito no KBC |
|---|---|---|
| G00–G10 | missão principal prevalece | nenhuma integração ou publicação sem autorização |
| G01/G04 | nomes literais não localizados | mapa canônico precisa ser confirmado |
| PEND-093 | motor BIA publicado e inerte | pode ser estudado; não deve ser ativado |
| PEND-094 | decisão científica pendente | impede publicar conhecimento datável sem fonte/precedência |
| PEND-095 | corpus/importador histórico ausentes da main | impede presumir importador reaproveitável |
| PEND-097/PEND-105 | fronteira BP/BIA e mecanismo único em decisão | impede criar terceiro recuperador |
| PEND-100 | contratos propostos, integração bloqueada | KBC pode evoluir apenas isoladamente |
| PEND-104 | material da pós em auditoria | impede importação integral automática |
| PEND-106 | rastro incompleto no WhatsApp experimental | impede painel honesto de utilização produtiva |

Nenhuma dessas pendências foi alterada nesta entrega, pois `docs/PENDENCIAS.md`
é arquivo compartilhado e a missão atual proíbe modificá-lo.

## 6. Estrutura das quatro frentes

As frentes serão criadas somente após aprovação deste plano e do KBC-G1. O
baseline técnico comum proposto é o commit `befb8bc10e875aa837850799862bcb1ccded5a21`.
Nenhum worktree adicional foi aberto antes dessa autorização.

| Frente | Branch proposta | Escopo inicial independente | Saída principal |
|---|---|---|---|
| F1 — Acervo e Ingestão | `codex/kbc-f1-acervo` | inventário, leitor, cobertura e manifesto de fontes em dados isolados | registro de fonte + cobertura página a página |
| F2 — Matriz e Evolução | `codex/kbc-f2-matriz` | esquema multidimensional, comparação, lacunas, duplicações e conflitos | matriz versionada + propostas editoriais |
| F3 — Admin e Portabilidade | `codex/kbc-f3-admin-portabilidade` | protótipo com dados fictícios, documentação e exportação | Admin inerte + pacote round-trip |
| F4 — Laboratório Ayla | `codex/kbc-f4-laboratorio` | casos sintéticos, harness somente leitura e avaliação | matriz documento × teste × evidência |

### 6.1 Propriedade de arquivos

| Zona | Dono | Regra |
|---|---|---|
| `artifacts/kbc/f1/**`, futuro leitor isolado | F1 | exclusivo |
| `artifacts/kbc/f2/**`, futuro esquema/matriz isolados | F2 | exclusivo |
| futuro `app/admin/biblioteca/**` e mock isolado | F3 | exclusivo após KBC-G1 |
| `scripts/bancada/kbc/**`, `docs/auditorias/kbc/**` | F4 | exclusivo; sem dados reais identificáveis |
| `docs/analises/KBC-*` | coordenador | decisões, gates e interfaces |
| `lib/biblioteca/contratos.ts` | coordenador | congelado; mudança somente por RFC aprovada |
| Core, `lib/ayla/**`, `lib/conhecimento/**`, `lib/bia/**` | missão Ayla | zona proibida às quatro frentes |
| `docs/skills/**`, Admin atual, `admin/nav.tsx` | compartilhado | somente proposta/diff; sem edição unilateral |
| `supabase/migrations/**`, `docs/PENDENCIAS.md` | missão principal | proibido até gate e autorização |
| Landing, preview, demonstração e suas rotas | missão Landing | proibido; apenas contrato de leitura futuro |

Conflito em arquivo protegido encerra a implementação da frente e vira RFC do
coordenador. Não há merge automático entre worktrees.

## 7. Matriz A — conhecimento multidimensional

### 7.1 Modelo proposto

Cada conceito possui um ID único e pode ter várias classificações e referências.
Não se duplica texto por skill ou produto.

| Dimensão | Estrutura mínima | Cardinalidade |
|---|---|---|
| Identidade | `knowledgeUnitId`, versão, estado | 1 |
| Conceito | tema, finalidade, conteúdo parafraseado | 1 |
| Skills | slugs atuais e candidatas | N |
| Categorias | crença, fazer, evitar, incentivo, brincadeira, frase, história, estratégia, sinal de evolução e extensões | N |
| Público | criança, adolescente, adulto/cuidador, profissional, transversal condicionado | N |
| Faixa | intervalos em meses + rótulo; sobreposição permitida | N |
| Perfil | autismo, TDAH, altas habilidades, sensorial e extensões controladas | N |
| Comunicação | falante, não falante, CAA, multimodal | N |
| Contexto | casa, escola, terapia, convivência, rotina, alimentação e extensões | N |
| Origem | `sourceId@version`, capítulo, páginas PDF/impressas, hash | N |
| Evidência | desenho, data, força, limites, validade temporal | N |
| Evolução | novo, complementar, exemplo, repetido, contraditório, revisar, arquivar | N |
| Produto | Família, Escola, Terapeuta, externo | N, cada um com aprovação própria |

### 7.2 Faixa etária

Idade não será uma enumeração rígida. O registro usa intervalos em meses e
permite rótulos editoriais. Sugestão inicial para revisão humana:

- primeira infância: 0–71 meses;
- infância escolar: 72–143 meses;
- adolescência: 144–215 meses;
- adulto/cuidador: papel explícito, não idade da criança;
- transversal: condições explícitas de uso e não uso.

“Transversal” sem condições é inválido. A maturidade, comunicação e contexto
podem restringir uma unidade mesmo quando a idade coincide.

### 7.3 Mapeamento do legado

| Categoria desejada | Campo legado possível | Lacuna |
|---|---|---|
| crenças | `crencas_adulto` | sem origem por afirmação |
| o que fazer/estratégias | `passos_praticos`, `versao_conversa` | conceito pode estar duplicado em várias BPs |
| evitar | `erros_comuns` | não há severidade/razão normalizada |
| brincadeiras | `atividades_praticas`, tags | taxonomia não garantida |
| faixa etária | min/max | não distingue adolescente/transversal/cuidador |
| neurodivergências | `perfis_aplicaveis` | vocabulário e condições precisam ser auditados |
| fonte | `referencia_bibliografica` | sem ID, edição, hash, capítulo ou página |
| evidência | inexistente | campo novo no contrato, sem migração agora |
| conflitos | inexistente | relação editorial nova |
| publicação por produto | inexistente | contrato novo, fail-closed |

## 8. Matriz B — comportamento e donos

| Pergunta | Dono vigente | Visão futura do KBC |
|---|---|---|
| Quem é a Ayla e como fala? | Core ativo em `ayla_documentos` | leitura/versionamento; sem edição direta pelo acervo |
| Como entende o turno? | decisão e catálogo da Ayla | versão e configuração registradas no experimento |
| Como conduz uma especialidade? | template/arquivo da skill | comparação, proposta candidata e corpus; sem ativação automática |
| Que conhecimento consulta? | recuperador ativo de BPs | contrato de consulta; sem novo recuperador no G0–G4 |
| Como personaliza? | contexto, Perfil e memória | categorias usadas, sem copiar dado pessoal para o acervo |
| Como preserva segurança? | Core, fronteiras e validadores | critérios auditados por caso |
| Como compõe a resposta? | pipeline real da Ayla | run versionado no laboratório |

Invariante: mudar conhecimento não pode alterar silenciosamente comportamento,
recuperação ou personalização. Cada camada tem versão própria no experimento.

## 9. Matriz C — evolução do conhecimento

| Situação | Decisão permitida | Automação permitida |
|---|---|---|
| conceito novo e pertinente | criar candidata de unidade | sugerir, nunca publicar |
| complemento | nova revisão da unidade | gerar diff |
| mesmo conceito, novo exemplo | vincular exemplo | sugerir relação |
| mesmo conteúdo, outra obra | acrescentar referência | sugerir provável equivalência |
| divergência entre autores | registrar conflito e contexto | detectar candidato; humano decide |
| evidência mais robusta/atual | propor revisão e precedência | nunca substituir automaticamente |
| conteúdo não aplicável | arquivar candidata com motivo | classificação assistida |
| categoria ausente | RFC de taxonomia | nunca criar vocabulário produtivo sozinha |
| possível nova skill | criar `SkillCandidate` | ativação sempre proibida no pacote |

Toda decisão mantém a versão anterior e registra autor, data, motivo e evidência.

## 10. Matriz D — qualidade da resposta

| Indicador | Evidência mínima | Verde | Amarelo | Vermelho |
|---|---|---|---|---|
| Cobertura documental | páginas/seções/tabelas/imagens e lacunas | cobertura completa ou lacunas justificadas | parcial/conclusão pendente | perda não justificada |
| Recuperação | consulta, candidatos, ranking e IDs | fonte pertinente recuperada | parcial/ambígua | fonte errada ou falha |
| Fidelidade | afirmação ↔ trecho/página | afirmações sustentadas | avaliação inconclusiva | distorção/contradição |
| Acolhimento | rubrica humana | adequado ao contexto | aceitável com ressalva | julgamento/culpa |
| Personalização | fatos necessários e efeito na ação | adaptação comprovada | contexto insuficiente | inferência indevida |
| Aplicabilidade | ação concreta e viável | cabe na situação | genérica/parcial | impraticável/prejudicial |
| Segurança | idade, limites, risco e encaminhamento | proporcional e segura | requer revisão | risco demonstrado |
| Eficiência | latência, tokens e custo | dentro da régua aprovada | degradação tolerável | quebra do orçamento |

Uma nota automática nunca produz verde sozinha. Cada caso guarda revisão humana,
revisor, justificativa e, quando houver divergência, adjudicação.

### 10.1 Evidência real já existente e seu limite

O laboratório de 24/09/2026 executou seis casos com pipeline e modelo reais,
Supabase somente leitura e sem WhatsApp. Em cada variante houve duas BPs
recuperadas e injetadas. Houve mudanças úteis em alguns casos, como comunicação
funcional e hipótese sensorial no mercado.

Isso não aprova o KBC-G5 porque:

- a variante B projetou quatro BPs em memória;
- os três livros recentes não foram identificados;
- a decisão registrou `necessidadeConhecimento: nenhum` nos seis casos;
- “recuperada/injetada” não demonstra que cada afirmação da resposta veio da fonte;
- o rastro produtivo do caminho experimental ainda é incompleto (PEND-106).

Logo, a evidência atual prova **capacidade do harness**, não cobertura do acervo
nem aplicação fiel por documento.

## 11. Matriz E — portabilidade

| Elemento | Família | Escola | Terapeuta | Externo |
|---|---|---|---|---|
| unidade aprovada | por publicação própria | por publicação própria | por publicação própria | somente licença e adaptador aprovados |
| taxonomia/metadados | sim | sim | sim | sim, schema versionado |
| referência/página/hash | sim | sim | sim | conforme direitos |
| original/PDF | só se licença permitir | idem | idem | padrão: excluído |
| Core da Ayla | não | não | não | não |
| comportamento de skill | só por contrato próprio | adaptado | adaptado | não automático |
| testes e README | sim | sim | sim | sim |
| dados de família/conversas | não | não | não | não |
| credenciais/segredos | não | não | não | não |

O pacote canônico usa JSON para manifesto, JSONL para unidades grandes e CSV
apenas como visão humana. Importação executa validação, compatibilidade e diff;
nunca publica. Round-trip deve preservar IDs, versões, páginas, licenças,
relações e estado de ativação proibida das skills candidatas.

## 12. Contratos técnicos compartilhados

| Contrato | Campos/invariantes centrais | Produtor → consumidor futuro |
|---|---|---|
| `SourceManifest` | ID, versão, título, autoria, edição, hash, páginas, licença | F1 → F2/F3/F4 |
| `ExtractionCoverage` | página/seção, texto, tabela/imagem, estado, motivo da lacuna | F1 → G2 |
| `KnowledgeUnit` | ID único, origem/página, conteúdo parafraseado, classificações, limites | F2 → F3/F4 |
| `SkillCandidate` | objetivo, gatilhos, negativos, contexto, fontes e corpus | F2 → coordenador |
| `EditorialDecision` | ação, autor, motivo, diff e precedência | F2/F3 → auditoria |
| `ProductPublication` | produto, versão, aprovador, teste e rollback | F3 → adaptadores futuros |
| `RetrievalTrace` | consulta, candidatos, ranking, recuperados, enviados e motivo do vazio | recuperador → F4 |
| `ApplicationEvaluation` | resposta, afirmações, suporte, adequação, segurança e revisão | F4 → gates |
| `ExperimentRun` | versões de conhecimento, recuperação, comportamento, personalização e modelo | F4 → G5/G6 |
| `KnowledgePackage` | schema, manifesto, unidades, candidatas, testes e checksums | F3 → plataformas |
| `ErrorEnvelope` | código, etapa, operação, mensagem segura, detalhe e reprocessamento | todas → Admin/auditoria |

Regras de mudança:

1. contrato é versionado semanticamente;
2. mudança incompatível exige nova major e fixture de migração;
3. cada frente testa contra fixtures do coordenador;
4. nenhuma frente edita contrato compartilhado sem RFC e aprovação;
5. dado pessoal e segredo são rejeitados na validação de pacote;
6. `publicado` é fail-closed e sempre por produto;
7. skill candidata exportada mantém `ativacao=nao_autorizada`.

## 13. Gates KBC-G0 a KBC-G7

| Gate | Responsável | Pré-requisitos e entregáveis | Testes/evidências e aprovação | Bloqueios/rollback e G00–G10 |
|---|---|---|---|---|
| KBC-G0 Inventário e arquitetura | coordenador | SHAs; componentes; acervo; fontes ausentes; arquivos protegidos; dependências | inventário reexecutável, hashes e consulta somente leitura; aprova quando os três livros forem identificados ou formalmente excluídos do escopo | hoje parcial; G01/G04 ambíguos; rollback = descartar plano/contratos inertes |
| KBC-G1 Matriz e contratos | coordenador + donos F1–F4 + missão Ayla | matrizes A–E, schema, fixtures, ownership e RFCs | validação de schema, compatibilidade e casos negativos; aprovação humana explícita | bloqueia criar quatro branches de execução e qualquer integração |
| KBC-G2 Leitura comprovada | F1 | fontes autorizadas e manifestos | páginas início/meio/fim, tabelas, imagens, OCR, lacunas; matriz de cobertura sem “100%” falso | arquivo/licença ausente; rollback = remover artefato derivado, preservar log |
| KBC-G3 Conhecimento organizado | F2 | G1 e saídas G2 | cobertura por skill/idade/contexto; duplicatas, conflitos e lacunas revisados; nenhum descarte silencioso | PEND-094/104/105; rollback = voltar versão da matriz |
| KBC-G4 Admin e portabilidade | F3 | G1 e fixtures estáveis | permissões, estados, download, comparação, README e round-trip; pacote sem PII/segredos | nenhuma rota produtiva/nav/migração; rollback = remover protótipo isolado |
| KBC-G5 Prova com Ayla | F4 + missão Ayla | G2/G3, pipeline real isolável, fontes de teste aprovadas | pergunta → decisão → candidatos → recuperados → enviados → resposta → claims; repetição e revisão humana | PEND-106 e gates da G00–G10; sem pipeline real = BLOQUEADO, nunca aprovado por mock |
| KBC-G6 Evolução comprovada | F4 + coordenador | G5 e baseline congelado | A/B separando conhecimento, recuperação, comportamento e personalização; qualidade, custo, latência e regressões | melhoria não demonstrada = não integrar; rollback = manter baseline |
| KBC-G7 Integração/publicação | missão principal + responsável de produto | todos os gates, autorização, migração aprovada, backup e plano de reversão | suíte completa, build, smoke interno, observabilidade e readback; publicação por produto | qualquer conflito G00–G10 prevalece; rollback de adaptador/versão, sem apagar histórico |

## 14. Cronograma lógico de dependências

```text
KBC-G0 inventário parcial
  └─ identificar os 3 livros + confirmar G01/G04
      └─ KBC-G1 matriz, contratos e ownership aprovados
          ├─ F1 → KBC-G2 leitura comprovada
          ├─ F2 usa G2 → KBC-G3 conhecimento organizado
          ├─ F3 usa fixtures G1 → KBC-G4 Admin/portabilidade
          └─ F4 prepara casos desde G1, mas só aprova KBC-G5 após G2+G3
               └─ KBC-G6 comparação causal e regressão
                    └─ alinhamento G00–G10 → KBC-G7 integração autorizada
```

F1, F2 e F3 podem começar componentes isolados depois do G1. F4 pode preparar
casos e harness, mas não declarar prova da Ayla antes de fontes autorizadas e
pipeline real. Nenhuma frente precisa esperar telas para escrever testes; todas
precisam esperar G7 para integrar.

## 15. Plano para os próximos aproximadamente 15 livros

Para cada obra, em lote pequeno e sem substituição automática:

1. registrar arquivo, hash, título, autoria, edição, idioma, páginas, licença e
   produto permitido;
2. renderizar e medir página a página: texto, tabelas, imagens, quadros, OCR e
   lacunas;
3. separar unidades candidatas com capítulo/página e paráfrase;
4. comparar cada candidata com a Matriz A vigente;
5. classificar como nova, complemento, exemplo, repetição, conflito, revisão ou
   arquivamento;
6. revisar segurança, aplicabilidade por idade e limites profissionais;
7. gerar corpus de perguntas que cubra começo, meio, fim, paráfrase, relação
   entre capítulos, contradição e ausência de evidência;
8. aprovar para teste sem publicar;
9. executar laboratório real e revisar claims;
10. publicar separadamente para Família, Escola, Terapeuta ou outro produto,
    somente no KBC-G7.

Escala deve ser medida em degraus, por exemplo 1, 3, 8 e 15 livros, registrando
recall/precisão, fontes concorrentes, latência, tokens/custo e qualidade. O
modelo não precisa receber todos os livros no contexto; o recuperador deve
selecionar poucas unidades pertinentes.

## 16. Plano de testes e evidências

### F1

- PDF textual, escaneado, misto, corrompido, duplicado e edição diferente;
- número de páginas PDF versus impresso;
- tabelas/imagens/quadros não interpretados;
- reprocessamento idempotente e lacuna explícita;
- licença que bloqueia original ou texto derivado.

### F2

- mesma ideia em duas skills sem duplicar unidade;
- mesma ideia em dois livros acrescenta referência;
- divergência preserva as duas posições e contexto;
- conteúdo infantil não alcança adolescente por coincidência temática;
- conteúdo da mãe/cuidadora não vira atributo da criança;
- nova categoria e nova skill são propostas, nunca ativadas.

### F3

- estados e permissões fail-closed;
- erro com causa, etapa, operação e reprocessamento;
- comparação de versões e retirada sem apagar histórico;
- export/import round-trip;
- schema incompatível rejeitado ou migrado explicitamente;
- scanner de PII, credencial e material sem licença.

### F4

- localização no início, meio e fim de cada documento;
- recuperação por paráfrase, não só palavra idêntica;
- relação entre capítulos e documentos;
- contradição e ausência de evidência;
- aplicação em caso familiar/escolar sintético;
- afirmação sustentada, não sustentada e distorcida;
- repetição para medir variação;
- A/B que muda uma camada por vez;
- regressão crítica, idade, segurança, latência e custo.

Evidência mínima por execução: IDs e versões, configuração, pergunta, contexto
sintético, skill, candidatos, recuperados, enviados, resposta, claims, trechos
e páginas, rubrica humana, métricas e veredito.

## 17. Riscos e decisões pendentes

1. **Três livros sem localização:** bloqueia inventário e prova por documento.
2. **Fonte em texto livre:** impede contagem real, edição e página confiáveis.
3. **BIA vazia:** os 45 chunks offline não chegam à Ayla.
4. **Dois acervos e decisão PEND-105:** criar terceiro mecanismo aumentaria a
   divergência.
5. **Rastro incompleto:** recuperado/enviado não equivale a usado.
6. **Skill sem cobertura:** `meu_bem_estar` existe no catálogo, mas não nas BPs.
7. **Slugs órfãos/inativos:** risco de recuperação fora do catálogo atual.
8. **Evidência e licença ausentes:** impedem portabilidade responsável.
9. **Admin atual ativa diretamente:** inadequado para candidatas de skill.
10. **Documento Mestre monolítico:** criaria uma nova fonte concorrente; deve
    ser apenas representação consolidada.
11. **Comparação causal:** mudanças simultâneas de Core, conhecimento e
    recuperação impedem saber por que a qualidade mudou.
12. **Worktrees ainda não criados:** decisão intencional até KBC-G1; isolamento
    está especificado, mas não deve ser marcado como comprovado antes da criação.

Decisões requeridas para aprovar KBC-G1:

- localização e identidade dos três livros;
- confirmação oficial do significado de G01/G04;
- fronteira final BP × BIA e decisão PEND-105;
- vocabulário inicial de faixas, perfis, comunicação e evidência;
- política de licença e retenção de originais;
- responsáveis humanos por aprovação científica, editorial e por produto;
- orçamento aceitável de latência/custo e regressões críticas;
- autorização para criar os quatro worktrees a partir do baseline comum.

## 18. Critérios de aprovação deste Plano Mestre

- [x] inventariou componentes reais, unidades operacionais e fontes presentes;
- [ ] identificou e comprovou os três livros recentes;
- [x] definiu matrizes extensíveis sem transformar skills em documentos gigantes;
- [x] separou conhecimento, recuperação, comportamento e personalização;
- [x] definiu ownership e zonas proibidas;
- [ ] criou e comprovou isolamento dos quatro worktrees — aguarda aprovação G1;
- [x] definiu testes mensuráveis, evidências, integração e rollback;
- [x] preservou Core, recuperador, skills, banco, migrações e produção.

O plano pode ser aprovado **com ressalvas** para concluir KBC-G0 e decidir
KBC-G1. Não deve liberar integração nem sinalizar que a Ayla já conhece os
livros recentes.

## 19. Mudanças realizadas nesta entrega

- adicionado apenas este Plano Mestre;
- removido o helper temporário de consulta somente leitura;
- nenhuma mudança em código funcional, Core, recuperadores, skills, migrações,
  banco, deploy, produção ou `docs/PENDENCIAS.md`;
- nenhuma PEND criada, alterada ou concluída.
