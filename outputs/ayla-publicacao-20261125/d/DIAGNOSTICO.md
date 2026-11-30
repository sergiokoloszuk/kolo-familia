# Regressão isolada — diagnóstico somente leitura

Veredito da execução: **FALHOU**. Classificação causal: defeito preexistente de isolamento da bancada offline, sem nexo funcional identificado com o recorte da entrada Web. Isso não libera a regressão ampla nem comprova produção.

## Provas preservadas

- Ampla original: `release-entrada/regressao-minimizada.json`, 4.324 casos, 4.315 passaram, dois falharam e sete pulados.
- Repetição somente dos dois arquivos: `dois-r1.json` e `dois-r1-execucao.json`, 15 casos, 13 passaram, dois falharam, zero pulados e zero erros não tratados. Início 2026-11-26 00:28:35.112 UTC; fim 00:33:09.264 UTC; exit1. Fontes permaneceram imutáveis; 85 mensagens de console foram suprimidas.
- Os IDs de ambos os casos falhos são iguais aos da ampla. Classe `Error`, limite 30.000 ms. Frames técnicos: `aprendizado-aguardado.test.ts:194:3` e `checkin-caminho-real.test.ts:148:3`. Ambos executam dois turnos. A falha é de tempo, não uma divergência observada entre valores de uma asserção; o framework não forneceu esperado/observado.
- `comparacao-fontes-base.json`: 648 fontes não-testes idênticas ao blob Git do commit `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`; apenas ações/formulário de Conversar e página Estratégias diferem. Esses três componentes não integram os imports dos caminhos WhatsApp examinados. A referência encontrada em `conhecimento/fato.ts` é comentário, não import.
- `dois-r1-execucao.json`: ambos os testes e nove arquivos de SUT/harness/configuração são byte a byte idênticos à base (11/11). Não se inferiu baseline apenas pela ausência de diff dos testes.
- `comparacao-dependencias-base.json`: lockfile idêntico à base; PostgREST instalado e registrado no lock é 2.105.3.

## Causa e limites da atribuição

Os testes controlam transporte WhatsApp, produtor conversacional e `./anthropic`, mas deixam sem controle a fábrica `@/lib/supabase/server.createServiceRoleClient`. O parser real chama `getSystemPrompt` (`parser.ts:134`); esse loader cria seu próprio cliente (`ai/prompts.ts:15`). O preload bloqueia o destino externo, mas uma chave fictícia não transforma esse cliente em banco em memória.

O PostgREST instalado repete GETs rejeitados com três esperas de 1, 2 e 4 segundos (`types/common/common.ts:8–18`; `PostgrestBuilder.ts:340–346`). Na repetição medida, casos de um turno com parser duram aproximadamente 17 segundos, enquanto os casos que interrompem o parser duram aproximadamente 10 segundos; os casos com dois turnos atingem o teto de 30 segundos. A janela real de silêncio de 10 segundos permanece no produto e não deve ser reduzida para fazer o teste passar.

Há também uma segunda fábrica de modelo, `@/lib/ia/anthropic`, fora do duplo `./anthropic`: é usada pela classificação de áreas e pelo extrator em sombra. O guard impede acesso externo; suas tentativas/retentativas ainda representam isolamento incompleto, não prova de transporte controlado. Não se usou modelo real, banco real, envfile ou envio real.

A intervenção de correção não foi aplicada nem retestada nesta auditoria; portanto não se afirma que apenas uma mudança isolada seria suficiente para deixar tudo verde. Os hashes, a ausência de dependência dos três arquivos Web e a reprodução dos mesmos timeouts no SUT idêntico à base sustentam a classificação preexistente nas condições offline empregadas. Não se afirma que a suíte histórica foi executada em produção ou que todas as configurações históricas falhavam.

## Menor correção proposta — somente testes, a aprovar

1. Nos dois arquivos, fazer a fábrica interna `createServiceRoleClient` devolver o banco sintético do mundo corrente, preservando loaders, parser e escrita/leitura reais sob teste. Isso isola a fronteira de infraestrutura; não devolver vazio no caminho principal de aprendizado.
2. Controlar somente a segunda fábrica de SDK: na sombra, uma resposta explícita sem contribuição apenas nos casos que não afirmam aprendizado; na classificação de áreas, resposta coerente que preserve o relato e a área pertinente. O parser do teste de check-in deve continuar fornecendo fato e o check-in real precisa continuar sendo gravado, mesclado e conferido.
3. Acrescentar contador negativo de `fetch` e exigir zero tentativas. Preservar as verificações de ordem envio→aprendizado, conclusão aguardada, falha persistida, isolamento familiar, dois turnos, upsert e data local. Não aumentar timeout, reduzir debounce, excluir os arquivos ou retirar asserções.
4. Repetir estes mesmos 15 casos com fonte imutável e depois a regressão ampla do recorte atualizado. A missão original já contém uma versão de isolamento dessas fronteiras; qualquer reaproveitamento deve ser revisto contra o SUT da base, sem transportar mudanças C2 de aplicativo.

Nenhuma fonte, teste antigo, workflow, configuração ou pendência foi editado. A fixture de procedência não verificada não foi aberta. Os únicos arquivos novos são instrumentos/evidências neste diretório. A responsabilidade pelo registro em PEND e pelo gate permanece com a integração central.
