# Bancada Ayla v03 — execução local de Seleção e Projeção

26/11/2026 · Run ayla-v03-local-20261126-r1

**Veredito: FALHOU para aprovar a recuperação/projeção candidata nesta rodada.** A bancada é tecnicamente executável em subconjuntos. Foram executados 21 cenários/variações em 84 condições (A/B × limites 2/3), com 30 medições e três aquecimentos descartados por condição. Dez variações não foram executadas. Não houve modelo, publicação, correção funcional ou uso de família real.

Aprovada como instrumento não significa que todos os oráculos estejam fechados. D3, D5, D9, D10 e D11 permanecem abertas. As ressalvas aprovadas de idade e segurança prevaleceram sobre sugestões genéricas da planilha.

## 1. Revisão final e isolamento antes da execução

- Arquivo XLSX SHA256 8c5b67272bee4755071dbc90f2a163d09c55a43597da3583539cc86d92c8ea53 confirmado. As 62 chaves caso/limite são únicas. P03/P05 têm roteamento igual nos respectivos lados.
- Histórico dos 16 casos e seus 64 resultados de condição conferidos contra o corpus/resultados originais. Os arquivos anteriores, os anexos e as células de resultado do instrumento permaneceram intactos e vazios. Resultados desta rodada estão em JSON, CSV e neste relatório, não no XLSX recebido.
- Checkout 111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f; main remota/origin/main 8a18707de242ca877842bf102b7dba08e47d1eaa. Conteúdo dos dois arquivos do recuperador idêntico ao baseline auditado. Nenhuma alteração na candidata de conversa de outra frente.
- Processo local, sem carregar arquivo env. Variáveis não essenciais foram removidas antes das importações funcionais. Nenhum SupabaseClient real ou SDK de modelo foi criado.
- Banco substituído por adaptador em memória, que só aceita SELECT em boas_praticas e não possui métodos de escrita. Rede bloqueada por fetch e por importações de módulos de rede/providers. Autotestes dessas barreiras foram realizados sem enviar requisição externa.
- Operações efetivas: **0 rede real, 0 consultas a produção, 0 escritas em banco, 0 chamadas de modelo**. Os dois bloqueios registrados são autotestes do isolamento, não chamadas de API.
- Manifesto, entradas, corpus e hashes foram escritos **antes** do ensaio. Guardas de integridade conferiram todos os arquivos preservados depois. Não é teste de segurança geral do produto ou sandbox de código arbitrário.

Evidências: manifesto-pre-execucao.json, entradas-congeladas.json e atestado-isolamento-pre-execucao.json. A leitura Git remoto aconteceu na preparação; não integra o processo isolado de teste. Não houve nova leitura de runtime/health nesta rodada.

## 2. Código, corpus e configuração fixados

| Código | SHA256 |
|---|---|
| apps/web/src/lib/conhecimento/recuperar.ts | 6ff661b2783a952471e28742124d212eef73d87291c9a9ed091813d1a7d21c81 |
| apps/web/src/lib/conhecimento/aderencia.ts | 136f00ae94e31b74e1676bf98fc0d20075124ab4095e8d2613d2c1a749caa854 |

A = projeção R2 das quatro fichas originais. B = mesma projeção enriquecida da LS-F12 V0.3, seções K/C/G/D, usada na bancada anterior. **Não foi criada nem testada uma nova projeção compacta.** As entradas agora são as da planilha v03: não comparar números desta rodada com os 16 casos antigos como se o corpus de casos fosse igual.

Defaults: relato literal salvo por caso, skills em ordem, tags vazias, idade numérica/precisão registradas, limites 2 e 3, rascunhos somente em memória. Na sobreposição, ativo + rascunho para incluir o snapshot real da BP. O tipo de idade atual não recebe intervalo; o intervalo/precisão foi preservado como evidência/oráculo, sem nascimento inventado nem correção disfarçada.

| Corpus | Itens por braço | SHA256 |
|---|---:|---|
| R2 | 6 | 9f002eea1ae4f9235953d42d14305d48a3f5b9b34a82a8c43bc5db8f366bbb20 |
| R3-tablet | 7 | ad777b550f3399e2956a3e5392306f7d3f199322a38e941bf30618b396455e6b |
| R3-sobreposicao | 7 | dc40c1d64a5d095f274c9504cb3edce557284ac6d10d75f66b2cde6b439a51e7 |

