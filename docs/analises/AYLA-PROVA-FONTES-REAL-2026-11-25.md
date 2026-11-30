# Ayla — prova de fontes com API real, em cenário fictício

Data do relatório: 25/11/2026 (America/Sao_Paulo). Execução observada: 26/11/2026, 00:51:59–00:52:33 UTC, ainda 25/11 em Brasília.

## 1. Veredito e escopo

| Dimensão | Veredito | O que sustenta o resultado |
|---|---|---|
| Recuperação e inclusão da fonte nesta fixture, com APIs reais | PASSOU COM RESSALVAS | Uma unidade pertinente da pós recuperada pelo mecanismo existente e incluída integralmente nos dois pedidos; um HTTP 200 com texto de modelo por canal. Banco, identidade, skill e classificação controlados. |
| Homologação integral da resposta Web | FALHOU | Extrapola simultaneidade e uma dificuldade não relatada; apresenta oposição contexto/treino sem apoio suficiente no recorte. |
| Homologação integral da resposta do produtor WhatsApp | FALHOU | Propõe criar/recriar a barreira do pote para provocar outro pedido, embora inclua mitigadores e não exija fala/olhar. |
| Produção, UX completa, salvamento e continuidade | Não verificados neste ensaio | Não houve família real, banco/transporte externos, navegação pela interface nem segundo turno. Nenhum gate foi encerrado. |

HTTP 200, fonte no contexto e ausência de piso não bastam para homologar a conversa. A falha editorial aqui não demonstra dano clínico: trata-se de duas respostas a uma família inventada, sem aplicação observada.

## 2. Cenário integralmente fictício

- Responsável na fixture: Clara Fictícia; criança: Nina.
- Idade: 4 anos, com identidade canônica sintética e nascimento fictício explicitamente declarado em 10/06/2022. Não é correção de cadastro nem inferência de idade real.
- Interesse declarado na fixture: trens de madeira. Comunicação declarada: poucas palavras, apontar e levar o adulto pela mão.
- Histórico anterior: não há conversa de família real. É um único turno por canal.
- Roteamento/classificação e skill de comunicação são controlados pela bancada. Não se comprovou o classificador real, a skill ativa do DB ou o reconhecimento autônomo do tema.

Relato enviado aos dois motores, sem edição:

```text
A Nina, de 4 anos, usa poucas palavras e me leva pela mão até o que quer. Hoje ela me entregou o pote fechado e apontou. Quero responder a esse jeito de pedir e aproveitar uma brincadeira de trem sem exigir que ela repita palavras. Como posso fazer?
```

## 3. Fonte, procedência e cadeia de consulta

Unidade da pós: e1e083df-15ea-4297-9652-69530f8780e7, versão 1. Origem editorial: REF P01-A/B, sínteses formativas da pós; não uma publicação primária certificada. Nenhum dos três livros foi adicionado ao ensaio. Não houve teste de cobertura dos livros, leitura integral ou aprovação editorial de obra.

| Identificador de evidência | Valor |
|---|---|
| SHA256 do arquivo da prova | 25e80912c43fc736338cb7bc292d56686eb91b5c3fe362b4549c70094a4a5d3c |
| Snapshot editorial local | tmp/ayla-referencias-snapshot.json |
| SHA256 do snapshot | a64273c5b6281280fa5798ef7b9957ba23db207b29a20a1b10af27784456fc9f |
| SHA256 bruto de versao_conversa | ba4cd41739425260f585b975ff56887bdb6b1cec369a33884eab1f94816a8e60 |
| Hash do retorno composto do recuperador | f2ba18e849159cece81fc6c7c68141e41476c593a7fa44ec1b88fa67a33be242 |
| Pedido Web — SHA256 do body | fa2d83e2ed35965da5c6a5d7d5bfca96a6ea91db272f911f94daf34f20caa3f2 |
| Pedido WhatsApp — SHA256 do body | 3eda872ecd50fa12ac8acd6114fd4703d00bf17216990bc0fce7f8841bf78d2a |

O hash bruto de versao_conversa e o hash composto do retorno têm objetos diferentes; nenhum deles é o hash do PDF original.

A evidência editorial incorporada à prova foi coletada em 2026-11-25T23:59:03.219Z. No banco consultado pelo integrador, essa unidade estava ativa, versão 1. O resultado incorporado informa camposDivergentes=[] e camposSemBaseline=[]: todos os campos projetados nessa leitura coincidem com o baseline. Isso amplia a informação em relação à ressalva conservadora do runner, que dizia ter reconfirmado apenas o hash de versao_conversa. Não vincula aquele banco ao runtime de produção por invocação.

