# G02 / C2 — adaptações e configuração de regras

23/11/2026. Frente B. Implementação **local**, autorizada após revisão do inventário `AYLA-G02-ESCRITORES-REMANESCENTES-2026-11-23.md`.

**Veredito: PASSOU COM RESSALVAS LOCALMENTE.** A candidata inicial falhou no replay após recusa; a mesma contraprova passou depois do consumo da guarda pré-idempotência implementada por C. Entrega específica **39/39**, lint e diff-check locais. Pacote congelado para revisão central, sem aprovação de produção e sem fechamento de G02. Não publicar, não alterar policies e não declarar todos os escritores Web concluídos.

## Escopo e baseline

Fontes funcionais próprias: `lib/regras/adaptacoes.ts`, `app/(app)/configuracoes/regras/actions.ts` e o novo teste `lib/regras/adaptacoes-conhecimento.test.ts`. Não foram alterados rotina, eventos, SQL, Core, orquestrador, WhatsApp, onboarding ou módulos de C. Nenhuma ficha de pendência oficial foi editada.

O lote anterior de diagnóstico preserva 14 provas. Antes de corrigir descarte/dessilenciar/zero linhas, foi executado o baseline adicional `g02-c2-adaptacoes-baseline`: **8/8 diagnósticos**, com código original e hashes em `outputs/g02-c2-adaptacoes-20261123/baseline-negativos.json`. Foram reproduzidos erro de descarte ignorado, zero linha no descarte, erro de delete ignorado, zero linha no Perfil/status e auditoria rejeitada sem distinção. Os controles existentes de alerta sem linha e delete de override já ausente foram preservados.

Testes usam banco, autenticação e provider controlados; não há RLS, constraints, triggers, rede, banco real ou modelo real. Resultado local não comprova produção.

## Conhecimento: sugestão aceita não vira relato factual

A aplicação de desafio usa **o mesmo aplicador C2**, com membro e família conferidos. A família é resolvida na sessão, não inferida da linha da adaptação. Os helpers públicos mantêm os três argumentos anteriores e aceitam um quarto alvo opcional, exclusivo do chamador servidor autenticado; sem ele, resolvem a família pelo helper de sessão/RLS existente.

O identificador de operação inclui adaptação e hash do payload ordenado de forma determinística. O ID da contribuição é calculado por `idDaContribuicao`, da autoridade C2, sem copiar seu algoritmo. Payload com ordem de chaves diferente mantém identidade; conteúdo alterado invalida o recibo ou exige revisão quando já existe outra versão aplicada no Perfil.

A contribuição é **hipótese incerta**, com `procedencia.por=sistema`. A fonte familiar descreve o ato de aceitar registrar uma hipótese do mecanismo de regras, não uma nova declaração de que o desafio ocorreu. `confirmado_em` e `observado_em` não são fabricados. Origem `algoritmo_regras`, alvo, hash, operação e IDs ficam no recibo do `payload_pos` existente; o ato humano tem usuário e data separados em `aceite`.

Nenhum snapshot integral de Perfil é necessário para desfazer esse ato. A reversão confere recibo/alvo/ID/valor/origem e usa o planner C2 para retirar **apenas sua própria contribuição**. Outras contribuições, fontes, datas, chaves e edições posteriores são preservadas. Se a contribuição já foi substituída por edição manual, a nova seção permanece intacta.

Recibo ausente, adulterado, incompatível com o payload ou com outro alvo bloqueia reversão. **Rollback de legado não usa `payload_pre` para restaurar o objeto inteiro.** Uma adaptação antiga pode continuar aplicada historicamente, mas sua reversão automática exige revisão segura; não se presume quem escreveu o estado atual.

## Estados e auditoria: fases separadas

Perfil, estado da adaptação e log são tabelas distintas. O CAS do Perfil não transforma as três escritas em transação. `ResultadoAdaptacao` registra estado pretendido, operação/IDs, tipo de efeito principal e confirmação separada de estado/auditoria; retorna `status=parcial` quando necessário.

- Falha do Perfil interrompe antes de marcar aplicação.
- Falha/zero linha do status após Perfil retorna parcial; retry preserva a contribuição e sua data.
- Falha de auditoria após estado confirmado retorna parcial; retry não reaplica o Perfil.
- Auditoria usa ID determinístico na tabela existente. Em `DO NOTHING`/replay, confere a linha anterior antes de confirmar; ausência de erro sozinha não é prova de log.
- As actions preservam `Promise<void>` para os chamadores atuais, conferem o resultado interno e lançam erro explícito quando parcial. Invalidam o cache dos estados que podem já ter mudado, sem anunciar sucesso completo.
- Não foi criada policy nem utilizado cliente admin/service role para contornar erro de auditoria. A compatibilidade da policy efetiva continua dependência do G00/revisão de autorização.

Silenciar, dessilenciar, snooze e descarte de alerta continuam configuração. Conferem erros/linhas e alvo familiar, e distinguem falha secundária do log. Reativar regra sem override já existente é noop legítimo; não inventa alteração nem log. Essas configurações não são gravadas como fatos da criança.

## Horários: preparo preserva rollback, sem mudar para Perfil

