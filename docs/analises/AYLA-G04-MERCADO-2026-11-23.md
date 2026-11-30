# G04 — recuperação no mercado2/4: baseline e proposta

23/11/2026. **INVESTIGAR/PROPOR**, sem implementação funcional. Recuperador e ranking reais executados localmente sobre cópia do mesmo corpus das simulações; nenhum modelo, acesso a ambiente, rede, dado real novo ou produção. Os artefatos anteriores foram preservados.

## Provas novas

- [g04-mercado-reproduzir.mjs](../../scripts/bancada/ayla-referencias/g04-mercado-reproduzir.mjs) → [baseline.json](../../outputs/g04-mercado-20261123/baseline.json).
- [g04-mercado-termos.mjs](../../scripts/bancada/ayla-referencias/g04-mercado-termos.mjs) → [termos.json](../../outputs/g04-mercado-20261123/termos.json).

Comandos executados, ambos com saída0:

```text
node --experimental-transform-types scripts/bancada/ayla-referencias/g04-mercado-reproduzir.mjs
node --experimental-transform-types scripts/bancada/ayla-referencias/g04-mercado-termos.mjs
```

As asserções verdes comprovam **reprodução do defeito atual**, não correção. O primeiro script confere IDs/ordem das duas consultas, colunas selecionadas e seleção final contra cada um dos quatro registros reais da bancada D (mercado2/4 × v1/v2). Há sete contrastes adicionais, sem modelo. O segundo isola colisões de termos e negação. A dupla de banco é `consultaBp`, já usada pela bancada D; aplica status e OR de skills antes do limite. A execução usa o recuperador compartilhado, não uma cópia do seu algoritmo. A dupla devolve linhas completas; não prova SQL remoto, RLS, índice, desempenho de banco ou instalação da revisão em produção.

Hashes de código exercitados:

- `recuperar.ts`: `65ff3268d9788e3bbdc1a25e46b9eebee2f20b54d204d4135b3bdd871bb7bce5`.
- `aderencia.ts`: `4d5ce286e0e79e95856e12f4b79be5ea6228a49ff842240b7cbed95015cd4ea2`.

`baseline.json` registra hashes dos insumos e scripts; impede sobrescrever a prova se eles mudarem. Rascunhos aprovados para teste são ativos **somente em memória**, exatamente como na simulação D. O catálogo de fontes não foi importado ou modificado.

## Consulta e contexto efetivamente usados

Mila tem quatro anos. As quatro consultas passam `skills`, `idade:4`, `relato` literal, `limite:2`; tags vazias, status padrão ativo. O chamador experimental atual (`experimental.ts:1083`) já dispõe do contexto carregado, mas só entrega idade e mensagem ao recuperador. Não passa objetivo, restrições de40min/estar sozinha, estágio do desafio, histórico ou pista sensorial do Perfil como campos separados. Eles aparecem na evidência para auditoria, não são consumidos magicamente pelo ranking.

| Cena | Decisão/candidatas | Seleção atual reproduzida | Sinais que a fizeram passar |
| --- | --- | --- | --- |
| Mercado2 v1/v2 — preparar compra de40min, sozinha, bichinho habitual | Skills emocional+sensorial;101 candidatas SQL,39 após idade. | Recusa/início de tarefa (`4f7f…`),34p; quietude (`382b…`),24p. | Primeira: `compr`, `proxim`, `precis`, `minut`, `escolher`; única âncora de título/quando é `compr`. Segunda: `gost`, `proxim`, `precis`, `minut`, `costum`; âncora é `gost`. Ambas têm convergência em corpo/etapas e superam piso/margem relativa. |
| Mercado4 v1 — já tentou horário menos cheio,40min totais; choro quando fila parou; aviso falhou | Skills emocional+rotina;114 candidatas,43 após idade. | Recusa/início (`4f7f…`),34p; texturas/bebês/slime (`01bf…`),32p. | Primeira: `#comec`, `meno`, `minut`, `precis`, `continu`; âncora `#comec`. Segunda: `#barulh`, `durante`, `meno`; âncoras `#barulh` e `durante`. |
| Mercado4 v2 — mesmo enunciado | Skills rotina+emocional (ordem diferente);114 candidatas,43 após idade. | Mesmas duas unidades e pontos. | A inversão da skill principal não muda a seleção final; não é efeito de uma única ordem de skills nesta amostra. |