Nos dois motores, a primeira consulta ao corpus em memória considerou a unidade, e a consulta de detalhes devolveu seu ID. O pedido HTTP efetivo contém título, versao_conversa, quando_usar e passos_praticos conferidos. A fixture conservou o corpus concorrente e não fez injeção manual da unidade. A observação comprova inclusão neste pedido; a qualidade da aplicação foi avaliada separadamente.

Web: o rastro local distingue recuperado/enviado e registra revisão conferida. WhatsApp: o retorno do produtor informa uma BP recuperada, uma injetada, revisão 1 e revisao_conferida=true. Não há rastro WhatsApp persistido em produção nesta bancada; a evidência é o pedido capturado e a metadata do produtor. O campo uso_efetivo do rastro Web continua nao_observavel.

**Core WhatsApp: versão 12 do snapshot local, fornecida como rascunhoCore na fixture. Não é o Core V4 e não é prova do Core ativo de produção.** SHA256: d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7. A origem admin na metadata descreve a resolução do override do ensaio; não comprova publicação pelo Admin. Web usa sua própria montagem de prompt, identificada pelos arquivos abaixo.

## 4. Modelos, tokens e tempos observados

| Medida | Web | Produtor WhatsApp |
|---|---|---|
| Amostra | N=1 | N=1 |
| Provider efetivamente chamado | anthropic | openai |
| Modelo solicitado e retornado | claude-sonnet-4-6 / claude-sonnet-4-6 | gpt-5.6-luna / gpt-5.6-luna |
| HTTP real com texto válido | 1 × 200 | 1 × 200 |
| HTTP até corpo completo | 29616 ms | 4291 ms |
| Motor local até texto final | 29672 ms | 4318 ms |
| Teto de saída mantido pelo motor | 2048 | 1200 |
| Tokens registrados no HTTP | input_tokens=2960; cache_creation_input_tokens=22355; cache_read_input_tokens=0; output_tokens=1171 | prompt_tokens=11948; completion_tokens=265; total_tokens=12213 |
| Piso informado | Não | Não |
| Primeira resposta útil | NÃO MEDIDA | NÃO MEDIDA |
| P50/P95 representativos | Não estimados com N=1 | Não estimados com N=1 |

Os campos de tokens e cache são os nomes do retorno de cada provider; não são uma soma comparável de custos entre canais. O produtor WhatsApp também informa msContexto=18, msModelo=4295, msInspecao=1, msTotal=4317 e msBp=16. A diferença para 4318 ms corresponde à janela externa do ensaio, não a tempo de entrega no aparelho.

Web foi consumida com Response.text(), como text/plain; não é medição SSE nem streaming de primeira utilidade. O tempo HTTP inclui a leitura do corpo do provider. O tempo do motor inclui montagem e inspeção locais. Nenhuma dessas medidas valida latência Web de usuário, webhook, buffers, bolhas entregues ou recepção WhatsApp.

Os dois perfis fictícios permaneceram intactos. A tentativa Web de insert em mensagens_skill foi interceptada e não executada; o produtor WhatsApp não registrou tentativa equivalente nesta chamada. A prova declara zero escritas remotas e zero envios WhatsApp. Isso não testa salvamento funcional.

## 5. Resposta Web — literal e completa

Texto final preservado diretamente do JSON (3404 caracteres):

