# G02 C2 — revisão independente da integração root

23/11/2026. Frente C, **somente revisão**, sem editar código funcional.
Veredito da fotografia local revisada: **PASSOU COM RESSALVAS**. Dois
bloqueios demonstrados foram corrigidos pelo integrador e passaram em nova
aceitação independente. Isso não aprova produção nem encerra G02 integral.

## Escopo efetivamente lido

Foram lidos o corpo e os chamadores de `confirmar-web.ts`,
`fontes-conversa.ts`, `propostas-web.ts`, `recibo-conhecimento.ts`,
`contexto-conhecimento.ts`, `conversar/actions.ts`, os writers/delegação
legada de `orchestrator.ts` e os readers de `ia/context.ts`, `ia/prompt.ts`,
`ayla/experimental-contexto.ts` e `ayla/experimental.ts`.
Os hashes da fotografia estão no manifesto da revisão, sem presumir que um
diff de arquivo grande corresponda só a C2. Código, contexto montado e resposta
do modelo são provas diferentes. Nesta revisão nenhum modelo real foi chamado.

## Cadeia e controles encontrados

| Caminho | Controle verificado em código e/ou teste local | Limite |
|---|---|---|
| Web propor atualização | Sessão/família e conversa; membros ativos; janela recente só de mensagens user como fonte extraível. Ayla fica em contexto. O prompt é limitado, mas a fonte passada ao validador usa o conteúdo original completo por ID. | Seleção temporal é limitada; não significa que todo o histórico foi consultado. |
| Web confirmar | Browser envia IDs/grupo; fila, conversa e mensagens são relidas. Origem/citação/papel/data vêm do servidor; nomes explícitos de outro membro não herdam o alvo da conversa. | Literalidade e nomes explícitos não são resolvedor universal de sujeito/correferência. |
| Persistir Web | Item canônico `.fato` segue para o escritor compartilhado, com fonte e alvo. Replay aprovado é conferido no Perfil atual; status da fila sozinho não recria informação retirada/substituída. | Aplicação e status da fila são passos separados; erro parcial não é transação global. |
| Writer unificado WA | Consome `.fato` e fontes persistidas consultadas; operação estável por alvo/IDs de fonte. Mesmo CAS para itens; replay confere contribuição vigente em vez de confiar só no recibo de operação. | Teste controlou extrator; não prova comportamento do modelo/provedor ou runtime em produção. |
| Confirmação legada WA depois da correção | Recusa múltiplos pendentes; ambas camadas usam C2. A fonte é a linha real da sugestão Ayla, com ID/data/texto. Sugestão incerta não vira relato familiar, tentativa ou resultado. Retirada/correção impede replay. | Um único “sim” global ainda não tem vínculo explícito da oferta com a fala atual. |
| Contexto Web/WA | Projeção qualifica natureza, autoria, datas e retiradas; `reescrita_aplicada:false` não substitui fato vigente. Identidade usa leitor comum de origem/precisão; idade declarada/legado não cria nascimento exato. Envelope técnico não é despejado como texto de orientação. | Seleção e tetos podem omitir dados; montagem correta não comprova uso semântico pelo modelo. |

Não foi encontrada biblioteca factual paralela nesses caminhos. A fila é
proposta/auditoria; o JSON de domínio e as linhas canônicas de identidade
continuam as autoridades. Os readers transformam dados já lidos: esta revisão
não introduziu consultas, LLM, logs de conversa ou alteração de latência.
Também não mediu latência; G00/G07 continuam com seu orçamento e prova própria.

## Dois bloqueios reproduzidos antes de corrigir

`g02-c2-revisao-root-baseline.config.mts` expõe a função privada real apenas
pela transformação de teste, sem modificar `orchestrator.ts`. Banco/auth são
controlados, fetch/envios são bloqueados. O adaptador da fixture reproduz o
upsert por PK `family_account_id` de 0001; não é mudança do harness global.

`baseline-revisao-root.json`, SHA256
`7fa64a35a6b598d578f56b5389faa5a4b22caab38379e1e61203c1e40feae7a3`,
conserva as fontes e os quatro diagnósticos executados:

1. **Recibo familiar incompatível com fonte de conversa infantil.** A primeira
   confirmação real de uma proposta camada2 gravava corretamente com alvo
   familiar nulo e fonte da conversa infantil. O replay real falhava, pois
   `conferirReciboContribuicao` exigia igualdade estrita também do membro da
   fonte, embora esse contexto infantil seja legítimo para relato familiar.
