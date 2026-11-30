# G02 C2 — onboarding e identidade: baseline e proposta

23/11/2026. **INVESTIGAR/PROPOR, sem edição funcional.** Escopo exclusivo
informado pelo integrador: seis arquivos indicados na seção 7. Fluxos públicos,
OTP, aceites, cobrança, trial e envios ficam fora da correção proposta.

**Veredito: PASSOU COM RESSALVAS para investigação e proposta.** Dez
diagnósticos/controles locais executados. Há perdas reproduzidas e uma
insuficiência de atomicidade entre tabelas. Não há prova de incidência em
produção nem autorização implícita para migrar banco ou mudar UX.

## 1. Regras, limites e fontes

Consultados os protocolos de engenharia e feature, as fichas atuais
PEND-018/091/194/254, o inventário independente
`AYLA-G02-PORTAS-ESCRITA-2026-11-23.md`, os seis arquivos originais, tabelas,
triggers/RLS/migrações e o núcleo C2 congelado. A fonte oficial das pendências
continua sendo `docs/PENDENCIAS.md`; nenhuma ficha foi editada nesta frente.

As actions/helpers são reais; auth e banco são controlados. `fetch` falha se
usado; Stripe, WhatsApp e os três efeitos da conclusão têm bloqueios/spies.
Nenhuma conta real, rede, ambiente ou produção foi consultada. A execução de
`cpConcluir` para diagnosticar persistência foi interrompida por erro forçado
em `family_accounts`, **antes** de trial/boas-vindas/notificação: spies zero.

O BancoMemoria não implementa PK default do PostgREST em upsert sem
`onConflict`. A fixture adapta explicitamente as PKs `family_account_id`
de `family_profiles` e `perfil_vivo_familia`, comprovadas na migração 0001.
Isso não altera o app ou o harness compartilhado. A primeira rodada 8/10 e
seu artefato foram preservados; com a fixture fiel às PKs, 10/10 passaram.

## 2. Baseline executado e congelado