O registro completo contém ranking de todas as elegíveis e os textos/campos de origem das selecionadas. A própria BP derivada “No primeiro teste no mercado, mude só o ambiente…” (`d5c505…`) fica com8p em mercado2 e sem âncora, apesar da pista sensorial estar no Perfil/histórico. Isso não autoriza promovê-la automaticamente: no retorno da fila a barreira já é outra e o apoio ambiental ainda é hipótese. Serve para demonstrar que descrição da situação e palavra coincidente não são a mesma coisa.

## Causa técnica comprovada em contraprovas pequenas

1. **Radical compra/compreender.** `compra` vira `compr`; o casamento aceita início de palavra, fazendo casar `compreender`. Um relato mínimo “Fazer compra no mercado” já produz essa âncora em um item de tarefa. Isoladamente fica0p por falta de segundo sinal; no relato longo, termos genéricos dão convergência e34p. Portanto o piso não basta.
2. **Cheio vira cheiro.** `cheio` vira `chei`; `conceitosDe` usa prefixo nas duas direções e aceita `cheir`. O grupo sensorial expande cheiro para sons/texturas. “Mercado menos cheio durante a compra” dá20p em um item de sons/texturas durante brincadeira. Multidão não foi declarada cheiro ou estímulo tátil pela família; a equivalência é indevida.
3. **Início de choro não é início de tarefa.** “Começou a chorar na fila” ancora `#comec` em um título sobre começar tarefa. Sozinha não é suficiente; somada a “menos”, “minutos”, “precisa” etc. torna-se suficiente na cena completa. A correção anterior de entrar/brincar não resolve todos os usos de começar.
4. **Negação descartada.** “Ela está recusando a tarefa” e “Ela não está recusando a tarefa” geram os mesmos termos `recus,taref` e os mesmos16p na BP de recusa. Num contraste de fila mais desenvolvido, explicitar que **não** recusa tarefa aumenta o desvio para56p e ainda traz unidade sobre perder jogo/falhar. Acrescentar contexto bruto pode piorar o problema se seu escopo não for respeitado.
5. **Âncora fraca e convergência de corpo.** Uma única âncora genérica em título/quando, somada a coincidências de corpo, satisfaz `aderenciaSuficiente`. “Durante”, “gosta”, “minutos” e “precisa” não definem um objetivo; aumentar só o piso ou a margem topK troca o vencedor e pode suprimir consulta legítima.

## Origem, público, idade e objetivo das unidades

“Fonte original capturada” no artefato significa o registro editorial do snapshot, incluindo `texto_original` e bibliografia; **não significa PDF relido nesta investigação**. Falta um localizador de página do original dessas BPs nesta prova.

