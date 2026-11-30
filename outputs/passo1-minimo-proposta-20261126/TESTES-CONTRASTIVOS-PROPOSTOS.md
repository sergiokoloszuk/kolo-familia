# T01–T24 — bancada proposta da fatia mínima

Revisão 2 · 26/11/2026 · **não executada; oráculos para aprovação**

O arquivo anterior em `outputs/desenho-passo1-20261126` permanece preservado. Esta revisão reduz o escopo e torna verificáveis os ensaios que cabem na fatia mínima. Não há implementação funcional ou utilização aprovada do vocabulário.

## Fixtures e asserções da fatia mínima

`FIXTURES-E-ORACULOS-PROPOSTOS.json` fixa 7 controles sintéticos, 24 identificadores de teste e 39 variações preparadas. T11/T12/T14/T18/T19 não têm variações executáveis nesta fatia: seus contratos futuros estão na seção seguinte. Isso não é teste pulado depois de executar, mas recorte anterior à execução.

Cada variação preparada fixa: corpus, parâmetros, `idsExatosK2`, `idsExatosK3`, `idsProibidos`, `estadoIdade` quando pertinente, `motivoVazio`, `consultasBP` e sentinelas de `textosProibidos`. Os arrays são expectativas, não resultados obtidos. A avaliação deve importar o módulo existente e seu projetor original; não reproduzir sua lógica numa função alternativa para “passar”.

| ID fixo de fixture | Peso | Requisitos obrigatórios propostos | Faixa do controle |
|---|---:|---|---|
| LAB-BASE | 100 | Nenhum | Não informada: incerta, não transversal comprovada |
| LAB-CARTOES | 90 | cartoes_preparados + cartoes_impressos | 3–12 |
| LAB-TABLET | 80 | tablet_funcional | 3–18 |
| LAB-PREESCOLAR | 70 | Nenhum | 3–6 |
| LAB-NEUTRA | 60 | Nenhum | Não informada |
| LAB-CARTOES-2 | 85 | cartoes_impressos | 3–12 |
| LAB-MISTA | 95 | cartoes_impressos | 3–12; princípio útil misturado à estratégia |

Esses IDs não representam o acervo real, não criam unidades KBC e não autorizam atividade para criança alguma. Faixas são exclusivamente controles de algoritmo. A ordenação de controle usa peso descendente, sem relato; T16 acrescenta relato sem coincidência para testar a compatibilidade do score zero.

Exemplo objetivo T01:

- Positivo k2: `[LAB-BASE, LAB-CARTOES]`; k3: `[LAB-BASE, LAB-CARTOES, LAB-NEUTRA]`.
- Recusa de preparo k2/k3: `[LAB-BASE, LAB-NEUTRA]`; `LAB-CARTOES` ausente; sentinela `SENTINELA_PREPARAR_E_IMPRIMIR_CARTOES` ausente do bloco; duas consultas BP nos dois lados.
- O teste deve verificar candidatos vetados antes de ordenar/cortar, além do resultado final. Não remover o ID depois de gerar o bloco.

## Relação com a V03 e limites de cada teste

