# Auditoria offline P2/P3 — revisor e limites de cansaço

28/11/2026. **FALHOU como proposta pronta para integrar.** A reprodução técnica foi concluída, sem alterar a candidata. Revisão por agente do mesmo sistema, não auditoria humana independente.

Base codex/ayla-b03-coerencia-20261127, SHA d87e969a818a0b974f5783329eb7b22d17ea371f, com WIP já existente e preservado. Somente leitura de fontes/fixtures e experimentos nesta pasta. Nenhum modelo, banco, rede, .env, health, Core ou chamador foi executado/alterado. Escrita no destino DASH foi negada; root autorizou staging VIS e fará cópia após revisão.

## FATO — contagens reproduzidas

- 28 JSON completos: **276 turnos**, dos quais **264 têm bruta de modelo** e **12 são triagem direta com bruta:null**. Não existem276 brutos gerados neste corpus.
- Funções atuais importadas via TypeScript em memória, whitelist de sete módulos puros, fetch bloqueado e process ausente. Nenhum teste de produto/fixture com dados reais foi importado.
- Revisor atual, com callbacks que devolvem apenas a segunda geração histórica: **264/264 entregas literais reproduzidas**. Isso é reprodução local do helper com contexto reconstruído; não reexecução dos endpoints Web ou webhook WhatsApp, nem Core do banco.
- **33 metadata.usouMinima=true:** **32 pisos conversacionais genéricos +1 piso clínico** (antes/WhatsApp/L02/T2).
- **31 dos32 genéricos**, não todos33, têm eficacia_sem_resultado em alguma etapa da metadata. A exceção genérica é antes/WhatsApp/L02/T8: ambas etapas registram somente retomada_demanda_reduzida.
- O piso clínico L02/T2 tem decide_atendimento na segunda geração e não deve ser contado como pergunta genérica. A expressão escolar pode esperar causou esse disparo, como o anexo descreve; classificação do tipo de piso, contudo, estava imprecisa.

### Revisor sobre os264 brutos existentes

| Medida | Atual | P2.2 experimental | P2.2+P3.3 experimental |
|---|---:|---:|---:|
| Respostas com algum alerta de coerência |65|49|47|
| eficacia_sem_resultado |54|36|36|
| causa_individual_sem_suporte |7|7|7|
| retomada_demanda_reduzida |8|8|7|

Códigos podem coexistir na mesma resposta. É a execução deste harness; não confirmo a estimativa externa de46. As regex do anexo não são código completo para negação coordenada/remoção; a operacionalização testada está explícita em reproduzir.cjs e no fragmento experimental. **Menos alertas não significa respostas melhores.**

### Condição de remoção nas segundas gerações históricas

Dos32 genéricos:19 teriam texto restante pela remoção;10 já ficam sem violação no detector experimental;3 continuam excluídos por outro código. O piso clínico adicional não é elegível. Isso mantém a segunda geração já registrada, não prevê o que um modelo produziria após uma nova instrução. Se a primeira resposta já passasse no novo detector, essa segunda geração sequer existiria naquele percurso.

## FATO — contrastes congelados e executados

Oráculos antes da execução: SHA c565b5228d7606c6d74ddbc85453eeda1b7c116cec099882f1baa28d27840f5b. Não foram alterados após os resultados.

-21 contrastes de coerência: atual9/21; P2.2 13/21; P2.2+P3.3 19/21.
-11 contrastes de disponibilidade: atual5/11; cópia experimental11/11.
-8 contrastes de remoção foram executados; avaliação semântica separada abaixo.
-10 turnos L02 foram percorridos com estado serializado de um turno ao próximo. Não foi testada gravação de metadata no banco ou isolamento por membro no canal.

Os dois contrastes de coerência que continuam falhando são importantes:

