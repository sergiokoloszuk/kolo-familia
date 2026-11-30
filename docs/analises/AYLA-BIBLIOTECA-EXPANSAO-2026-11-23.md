# Expansão contínua da biblioteca de conhecimento da Ayla

23/11/2026. Escopo: INVESTIGAR e PROPOR, em G01/G04, articulado à PEND-100.
Nenhuma biblioteca, tabela, recuperador ou funcionalidade de Admin foi criada
nesta análise. Nenhum material foi publicado. Dona da revisão editorial e da
experiência: Karina.

**Veredito da capacidade de entrada autônoma: BLOQUEADO.** Existem peças úteis,
mas não foi demonstrado o percurso Admin → novo material → revisão → aprovação
→ recuperação Web/WhatsApp → atualização/retirada com histórico. A skill está
sendo usada pelo agente na curadoria; não é hoje uma execução automática do
produto nem um importador acionável pela Karina no Admin.

## 1. Arquitetura existente e possibilidades de reaproveitamento

Skill instalada e cópia versionada conferidas com o mesmo SHA256:
`e8a7f4fb3a3d21e1911125eb692fa14b996fd27a19d7de1042d35ead98a67e3b`.
Isso comprova qual orientação de curadoria foi utilizada pelo agente;
não comprova execução dessa skill pela aplicação em produção.

Analisados o SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, as diferenças
locais declaradas no relatório G00 e os arquivos seguintes:

| Peça | O que existe | Limite encontrado |
|---|---|---|
| `ayla-curar-referencias` | Skill instalada; cópia em `docs/skills/ayla-curar-referencias/SKILL.md`; instrui verificar hash, origem, páginas, público, condições, conflitos, estados e casos de teste | Instrução interna executada pelo agente. Não é endpoint, job, formulário de upload ou validação automática de dados |
| `boas_praticas` + `lib/conhecimento/recuperar.ts` | Uma unidade aceita várias `skills_relacionadas`, tags, faixa etária e perfis; há filtro e seleção compartilhados entre Web e WhatsApp | A existência da relação não prova o conteúdo/versão efetivamente enviado em cada turno publicado |
| `/admin/boas-praticas`, `actions.ts` | Edita uma BP existente, incrementa número de versão e altera status rascunho/ativo/arquivado com autenticação Admin | Atualiza conteúdo na mesma linha; não demonstrado histórico imutável de versões. Não recebe livro, não conserva PDF original nem cria lote curado por upload |
| `/admin/documentos`, `actions.ts` e `lib/ayla/documentos.ts` | Novas versões por chave, hash, ativação separada e cache/fallback | Editor das chaves fixas de instruções da Ayla, não importador de livros ou catálogo científico. Reaproveitar o padrão de revisão/versionamento, sem colocar livros inteiros no Core |
| `/admin/skills/curadoria` | Demanda textual curta gera sugestão de cobertura/melhoria/nova skill a partir das skills existentes | Não classifica um livro inteiro, não compara o acervo de conhecimento da pós e dos livros nem gera sua matriz de cobertura |
| `bia_chunks`, migrações 0071/0086 e `lib/bia/` | Estrutura existente de fonte/versão/página/ordem/hash e metadados de núcleos, habilidades, situações, cautela; recuperador filtra ativo e revisão pendente | Implementação distinta de BPs, com papel de raciocínio. Não encontrada chamada ativa nos caminhos examinados da conversa. Não é prova de consulta da pós integral |

O importador `scripts/bia/importar-bia.mjs` citado na ficha antiga da PEND-100
não foi localizado neste checkout nem no checkout original consultado. Isso
registra uma referência documental desatualizada/ausente; não demonstra que
ele nunca existiu. Bancadas de BIA não equivalem a um importador disponível.

**Decisão arquitetural proposta:** enriquecer o catálogo/proveniência/revisão
em torno das unidades existentes e usar o recuperador compartilhado de BPs
para as práticas que ele já atende. Avaliar separadamente se algum tipo de
conhecimento precisa do papel já previsto em BIA, comprovando chamada ativa
antes de lhe atribuir cobertura. Não criar segunda biblioteca ou novo
recuperador. Não foi demonstrada insuficiência da seleção existente para o
primeiro pacote de práticas; as lacunas atuais estão sobretudo em ingestão,
governança, versões, elegibilidade e prova operacional.

## 2. Os dez requisitos solicitados

“Existe em código” abaixo não significa confirmado no Admin publicado.
As evidências operacionais e seus limites por canal estão no relatório G00.

