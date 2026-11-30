# Concorrência entre rotina e cartão — reprodução e contrato mínimo

28/11/2026 · branch `codex/dashboard-demo-20261201` · HEAD observado `488d52f5bad3cff6861ce68370f44e6316c2218f` + diff local do integrador.

**Veredito: FALHOU.** A corrida permanece reproduzida. Esta entrega não implementou uma correção nem modificou o integrador; apenas escreveu evidências nesta pasta.

## FATO — execução exata e preservação

Comando executado no diretório raiz do repositório:

```text
node node_modules/vitest/vitest.mjs run --config outputs/ludico-concorrencia-20261128/vitest-reproducao.config.mts --reporter=json --outputFile=outputs/ludico-concorrencia-20261128/REPRODUCAO-01.json
```

O teste negativo foi copiado sem alteração do arquivo anterior. SHA-256 de ambos:
`b6ab5335f26910ccdd34efbc2213aa1e9fc8dc4f85a17b9f627dc75bd2772435`.

Resultado: **26 testes, 25 aprovados, uma falha, zero pulados**. A importação da fixture existente registra também seus 25 controles; eles passaram. O único caso reprovado foi o negativo de troca de geração entre conferência e escrita. A assertiva em `corrida-entre-tabelas.test.ts:25` esperava que todas as imagens continuassem nulas, mas retornou `false`: pelo menos um slot aceitou a imagem antiga.

As assertivas anteriores passaram: o interleaving foi de fato injetado; o estado da execução nova permaneceu `gerando`. Logo, a falha não foi ausência de injeção nem marcação errada do estado: foi persistência do cartão antigo no intervalo.

Fonte do resultado: `REPRODUCAO-01.json`. Inventário de funções locais, hashes e casos: `EVIDENCIAS.json`. Resultado anterior permaneceu intacto na pasta `ludico-diagnostico-20261128`.

Não houve rede, modelo, Storage, consulta/escrita a Postgres real ou Preview, leitura de env, commit, push, deploy ou Stripe. As respostas de banco são duplos locais. Isso prova o comportamento do caminho de código sob a intercalação, não a frequência dessa corrida em produção.

## FATO — causa e sequência concreta

`apps/web/src/lib/ludico/rotina-cards.ts` confere `rotinas.updated_at`/estado/família/membro e, em outra chamada, atualiza `rotina_tarefas` por snapshot de texto/cena/título/URL. São operações de banco independentes. A condição da escrita de tarefa não inclui, de forma atômica, a versão atual da linha pai.

1. A executa a conferência e recebe rotina `gerando`, revisão V1.
2. Antes do PATCH de A, outra operação muda a revisão da rotina e uma nova geração fica `gerando`, revisão V2.
3. O cartão ainda está vazio e seu snapshot não mudou. O PATCH de A continua elegível e grava a imagem de V1.
4. Na chamada seguinte, A detecta V2 e aborta. A marcação de erro com token antigo não altera V2; porém a imagem antiga já foi gravada.

Para uma nova geração legítima, o passo 2 pode incluir uma transição intermediária para erro por timeout/falha, seguida da reserva de um retry. O teste representa o estado final V2 no ponto exato entre as duas operações; não simula duas reservas ganhando simultaneamente enquanto o estado continua `gerando`.

Dois cliques comuns sobre a mesma revisão já estão protegidos pela reserva CAS. A corrida aberta exige mudança posterior da revisão durante uma escrita que estava em trânsito.

## FATO — o que já está protegido localmente

- Duas reservas concorrentes na mesma versão têm um vencedor no duplo existente.
- Callback com revisão obsoleta detectada antes da escrita não entra.
- Texto/cena/URL corrigidos ou cartão excluído não são sobrescritos pela condição no próprio cartão.
- Erro de escrita ou releitura não produz falso `pronto` nos controles.
- Catch sem token não escreve; catch antigo não marca geração nova como erro.
- Sucesso parcial, personagem, cenas e imagens já persistidos são mantidos; retry individual conserva os outros cartões.
- Rotina, membro e família são conferidos antes da geração; vínculo indevido da criança também é rejeitado.

Essas proteções não equivalem a uma transação entre as duas tabelas. Não existe lock distribuído por existir uma fila de callbacks dentro do processo.

