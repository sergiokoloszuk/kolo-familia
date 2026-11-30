# C2 V3 — cinco testes, sem mudança funcional

23/11/2026. Frente C. O build V2 terminou antes da autorização para editar.
Foram alterados **somente cinco arquivos de testes**. Nenhum helper, writer,
reader, Core, configuração, migração ou código funcional foi modificado.
Os corpos completos/hashes da V2 estão em
`outputs/ayla-g07-c2-v3-20261123/c-testes-v2-antes.json`.

**PASSOU COM RESSALVAS para o reteste específico.** Ampla V2 permanece
reprovada e imutável: 4.655 testes, 4.642 passaram, seis falharam e sete
ficaram pendentes. Os 60 testes abaixo não substituem regressão/build V3,
não liberam A/B nem aprovam produção.

## Cinco falhas literais: formato completo versus compacto

A V2 já entregava o DOB legado e seu qualificador, mas cinco casos ainda
exigiam literalmente “Nascimento no cadastro”/“não comprovadas”. O compacto
usa a linha “Nome/nascimento: origem/precisão desconhecidas (data)”.

Não se passou a testar apenas a presença do nome ou aceitar ausência de
dados. As novas asserções exigem o **valor do DOB na mesma linha** de
origem/precisão desconhecidas, aceitando as duas redações equivalentes, e
proíbem idade exata inventada. Os negativos de irmã, gênero inferido, marcos,
perda de conteúdo e identidade do sujeito permanecem.

| Arquivo | Casos da ampla V2 | Garantia atual |
|---|---:|---|
| `contexto-genero.test.ts` | 2 | Nome/DOB/qualificação legada permanecem com e sem gênero; nenhum palpite etário. Outros conteúdos e diferença só da linha do gênero continuam exigidos. |
| `experimental-onboarding.test.ts` | 1 | Data 2018-05-10 e origem/precisão desconhecidas juntas; Daniel não ganha idade exata. |
| `identidade-no-modelo.test.ts` | 1 | Provider controlado recebe nome/DOB do alvo com origem desconhecida; não recebe Perfil da irmã nem idade exata inventada. |
| `perfil-marcos.test.ts` | 1 | DOB legado 2020-03-01 conserva qualificação, nome e interesse; nenhum marco ou idade exata é fabricado. |

## Sexta falha: limite da fixture de continuidade

O positivo de `memoria-continuidade-caminho-real.test.ts` foi reproduzido
**antes** de editar com URL/chaves explicitamente fictícias. Resultado em
`c-memoria-cred-ficticia-antes.json`: um caso selecionado falhou aos
30.011,7 ms; os outros três ficaram fora do filtro. O timeout existente de
30 segundos foi preservado.

O cenário passava `BancoMemoria` para `processInbound`, mas loaders internos
de prompt/vetos usam a fábrica `createServiceRoleClient`. Sem URL, a fábrica
falhava cedo e usava fallback; com credenciais fictícias, construía SDK real
para consultas que não pertenciam ao banco em memória. A fixture não isolava
essa fronteira interna, como já ocorrera nos cenários corrigidos pela frente D.

A correção é só no teste: a fábrica interna é redirecionada ao **mesmo**
`BancoMemoria` do mundo sintético. Os loaders, a orquestração, validação de
fontes persistidas, escritor C2, CAS e releitura continuam reais. Não se
mockou o writer, não se inventou um segundo store e não se alteraram timers.

Cada caso agora conta e exige **zero chamadas fetch**. O positivo também
exige que a fábrica interna tenha sido exercitada; não passa por simplesmente
evitar o caminho relevante. Continuam as asserções de origem/ID/data do fato,
criança certa, irmã preservada, gosto anterior confirmado mais novidade,
erro sem sobrescrita/aprovação e rejeição de retorno sem fato/fonte canônicos.

Após a correção, com as mesmas credenciais fictícias, o positivo passou em
20.076,8 ms. O restante é explicado por dois turnos reais de debounce:
`lote-inbound.ts` possui `JANELA_SILENCIO_MS = 10000`, um por turno. Nenhum
limite foi aumentado e não foi feita medição de latência de produção.

## Resultados finais executados

Em `apps/web`, com URL e duas chaves deliberadamente fictícias no processo:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/memoria-continuidade-caminho-real.test.ts src/lib/ayla/contexto-genero.test.ts src/lib/ayla/experimental-onboarding.test.ts src/lib/ayla/identidade-no-modelo.test.ts src/lib/ayla/perfil-marcos.test.ts --reporter=json --outputFile=../../outputs/ayla-g07-c2-v3-20261123/c-cinco-testes-depois.json
```

**60/60**, saída 0: gênero 16, onboarding 23, identidade no modelo 4,
continuidade 4, marcos 13. ESLint dos cinco: saída 0,
`c-lint-cinco-testes.txt`. TypeScript completo: saída 0,
`c-typecheck-cinco-testes.txt`. `git diff --check`: saída 0.
Nenhuma ampla ou build próprio concorrente foi executado por C nesta etapa.

O manifesto `c-manifesto-testes-v3.json` registra os cinco hashes atuais,
os cinco diffs exatos contra os corpos V2, o antes do timeout e o depois.
Os snapshots e a ampla V2 não foram sobrescritos. O congelamento foi avisado
ao integrador antes da conclusão documental; nenhuma edição de teste/app foi
feita depois desse aviso.

## Veredito e pendências

As cinco comparações eram acoplamento a redação; a sexta era isolamento
incompleto do banco da fixture. A correção mantém e torna explícitas as
garantias, sem mudar o comportamento da Ayla. Dados, banco e modelos usados
são sintéticos/controlados. A prova é de fluxo/configuração do teste,
não de qualidade semântica do modelo, RLS, PostgREST ou produção.

**Próxima fase: regressão/build V3 pelo integrador.** G02/G07, A/B e revisão
humana continuam sujeitos aos gates centrais. Nenhuma PEND foi criada,
editada ou encerrada por C nesta entrega.