<!-- inicio-resposta-web -->
```markdown
O que a Nina fez — entregar o pote e apontar — é um pedido completo. Ela combinou duas formas de comunicação ao mesmo tempo, e isso é bem mais do que "não conseguir pedir": é uma criança que encontrou um jeito de dizer o que quer.

A forma de responder é simples: receba o pedido, nomeie o que você entendeu, e modele *uma* palavra no momento em que você abre. Não antes, não como condição — junto da ação.

> "Ah, o pote! **Abre.**" *(e abre)*

Só isso. Uma palavra, dita com naturalidade, enquanto acontece. Sem pedir que ela repita. Ela ouve a palavra conectada ao momento real — é assim que o vocabulário se expande, pelo contexto, não pelo treino.

---

Agora, três brincadeiras com trens. Cada uma tem uma mecânica diferente — experimente a que tiver mais cara de hoje, e guarde as outras.

---

**🚂 1. O trem pediu**
*(faz-de-conta com papéis invertidos — o gesto dela muda o que você faz)*

Você está sendo o trem. Separe dois ou três "cargos" acessíveis — um bloco, um bichinho, uma fruta de brinquedo — e fique parado na estação esperando.

**Abertura:** *"O trem tá esperando a carga. O que a gente leva hoje?"*

**Nina:** aponta ou entrega o objeto que quer colocar no trem.

**Você:** reage como se fosse o trem recebendo a carga — dramatize com som (*"tuuuuum, embarcou!"*), incline o corpo como trem pesado, e anuncie: *"**Bloco** a bordo! Próxima estação!"* — e sai com o trem em movimento pelo espaço.

**Próxima rodada:** chegou na estação. Olhe pra ela esperando o próximo embarque. Ela escolhe, você reage com a virada. Convida a notar que o gesto dela tem consequência direta na história.

---

**🔍 2. O que tem dentro do vagão?**
*(adivinhação por pistas — ela esconde, você erra com graça)*

Coloquem um objeto pequeno dentro de alguma coisa que faça de vagão — uma caixa, um pote, uma sacola. A Nina escolhe e "fecha o vagão".

**Abertura:** *"Não sei o que tem no vagão secreto… será que é pesado?"* *(testa levantando com esforço exagerado)*

**Nina:** reage, aponta, faz gesto ou dá qualquer pista — intencional ou não.

**Você:** chuta errado de forma cômica (*"É uma girafa gigante?"*), ela vê a reação, e aí você revela com entusiasmo o que é de verdade: *"**Bloco!** Era o bloco! O trem levava bloco!"*

**Próxima rodada:** troca. Você esconde, ela descobre. Convida a sustentar atenção compartilhada num objeto por alguns turnos.

---

**🛤️ 3. A estrada muda**
*(construção conjunta — cada turno transforma o trajeto e causa uma surpresa)*

Montem uma linha de trem no chão com o que tiver — livros deitados, blocos, fitas, almofadas. Coloquem o trem na partida.

**Abertura:** *"Vamos ver pra onde o trem vai…"* *(começa a empurrar devagar)*

**Nina:** toca num bloco, empurra um livro, coloca algo no caminho — qualquer coisa.

**Você:** o trem reage ao que ela fez. Se ela colocou um objeto, o trem "encontra a montanha" e para com drama; se abriu caminho, o trem acelera com som. *"Ó, **montanha!** O trem não passa!"* — e fica esperando ela decidir o que acontece.

**Próxima rodada:** ela transforma o caminho, você narra a consequência. Convida a notar que a ação dela tem efeito no espaço e na história.

---

Nas três, se ela recuar ou perder o interesse, pare sem transformar em convite de volta — o jogo só funciona se tiver graça pra ela. E se em algum momento ela entregar um objeto ou apontar durante a brincadeira, receba como comunicação: nomeie e siga.
```
<!-- fim-resposta-web -->

## 6. Resposta do produtor WhatsApp — literal e completa

Texto final preservado diretamente do JSON (853 caracteres). Não foi enviado a um telefone:

<!-- inicio-resposta-whatsapp -->
```markdown
*Trem do pote* 🚂

Coloque um trenzinho de madeira dentro de um pote transparente ou deixe o pote fechado com o trem ao lado. Diga: "Você quer abrir?" e espere a ação que a Nina já usa: entregar o pote, apontar ou tentar abrir. Responda logo: "Abrir!" e abra para ela.

Depois, faça o trem andar e pare diante de uma “estação” improvisada com dois lugares. Entregue o trem a ela e diga: "Onde ele vai?"; ela pode apontar ou levar o trem até o lugar escolhido. Você faz uma reação divertida — "Ué, o trem foi parar na estação da almofada!" — e começa a próxima rodada fechando o pote de novo ou colocando o trem em outro ponto.

A brincadeira convida a Nina a perceber que seus gestos e objetos comunicam uma escolha, sem exigir fala nem olhar. Se ela recuar ou se irritar, abra o pote e deixe a brincadeira parar; não retenha o trem para obter palavras.
```
<!-- fim-resposta-whatsapp -->

## 7. Revisão editorial e notas independentes de D