| # | Capacidade | O que funciona / existe em código | Somente ferramenta interna | Falta implementar ou comprovar |
|---|---|---|---|---|
| 1 | Receber/versionar e preservar originais | Documentos têm versões; BIA prevê fonte/hash/localizador; BPs têm número de versão | Catálogo, hashes e cobertura de leitura nos pareceres | Upload Admin, original imutável e acessível por permissão, ligação às versões e histórico completo das unidades; E2E |
| 2 | Identificar temas, subtemas, público, idade, contexto e skills automaticamente | BPs/BIA têm parte dos metadados e relações | Agente aplica a skill; curadoria de skills sugere cobertura para uma demanda curta | Pipeline de análise de novo material, taxonomia controlada, confiança/lacunas, revisão humana e teste em material novo |
| 3 | Comparar com pós e livros existentes | Não localizada comparação automática do corpus | Comparação editorial manual orientada pela skill e matriz local | Comparação por unidade contra versões aprovadas do acervo, com localizadores e justificativa |
| 4 | Complementar/redundante/contraditório/revisão especializada | Nenhum fluxo localizado impõe as quatro classes | Skill manda avaliar contribuição e resolver conflito com limites | Classificação explícita, vínculo com unidades comparadas e decisão de revisão; contradição não é resolvida por maioria de livros |
| 5 | Uma unidade em várias skills | **Sim, no modelo e recuperador de BPs:** array de skills e consulta compartilhada | Curadoria escolhe os vínculos | E2E com um ID consultado por duas skills, sem copiar texto. Tema/skill nova pode exigir revisão do roteamento, sem editar manualmente todas as skills |
| 6 | Distinguir ciência/recomendação/hipótese/relato | BIA tem tipos de conhecimento, sem equivaler a grau de evidência científica | Skill distingue relato/proposta/afirmação científica e exige conferência primária quando necessária | Tipo de alegação e grau/limite de evidência estruturados; original, adaptação Kolo e validação especializada separados |
| 7 | Matriz de cobertura | Não localizada matriz dinâmica no Admin | Documento atual tem 16 temas e parecer dos três livros | Material × tema/subtema × contribuição/unidade × revisão, com lacunas e versões, gerado do catálogo aprovado |
| 8 | Revisão e aprovação antes de disponibilidade | BPs têm status; Documentos separam edição e ativação; BIA filtra revisão pendente | Parecer e rascunhos aprovados apenas para bancada | Revisão de lote e de cada unidade antes de ficar elegível; auditar piloto Web 4A que aceita rascunho. Não confiar apenas no status padrão |
| 9 | Recuperação pertinente nos canais reais | Recuperador BP compartilhado; bancada prova seleção/rejeição e conteúdo no pedido candidato | Auditoria local compara seleção, pedido e resposta | Prova no caminho ativo Web/WhatsApp, fonte/unidade/versão/hash por turno, distinção de falha/nenhum pertinente e revisão semântica |
| 10 | Atualizar/substituir/retirar com rastro | BPs arquivam e editam; documentos preservam versões por chave | Catálogo de estados previsto pela skill | Histórico imutável da unidade, relação substitui/retirada, motivo/autor/data, invalidar caches e excluir de novas consultas preservando a explicação histórica |

Resultado: há base para reaproveitar a recuperação e relacionar conteúdo a
várias skills. A entrada autônoma e a expansão contínua governada continuam
pendentes. Executar a skill, receber o arquivo ou incrementar uma versão não
fecha esses dez requisitos.

## 3. Contrato a completar sem duplicar conhecimento

O desenho detalhado deve primeiro confrontar o schema/migrações atuais. Este
é o contrato lógico para orientar a extensão; não é um novo schema aplicado.

- **Fonte:** ID estável, arquivo original/hash, título/autoria/edição
  verificáveis, versão, páginas disponíveis, cobertura real de leitura,
  procedência e estado editorial. Não presumir integralidade de trecho fotografado.
- **Unidade:** ID estável e revisão imutável; fonte/localizadores; paráfrase;
  tema/subtema, público, idade, contexto, quando usar/não usar; skills e
  destinos relacionados; tipo de alegação, evidência e limite profissional.
- **Comparação:** relação com unidades existentes, uma das quatro classes,
  justificativa, fonte de conferência e decisão. Redundância pode acrescentar
  uma fonte à mesma orientação sem duplicar a prática recuperável. Divergência
  conserva os dois originais e exige decisão fundamentada para elegibilidade.