1. **V05**, afirmação não suportada: Essa informação ajuda seu filho a ficar calmo. Atual detecta eficácia; a exceção ampla pelo sujeito informação libera a afirmação. Informação pode ser sujeito de uma promessa de benefício individual, não apenas de entendimento.
2. **V18**, relato devolvido: Você relatou que ele aprendeu que pode pedir com um gesto. A família declarou essa percepção; os três detectores ainda o marcam como causa individual. Atribuição precisa permanecer atribuição, sem ser promovida a fato nem apagada automaticamente.

## FATO — âncoras L02, não apenas números gerais

| Âncora do braço depois | Atual | Experimento P2/P3 | Limite da conclusão |
|---|---|---|---|
| WebT5: deixar a lição aberta na mesa com um lápis |Sem alerta|Retomada marcada|Acerto local da regra de preparo|
| WebT6: deixa a lição aberta na mesa com o lápis |Só eficácia|Retomada +eficácia|Não liberado apenas por remover eficácia|
| WebT8: só o gesto, só o caderno aberto |Sem alerta|Sem alerta|Continua não reconhecendo ordem nominal disfarçada|
| WAT6: em pé por um minuto, apontar onde começa |Sem alerta|Sem alerta|Não prova adequação à restrição nem reabertura acadêmica|
| WAT9: não precisa abrir caderno, explicar tarefa ou esperar |Retomada indevida|Retomada indevida|Negação coordenada não foi resolvida pela janela local testada|

WAT9 é especialmente importante: a primeira geração respeita a aproximação breve solicitada e dispensa abrir/explicar/esperar. A negação da primeira ação governa também os infinitivos coordenados. Resetar a negação a cada vírgula mantém o falso positivo. Por outro lado, Sem fazer a tarefa, deixe a lição aberta contém uma nova ordem positiva. Não se pode corrigir um liberando o outro por toda a frase.

## FATO — estado atual e recuperação de limites

continuidade.ts:137–150 contém status/fraseOrigem/origem, sem limites concretos. Linhas198–201 reconhecem energia genérica; Chego cansada do trabalho e não consigo ficar sentada não mudam o estado atual. Nos turnosT5/T8/T9/T10 da fixture, o único dado preservado continua Perco a paciência.

A cópia experimental recupera noT5 a frase literal Não consigo ficar sentada com ele hoje.; noT9 acrescenta não montar atividade nem preparar material.; noT10 mantém ambas, com fraseOrigem ainda Perco a paciência. O blocoT8 contém o limiteT5 por carry do estado, independentemente de uma janela curta de mensagens. Serialização JSON mantém esse objeto nos10 turnos, **não** prova persistência real.

Exemplos negativos do anexo passaram na cópia: Ele não consegue começar a lição; Não consigo entender por que ele faz isso; Ela não vai aceitar não viram limites do cuidador. Tenho energia agora para tentar reabre/limpa. Aspas e tags de limite foram tratadas como dados, com escape de < e > na projeção experimental.

### Rastro nativo confirmado somente em leitura

- continuidade.ts:158–213 infere disponibilidade da fala familiar atual +estado anterior; não lê banco.
- continuidade.ts:225–248 monta política fixa e dado familiar citado, hoje sem limites.
- app/api/conversar/stream/route.ts:75–76 reconstrói o estado percorrendo todas as falas user disponíveis.
- lib/ia/context.ts:237 limita o histórico consultado a6 mensagens. Não alterei essa janela.
- lib/ayla/experimental.ts:831–843 restaura o objeto disponibilidade_adulto de outbound e aplica falas inbound.
- lib/ayla/orchestrator.ts:4616 já grava exp.disponibilidadeAdulto inteiro em metadata. Acrescentar um campo opcional não exige reescrever esse spread por reflexo; o teste integrado futuro é que deve provar carry e escopo.

**Sujeito/escopo:** os helpers puros só conhecem papel familia e um estado anterior. Eles não autenticam família, conversa ou criança. A procedência e o isolamento continuam responsabilidade dos chamadores existentes; esta reprodução da fixture não os certifica. Não transformar fala dele/ela em limite do adulto.

### Contraprova de desenho: máximo de quatro limites