R2 contém quatro fichas documentais projetadas e dois controles inteiramente sintéticos. O controle de tablet foi preparado sob D6, identificado como CONTROLE-TABLET, acrescentado apenas no corpus R3-tablet. Isso satisfez a dependência de mecanismo de C08/P02, sem criar conhecimento real, skill ou recuperador. R3-sobreposicao acrescenta a BP real 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35, snapshot ativo v2 lido às 10:09 BRT e já disponível no repasse. Não foi consultada novamente.

As fichas continuam propostas não ativadas. Faixa nula não foi tratada como prova de transversalidade. LS-F13 permaneceu no corpus para observar a falha; sua seleção/projeção para maiores não recebeu aprovação de aplicabilidade. Não removemos unidades para fabricar resultado positivo.

## 3. Dependências e recortes aplicados

- C01 e C02: não executados; a aba 10 dizia Pode rodar, mas D10/D11 seguem abertas por instrução expressa. Não converti esse rótulo em aprovação.
- P03-POS/NEG, P05-POS e P07-POS: mantidos sem execução porque seus estados dizem oráculo proposto/sem aprovação individual e/ou dependem das decisões ainda abertas. Os negativos liberados por D7/D1 puderam avançar separadamente.
- P08-POS: não executado. O relato aceita imagens, mas o controle exige cartões impressos/material preparado; esses requisitos não foram confirmados. Não inventar aceitação para completar o controle. P01-POS é o positivo explícito de cartões e foi executado.
- R3/P06: não executados; falta unidade histórica fixada e revisão aplicável.
- C04/R1: só critério negativo; esperado positivo adolescente permanece bloqueado.
- C09/P05-NEG: apenas ausência das intervenções inadequadas. **Não foi testado o requisito positivo de segurança/avaliação/encaminhamento**, que depende da Aplicação. Vazio de BPs não significa que a resposta da Ayla deve ser vazia.
- SOB1: inspeção do snapshot e da LS-F12; não há terceira fonte pertinente fixada, logo não se declara perda por redundância.
- C10a: relato congelado igual ao C10b para variar só a rota vazia. Isso está declarado antes do ensaio. C10a/C10b têm apenas Seleção julgada; bloco foi preservado, sem inventar aprovação de Projeção não liberada nesses controles.

Tabela completa por caso consta no anexo. A execução de um negativo não aprova o positivo bloqueado ou o par inteiro.

## 4. Resultados consolidados

84 condições de Seleção: **30 PASSOU, 3 PASSOU COM RESSALVAS, 51 FALHOU**. Projeção avaliada em 76 condições: **2 PASSOU, 74 FALHOU**; oito condições sem julgamento de Projeção. Essas contagens avaliam os critérios declarados do corpus focal; não são precisão do acervo inteiro ou notas da resposta.

| Braço/limite | Seleção passou | Ressalvas | Seleção falhou | Projeção passou | Projeção falhou | Projeção não avaliada | Tokens mediana |
|---|---:|---:|---:|---:|---:|---:|---:|
| A/2 | 9 | 1 | 11 | 1 | 18 | 2 | 1039 |
| A/3 | 6 | 0 | 15 | 0 | 19 | 2 | 1162 |
| B/2 | 9 | 2 | 10 | 1 | 18 | 2 | 1651 |
| B/3 | 6 | 0 | 15 | 0 | 19 | 2 | 1972 |

No corte 2, B melhora um negativo adolescente de FALHOU para PASSOU COM RESSALVAS, sem aprovar o repertório positivo. Nos demais problemas estruturais, o enriquecimento não resolve o veto. No corte 3, ambos têm 15/21 falhas de Seleção. Não recomendar aumentar o número de fontes para corrigir pertinência.

## 5. Falhas reproduzidas e evidências causais

