# Concorrência do Lúdico — pacote local para Preview

29/11/2026. Base `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`, branch `codex/dashboard-demo-20261201`.

**PASSOU COM RESSALVAS no laboratório local; prova SQL/locks/RLS efetiva depende da execução do integrador no Preview autorizado. Produção não foi alterada por este agente.** Os resultados do duplo não comprovam Postgres nem autorizam aplicar migração em produção.

## Causa e ajuste

I03 foi reproduzido antes: 25/26 controles, com imagem de geração antiga entrando entre SELECT do pai e UPDATE do filho. A persistência agora usa uma única `persistir_cartao_rotina_v1`, `SECURITY INVOKER`, com escopo família/membro/rotina, lock pai → membro → tarefa e comparação null-safe do snapshot. Confirma `RETURNING`, campo por campo. Replay idêntico na mesma geração retorna `ja_salvo` sem outra escrita. Token obsoleto não é adotado nem grava.

I12 foi reproduzido separadamente: nova etapa inserida após a releitura final e antes do PATCH `pronto`. As portas `adicionarTarefa` e `adicionarVariasTarefas` não alteram a revisão do pai. A **mesma função**, com operação fechada `finalizar`, bloqueia pai/filhos, compara a lista completa e imagens e só marca `pronto` dentro dessa transação. Não foi criada RPC distinta, tabela ou coluna. Os dois últimos argumentos têm defaults; chamadas de tarefa com os oito argumentos anteriores continuam válidas. A assinatura real tem dez argumentos.

Inserção que venceu antes do lock causa divergência; inserção concorrente sujeita à FK espera o lock do pai. Edição legítima posterior à conclusão continua sendo outro evento: o pacote não declara invalidação eterna de todos os writers. O `statusSeguroDosCards` existente continua tratando uma lista que depois receba tarefa sem imagem.

O helper global `public.set_updated_at()` usa `now()`, constante por transação. A proposta complementar altera **somente o binding de rotinas** para trigger monotônico `greatest(clock_timestamp(), OLD.updated_at + 1 microsecond)`. Billing e os demais bindings do helper global ficam intactos. Não há truncamento do token pelo caller: o CAS e a RPC recebem a string original com precisão de seis casas; `Date` permanece apenas no timeout de seis minutos, que não foi alterado.

## Arquivos para revisão central

| Arquivo | Uso |
|---|---|
| `00-preflight-ABA-V02-ROLLBACK.sql` | Antes e depois do trigger, devolve JSON visível com binding, tokens, igualdade e crescimento. V01 executada anteriormente permanece preservada. |
| `01-funcao-persistencia.sql` | Uma função com modos `tarefa`/`finalizar`, `search_path=pg_catalog`, sem SQL dinâmico. Rejeita assinatura antiga sobreposta para evitar ambiguidade PostgREST. Grants somente ao callback `service_role`; PUBLIC/anon/authenticated sem EXECUTE. |
| `02-trigger-rotinas-monotonico.sql` | Função de trigger específica e troca transacional do binding de `rotinas`; não altera helper global. |
| `03-testes-funcao-ROLLBACK.sql` | Fixture QA existente; valida positivo, replay, URL pública sem conversão, correção, I03, escopo, I12, conclusão e replay final. Devolve JSON antes do rollback. Não cria objeto de imagem real. |
| `04-lock-SESSAO-1-ROLLBACK.sql` / `05-lock-SESSAO-2-ROLLBACK.sql` | Duas abas/sessões: RPC da primeira mantém lock 10s, a segunda prova bloqueio com SQLSTATE 55P03. Sem sobreposição o teste falha, não passa por ausência de medição. IDs de backend aparecem no JSON. |
| `06-permissoes-RLS-LEITURA-ROLLBACK.sql` | Metadados de invoker, ACL e RLS; não altera grants temporariamente. |
| `ROLLBACK-NAO-EXECUTADO.sql` | Restaura binding de rotinas ao helper anterior e remove as funções específicas; não apaga dados. Coordenar com rollback do caller, que falha fechado sem RPC. |

