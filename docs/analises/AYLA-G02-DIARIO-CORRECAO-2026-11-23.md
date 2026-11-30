# G02 — correção local da entrada Web pelo Diário

> Entrega histórica de 33 testes, superada pela revisão de origem autenticada
> em `AYLA-G02-DIARIO-MAC-2026-11-23.md`. A simples releitura de um diário app
> **não comprova RAW familiar**; a candidata agora exige certificado MAC e
> confere o recibo canônico no replay. A evidência desta rodada foi preservada.

23/11/2026. Implementação liberada pelo integrador depois da revisão do
baseline de seis reproduções. Produção, env, modelo e rede não foram usados.
O Core v2-r2 permanece preparado, sem nova chamada A/B.

**Veredito desta frente local: PASSOU COM RESSALVAS.** As regressões descritas
foram executadas; G02 não está encerrado. Revisão independente, integração
ampla, prova de banco real e publicação autorizada ainda são etapas distintas.

## Problema e comportamento resultante

A ação podia substituir “ainda não experimentei” por um texto polido, aceitar
update sem linha afetada e tentar gravar para um membro sem conferir vínculo.
As propostas de Perfil recebiam texto e itens ricos do navegador; os dois
consumidores usavam o membro atual do formulário na confirmação e escondiam
falhas posteriores ao diário salvo.

Agora `registrarDia` conserva os campos originais submetidos após trim e
validação; `polir:false` limita a classificação a etiquetas de área. Mesmo
um retorno adversarial de texto limpo não substitui o relato. Membro ativo
da família é conferido antes de qualquer escrita. Texto sem pessoa é
rejeitado; check-in familiar sem texto continua permitido. Possível gatilho
isolado exige relato/contexto antes de escrever, respeitando o CHECK SQL.

Cada insert/update exige erro ausente e ID retornado. Updates são limitados
por família/pessoa; o check-in também pela data. Erro de dedupe não vira
permissão para inserir; campos nulos usam `IS NULL`, e possível gatilho
também entra na comparação para não sobrescrever outra hipótese. O retorno
é `{diarioId:string|null}`; somente o recibo real autoriza pedir a proposta.

## Fonte → proposta → aprovação → contexto seguinte

1. `proporKoloVivoDoDiario` recebe apenas pessoa e ID do diário. O servidor
   relê membro ativo e diário da mesma família/pessoa, com origem app e data
   de criação válida. Diários de origem Ayla não são reatribuídos à família.
2. A fonte `diarios:<uuid>` usa os campos persistidos, papel família e `em`
   igual à criação. A extração existente recebe `modo:"estrito"`,
   `entradaNormalizada` e `fontes`; não foi criado extrator nem chamada nova.
   Possível gatilho é rotulado e qualquer contribuição citando esse campo
   recebe hipótese/incerta, inclusive se a citação omitir o rótulo.
3. Os itens canônicos com fonte são preparados na fila existente por
   `registrarPropostasWeb`, via web_diario e referência ao diário. O cliente
   recebe só grupo/IDs e projeção campo/texto para revisão individual.
4. A confirmação aceita apenas diário/pessoa/grupo/IDs. Relê fonte e fila;
   confere alvo, origem, grupo, destino, conteúdo, fonte, citação e adaptação
   de todo o lote antes da primeira escrita de Perfil. Metadata ou itens
   ricos enviados pelo browser são rejeitados pelo schema estrito.
5. `aplicarContribuicoesNoMembro` usa a API canônica de quatro argumentos;
   operação estável por proposta conserva idempotência. Só marca a fila após
   recibo da escrita. Se essa marca falha depois do Perfil, a resposta
   informa a parcialidade e o replay conclui sem duplicar contribuição.
6. O teste chama o leitor real `montarKoloVivoResumo` depois da gravação:
   trens chega ao contexto da Mila fictícia e não ao da irmã Luna. Isso
   comprova esse leitor em memória; não é teste do modelo ou de produção.

## Dois consumidores

