# G02 / H02 — atribuição tardia de membro no WhatsApp

Data: 23/11/2026. Veredito da fatia: **PASSOU COM RESSALVAS**, somente local. G02 integral permanece aberto. Nenhuma publicação, configuração, migração ou dado real foi acessado nesta prova.

## Defeito comprovado antes da correção

O Oficial retornava antes do bloco de atribuição do Legacy. A mensagem persistida continuava sem membro, embora o contexto corrente já tivesse resolvido a criança. No Legacy, a atribuição dependia do ID externo e atualizava somente por esse ID, sem escopo de família/direção, CAS, conferência de erro ou recibo. A escolha anterior por primeiro nome também permitia atribuir uma mensagem com dois filhos ao primeiro encontrado.

As quatro reproduções usaram `processInbound` real, BancoMemoria e fixtures **novas, inteiramente fictícias**. Antes: **0/4 passaram**. Depois, sem enfraquecer as quatro asserções: **4/4 passaram**.

| Caso | Antes | Depois |
|---|---|---|
| Oficial persiste a atribuição e o modelo seguinte distingue a outra criança | Falhou: membro nulo | Passou |
| Legacy sem ID do provedor usa o ID interno persistido | Falhou: membro nulo | Passou |
| Próxima conversa não apresenta fala sobre a irmã como fala sem dono | Falhou: rótulo ausente | Passou |
| Dois nomes explícitos não atribuem ao primeiro filho | Falhou: primeiro filho atribuído | Passou |

Baseline congelado em `outputs/ayla-integrada-v4-20261123/c/baseline-congelado.json`; resultados originais em `h02-antes-quatro.json`. A primeira execução posterior (`h02-depois-inicial.json`) contém os mesmos quatro casos. Os arquivos anteriores não foram sobrescritos.

## Correção mínima e contrato

Novo `apps/web/src/lib/ayla/atribuir-membro-inbound.ts` exporta:

```ts
atribuirMembroInbounds(supabase, {
  familyId, inboundIds, membroId, membros, textoDoTurno, membroContextoId,
}): Promise<ReciboAtribuicaoInbound>
```

IDs são internos e já persistidos: lote claimado ou ID interno do inbound corrente. Roster e contexto são resolvidos pelo servidor. O helper reutiliza `resolverMembroAlvo`, sem alterar a resolução compartilhada. Ausência de alvo ou dois nomes explícitos não escolhe criança.

O helper revalida membro ativo na família; relê cada fonte por ID/família/direção inbound; rejeita outro membro, fonte ausente ou ambígua; aplica CAS `membro IS NULL` mais texto/carimbos originais; confere retorno e releitura. Preserva texto, metadata, `created_at` e `recebida_em`. Data recebida desconhecida continua nula. Não transforma origem familiar em certeza do conteúdo, tentativa ou resultado.

Recibos: `aplicado`, `sem_mudanca`, `sem_atribuicao`, `falhou`, `conflito`, `parcial`. IDs/fontes só incluem linhas relidas e comprovadas. Um lote pode ser parcialmente aplicado: não existe transação entre fontes. Retry revalida fontes; nunca sobrescreve uma atribuição posterior para outro irmão. Concorrência que já tenha atribuído o mesmo alvo pode produzir recibo conservador parcial e requerer retry; não é promessa de exactly-once distribuído.

## Integração e leitura posterior

| Porta | Mudança local | Prova |
|---|---|---|
| Oficial, antes de `responderExperimental` | Confere atribuição antes da montagem que relê o histórico | `processInbound` real; contexto real capturado no gerador controlado |
| Oficial, eventos e aprendizagem após resposta | Só autoriza fonte infantil se recibo completo e mesmo alvo | Erro sintético continua resposta, bloqueia extração infantil e registra falha técnica |
| Oficial, extrator | Passa IDs confirmados para filho; conserva conversa familiar sem forçar filho | Contrato e guardas locais; extração de conteúdo não é objeto desta bancada |
| Legacy, antes de Perfil/histórico/modelo | Substitui update por ID externo pelo mesmo aplicador | Caso providerless e caso com dois nomes |
| Legacy, registro/eventos | Exige recibo de atribuição infantil | Guarda local; demais portas antigas não são declaradas integralmente auditadas |

Em `orchestrator.ts`: importação do helper; bloco `atribuicaoOficial`; guardas `membroFonteOficial`; IDs do extrator; substituição do update legado por `atribuicaoLegacy`; guardas `fonteInfantilLegacyConfirmada`; clone no consumidor do histórico e respectivo comentário. Os dez hunks estão em `hunks-exclusivos.json`. A reversão em memória somente desses hunks reproduz exatamente o SHA pré-H02 `3a6eee3098d9a9ce6405f3fb75174ccbd8063a0384309429f41622f0b9a4de94`, preservando o restante do arquivo. O baseline RED também conserva o hash original.

