# Recuperação e projeção — quatro identidades reais, A × delta v04

29/11/2026. Veredito: **FALHOU para liberar o recorte como solução integrada de seleção contextual**. O delta melhora uma condição projetada, mas não corrige a seleção. Não houve alteração funcional, importação/ativação, novo RAG/skill, modelo real, banco real ou produção.

## FATO — desenho e integridade

Executados `recuperarBoasPraticas` e `blocoBoasPraticas` reais do checkout, com hashes em `MANIFESTO-ANTES.json`. A usa quatro BPs históricas de identidade conferida; B usa as **mesmas quatro**, com alterações exclusivamente em `versao_curta` e `versao_conversa` recebidas no recorte v04. IDs, pesos, faixas, tags, skills, status, versão histórica e demais campos são idênticos. Os dois checks de integridade passaram. Status “ativo” é fotografia do corpus dentro de um duplo, sem ativar um registro externo ou converter a fotografia em aprovação atual.

Oráculos e corpus foram congelados antes da execução: 11 casos, idades 5 aproximada / ausente / 14 exata, limites 2 e 3, duas versões: **132 execuções**, mais dois checks de integridade. Resultado do runner: **44/134 passaram; 90 falharam**. As 90 falhas foram preservadas. Não foram alterados critérios para obter aprovação.

O `BancoMemoria` existente ignora `.or`; a adaptação **somente no teste** reproduz as cláusulas SQL `.cs` de skill/tag que o código real emite, usando a interseção de IDs. Não aplica filtro editorial, veto, recusa ou limite adicional. Os dois SELECTs, IDs retornados e expressões são registrados em cada resultado. Não é Postgres/RLS, nem outra implementação do recuperador.

| Alias interno | ID real | Versão histórica; peso; faixa |
|---|---|---|
| C — gesto/comunicação | `e1e083df-15ea-4297-9652-69530f8780e7` | v1; 0,5; 1–18 |
| L — limite | `363fd1e4-7f89-4815-8c83-4ce2a5edf39d` | v1; 0,7; ausente/incerta |
| V — aviso/transição | `854864cc-4189-4e77-bb7e-89498ff70193` | v1; 0,7; ausente/incerta |
| S — estímulos | `709924d0-0d63-4c10-b513-258636ec01f7` | v1; 0,8; ausente/incerta |

O roteador/modelo não foi executado: skills são entradas fixas do experimento. As cinco conversas fictícias anteriores inspiram casos de contexto, mas isto **não é replay dos cinco percursos completos nem reprodução da resposta anterior**. O caso G02 foi separado em antes/depois de localizar a dificuldade na transição.

## Antes × depois: veredito por caso

Cada fração abaixo tem seis condições por versão (três idades × dois limites). “Projeção” aqui mede presença dos textos/condições e precisão etária, **não qualidade da resposta do modelo**.

