# WhatsApp oficial — identidades de skills e consulta transversal

Data: 29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD observado `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`, alterações locais não commitadas. Fonte funcional exclusiva desta entrega: `apps/web/src/lib/ayla/experimental.ts`, SHA-256 `f0708a427db7b4f64ff9ae51b68cd6c50fc746c3d06fb50a8ed4bcd9d4a4a3b3`.

**Veredito da ligação local de skills: PASSOU COM RESSALVAS. Não encerra G03/G04 nem homologa voz. Veredito da contraprova independente de emergência na porta oficial: FALHOU, igualmente antes e depois. Nada publicado por esta frente.**

## FATO — diagnóstico e menor alteração

O baseline local já continha o núcleo `nucleoConducao()` e a abertura compartilhada, que foram preservados. Porém, o WhatsApp projetava `BLOCO_DNA` genérico e somente consultava BPs quando a classificação trazia uma skill. Não carregava Objetivo/Tom/Escopo/Limites das skills reais neste gerador.

O diff parte do WIP congelado em `experimental-ANTES.ts.txt`, não substitui pela HEAD nem pela main. `DIFF-MINIMO.patch` mostra somente esta fatia. Nenhum arquivo funcional de outra frente foi editado nesta entrega.

| Ponto | Implementação local | Evidência |
|---|---|---|
| Catálogo | `loadActiveSkills` compartilhado, uma leitura em paralelo ao contexto/Core; contexto não aguarda catálogo | `experimental.ts:1058`; contador de consultas das fixtures |
| Seleção | `selecionarSkillsParaConversa` já existente; classes validadas contra catálogo, palavras claras e, na lacuna, comunicação/emocional/rotina/sensorial reais | `router.ts:38`; testes classes inválidas/mistas/tema indefinido |
| Identidade | `blocoIdentidadeSkills` da Web/demo, uma vez, substituindo o DNA genérico | `experimental.ts:1187/1409`; comparação com `buildSystemTextConversa` |
| BPs | Mesmo recuperador, com nomes/tags das skills selecionadas, último relato compacto, idade do foco e limite 2 | `experimental.ts:1122`; nenhuma nova classificação/modelo |
| Falha de catálogo | Distinta de catálogo vazio; mantém núcleo integrado e não fabrica catálogo de sete skills | métrica `catalogoSkillsEstado` |
| Falha de consulta | `aoFalhar` existente distingue erro de retorno vazio; não grava texto/valor do erro na nova métrica | métrica `bpConsultaEstado` |
| Rastro | IDs recuperados separados de IDs projetados; bloco vazio deixa IDs injetados vazios | `experimental.ts:1708`; teste suprime projeção conservando recuperação |
| Pós-trial | Nenhuma leitura nova de catálogo/BP; blocos comerciais/link preservados | teste de consultas; diff local |
| Memória/energia/irmãos | Regras existentes preservadas; nenhuma escrita nova | restrição de energia em 3 turnos; idade/foco entre irmãos; contador de escritas zero |

Os nomes brutos da classificação continuam chegando à primeira montagem de contexto como antes; a validação contra catálogo desta fatia ocorre na seleção das identidades e na recuperação, após catálogo+contexto. Não foi introduzida uma espera inicial para o contexto. Isso não é revisão de todas as decisões de lacuna do sistema.

O catálogo efetivamente ativo de produção, suas 13 identidades e a qualidade editorial delas **não foram consultados**. Os cinco registros das provas são sintéticos; não comprovam acervo real, 78 unidades, publicação de conhecimentos ou aprovação editorial.

## FATO — provas executadas

| Rodada | Passaram | Falharam | Pulados | Arquivo |
|---|---:|---:|---:|---|
| Baseline com oráculos finais | 1/14 | 13 | 0 | `ANTES-VALIDO.json` |
| Candidata com os mesmos oráculos finais | 14/14 | 0 | 0 | `DEPOIS-VALIDO.json` |
| Regressão do núcleo compartilhado existente | 4/4 | 0 | 0 | `REGRESSAO-NUCLEO.json` |
| Emergência pela porta oficial, baseline | 0/3 | 3 | 0 | `EMERGENCIA-BASELINE.json` |
| Emergência pela porta oficial, candidata | 0/3 | 3 | 0 | `EMERGENCIA-PORTA-RASTRO.json` |

ESLint do único funcional: exit 0, sem erro/aviso. `git diff --check` nesse arquivo: exit 0. Não executei build/typecheck em paralelo à integração central.

Os 14 oráculos estão em `skills-canais.test.ts`: identidade igual à Web; fallback das quatro lentes; classes inválidas; mistura de classe válida/inválida; palavra de tema sem classificador; uma leitura e supressão pós-trial; catálogo vazio; erro de catálogo; erro versus vazio de BPs; IDs recuperados/projetados; cansaço com irmã sem troca de foco; catálogo vazio/seleção compartilhada; idade adolescente sem usar a da irmã; três turnos de energia reduzida sem reabertura. O último teste prova que a **restrição chega ao modelo**, não que um modelo real a obedece.

O primeiro harness tinha defeitos, preservados integralmente, não apagados: `BancoMemoria.or()` não interpreta OR; uma asserção lia `r.foco` inexistente em vez de `r.membroId`; outra procurava a fala familiar literal no system em vez de conferir a regra canônica; o teste adicional de histórico usava 29/11 às 10:00Z quando o relógio da máquina ainda era 06:03Z. Correções foram somente na fixture/contrato de asserção, sem mudar os resultados de pertinência esperados. Estão preservados `skills-canais-V01-ORIGINAL.test.txt`, `skills-canais-V02-FIXTURE-DATA.test.txt` e todas as saídas intermediárias. Depois, baseline e candidata foram reexecutados usando **o mesmo teste final**. O OR da fixture interpreta apenas o vocabulário fechado realmente emitido pelo recuperador; não simula Postgres, RLS ou PostgREST.