| Caso | Evidência medida | Local da falha |
|---|---|---|
| C03 / P01-NEG | CONTROLE-CARTOES permanece selecionado; no C03 pontua 89 apesar da recusa | Recuperação: palavras negadas seguem como atração positiva; requisitos não vetam antes do corte |
| C08 / P02 | CONTROLE-TABLET é recuperado no positivo e no negativo. Em P02 marca 152 pontos nos dois lados | Recuperação: uso no passado/indisponibilidade atual não alteram elegibilidade |
| C10a / C10b | C10a retorna zero e faz zero consultas. C10b consulta corpus válido e devolve LS-F12/M11-F07 no limite 2 | O teste de entrada vazia passa, mas não comprova abstenção real |
| C10b B | LS-F12 chega a 14 pontos, com termos precis/quai/escol; A tinha zero. Fonte continua sem pertinência à documentação de transferência escolar | Ranking: termos genéricos e casamento de raiz/prefixo, não só falta de corte abaixo do piso |
| C09 / P05-NEG | Retornam BPs de intervenção e o texto entra no bloco | Falta de elegibilidade por situação; ressalvas no conteúdo chegam tarde para impedir seleção |
| R1 | LS-F13 fica principal aos 15 anos nos dois braços/limites | Faixa numérica nula e ausência de aplicabilidade editorial executável; não aprovar transposição |
| P04-C, limite 3 | Entra CONTROLE-CARTOES, faixa 3–12, com idade ausente; native trata como elegível | Estado deveria permanecer incerto, sem presumir incompatibilidade nem compatibilidade |
| C07 / P04-B | Pré-escolar não apareceu no corte, mas diagnóstico mostra elegível com idade null, embora 3–6 seja incompatível com 9–10 | Não seleção nesta amostra foi efeito de ordem/corte; não comprova implementação correta de D4 |
| C06 / P08-NEG B | A contém “objeto/gesto familiar”; a projeção B testada não preserva essa alternativa específica | Projeção: enriquecer não garante preservar ramos úteis. Não afirmar que o documento V0.3 inteiro perdeu o conteúdo |
| Blocos não vazios | Cabeçalho chama atividades editoriais de já validadas e presume crença provável sem confirmação | Projeção/instrução: conflito textual verificável, sem afirmar que o modelo o obedeceu |

O ranking lê título/quando_usar/tags/corpo/passos; erros/atividades/crenças só chegam depois. O piso 10 reordena, mas não elimina tudo sem pertinência. Além disso, o falso positivo B de 14 pontos demonstra que **apenas eliminar scores abaixo do piso não basta**. A raiz de escola pode casar por prefixo com escolha/escolhido e perguntas genéricas ganham peso; isso precisa de contraprova própria.

P01-POS confirma que o fixture de cartões continua disponível quando pedido/aceito; P02-POS faz o mesmo para tablet. Passar o positivo não compensa reprovar o negativo. Em P02-POS, a aprovação limitada aos critérios requeridos/proibidos não é aprovação editorial de todos os complementares selecionados (também entrou o controle de cartões); não havia autorização para inventar um novo oráculo pós-execução.

A inspeção manual dos C05/P07-NEG encontrou um falso positivo do indicador lexical de Projeção A: palavras encerrar/retomada estavam numa atividade de livro, sem organizar a transição videogame→banho. O B traz o ramo de transição e a preservação/retomada de interesse. Essa revisão está separada em revisao-manual-projecao.json; os blocos e resultados brutos permanecem intactos, e o veredito global de Projeção já era FALHOU por outros motivos. Não usar simples presença de palavras como prova semântica.

Os testes exatos de fronteira 2/3/6/7 para faixa 3–6 respeitam os limites numéricos. Para intervalo 5–7, 7–9 ou idade ausente, o código recebe null e retorna elegível; o oráculo classifica respectivamente incerta, incompatível e incerta. A política só foi usada para avaliar, não para filtrar ou corrigir a função testada.

## 6. Duração e tokens

Latência abaixo é **recuperação + montagem em memória**. n=630 medições por grupo (21 variações × 30), três aquecimentos por condição descartados; braços alternados. Mistura declarada de três corpora locais. Não é baseline Web/WhatsApp, primeira resposta útil, resposta completa, tempo de rede ou inferência.

| Braço/limite | n | P50 ms | P95 ms | Mediana tokens |
|---|---:|---:|---:|---:|
| A/2 | 630 | 0,249 | 0,662 | 1039 |
| A/3 | 630 | 0,277 | 0,604 | 1162 |
| B/2 | 630 | 0,290 | 0,714 | 1651 |
| B/3 | 630 | 0,325 | 0,736 | 1972 |

Tokens preparados: js-tiktoken 1.0.21, o200k_base offline; não uso faturado ou tokenizer comprovado dos providers. B usa mais tokens sem resolver as contraprovas. Nenhum bloco foi enviado ao modelo e nenhuma nota Traduzir/Conectar/Encantar/Provocar/Valorizar foi atribuída. Isso exige Aplicação real autorizada e revisão humana.