`diario-form.tsx` e `registro-rapido.tsx` guardam pessoa/diário/grupo da
proposta e enviam IDs selecionados, sem reconstruir fatos no navegador.
Falha de proposta/confirmacão tem estado próprio e não cancela o recibo do
diário já salvo. Nenhum erro anuncia atualização de Perfil. Exceções de
transporte também geram mensagem verificável.

Trocar pessoa durante uma gravação do formulário invalida a continuação
visual anterior. O rápido remonta estado por chave da pessoa e invalida
callbacks ao desmontar. Registrar outro fica desabilitado durante as ações
pendentes. “Agora não” não transforma recomendação em recusa clínica nem
aplica contribuição.

## Validação executada

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-diario-correcao.config.mts --reporter=json --outputFile=outputs/ayla-g02-diario-correcao-20261123/vitest.json
node node_modules/typescript/bin/tsc -p apps/web/tsconfig.json --noEmit --incremental false
```

**33/33 testes, zero falhas:** 17 de ações/helpers reais com banco/modelos
controlados; 16 dos dois componentes reais com hooks/actions controlados.
Os seis casos originais viraram regressões positivas, preservando a saída
anterior em `outputs/ayla-g02-diario-baseline-20261123/`. Os novos casos
cobrem fontes estritas, origem/data/alvo, IDs adulterados/duplicados,
metadata/rich payload, fonte alterada, replay após falha de fila,
hipótese de gatilho, próximo leitor e estados dos dois consumidores.

O teste de UI executa árvore/callbacks e transições com hooks controlados;
**não é DOM, React renderer de integração nem navegador**. O banco em
memória não exerce RLS, FK, CHECK, transações ou concorrência do Postgres.
O default updated_at é simulado no caso de replay, sem alegar validar seu
trigger real. O CHECK dos diários foi conferido no SQL antes de aceitar o
caso de gatilho isolado. Tipos, lint dos quatro arquivos e diff-check têm
seus resultados finais registrados em `validacao.json` desta saída.

## Limites e passagem

Não há atomicidade entre check-in e diário, nem entre todo um lote de
propostas. Uma falha depois de uma escrita pode deixar progresso parcial;
o fluxo comunica erro e o retry usa dedupe/operação estável. A janela
lookup/insert em concorrência real não foi encerrada por testes em memória.

Diários históricos que já sofreram polimento não possuem flag RAW nem a
fala original recuperável no schema examinado. Reler esse ID comprova o
registro persistido, **não reconstrói o texto original perdido**. A preservação
RAW foi comprovada para novas gravações deste candidato. Não houve migração
silenciosa nem nova coluna/tabela para fingir resolver o legado.

| Critério | Estado |
|---|---|
| Confirmado em produção | Nada novo; nenhum acesso ou mudança nesta frente |
| Somente desenvolvimento | Correção dos quatro arquivos, 33 regressões e leitor seguinte em memória |
| Pendente | Revisão central/independente, regressão integrada, RLS/concorrência/legado, provas operacionais e revisão da candidata |
| Próxima fase liberada | Revisão e integração local; publicação não liberada |

## Arquivos e responsabilidade

Funcionais exclusivos desta frente: `app/(app)/registrar/diario/actions.ts`,
`diario-form.tsx`, `registro-rapido.tsx` e novo
`lib/kolo-vivo/confirmar-diario.ts`. Sem edição dos helpers canônicos C,
`propostas-web.ts` do integrador, Core, recuperador, landing ou fluxo comercial.

Artefatos: scripts `g02-diario-correcao.config.mts`,
`g02-diario-correcao.test.mts`, `g02-diario-correcao-ui.test.mts`;
saída `outputs/ayla-g02-diario-correcao-20261123/`, com fontes anteriores,
diagnóstico de execução/hashes, resultados e validação. Nenhuma ficha
PEND foi criada, alterada ou baixada por esta frente: o integrador deve
reconciliar os achados em G02/PEND-254 e nas pendências pertinentes.
