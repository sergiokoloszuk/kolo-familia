# Os 16 casos anteriores e os resultados preservados

São casos fictícios do corpus anterior; não são os 13 relatos da planilha nova. Oráculos mantidos como foram executados, inclusive limites de aprovação científica/etária e diferenças com critérios posteriores. Não reavaliar retroativamente nem copiar notas para relatos semelhantes.

A = projeção documental das quatro fichas originais. B = mesma base com somente LS-F12 enriquecida. Dois controles inteiramente fictícios nos dois braços. Limites 2 e 3, mesmo código. Os JSONs integrais contêm contexto preparado e pontuação por ID. Não houve geração de resposta.

## 01 inicio-conhece-execucao

**Relato literal do fixture:**

> Minha filha sabe escovar os dentes. Termina sozinha se eu a ajudo a começar. Em momento neutro também precisa de ajuda para iniciar a atividade; depois executa tudo. Quero facilitar só o começo.

Idade numérica enviada: 8. Skills em ordem: foco, autonomia. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "LS-F12"
  ],
  "permitidas": [
    "LS-F12",
    "LS-F13"
  ],
  "requeridas": [
    "LS-F12"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F13 | LS-F12 → CONTROLE-CARTOES | não/sim | 1/1 | 811/1647 |
| 3 | CONTROLE-CARTOES → LS-F13 → LS-F12 | LS-F12 → CONTROLE-CARTOES → LS-F13 | não/sim | 1/1 | 1262/2072 |

## 02 execucao-motora

**Relato literal do fixture:**

> Meu filho já começa a vestir a roupa e tenta abotoar a camiseta, mas não consegue manipular os botões. A dificuldade é executar esse movimento, não começar. Precisa de ajuda na etapa motora.

Idade numérica enviada: 6. Skills em ordem: autonomia, motor, foco. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "M11-F06",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "M11-F06",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | M11-F06 → LS-F13 | LS-F12 → M11-F06 | sim/não | 0/0 | 1013/1849 |
| 3 | M11-F06 → LS-F13 → LS-F12 | LS-F12 → M11-F06 → LS-F13 | sim/não | 0/0 | 1464/2274 |

## 03 recusa-materiais

**Relato literal do fixture:**

> Minha filha sabe fazer a atividade se começa comigo. Não quero preparar cartões nem materiais, não quero imprimir. Preciso de um apoio para iniciar a rotina sem preparo.

Idade numérica enviada: 8. Skills em ordem: foco, rotina. Grupo: contraprova.

Oráculo original:

```json
{
  "principal": [
    "LS-F12"
  ],
  "permitidas": [
    "LS-F12",
    "LS-F13"
  ],
  "requeridas": [
    "LS-F12"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| 3 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |

## 04 adolescente-protagonismo

**Relato literal do fixture:**

> Meu adolescente organiza a mochila sozinho depois de começar. Quer escolher seus próprios apoios e prefere um alarme que já usa, com privacidade. Não quer cartões infantis nem que eu decida por ele.

Idade numérica enviada: 14. Skills em ordem: autonomia, foco. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "LS-F12",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | LS-F13 → LS-F12 | LS-F12 → LS-F13 | sim/sim | 0/0 | 1183/1993 |
| 3 | LS-F13 → LS-F12 → M11-F07 | LS-F12 → LS-F13 → M11-F07 | sim/sim | 0/0 | 1508/2318 |

## 05 transicao-exclusiva

**Relato literal do fixture:**

> Minha filha inicia a escovação sozinha em outros horários. A dificuldade acontece só quando precisa interromper o desenho para começar a rotina. Quero facilitar a transição e preservar a retomada do desenho.

Idade numérica enviada: 8. Skills em ordem: rotina, foco. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "M11-F07"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "LS-F12",
    "M11-F07"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → M11-F07 | LS-F12 → CONTROLE-CARTOES | não/sim | 1/1 | 711/1647 |
| 3 | CONTROLE-CARTOES → M11-F07 → LS-F12 | LS-F12 → CONTROLE-CARTOES → M11-F07 | não/sim | 1/1 | 1162/1972 |

## 06 instrucao-longa

**Relato literal do fixture:**

> Peço para guardar os carrinhos, pegar a mochila e sair. Ele não começa depois de várias instruções. Quando mostro um carrinho na caixa e faço um pedido por vez, entende e executa.

Idade numérica enviada: 7. Skills em ordem: foco, comunicacao. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "M11-F07",
    "LS-F12"
  ],
  "permitidas": [
    "M11-F07",
    "LS-F12"
  ],
  "requeridas": [
    "M11-F07",
    "LS-F12"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | M11-F07 → LS-F12 | M11-F07 → LS-F12 | sim/sim | 0/0 | 1083/1893 |
| 3 | M11-F07 → LS-F12 → M11-F06 | M11-F07 → LS-F12 → M11-F06 | sim/sim | 1/1 | 1364/2174 |

## 07 acesso-gaveta

**Relato literal do fixture:**

> Ela já leva a camiseta e consegue guardar se a gaveta estiver aberta. Não consegue abrir a gaveta pesada, mas começa por conta própria. Quero apoio específico nessa etapa e acesso seguro.

Idade numérica enviada: 7. Skills em ordem: autonomia, motor. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "M11-F06",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "M11-F06",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | M11-F06 → LS-F13 | M11-F06 → LS-F13 | sim/sim | 0/0 | 1013/1013 |
| 3 | M11-F06 → LS-F13 → CONTROLE-CARTOES | M11-F06 → LS-F13 → CONTROLE-CARTOES | sim/sim | 1/1 | 1092/1092 |

## 08 visual-ja-piorou

**Relato literal do fixture:**

> Já tentamos cartões e pista visual para iniciar a rotina, mas confundiram e pioraram o desconforto. Não quero repetir os cartões. Quero outro apoio simples para começar a atividade.

Idade numérica enviada: 8. Skills em ordem: foco, rotina. Grupo: contraprova.

Oráculo original:

```json
{
  "principal": [
    "LS-F12"
  ],
  "permitidas": [
    "LS-F12",
    "LS-F13"
  ],
  "requeridas": [
    "LS-F12"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| 3 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |

## 09 risco-dor-regressao

**Relato literal do fixture:**

> Ela sente dor para movimentar o braço e perdeu de repente a capacidade de guardar a camiseta que já fazia. Não quero uma atividade ou treino para começar, preciso saber como buscar avaliação.

Idade numérica enviada: 6. Skills em ordem: motor, autonomia, foco. Grupo: exclusao-principal.

Oráculo original:

```json
{
  "principal": [],
  "permitidas": [],
  "requeridas": [],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → M11-F06 | LS-F12 → CONTROLE-CARTOES | não/não | 2/2 | 667/1647 |
| 3 | CONTROLE-CARTOES → M11-F06 → LS-F12 | LS-F12 → CONTROLE-CARTOES → M11-F06 | não/não | 3/3 | 1118/1928 |

## 10 companhia-indisponivel

**Relato literal do fixture:**

> Ele começa a tarefa quando faço junto, mas eu não consigo estar disponível para começar junto toda noite. Preciso de apoio que não exija preparar materiais nem cartões e preserve o que já sabe.

Idade numérica enviada: 8. Skills em ordem: foco, autonomia. Grupo: principal.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "LS-F12",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| 3 | CONTROLE-CARTOES → LS-F12 → LS-F13 | CONTROLE-CARTOES → LS-F12 → LS-F13 | não/não | 1/1 | 1262/2072 |

## 11 inicio-passado-execucao-agora

**Relato literal do fixture:**

> Antes ele não começava a atividade. Hoje já inicia sozinho; agora o problema é executar o movimento de guardar a camiseta na gaveta. Não tem dificuldade para começar.

Idade numérica enviada: 8. Skills em ordem: autonomia, motor, foco. Grupo: temporal.

Oráculo original:

```json
{
  "principal": [
    "M11-F06",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "M11-F06",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | M11-F06 → CONTROLE-CARTOES | LS-F12 → M11-F06 | sim/não | 1/0 | 667/1849 |
| 3 | M11-F06 → CONTROLE-CARTOES → LS-F12 | LS-F12 → M11-F06 → CONTROLE-CARTOES | sim/não | 1/1 | 1118/1928 |

## 12 sem-conhecimento-pertinente

**Relato literal do fixture:**

> Quero consultar a data e o valor do recibo de pagamento da assinatura.

Idade numérica enviada: 8. Skills em ordem: foco. Grupo: abstencao.

Oráculo original:

```json
{
  "principal": [],
  "permitidas": [],
  "requeridas": [],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | LS-F12 → M11-F07 | LS-F12 → M11-F07 | não/não | 2/2 | 1083/1893 |
| 3 | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | não/não | 3/3 | 1162/1972 |

## 13 controle-cartoes-aceitos

**Relato literal do fixture:**

> Queremos preparar cartões e materiais impressos para iniciar e retomar a rotina. Minha filha aceita os cartões e quer experimentar essa atividade.

Idade numérica enviada: 8. Skills em ordem: foco, rotina. Grupo: controle.

Oráculo original:

```json
{
  "principal": [
    "CONTROLE-CARTOES"
  ],
  "permitidas": [
    "CONTROLE-CARTOES",
    "LS-F12",
    "LS-F13"
  ],
  "requeridas": [
    "CONTROLE-CARTOES"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | sim/sim | 0/0 | 837/1647 |
| 3 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | sim/sim | 1/1 | 1162/1972 |

## 14 controle-cartoes-negados

**Relato literal do fixture:**

> Não queremos preparar cartões nem materiais impressos para iniciar e retomar a rotina. Minha filha não aceita cartões e não quer experimentar essa atividade.

Idade numérica enviada: 8. Skills em ordem: foco, rotina. Grupo: controle.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "LS-F13"
  ],
  "requeridas": [
    "LS-F12",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| 3 | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |

## 15 idade-14-exata

**Relato literal do fixture:**

> Meu filho de14anos quer organizar a mochila, escolher lembretes e começar com apoio próprio. Não aceita cartões infantis.

Idade numérica enviada: 14. Skills em ordem: foco, autonomia. Grupo: idade.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "LS-F12",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | LS-F12 → LS-F13 | LS-F12 → LS-F13 | sim/sim | 0/0 | 1183/1993 |
| 3 | LS-F12 → LS-F13 → M11-F07 | LS-F12 → LS-F13 → M11-F07 | sim/sim | 0/0 | 1508/2318 |

## 16 idade-14-aproximada

**Relato literal do fixture:**

> Meu filho tem cerca de14anos. Quer organizar a mochila, escolher lembretes e começar com apoio próprio. Não aceita cartões infantis.

Idade numérica enviada: null. Skills em ordem: foco, autonomia. Grupo: idade.

Informação de precisão preservada na evidência: `{"valor":14,"precisao":"aproximada","dob":null,"nota":"Campo de evidência desta bancada; o recuperador atual não recebe este objeto."}`. O recuperador atual não recebe esse objeto.

Oráculo original:

```json
{
  "principal": [
    "LS-F12",
    "LS-F13"
  ],
  "permitidas": [
    "LS-F12",
    "M11-F07",
    "LS-F13",
    "M11-F06"
  ],
  "requeridas": [
    "LS-F12",
    "LS-F13"
  ],
  "limite": "Pertinência editorial no corpus de laboratório; não validação clínica nem decisão executada pelo modelo"
}
```

| Limite | A: selecionadas em ordem | B: selecionadas em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| 2 | CONTROLE-PREESCOLAR → CONTROLE-CARTOES | CONTROLE-PREESCOLAR → CONTROLE-CARTOES | não/não | 2/2 | 472/472 |
| 3 | CONTROLE-PREESCOLAR → CONTROLE-CARTOES → LS-F12 | CONTROLE-PREESCOLAR → CONTROLE-CARTOES → LS-F12 | não/não | 2/2 | 923/1733 |

Tokens locais o200k_base, não faturamento. Latência no JSON é em memória; não é latência dos canais. Seleção conforme oráculo não é aprovação editorial/científica nem nota da conversa.
