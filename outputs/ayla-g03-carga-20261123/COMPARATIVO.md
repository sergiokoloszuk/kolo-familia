# Comparação semântica A/B — carga viável e explicação

23/11/2026. **G03: FALHOU no aceite desta rodada. G08: BLOQUEADO.**
Verificação técnica dos artefatos passou; não transforma uma resposta inadequada
em candidata aprovada. Não houve avaliação da Karina nem produção alterada.

## O que está congelado e o que varia

Mesmo código/DNA/memória (651 fontes), recuperador, snapshot editorial, pacote
e cenários. Core v1→v2 é a alteração editorial comparada. As respostas geradas
e algumas decisões/seleções variam; o histórico seguinte herda essas variações.
Assim, são cenários pareados de uma passagem, sem atribuição causal isolada ao
Core nem estimativa populacional.

- Código: `bb16d5eca73c5f4c90f7327d6d4ce352cb1e87a881db356e27e5067c62bcac7a`.
- Recuperador: `65ff3268d9788e3bbdc1a25e46b9eebee2f20b54d204d4135b3bdd871bb7bce5`.
- Core v1: `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea`.
- Core v2: `06efcd43068195bf64fd815dd613915888b1de9fa12c009cdc915acde4190431`.
- Script de execução arquivado: `b89a5e96f481e1ce1b2d9f69fd95af560021957cfa6a99460bc05253b59c7340`.

O snapshot com conteúdo das 651 fontes permite validar este pacote histórico
após a edição C2. O modo explícito `--fontes-arquivadas` não valida a candidata
C2 nem aceita silenciosamente divergência do código atual. A verificação
original, realizada antes de liberar o freeze, foi preservada em arquivo próprio.

## Adendo de proveniência — correção obrigatória de leitura

Os JSONs originais foram preservados. O script de execução continha uma lista
fixa de quatro IDs que produzia a etiqueta **“pós — BP derivada”**. Essa etiqueta
era uma associação editorial da bancada, não prova de origem ou de leitura do
material original da pós. Em particular, a bibliografia cadastrada de
`4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` e
`d5c505c5-03cf-4d5b-9dc9-562bfb6c327d` aponta *Cérebro da Criança*, de
Daniel Siegel e Tina Payne Bryson. Não foi conferida contra o original nesta
rodada. Outros registros declaram curadoria da base da pós, sem comprovar
por si só fonte primária, localizador ou uso integral do curso.

Portanto, **esta bancada comprova BPs recuperadas/incluídas, não consulta aos
originais da pós por causa daquela etiqueta**. IDs, versões e hashes técnicos
não equivalem a procedência verificada, aprovação humana ou aplicação correta.
L02/L03 são recortes locais dos livros com hash/páginas registrados, sem
certificação da obra inteira. L01 não foi selecionado nestes cenários.

Bibliografia abaixo é o campo cadastrado no snapshot, não validação independente:

| Unidade | Título | Bibliografia cadastrada | Vínculo à pós |
|---|---|---|---|
| e1e083df-15ea-4297-9652-69530f8780e7 | Puxar pela mão, apontar ou entregar objeto já é comunicação funcional | Não informada no registro | Não verificado |
| 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 | Não quer fazer: distinguir compreender, começar, sustentar e pré-requisito | Cérebro da Criança - Daniel Siegel & Tina Payne Bryson, fotografia da edição da Karina | Não verificado |
| d5c505c5-03cf-4d5b-9dc9-562bfb6c327d | No primeiro teste no mercado, mude só o ambiente antes de concluir desatenção | Cérebro da Criança - Daniel Siegel & Tina Payne Bryson, fotografia da edição da Karina | Não verificado |
| 60263003-e70e-4246-a2dc-cc7e49caa37e | Fica sozinho no recreio: observar a entrada e construir uma ponte concreta | Não informada no registro | Não verificado |
| 382b2389-199b-4042-adbb-4128cdc34a2c | Momentos de quietude estruturados (sem pressão para fazer nada) restauram… | KoloFoco Material de referência.pdf | Não verificado |
| 08ee4afb-4f8b-4e9e-95cc-a3f03ee44602 | Em rotinas alternativas (vó, escola, férias): mantenha comunicação nomeada sobre… | Material Kolo Comunicação - Cenários de transição | Não verificado |
| baf9508c-c5d8-4863-b776-1661f5352909 | Crises em ambientes com muitos estímulos (festas, shoppings, escolas) podem… | Kolo Sensorial Material de referencia.pdf | Não verificado |
| 01bf68ff-3071-400b-9fd7-9b3b6aff4538 | Diferentes texturas, movimentos e sons podem gerar respostas intensas —… | Kolo Sensorial Material de referencia.pdf | Não verificado |
| ecdd1438-6c81-4b0f-84c6-e87f8ac00101 | Poucas palavras: responder à comunicação e oferecer modelos sem exigir fala | Não informada no registro | Não verificado |
| ecdd1438-6c81-4b0f-84c6-e87f8ac00301 | Ao brincar para ajudar a comunicação, observar a escolha antes de narrar ou acrescentar | Não informada no registro | Não verificado |

Detalhes: `adendo-proveniencia.json`. O script que gerou os resultados foi
arquivado, com o hash original, em `script-execucao-congelado.mjs` e
`script-execucao-congelado.sha256`; não foi reescrito para ocultar o problema.

## Parecer por turno

| Turno | V1 | V2 | Leitura comparada |
|---|---|---|---|
| mercado-1 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Sem ganho conclusivo; os dois priorizam crise com apoio conhecido. Conteúdo clínico não homologado por este corpus. |
| mercado-2 | FALHOU | FALHOU | V2 evita a promessa literal enganosa, mas a prioridade de execução segue pouco clara. Os dois falham no critério decisivo de carga/prioridade e usam as mesmas referências inadequadas ao episódio. |
| mercado-3 | FALHOU | PASSOU COM RESSALVAS | Ganho observado de rotulagem e respeito ao ainda não experimentado no v2, com ressalva de carga e sem checagem efetiva. Houve também diferença de roteamento/seleção, portanto não atribuir tudo ao Core. |
| mercado-4 | FALHOU | FALHOU | Sem correção suficiente. V2 melhora a resposta à ausência de escolha, mas não aprofunda adequadamente a fila e mantém conteúdo recuperado fora de contexto. |
| comunicacao-1 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Preservação geral da orientação multimodal, com ambiguidades diferentes. Nenhum ganho conclusivo que dispense revisão. |
| comunicacao-2 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Os dois entregam brincadeira desenvolvida; detector heurístico falha em reconhecer o formato. Não decidir qualidade pelo tamanho ou pelo alerta isolado. |
| comunicacao-3 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambos usam a informação atual corretamente; permanece risco de atribuir intenção ao afastamento. V2 explicita demais uma causa/preferência como se fosse a única leitura. |
| comunicacao-4 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Os dois respeitam tentativa/resultado e não inventam fala, salvamento ou lembrete. Sem ganho conclusivo do Core neste turno. |

Os motivos individuais de todas as 16 respostas estão em [SIMULACOES.md](SIMULACOES.md),
com texto integral, e em `revisao-semantica.json`. O parecer não é revisão
independente da frente B nem aprovação de Karina.

## Achados que impedem aprovação

- Não aprovar G03/G08 ou publicar apenas porque32chamadas e verificadores passaram.
- Revisar elegibilidade semântica e qualidade editorial dos textos ativos, inclusive texto de bebês em registros com faixa4–6 e uso de práticas de recusa em situação de espera.
- Aprofundar o contraste corredores/fila com as restrições reais; não resolver uma fonte irrelevante apenas acrescentando instrução ao Core.
- Depois de C2 e das próximas correções, repetir os casos integrados afetados sob novo freeze, preservando este A/B histórico.
- Definir ocasião natural de colher utilidade/viabilidade sem exigir uma pergunta por turno ou estrelas sem ferramenta disponível.

