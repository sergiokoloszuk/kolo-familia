# Biblioteca de Conhecimento da Ayla — inventário, contratos e plano G0

Data: **23/11/2026 (BRT)**

Estado: **INVENTÁRIO CONCLUÍDO · CONTRATOS INDEPENDENTES IMPLEMENTADOS · INTEGRAÇÃO BLOQUEADA**

Worktree: `ayla-biblioteca-conhecimento`

Branch: `codex/ayla-biblioteca-conhecimento`

SHA-base: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b` (`origin/main`)

## 1. Escopo desta entrega

Esta entrega faz somente o que pode permanecer inerte e isolado:

- inventaria a BIA, o recuperador ativo, o rastro, o Admin de Documentos e o
  Admin de Skills;
- reconcilia as dependências de PEND-100 com o código existente;
- propõe contratos de integração sem alterar Core, prompts, recuperadores,
  catálogo ativo, banco ou navegação;
- define estados do Admin, erros rastreáveis, gates de publicação, avaliação
  de uso e formato portátil;
- implementa um módulo TypeScript puro, sem consumidor no produto, com testes
  de contrato.

Não faz upload real, não cria rota, não aplica migração, não publica conteúdo,
não ativa skill, não consulta família real e não muda nenhuma resposta da Ayla.

## 2. Leitura da nomenclatura G01/G04

A busca literal no repositório não encontrou gates chamados `G01` ou `G04`.
O plano da missão principal disponível no checkout contaminado usa `G0`, `G1`
e `G4`:

- `G0`: baseline, cobertura, população, privacidade e configuração;
- `G1`: desenho e régua editorial com exemplos e negativos;
- `G4`: teste integrado, revisão humana e destinos prometidos no canal interno.

Até confirmação da missão principal, esta frente interpreta `G01` como a
dependência conjunta de **G0 + G1** e `G04` como a dependência de **G0 + G4**.
Essa interpretação serve para impedir integração prematura; não renomeia gates
nem declara qualquer um aprovado.

## 3. Baseline e inventário técnico

### 3.1 BIA — existe e está inerte

- Tabela: `public.bia_chunks`, criada pela migração `0071_bia.sql`.
- Motor: `apps/web/src/lib/bia/` contém tipos, filtros duros, ranking lexical,
  cotas, orçamento de contexto, conflitos, desabafo e contexto da Ayla.
- A flag é fail-closed, mas o ponto de entrada `carregarBlocoBia` não possui
  chamador funcional no SHA-base.
- A BIA não está conectada ao `experimental.ts`, ao `orchestrator.ts`, à Web ou
  ao prompt ativo.
- O desenho original distingue `bia_chunks` (como pensar) de `boas_praticas`
  (o que fazer). A PEND-105 propõe unificar os acervos sob um único mecanismo,
  mas essa decisão segue aberta.

### 3.2 Recuperador ativo — Boas Práticas

- Dono atual: `apps/web/src/lib/conhecimento/recuperar.ts`.
- Consultado por Web e WhatsApp, com filtro por skill/tags, idade, ranking
  lexical, duas fases de consulta e bloco `<repertorio_kolo>`.
- Falha devolve `[]`; `aoFalhar` permite distinguir erro de acervo vazio, mas
  nem todo chamador fornece esse sinal.
- O módulo declara explicitamente que recupera e envia repertório, mas não
  comprova seu uso na resposta.

### 3.3 Rastro atual

- `apps/web/src/lib/conhecimento/rastro.ts` registra IDs recuperados e enviados
  ao modelo e marca `uso_efetivo: "nao_observavel"`.
- O rastro não guarda texto sensível nem afirma uso quando houve apenas injeção.
- O caminho experimental do WhatsApp encerra antes do call site legado do
  rastro. PEND-106 continua uma dependência real para um painel de utilização
  representativo.
- O teste atual que procura a string no `orchestrator.ts` não prova que o call
  site foi alcançado no ramo experimental.

### 3.4 Admin existente

- `admin/documentos` já prova versionamento, SHA, ativação separada de salvar,
  rollback e escrita conferida. Só o Core ativo é resolvido no runtime.
- `admin/boas-praticas` já edita o acervo acionável existente.
- `admin/skills` já cria/edita `specialist_prompt_templates`; uma nova skill
  pode nascer `ativo=true`. Esse fluxo não serve para candidatas extraídas de
  material, porque não contém gates editoriais, corpus, aprovação por produto
  ou publicação fail-closed.

### 3.5 Divergência da memória oficial

PEND-100 e PEND-095 citam como existentes:

- `scripts/bia/importar-bia.mjs`;
- `data/bia/corpus-volume-1-2026-07-30.json` com 1.120 chunks.

Nenhum dos dois existe em `origin/main` no SHA-base. O importador sobrevive no
commit histórico `1936335`/branch `bia/ciclo-tecnico`. A `main` contém
`data/bia/corpus-pos-v1.json`, de outro tamanho e finalidade. Portanto, não é
seguro construir upload sobre um importador presumidamente ativo nem afirmar
que o corpus de 1.120 unidades está pronto para importação.

### 3.6 Baseline de testes

Execução dirigida no worktree, usando o runtime disponível no checkout
principal:

- **170 testes passaram** em 10 arquivos;
- 3 suítes não carregaram porque o worktree não possui `node_modules` e o
  resolvedor não encontrou `@supabase/ssr`/`vitest/config` fora do checkout;
- isso é baseline de ambiente parcial, não aprovação da suíte existente.

Evidência da fatia independente criada nesta missão:

- **12/12 testes focados passaram** para pacote portátil, publicação por
  produto, público etário, licença, candidatas de skill, auditoria e erros;
- compilação TypeScript focada de `contratos.ts` terminou com código 0;
- suíte completa, typecheck completo e build não foram executados neste
  worktree sem dependências; por isso não são declarados como aprovados.

## 4. Dependências

| Dependência | Estado observado | Consequência para a Biblioteca |
|---|---|---|
| G0 | aberto/parcial na missão principal | sem população, privacidade, configuração e baseline completos não há painel de uso confiável |
| G1 | aberto/parcial | nenhuma skill candidata ou conteúdo novo pode ser ativado sem régua editorial e negativos |
| G4 | pendente | aplicação correta só fecha com teste integrado e revisão humana no canal interno |
| PEND-093 | concluída | motor BIA pode ser reutilizado, ainda inerte |
| PEND-094 | decisão pendente | bloqueia conteúdo datável/científico sem fonte, data e precedência |
| PEND-095 | bloqueada na prática | corpus/importador citados não estão na `main`; importação em massa exige backup e reconciliação |
| PEND-097/PEND-105 | abertas | decidir fronteira e mecanismo único antes de criar acervo paralelo |
| PEND-104 | em auditoria | material da pós não pode ser importado integralmente nem tratado como aprovado |
| PEND-106 | correção não implementada | painel de uso do WhatsApp experimental seria incompleto/enganoso |
| PEND-092 | aberta | bloqueia gravação em massa e mudança estrutural, não este código inerte |
| PEND-100 | esta frente | permanece aberta até fluxo completo sem desenvolvedor, com revisão humana |

## 5. Arquivos compartilhados e zona de não toque

### Missões Ayla

- `apps/web/src/lib/ayla/experimental.ts`
- `apps/web/src/lib/ayla/orchestrator.ts`
- `apps/web/src/lib/ayla/catalogo-skills.ts`
- `apps/web/src/lib/conhecimento/recuperar.ts`
- `apps/web/src/lib/conhecimento/rastro.ts`
- `apps/web/src/lib/ia/context.ts`
- `apps/web/src/app/api/conversar/stream/route.ts`
- `apps/web/src/app/(app)/conversar/[id]/*`
- `docs/PENDENCIAS.md`

### Nova Landing/demonstração

O checkout principal possui mudanças locais em `(preview)`, `api/demonstracao`,
`lib/demonstracao`, layout, conversa, stream, `admin/nav.tsx`, conhecimento e
PENDENCIAS. A SPEC da demonstração também exige registrar origem e versão do
conhecimento usado, mas não autoriza compartilhar sessão temporária, telefone,
e-mail ou conversa com a Biblioteca.

### Decisão desta entrega

Nenhum arquivo funcional compartilhado acima foi alterado. O novo contrato
vive em `lib/biblioteca/` e não possui importador. A única edição compartilhada
planejada é documental em PEND-095/PEND-100, revisável no merge.

## 6. Arquitetura proposta

### 6.1 Acervo canônico, aplicações separadas

A Biblioteca é patrimônio comum do ecossistema, não “a tabela da Ayla”. O
pacote canônico guarda fonte, versão, páginas, unidade curada, público, idade,
limites e destinos. Adaptadores posteriores publicam visões aprovadas para:

- **Kolo Família** — orientação ao cuidador e cotidiano familiar;
- **Kolo Escola** — participação, adaptação pedagógica, inclusão e comunicação
  escola–família;
- **Kolo Terapeuta** — consulta técnica, sem transformar automaticamente o
  material em prontuário ou herdar memória familiar;
- **plataformas externas/futuras** — por adaptador versionado.

Aprovação em um produto não aprova os demais. Nenhum pacote leva dado de
família, conversa, telefone, credencial ou segredo.

### 6.2 Unidade de conhecimento

Cada unidade exige:

- ID estável, fonte, versão e páginas do PDF/impresso;
- tema, finalidade, público e plataforma alvo;
- aplicabilidade: criança, adolescente, transversal ou adulto/cuidador;
- faixa etária ou condições explícitas — “transversal” nunca significa “serve
  sempre”;
- quando consultar e quando não aplicar;
- conteúdo em paráfrase, o que evitar e limites profissionais;
- destino editorial e estado;
- aprovação humana e evidência de teste.

Se a fonte não sustenta a idade, a unidade fica em revisão. Conteúdo infantil
não pode chegar a adolescente só por coincidência temática; conteúdo sobre a
mãe/cuidadora não pode virar atributo da criança.

### 6.3 Destinos editoriais

1. `enriquecer_skill_existente`
2. `propor_nova_skill`
3. `somente_referencia`
4. `rejeitar`

Uma candidata de skill registra objetivo, gatilhos, quando não usar, contexto,
limites, fontes, plataformas, aplicabilidade etária e corpus. Exportação mantém
`ativacao = nao_autorizada`. Ativar continua sendo ação humana separada por
produto e por gate.

### 6.4 Exportação portátil

Formato canônico inicial:

- JSON para pacote completo;
- JSONL para unidades/corpora grandes;
- CSV somente como visão de revisão humana;
- manifesto `kolo.knowledge-package` com versão de schema;
- IDs estáveis e referências por `fonteId@versao`;
- licença/direitos por fonte;
- validador e round-trip obrigatório.

O PDF original não entra por padrão. Só pode ser anexado quando a licença
autorizar explicitamente. O formato não contém nomes de tabelas, prompts ou
credenciais da Kolo.

## 7. Interface administrativa planejada

### 7.1 Fontes

Lista com título, autoria, edição, hash, páginas, licença, versão e cobertura de
leitura. Upload mostra estados `recebido → validando → extraindo → extraido` ou
`falhou`, com operação e reprocessamento.

### 7.2 Curadoria

Revisão lado a lado: página original/renderizada, texto extraído e unidades.
Filtros por tema, público, plataforma, idade, destino editorial e estado.
Nenhuma unidade nasce publicada.

### 7.3 Skills candidatas

Compara candidata com catálogo ativo, mostra sobreposição/lacuna, fontes,
gatilhos, negativos e corpus. Botões de “aprovar para teste” e “rejeitar”; não
há botão que ative diretamente no catálogo vivo.

### 7.4 Laboratório

Pergunta simulada + contexto fictício → consulta → IDs recuperados → conteúdo
enviado → resposta → avaliação humana/automática. Exibe também as portas que
não dispararam e o que quase aconteceu.

### 7.5 Publicação por produto

Matriz Família/Escola/Terapeuta/externa. Cada célula possui estado, versão,
aprovador, teste, data e rollback. Publicar um produto não altera outro.

### 7.6 Utilização

Não usa um único “verde”:

- **verde:** fonte publicada, recuperada, enviada e aplicação validada;
- **amarelo:** enviada, mas aplicação inconclusiva/parcial/não avaliada;
- **vermelho:** processamento, consulta, injeção ou aplicação falhou/incorreta;
- **neutro:** consulta válida sem conteúdo pertinente ou caso ainda não
  executado.

### 7.7 Exportar/importar

Seleciona plataformas e versões, mostra o que será excluído por licença ou
privacidade, valida o pacote e gera manifesto. Importar primeiro valida e gera
preview/diff; nunca publica automaticamente.

## 8. Erros e rastreabilidade

Contrato de erro:

- código (`BIB-EXT-004`, por exemplo);
- etapa;
- `operacaoId`;
- data/hora;
- mensagem segura para o Admin;
- detalhe técnico separado;
- se é reprocessável;
- fonte/versão/unidade quando aplicável.

Família não vê erro técnico. Admin não vê falso sucesso. Escrita crítica deve
conferir `error` e linha alterada antes de avançar estado.

## 9. Contratos de integração, sem implementação

1. `Biblioteca → recuperador`: somente unidades publicadas para o produto,
   plataforma, público e faixa aplicáveis.
2. `Recuperador → observabilidade`: consulta executada, motivo do vazio, IDs
   recuperados e IDs enviados.
3. `Resposta → avaliação`: pergunta, contexto fictício/anonimizado, versão da
   fonte, resposta e julgamento de aplicação; presença no prompt não é uso.
4. `Biblioteca → skills`: candidata versionada, nunca ativação automática.
5. `Biblioteca → produtos`: adaptador por produto, sem dados pessoais.
6. `Exportação → plataforma`: pacote canônico validado; adaptador não altera o
   original e registra a versão importada.

## 10. Testes exigidos

### Contratos já implementados nesta fatia

- pacote Família/Escola/Terapeuta/externo com schema versionado;
- fonte/versão/página rastreável;
- bloqueio de PDF bruto, credenciais e dados de família;
- candidata de skill exportada sem autorização de ativação;
- publicação fail-closed;
- criança/adolescente/transversal/adulto-cuidador explícitos;
- verde/amarelo/vermelho/neutro sem confundir recuperação com uso;
- erro com código, etapa, operação e reprocessamento sem vazar detalhe.

### Antes de integrar

- PDF válido, corrompido, escaneado, duplicado e parcialmente extraído;
- página PDF diferente da página impressa;
- reprocessamento e concorrência sem duplicar versão/unidade;
- retirada e rollback;
- adolescente não recebe conteúdo infantil;
- mãe/cuidadora não vira atributo da criança;
- Família, Escola e Terapeuta não compartilham dados nem publicação;
- fonte irrelevante é ignorada;
- falha de consulta difere de acervo vazio;
- recuperado difere de enviado;
- resposta com fonte enviada mas ignorada fica amarela, não verde;
- resposta que contradiz a fonte fica vermelha;
- comparação cega com/sem fonte mostra se ela mudou a orientação;
- exportação/importação round-trip preserva IDs, versões e páginas;
- schema futuro rejeita ou migra versão incompatível explicitamente;
- licença impede exportar texto/original quando necessário.

## 11. Ordem de implementação

1. **G0 — esta entrega:** inventário, contratos, PENDs, teste puro e formato
   portátil.
2. **Ingestão isolada:** recuperar/reimplementar extração em biblioteca pura,
   com PDF original fora do runtime e sem escrita em produção.
3. **Admin inerte:** upload, processamento, curadoria, candidatas e exportação,
   sem integrar ao recuperador.
4. **Laboratório:** consulta sobre corpus de teste, prova de recuperação,
   injeção e aplicação.
5. **Persistência:** migração somente após alinhamento, backup e inventário de
   números em branches vivos.
6. **Integração controlada:** um adaptador e uma plataforma por vez, após
   G0/G1, PEND-094/095/105/106 e aprovação humana.
7. **G4/G5:** canal interno, revisão humana, publicação autorizada, smoke,
   monitoramento e rollback.

## 12. Critérios de aprovação da primeira implementação funcional

### Régua de produto em relação a um notebook de fontes

A meta não é superar ferramentas como NotebookLM em toda tarefa de leitura.
É ser materialmente melhor no trabalho específico da Kolo: transformar fonte
em conhecimento curado e portátil; propor skills; separar produto, público e
idade; testar recuperação e aplicação; publicar/retirar com aprovação; e
reconstruir por que uma orientação usou ou rejeitou uma fonte. Conversar bem
com o PDF, sozinho, não aprova a Biblioteca.

- Karina consegue subir, revisar, testar, aprovar, publicar por produto,
  retirar e exportar uma fonte sem desenvolvedor;
- nada em revisão alcança recuperador vivo;
- nenhuma skill candidata vira ativa automaticamente;
- unidade possui origem/página/versão, idade e limites;
- Kolo Escola e Kolo Terapeuta têm gates próprios;
- consulta, recuperação, envio e aplicação são provados separadamente;
- o indicador verde exige aplicação validada;
- erros possuem causa/etapa/ID e reprocessamento seguro;
- exportação round-trip é compatível com schema versionado e não leva dados
  pessoais/segredos;
- rollback/retirada não apagam histórico;
- testes dirigidos, suíte relacionada, typecheck e build passam;
- integração e publicação têm autorização explícita da missão principal.

## 13. Veredito desta etapa

**PASSOU COM RESSALVAS.** O inventário e os contratos independentes podem
avançar. Admin funcional, persistência, recuperação viva, ativação de skills e
publicação permanecem bloqueados pelas dependências e pelo alinhamento com a
missão principal.
