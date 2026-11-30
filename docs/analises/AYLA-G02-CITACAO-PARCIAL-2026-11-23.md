# G02 C2 — contexto de citação parcial

23/11/2026. Risco estrutural apontado pelo integrador, reproduzido antes e
corrigido localmente. Nenhuma rede/env/produção ou chamada nova ao modelo.

## Antes e causa

`g02-c2-fragmento-baseline.test.mts` executou avaliador, reducer e resolução
de notas reais. **6/6 diagnósticos**, saída0: quatro defeitos e dois controles.
Qualificação usava somente o fragmento citado, embora sua existência fosse
conferida contra a fonte autorizada completa.

| Fonte fictícia | Fragmento | Antes |
|---|---|---|
| Talvez ela goste de dinossauros | dinossauros | Relato afirmado, passível de confirmado_em |
| A Ayla disse que ela gosta de trens | ela gosta de trens | Relato afirmado, atribuição perdida |
| Ainda não testei os cartões | testei os cartões | Tentativa afirmada |
| Será que ela gosta de trens? | ela gosta de trens | Relato afirmado, pergunta perdida |
| Hoje ela gosta de trens | ela gosta de trens | Controle legítimo afirmado |
| Antes animais; agora ela gosta de trens | ela gosta de trens | Controle legítimo que não deve herdar passado de outro tema |

Artefatos em `outputs/g02-c2-20261123/`: `baseline-citacao-parcial.json` e
`vitest-citacao-parcial-antes.json`. Baseline congelado SHA256
`9393841ab3019f9e94349c3387503ec5aa8bc51156d4f85a9431b8dbbfbe3fdc`.
Não é incidência demonstrada de produção ou de extrator real: são propostas
controladas submetidas às guardas reais.

## Correção

- `clausulaDaCitacao` resolve a cláusula autorizada que contém o fragmento.
  Pontuação, quebra de linha e contrastes explícitos separam escopos. Mais
  de uma cláusula correspondente exige citação mais precisa, sem escolher
  primeira ocorrência. Coleção fixada pelo servidor resolve o valor igual
  em duas listas estruturadas.
- `qualificarFonteFato` admite quarto argumento `textoFonte?:string` e quinto
  `colecao?:FatoAceito["colecao"]`. Avaliador, reducer e notas usam a fonte
  relida/autorizada; não apenas o fragmento ou classificação anterior.
- Hipótese preserva incerteza, atribuição Ayla fica sugestão e pergunta não
  cria fato. Valor positivo que perdeu “não testei” é recusado por
  `sentido_incompativel_com_fonte`; relato que preserva a negativa continua
  permitido. Não se reescreve a fala para inventar uma ação executada.
- `citacao_contexto` é opcional no contrato e nullable/defaultnull no V1:
  guarda apenas a cláusula necessária até2000 caracteres. Não guarda
  transcript em log. Fonte completa permanece em memória do servidor;
  metadados/citação contextual não entram automaticamente no prompt.
- O ato manual servidor de substituir seção inteira conserva suas várias
  linhas. Nesse caso a pessoa realmente editou o bloco completo, e todos os
  qualificadores de seu texto são avaliados. Preservado limite público5000
  do editor, com citação persistida limitada a2000: uma hipótese no fim do
  texto não desaparece na qualificação. Isso não permite ao modelo marcar
  uma extração como edição humana.

## Testes e limites

Específicos em `citacao-contexto.test.ts`: dez casos, incluindo persistência
e notas; controles com animais antigos/trens atuais, tentativa efetiva em
outra cláusula, vírgula antes de talvez, duplicidade ambígua e coleção.
Com os quinze casos de actions do editor, **25/25**, saída0.

Regressão selecionada: **523/523**, saída0, em
`vitest-citacao-parcial-regressao.json`; inclui testes das demais frentes no
subtree, sem somar os específicos. ESLint dos quatro arquivos: saída0.
TypeScript completo desta rodada: saída1 em cinco erros fora desta fatia,
durante integração do root (`experimental.ts`, `contexto-conhecimento.test.ts`
e import ainda ausente de `origem-diario` em `propostas-web.ts`). Integrador
informado; não foram editados esses arquivos. Não alegar build/typecheck
global concluído por este relatório.
`git diff --check`: saída0. Relatório inicial331/334 preservado em
`vitest-citacao-parcial-regressao-inicial.json`: um bloqueio de edição humana
multilinha foi corrigido; duas asserções de B mudaram durante sua integração,
sem edição de seus arquivos por esta frente.

Guarda de cláusula é conservadora, não um parser universal da língua.
Atribuição ambígua, paráfrase/polaridade fora dos padrões cobertos e fragmentos
em citações indiretas ainda exigem testes de uso semântico/modelo real. Não
se afirma que âncora literal comprova certeza, causalidade ou confirmação
clínica. Nenhuma baixa de G02/C2 ou liberação de publicação decorre destes
resultados locais.

Arquivos funcionais alterados: `apps/web/src/lib/conhecimento/fato.ts` e
`apps/web/src/lib/kolo-vivo/conhecimento.ts`. Testes: novo
`conhecimento/citacao-contexto.test.ts`, ampliação do
`kolo-vivo/editor-actions.test.ts`. Três scripts `g02-c2-fragmento*` exclusivos,
artefatos e este documento. Nenhum Core, ação comercial/onboarding, arquivo B,
memoria-temporal ou produção alterado nesta fatia. Manifesto/diff próprios
registram hashes, preservando os manifestos anteriores.

**Veredito: PASSOU COM RESSALVAS — correção local, sem prova operacional.**
Onboarding continua em proposta até sua fatia liberada; retirada parcial de
lista agrupada será a próxima extensão coordenada, com baseline separado.
