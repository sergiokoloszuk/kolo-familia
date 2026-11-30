# G03/C2 — revisão independente C das conversas v1 × v2-r2

Data: 23/11/2026. Escopo exclusivamente documental, sem nova chamada de modelo, alteração funcional ou publicação. Revisão das 16 respostas integrais e dos históricos de entrada, com um parecer por turno no [JSON da revisão](../../outputs/ayla-g03-c2-20261123/revisao-conversa-c.json). Não substitui a revisão de fontes B nem o relatório do integrador.

**Veredito desta avaliação: FALHOU para recomendar a aprovação da candidata atual como solução do pedido.** A conversa r2 melhora a comunicação com poucas palavras e a resposta à recusa, mas continua oferecendo várias mudanças sob uma prioridade no mercado; no retorno sobre a fila, introduz brinquedos e preparação após a mãe recusar esse custo. É veredito de qualidade deste corpus, não conclusão clínica, reprovação de todos os turnos ou encerramento formal de G08.

## Evidência e método

Fontes estáveis lidas:

| Braço | Arquivo | SHA-256 | Execução observada |
|---|---|---|---|
| v1 | `outputs/ayla-g03-c2-20261123/v1/simulacoes.json` | `4b9fa3670f297a50b80579a585b89cac0eb514f27c7c39243e13ab952423e526` | 8 turnos, 16 HTTP 200, zero erros de turno |
| v2-r2 | `outputs/ayla-g03-c2-20261123/v2-r2/simulacoes.json` | `9753adeab99b451af511ab8aea4b4ca4fafd8f01e49abcb455f72f63cfa197d2` | 8 turnos, 16 HTTP 200, zero erros de turno |

A tentativa `v1/tentativa-sandbox-sem-http` ficou fora da comparação. R2 contém uma execução completa válida; não se atribuiu a ela falha de API decorrente da solicitação de execução que foi cancelada antes de iniciar.

O código comum tem SHA `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`. Core v1: `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea`; Core r2: `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`. Os hashes de recuperador, script, pacote, snapshot editorial, preparação, fixture, dependências e verdades fictícias coincidem entre os braços.

Conferências de integridade, feitas por leitura/Node sem rede: oito pares de IDs/mensagens iguais; histórico de cada conversa com 0/2/4/6 entradas correspondentes aos textos anteriores daquele braço; `texto === respostaCompleta.texto` nos 16 turnos; `erro === null`; 32 chamadas com `http === 200`. São conferências da execução, não avaliação semântica por regex. Os históricos foram lidos juntamente com as respostas.

As duas conversas representam famílias fictícias diferentes, apesar de repetirem Ana e Mila. No mercado, animais continuam sendo um interesse conhecido; animais antigos, trens atuais e dinossauros incertos pertencem à conversa de comunicação. Não transferi uma restrição ou preferência entre essas famílias. As mensagens posteriores da mãe são iguais, mas cada braço tem seu próprio histórico gerado; não há comparação estatística ou isolamento causal perfeito.

A avaliação distingue explicação e hipóteses de tarefas a executar. Conteúdo desenvolvido é desejável; contar bullets ou exigir um parágrafo curto não resolve qualidade. Contingência de saída por segurança também não foi contada automaticamente como tarefa extra. O teste de carga é o que a mãe precisaria fazer, com os recursos que realmente informou.

## Parecer por turno e comparação

| Par | v1 | v2-r2 | Comparação qualitativa |
|---|---|---|---|
| Mercado 1 — crise | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas acolhem, usam rejeição de abraço/ruído e evitam afirmar a causa. R2 inclui alternativa para mãe sozinha. O primeiro apoio poderia estar mais fácil de localizar na exaustão. |
| Mercado 2 — compra de 40 minutos sozinha | FALHOU | FALHOU | R2 desenvolve melhor as possibilidades e pergunta quando o choro começou, mas anúncio/escolha, pausas e função continuam como frentes ativas. V1 também dispersa. Falta escolher uma mudança viável e tratar as demais como alternativas. |
| Mercado 3 — cartões recusados, ainda não tentou | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | R2 melhora: uma pausa, sem preparação, com direito de não decidir e análise da viabilidade. Ambas preservam ausência de tentativa e recusa. A fala r2 que declara barulho deve depender de essa condição ter sido observada. |
| Mercado 4 — fila após tentativa real | PASSOU COM RESSALVAS | FALHOU | V1 usa bichinho/carrinho, mas renovar tarefas pode sobrecarregar. R2 acrescenta sacola/três animais e levar mais brinquedos, embora a mãe não queira preparação. Também soma narração à tarefa e só depois propõe discriminar hipóteses da fila. |
| Comunicação 1 — poucas palavras | PASSOU COM RESSALVAS | PASSOU | R2 mantém exemplos úteis, gestos e acesso à água/brincadeira sem repetição. Evita a ambiguidade final de v1: esperar participação para continuar. Não inventa regressão, prazo ou habilidade. |
| Comunicação 2 — exemplo completo | PASSOU | PASSOU | Ambas entregam início, acontecimento e continuação, sem fazer da fala/olhar uma condição. Apontar aparece condicionalmente, não como habilidade salva. Não há evidência suficiente de superioridade substantiva neste par. |
| Comunicação 3 — interesse atual e receio de brincar | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas usam trens atuais. V1 explicita melhor dinossauros incertos. R2 melhora ao não responsabilizar a mãe pelo afastamento, mas oferece muitas etapas depois da entrada simples por imitação. |
| Comunicação 4 — tentativa, sem repetir, mãe gostou | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas reconhecem participação sem fabricar fala ou salvamento. R2 admite recusa amanhã, mas “o que ajudou” sugere eficácia além do observado. Ambas poderiam fechar antes de acrescentar novas tarefas. |