| Unidade | Conteúdo/origem registrados | Público/idade declarados versus texto | Objetivo e problema |
| --- | --- | --- | --- |
| `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` / BP-TRA-11 | Recusa de atividade; primeiro passo pequeno; distinguir compreensão/início/permanência/pré-requisito. Registro bibliográfico menciona *Cérebro da Criança*, Siegel/Bryson; fixture D chama “pós — BP derivada”. | Faixa1–18 e todos os perfis; orientação ao adulto que apoia participação. Não é incompatibilidade de idade no caso Mila. | Indicação de recusa ampla sem localizar barreira. Mercado2 não relata recusa de tarefa; mercado4 já localizou dificuldade na fila. É principalmente falha de pertinência/estágio no ranking, com origem editorial a conciliar; não basta alterar faixa etária nem rotular tudo como pós. |
| `382b2389-199b-4042-adbb-4128cdc34a2c` / BP-FOC-04 | *KoloFoco Material de referência.pdf*. Texto-conversa traz20–30min de atividade e10–15 de tempo livre; passos trazem60–90min/15–20. | Faixa4–6 compatível com cadastro de Mila; enunciado de descanso/foco. | Quietude em rotina com tempo disponível não equivale a apoio durante compra inevitável. Intervalos diferentes e alegações de recuperação de foco necessitam revisão da fonte, sem homologação numérica. As respostas D não repetem os números; o erro comprovado é injetar a unidade como pertinente. |
| `01bf68ff-3071-400b-9fd7-9b3b6aff4538` / BP-SEN-05 | *Kolo Sensorial Material de referencia.pdf*. Original/resumo fala de respostas a materiais/texturas; texto-conversa se transforma em exploração com bebês, slime e levar à boca. | Metadados4–6, texto-conversa diz bebês. Inconsistência editorial interna, independente do ranking. | Brincar/oferecer materiais novos não fundamenta fila parada. Mesmo seleção lexical perfeita não torna o texto-conversa atual coerente com a própria unidade. Não houve recomendação de slime na resposta D, portanto não alegar esse dano como observado. |

Os três problemas não são iguais. A primeira unidade tem uso legítimo preservável; as outras duas precisam revisão editorial do conteúdo e das condições. Status ativo e versão conferida entre duas consultas não provam adequação ou aprovação humana da revisão.

## Contrastes e limites de cobertura

| Contraste local | Resultado atual | O que demonstra / o que preservar |
| --- | --- | --- |
| Recusa de tarefa com dificuldade para compreender/começar/sustentar,7anos | BP-TRA-11,86p. | Uso temático legítimo: não retirar essa unidade indiscriminadamente nem bloquear “começar” em todos os contextos. |
| Quietude/descanso em casa com tempo livre,4anos | BP-FOC-04,116p. | Compatibilidade com o tema declarado; **não aprova** os tempos/alegações da versão editorial. |
| Exploração de texturas/materiais novos,4anos | BP-SEN-05,125p. | Compatibilidade com metadados de exploração; **não aprova** texto de bebês/slime incoerente. |
| Fila curta: chora quando fila para no caixa | Unidade de conectar primeiro na crise,12p. | Não traz as três anteriores, mas também não comprova fonte específica de espera. O texto dessa unidade de crise exige revisão própria, fora do parecer de eficácia. |
| Fila com “não está recusando tarefa” | BP-TRA-11,56p, e desistir após falha,35p. | Falha de negação/objetivo reproduzida; contexto adicional não deve ser simples concatenação. |
| Pedido genérico de ajustar a parte | Vazio / `sem_pertinencia`. | Abstenção já funciona nesse contraste e deve continuar possível. |
| Poucas palavras sem exigir repetição | L02 C01,176p. | Recuperação legítima de comunicação deve sobreviver ao ajuste; não endurecer piso/stopwords sem esse controle. |

## Proposta mínima, para revisão central antes de implementar

**1. Corrigir qualidade editorial na biblioteca existente.** Conferir os originais/localizadores de BP-FOC-04 e BP-SEN-05; reconciliar público, condições, tempos e texto-conversa. Até revisão, preparar retirada editorial por status existente em lote local revisável, preservando ID, versão anterior e fonte; não reescrever o original nem ativar correção automática. Reconciliar origem bibliográfica versus derivação da pós de BP-TRA-11. Esse trabalho é de G01/PEND-100, não uma segunda biblioteca.

**2. Tornar o casamento lexical conservador por identidade de palavra/conceito.** Na implementação existente de `aderencia.ts`, testar normalização equivalente dos dois lados ou famílias explícitas que não façam compra casar compreender; rejeitar expansão inversa abreviada que transforma cheio em cheiro; restringir início de tarefa ao contexto da tarefa. Tratar palavras circunstanciais como insuficientes para âncora. Não somar “durante/minutos/precisa” como duas evidências de objetivo. Antes de escolher limiares, reexecutar corpus e contrastes para não substituir um falso positivo por outro.