A primeira tentativa do verificador falhou: tratava a troca de `inboundIds` como adição, apagando na reversão duas linhas que já existiam (`inboundIds` e `membros`). A revisão central identificou o erro no verificador; o campo anterior correto foi restaurado **somente na descrição do hunk**, sem mudar código funcional. Reexecução do verificador: exit 0, ambas as preservações verdadeiras. Não houve restore global.

A prova vertical é **mensagem persistida → atribuição → próxima leitura real → prompt entregue ao modelo controlado**. O gerador foi controlado, portanto não prova interpretação ou qualidade de resposta de um modelo externo. Fonte familiar é a mensagem real do fixture; nenhum resumo da Ayla se torna declaração da família.

## Testes e execução real

Comando, a partir de `apps/web`:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/atribuir-membro-inbound.test.ts --reporter=json --outputFile=../../outputs/ayla-integrada-v4-20261123/c/h02-depois-expandido.json
```

**26/26 passaram, exit 0.** Incluem os quatro RED originais e controles de preservação da fonte, replay sem nova escrita, alvo inativo/estrangeiro, fonte de outra família/outbound/ausente, alvo familiar nulo, ambiguidade, irmão no item individual, IDs repetidos, data desconhecida, três erros de leitura, erro/zero na escrita, concorrência por membro/texto, lote parcial e retry. Cada teste exige zero `fetch`; clientes de serviço/autenticados usam o mesmo banco sintético e transportes são falsos.

Após acrescentar apenas a observação de custo: **27/27 passaram, exit 0**, em `h02-depois-custo.json`; resultados anteriores preservados. `custo-porta-memoria.json` contém cinco amostras por caminho. Antes, a porta Oficial não consultava a atribuição (zero); Legacy com ID do provedor fazia um update e sem ID não fazia consulta. Depois, uma fonte exige **três leituras e um update**; replay exige três leituras, sem update. Para N fontes ainda sem alvo: três leituras + N updates independentes. O cronômetro mede somente a fixture em memória, incluindo verificações do teste, e não permite inferir latência Web/WhatsApp. Custo de rede/DB e G07 continuam pendentes.

### Segunda reprodução: cache invertido e critério de dois turnos

As asserções adicionais de atribuição distinta no segundo turno e irmã intacta expuseram um defeito que os primeiros 27 casos não distinguiam: **25/27 passaram**, em `h02-entrega-final.json`. A prova não foi descartada. O wrapper de observação em `negativos-args-reais.json` delega integralmente às funções reais e mostra os argumentos recebidos.

Cadeia causal: leitura descendente memoizada → `ultimasFalas` chama `carregarHistorico` → `.reverse()` muta o mesmo array para ordem ascendente → `textoDoTurnoSemResposta` começa pelo inbound antigo e junta dois filhos, apesar da resposta existente entre os turnos → membro preferido fica nulo → fonte do segundo filho não é atribuída → próxima leitura recebe essa fonte sem dono. O modelo controlado podia focar o segundo filho, ocultando a perda da fonte.

Correção autorizada: `.slice().reverse()` somente no consumidor do `orchestrator`, preservando a ordem da promessa compartilhada. Nenhuma query, LLM ou mudança de contrato extra. O teste de dois turnos agora confere as duas leituras do mesmo array (mesma referência, conteúdo descendente intacto antes e depois dos consumidores reais), fonte distinta de cada filho e snapshots da identidade/Perfil/fonte da irmã inalterados.

O outro negativo tinha uma fonte antiga do irmão **sem resposta de fronteira**: essa conversa é legitimamente ambígua e não chegava ao erro de update que o fixture pretendia forçar. O caso de erro ganhou uma resposta anterior realista; o caso sem fronteira foi preservado como teste próprio e continua sem atribuição infantil. Não houve relaxamento da regra de ambiguidade.

Depois do clone e da separação explícita dos cenários: **28/28 passaram** em `h02-apos-cache-imutavel.json`. A instrumentação adicional de cache inicialmente comparou todos os campos das linhas compartilhadas pelo BancoMemoria e falhou (**27/28**, `h02-freeze.json`), pois o CAS legítimo acrescenta o membro à fonte atual. A comparação foi ajustada ao contrato investigado: mesma referência e mesma ordem/texto/direção antes/depois, sem exigir que a atualização autorizada do membro desapareça. As asserções distintas de membro persistido, irmã intacta e próximo modelo continuam exigidas. Execução final: **28/28 passaram, exit 0**, em `h02-final-conferido.json`; ESLint e `diff --check` posteriores também terminaram com exit 0.

| Régua crítica pedida | Evidência desta fatia | Limite |
|---|---|---|
| Identidade correta | Fontes Nina/Theo recebem IDs diferentes e alvos correspondentes | Não altera/corrige nome ou nascimento nesta porta |
| Irmã intacta | Snapshots de identidade, Perfil e inbound preservados no positivo e na falha | Fixture sintética |
| Gravação com recibo | Retorno + releitura; erro/zero não são aplicado | Sem PostgREST real |
| Falha sem falso “Anotado” | Outbounds do orquestrador não confirmam salvamento, extração infantil bloqueada | Gerador controlado: não prova que todo LLM futuro evitará alegar uma ação |
| Próximo turno | Contexto real entregue ao gerador distingue a irmã e fonte do segundo turno recebe seu alvo | Sem sessão externa ou modelo real |
| Custo aceitável | Consultas extras quantificadas e timer da porta em memória | Aceitabilidade de latência depende de G07 real; não confirmada |

ESLint dos dois arquivos novos: exit 0. `git diff --check` dos três arquivos do pacote: exit 0. Não houve execução ampla, typecheck ou build por esta frente; ficam com a integração central. Nenhuma credencial fictícia foi usada para acessar serviço real.

## Limites, dependências e rollback

- **Produção:** nada comprovado por esta bancada. Não houve DB, RLS, PostgREST, modelo externo, webhook ou envio real.
- **Latência:** há verificações de membro/fontes, CAS e releitura antes do modelo. Contagem depende do número de fontes; não existe medição de P50/P95 ou autorização para dizer que não afeta latência. G07 deve medir a candidata integrada.
- **ETL:** o caminho de cópia acionado somente no INSERT não é atualizado por esta atribuição posterior. Não foi criada/aplicada migração; a coerência de cópias antigas permanece dependência separada.
- **Falha da atribuição:** a resposta pode continuar; fonte infantil não autoriza escrita pós-turno. Fonte sem alvo no histórico continua com identidade desconhecida; não há afirmação de que todas as leituras antigas ficaram resolvidas.
- **Legacy ambíguo:** a atribuição foi bloqueada; a condução da conversa anterior não foi redesenhada nesta fatia.
- **Concorrência:** os testes intercalam mutações no banco sintético. Não substituem corrida real em PostgreSQL entre conexões, nem garantem que o membro permaneça ativo após a última leitura.
- **Rollback:** remover somente os dez hunks H02 e os dois arquivos novos após revisar o manifesto; nunca restaurar o arquivo inteiro, pois contém trabalho local anterior. Não há alteração de esquema a desfazer. Mensagens já atribuídas não devem ser desatribuídas em lote por rollback de código.

Arquivos funcionais criados: helper e teste homônimo. Modificado: somente os hunks H02 em `orchestrator.ts`. Documentação/artefatos exclusivos deste relatório estão no diretório `c`. Nenhuma ficha PEND foi editada por esta frente; dependências são comunicadas ao responsável central para registro.

Próxima fase liberada: revisão e integração local central, seguida das verificações pertinentes e da avaliação de latência. Publicação e fechamento do G02 **não** estão liberados por esta entrega.

## Adendo versionado — congelamento 02, tipagem do teste

A integração central do pacote 01 encontrou TS2339 na medição de custo: `BancoMemoria.cliente()` retorna `never` por convenção do harness; o cast `ReturnType<Mundo["db"]["cliente"]>` também era `never`, impedindo tipar `.from`. Alteração exclusivamente estática: `Pick<Mundo["db"], "from">`, que descreve o mesmo adapter existente. Nenhuma asserção, execução ou código funcional mudou.

Antes da troca foram preservados `teste-freeze01.ts.snapshot` (SHA `784d1a5f6084a422eeb3b0e1a341d222fbe8f8a4953ebd3b2380fcb432db39de`) e `manifesto-freeze01.json` (SHA `4807aa72b1abcbc0d7795ccfe92a209524e14c02691977d96cc0b045ba32f039`). `verificar-tipagem02.mjs` comprova que o arquivo posterior difere apenas nessa substituição; asserções intactas, exit 0. Novo SHA do teste: `31f348df625668ab42601d19400d6e9701f17f1efeccf43e273721ac9e4d842c`.

Reteste dirigido por Node/Vitest: **28/28 passaram**, exit 0, em `h02-freeze02.json`; ESLint do teste: exit 0. Fontes de serviço, gerador e transportes continuam controladas; cada caso exige zero `fetch`. A remoção do diagnóstico de TypeScript depende da nova checagem central, não é inferida do Vitest/lint.

A troca do tipo ocorreu antes de terminar a regressão central 01, por interpretação da autorização inicial de correção. O responsável central foi avisado imediatamente; aquela rodada deve conservar a ressalva de imutabilidade do teste e ser repetida no pacote 02. Não houve troca/reversão de arquivo durante sua execução, nem mudança funcional. Os testes dirigidos posteriores só começaram após liberação central da janela.

Manifesto posterior separado: `outputs/ayla-integrada-v4-20261123/c/manifesto02.json`. Manifesto e resultados 01 permanecem preservados. Nenhum outro app/teste foi alterado nesta revisão; produção e conclusão integral do G02 continuam sem liberação.
