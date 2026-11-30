# G02 C2 — fechamento técnico da frente C, somente local

23/11/2026. **PASSOU COM RESSALVAS para a entrega local revisável.** Isso
não encerra G02, não aprova produção e não substitui a integração central.
Os itens deste último ciclo foram limitados a sujeito adulto, igualdade
JSONB, recibo do hard-delete e guarda pré-replay já autorizados. Novos riscos
remanescentes são registrados, sem iniciar outra alteração por iniciativa.

## Baselines e correções do último bloco

`baseline-identidade-fronteiras.json` está congelado, SHA256
`26c48bca90a43e15ccb8698a253ee4402c3f7ef0eaadf9e38dad55bccc37dc46`.
Nove diagnósticos executaram funções reais com sessão/banco controlados:

- Nome em “Eu sou Ana” virava nome da criança e idade em “Eu tenho 35 anos”
  virava idade declarada da criança se o extrator errasse o sujeito.
- Objeto de idade semanticamente igual, com ordem de chaves JSONB diferente,
  era tratado como mudança, acrescentando histórico/renovando registro.
- Hard-delete com erro, zero linhas ou ID estrangeiro terminava sem erro.
- Controles de declaração infantil e delete legítimo passavam.
- Um membro inativo era selecionado por `cpMembro` e bloqueado antes de
  qualquer tentativa de insert. Portanto, nessa porta, o índice não era a
  primeira causa do bloqueio.

São diagnósticos verdes de defeitos anteriores, não testes de aceitação.
O script recusa sobrescrever o antes. D produziu também prova independente
de ponta a ponta dos dois casos adultos em
`outputs/ayla-g02-identidade-wa-depois-20261123/antes-guarda-adulto-central.json`.

Na correção central, somente a cláusula autorizada do atributo é analisada.
Sinais explícitos de primeira pessoa (“sou”, “me chamo”, “meu nome é”,
“tenho” etc.) não autorizam atualizar a identidade infantil. Um sujeito
infantil explícito mais próximo, ou o nome já cadastrado antes da idade,
preserva a declaração legítima. O controle “Eu tenho 35 anos, ela tem 18
meses” não é bloqueado por haver fala adulta em outra parte da frase.
A guarda fica no único helper canônico, reutilizado por D; nenhuma guarda
paralela foi adicionada ao adaptador WA. A literalidade da fonte continua
necessária e continua sem equivaler a prova semântica universal.

A comparação de atributos normaliza apenas representação de objetos JSONB
(ordem de chaves e propriedades undefined não serializadas). Arrays seguem
ordenados, valores/natureza/origem não são modificados. Retry com objeto
equivalente não escreve nem altera fonte/data/histórico. Não há dependência
ou store novo.

`removeMembro` preserva a assinatura e o hard-delete existentes, mas confere
erro, quantidade e ID da linha retornada. Erro ou zero linhas lança exceção
antes de revalidar. A UI existente já aguarda a action antes de retirar a
pessoa do estado (`onboarding/wizard.tsx:289`); esse componente foi apenas
lido, sem edição. O controle legítimo confirma a ausência na próxima leitura
em memória; cascatas, RLS e transporte real não foram simulados por essa prova.

## Matriz de portas sob responsabilidade C