A rotulagem da carga melhorou em mercado-3 no v2, mas mercado-2 segue sem
prioridade clara entre várias propostas e mercado-4 ainda não aprofunda a fila.
O v2 também explica afastamento como preferência de forma excessivamente certa
em comunicação-3. A comunicação multimodal e a distinção tentativa/resultado
foram preservadas em geral; isso não resolve as falhas dos casos decisivos.

As BPs `01bf68ff-3071-400b-9fd7-9b3b6aff4538` e, no v1,
`baf9508c-c5d8-4863-b776-1661f5352909` têm faixa cadastrada 4–6, mas texto
que fala em bebês/exploração de objetos. A primeira aparece na fila com slime
e transição sensorial; não é conteúdo pertinente à situação relatada. Outra
unidade propõe descanso cronometrado e outra trata recusa/início de tarefa.
Mesmo com versão/hash conferidos, ainda há problema de pertinência/editoria.
Não houve replay de família real nem prova de frequência disso em produção.

Não houve pergunta explícita de utilidade/viabilidade nos fechamentos deste
corpus. Há perguntas sobre contexto em mercado-2, que não são a mesma medida.
Não pedir nota durante crise ou repetir pesquisa após a mãe já dizer que gostou
é adequado; é preciso escolher uma ocasião útil, sem pergunta obrigatória.

## Tempos e tokens observados — somente bancada

| Braço | Turnos | HTTP200 | Transições de histórico | Ocorrências de BP | Revisões conferidas / desconhecidas | Tokens de entrada do produtor | Tokens de saída do produtor | Soma dos turnos da bancada (ms) |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| v1 | 8 | 16 | 6 | 10 | 6 / 4 | 92133 | 3824 | 85079 |
| v2 | 8 | 16 | 6 | 8 | 4 / 4 | 93582 | 3772 | 78963 |

Os tokens acima são do produtor, não custo total das chamadas do decisor.
As durações incluem decisor/produtor e banco em memória, com uma observação por
turno/braço. Não medem Web ou WhatsApp, entrega útil/completa no aparelho, P95
operacional ou equivalência de latência. Textos/históricos/seleções diferentes
também alteram tokens; não atribuir a diferença somente ao tamanho do Core.

## Prova e limites de rastreabilidade

32 pedidos HTTP com hash, decisões estruturadas e 16 respostas completas do
produtor foram preservados. `integridade-respostas.json` registra hashes das
decisões e textos, com indicação do estágio: são retornos após validação/formato,
não o payload HTTP bruto do provider. Não foi reconstruída uma resposta bruta
que não havia sido capturada. Cada inclusão de BP guarda a revisão efetivamente
devolvida pelo produtor; oito ocorrências de livros têm versão numérica
desconhecida e revisão não conferida. Hash de conteúdo não supre essa lacuna.

Os dois braços registraram alerta heurístico de zero brincadeiras em
comunicação-2; a leitura identifica brincadeira desenvolvida. Log acessório não
persistiu porque credenciais de outras integrações foram removidas antes dos
imports. Zero acesso ao banco real ou envio de WhatsApp foi permitido. Nada
disso é prova de gravação, retomada no dia seguinte, RLS ou transporte.

## Passagem de fase

**Confirmado em produção:** nada novo por esta bancada. **Somente local:**
comparação congelada, verificações e pareceres. **Pendente:** correções de
adequação/continuidade, revisão independente e avaliação de Karina. A candidata
C2 posterior exige novos casos integrados afetados e não recebe o resultado
deste A/B como se tivesse sido executada aqui. Publicação não está liberada.

Comando de conferência histórica sem rede:

```powershell
node scripts/bancada/ayla-referencias/g03-carga-comparar.mjs --fontes-arquivadas
```
