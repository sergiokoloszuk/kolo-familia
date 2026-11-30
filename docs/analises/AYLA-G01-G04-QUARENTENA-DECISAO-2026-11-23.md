# G01/G04 — avaliação anterior à quarentena editorial

23/11/2026. As duas unidades abaixo pertencem ao acervo editorial existente.
Não são uma proposta de retirar os três livros recebidos. **Nenhum status,
texto, banco, snapshot ou material de produção foi alterado.** O lote anterior
é uma proposta reversível, sem aprovação humana registrada.

## 1. Identificação e alcance

| Unidade / revisão capturada | Fonte bibliográfica cadastrada | Skills relacionadas | Faixa cadastrada |
|---|---|---|---|
| BP-FOC-04, `382b2389-199b-4042-adbb-4128cdc34a2c`, v1, ativa | `KoloFoco Material de referência.pdf` | foco, emocional | 4–6 |
| BP-SEN-05, `01bf68ff-3071-400b-9fd7-9b3b6aff4538`, v1, ativa | `Kolo Sensorial Material de referencia.pdf` | sensorial, motor, emocional | 4–6 |

Hashes da revisão e do registro, estado anterior e patch proposto estão em
[lote por ponteiro](../documentos-ayla/g04-mercado-quarentena-PROPOSTA-2026-11-23.json).
A revisão não relê os PDFs primários; o hash desses originais não está
comprovado neste pacote. Uma associação à cobertura da pós não demonstra que
o modelo consultou o original da pós. A origem bibliográfica permanece separada.

## 2. Motivo e inadequação global ou contextual

**BP-FOC-04:** a seleção para uma compra inevitável de quarenta minutos foi
contextualmente inadequada. Quietude e descanso com tempo disponível não
resolvem automaticamente a espera no caixa. Além disso, texto de conversa e
passos apresentam proporções de tempo diferentes, ainda sem localizador
primário conferido. Isso é incerteza editorial da transformação, não prova de
que o conceito de descanso é falso ou que toda aplicação da fonte é inadequada.

**BP-SEN-05:** exploração de materiais/brincadeira não equivale ao episódio
da fila. Há também divergência interna: metadados pré-escolares de 4–6 anos e
texto sobre bebês, slime e exploração levando à boca. A inadequação da seleção
é contextual; a incoerência de público/texto afeta a confiabilidade da revisão
editorial inteira. Não autoriza concluir que todo o material sensorial é ruim.

As respostas anteriores não reproduziram slime ou os tempos numéricos. A
inclusão indevida da unidade no pedido foi comprovada; aplicação literal dessas
orientações pela resposta não foi observada. São provas diferentes.

## 3. Reclassificação ou restrição possível

| Unidade | Caminho preferível depois de conferir a origem | Condição para disponibilizar |
|---|---|---|
| BP-FOC-04 | Delimitar quietude/recuperação em situação com tempo e espaço; esclarecer se os tempos são exemplos contextuais, corrigindo a transformação quando necessário | Público, objetivo e condições coerentes entre original, resumo, texto de conversa e passos; revisão humana vinculada à versão |
| BP-SEN-05 | Separar exploração sensorial de ambiente comercial/fila; conferir público e idade do trecho original antes de restringir ou reescrever | Não trocar simplesmente a faixa para bebê sem ler o original. Revisar também materiais, supervisão, objetivos e limites, preservando a fonte anterior |

O recuperador atual não possui filtros estruturados completos de público e
objetivo. Tags, título e `quando_usar` oferecem sinais, mas não constituem uma
regra editorial executável universal. A correção lexical já impede os quatro
falsos positivos do mercado sem mudar status; não resolve sozinha o conteúdo.

## 4. Impacto sobre outras skills

Contagem do snapshot editorial, considerando cada unidade compartilhada nas
skills relacionadas. Não são quatro cópias do conteúdo nem prova de cobertura.

| Skill | Ativas antes | Com as duas unidades arquivadas |
|---|---:|---:|
| foco | 37 | 36 |
| emocional | 76 | 74 |
| sensorial | 38 | 37 |
| motor | 41 | 40 |

Permanecer com outras unidades não demonstra que elas substituem quietude ou
exploração sensorial. A perda de cobertura específica precisa revisão por tema;
não será compensada preenchendo o top-k com orientação pouco pertinente.

## 5. Reversibilidade e decisão desta etapa

**Manter a proposta de quarentena editorial reversível, sem executá-la nesta
etapa.** O mecanismo existente pode representar indisponibilidade por
`status: arquivado`, preservando ID, origem e revisão anterior. Antes de uma
aplicação futura, conferir versão/hash, registrar responsável/motivo e revisar
impactos. Reativação exige revisão rastreável; não restaura cegamente conteúdo
que divergiu ou recebeu outra edição.

Não há decisão de apagar fonte, reescrever original, remover skill ou inserir
substituta automática. O impedimento de publicação da candidata permanece.

## 6. Testes positivos e negativos do contrafactual

Executado, sem rede/modelo:

```text
node --experimental-transform-types scripts/bancada/ayla-referencias/g01-quarentena-avaliar.mjs
```

[Evidência integral](../../outputs/g01-quarentena-20261123/avaliacao.json):
mesmos onze casos do corpus de mercado e consultas amplas nas quatro skills,
com alteração de status **somente em uma cópia em memória**. Nenhum override
foi aplicado às simulações anteriores ou ao snapshot usado na nova candidata.

- Negativos: as duas unidades ficam indisponíveis nas quatro skills; os quatro
  replays do mercado continuam se abstendo com o código corrigido.
- Positivos independentes: recusa legítima, comunicação e os demais resultados
  não afetados conservaram sua seleção no corpus. A retirada não altera IDs ou
  conteúdo das outras unidades.
- **Lacuna bloqueante:** nas duas cenas que antes selecionavam essas unidades,
  surgem alternativas não homologadas: quietude recebe instruções/transição;
  exploração de texturas recebe mercado/sons. O script registra isso para
  revisão; não chama essa substituição de orientação pertinente.

**PASSOU COM RESSALVAS somente para o mecanismo local de indisponibilidade.**
Adequação das substitutas e reclassificação editorial continuam sem aprovação.
Um teste verde de status não fecha G01/G04. Depois da decisão editorial e de
qualquer correção adicional, repetir esses positivos/negativos, os testes por
canal e a avaliação das respostas. Nenhuma confirmação nova em produção.
