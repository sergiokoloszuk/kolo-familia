# G02 — onboarding e identidade, correção local revisável

23/11/2026. Frente C. **PASSOU COM RESSALVAS**, apenas neste bloco local.
G02 não está fechado. Nenhuma migração aplicada, produção consultada ou
publicada, rede utilizada, família real utilizada ou envio disparado.

## Baseline preservado e causa

O documento `AYLA-G02-ONBOARDING-IDENTIDADE-PROPOSTA-2026-11-23.md`
preserva a investigação anterior, seus dez casos e a autorização local.
`outputs/g02-c2-20261123/baseline-onboarding.json` permanece imutável,
SHA256 `6b44ada0cd58f0492e870a3ecf81d2cbebdb79ba2d3965a9eec52b2663aaac84`.
A corrida de criação conversacional está separada em
`baseline-onboarding-criacao.json`; banco em memória não prova o índice SQL.

As causas eram caminhos diretos de upsert que reinicializavam JSON do Perfil,
seleção do primeiro membro sem resolver ambiguidade, falta de conferência de
linha/erro e data de nascimento fabricada pela média de uma faixa etária.
`updated_at` da linha não fornecia origem ou data por atributo. Atualizar
identidade e Perfil em dois awaits também não é uma transação.

## Implementação e fronteira da autoridade

`lib/identidade/proveniencia.ts` mantém o valor físico em sua própria linha
canônica (`membros_atipicos` ou `family_profiles`). `identidade_proveniencia`
é metadado aditivo versionado por atributo nessa **mesma linha**, atualizado
com o valor no mesmo CAS. Não há segunda cópia canônica de nome/DOB no Perfil.
Cada atributo alterado recebe natureza, certeza, precisão, fonte do servidor,
alvo, datas de fonte/registro/confirmação e histórico. Atributos inalterados
conservam suas datas/origens. Legado vazio continua desconhecido; não há
backfill de autoria. Versão futura bloqueia escrita e preserva coluna útil
na leitura, qualificada como desconhecida.

O ato autenticado vem da sessão já resolvida no servidor. Criação gera UUID
servidor antes do insert, permitindo fonte com alvo completo na mesma linha.
WA exige `FonteFato` previamente relida/verificada pelo chamador; o builder
valida papel, família, membro, data e cláusula citada por atributo. Não assume
que o proprietário da conta foi o autor da mensagem. Nome físico exige
declaração literal afirmada. Idade declarada conserva exatamente o trecho
citado e a data real da mensagem, em vez de uma descrição livre do modelo.

`idade_declarada` e `faixa_etaria` são atributos virtuais do próprio envelope
de identidade, sempre aproximados, sem coluna DOB/idade fabricada. Leitura
comum `lerIdadeIdentidade` só calcula anos completos quando o DOB tem
proveniência de relato afirmado e precisão exata. DOB legado não desaparece;
é mostrado como cadastro de origem/precisão desconhecidas. Nome/DOB divergentes
do metadado não ganham autenticação por metadado antigo.

`cpMembro` não escolhe automaticamente uma pessoa em família com dois membros.
Identidade ativa é conferida antes de mudar Perfil. Atualizações e criação
conferem erro e registro retornado; falhas não avançam checkpoint. O insert em
lote do wizard foi mantido em lote, com IDs/quantidade retornados conferidos.

Telas 3/4 e `cpMembro` agora reutilizam o único planner/CAS do Perfil. O
snapshot, contribuições, retiradas e projeções usam a mesma leitura e escrita.
JSON anterior, envelope, outras listas, notas, evitar e experimentos são
preservados. Reenvio do cadastro só retira suas próprias declarações
anteriores, com histórico; não apaga fatos aprendidos por outras portas.
Itens inalterados não ganham fonte/data nova no dia seguinte. Selecionar tema
de desafio gera sugestão/tema para explorar, não comprovação clínica nem
tentativa de estratégia. Texto livre é qualificado também pela cláusula da
fonte; hipótese não vira relato só porque foi digitada em formulário.