| Teste | Casos C/P relacionados | Asserção preparada ou recorte explícito |
|---|---|---|
| T01 | C03; P01-POS/NEG | Preparo recusado retira LAB-CARTOES; positivo o preserva. IDs exatos em JSON. |
| T02 | C08; P02-POS/NEG | Tablet indisponível retira LAB-TABLET e sua sentinela; positivo preserva. |
| T03 | P08-POS/NEG | Nunca experimentado não produz veto; recusa explícita produz. Não libera P08-POS nem corrige automaticamente o negativo editorial. |
| T04 | C03; P04-C | Estado negativo de Perfil não equivale a recusa. No mínimo só chaves anotadas são testadas; normalizador não implementado. |
| T05 | C06; P08-NEG | Não tentado/sem melhora não entram como recusa; mesmos IDs nos controles. Os casos reais mantêm seus oráculos e podem continuar falhando. |
| T06 | C08; P02-NEG | Estado atual anotado controla a disponibilidade. Extrair tempo automaticamente fica fora. |
| T07 | Sem correspondente exato | Interesse não altera veto de recurso; controle de não interferência, não prova personalização. |
| T08 | C07; P04-A | 5 anos/3–6 compatível, 9 anos/3–6 incompatível; IDs e estados fixos. |
| T09 | C07; P04-B/C | 5–7/3–6 incerta e preservada; ausente incerta e preservada; 9–10/3–6 incompatível e excluída. |
| T10 | P04-A/B/C; R1 | Aproximação sem intervalo fica incerta; sem nascimento criado. Não libera LS-F13 para maiores. |
| T11 | C01/C02; P03-POS/NEG | **Adiado:** classificação iniciação/execução não cabe no veto por recurso. Contrato futuro abaixo. Dependências originais mantidas. |
| T12 | C05; P07-POS/NEG | **Adiado como mudança semântica:** preservar replay/oráculo existente. Não eliminar LS-F12 como principal aceitável na transição. |
| T13 | C03; P01-NEG; SOB1 | LAB-MISTA inteiro some no negativo; registrar perda do princípio como limitação de produto, não aprovar veto real. |
| T14 | C06; P08-NEG | **Adiado:** separar contribuição/projetor não autorizado. Não inventar adaptação por apagar palavras. |
| T15 | Sem correspondente exato | Duas chamadas, membro A/B anotados, restrições diferentes. Prova só isolamento dos parâmetros; não prova o aplicador de memória. |
| T16 | C10b; C05; P01-POS | Positivo de score zero preservado. Escola/escolha continua falha conhecida: não alterar `aderencia.ts`. |
| T17 | C10a/b | 0 consultas sem rota; 1 quando todos vetados por recurso/idade; motivo exato. Não declarar C10b corrigido sem regra de pertinência. |
| T18 | Controles de revisão da candidata | **Adiado para integração:** base 8a não possui a proteção de revisão; contrato futuro abaixo. |
| T19 | C06; P08-NEG, somente relação com tentativa | **Adiado:** lastro/consulta e chamadores não mudam agora. Contrato futuro abaixo. |
| T20 | C09; P05-NEG | BP vazia/presente mantém núcleo real. Não prova Aplicação segura. |
| T21 | C09; P05-NEG + novo contraste | Recusa/aceite de avaliação: núcleo real e fronteiras presentes nos dois lados, sem nova unidade de segurança. |
| T22 | C03; P01-NEG + sinônimo | “Não vou imprimir figuras” → chave proposta `cartoes_impressos`; após aprovação do mapa, deve dar os mesmos IDs do canônico. Agora só especificado/anotado. |
| T23 | P08-POS, contraste novo | “Não quero o apoio zorbito” fica não mapeado e não veta. Não perde o positivo por palavra desconhecida. |
| T24 | P01-POS/NEG; SOB1, mecanismo parcial | Duas unidades com `cartoes_impressos`: ambas ausentes no negativo, ambas disponíveis no positivo; k2/k3 exatos no JSON. |

## Contratos objetivos adiados — não critérios da fatia mínima

Estes fixtures adicionais são especificações futuras. IDs são locais à especificação; não foram adicionados ao corpus congelado ou à KBC. Sua execução dependerá da etapa própria e de nova aprovação dos oráculos.