## FATO — busca de mecanismo existente

A auditoria usou somente os arquivos locais das migrações, não um catálogo consultado no banco. Foram catalogadas **40 declarações de função/procedure**, incluindo versões repetidas. Nenhuma operação de rotina/tarefa com conferência de versão e escrita transacional foi encontrada.

Arquivos de esquema relevantes:

- `supabase/migrations/0001_init.sql:12`: helper geral de trigger `set_updated_at`, atribuindo `now()`; não é operação de escrita entre tabelas.
- `supabase/migrations/0039_rotinas.sql:8`: `rotinas` possui `updated_at`; trigger em 57–58.
- `supabase/migrations/0039_rotinas.sql:34`: `rotina_tarefas` possui `created_at`, sem revisão/identificador de geração/`updated_at`.
- `supabase/migrations/0048_rotina_modo_exibicao.sql`: acrescenta somente modo de exibição.
- `supabase/migrations/0062_rotina_semana.sql`: acrescenta dia e hora, sem revisão do cartão.
- `supabase/migrations/0075_rotina_resultado.sql`: resultado/seguimento na rotina, sem revisão do cartão.

As ocorrências `CREATE POLICY ... FOR UPDATE` são autorização de edição, não locks de linha. Há operações transacionais de outros domínios, mas seus efeitos e contratos não são reutilizáveis para gravar cartões; nenhuma foi chamada ou alterada. Não foi encontrada chamada RPC no caminho Lúdico auditado.

## PROPOSTA — menor ajuste para a corrida demonstrada

Uma operação transacional no banco que confira e bloqueie a rotina, confira o vínculo familiar/membro e o snapshot da tarefa e grave o cartão antes de liberar a mesma transação. **Nome sugerido**, ainda inexistente: `persistir_cartao_rotina_v1`. Contrato completo em `CONTRATO-MINIMO-PROPOSTO.json`.

A proposta não requer outra tabela, biblioteca ou fila. Ela exige criação/revisão de função RPC e permissões no esquema: isso é uma alteração de banco que depende de autorização separada e não foi escrita como migração nem aplicada aqui.

Regras essenciais:

1. Rotina ID + família + membro + estado `gerando` + revisão esperada são validados sob lock da linha pai.
2. A tarefa da mesma rotina e o snapshot são conferidos sob lock na mesma transação; comparação preserva `null`.
3. Patch aceita só `cena`, `nome_tematico`, `imagem_url`; imagem pronta não é substituída por callback. Repetição idêntica da mesma geração pode retornar `ja_salvo`, sem outra escrita.
4. Callback de revisão antiga retorna `geracao_obsoleta` sem gravar nem mudar o estado da geração nova.
5. Confirmar a linha gravada antes de responder. Erro produz rollback; nunca recorrer automaticamente ao update antigo vulnerável.
6. Não gerar imagem, acessar provider ou fazer HTTP dentro da transação. A assinatura do objeto continua no mecanismo existente de leitura.

**Limites que também precisam entrar no aceite:** `updated_at` é timestamp, não identificador dedicado de geração. Provar que novas reservas não compartilham revisão; se houver colisão/ABA, o token temporal não pode ser homologado e uma identidade de geração própria precisa de decisão separada. A RPC de cartão não torna automaticamente atômica a finalização global `pronto`; a intercalação de edição de tarefas durante essa finalização também precisa de teste e, se necessário, do mesmo padrão transacional na finalização.

## Matriz de interleavings

Resultados da coluna atual são provas locais do teste ou dos controles importados; resultados propostos são critérios, **não execuções da RPC**, pois ela não existe.

