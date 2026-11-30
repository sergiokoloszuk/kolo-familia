# Ayla — candidata, memória e referências

Data: 23/11/2026. Veredito desta etapa local: **PASSOU COM RESSALVAS**.
Não houve commit, push, deploy, ativação de Core, importação de boas práticas,
mensagem externa ou teste em família real. Não é veredito de produção.

## Versão examinada

HEAD e `origin/main`: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`.
SHA remoto conferido por `git ls-remote`, igual. Health do baseline confirmou
essa versão. A configuração efetiva do banco editorial da Vercel ainda não
foi correlacionada ao banco usado no snapshot; não encerrar G00 por isso.

Core ativo capturado: v12, 24.261 caracteres,
SHA256 `d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`.
Candidata: 23.569 caracteres,
SHA256 `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea`.
Seções protegidas verificadas pelo preparador. Documento somente local.
O diff funcional e o pacote editorial usados estão identificados por hash
em `candidata.json` e `comparacao.json`; a consolidação recusa versão divergente.

## O que mudou localmente

- Parágrafos escritos pelo modelo são preservados; brincadeira pode ter respiro.
- DNA parte do resultado observado; tentativa não é promovida a sucesso.
- Repertório admite cuidados e crenças pertinentes, sem atribuir pensamento.
- Nome do responsável usa o detector específico existente, inclusive nome curto
  e fallback após apelido inválido.
- Comunicação, sensibilidades e descrição do Perfil conservam marca temporal;
  comunicação não é mais rotulada como dado de hoje sem distinção.
- Adicionar item em lista preserva os anteriores; reescrever continua distinto.
- Erro de leitura antes de planejar ou incorporar não autoriza gravar Perfil
  vazio nas portas corrigidas. O incorporador compartilhado da Web rejeita a
  escrita quando não consegue ler a versão anterior.

Não se acrescentou chamada ao modelo ou consulta de banco ao caminho comum.
Isso é uma constatação de implementação, não prova de latência em produção.

## Validação executada

| Verificação | Resultado e limite |
|---|---|
| Regressão final, `vitest-integrada-final.json` | 4.343 passados, sete pulados, zero falhas; 4.350 casos; arquivo `provider.test.ts` excluído por depender de rede |
| Provider, `vitest-provider-reteste.json` | 19 passados com rede e certificados liberados; código desse arquivo/provider não foi alterado |
| Suíte inicial, `vitest-final.json` | 4.345 passados, sete pulados e uma falha `fetch failed`; não apresentar essa execução como verde |
| Temporalidade/listas antes, `m02-antes.json` | Cinco falhas e dois acertos; baseline sintético antes das correções |
| M02a, `m02-depois.json` | 154 passados no conjunto de contexto, extrator e identidade |
| Identidade no pedido, `m02-identidade.json` | Quatro passados: nome curto, fallback, ausência e alvo com dois filhos |
| Continuidade antes, `m02-continuidade-antes.json` | Um passou e um falhou: atualização positiva funcionou; erro de leitura permitiu perda |
| Web antes, `m02-escrita-web-antes.json` | Dois testes negativos falharam antes das guardas |
| Guardas finais, `m02-guardas-final.json` | Cinco passados: novidade e releitura, preservação da irmã, erro inicial e erro na releitura, membro/família no incorporador Web |
| Recuperação editorial, `recuperacao.json` | Seis casos de seleção/rejeição passaram sem rede |
| `tsc --noEmit` | Passou após ajustar os tipos dos duplos dos testes |
| Build webpack, `build-final.log` | Passou; compilação 28,1 s, TypeScript 24,2 s, 108 páginas; somente variáveis fictícias |
| Pendências | Índice regenerado e conferido; sem ID duplicado; `git diff --check` limpo |

Testes com modelo falso comprovam encadeamento e conteúdo entregue, não a
interpretação do relato pelo modelo real. Banco em memória não prova RLS,
transações, concorrência ou durabilidade do Postgres. Não somar testes repetidos
para anunciar uma cobertura maior. Os 19 do provider são uma execução separada.

## Fontes realmente incluídas no pedido

`pos-consulta.json` confronta as quatro boas práticas curadas em setembro com
o snapshot: todas ativas e texto de conversa igual à curadoria registrada.
Duas chegaram aos pedidos da candidata nos casos de mercado; as de comunicação
funcional e recreio não foram selecionadas nesse corpus. Estar ativa não é o
mesmo que ter sido selecionada em uma resposta específica.

Os recortes L02/L03 chegaram aos pedidos de comunicação; o L01 chegou ao caso
de autocrítica explícita e à retomada que continha frustração do adulto.
`candidata.json` guarda consulta, IDs selecionados, texto incluído por comparação,
pedido efetivo e resposta. A revisão semântica ainda tem ressalvas, incluindo
fechamento de utilidade e linguagem de hipótese. A pós inteira e os livros
inteiros não estão certificados como lidos ou consultáveis em produção.

O Caderno de Pistas (REF K01) foi lido nas oito páginas e conferido visualmente.
Seu uso nesta etapa é inspiração para observações e combinados. Não foi
convertido em regra clínica, inserido no prompt ou importado para o catálogo.

## Latência

Seis casos pareados: mediana do decisor mais gerador de 9.385 ms antes e
8.331 ms depois; uma geração por caso em momentos diferentes. O aprofundamento
de brincadeira passou de 9.198 para 12.535 ms. Duas chamadas ao modelo por caso
nos dois ramos. Não é prova de melhora ou equivalência: não mede espera no
canal, consultas reais, banco, primeira recepção ou P95 estável.

A consulta técnica de produção preservada em `latencia-producao.json` tem
45 eventos em sete dias, 43 tempos disponíveis e sete SHAs misturados. Esses
valores não são controle pareado da candidata. Não inclui conteúdo, nomes ou
identificadores de famílias. `apos_ms` não foi tratado como duração da resposta.

## Estado dos gates

| Gate | Estado nesta etapa |
|---|---|
| G00 Baseline | PARCIAL: mapa, captura, tempos e causas; falta vínculo operacional do ambiente e comparação por canal |
| G01 Curadoria | PARCIAL: três recortes dos livros aprovados para teste; leitura integral e corpus completo da pós não comprovados |
| G02 Perfil e memória | PARCIAL: perdas corrigidas e continuidade em memória; faltam recência por item, falhas do contexto, identidade corrigida por conversa, concorrência e provas reais |
| G03 Conversa | PARCIAL: sete casos reais de geração; faltam corpus ampliado, revisão semântica e aceitação de experiência |
| G04 Consulta | PARCIAL: recuperador oficial e pedido inspecionado em bancada; faltam caminhos Web/WhatsApp publicados e rastro operacional de fonte/versão |
| G05 Combinados e materiais | ABERTO: proposta de área incluída; nenhuma nova área ou passagem de materiais foi validada nesta etapa |
| G06 Feedback | ABERTO: contrato distingue nota, resultado e utilidade; não há nova coleta persistida |
| G07 Qualidade e performance | PARCIAL: regressão, tipos e build passaram; dependências e performance operacional permanecem abertas |
| G08 Simulação com Karina | ABERTO: `SIMULACOES.md` disponível como prévia; não é aprovação do candidato integrado |
| G09 Publicação | ABERTO: nada desta frente foi publicado |
| G10 Operação | ABERTO: nenhuma nova experiência validada em produção |

## O que quase aconteceu

- Um duplo de banco ignorava `.or` e misturava boas práticas. Rodada descartada,
  adaptador restrito corrigido e dois testes passaram antes de repetir o baseline.
- Um recorte adulto associado à skill emocional deslocava orientação pertinente
  de mercado. Foi limitado a bem-estar do cuidador e recebeu teste negativo.
- Repetir a regra no Core não impediu inventar resultado positivo. O conflito
  no DNA foi corrigido no ponto que pressionava a começar por algo que funcionou.
- A marca temporal existia no domínio e sumia ao remover duplicata. A correção
  conservou a fonte do texto e do carimbo, sem duplicar a informação.
- A falha devolvida pela leitura parecia seção vazia e permitia sobrescrever
  dados. Testes negativos falharam antes e passaram com a escrita cancelada.
- O auditor de brincadeiras conta tópicos como opções: sinalizou três numa
  resposta que desenvolve um jogo. Esse alerta não prova três jogos nem qualidade
  semântica; precisa de revisão antes de servir como gate automático.
- `log_persist_failed` da bancada é efeito da retirada deliberada das chaves de
  banco; não comprova falha de gravação em produção. A rede da bancada permitiu
  somente as chamadas ao modelo e não registrou tentativas bloqueadas no turno.

Pendências atualizadas nesta execução: PEND-018, PEND-091, PEND-104, PEND-163,
PEND-194 e PEND-254. PEND-023, PEND-100 e PEND-255 conservam o registro anterior
desta frente. Nenhuma concluída por prova apenas local.