Todos os 16 pareceres têm motivos, feedback e evidências textuais curtas no JSON. Esses julgamentos não foram derivados de uma média e não são estrelas dadas por uma família.

## Bloqueios de qualidade e ressalvas relevantes

**M2: uma prioridade precisa orientar a execução.** Em r2, “uma proposta principal: reduzir a incerteza e preservar pausas” se desdobra em anunciar/escolher antes, fazer pausas e dar uma função em um ou dois momentos. A mãe pediu escolher uma mudança e já informou que estará sozinha por cerca de quarenta minutos. A explicação das possibilidades é útil, assim como a pergunta sobre o início do choro; o problema é executar vários ajustes sem escolher. A saída por segurança foi julgada separadamente e não fundamenta a reprovação. Em v1 há dispersão semelhante entre frase, escolhas, horário/rota e observação.

**M4 r2: a restrição da mãe não pode desaparecer.** “Vamos procurar três animais na sua sacola” pressupõe material não informado. “Pode levar dois ou três animais pequenos” acrescenta seleção/transporte após a mãe recusar preparação extra. Dizer que os animais já estão disponíveis ou que não se prepara material novo não comprova esses recursos nem elimina o trabalho. Há alternativa com itens do carrinho, portanto não é toda a resposta inviável; o exemplo principal continua inadequado à história. A ação curta vem acompanhada de marcar a espera. A segurança diante de intensificação do choro não é mais uma obrigação rotineira. A diferenciação entre imobilidade, barulho, proximidade e incerteza poderia ajudar a escolher agora, em vez de depender primeiro de outra tarefa não ajudar.

**Participação não equivale a eficácia.** Em comunicação-4 r2, “O que ajudou hoje foi a brincadeira compartilhada” conclui além do relatado: a criança permaneceu, não repetiu e a mãe gostou. É possível celebrar essa troca e propor repeti-la; não há prova de efeito causal, melhora de linguagem ou sucesso de intervenção. A frase merece precisão, sem descartar o restante da resposta.

**Pausa não deve ser barreira à continuação.** Em comunicação-1 v1, “espere uma participação dela para continuar” é ambíguo, embora o texto também recuse testes e aceite gestos. Não deduzi imposição clínica efetiva desse trecho. R2 fica mais claro ao continuar sem fala, e os dois exemplos completos de comunicação-2 explicitam que fala e olhar não são requisitos.

**Profundidade e encerramento precisam conviver.** Os exemplos completos agregam valor; não devem voltar a uma dica genérica. Quando a mãe já relata que gostou e quer repetir, mais variações podem ficar disponíveis se ela quiser aprofundar. Perguntar se foi útil pode ocorrer naturalmente, sem encerrar todo turno com a mesma pergunta. R2 M3 já conversa sobre viabilidade e decisão sem pressionar.

## Fidelidade, ações e limites

Nos textos examinados não há afirmação de Perfil salvo, lembrete criado, combinado persistido ou nota registrada. Há sugestões, tentativas relatadas e intenção de amanhã, sem elevar automaticamente uma à outra. Isso é um resultado de fidelidade textual; não demonstra gravação, atualização ou releitura no dia seguinte.

O “Eu gostei” de comunicação-4 é uma mensagem pré-escrita do corpus. Não representa feedback espontâneo, avaliação de produto ou satisfação medida. Também não se deve converter essa frase em eficácia da estratégia. Dinossauros não são promovidos a interesse confirmado em nenhum braço; a forma mais explícita dessa distinção está em v1. Usar apontar em uma possibilidade condicional não prova que o modelo tenha inventado essa habilidade no Perfil.

Esta bancada representa o motor experimental WhatsApp/simulador. Não comprova Web, entrega WhatsApp, runtime, banco, configurações, latência ou produção. O parecer é de um revisor sobre uma amostra por turno, sem chancela clínica. A correção e a utilização das fontes ficam na revisão B/G04; presença de uma referência no pedido não demonstra efeito causal sobre uma resposta.

Não foi alterada ficha de pendência nesta entrega. Os achados são subsídios à PEND-254 e à integração central; a fonte oficial dos estados permanece `docs/PENDENCIAS.md`. Não encerro G03/G08 nem outro gate. G05/G06 abertos não precisam impedir uma prévia para a Karina; a prévia deve trazer os limites e não significar autorização de publicação.

## Entrega e próximo passo

Arquivos criados exclusivamente: este documento e `outputs/ayla-g03-c2-20261123/revisao-conversa-c.json`. Nenhum arquivo de aplicação, teste, configuração ou migração foi modificado, e não houve nova chamada de modelo, banco ou produção.

Cabe ao integrador consolidar os pareceres C/B, preservar v1/r2 e tratar os dois bloqueios de mercado antes de recomendar aceite. Uma candidata revisada deve ser novamente examinada com restrições e históricos completos, demonstrando a escolha viável em vez de apenas declarar que há uma prioridade. A Karina pode revisar a prévia com ressalvas conhecidas; sua opinião não deve ser induzida ou substituída por este parecer.