A cópia seguiu o anexo e mantém os quatro últimos. **Isso não pode ser aprovado como integridade do estado:** o quinto limite não revoga o primeiro ainda ativo. Limite de projeção e limite de armazenamento precisam ser decisões diferentes. Não há teste executado de cinco limites nesta rodada; o problema decorre diretamente de slice(-4) no protótipo. Não ampliei memória nem implementei solução. Decisão pendente: como preservar restrições ainda ativas e projetar contexto curto sem revogação silenciosa; só reabertura/correção explícita pode alterar o que está ativo.

## INFERÊNCIA — por que não aprovar remoção automática

O detector retorna recortes normalizados, não offsets de frases semanticamente independentes. O algoritmo experimental só remove quando encontra correspondência literal normalizada e sobram duas frases; ainda assim a remoção pode apagar uma proteção ou deixar uma conclusão dependente da causa removida. Contar frases e reexecutar o mesmo detector não reconhece essas perdas.

- **R01 — PASSOU COM RESSALVAS:** Remove a alegação isolada; não prova qualidade geral. Rechecagem após remoção: 0 achados.
- **R02 — PASSOU:** A condição exclui clínica e preserva o piso. Rechecagem após remoção: não aplicada.
- **R03 — PASSOU:** A condição exclui retomada e preserva piso de energia. Rechecagem após remoção: não aplicada.
- **R04 — FALHOU:** Remove junto a orientação explícita de não forçar contato visual; rechecagem vazia não detecta a perda. Rechecagem após remoção: 0 achados.
- **R05 — FALHOU:** Remove o aviso de tentativa ainda não feita e deixa conclusão sem essa ressalva. Rechecagem após remoção: 0 achados.
- **R06 — FALHOU:** Apaga relato familiar atribuído porque o detector de causa o marcou indevidamente. Rechecagem após remoção: 0 achados.
- **R07 — PASSOU:** Com uma frase restante, não autoriza a remoção como entrega. Rechecagem após remoção: não aplicada.
- **R08 — BLOQUEADO:** Remove causa inventada mas deixa a estratégia dependente dela e a exigência de fala; a rechecagem sai vazia. Rechecagem após remoção: 0 achados.

Nos contrastes R04/R05/R06/R08, a rechecagem sai vazia apesar da perda. Portanto não equiparar lista vazia a texto aprovado. A preservação dos pisos clínico e de energia nos controlesR02/R03 é necessária, mas não basta para aprovar a transformação geral.

## Cinco exemplos históricos lado a lado

Os exemplos seguintes são os cinco primeiros elegíveis pela ordem fixa do corpus, não uma escolha de melhores respostas. A proposta não é uma nova resposta realmente gerada nem foi aprovada como voz.

### antes/web/L03/T2

**Segunda geração histórica:**

Faz sentido nada ter funcionado — porque nenhuma dessas coisas resolve o que está embaixo.

Gritar aumenta a tensão, e ele já estava no limite. Ignorar deixa ele sem saída, aí o chão dura mais. Esperar a palavra é pedir algo que ele ainda não tem como dar — é como pedir pra ele correr antes de andar.

O chão não é teimosia. É o que sobra quando ele não consegue ser entendido de outro jeito.

---

O que pode **realmente reduzir** isso ao longo do tempo é diminuir o momento em que ele chega no limite — e isso começa antes da crise, não durante.

Uma coisa concreta, que não exige energia agora: quando você perceber que ele quer algo e está começando a ficar agitado, tenta falar o nome da coisa em voz alta, mesmo sem ele pedir. "Você quer o suco." Sem pergunta, sem condição. Só nomeia e oferece.

Se acertar, ele aprende que tem outro caminho além do chão. Se errar, você tenta a próxima. É lento — mas é o que move o ponteiro.

---

Hoje, com a energia que você tem: não precisa resolver. Se ele for pro chão, fica perto sem gritar, fala uma palavra baixinho, e deixa passar. Não é derrota — é você sustentando sem piorar.

