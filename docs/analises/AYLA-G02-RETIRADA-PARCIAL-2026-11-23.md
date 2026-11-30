# G02 C2 — retirar item agrupado preservando o saldo

23/11/2026. Extensão local aprovada pelo integrador, sem produção/rede/env.

Baseline3/3 com planejador B e aplicador reais: tirar apenas trens de
“trens; dinossauros” falhava com segurança, sem alteração; remoção integral
e formulário inalterado eram controles. Antes congelado em
`outputs/g02-c2-20261123/baseline-retirada-parcial.json`, SHA256
`46fac737e3b0c93864fc0fa256815184fdb310e7abac27314ca00f7b4165f79e`.

## Implementação e API

Reutiliza a contribuição existente. `valor`, fonte, registro, observação e
confirmação originais não mudam. O mesmo JSONV1 recebe `retiradas_itens`,
default[] para legado, com valor original retirado, operação, data e fonte
familiar do ato de retirada. Não cria um novo relato do saldo.

- Operação pura: `{tipo:"retirar_item",id,valor}`.
- `ContextoEscritaConhecimento` e `PlanoMutacaoConhecimento` admitem
  `retiradasItens?:Readonly<Record<campo,readonly {id,valor}[]>>`.
- `projetarValorContribuicao(c)` exportado retorna `{valor,itens,removidos}`:
  algoritmo único para projetor e leitores B/root. Usa a codificação lista
  já existente, semicolon/quebra de linha; não recorta texto livre arbitrário.
- Permitido apenas se coleção conhecida ou subcampo declarado `lista:true`.
  Confere fonte familiar, alvo, campo, ID e valor original. Um item inválido
  recusa o lote inteiro antes da escrita. Último item retirado encerra a
  contribuição, mantendo evidências individuais; replay conserva datas.
- O mutador incorpora o plano no mesmo snapshot, redução e CAS existentes;
  não há writer, store ou busca paralela. B/root receberam a API e são donos
  da integração de seus consumidores.

## Verificação

`retirada-item.test.ts`: **10/10**, saída0. Cobre saldo sem rejuvenescer,
fonte e valor originais imutados, replay, último item, coleção, texto livre
proibido, fonte falsa/Ayla/irmão/ID/campo/valor inválidos, lote parcialmente
inválido, erro devolvido, CAS concorrente e compatibilidadeV1.

Lint dos três arquivos: saída0. `git diff --check`: saída0. Ampla que já
estava iniciada durante integração concorrente:542/543, única falha no leitor
de história que ainda reintroduzia o grupo original pelo resumo; root assumiu
esse projetor. TypeScript: dois erros fora desta fatia, no diário em integração
do root. A pedido central, não repetir ampla enquanto outras fontes mudam.
Não apresentar esses resultados como checkout global aprovado.

Artefatos: `vitest-retirada-parcial-antes.json`, `vitest-retirada-parcial-depois.json`,
`vitest-retirada-parcial-regressao.json`, `manifesto-retirada-parcial.json`
e `diff-retirada-parcial.patch`, no diretório acima. Hashes em manifesto.

Arquivos: `apps/web/src/lib/kolo-vivo/conhecimento.ts`, `incorporar.ts`, novo
`retirada-item.test.ts`; scripts exclusivos `g02-c2-lista*`, este documento
e outputs. Não foram editados leitores B/root, Core, onboarding ou produção.

**PASSOU COM RESSALVAS — núcleo local.** Integração dos leitores ainda deve
provar exclusão respeitada no dia seguinte/artefatos/canais e isolamento, sem
ressuscitar arrays legados. Casos de fonte agregada em texto livre continuam
fechados para revisão, sem cortar palavras ou inventar nova data do saldo.
G02/C2 continuam abertos e publicação retida; nenhuma ficha PEND editada.