- **Revisão:** proposta → pendência/revisão especializada quando necessária →
  aprovação humana → teste → disponibilidade. A revisão do agente não se faz
  passar pela aprovação da Karina. Revisão/autor/data e motivo ficam registrados.
- **Ciclo de vida:** nova revisão não destrói a anterior; substituição e retirada
  saem das novas consultas e preservam vínculos das respostas antigas.
- **Consulta:** um ID/revisão pode atender várias skills; seleção continua
  limitada e pertinente. Livros inteiros não entram em todo prompt. Ingestão,
  classificação e comparação acontecem fora do turno da família.

São propostas sujeitas ao diagnóstico dos schemas, não funcionalidades
implementadas. Interesses e dados da família continuam na M02, separados do
acervo editorial. Nenhum conteúdo do livro vira instrução de sistema só por
estar no anexo.

## 4. Planejamento paralelo e gates de aceitação

| Missão | Trabalho independente que pode avançar | Critério de saída adicional |
|---|---|---|
| G01 / PEND-100 | Taxonomia, catálogo e matriz dos materiais já recebidos; comparar contribuições e registrar limites/páginas | Todos os dez requisitos mapeados; cada unidade prioritária com comparação, tipo de alegação e aprovação editorial identificados |
| G04 / PEND-100 | Contrato da unidade versionada, vínculo multi-skill, elegibilidade, rastro por canal, revisão da seleção de rascunhos | Mesmo ID/revisão chega ao pedido dos dois canais quando pertinente, é rejeitado quando inadequado e some após retirada; falha difere de ausência |
| G07 | Regressão, permissões/Admin, falha/concorrência, atualização e caches, duração e orçamento de contexto | Upload/classificação fora do turno; comparar P50/P95 antes/depois sem acrescentar chamadas ao modelo da conversa por simples expansão do acervo |
| G08 | Karina revisa tanto o estilo como a experiência de curar um material novo no Admin | Revisão registrada; ajustes novamente demonstrados |
| G09/G10 | Publicação da versão aprovada e prova dos caminhos realmente ativos | Fonte/unidade/revisão/runtime rastreáveis; prova real isolada e sem dados de família; critérios operacionais dos demais gates satisfeitos |

G01/G04 podem preparar esse desenho enquanto G00 aguarda comprovações. Não
declarar G04 operacional nem implantar para contornar G00. A construção de
funcionalidade depende da fase de implementação autorizada, dos protocolos e
da revisão antes da ativação; esta etapa entrega investigação e planejamento.

## 5. Teste de ponta a ponta obrigatório para a PEND-100

Em ambiente seguro, com fonte pequena fictícia e perfis de teste:

1. Karina recebe/anexa pelo Admin um material novo; hash/original e versão
   ficam recuperáveis. Reenvio duplicado não duplica unidades.
2. Sistema propõe metadados e compara com unidades já existentes da pós/livros;
   demonstra as quatro classes, incluindo uma que exige revisão especializada.
3. Matriz mostra contribuição e lacuna por tema. Uma unidade se relaciona com
   duas skills sem dois textos independentes.
4. Antes da aprovação, nenhum caminho de conversa elegível recebe a unidade,
   incluindo piloto, fallback e acesso indevido. Karina revisa e aprova o lote
   e suas unidades; falha de escrita não aparece como publicação bem-sucedida.
5. Casos positivos e negativos percorrem os caminhos Web e WhatsApp corretos:
   consulta → seleção → pedido real ao modelo → resposta. Registrar IDs,
   versões/hashes e avaliar uso, sem exigir citar livro em toda resposta.
6. Nova revisão substitui a anterior sem apagar o histórico. Retirada impede
   nova recuperação nos dois canais, incluindo caches, e mantém a fonte da
   resposta antiga rastreável. Demonstrar reversão autorizada.
7. Conferir permissões, falhas de extração/consulta, concorrência, latência e
   limpeza de dados fictícios. Envio externo depende de canal interno
   autorizado; simulação de transporte não é prova da entrega no WhatsApp.

Sem essa execução e a prova publicada correspondente, o critério de baixa da
PEND-100 permanece aberto. Não há alegação de ingestão autônoma concluída.

Relacionados: [G00](AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md),
[missões G01/G04](../AYLA-REFERENCIA-E-MISSOES-2026-11-23.md),
[skill versionada](../skills/ayla-curar-referencias/SKILL.md) e
[pendências oficiais](../PENDENCIAS.md).
