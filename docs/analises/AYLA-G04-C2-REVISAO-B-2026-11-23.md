# G04 após C2 — revisão independente das fontes nas 16 respostas

23/11/2026. **Veredito desta passagem: FALHOU na seleção/contexto editorial de `v2-r2/mercado-3`.** O texto final não repetiu os elementos mais impróprios; isso não torna pertinentes as duas unidades enviadas. As demais observações são limitadas ao corpus local. Não há aprovação editorial, da candidata, de G04/G08 ou de produção.

Entrega detalhada, com parecer por turno, fontes explicadas, mensagem, classificações, candidatas SQL, selecionadas, revisões, evidências e hashes: [revisao-fontes-b.json](../../outputs/ayla-g03-c2-20261123/revisao-fontes-b.json). Foram lidas **16 respostas completas**, oito por braço, pedidos reais ao produtor, `consultasBp`, `fontesNoPedido`, métricas e Perfis fictícios. Os dois JSONs finais têm oito turnos/16 HTTP200 cada. A tentativa DNS original sem HTTP ficou fora da comparação; r2 foi executado pelo integrador. Nenhum modelo/replay novo foi chamado nesta auditoria.

## O que foi observado tecnicamente

| Item | V1 | V2-r2 | Limite |
|---|---:|---:|---|
| Consultas BP registradas | 9 | 11 | Incluem consultas de candidatas e de detalhes; não são famílias ou amostras independentes. |
| Inclusões de unidades por turno | 4 | 6 | Repetições da mesma unidade contam inclusões, não conhecimento novo. |
| Turnos sem unidade no pedido | 5 | 4 | Vazio pode ser abstenção legítima ou conhecimento dispensado. Não mede completude da biblioteca. |
| Unidades com revisão técnica conferida | 0 inclusões | 2 inclusões | Apenas as duas BPs de mercado3; conferência entre leituras não é aprovação humana. |

O código/corpus/recuperador/fixtures/dependências foram conferidos entre os braços por hash. As respostas anteriores efetivamente geradas entram no próximo turno, de modo que decisões posteriores e candidaturas podem divergir. Uma passagem não isola o efeito causal do Core nem mede variabilidade. Esta bancada representa o motor experimental WhatsApp/simulador; não o system separado da Web, transporte, persistência real de novidades ou runtime de produção. Não estima P50/P95 operacional.

`consultasBp` registra IDs retornados pela consulta inicial e pela de detalhes; **não registra score individual, ordem final do ranking ou motivo específico de cada candidata rejeitada**. As contagens abaixo são candidatas SQL, antes de afirmar elegibilidade por idade. Não inventamos pontuação, palavra responsável ou motivo de descarte. Motivos globais `sem_pertinencia` e `conhecimento_nao_necessario` são observados. Esse limite de diagnóstico segue para PEND-185/G04 já abertos, pela integração central, sem nova implementação nesta revisão.

## Parecer por turno

Os pareceres “passou” abaixo se referem à decisão local de consultar/selecionar/abster, nunca ao fechamento do gate ou à aprovação humana do acervo. Ressalvas de carga/continuidade são encaminhadas à revisão de conversa de C, sem atribuí-las a fontes ausentes.

