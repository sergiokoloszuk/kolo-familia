# C2 Web — preferências, enriquecimento de histórias e leitura comum

23/11/2026. **BASELINE/PROPOSTA**, sem alteração funcional nestas portas. Reproduções com actions reais e banco/autenticação controlados; sem rede, LLM, ambiente, dados reais novos, geração de história ou produção. O contrato de aplicação pertence à frente C, sem edição concorrente deste agente.

## Baseline observado

[Teste diagnóstico](../../scripts/bancada/ayla-referencias/g02-c2-preferencias-baseline.test.mts), [config isolada](../../scripts/bancada/ayla-referencias/g02-c2-preferencias-baseline.config.mts) e [evidência final](../../outputs/g02-c2-preferencias-20261123/baseline-v2.json). Execução final: **9/9**, [resultado Vitest](../../outputs/g02-c2-preferencias-20261123/vitest-baseline-v2.json). Verde comprova os defeitos atuais e os controles abaixo; não é teste de uma correção.

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-c2-preferencias-baseline.config.mts --reporter=json --outputFile=outputs/g02-c2-preferencias-20261123/vitest-baseline-v2.json
```

| Caso | Resultado efetivo |
| --- | --- |
| Salvar preferências com `evitar`, `experimentos` e chave futura já presentes | Retorna ok e perde essas três chaves ao substituir o objeto preferências. |
| Erro devolvido na leitura anterior das preferências | Continua o upsert com extras vazio, perde outro domínio e retorna ok. |
| Trocar apenas música mantendo tema antigo | Tema permanece igual, mas recebe implicitamente a recência global da edição. Não existe data individual nessa porta. |
| Chamar enriquecimento apenas com membro/área/valor | Valor entra na lista de gostos, sem fonte/natureza/datas individuais; conserva data global antiga. |
| Erro devolvido na leitura do enriquecimento | Continua a escrita, perde chaves prévias e retorna ok. |
| Interesses na coluna `como_e`, sem espelho em extras | Leitor lúdico retorna vazio porque procura `categorias_extras.como_e`. |
| Interesse também presente em `evitar` | Leitor lúdico oferece o item evitado. |
| Membro de outra família | As duas actions e o leitor recusam; zero escritas. Controle já funciona na fixture. |
| Erro devolvido na escrita | As duas actions retornam falha; zero escritas. Controle já funciona na fixture. |

A primeira execução preservada teve8/9 por diferença no formato esperado da data (`Z` versus `.000Z`), um defeito da fixture. Corrigida só essa expectativa, sem editar aplicativo; a versão2 contém as nove provas. A dupla não tem RLS, trigger de `updated_at`, transação ou concorrência nativa. Não afirmar incidência de produção a partir dessas reproduções.

Hashes antes da implementação:

- `configuracoes/preferencias/actions.ts`: `3f843b56c3b474e6d17858d38188c857d47b96bc27279dae7c65e75008e50175`.
- `historias/actions.ts`: `cb315b7b4792e9ae70cdfdd4c4b1ffa2a75dcd503db48705a6638e4fabbc8813`.
- `lib/ludico/interesses.ts`: `9f22110921b6968318218a560980abc342183031bf199870f4f36257657b0bd5`.
- `baseline-v2.json`: `c56383ee39f2b618979fbe2bad58d5748905323164a1996bd331055eea3316c2`.

## Limite da afirmação sobre histórias

Foi localizada a action `responderEnriquecimento` e o retorno de uma pergunta em `gerarHistoria`. A busca no `src` atual **não localizou chamador UI de `responderEnriquecimento`**. As perguntas internas dizem “que mundo encanta agora?” e “o que costuma escolher?”, que podem constituir uma declaração de gosto se efetivamente apresentadas e respondidas nesse contexto. O código de gerar história não chama automaticamente o enriquecimento ao receber um tema.

Portanto, a prova é de insuficiência do contrato do endpoint se chamado sem contexto, não de que toda criação de história já esteja promovendo tema pontual a gosto. A correção deve distinguir ato explícito de informar preferência de pedido de tema/experimento; não alterar silenciosamente geração ou UI fora do escopo.

## Proposta de escrita, no mesmo Perfil JSON

Reusar `aplicarContribuicoesNoMembro(supabase, alvo, itens, contexto)` da frente C. Não manter um segundo writer de upsert nas duas actions. A extensão comunicada por C conserva CAS e recebe `contexto.retiradas` por campo/IDs e `contexto.atualizarEstruturados(perfilAtual)` com whitelist, merge, clone congelado e ledger técnico de idempotência no envelope existente.

1. **Preferências manuais:** resolver família autenticada e comprovar membro; calcular deltas contra a fotografia usada pelo aplicador. Novos itens declarados como gosto, sem qualificador de dúvida, recebem fonte do ato manual, natureza/certeza adequadas e data própria. Item mantido não recebe confirmação ou data nova só porque outra lista mudou. Valor hipotético continua hipótese, mesmo digitado manualmente. Remoção/clear explícitos retiram os IDs correspondentes e atualizam a projeção; não apagam a história.
2. **Preservação:** patch apenas das quatro listas editadas, mantendo `evitar`, `experimentos`, chaves futuras e outros domínios. Não gravar timestamp geral como prova de atualidade de cada item. Nunca reconstruir Perfil vazio quando leitura falha. Erro ou zero linhas CAS não retorna ok nem revalida como sucesso.
3. **Enriquecimento de história:** contrato aditivo deve distinguir `informar_preferencia_atual` de `tema_historia`/`experimento`. Payload legado só com área/valor não é suficiente para confirmação; registrar sugestão/incerteza com origem real e sem promover à lista de gostos atuais. Ato explícito de informar gosto, resolvido pelo servidor a partir da ação autorizada, pode gerar relato confirmado; não aceitar envelope/fonte arbitrários enviados pelo cliente. Nenhuma história será gerada nestes testes.
4. **Retry e concorrência:** operação estável por ato, sem rejuvenescer item a cada retry. Usar a mesma fotografia/CAS para contribuições, retiradas e projeções; não ler uma vez para planejar e sobrescrever sobre outra versão sem detectar conflito. O receipt distingue aplicado/sem mudança/falhou/conflito.

Endereço por coleção precisa contrato explícito. A proposta de C é `FatoAceito.colecao?: "temas" | "midia" | "materiais" | "musicas"`, campo servidor no envelope existente, com identidade por habilidade+coleção e valor. Isso permite igual valor em duas listas sem colidir e sem inventar subcampo fora do vocabulário. **A extensão depende da revisão central e implementação de C**; este agente não a adicionará a `fato.ts`, `conhecimento.ts` ou `incorporar.ts` concorrentemente. Não codificar a coleção em fonteID, rótulo textual ou endereço fictício só para contornar o schema.

## Contrato proposto para leitura comum

Novo helper puro `lib/kolo-vivo/interesses.ts`, reutilizado por Web, WhatsApp e artefatos. API a alinhar com o integrador antes de editar consumidores:

```ts
lerInteressesPerfil(perfil, {
  alvo?: { familyId: string; membroId: string },
  agora?: Date
}): {
  atuaisConfirmados: InteressePerfil[];
  historicos: InteressePerfil[];
  incertos: InteressePerfil[];
  semConfirmacao: InteressePerfil[];
  candidatosLegados: string[];
}
```

`InteressePerfil` identifica valor, coleção, contribuiçãoID quando houver, origem, estado, natureza/certeza, fonte e datas (`fonteEm`, `observadoEm`, `confirmadoEm`). O helper não consulta banco nem infere interesse de palavras soltas da descrição de outra atividade.

- Canonização exige alvo explícito e compatível com a linha/envelope. Membro/família divergentes não retornam dados como se fossem desse alvo. Metadata inválida/futura não ganha fallback confirmado.
- Atuais confirmados exigem contribuição vigente de relato familiar afirmado, confirmação/autoria válidas e evidência própria recente (janela90dias). Usar a data da fonte/relato, nunca `registrado_em` novo ou o carimbo da gaveta.
- Retirada explícita ou temporalidade histórica compõem históricos; idade do dado sozinha apenas o torna sem confirmação recente. Não transformar antigo por prazo em preferência abandonada.
- Sugestão, hipótese, leitura da Ayla, experiência sem resultado de gosto e confirmação desconhecida ficam incertos/sem confirmação, não alimentam chips afirmando “gosta”.
- Listas legadas (`como_e.interesses`, preferências) são candidatas de origem/atualidade desconhecidas. Ler coluna correta, unir sem duplicar e respeitar evitar/retirada. Não dar data de hoje na migração ou por edição de música.
- Sem IDs explícitos, chamadas antigas recebem somente candidatos legados sem certeza presumida; isso é compatibilidade, não autorização para consumir envelope de membro desconhecido.

O integrador estenderá `LinhaPerfilVivo` e os selects com IDs **na mesma query** e adaptará `experimental-contexto.interessesAtuais`, sem edição concorrente deste agente. Quando houver menção familiar recente capaz de confirmar legado, deve ser evidência do próprio item/membro; nenhuma data global pode confirmar todos os interesses.

`lib/ludico/interesses.ts` fará sua leitura autorizada de membro+família e Perfil com coluna `como_e` e extras, delegando classificação ao mesmo helper. O corte de quatro chips e a apresentação visual ficam depois da semântica, sem transformar texto longo/hipótese em gosto confirmado. Outros leitores de história que hoje usam listas diretamente precisam integração explícita, não garantia inferida por usar a mesma tabela.

## Gates locais para liberar integração desta frente

1. Aprovar esta proposta e confirmar contrato da coleção + CAS com C.
2. Implementar somente os quatro caminhos exclusivos atribuídos, mantendo Core, contexto experimental, writer compartilhado e UI fora do escopo concorrente.
3. Testar preservação das chaves, erro leitura/escrita/zero linhas, retirada/clear/retry/concorrência, item mantido versus novo, dado antigo versus hipótese, tema de história versus gosto explícito, valor em duas coleções e isolamento de membro/família.
4. Comparar o helper nos caminhos autorizados Web/WhatsApp/artefatos; provar a mesma classificação, não apenas a mesma lista bruta. Regressão de história/rotina, TypeScript e revisão central antes de congelar.
5. Produção continua fora desta fase. Nenhum gate operacional será fechado pelo teste local; aprovação humana de conversa e referências permanece independente.

**Veredito do baseline: FALHOU nas garantias de preservação, procedência e leitura de interesses examinadas.** Há controles existentes que devem ser mantidos. Proposta aguarda liberação de implementação após contrato conjunto; nenhuma PEND criada, alterada ou encerrada por este agente.