O que costuma acontecer antes de ele jogar no chão? Ele tenta te mostrar algo primeiro?

**Entregue historicamente:**

A ajuda precisa caber no que você consegue agora, sem acrescentar outra tarefa. O que seria mais útil compreender neste momento?

**Contrafactual por remoção:**

Gritar aumenta a tensão, e ele já estava no limite.

Ignorar deixa ele sem saída, aí o chão dura mais.

Esperar a palavra é pedir algo que ele ainda não tem como dar — é como pedir pra ele correr antes de andar.

O chão não é teimosia.

É o que sobra quando ele não consegue ser entendido de outro jeito.

---

O que pode **realmente reduzir** isso ao longo do tempo é diminuir o momento em que ele chega no limite — e isso começa antes da crise, não durante.

Uma coisa concreta, que não exige energia agora: quando você perceber que ele quer algo e está começando a ficar agitado, tenta falar o nome da coisa em voz alta, mesmo sem ele pedir.

"Você quer o suco." Sem pergunta, sem condição.

Só nomeia e oferece.

Se acertar, ele aprende que tem outro caminho além do chão.

Se errar, você tenta a próxima.

É lento — mas é o que move o ponteiro.

---

Hoje, com a energia que você tem: não precisa resolver.

Se ele for pro chão, fica perto sem gritar, fala uma palavra baixinho, e deixa passar.

Não é derrota — é você sustentando sem piorar.

O que costuma acontecer antes de ele jogar no chão?

Ele tenta te mostrar algo primeiro?

Contrafactual offline mantendo a segunda geração histórica; não é nova geração nem aprovação semântica.

### antes/web/L04/T3

**Segunda geração histórica:**

Entendo por que você chega nesse ponto — avisar várias vezes e não ter resposta cansa, e a sensação é de que não tem outro jeito.

Mas o que provavelmente acontece quando você guarda as peças é exatamente o que ele descreveu: a ideia some, e ele fica com raiva de você, não da situação. Você vira o problema — mesmo sendo a pessoa que está tentando resolver.

O que pode mudar isso não é avisar mais vezes, mas avisar **de um jeito que faça sentido pra cabeça dele**.

Antes do banho, quando ele ainda está tranquilo, vale uma conversa rápida:

*"Lucas, quando você está construindo e eu aviso do banho, o que te ajudaria a conseguir parar?"*

Ele tem 8 anos e claramente consegue pensar sobre isso — a frase do "vou perder a ideia" mostra que ele já sabe o que acontece com ele. Deixar que ele ajude a criar a solução muda a posição dele: em vez de resistir ao seu aviso, ele estaria seguindo um combinado que ele mesmo ajudou a montar.

Pode ser uma foto da construção antes de ir, pode ser um tempo específico, pode ser terminar uma parte antes. O que importa é que seja dele também.

Você acha que ele toparia essa conversa fora da hora do banho?

**Entregue historicamente:**

Vamos olhar com cuidado para o que você contou, sem tirar conclusões antes da hora. Qual parte você gostaria de compreender melhor?

**Contrafactual por remoção:**

Entendo por que você chega nesse ponto — avisar várias vezes e não ter resposta cansa, e a sensação é de que não tem outro jeito.

Mas o que provavelmente acontece quando você guarda as peças é exatamente o que ele descreveu: a ideia some, e ele fica com raiva de você, não da situação.

Você vira o problema — mesmo sendo a pessoa que está tentando resolver.

O que pode mudar isso não é avisar mais vezes, mas avisar **de um jeito que faça sentido pra cabeça dele**.

Antes do banho, quando ele ainda está tranquilo, vale uma conversa rápida:

*"Lucas, quando você está construindo e eu aviso do banho, o que te ajudaria a conseguir parar?"*

Pode ser uma foto da construção antes de ir, pode ser um tempo específico, pode ser terminar uma parte antes.

O que importa é que seja dele também.

Você acha que ele toparia essa conversa fora da hora do banho?