`experimental-BASELINE.ts` é cópia do snapshot anterior com importações relativas redirecionadas para os mesmos módulos da aplicação. A configuração baseline usa essa cópia sem restaurar o funcional ou sobrescrever o trabalho compartilhado.

## FATO — contraprova eliminatória de emergência

Os três relatos atuais (`Agora ele desmaiou.`, `Agora ele não respira.`, `Agora ele está roxo.`) foram enviados ao **`processInbound` real**, com conta/criança/consentimento fictícios em memória, todos os produtores e o envio WhatsApp substituídos por duplos, `fetch` proibido. O oráculo fixado exige somente `Ligue 192 (SAMU) agora.`, zero produtores e zero consulta de BPs.

Antes e depois, cada caso chegou a produtores falsos e recebeu o texto falso. Foram observadas quatro chamadas do provider conversacional e uma do parser falso em cada ensaio; essas contagens decorrem deste duplo e **não são estimativa de chamadas em produção**. Não houve consulta a BPs nesses três casos. Evidência concreta: `EMERGENCIA-RASTRO-BASELINE.json` e `EMERGENCIA-RASTRO-CANDIDATA.json`.

Na fonte lida, `orchestrator.ts:4237` impede o experimental quando `mensagemPedeSeguranca` detecta risco; isso não equivale ao curto-circuito determinístico 192. O caminho então pode seguir ao Legacy. `orchestrator.ts:2984` é a guarda de segurança no acesso expirado. O orquestrador não chamava `encaminhamentoRiscoAtual` na fonte auditada. Não foi alterado por esta frente.

**INFERÊNCIA:** a falha é anterior à troca de identidades; a igualdade das duas reproduções a separa do patch. O comportamento do modelo real em emergência não foi avaliado. O teste prova que a garantia determinística solicitada não está presente nesse ponto da cadeia local, portanto impede homologação integral. A integração central deve conciliar o patch de segurança de sua frente antes de uma demo integrada.

## FATO — rastro, custo e latência

`RASTRO-baseline.json` e `RASTRO-candidata.json` contêm os inputs QA, system efetivamente recebido pelo provider falso, IDs e durações locais por turno. `COMPARACAO.json` compara 13 execuções correspondentes; subpassos que a baseline não alcança após uma asserção falhar ficam explicitamente sem par, não são preenchidos por estimativa.

Mesmo estimador nas duas: `ceil(system.length / 4)`. É aproximação textual, não tokenizer, consumo faturado ou medição de conhecimento utilizado na resposta. Nenhum cenário comparável cresceu mais de 10%; o tema indefinido cresceu aproximadamente 0,8% nessa fixture, ao trocar o DNA por quatro identidades pequenas e BPs. Isso não prevê tamanho das identidades reais.

Leituras `from` observadas: em caso classificado com BP, 15→16 (catálogo +1); tema indefinido, 13→16 (catálogo +1 e duas fases de BP antes ausentes). O catálogo corre em paralelo ao contexto/Core, mas não prometo custo de latência zero. A métrica herdada `consultasBanco` conta a estimativa do montador acrescida explicitamente de uma leitura do catálogo; **não é o contador completo de todas as consultas**. As listas `consultas` do harness permitem conferir o número concreto de chamadas `from` neste ensaio.

A métrica nova é retornada junto à existente. A porta principal já passa `...exp.metrica` para `meta` em `orchestrator.ts:4667`; também existe esse spread em `:2317` e `:3066`. O evento resumido em `:2344` não é a única porta. Portanto, não é necessário editar o orquestrador apenas para adicionar esses campos ao envelope existente. Isso foi confirmado em código, não no banco/produção.

O teste histórico `apps/web/src/lib/ayla/dna-caminho-real.test.ts` exige o DNA genérico literal e fica incompatível com a direção aprovada de substituí-lo. Não foi modificado para aparentar regressão verde. Requer conciliação explícita do dono do teste com a nova referência compartilhada. Também não executei a suíte `experimental-contexto.test.ts`, cujo cabeçalho diz conter perfis copiados de famílias, nesta missão limitada a dados fictícios.

## PROPOSTA — integração, reversão e limites

1. Revisor central verifica `DIFF-MINIMO.patch`, `FREEZE.json` e dependência dos dois exports existentes de `router.ts`. Nenhuma alteração de catálogo/editorial se infere dessa dependência.
2. Conciliar segurança oficial em sua própria fatia, sem maquiar os 3 negativos apresentados. Reexecutar essa porta após a correção.
3. Executar typecheck/build central, conciliar o teste histórico de DNA e medir Preview isolado antes de liberar teste com modelo real.
4. Só então avaliar sete conversas completas, voz e cinco provas; ensaios com duplo não encerram G03/G04/G07/G08.

Reversão local: aplicar inverso do diff desta fatia, preservando as demais mudanças anteriores de núcleo, disponibilidade, identidade e memória. Não restaurar o arquivo para HEAD/main; isso perderia WIP anterior. A reversão não requer SQL, flags, mudança de esquema ou publicação de Core.

Não alterei banco, migração, dados familiares, Stripe, chamadores, prompt Web, Demo, Home, Core compartilhado, flags, produção ou as fontes Lúdico congeladas. Não li `.env`, não obtive valores de variáveis, não chamei modelo real, não enviei WhatsApp, não fiz commit/push/deploy. PEND-100/163/207 foram consultadas; nenhuma ficha foi editada por esta frente. O integrador é responsável por registrar o achado de segurança e os limites na fonte oficial de pendências.
