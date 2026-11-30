# G04 — correção integrada V4 (B)

23/11/2026. **PASSOU COM RESSALVAS a correção local dos casos reproduzidos. G04 permanece aberto.** Os cinco replays de seleção inadequada passam a se abster; as quatro fontes continuam recuperáveis em seus contextos legítimos. Não houve nova chamada de modelo, banco, caso real, publicação, edição de fonte editorial ou mudança de status no acervo.

## Escopo e fotografia

Mudança funcional exclusivamente em `apps/web/src/lib/conhecimento/aderencia.ts`; teste novo `aderencia-v4.test.ts`. `recuperar.ts` permaneceu byte a byte com o hash prévio. Core, classificadores, experimental, orquestrador, UI, contratos comerciais, catálogo, referências e PEND não foram editados por B.

Insumos autorizados: JSONs **sintéticos** congelados r2/v3-v2 de `outputs/ayla-g03-agrupada-20261123`, snapshot editorial `tmp/ayla-referencias-snapshot.json` e `docs/documentos-ayla/referencias-piloto-2026-11-23.json`. Nenhum outro export/log/Perfil/áudio real ou fixture familiar copiada de produção foi usado. O código do chamador foi consultado estaticamente com autorização: `experimental.ts:1077–1085` passa **relato=mensagem atual**, skills da decisão, idade do foco e limite 2, sem tags nesse ponto. Tema do decisor, histórico e Perfil sensorial não são automaticamente parte do relato do ranking.