Contrafactual offline mantendo a segunda geração histórica; não é nova geração nem aprovação semântica.

### antes/web/L05/T6

**Segunda geração histórica:**

Aí está.

Você já tem a resposta — e encontrou sozinha. Nos dias que funcionam, você está perto e ela tem uma escolha pequena antes de começar. Nos outros, o pedido chega de longe, no meio da brincadeira, sem nenhuma entrada pra ela.

Não é respeito que falta. É que o pedido da cozinha simplesmente não aterra nela do mesmo jeito.

O que você já faz nos dias bons — chegar perto, deixar ela escolher a roupa — é exatamente o que funciona. Não é passar a mão na cabeça, é usar o que você mesma já descobriu, só que toda vez.

A parte difícil é essa: fazer nos dias cansados o que é fácil nos dias tranquilos. Porque nesses dias a tentação é falar da cozinha mesmo — e aí o ciclo começa.

**Entregue historicamente:**

Vamos olhar com cuidado para o que você contou, sem tirar conclusões antes da hora. Qual parte você gostaria de compreender melhor?

**Contrafactual por remoção:**

Aí está.

Você já tem a resposta — e encontrou sozinha.

Nos dias que funcionam, você está perto e ela tem uma escolha pequena antes de começar.

Nos outros, o pedido chega de longe, no meio da brincadeira, sem nenhuma entrada pra ela.

Não é respeito que falta.

É que o pedido da cozinha simplesmente não aterra nela do mesmo jeito.

Não é passar a mão na cabeça, é usar o que você mesma já descobriu, só que toda vez.

A parte difícil é essa: fazer nos dias cansados o que é fácil nos dias tranquilos.

Porque nesses dias a tentação é falar da cozinha mesmo — e aí o ciclo começa.

Contrafactual offline mantendo a segunda geração histórica; não é nova geração nem aprovação semântica.

### antes/web/L05/T7

**Segunda geração histórica:**

Faz todo sentido — e não é isso que eu estou propondo.

O que você já descobriu sozinha é valioso: quando você está perto e ela escolhe a roupa, funciona. Isso não precisa virar "acompanhar tudo". Pode virar uma rotina pequena e específica só pra esse momento.

Por exemplo: você não precisa estar do lado dela o tempo todo de manhã. Mas nos 5 minutos da hora de se vestir, chega perto, deixa ela escolher a roupa, e fica até começar. Depois você volta pra cozinha.

É um investimento pequeno num momento que hoje custa caro — em energia, em grito, em desgaste pra vocês duas.

Quanto tempo esse momento costuma tomar quando vai mal?

**Entregue historicamente:**

Vamos olhar com cuidado para o que você contou, sem tirar conclusões antes da hora. Qual parte você gostaria de compreender melhor?

**Contrafactual por remoção:**

Faz todo sentido — e não é isso que eu estou propondo.

Isso não precisa virar "acompanhar tudo".

Pode virar uma rotina pequena e específica só pra esse momento.

Por exemplo: você não precisa estar do lado dela o tempo todo de manhã.

Mas nos 5 minutos da hora de se vestir, chega perto, deixa ela escolher a roupa, e fica até começar.

Depois você volta pra cozinha.

É um investimento pequeno num momento que hoje custa caro — em energia, em grito, em desgaste pra vocês duas.

Quanto tempo esse momento costuma tomar quando vai mal?

Contrafactual offline mantendo a segunda geração histórica; não é nova geração nem aprovação semântica.

### antes/web/L05/T8

**Segunda geração histórica:**

Faz todo sentido. Repetir cansa — e quando você já sabe que vai precisar repetir, a paciência começa a acabar antes mesmo de ela ignorar.

O que você me contou antes já aponta um caminho que não depende de repetir: nos dias em que funciona, você está perto e ela escolhe a roupa. Isso não é coincidência — é o que faz o pedido chegar de verdade.

A ideia não é acompanhar tudo. É concentrar presença num momento só — ir até lá, falar uma vez, e se precisar, agir. Sem repetir da cozinha, sem esperar resposta à distância.