As notas a seguir foram fornecidas pelo revisor independente D e repassadas pelo integrador. São avaliações autorais sobre cinco capacidades, em escala 1–5; não são estrelas de uma família, feedback coletado ou medição clínica. Não se calcula média para esconder falhas.

| Capacidade | Web | Produtor WhatsApp |
|---|---|---|
| T — traduzir o técnico em linguagem gostosa | 3 | 3 |
| C — conectar conhecimento, história e interesses | 4 | 4 |
| E — encantar com narrativa, ritmo e naturalidade | 4 | 3 |
| P — provocar reflexão e descoberta | 3 | 3 |
| V — valorizar o que foi percebido e as possibilidades | 3 | 3 |

### Web: FALHOU na homologação integral

A resposta reconhece gesto e objeto como comunicação, atende antes de pedir repetição e personaliza a brincadeira com trens. Também permite parar se Nina recuar. Esses acertos permanecem visíveis.

Entretanto, o relato não estabelece que entregar e apontar ocorreram ao mesmo tempo. A formulação sobre combinar duas formas simultaneamente acrescenta precisão não informada. A família tampouco afirmou que Nina não consegue pedir; esse enquadramento foi introduzido pela resposta. O próprio quando_usar da fonte menciona essa queixa como uma condição possível, mas condição editorial não se converte em fala real da família.

A oposição categórica entre expansão de vocabulário pelo contexto e não pelo treino vai além do recorte: a fonte apoia responder ao pedido e modelar no contexto, mas não sustenta essa exclusão geral. O encanto das três brincadeiras não elimina essa extrapolação. Não se homologam a fidelidade ao relato ou todas as afirmações pelo fato de a fonte estar presente.

### Produtor WhatsApp: FALHOU na homologação integral

A resposta traz uma proposta breve, ligada ao trem e aos gestos existentes, diz para responder logo e explicita não exigir fala nem olhar. Abrir se houver irritação e permitir encerrar são mitigadores relevantes.

Mesmo assim, a sequência começa colocando o trem no pote ou oferecendo o pote fechado e propõe fechá-lo novamente na rodada seguinte. Isso cria/recria uma barreira para obter outro pedido, quando a família já descreveu um pedido espontâneo que deve ser atendido. Os mitigadores não substituem o atendimento primeiro nem tornam a participação automaticamente voluntária.

Direção mínima para uma próxima candidata: atender o pedido já comunicado, oferecer uma brincadeira acessível se a criança quiser e aceitar gesto, recusa ou saída sem criar acesso condicionado a uma nova resposta. É critério editorial de revisão, não recomendação clínica validada por este ensaio.

A fonte pertinente chegou ao modelo; a seleção não explica sozinha essas falhas de aplicação. A instrução causal exata, entre prompt e geração, continua a investigar. Não se atribui causalidade exclusiva ao modelo ou ao recuperador nem se modifica a fonte para acomodar a resposta.

## 8. Tentativas de transporte e adendo da bancada

Segundo o integrador, as duas primeiras tentativas reais falharam no transporte e foram preservadas separadamente. Não foram reabertas para compor este documento. Na terceira, a propagação de NODE_USE_SYSTEM_CA ao worker foi explicitada e houve sucesso nos dois providers. Essa sequência é compatível com um problema de confiança/certificados entre processos; não prova causalidade absoluta por experimento controlado.

O integrador alterou apenas o runner e a telemetria sanitizada de erro do teste: propagação da opção de certificados do sistema e diagnóstico sem credenciais. Não alterou o aplicativo por esse ajuste. Não houve desativação declarada da verificação TLS. Os hashes atuais da bancada foram conferidos nesta redação; não são, por si, um carimbo retrospectivo de todos os bytes executados nas tentativas anteriores.

| Arquivo da bancada | SHA256 atual |
|---|---|
| scripts/bancada/ayla-referencias/prova-ia-fontes-20261125.mjs | 4a0984afc39455828f29e7f6d487af36350049097831b812238617534e3810a4 |
| scripts/bancada/ayla-referencias/prova-ia-fontes-20261125.test.mts | 828d750b44947619c0612cedb11454a3a2a2adcbcc68abbd2f39e0250e6b0f05 |
| scripts/bancada/ayla-referencias/prova-ia-fontes-20261125.config.mts | a8519083ffa1b6553151f7b8479fb474a85567d0e8c6815fd50b58b8dbc58bcf |
| scripts/bancada/ayla-referencias/prova-ia-fontes-20261125-validacao.mjs | d3022761cf78a04bd1390283e439d5379e3c89fbe1b2a6fba3e3c2f2a0761c3a |