Comando, na raiz:

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-c2-onboarding.config.mts --reporter=json --outputFile=outputs/g02-c2-20261123/vitest-onboarding-antes.json
```

Resultado: **saída 0, 10/10 diagnósticos/controles**. Verde comprova os
comportamentos abaixo, não aprovação do onboarding. Antes/depois e hashes
das seis fontes em `outputs/g02-c2-20261123/baseline-onboarding.json`, SHA256
`6b44ada0cd58f0492e870a3ecf81d2cbebdb79ba2d3965a9eec52b2663aaac84`.
O script recusa sobrescrita do antes.

| Caso real executado | Resultado observado | Interpretação e limite |
|---|---|---|
| `cpMembro` reenvia dados | Apaga envelope de `como_e`, `essencial` anterior, preferências auxiliares e detalhe de comunicação | Upsert recebe objetos reinicializados; não é falha do leitor/modelo |
| `cpMembro` recebe erro devolvido no upsert do Perfil | Nome muda, Perfil não muda, etapa avança e retorno `ok:true` | Falha de salvamento e estado parcial em duas tabelas; catch não trata `error` devolvido |
| `cpMembro` recebe dados coincidentes com segundo de dois membros | Primeiro membro é renomeado com os dados do segundo | A função escolhe mais antigo e não recebe targetID; demonstra ambiguidade da API, não intenção real de família |
| `saveTela4` reenvia formulário | Objetos `como_e`, `essencial`, extras são substituídos; perdem envelope, evitar/experimentos | Campos fora do formulário são destruídos mesmo com escrita sem erro |
| `saveTela3` atualiza composição | Objeto anterior/metadados somem; rotina de outra coluna permanece | Preservar colunas não preserva o conteúdo dentro do domínio tocado |
| `atualizarMembro` usa ID inexistente | Zero linhas alteradas, retorno `ok:true` | Confere erro, não recibo de linha |
| `salvarGeneroMembro` usa ID inexistente | Zero linhas alteradas, retorno `ok:true` | Mesmo defeito de recibo |
| Controle: formulário com membro existente e conta com erro devolvido | Data correta é salva no membro; conta retorna erro | Comportamentos legítimos que devem sobreviver à correção |
| `saveTela2` usa ID inexistente | Não altera membro, mas avança etapa | Update filtrado não comprova target encontrado |
| `cpConcluir` recebe só faixa 26–35, com nascimento anterior 15/04/1993 | Grava 23/11/1996, depois retorna falha de conclusão | Faixa vira dia/mês exatos não informados e sobrescreve dado anterior; nenhum envio foi alcançado |

## 3. Causas e distinções necessárias

### Onboarding não é um snapshot de todo o conhecimento

`saveTela3/4` e `cpMembro` montam objetos a partir do formulário e os gravam
como se fossem o domínio completo. O reenvio traz dados iniciais; não contém
interesses aprendidos depois, estratégias/evitar ou contribuições C2. O banco
não tem como recuperar esses dados omitidos por um upsert que os substitui.

`cpMembro` usa service-role após resolver família na sessão. Pertencer à
família não identifica **qual** membro deve ser corrigido. `order+limit(1)`
não é idempotência de alvo quando existem dois filhos. Sem target explícito
ou checkpoint já vinculado, a seleção é incerta. Não resolver pelo LLM,
semelhança de nome ou posição mais antiga.

### Identidade tem autoridade em colunas existentes

Nome/nascimento/gênero/perfil são escritos em `membros_atipicos`; nome/apelido/
nascimento do responsável em `family_profiles`. Os contextos usam essas
colunas. Guardar outro nome numa seção textual do Perfil não atualiza essa
autoridade. Não criar um segundo cadastro de identidade para contornar o bug.

As tabelas possuem `updated_at` com trigger (migração 0001). Isso permite CAS
por linha e retorno da escrita, mas não dá data/origem individual de nome,
nascimento ou gênero. Editar nome não pode renovar nascimento. `error:null`
sem linha também não prova que o target existia ou foi atualizado.

`faixaParaDataAprox` escolhe uma idade média e conserva dia/mês de hoje.
`cpConcluir` grava isso como `data_nascimento_mae`. A migração 0023 também fez
backfill aproximado dos campos antigos de idade. Logo **presença de DOB no
legado não comprova data exata fornecida pela pessoa**. Não apagar todas as
datas antigas nem declarar todas confirmadas; origem/precisão continuam
desconhecidas onde não houver evidência.

## 4. Reuso existente e insuficiências demonstradas

| Recurso | Reuso concreto | O que não resolve |
|---|---|---|
| `kolo-vivo/incorporar.ts` | Único mutador com leitura, plano no snapshot, CAS, fonte/alvo e recibo | Hoje altera uma linha de Perfil; não inclui colunas de outra tabela numa transação |
| `kolo-vivo/interesses.ts::planejarEdicaoPreferencias` (B) | Delta por item/coleção, legado desconhecido, retirada rastreável e arrays derivados | Precisa preservar as outras três listas quando onboarding edita só temas; não reinicializar listas ausentes |
| `conhecimento.ts` | Envelope V1, fonte/certeza/natureza/datas, ID, histórico/recibo/replay | Não atribui automaticamente fonte a colunas de identidade |
| `updated_at` de membros/família/Perfil | CAS e captura de linha retornada | CAS em duas linhas sequenciais não é atomicidade entre elas |
| `onboarding_rascunho` | Retomada, não fonte factual; conservar propósito | Não é ID canônico do filho nem ledger confiável de confirmação; some ao concluir |
| Sugestões/auditoria existentes | Podem registrar revisão secundária com formato explícito | Não devem virar segunda autoridade da identidade ou mudar contagens/aprovações sem rever consumidores |

Busca nas migrações por funções SQL/RPC, identidade, checkpoint e mutações
das tabelas não encontrou função que reúna identidade+Perfil+checkpoint.
Existem funções de trial, consentimentos, aprofundamento e reivindicações,
com regras próprias. Reutilizá-las para identidade mistura escopo comercial
e não fornece a transação necessária. Migrações são evidência de código,
não prova das funções instaladas em produção.

O patch estruturado C2 atual cobre `como_e.interesses` e preferências. **Não
cobre** `composicao.irmaos/quem_mora`, `essencial.conquista_inicial` nem
`desafios_onboarding`. Para preservar esses campos sem segundo writer, é
preciso aprovar extensão de whitelist específica no núcleo, ou representar
sua projeção a partir das contribuições existentes e atualizar leitores.
Não preencher essa lacuna com um upsert externo após o CAS.

## 5. Proposta mínima antes de alteração funcional

### Fatia A — guardas e preservação, sem mudar APIs/UX públicas

1. Conferir erro e linha nos writes de membro/gênero/perfil do responsável;
   update com target ausente não vira sucesso. Conferir também releituras de
   lista e avanço de checkpoint. A assinatura/resultados públicos permanecem.
2. `cpMembro`: consultar erro/cardinalidade, não escolher primeiro com dois
   filhos. Com zero, criar conforme limite atual e exigir ID retornado; com
   um, conferir vínculo+versão e reaplicar de modo seguro; com mais de um,
   falhar sem escrever até existir referente inequívoco. Resolver target por
   checkpoint persistido é alternativa a revisar, sem novo parâmetro/UI agora.
3. Reenviar onboarding deve atualizar apenas suas contribuições e projeções,
   preservando aprendizado de outras portas, origem/datas e coleções.
   Reutilizar o planejador de B no snapshot do CAS. Para só temas, montar as
   quatro listas com os valores atuais de mídia/materiais/músicas; ausência
   de campo no formulário não significa limpar esse campo.
4. Fonte é ação de onboarding autenticada, por membro, IDs de operação
   estáveis por intenção/retry. Itens inalterados preservam datas. “Quero
   conversar sobre sono” é seleção de tema; não inventa um problema clínico.
   Conquista sem suporte não vira resultado de estratégia. Novas declarações
   iniciais têm natureza conservada, não confirmação por data da seção.
5. Desafios/composição/conquista/rotina precisam diff por origem, não edição
   do domínio inteiro. Retirar só unidades de onboarding substituídas, com
   IDs e fonte do ato, preservando fatos independentes. Legado desconhecido
   não ganha precisão/autoria retroativa.
6. `cpConcluir`: restringir eventual correção à persistência do responsável.
   Não gravar DOB exata derivada de faixa nem sobrescrever DOB existente com
   ela. Faixa deve permanecer faixa com fonte/precisão explícitas, se houver
   destino aprovado; sem destino, não inventar coluna ou usar diagnóstico.
   Blocos de OTP/aceite/horário/trial/envio/notificação ficam intocados.

Essa fatia pode produzir comportamento mais seguro e retorno honesto, mas
**não será declarada identidade+metadados atômicos** com duas chamadas.

### Fatia B — decisão de atomicidade da identidade, ainda não autorizada

Se for obrigatório atualizar valor canônico e sua fonte por atributo como
um único commit, a infraestrutura atual é insuficiente. Há duas alternativas
coerentes para revisão, sem nova biblioteca ou tabela de identidade:

| Alternativa | Benefício | Custo/limitação |
|---|---|---|
| Metadados por atributo na própria linha canônica (`membros_atipicos`/`family_profiles`), via nova coluna JSON versionada | Colunas+metadados persistem no mesmo update/CAS/retorno; sem RPC de negócio ou consulta serial adicional | Exige migração de duas colunas e adaptação dos selects; não pode também manter Perfil como segunda autoridade da identidade |
| Transação/RPC nas tabelas existentes para colunas de identidade + metadados no Perfil, com payload calculado pelo reducer único | Mantém a direção de contribuições nos domínios de Perfil; tudo ou nada com versões das duas linhas | Exige função SQL/permissões/teste Postgres; não duplicar reducer em SQL. Não há RPC existente adequada |

Preferência técnica **se identidade continuar em colunas**: co-localizar sua
proveniência na mesma linha. É a menor fronteira atômica, com leitura já
existente do membro/responsável. Contudo, se o integrador exigir autoridade
dos metadados exclusivamente no Perfil existente, a segunda alternativa é a
compatível; duas chamadas Supabase não a substituem. **Nenhuma alternativa
foi implementada ou aplicada**, e ambas precisam revisão de arquitetura,
gates, migração e rollback antes de autorização.

Metadata mínima por atributo: revisão/ID, valor anterior/atual, fonte do ato
servidor, registrado em, confirmado em somente quando explícito e precisão
da informação (exata/aproximada/desconhecida). Nascimento aproximado não é
convertido em aniversário; idade pode ser faixa ou referência temporal sem
dia/mês inventado. Nome/gênero/perfil não renovam nascimento nem interesses.

O checkpoint do onboarding é uma terceira linha. Só avança depois de escrita
útil comprovada; se seu avanço falhar, retornar erro honesto e retry idempotente.
Não é necessário tornar envio/trial/conclusão comercial parte da transação
de memória. Se o produto exigir identidade+Perfil+checkpoint indivisíveis,
esse requisito deve ser explícito na função transacional, não presumido.

## 6. Aceitação antes de fechar qualquer fatia

- Reproduzir os dez casos atuais como aceitação oposta, mantendo o antes.
- Reenvio idêntico e correção parcial mantêm fonte/data dos interesses
  inalterados; duas listas com mesmo valor mantêm seus IDs/coleções.
- Volta ao cadastro após aprendizado na conversa não apaga envelope, evitar,
  experimento, informação sensorial, texto ou estratégia de outra origem.
- Dois filhos nunca usam a seleção “primeiro”; sem alvo seguro, zero writes.
- Erro, zero linhas, versão alterada e retorno ausente não avançam checkpoint
  nem anunciam “salvo”. Insert concorrente/retry não duplica membro.
- Alterar nome/gênero não altera nascimento; data exata digitada sobrevive.
  Faixa e idade aproximada não criam DOB exata. Legado aproximado não é
  declarado confirmado sem evidência.
- Falha entre identidade e metadata demonstra atomicidade/limite real da
  alternativa escolhida. Não simular transação apenas com BancoMemoria.
- Fonte/alvo por atributo e dado útil reaparecem no pedido efetivo ao modelo
  Web/WhatsApp no dia seguinte. Leitores são integração do root.
- Suites de marcos/jornada continuam sem PII e sem alterar OTP, aceite,
  cobrança, trial ou efeitos finais. Todos os envios bloqueados na bancada.
- Medir consultas/volume/latência de save e turno seguinte; nenhuma chamada
  ao modelo é necessária para salvar dados explícitos de formulário.

## 7. Arquivos exatos e decisão de liberação

Arquivos funcionais **somente lidos**, sem diff nesta investigação:

- `apps/web/src/app/onboarding/actions.ts`;
- `apps/web/src/app/onboarding/actions-conversacional.ts`;
- `apps/web/src/lib/onboarding/salvar-conversacional.ts`;
- `apps/web/src/app/(app)/configuracoes/membros/actions.ts`;
- `apps/web/src/app/(app)/painel/genero-actions.ts`;
- `apps/web/src/app/(app)/configuracoes/conta/actions.ts`.

Proposta de alteração: essas portas e testes exclusivos; eventualmente um
adaptador puro `lib/onboarding/plano-perfil.ts` que reutilize os planejadores
existentes, sem nova persistência. Extensão do mutador/whitelist e qualquer
RPC/coluna exigem liberação separada do root e coordenação com B. Não tocar
landing/comercial, Stripe, OTP/aceites ou blocos de envios.

Novos artefatos exclusivos: este documento; dois scripts de baseline
`g02-c2-onboarding.config.mts`/`g02-c2-onboarding-baseline.test.mts`; baseline,
relatório Vitest e primeira rodada de fixture preservados no diretório de
outputs. Manifesto de fontes e hashes é entregue junto da proposta.

Próxima fase: revisão central da Fatia A e da escolha de atomicidade. **Ainda
não liberada implementação funcional desta frente.** G02/Web e multicanal
continuam abertos; nenhuma baixa operacional, migração ou publicação.

## 8. Adendo de liberação local, posterior ao baseline

O integrador liberou Fatia A e escolheu B1: proveniência por atributo na
mesma linha de `membros_atipicos`/`family_profiles`, sem fonte duplicada no
Perfil e sem RPC. Autorizou migração **somente local**
`20261123170000_identidade_proveniencia.sql`, colunas JSON aditivas e índice
parcial de idempotência exclusivo da criação conversacional após corrida
reproduzida em baseline separado. Nenhuma aplicação de banco foi autorizada.

Condições: seis APIs públicas e jornada mantidas, source do ato autenticado,
CAS/linha retornada, apenas atributos alterados ganham origem nova, legado
sem origem continua desconhecido, faixa não vira DOB, múltiplos membros não
selecionam primeiro; OTP/aceite/trial/envios/Stripe permanecem intocados.
Testes SQL em memória/tipagem não equivalem a execução Postgres. Psql/Docker
e PGlite/pg-mem não foram encontrados na sondagem local; execução SQL real
permanece pendente, sem instalar ou acessar produção para contornar isso.

Os oito invariantes enviados pelo integrador serão a matriz dos negativos:
alvo sem ambiguidade; idade aproximada sem aniversário inventado; autoria
Ayla preservada; proteção de informação confirmada; recibo de escrita;
origem/natureza/precisão/datas; leitura posterior de exclusão/correção;
isolamento entre membros. Isso autoriza trabalho local, não fechamento G02,
produção, mudança de canal comercial ou migração aplicada.