| Caso | Intercalação | Situação atual local | Aceite da operação proposta |
|---|---|---|---|
| I01 | Dois inícios leem a mesma revisão | Protegido: uma reserva vence | Continuar com uma única geração reservada |
| I02 | V2 já existe antes da conferência de A | Protegido: revisão obsoleta aborta | Zero writes de A |
| I03 | V2 inicia após conferência de A, antes do PATCH do cartão | **FALHOU na reprodução** | V2 vence antes do lock: A não grava |
| I04 | A já detém lock transacional do pai quando B tenta iniciar | Não existe operação atômica equivalente | A termina; B aguarda e valida/reavalia após o commit, sem intercalar no meio |
| I05 | Mesma geração termina dois cartões diferentes ao mesmo tempo | Callbacks locais serializados; sem prova Postgres nesta tarefa | Ambos podem persistir em transações ordenadas, sem perder o token |
| I06 | Callback é repetido com mesmo patch e mesma geração | Controle local conserva a imagem pronta | `ja_salvo`, nenhuma imagem adicional ou overwrite |
| I07 | Família corrige conteúdo/URL antes de A gravar | Protegido pelo CAS do cartão | `tarefa_divergente`, correção mantida |
| I08 | Família exclui a tarefa antes de A gravar | Protegido pelo CAS do cartão | Zero reinserção e nenhum falso pronto |
| I09 | Vínculo/identidade já está incorreto antes da entrada | Protegido nos controles locais | `alvo_invalido`, nenhum dado de outra criança |
| I10 | Catch de A chega depois de V2 | Protegido por estado + token | V2 não vira erro |
| I11 | Erro ocorre durante a escrita transacional | Operação proposta não existe | Rollback completo; nunca sucesso antes da confirmação |
| I12 | Cartão é editado entre releitura final e marcação global de pronto | Não executado nesta tarefa | Não homologar finalização sem provar consistência transacional equivalente |

## Testes de aceite objetivos — propostos, não executados no banco

- Duas conexões do banco descartável, com barreiras determinísticas e transações; não depender só de sleeps.
- A conferência de A é suspensa no ponto crítico; B encerra/reserva uma revisão nova; liberar A. A operação antiga deve modificar **zero** tarefas e **zero** estados de V2.
- Inverter a ordem: A obtém o lock da operação; B tenta reservar antes do commit de A. B deve aguardar e nenhum dado pode intercalar no meio da operação de A.
- Repetir callback idêntico: mesma URL e mesmo ID de tarefa, sem segunda escrita e sem chamada de imagem.
- Alterar texto/cena/URL ou excluir o cartão enquanto A espera: a alteração da família prevalece; zero ressurreição.
- Família/membro/rotina cruzados e papéis não autorizados: zero gravações, retorno sem dados do outro alvo.
- Introduzir falha antes do commit: zero resultado parcial da transação e resposta sem falso sucesso.
- Rodar simultaneamente dois cartões válidos da mesma geração: ambos são salvos, sem erro falso de versão entre os próprios callbacks.
- Confirmar que cada nova reserva gera revisão distinta; registrar empate/ABA como falha, não como resultado tolerado.
- Reexecutar os mesmos doze critérios de parcial/retomada e os controles anteriores, além do negativo que hoje falha. Aprovar somente com a corrida negativa passando **em Postgres controlado**, mantendo os positivos.
- Separadamente, provar objeto no Storage e URL assinada ao reabrir; isso não é resolvido pelo lock da tarefa.

Esta missão não autoriza executar esses testes no Preview ou banco real. A execução futura depende da aprovação do ajuste de esquema e do ambiente descartável correspondente.

## Arquivos lidos e saídas novas

Lidos: protocolo de engenharia; trecho PEND-004 (somente leitura); código atual de `rotina-cards.ts`, teste/fixture correspondente, reprodução/configuração anteriores; helper de banco em memória; migrações 0001, 0039, 0048, 0062, 0075 e varredura das declarações/referências nas demais migrações. Os hashes das fontes principais constam em `EVIDENCIAS.json`.

Criados apenas nesta pasta:

- `corrida-entre-tabelas.test.ts` — cópia idêntica do negativo anterior.
- `vitest-reproducao.config.mts` — configuração de execução isolada, cache nesta pasta.
- `REPRODUCAO-01.json` — saída executada, preservando a falha.
- `EVIDENCIAS.json` — hashes, casos e catálogo de declarações locais.
- `CONTRATO-MINIMO-PROPOSTO.json` — contrato não implementado.
- `RELATORIO-CONCORRENCIA.md` — esta análise/matriz.

Nenhum arquivo funcional, migração ou `docs/PENDENCIAS.md` foi editado nesta retomada. Nenhuma PEND foi criada ou encerrada por esta subfrente; o integrador pode registrar a prova na ficha já existente, sem baixar o bloqueio.