2. **Controle da própria criança:** mesmo helper/conversa camada1 tinha recibo
   verdadeiro e replay sem escrita adicional.
3. **Bypass legado familiar:** a confirmação real de sugestão camada2 anexava
   texto e aprovava fila mantendo envelope anterior. `contextoConhecimento`
   seguinte usava o envelope e omitia a sugestão recém-declarada como salva.
4. **Controle de erro:** falha de escrita do legado familiar já impedia
   aprovação da fila nesse cenário.

Resultado: **4/4 diagnósticos**, saída 0, em `vitest-revisao-root-antes.json`.
Verde aqui comprova o comportamento anterior, inclusive as duas falhas.
O antes está preservado; nenhuma asserção dele foi convertida em aceitação.

## Correções do integrador e aceitação independente

O root alterou seus módulos funcionais. Esta frente somente releu e testou:

- Recibo camada2 admite contexto infantil de fonte **da mesma família**;
  camada1 continua exigindo membro exato e camada coerente. A contribuição
  persistida e a fonte ainda precisam corresponder ao item/operação.
- Confirmação legada usa o escritor C2 para as duas camadas, fonte do registro
  Ayla e sugestão incerta. Não se inventa que a família relatou ou executou.
  Há ID de operação por linha, guarda de estado antes do replay e conferência
  de erro/linha da atualização da fila. O chamador distingue nova gravação de
  sugestão já registrada e não diz que houve tentativa ou resultado.

Novo conjunto `g02-c2-revisao-root-depois.config.mts`/
`g02-c2-revisao-root-depois.test.mts`, output
`vitest-revisao-root-depois.json`: **8/8**, saída 0:

1. Replay familiar legítimo funciona, conserva estado e não escreve novamente;
   fonte forjada de outra família continua sendo rejeitada.
2. Replay infantil continua válido somente para a própria criança.
3. Sugestão legada familiar aparece no próximo contexto como sugestão Ayla
   incerta, sem confirmação familiar, mantendo a contribuição anterior.
4. Falha de aplicação familiar mantém a fila pendente.
5. Contribuição familiar aprovada mas retirada não é reativada.
6. Dois pendentes não são resolvidos automaticamente pela ordem/data.
7. Status parcial seguido de retry conclui sem duplicar nem renovar o Perfil.
8. Status parcial seguido de retirada não reaplica nem aprova indevidamente.

Foram também reexecutados os conjuntos existentes do root, com outputs
próprios: `vitest-revisao-root-web.json` **17/17** e
`vitest-revisao-root-wa.json` **2/2**, saída 0. Essa execução foi anterior aos
dois últimos hunks familiares; a nova aceitação de oito casos valida esses
hunks. Não substituir a regressão central congelada por uma soma desses
subconjuntos. TSC/build/suíte ampla continuam com o integrador.

## Ressalvas registradas, sem outra mudança funcional

- “Sim” global ainda não comprova referente atual. Rejeitar duas propostas
  evita escolher a última, mas uma proposta isolada pode continuar fora do
  assunto. É pendência explícita; não declarar resolução universal.
- O contexto seleciona quantidades/tetos (`contextoConhecimento` prioriza
  até doze vigentes e limita trechos; readers têm outros recortes). Não é
  prova de consumo integral do Perfil, nem de completude do que o modelo sabe.
- Legado sem origem continua desconhecido. Marcadores e readers não atribuem
  retroativamente confirmação por pessoa/data geral; texto antigo sem estrutura
  não ganha precisão por item. Limites de correferência e inferência semântica
  permanecem documentados, sem iniciar outro projeto nesta revisão.
- Runtime, banco/configurações reais, RLS/PostgREST, concorrência entre
  conexões, latência e resposta útil real dos canais não foram testados aqui.
  A mudança de pacote local não autoriza publicação nem contorna a revisão das
  simulações da Karina.

Nenhuma ficha PEND foi editada/criada/concluída por esta revisão. Os dois
bloqueios demonstrados foram encaminhados e corrigidos pelo integrador;
ressalvas restantes vão ao inventário central de PEND-018/194/254.
**Próxima fase local: regressão central e avaliação das simulações; G02 global
e produção não estão aprovados por este relatório.**