Somente o integrador aplica/revisa os objetos no projeto **bufljbmabfknzynvgoti / kolo-familia-preview**. Os scripts de teste guardam a rotina `72eccde1-9cf9-4fde-95bb-0016cd5bdbef`, nome `QA-CODEX-20261129 Baseline`, membro QA e owner QA. A rotina de onze cartões do Grok não é alvo. Testes de dados terminam `ROLLBACK`; nenhum DELETE de linha Cloud foi preparado.

No teste de lock, a rotina pode estar pronta: a RPC obsoleta adquire o lock pai antes da recusa. Isso prova o lock pai, **não sucesso de gravação nem lock dos filhos nessa mesma chamada recusada**. Sucesso de persistência/finalização é exercitado em 03. Prova concorrente adicional dos locks dos filhos não deve ser inferida desse retorno.

`service_role` tem BYPASSRLS. As verificações de família/membro são explícitas na função e no caller autenticado do app. O arquivo 06 prova invoker/ACL e configuração, não uma policy sendo aplicada em uma chamada autenticada bem-sucedida: authenticated está intencionalmente sem EXECUTE. Sem alterar grants, esse exercício permanece uma limitação transparente. A permissão não foi ampliada para produzir um teste verde.

## Fonte funcional e testes

- Único funcional do integrador: `apps/web/src/lib/ludico/rotina-cards.ts`. Sem RPC/retorno suficiente/erro, não existe fallback para UPDATE vulnerável. As duas marcações de `pronto` usam o modo finalizador. Histórias/mascote/status de erro mantêm o CAS existente.
- `rotina-cards.test.ts` mudou **somente a classe de fixture**, para representar o contrato RPC. O trecho desde `export function fixture()` e todos os 25 oráculos permanecem iguais ao snapshot, após normalização de finais de linha. A seção síncrona do duplo não finge ser um lock de banco.
- Antes: negativo original 25/26 preservado em `outputs/ludico-prontidao-final-20261129/REPRODUCAO-5BAF.json`. Depois: **40/40 locais**, sem pulados, incluindo os 25 controles originais, I03, I12 e contratos negativos/positivos.
- Preserva URL pública/assinada/path pelo formato já existente. Foi retirada a normalização inicialmente considerada; teste dedicado prova que a URL pública do gerador não é convertida. O helper Storage não foi alterado.
- Lint focal: zero erros/avisos no caller e fixture. Nenhum build/typecheck geral foi duplicado; o integrador centraliza após o freeze.

Um erro NULL foi identificado na revisão: `cards_status <> 'gerando'` poderia passar NULL. Está corrigido para `IS DISTINCT FROM`. `NULL-BASELINE-CONFIRMADO.json` é a baseline válida do negativo; `NULL-ANTES.json` da tentativa anterior **não é baseline** porque o processo terminou após a edição. O resultado anterior foi preservado, não apresentado como falha reproduzida. A prova NULL é de expressão/contrato local; o schema versionado impede NULL na coluna, e não foram removidas constraints para fabricar uma linha inválida.

Os testes SQL ainda precisam ser executados/registrados pelo integrador. Não houve acesso a DB remoto, env, credenciais, provedor de imagem, modelo, Stripe, merge, push ou deploy por este agente. Não declarar G00/G02/G04/PEND-004 encerrados a partir destes mocks.

## Efeito e reversão

Em Preview, o ajuste acrescenta a função e o binding específico de revisão; não reescreve imagens ou dados existentes. Novas escritas de rotina recebem revisão estritamente crescente. A operação de cartão substitui duas operações de rede por uma RPC; o desempenho real ainda precisa ser medido.

Publicar o caller em ambiente sem a função impede novas gravações de cartões e conclusões; arte pronta continua legível. Por isso a ordem é: revisão → objetos Preview → testes SQL → caller/Preview → auditoria humana. **Levar objetos a produção continua sujeito à decisão separada da usuária, com SQL/efeito/rollback apresentados.**

Rollback coordenado: retirar este delta do integrador e restaurar os objetos/binding com o SQL revisado. Não usar rollback automático para reabrir a escrita vulnerável. Nenhum dado familiar ou imagem é removido pelo rollback. O retorno ao trigger anterior reintroduz a limitação temporal conhecida e precisa ser declarado.
