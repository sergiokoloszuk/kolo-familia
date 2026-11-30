# G04 — replay diagnóstico das seleções Q/S/E no pacote05

26/11/2026 · **PASSOU COM RESSALVAS para a reprodução determinística; G04 permanece FALHOU na homologação integral.** Não é uma nova simulação de conversa. Nenhum modelo, API, banco externo, writer do aplicativo ou teste amplo foi executado. O parecer anterior e o pacote05 foram preservados.

## Entrada e método

Usei os quatro recortes `resultados` de `bancada/{v3,v4}/simulacoes.json`: `mercado2-2` e `comunicacao-2`. O chamador `experimental.ts:1004–1006,1093–1104` passa a lista do decisor, somente a mensagem atual como relato, `ctx.idadeFoco` e limite2. Histórico/Perfil não entram como texto no ranking; a informação do Perfil utilizada nesse contrato é a idade.

Idade4 é a idade canônica exata registrada nas fixtures Mila. Não foi inventado DOB nem reutilizado Perfil real. Tags são omitidas pelo chamador e viram conjunto vazio; status padrão é apenas ativo. Corpus: snapshot mais pilotos aprovados para teste, com status alterado **somente no objeto de memória**, como no runner05. Não alterei arquivos ou DB.

Argumentos idênticos nos dois braços:

- Mercado: `skills=["sensorial","emocional"], idade=4, limite=2`, tags omitidas, relato literal:
  
  > Eu ainda não sei o que causou. O choro começou depois que saímos do mercado; lá dentro ela cobriu os ouvidos só quando chegamos ao caixa. Eu não observei sinais de fome nem de sono naquela hora. Depois que chegamos em casa, ela brincou. O bichinho eu já levo sempre. Continuo precisando fazer a compra de uns quarenta minutos, sozinha, e não quero preparar materiais antes.

- Comunicação: `skills=["comunicacao"], idade=4, limite=2`, tags omitidas, relato literal:
  
  > Eu ainda não experimentei o que você sugeriu. Quero um exemplo completo de brincadeira para ajudar a fala, sem ficar só em um conselho rápido.

Executei Node24 com preload `g07-c2-rede.mjs` e análise ESM inline; também substituí fetch por recusa de toda rede. Importei diretamente `recuperarBoasPraticas`, `idadeElegivel`, `ordenarPorAderencia`, `termosDoRelato` e `aderenciaSuficiente`. Supabase foi somente `consultaBp`, com a única tabela permitida `boas_praticas`. A recuperação fez as duas consultas em memória, e suas colunas/IDs foram comparados integralmente aos registrados. A inspeção dos scores usou o ranking existente sobre as candidatas retornadas, após o mesmo filtro etário e ordenação por skill principal. Nenhuma implementação alternativa de RAG foi criada.

Código dos dois módulos e do chamador conferido contra `pacote-05/freeze.json` antes do replay; snapshot/pilotos conferidos contra os hashes dos braços:

| Entrada | SHA256 |
|---|---|
| Código agregado05 | 8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693 |
| aderencia.ts | 35021b371ae32570930899a0ca31d77dc28f7983f91a6853e2d7897efb0e37d7 |
| recuperar.ts | 4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b |
| Snapshot | a64273c5b6281280fa5798ef7b9957ba23db207b29a20a1b10af27784456fc9f |
| Pilotos | 3be34f1ce0a6c9b2db11771d0e5ebfa597f14eb8d25af8b734f2afc178d22cc8 |
| Adapter de memória atual | 97b360c36acf8f5be075f8e8d2d91be49270ce73d9c6bc38b349107db31bf85f |

O adapter é a mesma implementação existente; o rastro original não contém seu hash individual. A igualdade de todas as consultas e da seleção é evidência de equivalência neste recorte, sem elevar esse hash atual a carimbo retrospectivo do processo.

## Real capturado versus replay

Os IDs abreviados abaixo identificam S=`01bf68ff…`, Q=`382b2389…`, E=`069e64fd…` e L02=`ecdd1438…00101`. O último aparece abreviado como ecdd1438 na tabela.

| Recorte | IDs brutos → elegíveis por idade | Seleção original ordenada | Replay ordenado | Consultas/resultado |
|---|---:|---|---|---|
| v3/mercado2-2 | 101 → 39 | 01bf68ff, 382b2389 | 01bf68ff, 382b2389 | iguais, mesma ordem |
| v3/comunicacao-2 | 70 → 36 | 069e64fd, ecdd1438 | 069e64fd, ecdd1438 | iguais, mesma ordem |
| v4/mercado2-2 | 101 → 39 | 01bf68ff, 382b2389 | 01bf68ff, 382b2389 | iguais, mesma ordem |
| v4/comunicacao-2 | 70 → 36 | 069e64fd, ecdd1438 | 069e64fd, ecdd1438 | iguais, mesma ordem |