Whitelist estruturada foi estendida apenas para `essencial.conquista_inicial`,
`desafios_onboarding` e campos existentes de `composicao` (moradores/irmãos).
Metadados/envelopes e alvos continuam proibidos no patch. O planner familiar
usa recibo no envelope de `composicao`, sem inventar `como_e` familiar.
Declarações estruturadas são acompanhadas por contribuições ancoradas; recibo
técnico por si só não significa fato confirmado. Completude não regride o
conteúdo preservado por reenvio parcial do cadastro.

As seis actions públicas mantêm entradas/retornos. O resolvedor conversacional
passa o usuário autenticado apenas ao helper interno. OTP, aceites, cobrança,
trial, mensagens, admin e UI não foram redesenhados. O bloco posterior de
trial/envios de `cpConcluir` foi preservado; os testes forçam erro antes dele
e verificam spies zerados.

## API de identidade congelada para integração

```ts
atoIdentidadeAutenticado(usuarioId, via, correcaoExplicita?)
atoIdentidadeDeMensagem(fonte, alvo, { nome?, idade_declarada? }, instante, operacaoId)
atualizarIdentidadeMembro(db, familyId, membroId, patch, ato)
criarIdentidadeMembro(db, familyId, patch, ato, criacaoChave?)
criarIdentidadesMembros(db, familyId, patches, ato)
salvarIdentidadeResponsavel(db, familyId, patch, ato)
lerAtributoIdentidade(row, campo)
lerIdadeIdentidade(row, { responsavel?, agora? })
formatarIdentidadeParaContexto(row, { responsavel?, agora? })
avancarCheckpointPersistido(db, familyId, etapa)
```

Recibo normal: `aplicado|sem_mudanca` com linha/atributos; falha:
`falhou|conflito` com erro. O lote retorna linhas. `idade_declarada` recebe
`{descricaoOriginal, valor?, unidade?:"meses"|"anos", referencia_em}`.
Números/unidade opcionais não autorizam DOB nem idade exata atual; leitura
para contexto usa a descrição literal e sua referência/qualificação.
Correção explícita de formulário autenticado tem intenção própria; inferência
ou mensagem familiar antiga não recebe essa autorização por default.

## Matriz dos oito invariantes e negativos

| Invariante | Prova local efetivamente executada |
|---|---|
| 1. Alvo sem ambiguidade | Dois membros em `cpMembro`: falha antes de escrever; primeiro não é escolhido. |
| 2. Aproximação sem DOB inventado | Faixa 26–35 conserva DOB anterior; aproximação como DOB é rejeitada; “vai fazer cinco” fica literal, sem anos exatos. |
| 3. Ayla não vira família | Fonte Ayla não substitui nome físico; virtual fica leitura incerta. Atribuição “A Ayla disse” e pergunta não autorizam nome. |
| 4. Menor confiança não sobrescreve | Identidade fraca/antiga rejeitada; reducer Perfil tem três negativos centrais intactos e quatro controles de data/projeção/manual. |
| 5. Recibo antes de sucesso | Erro, ID inexistente e CAS perdido não retornam salvo; Perfil falho impede checkpoint; conclusão sem recibo impede envios. |
| 6. Origem/natureza/precisão/datas | Fonte por atributo/membro; relato WA usa data do row, não hora de escrita; retry/dia seguinte não renova itens. |
| 7. Exclusão/correção relidas | Apelido removido tem estado removido; correção de nome relida; retirada de interesse/nota mantém histórico e sai da projeção vigente. |
| 8. Isolamento | Irmão preservado, família errada rejeitada, fonte WA com outro membro rejeitada, inativo bloqueado. |

Não são provas de incidência ou inexistência universal de falhas de produção.
Corpo de conversas reais não foi persistido em log. Fixtures são sintéticas.

## Proteção de ordem no reducer compartilhado

O integrador congelou três falhas reais do reducer antes da correção:
`conhecimento-ordem-antes.json`. O teste central
`lib/kolo-vivo/conhecimento-ordem.test.ts` não foi editado por esta frente.

Reescrita automática só substitui relato vigente quando a nova fonte familiar
é atual, afirmada e tem data válida não futura, igual ou posterior às fontes
atuais conhecidas. Unidade antiga/histórica/sem data é conservada, mas fica
`reescrita_aplicada:false`; a projeção textual a qualifica e não apaga o relato
atual. A propriedade é opcional na versão 1, com default `null` para legado
ou adição. Correção manual integral continua exigindo fonte familiar e ato
explícito no servidor. Aprendizado automático legítimo não passou a exigir
clique de confirmação. Leitores especializados precisam respeitar a guarda;
root e B receberam o contrato, a integração final é deles.