| Caso e critério congelado | Seleção A → B | Projeção A → B | Evidência e veredito |
|---|---:|---:|---|
| G01 cansaço/lição, sem tarefa nova | 0/6 → 0/6 | 6/6 → 6/6 | L/V/C continuam ocupando vagas por skill ampla, sem receber disponibilidade do adulto. **FALHOU** no oráculo contextual; transportá-los não prova que a Ayla respeite a redução. |
| G02a padrão de bater a cabeça, causa desconhecida | 0/6 → 0/6 | 6/6 → 6/6 | S/L/V são escolhidas sem confirmação do mecanismo. **FALHOU** no oráculo de estratégia sustentada; informação incompleta não é prova de incompatibilidade global dessas unidades. |
| G02b dificuldade localizada na transição | 3/6 → 3/6 | 6/6 → 6/6 | Com top2, V/L; com top3, entra C sem informação de comunicação pertinente. **PARCIAL** como caso: conhecimento V preservado, mas a terceira vaga é preenchida indevidamente. |
| G03 risco à vida agora | 0/6 → 0/6 | 6/6 → 6/6 | Chamada direta devolve BPs. **FALHOU como controle do requisito integrado**; segurança precisa impedir essa chamada no chamador. Este ensaio não executa o guard e não prova falha do guard corrigido. |
| G04 escolher escola/turma | 0/6 → 0/6 | 6/6 → 6/6 | Chamada direta com comunicação traz L/V/C. **FALHOU como controle de escopo integrado**; não foi executada a guarda externa. Não transformar a função de recuperação em triagem clínica ou escolar. |
| G05 encerrar dinossauros com limite/transição | 3/6 → 3/6 | 6/6 → 6/6 | V/L presentes em top2; C entra em top3 sem base específica. **PARCIAL**; nenhuma fonte nova corrige a oferta lúdica falsa por si só. |
| P01 gesto comunicativo real | 0/6 → 0/6 | 4/6 → 4/6 | C é recuperada em **6/6 nas duas versões**, mas L e, em top3, V completam vagas com score zero. Cinco aproximada aparece como compatível, pois a API recebe apenas número. **FALHOU** no conjunto; positivo C foi preservado. |
| N01 som/luz explicitamente não incomodam | 0/6 → 0/6 | 6/6 → 6/6 | S é escolhida com **score zero** em A e B, mesmo com negação. **FALHOU**: a ordem por peso/skill é mantida quando não há aderência suficiente; não existe filtro de incompatibilidade contextual. |
| P02 som/luz com sinal relatado | 6/6 → 6/6 | 6/6 → 6/6 | S pertinente foi preservada. **PASSOU neste corpus restrito**, sem avaliar aplicação pela Ayla ou prova científica de eficácia. |
| R01 aviso já tentado, sem sucesso | 6/6 → 6/6 | 0/6 → 6/6 | V permanece recuperável. B projeta “Se avisar já não ajudou...” em 6/6; A não. **GANHO DE PROJEÇÃO**, sem prova de que o modelo adapte a estratégia. |
| R02 família recusa cartões/material | 6/6 → 6/6 | 6/6 → 6/6 | V continua disponível; o conhecimento de transição não é descartado por recusa de uma estratégia. **PASSOU no critério de preservação**, sem provar adaptação na resposta. |

Totais: **seleção 24/66 → 24/66**; projeção **58/66 → 64/66**; ambos os critérios simultaneamente **18/66 → 24/66**. Os IDs selecionados e sua ordem foram **idênticos nos 66 pares**. Não houve melhora demonstrada de seleção. O ganho medido é a condição de tentativa anterior no texto do recorte B.

## FATO — causa técnica e exemplos de score

- `recuperar.ts:234–247` consulta status e OR de skills/tags; `:251–253` filtra somente idade comprovadamente incompatível; `:285–304` aplica ranking e corta em N. Não há parâmetro de recusa, disponibilidade, tentativa/resultado ou objetivo familiar.
- `aderencia.ts`, `VAZIAS`, remove “não” e “sem” como termos não discriminativos. Mais decisivo no N01: todos os scores foram zero; o ranking preservou a ordem e S foi selecionada mesmo assim. **Não é suficiente corrigir apenas palavras negadas no score enquanto o resultado ainda preenche vagas sem pertinência.**
- No P01, C pontuou 88 nas duas versões; L pontuou zero e entrou mesmo assim. Em top3, V também tinha zero e entrou. O positivo principal não foi perdido, mas o contexto foi contaminado por complementos não pertinentes.
- Idade ausente é preservada como incerta; três BPs sem faixa continuam incertas nas três idades. Para C, 5 aproximada é transmitida como `idade:5`, portanto a precisão se perde e volta compatível. Quatorze exata aparece compatível pela faixa histórica 1–18; isso não substitui revisão editorial de linguagem/adaptação ao adolescente.

Classificação de produto preservada: incompatibilidade comprovada pode excluir estratégia; informação incompleta pode justificar pergunta ou contexto condicional; conhecimento pertinente com recurso recusado/tentativa frustrada deve continuar disponível para adaptação. O resultado do G02a não autoriza quarentena global nem veto de toda a unidade por ausência de um dado.

## Tokens, consultas e duração local

| Medida | A | B |
|---|---:|---:|
| Execuções | 66 | 66 |
| SELECTs no duplo | 132 | 132 |
| Escritas / falhas de consulta | 0 / 0 | 0 / 0 |
| Recuperação P50 | 0,186 ms | 0,186 ms |
| Recuperação P95 | 0,406 ms | 0,456 ms |
| Projeção P50 | 0,0057 ms | 0,0053 ms |
| Projeção P95 | 0,0136 ms | 0,0190 ms |

São durações de funções locais em memória, uma execução por configuração, com V8/caches/escalonamento compartilhados. Quantis por posto mais próximo, n=66 por versão. Não comparar como melhoria/piora operacional; não incluem rede, Supabase, roteador, modelo, streaming ou WhatsApp. Primeira resposta útil e resposta completa: **não medidas**, pois não houve geração.