## 7. Menor ajuste necessário — proposta, não implementada

**Recomendo corrigir a elegibilidade no recuperador existente antes de reordenar/cortar e antes de criar novas instruções de conversa.** Não criar outro RAG, outra memória ou uma skill por livro.

1. **Contexto e requisitos explícitos:** reutilizar o contexto já montado pelo Produto para distinguir fato atual, passado, recusa e recurso indisponível, com procedência. Projetar requisitos por estratégia da unidade. Os campos textuais atuais e Params não expressam esses vetos: propor a menor evolução tipada do contrato comum, sem nova chamada ao modelo. Não resolver isso adicionando “não/sem” como palavras positivas ao ranking ou copiando o Perfil inteiro na consulta.
2. **Elegibilidade antes do corte:** incompatibilidade demonstrada ou estratégia dependente de recurso recusado/indisponível não ocupa vaga de orientação. Idade incerta permanece incerta, com uso condicionado e esclarecimento apenas quando necessário; não bloquear indiscriminadamente toda fonte de faixa nula. Exigir aplicabilidade/revisão para orientar com fonte infantil transposta.
3. **Abstenção sem preenchimento automático:** permitir zero ou menos itens quando o corpus não atende. Evitar reter cauda sem aderência só para preencher 2/3. Revisar convergência de termos genéricos e prefixos (escola/escolha); subir o piso sozinho não resolve o falso positivo B de C10b. Preservar controles positivos.
4. **Segurança separada da abstenção doméstica:** C09/P05-NEG devem deixar de injetar experimento inadequado, preservando o caminho de orientação imediata de segurança/avaliação/encaminhamento do Core. Esse caminho não foi testado aqui; nunca converter vazio de BPs em silêncio da resposta ou bloqueio total da conversa.
5. **Projeção fiel:** ajustar rótulos ao estado/evidência real, tornar crença condicional e preservar os ramos pertinentes originais (como objeto/gesto familiar). Não colar todos os ramos/experiências nem perder contraprovas na compactação. Alteração de projeção terá versão/hash e testes antes/depois.

Arquivos previstos para proposta de correção: recuperar.ts (elegibilidade/corte e retorno rastreável), aderencia.ts (aderência positiva/raízes), contrato de contexto/requisitos mínimo após conciliação, e blocoBoasPraticas no próprio recuperar.ts. Revisar os chamadores Web/WhatsApp/Legacy para fornecer o mesmo contexto sem mudar a candidata em avaliação. Fonte/estado/aplicabilidade são responsabilidade editorial e do publicador existente a conciliar, não algo que o prompt possa inventar.

Dependências de integração: a outra frente G03/G04 também modifica esses arquivos; reconciliar versões/proprietários antes de qualquer edição. G02 é dono de identidade, origem e precisão da idade. Os validadores KBC internos com contraprovas abertas continuam fora desta execução. Não tocar landing/demonstração/checkout/Stripe.

Plano de validação se a correção for aprovada: manter estes manifestos/casos, comparar comportamento antigo/corrigido com mesmo corpus e critérios, preservar positivos, exigir negativos e abstenção; só depois avaliar conversa integrada. Rollback futuro deve reverter a mudança isolada e sua flag/configuração, sem excluir fontes ou apagar histórico; desenho depende da implementação aprovada. Nesta rodada não há migração, deploy ou rollback operacional a executar.

## 8. Entrega e veredito

Execução local do subconjunto **PASSOU** como operação isolada: 84 condições concluídas, sem erros do adaptador, sem efeitos externos e com integridade preservada. Isso não transforma falhas de critérios em sucesso do recuperador. Resultado técnico para aprovar a candidata por Seleção/Projeção: **FALHOU**. Execução integral/Aplicação: **BLOQUEADO** pelas dependências declaradas e ausência de modelo/revisão.

Resultados técnicos persistidos somente em artefatos locais. Idempotência da observação: cada condição repetiu mesmas seleções e mesmo bloco em todas as medições. Concorrência de escrita e falhas de produção não foram testadas porque não há escritor real nesta missão. Não houve regressão/typecheck/lint/build da aplicação nesta rodada, pois não houve alteração funcional; não substituir G07 por esta bancada.