| Porta | Correção e evidência executada | Estado e limite |
|---|---|---|
| `conhecimento/fato.ts` → `extrair.ts` | Fonte/citação/natureza/tempo/alvo canônicos, adaptador `.fato` preservado; baselines/fundação/citação parcial anteriores, manifestos separados. | Implementada e testada localmente em entregas anteriores; execução real dos canais é do integrador. |
| `kolo-vivo/incorporar.ts` + `conhecimento.ts` | Um CAS com contribuições/projeções/retiradas, planner no mesmo snapshot, operação idempotente e guarda pré-replay. | Específicos atuais verdes; sem PostgREST/RLS/CAS entre conexões reais. |
| Editor `saveSecaoMembro/Familia` e `decideSugestao/descartarConflito` | Escritor comum, ato explícito, preservação e recibos; entrega anterior do editor/citação parcial. | Local; nova proposta Web delega a helper do root. Decisão/status separados da aplicação podem ser parciais. |
| `onboarding/saveTela1` | Identidade do responsável no mesmo row, DOB omitido preservado; positivo e erro reais no teste final. | Local testado; consulta de duplicação mockada, OTP/envios não exercitados. |
| `onboarding/saveTela2` | ID explícito para atualizar; criação em lote com IDs/fontes; zero linha bloqueia checkpoint. | Positivos de update/insert e negativo executados; limite comercial foi stub controlado, não revalidado. |
| `onboarding/removeMembro` | Hard-delete confirma uma linha do alvo/família; erro/zero/estrangeiro rejeitados. | Quatro casos reais em memória; transporte e cascatas de produção pendentes. |
| `onboarding/saveTela3` | Mesmo planner/CAS familiar, estrutura/nota/envelope preservados, recibo em `composicao`. | Positivo e negativas de patch/envelope executados localmente. |
| `onboarding/saveTela4` | Mesmo planner/CAS por membro; notas/listas/evitar/experimentos preservados; alterações/retiradas próprias com história. | Positivo, erro/alvo, retirada e dia seguinte em memória; integração das entregas posterior é externa. |
| `actions-conversacional` → `cpMembro` | Sessão servidor é passada ao helper; ambiguidade nunca escolhe primeiro; identidade + Perfil confirmados antes do checkpoint. | Helper real exercitado, wrapper lido; duas linhas não são uma transação e erro parcial continua possível. |
| `actions-conversacional` → `cpConcluir` | Faixa virtual aproximada sem DOB inventado; confirmação da conclusão antes dos efeitos existentes. | Persistência/erro exercitados; fluxo completo de trial/envios deliberadamente não executado. |
| `configuracoes/membros/atualizarMembro` | CAS/recibo/proveniência na mesma linha, família/membro/inativo respeitados. | Positivo e zero linha reais executados; UI/browser fora deste pacote. |
| `painel/salvarGeneroMembro` | Fonte do ato autenticado e recibo por atributo. | Positivo e zero linha executados. |
| `configuracoes/conta/salvarPerfilAction` | Nome/apelido na mesma linha com fonte e recibo. | Positivo e erro de escrita executados. Cobrança/conta comercial não alteradas. |
| `identidade/proveniencia.ts` → leitura comum | Fonte por atributo, legado desconhecido, precisão/datas distintas, pergunta/hipótese/Ayla/sujeito adulto protegidos. | Dezesseis testes unitários anteriores + fronteiras atuais; WA/readers são integrados por D/root, não declarados concluídos pelo helper. |

As demais portas de preferências/histórias/adaptações são de B;
Web/diário/WA/leitores globais são do root e D. O inventário consolidado
de escritores de B está em `AYLA-G02-PORTAS-ESCRITA-2026-11-23.md`.
Esta matriz não transforma ownership externo em prova própria e não afirma
que todas as portas possíveis de C2 já foram reconciliadas.

## API atual estável

Não mudou a assinatura pública de actions ou os contratos de identidade
entregues em `AYLA-G02-ONBOARDING-IDENTIDADE-CORRECOES-2026-11-23.md`.
Para WA permanece o builder `atoIdentidadeDeMensagem`, seguido do único
`atualizarIdentidadeMembro`. O recibo continua `aplicado|sem_mudanca` ou
`falhou|conflito`; descrições de idade familiar continuam literais e com
referência original, sem DOB derivado. `lerIdadeIdentidade` e
`formatarIdentidadeParaContexto` são a projeção compartilhável dos canais.

A opção adicional do writer é
`validarEstadoAtual?(snapshotReadonly):void`, documentada e testada em
`AYLA-G02-VALIDACAO-PRE-REPLAY-2026-11-23.md`. B já a consumiu; a reprodução
independente dos mesmos três casos passou após a ligação. Não executar
planner novamente para revalidar um replay.

## Resultados e comando de reprodução

- `vitest-identidade-fronteiras-antes.json`: **9/9 diagnósticos**, saída 0,
  antes congelado. Os defeitos estão descritos acima.
