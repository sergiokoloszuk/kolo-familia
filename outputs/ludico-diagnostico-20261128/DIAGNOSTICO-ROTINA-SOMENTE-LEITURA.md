# Rotina Visual — diagnóstico em código e bancada local

Data: 28/11/2026. Branch: `codex/dashboard-demo-20261201`. HEAD observado: `488d52f5bad3cff6861ce68370f44e6316c2218f`.

Escopo: investigação e testes fictícios locais. Nenhum arquivo funcional foi alterado por esta frente. Não houve acesso a `.env`, chaves/valores, `/api/health`, produção, dados familiares reais, Stripe, banco real, imagem paga ou mensagens externas.

Veredito do contrato novo de retomada/parcial: **FALHOU**. Veredito da reprodução no Preview: **BLOQUEADO nesta subfrente** — depende do responsável central verificar runtime, atores, conteúdo e percurso autenticado no projeto exclusivo `bufljbmabfknzynvgoti`.

## FATO — caminho real em código

1. `apps/web/src/app/(app)/ludico/rotinas/[id]/rotina-editor.tsx:1292` chama `gerarCardsVisuais`.
2. `apps/web/src/app/(app)/ludico/rotinas/actions.ts:639` valida usuário/família/rotina, busca tarefas, grava estado `gerando` em 713 e agenda `after()` em 734. O retorno imediato `ok` significa início, não conclusão.
3. `apps/web/src/lib/ludico/rotina-cards.ts:61` chama o roteirista e o ilustrador. O roteirista usa o cliente Anthropic existente; a ilustração usa o gerador OpenAI existente. Nomes de configuração em código: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL_PRINCIPAL`, `OPENAI_API_KEY`, `OPENAI_IMAGE_MODELS`, `OPENAI_IMAGE_MODEL`, `OPENAI_IMAGE_QUALITY`, `OPENAI_IMAGE_QUALITY_ROTINA`, `OPENAI_IMAGE_FORMAT`, `OPENAI_IMAGE_COMPRESSION`. Nenhum valor foi lido.
4. `apps/web/src/lib/ludico/gerar.ts:141` gera/reaproveita personagem e ilustra cartões em duas filas. Cada cartão tem duas tentativas; ao esgotar devolve `null` em 228. O resultado inteiro só volta depois de toda a fila em 194–196.
5. `apps/web/src/lib/imagem/generate.ts:403` faz upload do binário no bucket privado `imagens`, path `{familyAccountId}/cena/{uuid}.jpeg` (ou formato configurado). O retorno é uma URL do objeto, não o binário armazenado na tabela.
6. Tabelas existentes: `rotinas` guarda `family_account_id`, `membro_atipico_id`, `mascote_url`, `historia`, `cards_status`, `updated_at`; `rotina_tarefas` guarda cada passo e `nome_tematico`, `cena`, `imagem_url`. Não há status/erro por cartão.
7. Na reabertura, `apps/web/src/app/(app)/ludico/rotinas/[id]/page.tsx:65` lê tarefas; 77 reconcilia estado global; 97 assina as imagens por sessão; 149 envia as URLs ao editor. `apps/web/src/lib/storage/imagens.ts:20` usa TTL de duas horas e extrai paths de URL pública/assinada/legado.
8. WhatsApp usa o mesmo portão de backend via `apps/web/src/app/api/ludico/gerar-rotina/route.ts:152`. Endpoint interno é fail-closed por `KOLO_GERACAO_SECRET`, compara segredo sem expô-lo e não deve ser substituído por outra rota.

## FATO — falhas reproduzidas e limites

### A. Um cartão com erro impede salvar os que já foram gerados

Em `rotina-cards.ts:90`, imagem nula leva a throw **antes** das escritas de 99–114. Os sucessos já podem existir no Storage, mas não recebem referência em `rotina_tarefas`; o mascote também só é persistido na conclusão em 137–140. Isso produz objetos órfãos e uma rotina sem cartões recuperáveis.

O teste antigo `rotina-cards.test.ts` exige justamente que as duas tarefas continuem com imagem nula após retorno 1/2. Passar nesse teste comprova o comportamento antigo, não o requisito novo.

### B. A interface esconde todo o quadro no estado erro

`rotina-editor.tsx:427` monta `ViewCartoes` somente quando `cards_status==='pronto'`; a falha global em 410 não identifica cartão, motivo ou recuperação específica. Mesmo uma escrita parcial seguida de falha de banco pode deixar um cartão salvo e invisível.

### C. Retry Web não reaproveita arte

`actions.ts:695` busca somente `id, texto, ordem`. A chamada em 737 não fornece `arteExistente` nem `preservarArte`. O caminho interno do WhatsApp já oferece preservação em `route.ts:96–100`, mas apenas quando requisitada e quando há mascote persistido.

### D. URL salva não prova imagem acessível

`storage/imagens.ts:67` ignora o erro devolvido na assinatura; 75 usa o valor original como fallback. `page.tsx:149` também recai no valor original. Sendo o bucket privado, uma URL `/object/public/imagens/...` pode não abrir. `rotina-editor.tsx:907` não trata erro de carregamento da imagem. O status seguro testa presença da URL, não existência/acesso ao objeto.

A policy de Storage da 0043 restringe o path à família cujo `user_id` é `auth.uid()`; a leitura das tabelas admite `is_admin()`. Um ator admin pode ler linhas e não conseguir assinar objetos de outra família. Isso é uma condição em código, não uma conclusão sobre a conta ou incidente da usuária. Testes de isolamento devem usar owners fictícios A/B e seus próprios objetos.

### E. Reserva, concorrência e estado da tela

API lê status em 78 antes de update em 137; Web atualiza em 713. Não há comparação de versão/estado anterior nesses updates. Requisições concorrentes podem iniciar mais de um trabalho. `after()` tem teto do runtime (300 s), e geração abandonada vira erro após seis minutos. Isso não prova que houve timeout no incidente atual.

O editor inicializa `tarefas` por `useState` em 193; a página usa somente `key={cardsStatus}` em 124. Progresso parcial com estado global ainda `gerando` não se reflete automaticamente no array local; a nova UI deve reconciliar props ou dados por cartão.

## INFERÊNCIA — incidente relatado hoje

As condições A–E explicam classes de cartões não recuperáveis, erro global e repetição de geração. A causa específica da ocorrência em produção em 28/11 não foi comprovada: podem existir falha do provider, permissão/objeto Storage, interrupção do runtime, perda antes da persistência ou erro de assinatura. Não atribuir o relato a uma chave ausente/modelo removido sem rastro atual.

Já há histórico relacionado em PEND-004: portão contra falso pronto e troca de modelo publicados em 16/11, mas reteste humano completo continuava pendente. Esta execução não consultou produção para reverificar aquelas alegações históricas.

## FATO — baseline e preservação

- Dois arquivos de testes existentes: **11/11 aprovados**, zero falhas/pulados. Somente runtime fictício e decisões puras; sem rede/modelo/Storage real. Saída: `BASELINE-TESTES-ANTIGOS.json`.
- Novo contrato com 12 casos: **2 aprovados, 10 reprovados**, zero pulados. Saída: `BASELINE-CONTRATO-NOVO.json`. Os oráculos foram escritos antes de qualquer alteração funcional.
- Novos casos: parcial preserva sucesso/mascote; interrupção preserva progresso; retoma cenas/mascote/arte; completo não gera de novo; falha de escrita sem falso pronto; família errada; criança errada; tarefa de outra rotina; callback após correção; callback após exclusão; versão antiga; retry individual sem redesenhar os outros.
- Snapshots do teste antigo e dos dois arquivos backend preservados em outputs, com hashes conhecidos enviados ao integrador. Não foram sobrescritos, commitados nem publicados.

## PROPOSTA — menor fatia backend, aguardando conciliação Preview

Arquivos reservados para esta subfrente após sinal do integrador:

- `apps/web/src/lib/ludico/rotina-cards.ts`
- `apps/web/src/lib/ludico/gerar.ts`
- `apps/web/src/lib/ludico/rotina-cards.test.ts` (mudança de contrato parcial explicitamente autorizada; baseline antigo preservado)

Callers, UI, rotas, Storage compartilhado e configuração de providers ficam com o integrador; não editar essas áreas em concorrência.

Contrato proposto, compatível por campos opcionais: `membroAtipicoId`, `geracaoIniciadaEm` (`updated_at` devolvido na reserva CAS), `tarefaAlvoId`, `retomar`. Ilustrador recebe callbacks opcionais `aoMascotePronto(url)` e `aoCardPronto(indice, url)` sem trocar o gerador existente.

Persistir personagem e cenas antes dos cartões; persistir cada sucesso imediatamente. No retry, reler família/rotina/membro/tema/versão e reutilizar mascote, cenas e imagens confirmadas. Updates por cartão com CAS sobre ID, rotina e conteúdo esperado, exigindo linha devolvida; correção/exclusão concorrente não vira sucesso nem é sobrescrita. Só o quadro completo e relido pode virar `pronto`.

Não há necessidade de migração para sucesso parcial e retry derivado de slots sem URL. Sem transação/RPC não é possível prometer atomicidade entre troca de identidade na rotina e update em tabela de tarefas: declarar essa fronteira; o CAS no próprio cartão impede sobrescrever o cartão corrigido/excluído. Eventual requisito mais forte volta para desenho separado, sem alterar esquema em silêncio.

Em falha de assinatura/expiração, renovar acesso à imagem existente primeiro; não chamar imagem paga apenas porque o navegador não conseguiu abrir. Prova no Preview deve verificar objeto, URL assinada autenticada e reabertura, não apenas uma string salva.

## Prova controlada de Preview a executar pelo integrador

1. Confirmar projeto `bufljbmabfknzynvgoti`, deployment/source branch e atores fictícios; nenhum dado real copiado.
2. Owner A com dois membros, B isolado; criar rotina com etapas fictícias e confirmar vínculo. Geração não pode escolher o primeiro filho por conveniência.
3. Geração boa, objeto no Storage, URL persistida, assinatura de sessão, sair/voltar e não chamar o gerador novamente.
4. Injetar falha em um cartão via fixture/controlador de teste, preservando os demais. Retry somente no alvo, objeto/IDs dos bons idênticos.
5. Interromper trabalho depois de um sucesso e retomar sem perder sua referência.
6. Dois cliques concorrentes, alteração/exclusão durante geração e callback atrasado; nenhum falso sucesso nem restauração indevida.
7. Expiração de URL/permissão de leitura: renovar assinatura, sem redesenho pago automático.
8. Link do WhatsApp abre a mesma rotina e membro na Web. Não enviar WhatsApp externo só para QA nesta etapa.

Nenhuma PEND foi alterada por esta subfrente; o responsável central pode acrescentar a evidência à PEND-004 após comparar checkout/remoto e preservar a ficha. Nenhuma prova local encerra o gate de produção.