Antes:
- `aderencia.ts`: `eea229da584abc5ceeed25715e6598216bffd7dbe73faabc873a5d47f95d901d`.
- `recuperar.ts`: `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.

Depois:
- `aderencia.ts`: `682415ef2178f20f8a779a44b272575f472c0b47a57cc7632908ebcb22511ffb`.
- `recuperar.ts`: mesmo hash anterior.
- Novo teste: `01987f9756629234bb0666fef168ee0db36a5c956608f554b15fa64c73fe1e7b`.

Os hashes identificam conteúdo local, não versão em produção. O diff Git desses módulos contém trabalho anterior da missão, preservado; não atribuir todo esse diff à V4.

## Reprodução e causa comprovada

A bancada de B executa os **helpers reais** `ordenarPorAderencia` e `recuperarBoasPraticas` com cliente em memória sem rede. Replica filtro de status/skills, ordem/peso, limite, idade e seleção em duas leituras. Para cada replay, usa a lista de IDs da primeira consulta capturada, o relato literal e skills daquele turno. Guarda consultas, raízes, pontos, âncoras/campos e motivos; não cria novo recuperador.

O primeiro ensaio tinha falta de dois pilotos entre as 125 candidatas de M4-2. Essa falha de fixture foi preservada em `baseline-direto.json`, **não contada como defeito semântico**. O baseline completo reconstitui esses IDs a partir de pilotrefs. Somente os clones de pilotos em memória recebem status ativo, para reproduzir sua elegibilidade já capturada; continuam sem versão inventada. Isso está explícito no JSON, não altera arquivo/DB nem comprova aprovação humana. O conteúdo das fontes problemáticas não sofreu override.

| Caso sintético | Antes: seleção, pontos e sinais efetivos | Causa evidenciada |
|---|---|---|
| Crise na fila (r2 e v3) | Quietude FOC04: 24, `chor/espac/livre/segur`; recreio: 16, `sozinh/tent`. | Uma âncora genérica bastava; convergência podia estar só no corpo instrucional. “Sozinha” da mãe foi usada como pista de isolamento da criança. |
| Relato suficiente (r2 e v3) | Primeiro teste TRA06: 43, `mercad/chei/horari/esper/outr`; quietude: 35, `moment/chor/espac/segur/pert`. | Tema coincidente e instrução genérica sobrepunham-se a indicação/etapa. A mensagem já relata ação e contraste corredores/fila; descanso dirigido não é o objetivo. |
| M4-2 v3 | Quietude: 24; empatia TRA09: 24, `esta/chor`. | “Estava” era filtrado antes da redução e virava `esta` depois; essa flexão vazia somou com choro. Não havia relato de reação aos sentimentos alheios. |

Os IDs/revisões/hashes selecionados no baseline completo reproduzem os enviados nas saídas congeladas. São **cinco entradas de replay, de três tipos de cenário**, não cinco famílias independentes ou novas observações de produção. A revisão anterior não tinha scores capturados; estes são scores **reproduzidos agora localmente**, não telemetria retrospectiva inventada.

Arquivo de prova: [replay-antes-completo.json](../../outputs/ayla-integrada-v4-20261123/b/replay-antes-completo.json).

## Correção mínima no ranking existente

A proposta foi enviada e revisada pelo integrador antes do patch. Mantêm-se pesos de campos, piso, consultas, limite, acervo e contrato de retorno do recuperador.

1. **Vazias também após redução.** Filtra raízes das palavras vazias já existentes. Preserva “poucas” quando qualifica palavras; sua remoção indiscriminada havia quebrado o positivo de comunicação. Acrescenta somente `momento` e `usar`, com contraprova de pedido genérico; plural/flexões seguem a mesma raiz.
2. **Indicação, além de corpo.** Exige convergência em título ou quando usar; aceita também objetivo corroborado em ambos os campos, mantendo piso/convergência geral. Tag/corpo não sustentam sozinhos uma cena. Quando usar ausente/curto pode manter uma fonte de título específico; título neutro pode passar com condição específica. Não é aprovação editorial automática.
3. **Sujeito explícito.** Retira só a expressão de estar só atribuída ao cuidador em construções testadas, preservando “eu vi minha filha sozinha”. Fontes cuja indicação exige pares/recreio/grupo precisam dessa cena; se exigem isolamento/dificuldade/conflito, a condição também precisa estar relatada. Não basta a mãe estar sem ajuda.
4. **Etapa e mesma ação.** Fonte que se apresenta como primeiro teste pode ser recusada por relato explícito de ação ambiental já feita **no contexto locativo da própria fonte, no mesmo trecho**. Avisar sem efeito não é teste ambiental realizado. Teste de horário em outra escola/ano não encerra o primeiro teste no mercado. A ausência de literal/contexto suficiente não autoriza inventar que houve tentativa.
5. **Negação delimitada.** Acrescenta negação explícita de isolamento/dificuldade/problema/conflito ao mecanismo existente, sem eliminar queixas legítimas “não fala” e “não consegue iniciar”.
6. **Rastro determinístico.** Cada aderência expõe opcionalmente `porCampo`, `convergenciaIndicacao` e `bloqueios`: `sem_convergencia_na_indicacao`, `contexto_de_pares_nao_relatado`, `dificuldade_com_pares_nao_relatada`, `primeira_etapa_ja_experimentada`. Não contêm texto familiar e são capturados pela bancada. O retorno do recuperador continua array, com `aoAbster("sem_pertinencia")` quando não há seleção.

Foi mantida uma família editorial explícita `brincar/brincadeira`, porque a guarda inicial excessiva excluiu L03 e a orientação L02 com objetivo fala. A mesma rodada mostrou que esse conceito sozinho não prova interação com pares; a condição de participantes evita reintroduzir o falso positivo.

**Não há:** filtro por ID/título completo, lista de quarentena, metadado/status alterado na origem, modelo novo, consulta adicional, promessa de correção por prompt ou novo parâmetro de contexto/canal. IDs estão apenas nas expectativas dos testes.

## Contraprovas, falhas intermediárias e resultado

Todos os artifacts anteriores foram preservados nesta pasta. Não se somam rodadas como amostras independentes.

| Evidência | Resultado | Interpretação |
|---|---|---|
| `baseline-direto.json` | 9: 4 passaram, 5 falharam. | Uma falha era montagem incompleta da fixture; quatro reproduziam defeitos. |
| `baseline-completo.json` | 9: 4 passaram, 5 falharam. | Cinco seleções inadequadas reproduzidas, quatro positivos legítimos preservados no código anterior. |
| `baseline-contrastes.json` | 18: 9 passaram, 9 falharam. | Contrastes de sujeito, etapa, poucas palavras e indicações. |
| `baseline-estrutura.json` | 23: 13 passaram, 10 falharam. | Acrescentou títulos neutros, quando curto/ausente e corpo/tags insuficientes. |
| `depois-primeira.json` | 101: 96 passaram, 5 falharam. | Seleções ruins eliminadas, mas guarda excessiva regrediu comunicação; uma asserção genérica também era excessiva. |
| `depois-segunda.json` | 101: 99 passaram, 2 falharam. | Expôs pares sem participantes e mãe sozinha no recreio. |
| `depois-terceira.json` | 101/101. | Primeira composição verde, ainda sem os últimos contrastes de etapa. |
| `contrastes-etapa-antes.json` | 26: 24 passaram, 2 falharam. | Mesmo horário em outro contexto e isolamento negado: falhas da candidata local reproduzidas antes do ajuste. |
| `gramatica-antes.json` | Caso-alvo falhou. | “A mãe sozinha” sem verbo não podia depender de dupla separação em branco; demais casos não foram rodados nessa passagem. |
| **`depois-freeze.json`** | **105/105, quatro suítes.** | Inclui **27 casos novos**, subconjunto dos 105; cinco replays abstêm, quatro fontes legítimas permanecem. |
| `eslint-freeze.txt` | **exit0**, dois arquivos alterados. | Arquivo vazio: sem avisos ou erros. |

Positivos legítimos: criança sozinha no recreio; criança que ri quando irmão chora; cansaço/choro frequente/falta de interesse para quietude; primeira mudança ambiental ainda não testada. A passagem de quietude prova **recuperabilidade no contexto**, não valida seus tempos fixos nem resolve a lacuna editorial já registrada.

As regressões existentes de poucas palavras, L02/L03, status/revisão/fallback, abstenção, idade não comprovada e estrutura do recuperador estão nas quatro suítes executadas. Não foi executada suíte ampla do checkout, nem fixtures antigas de Perfis reais. TSC/build/integradas cabem à consolidação central.

Resultado dos cinco replays finais: `[]`, `aoAbster("sem_pertinencia")`, sem segunda consulta de detalhes. Não foi completado topK com outra unidade fraca.

Prova final: [replay-depois-freeze.json](../../outputs/ayla-integrada-v4-20261123/b/replay-depois-freeze.json) e [105 testes](../../outputs/ayla-integrada-v4-20261123/b/depois-freeze.json).

## Comandos e execução

No diretório `apps/web`, com `G04_V4_ETAPA` identificando a prova e sem sobrescrever artifacts:

```powershell
node --import ../../scripts/bancada/ayla-referencias/g07-c2-rede.mjs ../../node_modules/vitest/vitest.mjs run src/lib/conhecimento/aderencia-v4.test.ts src/lib/conhecimento/aderencia.test.ts src/lib/conhecimento/recuperar.test.ts src/lib/conhecimento/idade-nao-comprovada.test.ts --reporter=json --outputFile=../../outputs/ayla-integrada-v4-20261123/b/depois-freeze.json
node --import ../../scripts/bancada/ayla-referencias/g07-c2-rede.mjs ../../node_modules/eslint/bin/eslint.js src/lib/conhecimento/aderencia.ts src/lib/conhecimento/aderencia-v4.test.ts
```

Vitest final retornou exit0. As fases anteriores usam o mesmo binário/import, arquivos/nomes de prova próprios. Sem marcador, o teste novo não grava artifacts, para poder integrar a futuras regressões sem sobrescrever evidências. O relatório JSON de cada rodada preserva falhas e seus nomes.

**Incidente operacional separado:** a primeira tentativa por `pnpm exec vitest` tentou preparar dependências e falhou EPERM; a repetição escalada disparou tentativas de metadados do registro npm e retornou erro TLS. B interrompeu sua sessão ao observar a instalação automática; não desativou TLS, não executou nova instalação e adotou o binário local com guarda de rede. Não foram enviadas conversas/Perfil ou chamados fornecedores de IA/produção. Por isso, não declarar “zero rede em todo o trabalho”; as execuções da bancada/helpers são locais, mas o bootstrap indevido tentou acessar o registro. `git status` dos manifests/lockfiles consultados não mostrou alteração. Sem inventário anterior completo de node_modules, não se presume imutabilidade de cada arquivo dessa árvore.

## Limites e liberação

- O ranking continua determinístico e conservador, sem análise semântica completa de toda linguagem. Exige evidência lexical/condicional nos campos disponíveis; pode aumentar abstenções. Não se prova recall do catálogo inteiro pelos controles aqui.
- Sujeito e negação cobrem as construções explicitamente testadas; ironia, citação, mudança de falante e toda a anáfora não estão resolvidas. Etapa só é inferida com evidência expressa da mesma ação/contexto; não consultar histórico inexistente no argumento.
- Público/idade continuam no filtro existente. Estes testes não substituem revisão científica/editorial dos originais, a aprovação por revisão ou a expansão governada da biblioteca.
- Um retorno vazio legítimo não prova que a resposta gerada será suficiente. Não houve nova geração: exemplos, ritmo, canal, fronteira/piso, continuidade e uso do conhecimento no texto precisam de teste integrado e revisão da usuária.
- Não foi integrado rastro persistente de scores nos consumidores. A trilha nova foi capturada localmente; o callback/motivo global e revisões existentes foram preservados.
- Não há medida de latência de produção. Não se acrescentou chamada externa ou SQL; o custo local adicional deve ser considerado nos ensaios centrais, sem prometer latência inalterada.

**Veredito:** PASSOU COM RESSALVAS a correção local reproduzida, liberada para revisão/integração central do pacote. **G04 não fechado, nenhuma produção comprovada, nenhum deploy autorizado.** PEND-185 permanece relacionado à prova de pertinência/rastro; não foi editado ou encerrado. Correção de ranking não resolve aprovação humana/quarentena ou PEND-100.

Arquivos desta entrega: `aderencia.ts`, novo `aderencia-v4.test.ts`, este relatório e evidências exclusivas em `outputs/ayla-integrada-v4-20261123/b`. `recuperar.ts` não alterado nesta passagem. Integração, gates e PEND são do responsável central.