Horário continua em `ayla_preferences`. A primeira candidata demonstrou uma falha adicional: horário era gravado, status falhava, retry substituía o snapshot original e reverter voltava ao valor novo. O ensaio e o hash da candidata estão preservados em `horario-recuperacao-baseline.json` / `vitest-horario-baseline.json`.

A correção grava preparo/snapshot/recibo **nos JSONs existentes da adaptação**, mantendo estado pendente antes de alterar horário. Preparo não significa aplicação. Retry reaproveita o snapshot e o aceite originais; só confirma aplicada após conferir a escrita. A comparação condicional dos dois horários preserva edição posterior, e reversão/recusa após aplicação parcial restaura apenas esses campos quando ainda correspondem ao que a adaptação escreveu. Não toca Perfil nem outras preferências.

Isso melhora recuperação de falha entre fases, mas continua sem transação entre as duas tabelas. Concorrência real entre ações distintas e instalação dos controles no banco não foram testadas em Postgres.

## Contraprova de replay após recusa e correção

Sequência real reproduzida na primeira candidata:

1. Aplicar registra hipótese no C2; o update do status falha.
2. Descartar retira essa hipótese no C2; o update do status também falha.
3. Aplicar novamente encontra o recibo técnico de aplicação e retorna idempotentemente **antes do planner**.
4. A guarda de recusa dentro do planner não roda; o estado da adaptação volta aplicada, apesar da contribuição retirada.

`recusa-replay-contraprova.json` preserva Perfil/recibo/estado e hash; `vitest-recusa-replay-contraprova.json` registra a falha do caso forte. Outros testes passando não encobrem esse defeito.

A coordenação autorizou e C implementou `ContextoEscritaConhecimento.validarEstadoAtual(snapshot readonly): void`. A guarda roda após a mesma leitura/escopo/versão e antes do retorno idempotente e do planner. O clone é imutável; a função é síncrona e só pode retornar void ou lançar. O planner mantém sua garantia de executar uma vez. A frente B apenas consumiu essa API em `adaptacoes.ts`, movendo as guardas de recusa e versão para o callback; o planner agora só devolve os itens.

`vitest-recusa-replay-depois.json` confirma **a mesma contraprova**, sem trocar fixture nem retirar o teste. `vitest-entrega.json` registra **39/39 testes específicos**, incluindo reversão após edição posterior, substituição integral, recusas, retries, erro/zero linha, auditoria, identificação e recuperação de horário. A contraprova é subconjunto dos 39; não somar contagens. Não houve consulta serial, writer/store paralelo ou reaplicação artificial para forçar validação. C é o dono dos arquivos da extensão e de seus testes core; seus resultados não são somados aos testes desta frente.

Comando específico: `node ../../node_modules/vitest/vitest.mjs run src/lib/regras/adaptacoes-conhecimento.test.ts --reporter=json --outputFile=../../outputs/g02-c2-adaptacoes-20261123/vitest-entrega.json` em `apps/web`. ESLint dos três arquivos próprios e `git diff --check` foram executados separadamente. Não foi rodada suíte ampla nem TypeScript global neste checkout WIP; a validação integrada final é central.

## Rollback e compatibilidade

Nesta etapa só houve escrita fictícia em duplos de teste; não existe dado de produção a desfazer. Para eventual implantação posterior, a reversão funcional é a retirada do ID próprio pelo C2, nunca restauração de domínio ou de banco por snapshot.

**Não é seguro voltar integralmente ao helper legado de adaptações depois de criar recibos C2.** O helper antigo lê `payload_pre.desafios_regulacao` e, se ausente, restaura `{}`. Os novos recibos de conhecimento usam `payload_pre.reversao=retirada_por_id`; religar o reversor antigo poderia esvaziar o domínio, além de apagar edições posteriores. Um plano de rollback de release deve preservar o bloqueio de reversão legada e a retirada por IDs, ou manter as portas de adaptação indisponíveis até a versão compatível. Não reativar restauração integral para “facilitar rollback”. Isso é requisito para revisão G09/G10, não ação aplicada nesta missão.

Adaptações antigas sem recibo podem ser analisadas individualmente em futura curadoria/migração autorizada. Não inventar IDs de contribuição para conteúdo legado nem usar similaridade textual como autorização para retirar fatos de outras origens.

## Limites e próxima revisão

- Testes de escrita, reversão, erro, identidade e recibos são locais. Falta integração central, TypeScript central e validação de canais; não foi rodada regressão ampla WIP por esta etapa.
- A aprovação não é imutabilidade de banco. O recibo vincula payload/alvo; alteração concorrente da proposta e status/Perfil em tabelas diferentes não deve ser chamada de operação atômica.
- A UI atual ainda diz “Volto exatamente ao que estava antes” para reverter. Esse texto precisa revisão do dono da UI antes de publicação: a garantia correta é retirar a contribuição da adaptação preservando alterações posteriores. Esta frente não editou UI.
- Não foi testado no navegador como erros parciais são exibidos pelo transporte de server actions em produção. A action e o chamador atual foram rastreados em código, não homologados por teste humano.
- Os demais escritores do inventário continuam com seus estados próprios. Este lote não fecha transições, eventos, ETL, horários em produção, onboarding nem todos os escritores Web.

Nenhuma publicação, migration, backfill, mensagem ou alteração de produção foi realizada.