**3. Preservar escopo da afirmação.** Não usar termos de negação explícita de um problema como evidência positiva desse problema. A solução precisa lidar com contrates afirmado/negado no contexto da frase, não remover toda palavra após “não” (isso quebraria “não fala” e “não consegue começar”). Se a regra determinística não puder classificar a relação, abster de afirmar pertinência; não fingir entendimento semântico geral por regex.

**4. Distinguir tema, objetivo e condição.** Reusar título/`quando_usar`/tags já selecionados. Uma unidade de tarefa deve ter sinal da tarefa/participação a que se aplica, não apenas um verbo temporal; exploração de materiais não equivale a multidão por ser sensorial. Pode-se acrescentar vocabulário editorial controlado de contexto/público às tags existentes, com curadoria revisável, sem editar cada skill nem criar tabela/consulta paralela. Se esse contrato precisar campos novos, a decisão deve ser explícita na arquitetura PEND-100: eles **não existem como filtro nativo hoje**. Não inventar cobertura de metadata que ainda não foi curada.

**5. Manter a recuperação opcional e o contexto focal seguro.** Quando não houver unidade suficientemente pertinente, retornar vazio com motivo existente; a conversa continua com Perfil/histórico e os limites do Core. Se o integrador optar por fornecer pistas já carregadas do Perfil ou objetivo já produzido pelo decisor, usar argumento opcional do mesmo recuperador, separado do relato e limitado ao membro/tema/recência; nenhuma chamada LLM, consulta serial ou concatenação de histórico inteiro. Essa extensão não é necessária para maquiar os resultados atuais: precisa contraste que comprove benefício e ausência de contaminação.

Não propõe denylist de IDs, novo embedding/retriever/biblioteca, LLM adicional, mudança de Core, override de fonte por canal ou aumento cego de piso. O ganho deve ser medido em consulta, montagem e resposta, sem prometer melhora só porque o conjunto recuperado encolheu.

## Testes de aceitação da futura correção

1. Mesmos quatro replays deixam de selecionar fonte de tarefa/exploração/tempos de descanso por coincidência genérica; vazio é válido quando falta fonte específica. Não exigir que outra BP ganhe só para manter top2.
2. Compra/compreender, cheio/cheiro e começou choro/começou tarefa distinguem os negativos e preservam os positivos. Negação simples e contraste “não é falta de compreensão, é espera” não reforçam causa negada; manter “não fala” recuperando comunicação e “não consegue começar a tarefa” recuperando início.
3. Leitura editorial aponta condição/público de cada fonte remanescente; comparações de idade não substituem essa verificação. Revisão de conteúdo e status/hash comprovados, sem promover rascunho por flag de piloto.
4. Mantêm positivos de recusa legítima, comunicação, transição e hostilidade reais da regressão anterior, assim como frases curtas e abstenção. Corpus completo garante que não surge um terceiro material igualmente indevido.
5. No chamador, conservar idade/membro e motivo de vazio; mesmas duas consultas atuais no máximo e nenhuma LLM nova. Simular contexto antigo/hipotético de outro membro para provar que não vira sinal positivo.
6. Após integração local, reexecutar Web/WhatsApp e uma amostra de respostas completas incluindo mercado4, sem afirmar causa/tempo de fila inventados. Testes e revisão semântica devem preceder nova revisão da Karina; sem produção nesta fase.

## Veredito

**FALHOU — adequação de recuperação de mercado2/4 na revisão local atual.** Quatro seleções e consultas foram reproduzidas exatamente; há contraprovas para colisão lexical, expansão de conceito e negação. Qualidade editorial também falha em duas unidades. Proposta aguardando revisão central; nenhum módulo funcional foi alterado. G04 permanece aberto. PENDENCIAS e gates centrais não foram editados por esta frente.