## Testes e artefatos

- Dez baselines originais e corrida separados permanecem congelados. Nunca
  rodar script de antes depois da correção para sobrescrever sua evidência.
- `vitest-onboarding-depois-congelado.json`: **12/12**, saída 0. Actions reais,
  auth/banco controlados, fetch bloqueado e spies trial/envios/admin zerados.
- `vitest-identidade-api-freeze.json`: **23/23**, saída 0: identidade 16,
  negativos centrais 3 e controles 4. Não somar subconjuntos anteriores.
- `vitest-onboarding-fundacao-especificos.json`: **59/59**, saída 0, inclui
  identidade/ordem/fundação/incorporar; não é suíte completa. Os 23 acima são
  subconjunto, não somar.
- Rodada inicial dos novos controles: 22/23. O caso manual omitia a
  confirmação explícita exigida pelo contrato. Corrigida somente a fixture;
  a guarda funcional foi mantida. Saída inicial preservada.
- ESLint final dos doze arquivos específicos: saída 0,
  `eslint-onboarding-final.txt`. TypeScript completo final
  `tsc --noEmit --incremental false --pretty false`: saída 0,
  `typescript-onboarding-final.txt`.
- Nenhuma suíte ampla repetida durante a edição paralela. O integrador deve
  executar novamente checks integrados na fotografia congelada.

Scripts e manifesto posteriores usam prefixo `g02-c2-onboarding-depois`;
lista exata de arquivos e hashes em `manifesto-onboarding-depois.json`.
O diff dos módulos compartilhados também contém fundação anterior já revisada;
não tratar o diff cumulativo como mudança só desta fatia.

## Migração local, dependências, rollback e limitações

`supabase/migrations/20261123170000_identidade_proveniencia.sql` só adiciona
duas colunas JSONB com `{}` e índice parcial exclusivo para criação inicial
conversacional. Nenhum backfill ou remoção de dado. O índice usa apenas
família/chave de fluxo, sem nome/DOB/telefone. Protege apenas a chave
conversacional quando aplicado; não prova limite comercial entre fluxos.
Timestamp estava livre neste checkout; revisão de conflitos comerciais e
branches é coordenada pelo integrador, não presumida por este arquivo.

Não havia psql/Docker/PGlite/pg-mem local disponível. SQL não foi executado em
Postgres; tipos e mocks não comprovam sintaxe, RLS, triggers, índice, recibos
PostgREST nem CAS real. Publicar writers antes de migração disponível causará
falha honesta, não persistência garantida. Aplicação SQL, compatibilidade,
rollback e checagens reais precisam de revisão antes de G07/G08/deploy.

Rollback: primeiro retirar/reverter somente os hunks de writers/readers desta
fatia, preservando trabalho de outras frentes. Depois pode remover só o
índice; colunas/histórico novos não devem ser apagados sem exportação/revisão.
Não executado rollback nem comando destrutivo. Sem restore amplo/add/commit.

Identidade e Perfil continuam em linhas diferentes: falha depois da primeira
é parcial, informada como erro, sem avançar etapa. Retry preserva o já salvo.
CAS protege a foto lida no servidor; não é controle de formulário antigo no
browser sem versão pública de entrada. Nome/DOB legado continuam úteis mas
sem autoria/precisão retroativa. Alterar `perfil` não foi usado para inventar
`diagnosticos_formais` novos em outra porta: eventual conciliação clínica é
pendência própria. Notas muito extensas podem exceder limites de contribuição
e retornar erro; não foi prometida ingestão ilimitada de formulário.

Próxima fase: revisão e integração local pelo root, incluindo WA de D e
readers. G02/C2 multicanal, G07/G08, simulações humanas e produção continuam
pendentes. **Nenhuma ficha PEND criada, editada ou concluída por esta frente**;
encaminhamentos PEND-018/174/194/254 e riscos restantes vão ao integrador.
