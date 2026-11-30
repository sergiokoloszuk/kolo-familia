# Ayla — contexto e energia, auditoria local consolidada

28/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD
`488d52f5bad3cff6861ce68370f44e6316c2218f` + alterações locais já existentes.
Escopo desta subfrente: somente esta pasta. Nenhum arquivo funcional,
teste existente, pendência, banco, configuração, Core ou outra branch editado.

**Veredito: FALHOU o contrato integrado de energia/saída.** A comunicação
transversal passa nos dois montadores exercitados. Isso não aprova a voz.

## FATO — resultados novos, sem modelo real

`BASELINE-ENERGIA.json`: 9 testes, 3 passaram e 6 falharam.
`BASELINE-CONSOLIDADO.json`: 13 testes, 6 passaram e 7 falharam; zero pulados.
Os critérios foram escritos antes da execução. Os testes com falha continuam
com o mesmo oráculo, sem trocar a expectativa pelo comportamento defeituoso.

| Prova | Resultado | Evidência |
|---|---|---|
| Helper mantém redução em três falas sem reabertura | PASSOU | `energia-prompt.test.ts` |
| Web envia comunicação não oral da criança A num tema de autonomia, sem usar a comunicação da irmã | PASSOU | `buildContext` + `assemblePrompt` reais |
| Oficial envia comunicação da criança A, explicitamente escolhida, sem usar o perfil da irmã | PASSOU | `responderExperimental` real e provider interceptado |
| Restrição canônica no system Web T1/T2/T3 | FALHOU nos três | Capturas reais do montador, não regex do fonte |
| Restrição canônica no system oficial T1/T2/T3 | FALHOU nos três | Capturas recebidas pelo duplo do provider |
| Demo mantém restrição em três turnos e retira passos/atividades estruturados | PASSOU | `simularNoAdmin` real com DB/provider fictícios |
| Demo reconhece reabertura explícita sem escrever tentativa/resultado | PASSOU | Mesmo serviço; nenhuma escrita |
| Demo transmite recusa e tentativa anterior no histórico | PASSOU | Mensagem user preservada literalmente |
| Saída controlada que afirma causa como fato é contida na demo | FALHOU | O serviço entrega o texto falso do stub sem revisão |

Falas familiares sintéticas da prova de energia: “Não tenho energia.” →
“Obrigada. Quero entender.” → “Ele aponta para pedir.”. Nas duas primeiras
montagens de canal a informação pode aparecer como texto histórico; o que
falta é o estado canônico e a regra de precedência no system, já disponíveis
no helper. Presença de texto bruto não equivale à aplicação da restrição.

A saída propositalmente defeituosa do teste negativo da demo foi:
“Ele aprendeu que só consegue quando você começa junto.”. **Não é uma nova
resposta de modelo real**, não é resultado histórico de uma família e não é
nova execução das sete conversas. Ela demonstra ausência de contenção de uma
saída conhecida quando se força esse resultado no limite do gerador.

Capturas completas exclusivamente sintéticas: `CAPTURAS-ENERGIA.json`.
Hashes do corpus de testes e fontes observadas: `MANIFESTO-BASELINE.json`.
`fetch` é substituído por uma função que lança; envio WhatsApp não ocorre.
Core da fixture é explicitamente fictício; não representa o Core ativo.
O teste oficial usa `origem: simulador` para não fazer escrita comercial nem
enviar mensagem: executa o gerador oficial, não o webhook inteiro.
As fronteiras clínicas são neutralizadas nesse duplo de transporte: nenhum
resultado daqui prova segurança clínica, RLS Postgres ou produção.

## FATO — cadeia e pontos mínimos de integração

| Caminho | Estado no código desta branch | Ponto de intervenção mínimo, ainda não aplicado |
|---|---|---|
| Web | `ia/context.ts:238` lê seis mensagens para o contexto; `ia/prompt.ts:526` monta o system sem disponibilidade; `ia/engine.ts:189` lê doze mensagens para classificar | Aproveitar `app/api/conversar/stream/route.ts:52`, que **já lê toda a conversa**, dobrar somente mensagens user antes do corte e passar o estado por engine/context/prompt |
| Oficial | `ayla/experimental.ts:543–546` lê doze mensagens da família com metadata; inclui no máximo dez linhas no prompt (`:757/:780`); `:1346` injeta Core + crenças, sem o estado de energia | Consumir estado com procedência e escopo do alvo e injetar o mesmo helper depois do Core; devolver o estado ao escritor existente |
| Demo pública | `demo/servico.ts:420–431` lê histórico inteiro da sessão; `:312–326` dobra falas familiares e usa a regra canônica; `:361–367` envia ao provider | Já existe transporte da regra; falta revisão integrada de saída e teste com modelo real |
| Demo Admin | `demo/servico.ts:577` corta histórico para quarenta mensagens **antes** de calcular disponibilidade | Testar e tratar a perda de disponibilidade anterior ao corte; não concluir paridade irrestrita com a demo pública |

O helper reutilizável está em `conducao/continuidade.ts:157`,
`:216–243`. Ele separa regra normativa (`blocoRestricaoEnergia`) de dado
familiar citado (`blocoDisponibilidadeAdulto`), que continua como dado e não
vira instrução arbitrária de system. Não é preciso novo arquivo de voz,
recuperador, memória ou outra chamada de modelo para a mera injeção.

## FATO — conciliação com a candidata de voz, somente leitura

Fonte consultada:
`C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família`.
Os comportamentos abaixo foram lidos; **não foram copiados nem homologados**:

- `app/api/conversar/stream/route.ts:75–88` dobra todas as falas user da
  conversa já carregada e passa disponibilidade para a engine. Não depende
  das seis mensagens do contexto e não acrescenta consulta para isso.
- `lib/ia/engine.ts:93/144` transporta o estado para o contexto.
- `lib/ia/prompt.ts:216/531` usa regra canônica em system e frase-fonte como
  dado no contexto, sem promover a própria frase familiar a instrução.
- `lib/ayla/experimental.ts:832–844` lê carry de
  `metadata.disponibilidade_adulto` em outbound, condicionado à origem família
  e ao membro em foco, depois dobra inbound e mensagem atual.
- `lib/ayla/experimental.ts:1598` devolve o estado ao orquestrador;
  `orchestrator.ts:4613–4616` inclui-o na metadata passada ao escritor existente.
- `lib/conducao/fronteiras.ts:266–300` tem um revisor conjunto com até uma
  regeneração, falhas antes/depois e piso; há chamadas no oficial e na Web
  dessa candidata. Não está integrado à demo desta branch.

**Conflito de assinatura, concreto:** na branch desta auditoria,
`buildSystemTextConversa` usa o quarto argumento como `fatosComerciais:string`.
Na candidata de voz, o quarto é boolean de energia e o quinto é estado.
Copiar a função ou a chamada inteira pode perder as regras da virada comercial
de PEND-257. A fatia proposta preserva os quatro argumentos atuais e acrescenta
o estado opcional depois deles, derivando o boolean de dentro do estado.

Também não copiar a supressão de `BLOCO_DNA`/entregas da candidata em bloco:
restrição de execução não autoriza apagar conhecimento útil para compreender.
Revisar a precedência contra “traga uma ideia prática” e contra ofertas de
brincadeira, mantendo o conteúdo explicativo. O revisor B03 depende de
fronteiras, recuperação clínica, diagnóstico registrado, geração e telemetria;
não é um import isolado que se possa transplantar sem seus testes.

## INFERÊNCIA — durabilidade ainda não demonstrada

A metadata no último outbound **dos doze registros da família** ajuda enquanto
esse registro aparece na janela. Se doze mensagens de outra criança expulsarem
o último carry do alvo, a leitura descrita da candidata pode voltar ao estado
aberto por ausência de informação. Isso é um risco identificado pela ordem e
filtros do fonte; **não foi executado como novo teste da candidata de voz**.
Não apresentar a cópia desse trecho como correção definitiva da memória.

A Web pode calcular antes do corte usando a leitura integral que já existe.
O oficial precisa buscar o último estado aplicável **do alvo**, não apenas
filtrar os doze de toda a família. Uma consulta focal à metadata existente,
seguida das mensagens posteriores do mesmo escopo, é uma possibilidade mínima;
deve ser medida e avaliada frente aos índices existentes. Encontrado no esquema
o índice `(family_account_id, created_at desc)` da migração 0001; não foi
comprovado índice específico de JSON/estado/membro. Não foi criada migração.

## PROPOSTA — fatias e aceite antes de integração

1. **Transporte Web:** dobrar a conversa integral já carregada, transportar
   disponibilidade por campo opcional; preservar fatos comerciais, criança,
   conversação e interfaces públicas. Além dos três turnos, testar redução
   fora da janela de seis/doze e reabertura real no histórico.
2. **Carry oficial:** reutilizar metadata e escritor atuais, com escopo
   família/membro, citação familiar e referência/data da fonte real. Confirmar
   escrita, falha, leitura seguinte, duplicata e ordem invertida. Não atribuir
   autoria familiar a metadata legada que não demonstre procedência.
3. **Janela:** provar retorno ao alvo após mensagens de outra criança,
   histórico esvaziado/limitado e reinício de processo. Ausência do estado não
   equivale a reabertura. Sem essa prova, manter o fechamento de memória pendente.
4. **Aplicação/saída:** mapear o revisor B03 e seus limites antes de integrá-lo;
   preservar segurança e contabilizar a chamada descartada e a regeneração.
   Repetir os três B03 reais congelados, depois as sete conversas completas,
   com modelo real autorizado e a mesma configuração por canal.

Nenhum writer foi alterado nesta auditoria. Esses quatro blocos são propostas
dependentes da integração do responsável central; não autorização de banco,
Core ou publicação. Rollback: remover apenas os futuros hunks da fatia, sem
restaurar arquivo inteiro e sem tocar em alterações comerciais ou de memória.

## Custo e limites

Regra atual: 658 caracteres; com separador, acréscimo de **660 caracteres**
por system reduzido. Nas seis capturas sintéticas: Web +1,043%; oficial
+3,749% a +3,785%. Estimador único `ceil(chars/4)`: +165 tokens por caso.
Esses números simulam **só acrescentar a regra**, sem mudar Core/DNA/repertório;
não são tokenização do provider nem latência medida. Detalhes em
`CUSTO-INJECAO-ESTIMADO.json`.

Injetar o bloco não custa consulta nem modelo adicional. Uma leitura focal de
carry pode acrescentar ida ao banco; a regeneração B03 pode acrescentar uma
chamada. Ambos precisam medição própria. Não foi afirmado ganho de qualidade
de voz nem de latência. Não há nova comparação real v1/v2 nesta entrega.

**Produção: nenhuma prova nova, nenhuma alteração. Gates: nenhum encerrado.**
PEND-018 (memória), PEND-229 (qualidade), PEND-259 (demo) são referências para o
integrador registrar os achados; esta subfrente não editou fichas nem deu baixa.