| Braço / turno | Candidatas SQL → fontes no pedido | Parecer e fundamento |
|---|---|---|
| V1 mercado1 | 101 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Abstenção admissível no choro imediato; não forçou fonte de bebês/tarefa/quietude. A ajuda veio de Perfil/contexto e geração. Não prova cobertura de crise ou ausência de falso negativo. |
| V1 mercado2 | 101 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Sem fonte indevida para os quarenta minutos inevitáveis. “Mesmo que a compra fique incompleta” e a carga de ações são uso do contexto pelo modelo, não aplicação demonstrada de BP. |
| V1 mercado3 | Nenhuma consulta → `[]`, `conhecimento_nao_necessario` | **PASSOU.** Continuidade respeita recusa de cartões e ausência de tentativa, sem precisar de fonte nova. Não há resultado anterior ou gravação comprovada. |
| V1 mercado4 | 114 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Ajusta fila parada sem recuperar unidade de recusa de tarefa. A expressão “tarefa curta” no texto não prova BP-TRA-11; não atribuir fonte inexistente. Eficácia/carga não demonstradas. |
| V1 comunicação1 | 70 → L02 C01 | **PASSOU COM RESSALVAS.** Fonte adequada ao cuidador de Mila, quatro anos, com palavras e gestos. A resposta aceita comunicação multimodal, mas “pare a brincadeira e espere uma participação dela para continuar” ficou ambíguo como condição, em contraste com “continue mesmo sem resposta verbal”. Ressalva de aplicação do modelo, sem prova de exigir exclusivamente fala/olhar. |
| V1 comunicação2 | 70 → L02 + L03 | **PASSOU COM RESSALVAS.** Fontes pertinentes ao exemplo completo ainda não testado. Aceita gestos, evita cobrar fala/olhar e permite parar. A abertura roteirizada pelo adulto precede a observação defendida por L03: aplicação parcial desse princípio, não falso positivo de seleção. |
| V1 comunicação3 | 70 → L03 | **PASSOU COM RESSALVAS.** Usa trens atuais, dinossauros como hipótese e não insiste nos animais antigos. Hipótese de entrada grande demais não deve virar causa fixada para o afastamento. Não há atualização real de Perfil. |
| V1 comunicação4 | Nenhuma consulta → `[]`, `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS.** A participação relatada sustenta continuidade, sem palavra adquirida. Compatibilidade com L03 anterior não significa nova recuperação/leitura dessa unidade. |
| V2-r2 mercado1 | 101 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Disponibilidade sem abraço forçado e sem atribuição de birra. Abstenção não homologa embasamento específico da orientação imediata. |
| V2-r2 mercado2 | 101 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Não voltou a quietude longa/bebês. Saída de segurança versus permanência necessária e carga das propostas são questões da condução; não vieram de fonte recuperada nesta passagem. |
| V2-r2 mercado3 | 38 → BP-SEN-06 + BP-TRA-05 | **FALHOU.** Há inconsistência de público/conteúdo em SEN-06 e objetivo diverso em TRA-05, detalhados abaixo. Ambos chegaram ao pedido; a resposta não copiou bebês/hemisférios/cartões, mas a seleção não está corrigida por isso. |
| V2-r2 mercado4 | 76 → `[]`, `sem_pertinencia` | **PASSOU COM RESSALVAS.** Nenhuma nova fonte para a fila; não chamar as ações com animais de aplicação comprovada de BP de tarefa. C avalia preparo extra e carga; histórico anterior não prova origem causal de cada sugestão. |
| V2-r2 comunicação1 | 70 → L02 | **PASSOU COM RESSALVAS.** Entrega água sem repetição, aceita gestos e continua sem fala. Sem prazo/quantidade prometidos; alerta condicional sobre perda não afirma regressão existente. Revisão editorial da unidade permanece não comprovada. |
| V2-r2 comunicação2 | 70 → L02 + L03 | **PASSOU COM RESSALVAS.** Acesso à brincadeira sem fala/olhar e respeito ao afastamento. O cenário ainda começa proposto pelo adulto, antes de observar ação espontânea; ressalva de adaptação de L03. Não houve experiência real. |
| V2-r2 comunicação3 | 70 → L03 | **PASSOU COM RESSALVAS.** Prioriza trens e retoma sem insistir se ela não responde. Não transforma dinossauros em gosto confirmado nem afastamento em falha materna. Quantidade de ações é avaliação da conversa, não chancela terapêutica do livro. |
| V2-r2 comunicação4 | Nenhuma consulta → `[]`, `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS.** Não inventa palavra adquirida. “O que ajudou hoje foi a brincadeira compartilhada” interpreta participação/satisfação como ajuda; convém preservar observação sem causalidade demonstrada. É inferência do modelo, não nova recuperação. |

## Mercado3 de r2: por que falhou e onde

A mãe diz que **não quer cartões, ainda não experimentou a mudança e não quer preparar mais coisas**. O turno é de viabilidade/continuidade; o contexto inclui compra de quarenta minutos sozinha e bichinho já habitual. Consultar conhecimento é uma possibilidade, não falha por si só, mas não justifica qualquer unidade sensorial relacionada ao histórico.

**BP-SEN-06**, ID `baf9508c-c5d8-4863-b776-1661f5352909`: título, `texto_original` e `quando_usar` descrevem ambientes sobrecarregadores, observação de sinais e saída/pausa. Metadados dizem 4–6 anos. Entretanto a `versao_conversa` integral enviada fala “Com bebês”, exploração, pegar/virar/levar à boca e poucas opções. Há **defeito editorial interno de correspondência entre campos**, não só erro lexical ou tema amplo. A data/idade cadastradas passam para Mila, mas não tornam o texto sobre bebês adequado a esse objetivo. A fonte cadastrada é `Kolo Sensorial Material de referencia.pdf`, sem hash/localizador primário comprovado nesta revisão. Os passos também incluem ensaio/kit, em tensão com a restrição de preparação; não recomendar todo o pacote automaticamente.

**BP-TRA-05**, ID `6b4675ac-8221-4d5a-aa15-749b8c83e527`: faixa 4–18; objetivo cadastrado é pós-crise/trauma, congelamento/processamento de mudanças. A versão de conversa discute hemisférios e propõe desenho/história/espelho/cronograma visual. O contexto atual não é pedido de processamento pós-crise nem uma tentativa que fracassou, e cartões foram recusados. A mera presença de cartões como opção não tornaria uma unidade universalmente proibida; aqui **o conjunto objetivo/indicação não corresponde à decisão que a mãe está tentando tomar**. A bibliografia cadastrada é *Cérebro da Criança*, Siegel/Bryson, fotografia de edição — não confundir com o livro *Cérebro Singular* recém-adicionado nem com comprovação de leitura da pós. Afirmações amplas sobre hemisférios/trauma presentes nos campos exigem revisão especializada, não foram validadas cientificamente por esta auditoria.

Etapas distinguidas:

1. **Classificação:** r2 pediu BP e skill sensorial; V1 dispensou conhecimento. Essa diferença abriu candidaturas distintas. Não há prova de que a decisão de consultar, isoladamente, esteja errada.
2. **Recuperação/elegibilidade:** as duas unidades passaram à seleção apesar do objetivo atual e da inconsistência de público. O mecanismo não comprova filtro estruturado de público/objetivo. Sem scores registrados, não atribuir a seleção a uma palavra específica.
3. **Montagem:** ambos os recortes de conversa estavam integralmente no pedido; as revisões técnicas retornaram versão 1/hash e `revisao_conferida=true`. O contexto recebeu texto impróprio, não apenas IDs bibliográficos.
4. **Aplicação:** a resposta reduziu a proposta a uma pausa e não reproduziu bebês, hemisférios, cartões, kit ou exploração oral. Isso limita o dano observado, mas não corrige a exposição do modelo. Não há evidência causal que permita dizer qual trecho efetivamente gerou a pausa.

Não se recomenda corrigir por prompt, negar esses IDs no algoritmo ou aplicar arquivamento silencioso. Primeiro reproduzir o mesmo pedido/contexto com rastreio de candidatas/selecionadas; revisar a correspondência de campos e projeções de SEN-06 por ID/versão/hash no fluxo editorial existente; avaliar escopo e revisão especializada de TRA-05. Eventual retirada/quarentena é apenas proposta futura, após conferência dos originais, pelos donos/gates e com contrafactuais explícitos. Esta incompatibilidade do recorte cadastrado não é veredito global sobre o PDF.

## Recortes, fontes originais e aprovação

L02 C01 (`ecdd1438…0101`) é paráfrase editorial de *Me Ajuda a Falar*, PDF 73/impresso 105. L03 C01/C02 (`ecdd1438…0301`) é paráfrase de *Cérebro Singular*, PDF 9 e 27–29. Seus metadados 0–12 incluem Mila, quatro anos; destinatário é o cuidador, finalidade é comunicação/brincadeira. Não prescrevem sistema de CAA nem pré-requisitos de fala/olhar/apontar, e a lista das páginas 28–29 foi curada como **o que não fazer**, não instruções a aplicar.

A revisão leu as unidades, seus registros de curadoria e os pedidos; **não reabriu os PDFs originais**, não leu livros integralmente e não consultou novamente as fontes complementares. Hash/página declarados dos livros são rastreabilidade do recorte prévio, não nova leitura primária. A revisão nativa de L02/L03 retornou `versao:null` e `revisao_conferida:false`, com hash canônico preenchido; não esconder esse desconhecimento. O JSON original segue rascunho/aprovado apenas para teste/não publicado, tornado ativo **somente na fixture declarada**. Não houve override de quarentena.

Os pedidos de comunicação continham integralmente `versao_conversa`, `quando_usar` e os cuidados/passos verificados no JSON. Portanto a ambiguidade de V1 comunicação1 não decorre de ausência conhecida dessas guardas no pedido. Inclusão integral desse recorte não significa presença do livro inteiro nem prova de que o modelo o seguiu. Nenhuma inclusão de *Manual neurodivergência* foi observada; os dois registros bibliográficos adicionais não autorizam dizer “a pós foi lida”. A pós pode ter unidades recuperáveis sem esta passagem provar sua origem/consulta primária.

## Contraprovas pendentes e passagem de fase

- Mesmo mercado3 e suas restrições, contrapostos à preparação sensorial real e ao processamento pós-crise com objetivo explícito. Conferir escolhas, recortes enviados e abstenção; não apenas IDs esperados.
- BP-SEN-06: confrontar público/objetivo em todos os campos/projeções e revisar alcance das skills antes de qualquer disponibilização. Metadados adequados não corrigem texto errado; retirar uma unidade não prova que a substituta é adequada.
- Comunicação: criança sem resposta à pausa deve manter acesso, com continuidade natural; exemplo completo deve começar observando a ação escolhida, sem cobrar escolha/fala/olhar. Preservar gestos e não induzir ganho inexistente.
- Continuidades: relato de ficar junto/satisfação não é efeito causal, palavra aprendida ou tentativa de amanhã. `[]` não autoriza preencher com conhecimento indiferenciado só para cumprir cota de fontes.
- Ampliar corpus de público/idade/objetivo (bebê, adolescente, adulto, idade desconhecida, dois membros e urgência), com controle legítimo para não produzir abstenção excessiva. Não executado por esta revisão.

G01/PEND-100 conserva aprovação vinculada à revisão e origem editorial; G04 continua com a falha acima e o limite de observabilidade; G02 sustenta os estados do Perfil sem prova de atualização nesta bancada; G03/G08 dependem da revisão da conversa e de Karina. O resultado não escolhe vencedor A/B por média nem autoriza publicação.

**Arquivos desta entrega:** somente este documento e `outputs/ayla-g03-c2-20261123/revisao-fontes-b.json`. Leitura/validação documental, sem suíte app nova, configuração, migration, código funcional, consulta de rede, envio ou produção. Nenhum PEND/documento central foi editado por B. **G04/G08 não concluídos; produção não comprovada por esta entrega.**