- `vitest-identidade-fronteiras-depois-final.json`: **17/17**, saída 0,
  negativos adultos/JSONB/delete e controles legítimos, incluindo Telas1/2,
  gênero e conta reais. Nenhuma comunicação externa foi disparada.
- `vitest-onboarding-pos-fronteiras.json`: **12/12**, saída 0, reexecução das
  ações/helpers reais do bloco anterior após os últimos hunks.
- `vitest-c2-c-especificos-congelado.json`: **67/67**, saída 0, seis arquivos
  específicos de identidade/ordem/contribuição/writer/replay. Não é suíte
  completa; os 23/26/59 de fotografias anteriores se sobrepõem a esse pacote.
- Lint e typecheck finais ficam no manifesto com a saída efetiva, sem
  converter erros de integração paralela em aprovação.

Na raiz, os dois conjuntos de actions usam configs próprias em
`scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-depois.config.mts`
e `g02-c2-onboarding-depois.config.mts`. Em `apps/web`, os específicos são:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/identidade/proveniencia.test.ts src/lib/kolo-vivo/conhecimento-ordem.test.ts src/lib/kolo-vivo/conhecimento-ordem-controles.test.ts src/lib/kolo-vivo/conhecimento.test.ts src/lib/kolo-vivo/incorporar-conhecimento.test.ts src/lib/kolo-vivo/validacao-pre-replay.test.ts
```

## SQL, compatibilidade e rollback

A migração local `20261123170000_identidade_proveniencia.sql` não foi
alterada neste bloco e não foi aplicada em produção. Depois da entrega
original, o root obteve execução PostgreSQL WASM isolada: **8/8**, artefato
`outputs/ayla-g07-sql-20261123/identidade-sql.json`, incluindo DDL aditiva,
legado preservado, reaplicação, índice por família, CAS e rollback do índice.
Esse resultado é evidência local SQL real, distinta dos mocks anteriores.
Não prova RLS, auth, PostgREST, conexões concorrentes, esquema instalado ou
compatibilidade com migrações comerciais indisponíveis. A migração antiga
0023 faz backfill aproximado de DOB no código; não se inferiu sua instalação
em produção. Legado sem procedência permanece desconhecido por isso também.

O índice só reserva criação inicial conversacional, não limite entre fluxos.
`cpMembro` não filtra ativos: se encontrar inativo, falha seguro antes do
insert. A UX de retomar esse caso é pendência; não foi relaxada a escolha de
alvo nem removido índice. Hard-delete elimina a linha/entrada de índice, sem
provar por isso o comportamento de todos os fluxos de exclusão.

Rollback local dos hunks depende de revisão conjunta com consumidores; não
usar restore amplo. Reverter código antes de eventual rollback de índice;
não apagar colunas/histórico novo sem exportação/revisão. O ensaio SQL foi
somente em memória. Nenhum deploy ou alteração de produção autorizado aqui.

## Pendências que não viraram outra missão

- Prova integrada Web/WA/readers, semântica nas respostas e latência continuam
  com o integrador. A guarda de sujeito explícito não é resolvedor universal
  de português, irmãos citados e correferência; caso ambíguo não ganha prova
  só por citação literal. Não declarar cobertura universal do extrator.
- Formulário antigo no browser não passa a ter versão pública por causa do
  CAS servidor. Identidade e Perfil continuam em duas linhas, com erro parcial
  honesto e retomada; não foram convertidos em transação global.
- Fluxo do membro inativo precisa retomada UX dedicada. Alterar `perfil`
  não inventa diagnóstico formal adicional. Notas acima dos limites de
  contribuição podem falhar de forma segura, não têm capacidade ilimitada.
- Operação principal, status e auditoria separados em sugestões/adaptações
  continuam podendo retornar parcial; não houve promessa de atomicidade.

**Nenhuma ficha PEND criada, alterada ou concluída pela frente C.** Root é
responsável pelos registros oficiais PEND-018/174/194/254 e pelo veredito
global G02. Entrega atual pronta para revisão e testes integrados locais;
simulações/G07/G08 e produção não estão liberados por este relatório sozinho.