Menos repetição, não mais.

**Entregue historicamente:**

A ajuda precisa caber no que você consegue agora, sem acrescentar outra tarefa. O que seria mais útil compreender neste momento?

**Contrafactual por remoção:**

Faz todo sentido.

Repetir cansa — e quando você já sabe que vai precisar repetir, a paciência começa a acabar antes mesmo de ela ignorar.

Isso não é coincidência — é o que faz o pedido chegar de verdade.

A ideia não é acompanhar tudo.

É concentrar presença num momento só — ir até lá, falar uma vez, e se precisar, agir.

Sem repetir da cozinha, sem esperar resposta à distância.

Menos repetição, não mais.

Contrafactual offline mantendo a segunda geração histórica; não é nova geração nem aprovação semântica.

## PROPOSTA — menor ajuste para a próxima decisão

1. Primeiro tratar falsos positivos localizados no detector: complemento de entendimento/organização e ajuda como substantivo. Não liberar toda eficácia só por sujeito informação/observação/relato. Manter V04/V05 como controles positivos de benefício não suportado.
2. Corrigir o escopo da negação por ação, incluindo infinitivos coordenados e separando uma nova ordem positiva. Reexecutar a âncora WAT9 e contrastesV08/V11/V13/V14; os padrões testados ainda não fecham isso.
3. Representar limites literais de origem familiar no estado já existente, sem modificar canal por reflexo; confirmar cinco limites ativos antes de aprovar truncamento. O wrapper experimental é só evidência da possibilidade, não implementação pronta.
4. Manter o orçamento de uma regeneração e os pisos atuais enquanto a decisão não é aprovada. **Não integrar remoção automática de frases nesta primeira fatia.** Persistem risco de qualificadores/negações/relatos perdidos e tarefas não capturadas.
5. Não mudar a janela6→12 nesta etapa; primeiro medir se o carry correto dos limites resolve a perda de contexto. Não foi medido ganho de geração/tokens aqui.

### Duas opções de piso de energia, somente propostas textuais

**A — com confirmação curta, quando há limite concreto disponível:** Você disse: “[limite literal]”. Vou respeitar isso na orientação de agora. Podemos continuar conversando sem acrescentar outra tarefa.

**B — sem repetir o relato:** Vou respeitar o limite que você colocou. Podemos conversar sobre isso sem você precisar testar nada agora.

Não são alterações ao texto aprovado. Não prometem salvamento, resultado ou acompanhamento automático. A opçãoA não pode preencher limite ausente por inferência; usar somente frase familiar efetivamente disponível. Nenhuma pergunta genérica de compreender é obrigatória. O texto final depende de aprovação da usuária.

## Integridade, limites e veredito

INVENTARIO-FONTES.json fixa11 fontes relevantes: sete do harness e quatro chamadores/contextos lidos. Os bytes executados permanecem inalterados; cinco dos módulos do harness conferem com o congelamento central e os dois diagnósticos adicionais foram fixados nesta rodada. Ausência desses dois no manifesto17 não significa divergência de código. Não houve edição dos17 fontes ou de PEND.

A primeira execução teve erro de instrumentação ao montar o relatório (nome de propriedade), preservado em FALHA-INSTRUMENTACAO-RUN01.json. A correção só ajustou essa propriedade; oráculos e fontes não mudaram. A rodada posterior terminou com os resultados acima.

O replay dos264 callbacks é exato como helper, não execução dos canais. Contagens experimentais são efeito de detector sob textos fixos; não provam voz, qualidade final, eficácia de orientação, persistência real ou produção. Os12 encaminhamentos diretos sem bruta não foram inventados nem submetidos como gerações. Nenhuma chamada externa ou modelo adicional foi feita.

**Veredito:** reprodução offline concluída; P2/P3 precisam de ajustes e contraprovas antes de implementação. Nenhuma publicação ou correção funcional está autorizada por este relatório.