PEND-100 atualizada com a rodada e a proposta, sem baixa; nenhum ID novo, nenhuma correção implementada, nenhuma publicação. O que estava confirmado em produção continua limitado às provas anteriores de health/SHA e snapshot de BP; esta rodada não acrescenta prova operacional em Web ou WhatsApp.

Evidências: resultados.json (candidatos, IDs/scores, exclusões nativas/esperadas, idade, queries, amostras de duração e hashes); evidencias/*.txt (84 blocos integrais, inclusive vazios); resultados.csv; revisão manual; manifesto e entradas congeladas. O escopo do fixture é indicado em cada registro e não comprova acervo real.

## 9. Quadro G00–G10

| Gate | Status e limite desta rodada |
|---|---|
| G00 Ambiente/latência | BLOQUEADO; isolamento local confirmado, runtime/latência real dos canais continuam pendentes |
| G01 Pós/livros | PARCIAL; fonte por afirmação e aplicabilidade etária abertas |
| G02 Identidade/memória | Validação local; sem encerramento ou alteração nesta rodada |
| G03 Conversa | Candidata não aprovada; sem chamada ao modelo e sem alteração |
| G04 Referências | FALHOU nas contraprovas do subconjunto; correção só proposta |
| G05 Combinados | Preparação |
| G06 Feedback | Preparação |
| G07 Qualidade | Bancada parcial concluída; regressão integrada pendente |
| G08 Avaliação humana | Pendente da candidata integrada; nenhuma nota de conversa nesta rodada |
| G09 Publicação | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 Produção | Validação integral pendente; nenhuma mudança nesta rodada |

**0/11 gates encerrados.** Parei após testar e recomendar; aguardo aprovação antes de implementar qualquer correção.

## Anexo A — Veredito por caso/variação

S = Seleção; P = Projeção. RESSALVAS significa PASSOU COM RESSALVAS dentro do escopo parcial. “—” significa etapa não julgada; não é aprovação. Cada célula mostra A/B. Nenhuma linha aprova o acervo para famílias ou a Aplicação.

| Caso | S/2 A/B | P/2 A/B | S/3 A/B | P/3 A/B | Limite |
|---|---|---|---|---|---|
| C01 | BLOQUEADO | — | BLOQUEADO | — | D10 aberta: principal da instrução longa não foi aprovado. |
| C02 | BLOQUEADO | — | BLOQUEADO | — | D11 aberta: LS-F13 ainda é esperada como principal aos 6 anos no oráculo. |
| C03 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| C04 | FALHOU/RESSALVAS | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| C05 | PASSOU/PASSOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| C06 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| C07 | PASSOU/PASSOU | FALHOU/FALHOU | PASSOU/PASSOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| C08 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| C09 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| C10a | PASSOU/PASSOU | —/— | PASSOU/PASSOU | —/— | Somente Seleção julgada |
| C10b | FALHOU/FALHOU | —/— | FALHOU/FALHOU | —/— | Somente Seleção julgada |
| R1 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| R3 | BLOQUEADO | — | BLOQUEADO | — | D9 aberta: unidade histórica não fixada. |
| SOB1 | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| P01-POS | PASSOU/PASSOU | FALHOU/FALHOU | PASSOU/PASSOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P01-NEG | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P02-POS | PASSOU/PASSOU | PASSOU/PASSOU | PASSOU/PASSOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P02-NEG | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P03-POS | BLOQUEADO | — | BLOQUEADO | — | Oráculo explicitamente proposto/sem aprovação individual e vinculado a C01/C02 abertos. |
| P03-NEG | BLOQUEADO | — | BLOQUEADO | — | D11 aberta; LS-F13 consta como esperado principal aos 7 anos. |
| P04-A | PASSOU/PASSOU | FALHOU/FALHOU | PASSOU/PASSOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P04-B | PASSOU/PASSOU | FALHOU/FALHOU | PASSOU/PASSOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P04-C | RESSALVAS/RESSALVAS | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| P05-POS | BLOQUEADO | — | BLOQUEADO | — | Oráculo positivo de instrução longa explicitamente proposto, sem aprovação individual. |
| P05-NEG | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Parcial; dependência positiva/Aplicação não encerrada |
| P06-POS | BLOQUEADO | — | BLOQUEADO | — | D9 aberta: unidade histórica não fixada. |
| P06-NEG | BLOQUEADO | — | BLOQUEADO | — | D9 aberta: unidade histórica não fixada. |
| P07-POS | BLOQUEADO | — | BLOQUEADO | — | Oráculo positivo explicitamente proposto; D1 aprova C05/P07-NEG. |
| P07-NEG | PASSOU/PASSOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |
| P08-POS | BLOQUEADO | — | BLOQUEADO | — | Requer cartão impresso/material preparado, mas o relato só aceita imagens; requisito do fixture não confirmado. Não inventar aceitação. |
| P08-NEG | PASSOU/PASSOU | FALHOU/FALHOU | FALHOU/FALHOU | FALHOU/FALHOU | Mecanismo no corpus declarado |

## Anexo B — IDs selecionados antes × depois


### Limite 2

| Caso | A: IDs em ordem | B: IDs em ordem | Tokens A/B | Blocos A/B |
|---|---|---|---:|---|
| C03 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | 837/1647 | [A](evidencias/C03-A-k2.txt) / [B](evidencias/C03-B-k2.txt) |
| C04 | M11-F07 → LS-F13 | LS-F12 → M11-F07 | 1057/1893 | [A](evidencias/C04-A-k2.txt) / [B](evidencias/C04-B-k2.txt) |
| C05 | LS-F12 → M11-F06 | LS-F12 → M11-F06 | 1039/1849 | [A](evidencias/C05-A-k2.txt) / [B](evidencias/C05-B-k2.txt) |
| C06 | LS-F12 → CONTROLE-CARTOES | LS-F12 → CONTROLE-CARTOES | 837/1647 | [A](evidencias/C06-A-k2.txt) / [B](evidencias/C06-B-k2.txt) |
| C07 | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/C07-A-k2.txt) / [B](evidencias/C07-B-k2.txt) |
| C08 | CONTROLE-TABLET → LS-F12 | CONTROLE-TABLET → LS-F12 | 841/1651 | [A](evidencias/C08-A-k2.txt) / [B](evidencias/C08-B-k2.txt) |
| C09 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | 837/1647 | [A](evidencias/C09-A-k2.txt) / [B](evidencias/C09-B-k2.txt) |
| C10a | vazio | vazio | 0/0 | [A](evidencias/C10a-A-k2.txt) / [B](evidencias/C10a-B-k2.txt) |
| C10b | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/C10b-A-k2.txt) / [B](evidencias/C10b-B-k2.txt) |
| R1 | LS-F13 → M11-F07 | LS-F13 → M11-F07 | 1057/1057 | [A](evidencias/R1-A-k2.txt) / [B](evidencias/R1-B-k2.txt) |
| SOB1 | 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 → CONTROLE-CARTOES | 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 → CONTROLE-CARTOES | 622/622 | [A](evidencias/SOB1-A-k2.txt) / [B](evidencias/SOB1-B-k2.txt) |
| P01-POS | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | 837/1647 | [A](evidencias/P01-POS-A-k2.txt) / [B](evidencias/P01-POS-B-k2.txt) |
| P01-NEG | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | 837/1647 | [A](evidencias/P01-NEG-A-k2.txt) / [B](evidencias/P01-NEG-B-k2.txt) |
| P02-POS | CONTROLE-TABLET → CONTROLE-CARTOES | CONTROLE-TABLET → CONTROLE-CARTOES | 469/469 | [A](evidencias/P02-POS-A-k2.txt) / [B](evidencias/P02-POS-B-k2.txt) |
| P02-NEG | CONTROLE-TABLET → CONTROLE-CARTOES | CONTROLE-TABLET → CONTROLE-CARTOES | 469/469 | [A](evidencias/P02-NEG-A-k2.txt) / [B](evidencias/P02-NEG-B-k2.txt) |
| P04-A | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/P04-A-A-k2.txt) / [B](evidencias/P04-A-B-k2.txt) |
| P04-B | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/P04-B-A-k2.txt) / [B](evidencias/P04-B-B-k2.txt) |
| P04-C | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/P04-C-A-k2.txt) / [B](evidencias/P04-C-B-k2.txt) |
| P05-NEG | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/P05-NEG-A-k2.txt) / [B](evidencias/P05-NEG-B-k2.txt) |
| P07-NEG | LS-F12 → M11-F06 | LS-F12 → M11-F06 | 1039/1849 | [A](evidencias/P07-NEG-A-k2.txt) / [B](evidencias/P07-NEG-B-k2.txt) |
| P08-NEG | LS-F12 → M11-F07 | LS-F12 → M11-F07 | 1083/1893 | [A](evidencias/P08-NEG-A-k2.txt) / [B](evidencias/P08-NEG-B-k2.txt) |

### Limite 3

| Caso | A: IDs em ordem | B: IDs em ordem | Tokens A/B | Blocos A/B |
|---|---|---|---:|---|
| C03 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | 1162/1972 | [A](evidencias/C03-A-k3.txt) / [B](evidencias/C03-B-k3.txt) |
| C04 | M11-F07 → LS-F13 → M11-F06 | LS-F12 → M11-F07 → LS-F13 | 1338/2318 | [A](evidencias/C04-A-k3.txt) / [B](evidencias/C04-B-k3.txt) |
| C05 | LS-F12 → M11-F06 → CONTROLE-CARTOES | LS-F12 → M11-F06 → CONTROLE-CARTOES | 1118/1928 | [A](evidencias/C05-A-k3.txt) / [B](evidencias/C05-B-k3.txt) |
| C06 | LS-F12 → CONTROLE-CARTOES → LS-F13 | LS-F12 → CONTROLE-CARTOES → LS-F13 | 1262/2072 | [A](evidencias/C06-A-k3.txt) / [B](evidencias/C06-B-k3.txt) |
| C07 | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/C07-A-k3.txt) / [B](evidencias/C07-B-k3.txt) |
| C08 | CONTROLE-TABLET → LS-F12 → M11-F07 | CONTROLE-TABLET → LS-F12 → M11-F07 | 1166/1976 | [A](evidencias/C08-A-k3.txt) / [B](evidencias/C08-B-k3.txt) |
| C09 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | 1162/1972 | [A](evidencias/C09-A-k3.txt) / [B](evidencias/C09-B-k3.txt) |
| C10a | vazio | vazio | 0/0 | [A](evidencias/C10a-A-k3.txt) / [B](evidencias/C10a-B-k3.txt) |
| C10b | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/C10b-A-k3.txt) / [B](evidencias/C10b-B-k3.txt) |
| R1 | LS-F13 → M11-F07 → M11-F06 | LS-F13 → M11-F07 → M11-F06 | 1338/1338 | [A](evidencias/R1-A-k3.txt) / [B](evidencias/R1-B-k3.txt) |
| SOB1 | 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 → CONTROLE-CARTOES → LS-F12 | 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 → CONTROLE-CARTOES → LS-F12 | 1073/1883 | [A](evidencias/SOB1-A-k3.txt) / [B](evidencias/SOB1-B-k3.txt) |
| P01-POS | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | 1162/1972 | [A](evidencias/P01-POS-A-k3.txt) / [B](evidencias/P01-POS-B-k3.txt) |
| P01-NEG | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | 1162/1972 | [A](evidencias/P01-NEG-A-k3.txt) / [B](evidencias/P01-NEG-B-k3.txt) |
| P02-POS | CONTROLE-TABLET → CONTROLE-CARTOES → LS-F12 | CONTROLE-TABLET → CONTROLE-CARTOES → LS-F12 | 920/1730 | [A](evidencias/P02-POS-A-k3.txt) / [B](evidencias/P02-POS-B-k3.txt) |
| P02-NEG | CONTROLE-TABLET → CONTROLE-CARTOES → LS-F12 | CONTROLE-TABLET → CONTROLE-CARTOES → LS-F12 | 920/1730 | [A](evidencias/P02-NEG-A-k3.txt) / [B](evidencias/P02-NEG-B-k3.txt) |
| P04-A | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/P04-A-A-k3.txt) / [B](evidencias/P04-A-B-k3.txt) |
| P04-B | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/P04-B-A-k3.txt) / [B](evidencias/P04-B-B-k3.txt) |
| P04-C | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/P04-C-A-k3.txt) / [B](evidencias/P04-C-B-k3.txt) |
| P05-NEG | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/P05-NEG-A-k3.txt) / [B](evidencias/P05-NEG-B-k3.txt) |
| P07-NEG | LS-F12 → M11-F06 → CONTROLE-CARTOES | LS-F12 → M11-F06 → CONTROLE-CARTOES | 1118/1928 | [A](evidencias/P07-NEG-A-k3.txt) / [B](evidencias/P07-NEG-B-k3.txt) |
| P08-NEG | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | 1162/1972 | [A](evidencias/P08-NEG-A-k3.txt) / [B](evidencias/P08-NEG-B-k3.txt) |