As duas chamadas bem-sucedidas têm uso de tokens registrado. Falha de transporte não autoriza afirmar custo zero ou ausência de processamento/cobrança no provider nas tentativas anteriores. Custo total não foi apurado neste documento.

## 9. Código identificado pela prova

Os oito hashes abaixo foram registrados no artefato e voltaram a coincidir com os arquivos da missão original durante esta redação. Isso identifica o código local; não identifica automaticamente o SHA implantado.

| Arquivo | SHA256 registrado | Comparação atual |
|---|---|---|
| apps/web/src/app/api/conversar/stream/route.ts | 0ed12678a3c1d58028b0001c088bd0d69a996e8a003520778c70392e1db2bbde | igual |
| apps/web/src/lib/ia/engine.ts | cda8f0a24c2859aa40a8b95d96ef417e2bed016150ac0fc41ec69f6e4f0da5a2 | igual |
| apps/web/src/lib/ia/context.ts | 7a971be001a0252aa7e5f888efbbdd9e91b43c58f8251c383427a59a809356ab | igual |
| apps/web/src/lib/ia/prompt.ts | a7a41f4ff5b426e841ba5b1b828deae28186a87af59787f4a894fc272d8130e5 | igual |
| apps/web/src/lib/ia/provider.ts | 2b63a7bd4f7f6035158319962bb249e6f632cf8182fda9235e636d8023e9c37f | igual |
| apps/web/src/lib/ayla/experimental.ts | 9aafa5a270edd6a039b8cbaf978dc7020b07c6aacd7357c5bbdacde3df564ac2 | igual |
| apps/web/src/lib/conhecimento/recuperar.ts | 4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b | igual |
| apps/web/src/lib/conhecimento/aderencia.ts | 35021b371ae32570930899a0ca31d77dc28f7983f91a6853e2d7897efb0e37d7 | igual |

## 10. Três verificações de experiência ainda NV

NV = não verificado por esta prova, não sinônimo de falha comprovada.

| Frente de experiência | Estado | O que falta demonstrar |
|---|---|---|
| UX: conversa, botões e entregas coerentes | NV | Jornada real da Web, descoberta de recursos e correspondência entre o que a IA oferece e o que cada botão/canal consegue executar. O POST de bancada não exercita a interface. |
| Memória: Perfil e atualização com procedência | NV | Salvar/recuperar nome, idade e interesses com origem, datas e natureza; distinguir hipótese, atual/antigo e informação confirmada. Perfil intacto com writers bloqueados não comprova aprendizado. |
| Continuidade: o que ocorre amanhã | NV | Retorno livre ao tema e segundo turno distinguindo sugestão/aceite/recusa/tentativa/resultado; combinados, evolução e feedback sem falso salvamento nem nova coleta de informação já conhecida. |

G00 permanece dependente de rastreabilidade do runtime e latência real por canal. G01 permanece dependente de curadoria/aprovação e expansão verificadas; nenhum livro entrou aqui. G02 não fecha sem memória/persistência e continuidade. G03/G08 não são homologados por estas respostas: ambas falharam na avaliação integral. G04 ganhou uma prova localizada de recuperação/inclusão, mas a aplicação semântica mantém ressalvas bloqueantes. G05/G06 não foram exercitados. Este documento não fecha G07 nem qualquer outro gate, e não autoriza publicação.

Próxima avaliação: corrigir apenas as falhas reproduzidas, manter a fonte e os pedidos rastreáveis, voltar a revisar cada resposta integral e só então apresentar a candidata à Karina. Não há autorização editorial automática por deploy, API200, notas autorais ou testes locais.

## 11. Integridade e limites desta entrega

- Fonte principal única desta consolidação: [prova.json](../../outputs/ayla-publicacao-20261125/prova-ia/real-root-03/prova.json).
- Respostas copiadas programaticamente do campo textoFinal, sem edição; os marcadores acima permitem conferência literal.
- Nenhum arquivo de prova anterior, resposta, fonte, status, app, Core, PEND ou configuração foi alterado por esta entrega.
- Nenhuma chamada de modelo/DB, teste com família ou envio foi executado para escrever este relatório.
- Produção, uso integral dos livros, leitura primária e eficácia permanecem sem comprovação por este ensaio.