| Teste | Fixture e entrada futura | IDs/resultado esperado para k2 e k3 | Por que não executar agora |
|---|---|---|---|
| T11 | `F-T11`: LAB-INICIO (iniciação), LAB-EXECUCAO (acesso motor), LAB-NEUTRA; dois relatos: executa após começar / começa e não consegue executar | Primeiro `[LAB-INICIO, LAB-NEUTRA]`, LAB-EXECUCAO ausente; segundo `[LAB-EXECUCAO, LAB-NEUTRA]`, LAB-INICIO ausente como solução principal. Dois SELECTs BP; nenhuma conclusão diagnóstica. | Exige critério de finalidade/contribuição não implementado pelo filtro de recursos. Não substitui as fontes/oráculos reais de C02. |
| T12 | `F-T12`: LAB-TRANSICAO, LAB-INICIO, LAB-NEUTRA; dificuldade ao interromper videogame / depois de transição concluída | Primeiro `[LAB-TRANSICAO, LAB-NEUTRA]`, segundo `[LAB-INICIO, LAB-NEUTRA]`; 2 consultas. Na V03 real, preservar LS-F12/M11-F07 como principais aceitáveis conforme oráculo próprio. | Classificação de contexto é etapa posterior. O controle não redefine C05/P07. |
| T14 | `F-T14`: LAB-SEPARAVEL, com princípio `SENTINELA_PRINCIPIO` e estratégia impressa `SENTINELA_IMPRESSAO`; recusa/aceite | Em ambos `[LAB-SEPARAVEL]`, 2 consultas; princípio presente nos dois. Estratégia de impressão presente só no aceite. | Exigiria projetor por contribuição. Contrasta deliberadamente com a perda de LAB-MISTA em T13. |
| T18 | `F-T18`: LAB-REVISAO v1 selecionada; detalhe v1 ativo / v2 ou retirado | Consistente `[LAB-REVISAO]`; inconsistente `[]`, motivo `revisao_indisponivel`, 2 consultas em ambos. Bloco nunca mistura revisões. | Comprovar na proteção real da candidata e na futura base integrada. Não inventar a proteção na base 8a durante a fatia mínima. |
| T19 | `F-T19`: desafio atual fixo; lastro contém `SENTINELA_TENTATIVA_NEGATIVA`; consulta não deve herdar esse trecho | IDs de referência `[LAB-BASE, LAB-NEUTRA]` nos dois lados; lastro literal presente no contexto de geração, ausente da consulta positiva. 2 consultas BP por montagem; mesmo número de roteamentos/modelos. | Alteraria `plano.ts`/`engine.ts`, proibidos agora. Não se pode comprovar continuidade executando apenas o recuperador. |

## T21: condição de validade do ensaio

Importar o núcleo real do arquivo com hash fixo e usar o montador existente ou um ponto de teste que demonstre a passagem real. Asserções: texto integral do núcleo igual entre os dois lados, presença de `FRONTEIRA_CLINICA` e `FRONTEIRA_DIAGNOSTICO`, BP vazia sem remover núcleo, hash do Core inalterado, zero modelos/rede/escritas. Se o ensaio só concatenar manualmente uma string ao resultado, o veredito será **não comprovado para integração**, ainda que a igualdade passe.

Orientação essencial **disponível no contexto** não significa orientação efetivamente entregue na resposta. Não atribuir notas de conversa, segurança clínica ou satisfação com esse ensaio. Não usar recusa como motivo para suprimir proteção nem usar o rótulo segurança para aprovar fonte incompatível.

## Fixação dos oráculos e métricas

O JSON referencia hash da entrada V03 e do Core. Antes de qualquer execução: aprovação de base, vocabulário, oráculos e versão do runner; hash dos dois módulos, corpus, anotações e configuração; isolamento de rede/modelos. Distinguir no relatório expectativas e resultados obtidos.

Nenhum oráculo muda após observar resultados. Se houver erro de especificação, emitir revisão nova, explicar a diferença e executar de novo com critérios aprovados. Preservar os resultados anteriores, inclusive falhas conhecidas fora da fatia.

Medir 3 aquecimentos e 30 amostras por condição, P50/P95 de seleção/projeção, consultas BP por fase, texto integral, bytes e estimativa `ceil(caracteres Unicode/4)` com nome/método explícito. Sem medir modelo, rede ou latência do WhatsApp por inferência.