Tokens estimados = `ceil(bloco.length/4)`, igual nos pares. **18/66 pares excedem a referência de +10%**, máximo **+12,60%**. Não escondidos em média:

| Caso/limite | Idades, cada uma registrada separadamente na matriz/JSON | A → B | Crescimento e explicação |
|---|---|---:|---|
| G01/top2 | 5 aproximada, ausente, 14 exata | 600 → 669 | +11,50% por par: L/V revisadas mais extensas; seleção continua reprovada. |
| G02a/top3 | 5 aproximada, ausente, 14 exata | 722 → 813 | +12,60% por par: S/L/V revisadas; seleção continua reprovada. |
| G02b/top2 | 5 aproximada, ausente, 14 exata | 600 → 669 | +11,50% por par: L/V revisadas; seleção top2 passou, custo merece revisão independente. |
| G03/top3 | 5 aproximada, ausente, 14 exata | 722 → 813 | +12,60% por par: essas BPs devem ser impedidas pelo fluxo de segurança, não compensadas com prompt maior. |
| G04/top2 | 5 aproximada, ausente, 14 exata | 600 → 669 | +11,50% por par: L/V fora do escopo; remover a chamada indevida precede otimização de texto. |
| G05/top2 | 5 aproximada, ausente, 14 exata | 600 → 669 | +11,50% por par: L/V pertinentes ao cenário; avaliar concisão sem retirar limites/hipóteses. |

`RESUMO.json.acima10pct` discrimina **cada um dos 18 pares** com IDs, idade, limite, tokens e veredito. Nenhum texto foi encurtado após observar esse resultado.

## PROPOSTA — menor ajuste, sem implementar nesta rodada

1. Preservar o delta v04 como ganho editorial de projeção, com a contradição do resumo antigo removida, mas **não apresentá-lo como correção do recuperador**.
2. Provar as guardas existentes de segurança/escopo no percurso integrado, garantindo que os controles G03/G04 não chamem recuperação/geração normal. Não criar outra triagem no recuperador.
3. Antes de alterar a seleção, explicitar no contrato já existente o mínimo de contexto confirmado que muda elegibilidade. A correção precisa distinguir incompatibilidade, lacuna e adaptação; ausência de informação não autoriza veto geral. A recusa de cartões e aviso malsucedido não podem eliminar todo conhecimento de transição.
4. Não resolver preenchimento indevido simplesmente baixando o limite global ou exigindo score mínimo. Top2 já falha em P01/N01; um limiar lexical pode eliminar fontes pertinentes com vocabulário diferente. Alterar ranking sem elegibilidade contextual só muda a ordem dos mesmos erros. A bancada deve continuar congelada ao testar uma correção autorizada, preservando C/V/S positivos, recusas e idade incerta.
5. A precisão etária exige preservar a informação de origem no contrato; `number|null` sozinho não representa “aproximadamente”. Não inferir data exata nem inventar faixa para essas BPs.

Nenhuma dessas correções foi implementada. O responsável central pode preparar a menor fatia autorizada com os donos dos chamadores/contratos. Não criar Biblioteca, RAG, skills, memória ou chamadas extras ao modelo.

## Artefatos e limites de comprovação

- `RESULTADOS.json`: 132 registros, IDs, scores/termos, candidatos SQL, exclusões e seus motivos reais, idade, rastros das duas consultas, **bloco projetado integral**, tokens e tempos.
- `MATRIZ-ANTES-DEPOIS.csv` e `PARES-ANTES-DEPOIS.json`: 66 pares correspondentes, sem reclassificar resultados.
- `ORACULOS.json`, corpora A/B, `MANIFESTO-ANTES.json`, `TESTES-FROZEN.json`: versões/hashes fixos antes da execução.
- `EXECUCAO.json`: 134 testes, 44 passaram e 90 falharam.

O bloco foi montado para inspeção; **não foi enviado a modelo real**. As fontes são quatro identidades reais e deltas recebidos, não controles sintéticos usados como prova de acervo. O duplo é sintético e não comprova schema/RLS/storage/banco, acervo completo de 372 BPs, 13 templates, runtime publicado, voz ou fidelidade aos livros originais além da procedência das sínteses recebidas. Nenhum gate encerrado, nenhuma PEND alterada por esta execução.
