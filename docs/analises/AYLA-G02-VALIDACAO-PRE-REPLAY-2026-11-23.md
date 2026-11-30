# G02 — validação do estado antes de replay

23/11/2026. Extensão local mínima autorizada pelo integrador. Não houve
rede, env, produção, alteração de identidade/onboarding ou edição de PEND.
O consumidor de adaptações pertence à frente B; esta frente altera somente
`lib/kolo-vivo/conhecimento.ts`, `incorporar.ts` e teste próprio relacionado.

## Antes e causa

A contraprova de B foi executada com funções reais e banco em memória antes
de editar: aplicar adaptação com falha de status, descartar também com falha
de status, repetir aplicar. O Perfil tinha uma contribuição retirada, mas o
recibo da aplicação anterior fazia o writer retornar antes do planner, local
onde estava a guarda de recusa. O consumidor podia então marcar a adaptação
como aplicada, apesar de a contribuição continuar retirada.

Comando em `apps/web`:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/regras/adaptacoes-conhecimento.test.ts -t "aceite não reabre recusa|status falho é parcial|aceite registra hipótese" --reporter=json --outputFile=../../outputs/g02-c2-20261123/vitest-validacao-pre-replay-antes.json
```

Resultado anterior: saída **1**, três casos executados, **dois controles
passaram e uma contraprova falhou**. Outros testes ficaram ignorados pelo
filtro. `baseline-validacao-pre-replay.json` conserva hashes dos quatro
módulos envolvidos e as saídas. O artefato original de B não foi sobrescrito.

## Contrato implementado

```ts
type ContextoEscritaConhecimento = {
  // Campos existentes preservados.
  validarEstadoAtual?: (perfil: Readonly<Record<string, unknown>>) => void;
};
```

O chamador servidor pode fornecer uma guarda síncrona, pura, que retorna
`void` ou lança um erro. Depois da leitura com escopo, erro e versão CAS
conferidos, o writer valida o envelope do recibo e entrega à guarda um clone
profundamente congelado. Isso ocorre **antes** de consultar o recibo para
retornar idempotência e antes do planner. Falha produz recibo `falhou`; não
executa planner, callback de patch ou escrita. A guarda não recebe uma API de
escrita nem seu retorno pode compor o payload. Retorno de objeto/Promise é
recusado; rejeição de callback async inválido é consumida para evitar exceção
órfã depois do erro honesto.

O planner continua calculando a mutação apenas uma vez. Retry permitido roda
novamente a guarda sobre estado relido e retorna sem executar planner nem
escrever. Não há query adicional ou segundo CAS. Sem a nova opção, permanece
o contrato existente de idempotência. Validação isolada também pode conferir
estado sem gerar recibo ou contribuição. Família usa o próprio envelope de
`composicao`; não surge domínio fictício de criança.

O tipo `Readonly` externo é complementado por congelamento profundo em
runtime; não é sandbox para closures arbitrárias. Os callbacks são funções
internas revisadas do servidor. Guardar regras de negócio somente no planner
continua sendo inadequado quando essas regras devem valer também em replay.

## Verificação do núcleo

`validacao-pre-replay.test.ts`: oito casos novos executados, incluindo recusa
depois de aplicação, replay sem callback como controle de compatibilidade,
replay permitido com contagem de reads/planner, falha anterior ao planner,
mutação do snapshot, payload/async inválidos, leitura/versão/alvo inválidos,
validação sem mutação e contexto familiar. O agrupamento de negativos está
dentro dos oito casos, sem contá-los como testes adicionais.

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/kolo-vivo/validacao-pre-replay.test.ts src/lib/kolo-vivo/incorporar-conhecimento.test.ts --reporter=json --outputFile=../../outputs/g02-c2-20261123/vitest-validacao-pre-replay-core-final.json
```

Resultado: **26/26**, saída 0 (oito novos e dezoito do writer). O teste de
replay permitido comprova dois reads e um update no conjunto inicial+retry;
planner uma vez, validação duas vezes, sem renovar conteúdo/datas no retry.
ESLint dos três arquivos específicos: saída 0. Depois de B ligar o consumidor,
o mesmo comando filtrado do baseline foi repetido com output próprio
`vitest-validacao-pre-replay-integrado.json`: **3/3**, saída 0, 36 testes não
selecionados. A frente C não editou os módulos de B.

TypeScript da fotografia paralela saiu 2, com sete erros em
`orchestrator.ts`/`rules.ts` sobre a nova união `ConsultaCriancaPendente`.
Saída preservada em `typescript-validacao-pre-replay.txt`; esses módulos são
de outras frentes e não foram alterados nesta entrega. Não há suíte ampla ou
prova de produção nesta extensão. A evidência posterior de SQL obtida pelo
root é distinta do teste do callback e não resolve esses erros de compilação.

## Integração, rollback e estado

A API foi comunicada a B para mover/reutilizar sua guarda de recusa no novo
callback. O teste real de adaptação só ficará verde depois dessa ligação;
o núcleo sozinho não corrige um consumidor que não passou a guarda. Os
resultados posteriores devem ser lidos separadamente do antes congelado.

Rollback local: retirar apenas os hunks do callback e seu consumidor depois
de revisão conjunta, mantendo a fundação e demais correções anteriores. Sem
migração, store, query ou mudança em produção. A entrega prévia de identidade
e onboarding permanece congelada; o manifesto posterior confere seus hashes.

**Veredito: PASSOU COM RESSALVAS para o núcleo local.** G02/C2 continuam
abertos para integração, testes dos canais, simulações e produção. Nenhuma
pendência foi baixada por teste local; encaminhamentos ao integrador sob
PEND-018/194/254.