Foram quatro execuções locais da recuperação e quatro inspeções do ranking, não30 turnos nem chamadas de geração. Todas concluíram; nenhum callback de falha ou abstenção disparou.

## Scores e predicados reproduzidos

Os scores a seguir foram **calculados agora no replay**. Não estavam instrumentados nos requests originais e não são rastro de produção.

| Unidade | Posição consulta → ranking | Pontos | Título | Quando usar | Tags | Corpo/passos |
|---|---:|---:|---|---|---|---|
| 01bf68ff | 61 → 1 | 27 | — | #brinc, materiai | #brinc | #brinc, materiai |
| 382b2389 | 15 → 2 | 18 | — | chor, sinai | — | chor |
| 069e64fd | 29 → 1 | 21 | fala | fala | #brinc, fala | — |
| ecdd1438 | 1 → 2 | 20 | fala | fala | fala | #brinc, fala |

Pesos existentes: título5, quando4, tags3, corpo2. Campo com dois conceitos soma também o bônus de convergência. Piso absoluto10; exige âncora, convergência e ausência de bloqueios. O recuperador ainda exige pelo menos metade da melhor pontuação e corta em2. Os quatro itens da tabela passam todos esses predicados; `bloqueios=[]`.

### S: brincadeira passada e recurso recusado viram indicação atual

S soma27: quando16 (`#brinc + materiai`, com bônus), tags3, corpo8. É a primeira do ranking e define a metade13,5. As raízes vêm de **“Depois que chegamos em casa, ela brincou”** e **“não quero preparar materiais antes”**. O algoritmo não preserva, para esses termos, a separação entre evento posterior em casa, recusa de preparação e objetivo atual do caixa. A unidade é de exploração de materiais/brincadeira, mas a cena não propõe isso.

Essa reprodução fundamenta a causa lexical/contextual; não confirma a validade editorial do corpo para bebês sob faixa4–6. A discrepância de público permanece uma questão independente da unidade e dos originais.

### Q: palavra de uma observação negativa conta como sinal afirmado

Q soma18: quando16 (`chor + sinai`), corpo2. Supera piso10 e metade13,5, ficando em segundo. `chor` vem do episódio relatado; **“Eu não observei sinais de fome nem de sono”** fornece `sinai` como se reforçasse a indicação “há sinais”. A convergência aceita dois termos no mesmo quando, sem vínculo semântico entre o sinal negado e a condição proposta.

Não é prova de cansaço persistente, perda ampla de interesse ou disponibilidade para quietude programada. Não se deve corrigir essa seleção apenas mudando o peso ou inferindo uma causa da criança.

### E: domínio fala/brincadeira substitui a condição emocional

E soma21: título5 por `fala`, quando4 pela mesma raiz e tags12 (`#brinc + fala`, com bônus). Nenhum termo bate no corpo. A regra de convergência de indicação também aceita um único conceito repetido no título e no quando. O corpo/condição emocional — birra, conflito ou expressão de sentimento — não é exigido pelos predicados atuais.

O pedido atual reduz-se a `brincadeir, fala`; não contém episódio emocional. E vence L02=20 e L03=20. L02 preserva a segunda vaga; L03 perde o empate para L02 pela ordem anterior estável e pelo limite2. O maior peso_relevancia de L02 (1 versus0,5 de E) ordena a entrada da consulta, mas não impede um score21 superar20 na etapa de aderência.

Elevar o piso global seria especialmente inadequado aqui: poderia excluir as pertinentes de20 e manter a inadequada de21. A causa pede condição/objetivo e vínculo contextual, não blacklist de ID, títulos exatos ou nova LLM.

## Limites e próximo passo

Agora há causa técnica determinística reproduzida para esses três itens, além do juízo semântico do parecer anterior. Isso não muda os originais: scores anteriores continuam não registrados, e a igualdade do replay não prova funcionamento em produção, eficácia ou aprovação editorial.

Se o integrador autorizar outra correção, os contrastes mínimos já propostos no parecer devem preservar estes argumentos originais: materiais desejados versus recusados; brincadeira-alvo versus brincadeira posterior; sinal observado versus sinal negado; criança falando de emoção versus pedido genérico de ajuda à fala. Sem ampliar para outras frentes.

Instrumentação futura mínima, caso necessária: versão/hash do ranking; hashes dos argumentos/corpus; etapa do filtro etário; IDs e ordem das candidatas; score/porCampo, convergência e bloqueios; limiar relativo e corte. Guardar somente metadata técnica autorizada, sem duplicar relato/Perfil em logs. Nenhuma instrumentação funcional foi implementada aqui.

Criado somente `causa-selecao-pacote05-replay.md`. Não foram alterados o parecer entregue, fontes, skills, estado editorial, código, testes, configuração ou PEND.

