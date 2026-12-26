# Pendências abertas — Kolo Família

**Fonte oficial do estado das pendências.** Memória de agente, conversa,
relatório e commit ajudam no contexto; o estado válido é este arquivo. Onde
divergirem, este arquivo vence e a outra fonte se corrige.

Concluídas e canceladas vivem em [PENDENCIAS-ARQUIVO.md](PENDENCIAS-ARQUIVO.md).
As regras de uso estão no fim deste documento.

---

## Régua de estado das frentes de EXPERIÊNCIA

Frente que uma família percebe não recebe baixa porque o código existe. A régua
tem cinco degraus, e cada um é uma afirmação diferente:

| Degrau | Significa |
|---|---|
| **DEFINIDO** | o desenho está fechado e aprovado |
| **IMPLEMENTADO** | o código existe, com testes verdes no repositório |
| **PUBLICADO** | o commit está no branch que a Vercel serve, e `/api/health` o confirma |
| **PROVADO EM PRODUÇÃO** | o caminho foi exercitado no ambiente real, com evidência |
| **PROVADO NA EXPERIÊNCIA REAL** | uma família de verdade passou por ele, e a conversa foi lida |

> ⚠️ Build verde, merge e deploy movem no máximo até PUBLICADO. Nenhum deles
> prova que uma mãe recebeu a coisa certa.

### Regra de prova operacional — aprovada em 04/10/2026

Esta classificação vale **daqui para frente** para toda ficha criada ou
reavaliada. A etapa de entrega acima e o estado da pendência respondem a
perguntas diferentes; nenhum dos dois substitui o outro.

| Estado | Prova exigida |
|---|---|
| **CONCLUÍDO** | Evidência atual de produção: SHA publicado e versão/health; consulta somente leitura; smoke com dado fictício autorizado ou teste negativo correspondente. Cada item que não se aplicar recebe N/A com motivo. |
| **PARCIAL** | Prova do que já funciona e critério explícito do que falta. |
| **PENDENTE** | Ainda não há prova suficiente; não inferir conclusão de build ou relato antigo. |
| **FALHOU** | Saída, log ou teste reproduzível que demonstra a falha. |
| **BLOQUEADO** | Dependência concreta e verificável, sem inventar conclusão. |

Para concluir, a ficha deve registrar **data, ambiente, SHA servido, versão ou
flag efetiva, consulta read-only, resultado do smoke/negativo e critério de
baixa satisfeito**. Prova antiga não vira atual por ter sido copiada para o
painel. Não usar família real como QA, nem enviar mensagem ou alterar dados
para fabricar essa prova.

### Frente Trial / Pós-Trial — as quatro ondas (18/08/2026)

| Onda | O quê | Estado |
|---|---|---|
| **ONDA 1** | Pós-Trial: nunca silenciar quem escreve + modo comercial correto | ver abaixo |
| **ONDA 2** | Memória: `primeiraFrase(140)`, pertinência por skill, extrator sem histórico | **DEFINIDO** |
| **ONDA 3** | Jornada D0–D7: boas-vindas dos 7 dias, D6 só com evidência, D7 obrigação de função | **DEFINIDO** |
| **ONDA 4** | Medição com coorte Experimental de 7 dias completos | **DEFINIDO** · baseline congelado: 8 famílias, 1,3 dia observável |

Fora do escopo destas ondas, de propósito: BIA/corpus, crenças, Fontes Oficiais,
Stripe e pagamento→acesso.

---

## Painel

O índice abaixo é gerado das fichas, que são a única fonte de prioridade e
estado. Ficha nova ou alterada exige regeneração no mesmo commit; o CI
rejeita divergência ou ID duplicado. O índice inclui fichas legadas já
encerradas que aguardam migração para o arquivo (PEND-103).

A ordem estratégica da frente de inteligência decidida em 18/08/2026 foi:
PEND-092 → 017 → 098 → 093 → 094 → 095 → 039 → 042 → 097 → 099 →
100 → 022 → 101 → 102 → 096. Ela registra dependências de desenho, não
substitui a prioridade atual de segurança nem a análise de produção.

<!-- PENDENCIAS-INDEX:START -->
Índice completo gerado de 206 fichas neste arquivo. A ficha é a fonte do estado; não edite as linhas abaixo à mão. Para atualizar: `node scripts/pendencias-index.mjs --write`.

| ID | Pendência | Prioridade | Estado da ficha |
|---|---|---|---|
| [PEND-001](#pend-001) | Cooldown do convite de assinatura — publicado, aguardando tráfego real | P1 | AGUARDANDO VALIDAÇÃO |
| [PEND-002](#pend-002) | Pagamento confirmado no Stripe sem acesso na Kolo (classe Rochelle) | P1 | AGUARDANDO VALIDAÇÃO |
| [PEND-004](#pend-004) | Rotina/Sequência Visual — auditar o fluxo atual antes de redesenhar | P2 | AGUARDANDO VALIDAÇÃO |
| [PEND-005](#pend-005) | MEMORY.md do agente perto do limite de leitura | P2 | ABERTA |
| [PEND-006](#pend-006) | Dois arquivos não rastreados em apps/web/src/lib/conducao/ | P2 | ABERTA |
| [PEND-007](#pend-007) | Ativação do GPT parada na prova da chave de produção | P1 | ABERTA |
| [PEND-009](#pend-009) | Primeira conversa da Ayla — spec registrada, nunca construída | P2 | ABERTA |
| [PEND-011](#pend-011) | README aponta para três documentos que não existem no repositório | P3 | ABERTA |
| [PEND-012](#pend-012) | RUNBOOK — documento operacional de como operar a Kolo com segurança | P2 | ABERTA |
| [PEND-013](#pend-013) | Mapa do sistema — onde vivem os principais componentes | P3 | ABERTA |
| [PEND-014](#pend-014) | Revisar o AI-ENGINEERING-PROTOCOL com o aprendizado das primeiras missões reais | P2 | ABERTA |
| [PEND-015](#pend-015) | Revisar exposição e governança de secrets no Easypanel | a definir após investigação de risco | ABERTA |
| [PEND-016](#pend-016) | Condução da Ayla — o que ela diz, e por quê | P1 | ABERTA |
| [PEND-017](#pend-017) | Governança da Inteligência + A FORMA KOLO DE PENSAR | P1 | DECISÃO PENDENTE · REDEFINIR AGORA |
| [PEND-018](#pend-018) | Memória e retrato da criança | P1 | ABERTA |
| [PEND-019](#pend-019) | Estratégias que a família consegue usar | P2 | ABERTA |
| [PEND-020](#pend-020) | Relatórios para escola, terapeuta e médico | P2 | ABERTA |
| [PEND-021](#pend-021) | Jornada dos 7 dias de teste e conversão | P1 | CANCELADA — TRIAL NÃO EXISTE MAIS |
| [PEND-022](#pend-022) | Fontes Oficiais/Vivas — camada separada da BIA (guarda-chuva) | P2 | INVESTIGADA · DECISÃO PENDENTE |
| [PEND-023](#pend-023) | Feedback da família e aprendizado | P2 | ABERTA |
| [PEND-026](#pend-026) | Impacto das funcionalidades no Admin — o que a equipe precisa enxergar | a definir | ABERTA |
| [PEND-027](#pend-027) | Plano Kolo — o que ele sabe da criança, o que recupera e o que aprende | P1 | A INVESTIGAR |
| [PEND-028](#pend-028) | Piloto 4A — os quatro achados que a bancada de 10/08 deixou em aberto | P2 | ABERTA |
| [PEND-029](#pend-029) | O aprendizado do Plano sabe o RESULTADO, não a INTERVENÇÃO que o recebeu | P2 | ABERTA |
| [PEND-030](#pend-030) | Confirmações curtas e continuidade do objetivo — validar no piloto | P3 | ABERTA · VALIDAÇÃO NO PILOTO |
| [PEND-031](#pend-031) | Repetição entre seções do Plano — MEDIDA, e anterior à 3a | P2 | ABERTA · MEDIDA |
| [PEND-032](#pend-032) | Bancada instável entre execuções — dois braços não separam efeito de acaso | P3 | ABERTA · MÉTODO |
| [PEND-033](#pend-033) | ✅ BAIXADA · O perfil consultável lia vazio de TODAS as crianças | P0 | CONCLUÍDA · EM PRODUÇÃO |
| [PEND-034](#pend-034) | ✅ BAIXADA · O negativo do perfil não tinha semântica, só entrega | P1 | CONCLUÍDA · EM PRODUÇÃO |
| [PEND-035](#pend-035) | ✅ BAIXADA · O objetivo do Plano confundia BARREIRA com OBJETIVO FINAL | P1 | CONCLUÍDA |
| [PEND-036](#pend-036) | O contexto mais recente não prevalece — o Plano reoferece o que a conversa acabou de descartar | P1 | ABERTA |
| [PEND-037](#pend-037) | Fato × hipótese — o Plano afirma causas sem fonte rastreável | P2 | ABERTA |
| [PEND-038](#pend-038) | Latência percebida no WhatsApp — e a resposta que chega em vários balões | P1 pós-rollout | ABERTA · MEDIDA · CORREÇÃO P1 LOCAL · AGUARDANDO CI/REVISÃO/MERGE |
| [PEND-039](#pend-039) | BIA-5 · Bancada permanente de golden cases (e a prova de recuperação da BIA) | P1 | PRONTA PARA IMPLEMENTAR |
| [PEND-040](#pend-040) | Observabilidade de IA — a conversa Web e o Plano não existem em api_calls | P1 | ABERTA |
| [PEND-041](#pend-041) | O rastro do canal web não distingue conversa de geração de artefato | P2 | ABERTA |
| [PEND-042](#pend-042) | 58% dos turnos de WhatsApp saem sem uma linha de repertório | P1 | INVESTIGADA · CAUSA DESCONHECIDA |
| [PEND-043](#pend-043) | Ter objetivo ≠ gerar Plano — falta decisão compartilhada de valor | P1 | ABERTA |
| [PEND-044](#pend-044) | A Kolo manda a família para fora antes de tentar ajudar diretamente | P1 | ABERTA |
| [PEND-058](#pend-058) | Fragmentação multi-balão: a Ayla responde duas vezes ao mesmo pensamento | P0 | CORRIGIDA · PUBLICADA · AGUARDANDO REMEDIÇÃO |
| [PEND-069](#pend-069) | Migração 0077 (ayla_documentos) não aplicada em produção | P1 | ABERTA 🔒 |
| [PEND-070](#pend-070) | ai_prompts.versao promete versionamento que a PK impede | P3 | ABERTA |
| [PEND-071](#pend-071) | Segurança está ABAIXO do gate de assinatura — trial vencido em crise recebe convite comercial, ou silêncio | P0 | CORRIGIDA, NÃO PUBLICADA |
| [PEND-072](#pend-072) | Teste do caminho novo cai para o Legacy sem mock do provider | P1 | PARCIALMENTE CORRIGIDA |
| [PEND-073](#pend-073) | Caminho novo não encurta a resposta em pedido explícito de plano | P2 | ABERTA |
| [PEND-074](#pend-074) | Condução D0–D7 do Trial não existe em runtime | P1 | CANCELADA — AUTOMAÇÃO DESLIGADA |
| [PEND-075](#pend-075) | Allowlist do caminho novo (AYLA_EXPERIMENTAL_FAMILY_IDS): quem é, e por quê | P3 | RESOLVIDA |
| [PEND-076](#pend-076) | Teste vencido recebendo servico — FALSO POSITIVO | — | BAIXADA — falso positivo |
| [PEND-077](#pend-077) | ayla_daily_checkins nunca gravou uma linha — 400 em toda execução desde 0001 | P1 | CORRIGIDA, NÃO PUBLICADA |
| [PEND-078](#pend-078) | Auditoria (api_calls) escrita com a sessão da família em outros pontos | P2 | PARCIALMENTE CORRIGIDA |
| [PEND-079](#pend-079) | Webhook do Stripe recusa assinatura e não deixa rastro nosso | P2 | ABERTA |
| [PEND-080](#pend-080) | Liberar o caminho novo (Ayla experimental) para TODAS as famílias | P1 | PARCIAL — flag global ligada; qualidade e critérios históricos não revalidados |
| [PEND-081](#pend-081) | O caminho novo grava o check-in e nunca o lê de volta | P3 | ✅ BAIXADA — ENCERRADA POR INVESTIGAÇÃO |
| [PEND-082](#pend-082) | Ayla repete orientação já dada no turno imediatamente anterior | P2 | EM OBSERVAÇÃO |
| [PEND-083](#pend-083) | ✅ BAIXADA · Branch bia/ciclo-tecnico tinha correções prontas e nunca publicadas | P1 | CONCLUÍDA |
| [PEND-084](#pend-084) | Caminho reativo escreve sequência de rotina que não é o quadro | P2 | ABERTA |
| [PEND-085](#pend-085) | Medir com que frequência o condutor pergunta sem pôr proposta na mesa | P2 | EM OBSERVAÇÃO |
| [PEND-086](#pend-086) | Desfecho ilegível do condutor deixou de gerar artefato — observar | P2 | EM OBSERVAÇÃO |
| [PEND-088](#pend-088) | Dois P2 da auditoria de paridade — decisão registrada: NÃO implementar agora | P2 | ADIADA (decisão) |
| [PEND-089](#pend-089) | Prioridade real dos desafios da criança — o corte caiu, a ordenação continua | P1 | CORTE CORRIGIDO · PRIORIZAÇÃO ABERTA |
| [PEND-090](#pend-090) | Contradição entre o perfil salvo e o relato de agora — frente própria | P1 | ABERTA |
| [PEND-091](#pend-091) | Três lacunas menores do contexto essencial | P2 | ABERTA |
| [PEND-092](#pend-092) | Não existe rotina de backup do banco de produção | P1 | ABERTA |
| [PEND-093](#pend-093) | ✅ BIA-1 · Motor da Biblioteca na main, atrás de flag desligada | P1 | CONCLUÍDA · PUBLICADA E INERTE |
| [PEND-094](#pend-094) | BIA-3 · Cautela científica: separar conhecimento estável de fato datável | P1 | DECISÃO PENDENTE |
| [PEND-095](#pend-095) | BIA-4 · Importar e validar os 1.120 chunks | P1 | PRONTA PARA IMPLEMENTAR |
| [PEND-096](#pend-096) | BIA-6 · Ativação controlada e medição | P2 | A INVESTIGAR |
| [PEND-097](#pend-097) | Boas Práticas × BIA: o que cada uma acrescenta, e onde se sobrepõem | P2 | A INVESTIGAR |
| [PEND-098](#pend-098) | Crenças, evidências e mudança de perspectiva | P1 | A INVESTIGAR |
| [PEND-099](#pend-099) | Plano Kolo — transformar compreensão em evolução | P2 | A INVESTIGAR |
| [PEND-100](#pend-100) | Entrada contínua de material no Admin — a BIA sem depender do VS Code | P2 | A INVESTIGAR |
| [PEND-101](#pend-101) | Legislação federal brasileira — primeira etapa das Fontes Vivas | P2 | INVESTIGADA · DECISÃO PENDENTE |
| [PEND-102](#pend-102) | Whitelist de sites de referência em neurodivergência | P3 | A INVESTIGAR |
| [PEND-103](#pend-103) | Higiene da fila de pendências | P1 | PARCIAL — índice e guarda de CI testados; reconciliação legada pendente |
| [PEND-104](#pend-104) | Material da pós — LOCALIZADO, em auditoria, NÃO ATIVO | P1 | MATERIAL LOCALIZADO — EM AUDITORIA / NÃO ATIVO |
| [PEND-105](#pend-105) | Conhecimento Especializado — uma camada só, e a BIA como mecanismo | P1 | PROPOSTA — AGUARDANDO DECISÃO |
| [PEND-106](#pend-106) | O rastro do conhecimento não cobre o WhatsApp desde o rollout de 17/08 | P1 | MEDIDA — CORREÇÃO NÃO IMPLEMENTADA |
| [PEND-107](#pend-107) | Auditoria da Rotina contra o documento aprovado | P1 | A INVESTIGAR |
| [PEND-108](#pend-108) | Auditoria do Plano contra o documento aprovado | P1 | A INVESTIGAR |
| [PEND-109](#pend-109) | Central de Avisos no Admin — Trial · Pós-Trial · Todos | P1 | A INVESTIGAR |
| [PEND-110](#pend-110) | Satisfação no D3 — perguntar, guardar e usar | P2 | DEFINIDA — NÃO CONSTRUÍDA |
| [PEND-111](#pend-111) | Indicação — não existe, e o D3 pressupõe que exista | P2 | DECISÃO DE PRODUTO PENDENTE |
| [PEND-112](#pend-112) | Recuperação dos Trials expirados | P1 | CANCELADA — FECHAMENTO DEFINITIVO LOCAL; AGUARDA DEPLOY E PROVA |
| [PEND-113](#pend-113) | Métricas completas do funil | P1 | A INVESTIGAR |
| [PEND-114](#pend-114) | WhatsApp obrigatório antes de iniciar o Trial | P1 | CANCELADA — TRIAL NÃO EXISTE MAIS |
| [PEND-115](#pend-115) | A Ayla não sabe o preço — e o caminho novo perdeu o bloco que respondia | P0 | PUBLICADA · AGUARDANDO VALIDAÇÃO EM CONVERSA REAL |
| [PEND-117](#pend-117) | Stack Supabase: CPU anormal e seis serviços ausentes | P1 ALTA | MEDIDA — CAUSA DESCONHECIDA |
| [PEND-118](#pend-118) | DUNNING_DELETE_ENABLED não existe — a exclusão prometida não executa | P1 ALTA | CORREÇÃO LOCAL PREPARADA · NÃO PUBLICADA · NÃO ATIVADA |
| [PEND-119](#pend-119) | Aplicar migração é manual, e o PostgREST não recarrega o schema sozinho | P1 | PROVADA — PARCIAL |
| [PEND-120](#pend-120) | .env.local de desenvolvimento aponta para preços que não valem mais | P3 | ABERTA |
| [PEND-121](#pend-121) | Migração 0076 espera o branch do Plano Kolo | P2 | AGUARDANDO BRANCH |
| [PEND-122](#pend-122) | Termos e Privacidade não descrevem a política real de cancelamento e retenção | P1 | REDAÇÃO E FLUXOS PREPARADOS LOCALMENTE · VALIDAÇÃO JURÍDICA/PRODUÇÃO PENDENTE |
| [PEND-123](#pend-123) | Assinatura anômala: active com cancel_at_period_end e período vencido | P2 | MEDIDA — NÃO DIAGNOSTICADA |
| [PEND-124](#pend-124) | configuracao_geral não existe em produção — migração 0068 nunca aplicada | P2 | MEDIDA — IMPACTO NÃO PROVADO |
| [PEND-125](#pend-125) | 31% dos cadastros nunca confirmam o e-mail e nunca entram | P0 | MEDIDA — CAUSA NÃO ISOLADA |
| [PEND-126](#pend-126) | A jornada D0–D7 do Trial não acontece: 2 dias de 8, e 94% nunca são contactadas | P0 | CANCELADA — TRIAL NÃO EXISTE MAIS |
| [PEND-127](#pend-127) | Atribuição e funil do dashboard misturam landing, canal, testes e janelas | P1 | PUBLICADA · CTA BASE44 E PROVA DE NOVOS CADASTROS PENDENTES |
| [PEND-128](#pend-128) | O contato do suporte ainda está duplicado no documento trial v4 | P2 | PARCIALMENTE CORRIGIDA |
| [PEND-129](#pend-129) | O HMAC do código de ativação tem valor padrão público no código | P0 | MEDIDA — IMPACTO EM PRODUÇÃO NÃO CONFIRMADO |
| [PEND-130](#pend-130) | O código de ativação não tem limite de tentativas, de reenvios nem cooldown | P1 | MEDIDA — NÃO CORRIGIDA |
| [PEND-131](#pend-131) | Não existe caminho para reativar a Ayla depois de opt-out ou bloqueio administrativo | P2 | ABERTA |
| [PEND-133](#pend-133) | Medir o degrau que o OTP criou no início do onboarding | P1 | ABERTA |
| [PEND-135](#pend-135) | Terceira cópia de montarKoloVivoResumo vive em conversar/actions.ts | P3 | ABERTA |
| [PEND-136](#pend-136) | A conversa web é o único caminho de escrita no perfil que não registra marco | P1 | MEDIDA · NÃO CORRIGIDA |
| [PEND-137](#pend-137) | O mecanismo de marcos está ligado e produziu 1 marco em 143 perfis | P1 | MEDIDA · NÃO CORRIGIDA |
| [PEND-138](#pend-138) | sugestao_perfil_vivos: três das quatro origens nunca gravaram uma linha | P2 | MEDIDA · NÃO CORRIGIDA |
| [PEND-144](#pend-144) | Retirar o Legacy do runtime da Ayla | P1 | PARCIALMENTE CORRIGIDA |
| [PEND-145](#pend-145) | A Ayla oficial manda markdown que o WhatsApp não renderiza | P0 | PUBLICADA · AGUARDANDO MEDIÇÃO REAL |
| [PEND-146](#pend-146) | O documento core é escrito EM markdown — e o modelo imita o que ele demonstra | P2 | MEDIDA · NÃO CORRIGIDA |
| [PEND-147](#pend-147) | A regra de entrega da web ainda é um literal, fora da fonte compartilhada | P3 | ABERTA |
| [PEND-148](#pend-148) | O conteúdo do check-in é escrito por todos e lido por ninguém na conversa | P2 | MEDIDA · NÃO CORRIGIDA |
| [PEND-149](#pend-149) | A Ayla oficial não enxerga imagem — e isso regrediu no rollout de 17/08 | P1 | MEDIDA · NÃO CORRIGIDA |
| [PEND-150](#pend-150) | A Ayla oficial perdeu a progressão por ângulos — regressão desde 17/08 | P1 | MEDIDA · NÃO CORRIGIDA |
| [PEND-151](#pend-151) | Se os dois contextos falharem, a família não recebe nada | P1 | IMPLEMENTADA/PUBLICADA · AGUARDANDO PROVA REAL |
| [PEND-152](#pend-152) | 27 famílias que chegaram ao D2+ nunca receberam convite de assinatura | P1 ALTA | MEDIDA · NÃO INVESTIGADA |
| [PEND-153](#pend-153) | Onde o onboarding realmente quebra — e a correção de uma leitura errada | P1 ALTA | MEDIDA 26/08 · INSTRUMENTADA · AGUARDANDO VOLUME |
| [PEND-155](#pend-155) | O teste de 7 dias começa na criação da conta, não na entrada real | P0 | RESOLVIDA LOCALMENTE — LOGIN NÃO INICIA TRIAL |
| [PEND-156](#pend-156) | A resposta pós-Trial tem duas vozes | P1 | CORRIGIDA · SMOKE REAL VERDE · PRONTA PARA BAIXA |
| [PEND-157](#pend-157) | Quem cancelou uma assinatura recebe copy de "período grátis" | P2 | RESOLVIDA LOCALMENTE — RAMO REMOVIDO |
| [PEND-158](#pend-158) | Testes que leem o fonte com janela de N bytes quebram por comentário | P2 | 2 CORRIGIDOS · RESTO NÃO VARRIDO |
| [PEND-159](#pend-159) | O portão do e-mail está desligado no app, não no lugar certo (Easypanel) | P2 | CONTORNO NO AR · VIRAR A ENV ESTÁ EM DÚVIDA (ver revisão abaixo) |
| [PEND-160](#pend-160) | Ligar o Google agora abre tomada de conta — a confirmação de e-mail era o que segurava | — | CANCELADA POR DECISÃO (31/08/2026) |
| [PEND-161](#pend-161) | Quem errar o e-mail no cadastro fica sem caminho de volta — e desde 31/08 nem descobre | P1 | ABERTA · CAUSADA POR f2e3c2e |
| [PEND-162](#pend-162) | GPT como cérebro único da Ayla: geração *e* interpretação — Claude ainda fala com família e ainda interpreta criança | P1 | ABERTA |
| [PEND-163](#pend-163) | A idade da criança não chega à recuperação de repertório — e só no caminho que todas as famílias usam | P1 | ABERTA |
| [PEND-164](#pend-164) | primeiraFrase corta a comunicação em 180 caracteres — e o que importa costuma estar na terceira frase | P1 | ABERTA |
| [PEND-165](#pend-165) | Fala espontânea: repete quase palavra por palavra, e é Claude falando com família | P2 | ABERTA |
| [PEND-166](#pend-166) | Três defeitos de entrega observados na janela de 05/09 — registrados, não corrigidos | P2 | ABERTA |
| [PEND-167](#pend-167) | Aceite curto depois de a Ayla oferecer o artefato — quem decide, e o quê | P2 | ABERTA |
| [PEND-168](#pend-168) | A bancada media pedidoExplicito como se fosse a porta da feature | P3 | CONCLUIDA |
| [PEND-169](#pend-169) | O gate de pedido explicito nao alcanca o Plano — o comentario diz que sim | P2 | ABERTA |
| [PEND-173](#pend-173) | A janela de 60 dias e heuristica, nao definicao de "padrao" | P3 | ABERTA |
| [PEND-174](#pend-174) | O onboarding sobrescreve categorias_extras inteiro — risco de perda de memoria | P1 | PARCIAL |
| [PEND-175](#pend-175) | cards_status='aguardando' nao expira — rotina presa governa conversa para sempre | P2 | PARCIAL |
| [PEND-176](#pend-176) | Duas rotinas em erro nunca investigadas — e nada alerta sobre elas | P2 | ABERTA |
| [PEND-177](#pend-177) | Artefatos reais incorretos preservados como evidencia — limpar apos o Gate A | P3 | PARCIAL |
| [PEND-178](#pend-178) | O decisor nao reconhece pedido telegrafico — a mae nao sabe pedir pelo nome | P1 | ABERTA |
| [PEND-179](#pend-179) | Core v11 §16 nega capacidades que o sistema tem — a mae teve que corrigir a Ayla | P1 | ABERTA |
| [PEND-180](#pend-180) | A linguagem dos cartoes ignora a compreensao da crianca — benchmark do Gate F | P2 | ABERTA |
| [PEND-182](#pend-182) | metadata de ayla_messages apagado por sobrescrita de chave — 3 mecanismos mortos | P1 | EM PRODUCAO — aguardando prova de leitura |
| [PEND-183](#pend-183) | Plano Estrategico automatico com UMA mensagem — o gate de suficiencia nao exige que a conversa seja SOBRE o problema | P1 | ABERTA — nao corrigir sem decisao de produto |
| [PEND-184](#pend-184) | O decisor de lacuna do Gate B ficou mudo porque o decisor de turno nao devolveu tema | P1 | CORRIGIDA — aguardando prova em producao |
| [PEND-185](#pend-185) | O caminho vivo nao emite rastro de conhecimento | P2 | ABERTA |
| [PEND-186](#pend-186) | 21,5% das decisoes de turno sao truncadas no teto de 300 tokens e viram o neutro — em silencio | P0 | CONCLUIDA — PRODUCAO PROVADA, SEM REGRESSAO |
| [PEND-187](#pend-187) | metadata.lacuna marca a lacuna ESCOLHIDA, nao a pergunta FEITA | P1 | 187A e 187B CONCLUIDAS — PRODUCAO PROVADA |
| [PEND-188](#pend-188) | Conducao condicional em vez de afirmar opcao universal — Gate F | P2 | ABERTA (desenho, para o Gate F) |
| [PEND-189](#pend-189) | Subcampos escritos numa linha so ficam INVISIVEIS ao parser — e o Core os ve, o Gate B nao | P2 | CONCLUIDA — PRODUCAO PROVADA, SEM REGRESSAO |
| [PEND-190](#pend-190) | IMPROCEDENTE — o fato FOI incorporado; o erro foi da minha varredura | — | IMPROCEDENTE (retratada) |
| [PEND-191](#pend-191) | Brincadeira tem de ser ENTREGUE, nao prometida — regra de produto para o Gate F | P2 | ABERTA (desenho aprovado, nao implementar agora) |
| [PEND-192](#pend-192) | A escada pre-verbal escolhe um degrau que o proprio perfil ja desmentiu | P1 | CORRIGIDA — aguardando prova em producao |
| [PEND-193](#pend-193) | Envelope invalido so avisa em console.warn — o null nao se distingue da falha | P2 | ABERTA |
| [PEND-194](#pend-194) | O canal de 99% do aprendizado usa o extrator fraco — migracao para o extrator unificado | P1 | PARCIAL — flags de sombra e escrita global ligadas; efeito e qualidade não auditados |
| [PEND-195](#pend-195) | A base da pos nao tem o mecanismo do caso Mario: perda de acesso a fala sob estresse | P2 | ABERTA — lacuna de FONTE, nao de codigo |
| [PEND-196](#pend-196) | Conhecimento pre-verbal recuperado para crianca que ja fala — a PEND-192 do lado da BIA | P1 | BAIXADA — implementada e provada na bancada (10/10) |
| [PEND-197](#pend-197) | Quem transforma o Perfil Vivo em habilidadesProvadas — o produtor que ainda nao existe | P1 | ABERTA — BLOQUEADA POR DEPENDENCIA: PEND-194 Fase 2 |
| [PEND-198](#pend-198) | Um em cada tres turnos nao aprendia nada — promise solta depois da resposta | P1 | BAIXADA — causa corrigida e comprovada em producao; n=5 pos-correcao, suficiente como prova do MECANISMO e nao como estimativa da taxa historica |
| [PEND-199](#pend-199) | seedExemplo e resetMinhaConta podem apagar a Manu e o Mario por cascade | P1 | ABERTA — investigada, NAO corrigida (correcao fora do escopo da missao que a achou) |
| [PEND-200](#pend-200) | A sombra transforma histórico em fato novo — e atribui fato de um irmao a outro | P0 | BAIXADA — corrigida em duas etapas, ambas no ar, e comprovada em producao |
| [PEND-201](#pend-201) | Turno respondido sem publicar turno_externo — o rastro do turno falha em silencio | P2 | ABERTA — registrada, NAO corrigida (achado fora do escopo da missao que a achou) |
| [PEND-203](#pend-203) | HELP + LINK — o atalho opcional para o Kolo Vivo (convite de Perfil) | P2 | CORREÇÃO DO CONVITE ESPONTÂNEO EM PRODUÇÃO — SHA 44ce03a |
| [PEND-204](#pend-204) | normalizarDestino descarta o destino em silencio — e derrubou o primeiro convite real | P2 | allowlist CORRIGIDA em 2026-09-14; o RASTRO segue ABERTO |
| [PEND-205](#pend-205) | perfil-marcos.test.ts #11 apodrece com o relogio — main esta VERMELHA | P3 | CONCLUÍDA — teste estabilizado sem mudança funcional |
| [PEND-206](#pend-206) | O extrator unificado e a MAIOR linha de custo de IA da Kolo — 41,8% do total | P3 | ABERTA — medido em 2026-09-14, nenhuma decisao tomada |
| [PEND-207](#pend-207) | O DNA dos especialistas no WhatsApp — o unico componente que a arena provou | P1 | EM PRODUCAO desde 2026-09-14 22:16 (SHA c817c94) |
| [PEND-208](#pend-208) | O repertorio criativo continua obvio — nenhum braco resolveu a brincadeira | P1 | ABERTA — medida, nao corrigida |
| [PEND-212](#pend-212) | Assinaturas antigas podem renovar sem endereço fiscal completo no Customer Stripe | P1 | ABERTA — achado fora do escopo; fluxo novo protegido |
| [PEND-213](#pend-213) | Aprofundamento contextual por botões no WhatsApp | P1 | PARCIAL — flag global ligada; continuidade e entrega ainda sem prova de conclusão |
| [PEND-214](#pend-214) | provider.test.ts depende da mensagem de erro da rede ao remover a chave Anthropic | P3 | ABERTA — achado fora do escopo, NÃO corrigido |
| [PEND-215](#pend-215) | Latência perceptível da Ayla no WhatsApp, inclusive em cliques estruturados | P1 | SEGUNDA CORREÇÃO PRONTA PARA PROVA REAL — aceite de produção pendente |
| [PEND-216](#pend-216) | Ayla oferece história, recebe o tema e volta a investigar em vez de entregar | P0 | PARCIAL — código publicado; entrega real e destino não comprovados |
| [PEND-217](#pend-217) | Reavaliar se Plano deve continuar existindo como artefato da Ayla | P1 | EM PRODUÇÃO · DECISÃO FINAL PENDENTE |
| [PEND-218](#pend-218) | Ponte WhatsApp → Lúdico para avatar, histórias e confirmação do Perfil | P1 | EM IMPLEMENTAÇÃO ISOLADA |
| [PEND-219](#pend-219) | Dar nome e significado aos atalhos por ícone abaixo de Admin no menu mobile | P2 | ABERTA |
| [PEND-220](#pend-220) | Ayla precisa conhecer e navegar toda a plataforma sem inventar caminhos | P1 | ABERTA — depende da fundação da PEND-218 |
| [PEND-221](#pend-221) | Avatar original assistido por foto, com roupa e privacidade | P1 | ABERTA — depende de PEND-218 e revisão de privacidade |
| [PEND-222](#pend-222) | Círculo de personagens para histórias e rotinas | P2 | ABERTA — depende de PEND-221 |
| [PEND-223](#pend-223) | Jornada conduzida do trial para história e rotina visual | P1 | CANCELADA COMO TRIAL — REDEFINIR SE VOLTAR COMO JORNADA PAGA |
| [PEND-224](#pend-224) | Explicar a escolha antes dos botões e ampliar brincadeiras como ensaio social | P1 | ABERTA — evidência de incompreensão real |
| [PEND-227](#pend-227) | Rotina perde a proposta quando a família corrige em dois balões rápidos | P0 | EM PRODUÇÃO — recuperação concluída; uso natural dos cartões em monitoramento |
| [PEND-229](#pend-229) | Qualidade, profundidade e concisão da conversa da Ayla no WhatsApp | P1 | EM PRODUÇÃO — prova conversacional e latência ponta a ponta pendentes |
| [PEND-230](#pend-230) | Confirmações sociais reabrem orientação e alongam a conversa | P1 | PUBLICADA · PROVA NATURAL PENDENTE |
| [PEND-231](#pend-231) | Condução adaptativa no WhatsApp: descobrir possibilidades, perguntar o mínimo e aprender com o retorno | P1 | PENDENTE — missão de desenho; nenhuma oferta nova ou cadência de avaliação implementada |
| [PEND-244](#pend-244) | Cargos do Admin são apenas rótulos e não limitam o acesso | P1 | MEDIDA EM PRODUÇÃO · NÃO CORRIGIDA |
| [PEND-245](#pend-245) | Black Friday permite checkout duplicado, aviso incoerente e ativação por fatura de R$ 0 | P0 | CORRIGIDA LOCALMENTE · PUBLICAÇÃO E PROVA EM PRODUÇÃO PENDENTES |
| [PEND-246](#pend-246) | Decidir se R$ 39,90 vira preço oficial para novas adesões depois da Black Friday | P1 | DECISÃO DE PRODUTO PENDENTE · ASSINATURAS JÁ CONTRATADAS PRESERVADAS |
| [PEND-247](#pend-247) | Memória é contexto, não pauta: interesse e conversa antigos chegavam à Ayla como atuais | P1 | PARCIAL — corrigido e medido em bancada na branch claude/ayla-memoria-respostas-20261119; sem publicação e sem prova em produção |
| [PEND-248](#pend-248) | Pedido de parar/pausar em linguagem natural não executa nada, e a Ayla confirma como se tivesse feito | P0 | PENDENTE — achado em bancada; nenhuma correção estrutural feita |
| [PEND-249](#pend-249) | Tela de preferências apaga evitar e experimentos ao salvar | P2 | PENDENTE — achado fora de escopo, não corrigido |
| [PEND-250](#pend-250) | Respostas longas demais para quem lê no celular | P1 | PARCIAL — Core v13.3 candidato encurta; não ativado, sem medida em produção |
| [PEND-251](#pend-251) | A Ayla presume dado que não tem e orienta antes de perguntar o que decide | P2 | PARCIAL — Core v13.3 candidato; sem prova em produção |
| [PEND-252](#pend-252) | Oferta de cartões visuais: responder "sim" não abre a montagem | P1 | PARCIAL — mitigado no Core v13.4 (ensina a frase); correção estrutural pendente |
| [PEND-253](#pend-253) | Canal seguro para a responsável pedir ajustes de comportamento da Ayla | P2 | PARCIAL — guia e formulário publicados; rito sem uso ainda |
| [PEND-256](#pend-256) | Virada comercial: conta nova sem teste grátis a partir de uma data programada | P0 | PARCIAL — em produção (3b9f53a4), sem efeito até a data ser programada em /admin/virada |
| [PEND-257](#pend-257) | Chat web da Ayla ainda recebe o fato comercial "teste grátis de 7 dias" depois da virada | P2 | IMPLEMENTADA — o chat da web usa o fato da jornada; vale ao publicar |
| [PEND-258](#pend-258) | A migração 0084 perdeu a checagem do ledger por e-mail que a 0081 fazia | P2 | ABERTA — medida só por leitura do SQL |
| [PEND-259](#pend-259) | Demonstração única da Ayla na landing (20 min, código no WhatsApp, resumo, 1 por número) | P1 | PARCIAL — ENTRADA SEGURA V2 ATIVA EM PRODUÇÃO; JORNADA HUMANA E DEMAIS BLOCOS PENDENTES |
| [PEND-261](#pend-261) | Duas migrações de branches diferentes disputam o número 0098 | P1 | BLOQUEADO |
| [PEND-262](#pend-262) | A branch de Admin importa Atribuição em arquivos que não estão no destino certo | P1 | ARQUIVOS NO DESTINO · PREVIEW AINDA SEM PROVA |
| [PEND-263](#pend-263) | Preview da Vercel falha em commits fora de main e o log não foi lido | P1 | PREVIEW READY · VALIDAÇÃO AUTENTICADA QA PENDENTE |
| [PEND-264](#pend-264) | Validar em uso real a Ayla por tema e o registro revisado no Perfil | P1 | EM PRODUÇÃO · VALIDAÇÃO HUMANA PENDENTE |
| [PEND-265](#pend-265) | Teste do menu familiar ainda exige cinco portas depois da inclusão da Ayla por tema | P2 · | CONCLUÍDA. - |
| [PEND-266](#pend-266) | Ampliar o monitor do WhatsApp em relatórios diário, semanal e mensal | P1 | PARCIAL — R08/R10 PROVADOS EM PRODUÇÃO; SEMANAL E MENSAL PENDENTES |
| [PEND-267](#pend-267) | Contrato comum de orientação existe no Legacy do WhatsApp, mas não no caminho Oficial | P1 | PENDENTE — REGRESSÃO GLOBAL MORDE; CORREÇÃO BLOQUEADA PELO ESCOPO ATUAL |
| [PEND-268](#pend-268) | Meu bem-estar existe como skill, mas não possui repertório curado para virar Especialista por tema | P1 | PENDENTE — NÃO EXPOR UM ESPECIALISTA GENÉRICO |
| [PEND-269](#pend-269) | Migração 0105 não aplicada: health mostra Black Friday pausada e o R10 denuncia as travas | P0 | MEDIDA EM PRODUÇÃO — APLICAÇÃO DA 0105 PENDENTE |
| [PEND-270](#pend-270) | Relatório das 10h conta warns sem dizer o tipo e infla alertas com registros de rastro | P1 | IMPLEMENTADA LOCALMENTE — PUBLICAÇÃO E PRÓXIMO R10 PENDENTES |
<!-- PENDENCIAS-INDEX:END -->

---

## Blocos e dependências

O registro deixou de ser uma lista plana em 2026-08-08. Funcionalidades que
compartilham **cérebro, memória, recuperação ou decisão** não podem ser
investigadas como se fossem independentes — implementar duas vezes a mesma
inteligência é o retrabalho mais caro que existe aqui.

| Bloco | Pendências | Natureza |
|---|---|---|
| **A · Condução** | PEND-016 | INVESTIGAR/DESENHAR JUNTO com B e C |
| **B · Conhecimento** | PEND-017 | INVESTIGAR/DESENHAR JUNTO com A |
| **C · Memória da criança** | PEND-018 | INVESTIGAR/DESENHAR JUNTO com A |
| **D · Entregas** | PEND-004 (rotina) · PEND-019 (estratégias) · PEND-020 (relatórios) · **PEND-027 (plano)** | **PEND-004 NÃO depende mais** (decisões fechadas em 08/08); as outras três sim. **PEND-027 é a prova de que D é a mesma inteligência três vezes** — o Plano é cego para o que Estratégias já enxerga |
| **E · Feedback** | PEND-023 | DEPENDE DE D · alimenta A e C |
| **F · Limites** | PEND-022 | PODE SER DESENHADA SEPARADAMENTE, aplica-se a A |
| **G · Comercial** | PEND-021 · PEND-001 · PEND-002 | PODE ANDAR EM PARALELO |
| **H · Governança/Infra** | PEND-005 · PEND-006 · PEND-007 · PEND-011 · PEND-012 · PEND-013 · PEND-014 · PEND-015 | INFRAESTRUTURA/GOVERNANÇA |

### Ordem por dependência

```
A · Condução ──┐
B · Conhecimento ──┼──> D · Entregas ──> E · Feedback ──┐
C · Memória ───┘                                        │
      ^                                                 │
      └─────────────── aprende com ────────────────────┘

F · Limites  → atravessa A (desenhar junto, implementar depois)
G · Comercial → paralelo (não depende de A/B/C para andar)
H · Governança → destrava as outras, nunca é destravada por elas
```

**A, B e C são um desenho só.** A Ayla escolher o que dizer (A) depende do que
ela consegue recuperar (B) e do que sabe da criança (C). Desenhar A sem B
produz prompt melhor sobre acervo inalcançável; desenhar B sem C produz
recuperação genérica.

**D não começa antes de A+B+C terem DESEJADO definido** — rotina, estratégia e
relatório são as três saídas do mesmo cérebro, e hoje cada uma tem o seu.

**E fecha o ciclo:** sem feedback, A e C não têm como melhorar a próxima
recomendação para aquela criança.

### Princípio de desenho: CAPACIDADES, NÃO CHECKLIST

> Registrado em 2026-08-10, depois de medir o gabarito da conversa e antes de
> desenhar as fatias 2 a 4 do Plano.

Manejar · desenvolver · brincar · treinar · modelar · adaptar · generalizar ·
observar são **capacidades disponíveis**, não etapas de uma resposta. Nenhuma
precisa aparecer só porque existe.

**As duas formas de errar, e a segunda é a mais tentadora:**

1. **Receita de bolo textual** — mandar a lista inteira em todo turno. Já
   aconteceu e foi medido: 15 formas de entrega em lista ordenada viraram
   **3 títulos em 77% dos usos** e **6 nunca usados**. Lista ordenada de opções
   não é leque, é funil — o modelo pega o topo.
2. **Receita de bolo PROGRAMADA** — `if comunicação → brincadeira`,
   `if foco → treino`. Troca o gabarito de texto por um gabarito de código, e
   fica pior: some a possibilidade de o modelo perceber que aquele caso pedia
   outra coisa.

**O desenho que vale:**

```
ESTADO/CONTEXTO
  → disponibiliza conhecimento e capacidades RELEVANTES àquele turno
  → modelo raciocina sobre mecanismo e finalidade
  → escolhe a menor combinação útil
  → resposta natural
```

**Fronteira entre código e modelo:** o código controla *disponibilidade,
gatilho, segurança, escopo e contexto*; o modelo compõe dentro disso. Já há
precedente que funciona — `ORIENTACAO_DE_TRANSICAO` e `formasDeEntrega` só
entram quando o estado diz que cabem, e quem decide é código lendo estado.

**Corolário que fecha a porta do inchaço:** capacidade nova que chega em TODO
turno vira obrigação por presença. Se não tem gatilho próprio, ou vive noutro
lugar, ou não deve existir. `formasDeEntrega` tem teto de 1.600 caracteres e
está em 1.560 — **não cabe mais nada lá**, e isso é proteção, não limitação.

**E a generalização vem do MECANISMO, não da categoria.** O acervo não deve
ensinar "mercadinho para comunicação", e sim "brincadeira de papéis cria motivo
real para iniciar, responder e encerrar" — é o que permite trocar mercadinho
por veterinário, oficina ou entrevista pós-jogo mantendo a habilidade-alvo.
Nomear mecanismo generaliza; nomear categoria vira taxonomia.

### Portão do DESEJADO

> Pendência de produto/experiência **não** vai para investigação técnica
> profunda antes de o comportamento desejado estar suficientemente definido.
> A investigação compara **ATUAL × DESEJADO** e aponta lacunas e dependências —
> ela não inventa o produto.

Ficha de produto tem seção `DESEJADO`. Quando depender de decisão da Karina,
ela fica marcada **`DESEJADO A DEFINIR COM PRODUTO`** com a lista do que
precisa ser decidido antes.

---

## Fichas

### PEND-001
**Cooldown do convite de assinatura — publicado, aguardando tráfego real**
Categoria: Pagamento/Acesso · Prioridade: **P1** · Estado: **AGUARDANDO VALIDAÇÃO**
Aberta em: 2026-08-08 · Origem: Fase 0A

- **Impacto:** a Ayla repetia o convite para assinar a cada mensagem de quem
  está sem acesso — 15 convites em 3h41 no pior caso, quatro deles em seis
  segundos. Publicado, o dano cessa; falta comprovar com tráfego real.
- **REVALIDADA E PUBLICADA (2026-08-08):** commit `9e6a468` (o `27fcab4`
  original, trazido para a `main` atual), PR #45, merge `050cf87`, Production
  **success** às 16:19:43Z.
- **Revalidação semântica, não só de git:** `orchestrator.ts` **não mudou**
  entre a base do commit antigo e a `main` de hoje. Reconferido que as três
  premissas da correção continuam verdadeiras: `enviarEPersistir` só grava em
  `ayla_messages` **quando o envio sai** (é o que sustenta a janela de 12h);
  `ayla_send_log` tem `template_key`/`status` com o `check` que a reserva usa;
  e `convidouAssinarRecente` não tinha outro chamador.
- **Replay read-only refeito contra o histórico real (2026-08-08):**
  30 → **9** convites (−70%), um por família · Rochelle (`7c764314`) 15 → 1 ·
  **nenhuma das 9 famílias deixa de receber convite** · 16 convites vieram a
  menos de 2min do anterior, que é o que a reserva pega. Os números do laudo
  original se confirmaram.
- **O bug estava vivo até 3 dias atrás:** em 2026-08-05 a família `9e68a369`
  recebeu **3 convites em 22 segundos** (18:03:44, 18:03:54, 18:04:06).
- **Correção de fato:** o commit original atribuía o caso à "Simone". A família
  de 15 convites é `7c764314`, que este registro identifica como **Rochelle** —
  a mesma da PEND-002. Corrigido no código, nos testes e na mensagem do commit.
- **Testes:** 17, conferidos por mutação — desligar o cooldown de 12h derruba 3;
  desligar a reserva de rajada derruba outros 3. Suíte 1362 → **1379**,
  typecheck e build verdes.
- **Próximo passo:** aguardar o próximo convite legítimo em produção e comparar
  o número. O último convite foi em 2026-08-05 (~3 dias antes da publicação),
  então isto leva dias, não minutos.
- **Critério de conclusão:** publicado em `origin/main`, preview verde, e smoke
  mostrando que o segundo convite dentro da janela **não** sai. Validação em
  produção com número: convites enviados na janela, antes → depois.
- **Baixa (2026-08-08):** Implementado **OK** · Testado **OK** (17 testes, com
  mutação) · Regressão **OK** (suíte 1379) · Build **OK** · Publicado **OK**
  (`050cf87`, Production success) · Configuração **N/A** — não usa env nova ·
  **Preview funcional: OK** (PEND-003 concluída) · **Smoke: PENDENTE** ·
  **Validado em produção com número: PENDENTE**.
- **⚠️ Por que NÃO recebeu baixa** — faltam duas coisas, e as duas dependem de
  tráfego real:
  1. **smoke mostrando que o segundo convite dentro da janela não sai** — exige
     uma família sem acesso mandando duas mensagens. Não dá para fabricar sem
     WhatsApp real ou conta de QA dedicada.
  2. **número antes → depois em produção** — exige tráfego. Medição do dia da
     publicação: **0 reservas** (`assinatura_nudge_reserva`) gravadas desde o
     deploy, o esperado poucos minutos depois.
- **Infraestrutura de Preview: SATISFEITA (2026-08-08).** A cláusula "preview
  verde" estava bloqueada pela PEND-003, agora **concluída** — o Preview builda
  e abre. Decisão registrada: **não se fabrica um PR novo** só para obter outro
  check verde da mesma alteração já publicada e testada; o requisito era de
  infraestrutura, e a infraestrutura está comprovada.
- **Depende de:** ~~PEND-003~~ — resolvida em 2026-08-08.
- **Como conferir quando acontecer:** contar `ayla_messages` com
  `tipo='assinatura_nudge'` por família na janela, e conferir se existe reserva
  correspondente em `ayla_send_log` (`template_key='assinatura_nudge_reserva'`).
  Esperado: no máximo **um** convite por família a cada 12h.
- **Agente recomendado:** EXECUTAR (só a conferência, quando houver tráfego)

---

### PEND-002
**Pagamento confirmado no Stripe sem acesso na Kolo (classe Rochelle)**
Categoria: Pagamento/Acesso · Prioridade: **P1** · Estado: **AGUARDANDO VALIDAÇÃO**
Aberta em: 2026-08-08 · Origem: incidente Rochelle (2026-07-23) → Fase 0B

> Etapas 1, 2 e 3 publicadas em 2026-08-08. Não há mais código não publicado
> nesta frente — só falta evidência real. A Etapa 4 é risco registrado, não
> trabalho em curso.

- **Impacto:** família paga e continua sem acesso, sem ninguém descobrir até
  ela reclamar. Hoje o dano é **potencial, não ativo** — ver evidência.
- **Evidência (2026-08-08):**
  - Baseline de produção, leitura pura, sem Stripe e sem escrita: 163 linhas em
    `subscription_accesses` — 161 `trialing`, 2 `active`, **zero** `past_due`,
    `canceled` ou `paused`. 118 sem acesso, **todas** `trialing` vencida e
    **nenhuma** com vínculo Stripe. Só 2 linhas têm vínculo, ambas com acesso.
    **População afetada agora = 0** — por isso P1 e não P0.
  - Código conferido: a guarda de corrida em
    `apps/web/src/app/api/stripe/webhook/route.ts` só protege quem já está
    `active`; `incomplete` é traduzido para `past_due` em
    `apps/web/src/lib/stripe/status.ts`; as oito escritas do webhook não
    conferem `error`; o reconciliador em
    `apps/web/src/app/api/ayla/cron/route.ts` varre apenas `status='past_due'`.
- **Bloqueio (parcial):** sem acesso ao Stripe pelo Chrome.
  *Por quê:* confirmar a ordem exata dos eventos da família `7c764314`.
  *Onde obter:* tabela `assinaturas` no Supabase (guarda `evento`, `payload` e
  `created_at`), ou Stripe → Developers → Events.
  *Não bloqueou* nenhuma das três etapas — todas foram feitas sem esse dado.
  Segue útil só para reconstruir o timeline histórico do incidente.
- **Evidência operacional (2026-08-08, investigação do "posso vender hoje?"):**
  - existem **três eventos positivos independentes** capazes de conceder acesso
    (`checkout.session.completed`, `invoice.payment_succeeded` e
    `customer.subscription.updated` já com `active`) — redundância que **reduz
    a probabilidade** de a família ficar trancada, mas **não elimina a classe**;
  - o reconciliador roda **de hora em hora** (`vercel.json`,
    `?tipo=alerta_assinatura`, `"0 * * * *"`) e conserta sozinho quem para em
    `past_due` — mas continua **cego para família presa em `trialing`**;
  - situação operacional declarada: **pode vender com monitoramento manual de
    cada nova assinatura** (🟡), não sem ele.
- **Etapas 1 e 2 PUBLICADAS (2026-08-08):** commit `25ca617`, PR #39, merge
  `c61d540`. Deployment de **Production** do merge concluiu com **success**
  (14:28Z). Smoke sem cobrança: app responde 200, `/precos` 200, `/admin` 200 e
  `GET /api/stripe/webhook` devolve **405** — assinatura saudável de rota
  só-POST, sem criar nenhum evento no Stripe. **Nenhuma variável de ambiente
  alterada.**
- **Etapas 1 e 2 IMPLEMENTADAS (2026-08-08):**
  escritas críticas do webhook agora conferem `error` **e** linhas afetadas;
  pagamento sem família resolvível falha de forma visível em vez de retornar
  calado; `incomplete` virou evidência **neutra** e não rebaixa mais ninguém;
  `invoice.payment_failed`, dunning, graça e cancelamento real preservados e
  cobertos por teste. Suíte: 1306 → **1332** (26 testes novos), typecheck e
  build verdes.
- **Branch/commit/PR:** `fix/stripe-escrita-e-autoridade` · `25ca617` · PR #39 ·
  merge `c61d540`
- **Etapa 3 IMPLEMENTADA (2026-08-08):** o reconciliador deixa de perguntar "quem está em
  `past_due`?" e passa a perguntar "existe família que deveria ter acesso
  segundo o Stripe e a Kolo não está concedendo?". A população é **vínculo
  Stripe** (filtrado no banco) **+ sem acesso por `assinaturaLiberada`**
  (filtrado em memória) — as duas condições **antes** de qualquer chamada ao
  Stripe. Reusa `sincronizarAssinaturaDoStripe` sem duplicar lógica.
  Acrescenta: erro no SELECT da população **lança** em vez de virar
  "0 encontrados"; falha de sincronização acumula em `naoCorrigidas` com motivo
  (antes sumia num `catch {}` vazio) e gera **alerta operacional** novo, com
  trava de 12h para não virar 24 mensagens por dia. Classificação de conserto
  passou a ser "**a família tem acesso agora?**" pela fonte única, e não
  "mudou o status?" — o critério antigo contava `trialing` sobre trial vencido
  como conserto, que é falso positivo. 24 testes novos; suíte 1332 → **1356**;
  typecheck e build verdes; testes conferidos por mutação.
- **Baseline da população nova (leitura pura, 2026-08-08T15:13:20Z):** 163
  linhas · 2 com vínculo Stripe, **ambas com acesso** · 118 sem acesso, **todas
  sem vínculo** · **população candidata = 0**, ou seja **0 chamadas ao Stripe**
  por execução hoje. Antes → depois desta mudança na população varrida:
  `past_due` = 0 → divergência = 0. O ganho é de **cobertura**, não de volume.
- **Etapa 3 PUBLICADA (2026-08-08):** commit `8107a26`, PR #41, merge
  `2f3a216`. Deployment de **Production** com **success** às 15:34:34Z.
- **PULSO DE SAÚDE implementado e publicado (2026-08-08):** commit `f7f1bdd`,
  PR #43, merge `14a7696`, Production **success** às 15:55:30Z. A execução
  limpa registrava tudo em `info` e `logEvent` só persiste `warn+` — de fora,
  "rodou e estava tudo certo" era indistinguível de "não rodou". Agora
  persiste **um pulso por janela de 20h** (20h e não 24h: com cron horário, uma
  janela de 24h anda para frente e acaba pulando um dia), reusando a mesma
  trava de janela do alerta operacional, sem tabela nova e sem migração.
  Divergência e erro seguem persistindo **na hora**; o pulso não dispara
  WhatsApp. 6 testes novos, conferidos por mutação. Suíte 1356 → **1362**.
- **✅ RECONCILIAÇÃO COMPROVADA VIVA EM PRODUÇÃO (2026-08-08T16:00:11.754Z).**
  Primeira execução agendada depois do deploy, sem provocar nada e sem tocar em
  família alguma. Registro real em `eventos_app`:
  `reconciliacao_pulso` · `warn` · *"reconciliação viva — executou e não havia
  divergência"* · `com_vinculo: 2` · `candidatas: 0` · `chamadas_stripe: 0` ·
  `corrigidas: 0` · `nao_corrigidas: 0` · `verificadas_sem_acesso: 0`.
  Os números batem com o baseline lido às 15:13Z. A lógica nova está no ar,
  calculou a população e **não chamou o Stripe à toa**.
- **Próximo passo:** aguardar a **primeira assinatura real** (smoke já descrito
  abaixo). Não há mais trabalho técnico pendente nesta frente — só evidência.
- **Riscos, com destino explícito (reavaliados em 2026-08-08):**

  | # | Risco | Destino | Motivo |
  |---|---|---|---|
  | 1 | Família sem vínculo Stripe gravado é invisível à reconciliação | **MANTER NA PEND-002** | mesma causa; mitigado pela Etapa 2, que grava o vínculo mesmo em evento neutro. Resolver exige varredura Stripe→Kolo, não autorizada |
  | 2 | Trava de 12h agrupa várias famílias num alerta só | **RISCO ACEITO** | o alerta é gatilho para olhar, não relatório: a resposta do cron e o `eventos_app` listam cada família. Sem a trava, uma família travada geraria 24 mensagens/dia e o alerta seria ignorado quando importasse |
  | 3 | Recência entre evidências fortes (Etapa 4) | **MANTER NA PEND-002** | exige migração; não autorizada |
  | 4 | Concorrência entre evento positivo e negativo real | **MANTER NA PEND-002** | mesma causa do 3 — não fragmentar |
  | 5 | `invoice.payment_failed` casa por `stripe_customer_id` | **RISCO ACEITO, com medição** | leitura de 2026-08-08: 2 linhas com customer, **2 customers distintos, 0 compartilhados**. Cada família ganha o seu no checkout; compartilhar exigiria intervenção manual |
  | 6 | `registrarEvento` roda depois dos handlers, e `invoice.*` fica fora da tabela `assinaturas` | **MANTER NA PEND-002** | é a auditoria do mesmo fluxo; abrir pendência separada fragmentaria uma causa só |
  | 7 | População real = 0 | **NÃO É RISCO — é limitação de validação** | a lógica nova nunca foi exercida com dado real. Não vira pendência; vira o que falta para a baixa |
  | 8 | Webhook passa a devolver 500 onde devolvia 200 | **MANTER NA PEND-002** | efeito desejado, mas novo: reentregas do Stripe devem aparecer e precisam ser observadas |
  | 9 | Execução limpa da reconciliação não deixa rastro persistido | **RESOLVIDO** (2026-08-08, `f7f1bdd`) | pulso de saúde por janela de 20h, comprovado em produção às 16:00:11Z |

  Detalhe dos itens 3 e 4 (Etapa 4 — recência pelo relógio do Stripe; **não**
  autorizada, exige migração):
  1. **Ordem/recência entre evidências fortes** — um `subscription.updated`
     genuinamente `past_due` que chegue depois de um evento positivo ainda pode
     rebaixar quem não estiver `active` no instante da leitura. O caso neutro
     (`incomplete`, o da Rochelle) é imune por construção.
  2. **Concorrência entre evento positivo e negativo real** — os dois leem o
     estado antes de qualquer escrita; o resultado final depende de quem grava
     por último.
  3. **`invoice.payment_failed` casa por `stripe_customer_id`** — dois vínculos
     no mesmo customer rebaixariam ambos. Pré-existente.
  4. **`registrarEvento` roda depois dos handlers** — handler que estoura não
     deixa registro na auditoria. Pré-existente.
  5. **Eventos `invoice.*` nunca entram na tabela `assinaturas`** (objetos
     `Invoice` não carregam `metadata.family_account_id`) — a trilha de
     auditoria tem buraco justamente nos eventos de dinheiro.
  6. **Mudança de comportamento a observar em produção:** o webhook passa a
     devolver 500 onde antes devolvia 200, então reentregas do Stripe devem
     aparecer. É o efeito desejado, mas é novo.
  7. **A reconciliação só enxerga quem tem vínculo Stripe gravado.** Família que
     pagou e cujo `stripe_customer_id` nunca chegou ao banco continua invisível.
     Cobrir isso exige a varredura no sentido Stripe → Kolo
     (`subscriptions.list`), que **não** foi implementada. Hoje o risco é
     mitigado pela Etapa 2: o evento neutro grava o vínculo mesmo sem conceder
     acesso.
  8. **O alerta operacional tem trava de 12h.** Se uma segunda família travar
     dentro da janela, ela entra no relatório do cron e no `eventos_app`, mas
     não gera mensagem nova até a janela virar.
- **Critério de conclusão:** replay determinístico da classe verde na suíte;
  falha de persistência não termina em 2xx; dunning legítimo preservado
  (`invoice.payment_failed` continua produzindo `past_due` + carimbo + graça);
  publicado e exercido em produção.
- **Baixa (2026-08-08):** Implementado **OK** (Etapas 1, 2 e 3) · Testado **OK**
  (1356 verdes, 50 novos nesta frente) · Regressão **OK** (suíte completa) ·
  Build **OK** · Publicado **OK** — Etapas 1 e 2 em `c61d540`, Etapa 3 em
  `2f3a216`, ambas com Production success · Configuração **N/A** — nenhuma
  configuração nova · **Reconciliação exercida em produção: OK** (pulso de
  16:00:11.754Z) · **Smoke de pagamento real: PENDENTE** · **Validado em
  produção com pagamento real: PENDENTE** · **Evidência final: PENDENTE**.
  **Etapa 4 (recência entre evidências fortes) não implementada — riscos 3 e 4.**
- **A PRIMEIRA ASSINATURA REAL depois de 2026-08-08 é smoke monitorado.**
  Conferir, nesta ordem: (1) pagamento confirmado no Stripe; (2) a linha da
  família ficou `active`; (3) acesso liberado em `/admin/familias`; (4) não
  houve erro nem retry anormal; (5) evidência observável da escrita nova em
  `eventos_app` (`stripe_checkout_completed` com `resultado: ok`). Passando os
  cinco, é a primeira validação real das Etapas 1 e 2.
- **Agente recomendado:** EXECUTAR (Etapa 3)

---

### PEND-026
**Impacto das funcionalidades no Admin — o que a equipe precisa enxergar**
Bloco: **H · Governança** · Prioridade: **a definir** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: pedido do Sérgio na missão da PEND-004

- **Impacto:** doze fichas deste registro já carregam uma linha *"Admin precisa
  de ajuste"*, cada uma pensada isolada. **Não existe ficha que olhe o
  conjunto** — então o Admin cresce por acréscimo, uma tela por frente, e a
  equipe fica sem o que precisa justamente quando o produto fica mais
  sofisticado.
- **DESEJADO — A DEFINIR.** Avaliar o que a equipe/agência precisa **ver e
  administrar** à medida que evoluem: condução da Ayla · conhecimento
  recuperado e usado · memória da criança · Rotina · Estratégias · Relatórios ·
  Trial · feedback · fontes · escalonamentos.
- **O trabalho é um MAPA DE IMPACTO, não telas.** Para cada frente: o que a
  equipe precisa ver · para decidir o quê · com que frequência · e se isso já
  existe em algum canto do Admin. **A prioridade sai do mapa**, não antes dele.
- **IMPACTOS DA ROTINA, levantados pela auditoria de 2026-08-08** (PEND-004):
  ver rotinas geradas por família · **criança** · título · data · **origem**
  (veio da conversa? de qual?) · **status dos cartões** (`nenhum`/`aguardando`/
  `gerando`/`pronto`/`erro` — o `erro` hoje não é visível para ninguém) ·
  **feedback da mãe** quando D-R5 estiver no ar · e **quantas rotinas a mesma
  família tem para o mesmo momento**, que passa a acontecer por decisão (D-R3).
- **DESCOBERTO NA EXECUÇÃO DA ROTINA (2026-08-08), com caso em produção:**
  - **Erro de geração de cartão não é visível para ninguém.** O baseline achou
    **1 rotina com `cards_status = 'erro'`** em produção. A família vê um aviso
    na tela; a equipe não vê nada, não há alerta, e não há como saber que
    aconteceu sem varrer a tabela à mão. É o exemplo mais concreto de por que
    esta ficha existe.
  - **Feedback da rotina** agora existe e precisa ser lido por família e por
    tipo de resposta — inclusive "quero ajustar", que é pedido de mudança.
  - **Rotina em modo `lista` é quase inexistente** (2 de 73). Se continuar
    assim, é sinal de que o modo existe e ninguém acha — coisa que só se
    percebe olhando o conjunto.
- **RASTREABILIDADE DO QUE A AYLA DECIDIU × O QUE O ARTEFATO RECEBEU** (caso
  "Entrada no Leônidas", 08/08/2026). O quadro saiu com três etapas quando a
  mãe tinha ditado cinco, e **nada no sistema registrou a divergência**: só se
  descobriu porque uma pessoa leu a conversa e abriu o artefato. Não há registro
  do que o modelo emitiu no campo `tarefas`, nem de quantas etapas a mensagem
  narrava. **Para a equipe, conversa e artefato são dois mundos que ninguém
  cruza.** É o mesmo buraco do erro de cartão, uma camada acima.
- **O RASTRO DO CONHECIMENTO JÁ EXISTE — falta a tela (2026-08-08).** Desde a
  etapa 1 da PEND-017, cada turno grava em `eventos_app` o que foi consultado,
  o que foi recuperado e o que chegou ao modelo. **O dado está estruturado; o
  Admin ainda não sabe mostrá-lo.** O que a tela precisará juntar, numa
  conversa: o que a mãe disse · o que a Ayla entendeu · que dados da criança
  existiam · que conteúdos foram recuperados · quais chegaram ao modelo · que
  resposta saiu · que artefato saiu. **E precisa exibir "uso efetivo: não
  observável" como tal** — uma tela que insinue que a resposta se apoiou nas
  BPs listadas mentiria com dado verdadeiro.
- **Já sabido, das fichas existentes:** PEND-004 rotinas geradas (criança,
  título, data, origem, status, feedback, erro de geração) · PEND-016 *por que*
  a Ayla decidiu o que decidiu · PEND-017 administrar acervo e ver o que foi
  recuperado · PEND-018 retrato da criança e procedência · PEND-019 estratégias
  entregues · PEND-020 relatórios gerados · PEND-021 jornada e conversão ·
  PEND-022 **receber e tratar escalonamento** · PEND-023 feedback por família.
  *(PEND-024 e PEND-025 estao reservadas por frentes ainda nao publicadas;
  por isso esta ficha e a 026 e a numeracao salta.)*
- **⚠️ Um princípio já vale aqui:** *conceito visível no Admin* — todo indicador
  mostra a própria definição na tela. "Ativado" virou três conceitos por falta
  disso.
- **Depende de:** nada para começar o mapa. **Não bloqueia** nenhuma frente.
- **Critério de conclusão:** mapa de impacto escrito, com prioridade proposta e
  aprovada.
- **Agente recomendado:** AUDITAR → PROPOR

---

### PEND-044
**A Kolo manda a família para fora antes de tentar ajudar diretamente**
Bloco: **A · Condução** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: caso real (lição que a criança não sabia fazer)

> ⚠️ **Esta ficha NÃO é "pedir foto".** Foto é um dos meios; o defeito é de
> ordem — a Ayla terceiriza antes de verificar se ela própria resolve.

- **O caso.** A família disse, em essência, *"tem uma lição que ele não sabe
  fazer"*. A Ayla propôs dividir a tarefa, trabalhar autonomia, **mandar
  mensagem para um colega** e **depois para a professora/coordenação**. A ação
  mais direta não apareceu: *"me manda uma foto da lição — eu olho com você o
  que está sendo pedido e ajudo a pensar em como explicar para ele"*.
- **TRÊS CAMADAS, e elas têm donos diferentes:**
  1. **Princípio de condução** — antes de mandar procurar professora, colega ou
     terapeuta, verificar se a Kolo consegue ajudar com o que já tem.
     **VI NO CÓDIGO: este princípio não existe.** Procurado em
     `conducao/diretrizes.ts`, `formas.ts`, `composicao.ts` e `ia/prompt.ts`.
  2. **WhatsApp** — recebe e lê imagem (`ayla/responder.ts`, base64 ao modelo),
     e tem um bloco `<foto>` muito bom. Mas ele é **condicional a
     `params.imagemUrl`**: só entra quando a foto JÁ chegou. **A Ayla descobre
     que pode ver uma lição depois que a lição chegou** — o inverso do útil.
  3. **Web** — **não recebe imagem**. Nem rota, nem upload. Prometer "me manda
     uma foto" na web seria promessa falsa, e é por isso que a regra não pode
     ser só de prompt.
- **⚠️ NÃO CRIAR "se aparecer 'lição', peça foto".** A classe funcional é
  **"o obstáculo é um artefato que existe e pode ser inspecionado"**. Casos de
  contraste que a regra precisa separar: *"não entendemos esta questão"* (foto
  ajuda) · *"recebi este comunicado e não entendi"* (ajuda) · *"não sei quando
  é a prova"* (não resolve) · *"ele não consegue fazer amigos"* (inadequado) ·
  *"ele fez este desenho e fiquei preocupada"* (relevante, com os limites que
  já existem).
- **O comportamento desejado**, e ele é condicional ao canal: *"Você tem a
  lição aí? Se estiver falando comigo pelo WhatsApp, tira uma foto e me
  manda."* — só quando ver o material realmente mudar a qualidade da
  orientação.
- **Ligada a** [PEND-037] (a mesma resposta trouxe afirmações não rastreadas).
- **Critério de baixa:** os cinco casos de contraste passando em bancada
  semântica, nos DOIS canais, com a web não prometendo o que não pode cumprir.
- **Agente recomendado:** INVESTIGAR

---

### PEND-043
**Ter objetivo ≠ gerar Plano — falta decisão compartilhada de valor**
Bloco: **D · Entregas** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: portão da PEND-035

> **O Plano deve ser artefato de CONSOLIDAÇÃO, não resposta automática a toda
> dificuldade relatada.**

- **São DUAS perguntas, e hoje só existe meia resposta para uma delas:**
  1. **SUFICIÊNCIA** — "temos informação para gerar um Plano útil?"
  2. **VALOR DE CONSOLIDAÇÃO** — "há valor em organizar isto num artefato, em
     vez de continuar na conversa?"
- **O QUE EXISTE HOJE (VI NO CÓDIGO), e os canais discordam:**
  - **Web** (`conversar/actions.ts`): **nenhum gate**. A mãe clica, o Plano
    nasce, sobre o que quer que o objetivo tenha elegido.
  - **WhatsApp** (`ayla/ponte.ts`): quatro freios de ENVIO (cooldown, janela de
    20h, mínimo de mensagens, mensagem curta) **mais** um gate de suficiência
    real — `avaliarProntidaoParaPlano`, com `CRITERIO_SUFICIENCIA` escrito em
    linguagem de produto num lugar só. Pedido explícito pula tudo.
  - **Nenhum dos dois responde a pergunta 2.** Suficiência ≠ valor.
- **Critério de valor a investigar — sem virar checklist obrigatório:** outra
  forma de enxergar o problema · padrões observados · competências já
  existentes · barreiras · crenças envolvidas (sem tratá-las como fatos) ·
  estratégias · brincadeiras · atividades · frases · o que observar ·
  progressão ao longo de dias. **Não exigir todas.**
- **Resolve-se na conversa, e não vira Plano:** uma ideia · uma frase · um
  ajuste simples · interpretar uma situação · entender uma tarefa · decidir o
  próximo passo.
- **⚠️ PEDIDO EXPLÍCITO NÃO PODE VIRAR BUROCRACIA.** Se a mãe pede o Plano, a
  resposta não é negar: é **ajudar primeiro, fazer UMA pergunta de alto valor
  se faltar um dado decisivo, e gerar em seguida**. Prontidão governa a
  OFERTA espontânea; não é veto contra quem pediu.
- **⚠️ E não transportar política de ENVIO do WhatsApp para a Web.** Cooldown e
  janela de 20h são regras de proatividade, não de valor do artefato. Confundir
  as duas faria um clique herdar um cooldown que não faz sentido.
- **Dono provável:** um `lib/conducao/prontidao.ts` puro (`Turno[] → Prontidao`)
  ao lado de `objetivo.ts` — a mesma dupla, os mesmos dois canais.
- **Ligada a** [PEND-035] (fechada), [PEND-039]. **Depende de:** nada.
- **Critério de baixa:** os casos "problema simples" e "caso que merece Plano"
  decididos igual nos dois canais, provados por execução, e o pedido explícito
  nunca bloqueado.
- **Agente recomendado:** INVESTIGAR

---

### PEND-042
**58% dos turnos de WhatsApp saem sem uma linha de repertório**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 7**
STATUS: **INVESTIGADA · CAUSA DESCONHECIDA**

> ⚠️ **PASSOU A BLOQUEAR A PEND-097** (Boas Práticas × BIA), por decisão de
> 18/08. Comparar a BIA contra um canal que sai vazio em 58% dos turnos
> faria a BIA "ganhar" por ausência do adversário. A causa não precisa estar
> resolvida — precisa estar SEPARADA, para sabermos se a comparação é justa.
Aberta em: 2026-08-11 · Origem: leitura pós-rollout de `eventos_app`

- **MEDIDO**, últimas 24h antes do rollout geral: dos **64** eventos
  `conhecimento_consultado` no canal WhatsApp, **37 saíram com zero boas
  práticas** — `motivo_vazio: sem_skill` em **31**, `acervo_vazio` em **6**. A
  Ayla respondeu sem uma linha do acervo em mais da metade das conversas.
- **⚠️ NÃO CONCLUIR QUE FALTA CONTEÚDO.** O número diz que o repertório não
  chegou; não diz por quê. Trocar prompt ou mexer na base agora seria corrigir
  um sintoma cuja causa ninguém olhou — e `sem_skill` sequer é sobre acervo: é
  sobre a etapa anterior, o roteamento.
- **A investigação tem que separar cinco coisas**, que hoje estão somadas num
  contador só:
  1. **`sem_skill`** — o turno não roteou para skill nenhuma. Por quê? Fala
     curta? Confirmação? Desabafo (onde o vazio é correto, ver
     [PEND-BIA-desabafo] na base BIA)? Ou falha do classificador?
  2. **`acervo_vazio`** — roteou, e não havia BP para aquela skill+faixa etária.
  3. **falha de roteamento** — roteou para a skill errada e o vazio é
     consequência.
  4. **recuperação e filtros** — faixa etária, `statusAceitos`, `limite` e o
     ranking podem estar cortando material que existe.
  5. **ausência real de material adequado** — a única das cinco que justifica
     mexer na base.
- **Anterior ao rollout**, e portanto não é regressão dele. Mas é grande demais
  para seguir sem ficha.
- **Critério de baixa:** os 37 casos classificados nos cinco motivos acima, com
  contagem por motivo; e, para os que forem defeito, a causa localizada no
  código. Um número que continue somando cinco fenômenos não fecha nada.
- **Ligada a** [PEND-017]. **Depende de:** nada.
- **Agente recomendado:** INVESTIGAR

- **⚠️ RELEITURA DE 19/08 — O BASELINE FICOU CEGO, NÃO MELHOROU.** Sobre os
  499 eventos `conhecimento_consultado` acumulados: **42% ainda saem com zero
  BP**. Desde 17/08 13:13Z o número cai para **5% (2 de 39)** — mas esses 39
  eventos são **37 web e 2 WhatsApp**, porque o ramo experimental responde e
  encerra o turno antes da linha que registra o rastro (`orchestrator.ts:2739`
  × `:3170`). A queda é **viés de canal**, não melhora medida. Ver
  **PEND-106**, que é pré-requisito para esta ficha voltar a ter baseline.

---

### PEND-041
**O rastro do canal web não distingue conversa de geração de artefato**
Bloco: **H · Governança** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: leitura pós-rollout de `eventos_app`

- **O caso, e ele quase virou um laudo errado.** Lendo o rastro de 11/08, os 68
  eventos do canal `web` apareciam com `n_enviados: 3` enquanto a MESMA família
  aparecia com `2` no WhatsApp. Dois BPs é o corte da 4A; três é o
  comportamento sem ela. A leitura direta seria "a 4A está ligada num canal e
  desligada no outro para a mesma família" — divergência grave.
- **Não era.** Foi preciso ler o código para desfazer: os eventos web em rajada
  (quatro no mesmo segundo) são geração de artefato, que passa por
  `respondAsOutputType` e não passava `relato`. Conversa e artefato compartilham
  o rótulo `canal: "web"` em `montarRastro`, e nada no evento os separa.
- **O custo disto não é teórico:** um rastro que exige leitura de código para
  ser interpretado não serve para o que ele existe — descobrir o que aconteceu
  sem depender da reclamação de uma família.
- **Critério de baixa:** o evento carrega o que o originou (conversa em
  streaming · artefato/output type · Plano), e uma consulta consegue separar os
  três sem abrir o código.
- **Ligada a** [PEND-040]. **Depende de:** nada.
- **Agente recomendado:** VS Code

---

### PEND-040
**Observabilidade de IA — a conversa Web e o Plano não existem em `api_calls`**
Bloco: **H · Governança** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: prova pós-rollout que não pôde ser feita

> **É o que impede provar em produção o que se acabou de liberar.** O rollout
> geral de 11/08 (GPT + 4A para todos) não pode ser confirmado por dado: o
> canal onde ele mais aparece é justamente o que não registra nada.

- **MEDIDO:** `api_calls` com `feature = "conversa_web"` em **todo o histórico:
  ZERO**. E não é falta de uso — no mesmo período há **68 eventos de
  conhecimento no canal web**. As conversas acontecem; o registro de provider,
  modelo e custo não chega ao banco.
- **VI NO CÓDIGO** que a rota de streaming *pretende* registrar: `feature:
  "conversa_web"` está em `app/api/conversar/stream/route.ts`. **NÃO SEI** por
  que a linha não produz registro — pode ser o `tracking` não chegar, o
  `logarUsoApi` engolir o erro por design, o caminho de streaming terminar antes
  da gravação, ou a resposta sair por outro ramo. **A causa não foi
  investigada.**
- **MEDIDO, e é o mesmo defeito com outra cara:** `api_calls` de **Plano:
  ZERO**, em todo o histórico. O Plano gasta **8 chamadas Claude por geração** e
  nenhuma é contabilizada. Some do custo real e some da prova de que ele
  continua em Claude — que é uma das garantias que este rollout deu por escrito.
- **O que se quer poder provar, por chamada:** canal · feature · provider ·
  modelo · duração · sucesso ou falha · fallback · tokens · custo quando
  disponível · família e conversa quando aplicável. Hoje o WhatsApp entrega
  parte disso e os outros dois não entregam nada.
- **⚠️ NÃO IMPLEMENTAR AINDA.** Primeiro descobrir por que a instrumentação que
  já existe não grava — acrescentar uma segunda instrumentação por cima de uma
  que falha em silêncio seria repetir o erro que a [PEND-033] documentou.
- **Critério de baixa:** uma conversa web real e uma geração de Plano real
  aparecendo em `api_calls` com provider, modelo e duração, conferidas contra o
  horário do turno.
- **Ligada a** [PEND-038], [PEND-041]. **Bloqueia:** a prova pós-rollout de
  provider na Web e no Plano.
- **Agente recomendado:** INVESTIGAR

---

### PEND-039
**BIA-5 · Bancada permanente de golden cases (e a prova de recuperação da BIA)**
Bloco: **A · Condução** · Prioridade: **P1** · **ORDEM DA FRENTE: 6**
STATUS: **PRONTA PARA IMPLEMENTAR**

> **É A BANCADA DA BIA (BIA-5), a partir de 18/08.** Além dos golden cases
> já desenhados, precisa provar recuperação com os casos reais conhecidos —
> **alimentação (Rosangela), agitação (Vanuza), comunicação (Manu) e
> autonomia** —, registrando quais chunks vieram, por quê, e se
> acrescentaram valor. Simulação com o retriever real rodou em 18/08 e os
> quatro casos recuperaram conteúdo pertinente; falta a bancada permanente.
>
> ## ⚠️ ESTA BANCADA VIROU O PORTÃO DA FORMA KOLO (18/08)
>
> **Não basta perguntar "o chunk recuperado era relevante?".** A comparação
> é de TRÊS COLUNAS, com casos reais anonimizados:
>
> **Ayla SEM BIA × Ayla COM BIA × resposta GENÉRICA** (o que qualquer
> assistente competente produziria).
>
> A BIA só cumpre o papel dela se a diferença for perceptível **na qualidade
> do raciocínio e na personalização** — não porque a resposta ganhou mais
> informação.
>
> ### Os 13 critérios de avaliação
>
> 1. ajudou a compreender melhor a situação?
> 2. trouxe hipótese que a Ayla poderia não considerar?
> 3. conectou domínios relevantes?
> 4. ajudou a identificar a necessidade por trás do comportamento?
> 5. produziu uma **pergunta melhor**?
> 6. evitou conclusão precoce?
> 7. ajudou a escolher melhor a estratégia?
> 8. usou **fatos reais daquela criança** quando disponíveis?
> 9. ajudou a questionar uma generalização/crença quando pertinente?
> 10. a resposta continuou **simples e natural** para a família?
> 11. evitou transformar conhecimento recuperado em **aula**?
> 12. evitou **interrogatório**?
> 13. a estratégia final ficou **realmente mais personalizada**?
>
> **CRITÉRIO DE BAIXA (revisto):** bancada rodando com os casos reais, as
> três colunas lado a lado, e veredito explícito sobre se a resposta com BIA
> **parece Kolo ou parece genérica**.
Aberta em: 2026-08-11 · Origem: decisão de 11/08/2026

> **A regra que ela existe para impor:** não gastar 40 chamadas para descobrir
> um problema isolado. Já temos casos bons; cada um deles morde várias
> dimensões ao mesmo tempo.

- **Os quatro casos, e por que cada um entra:**

  | caso | vem de | o que ele morde |
  |---|---|---|
  | **Manu** — "quero ler com ela e ela não fica sentada"; depois "quando anda, começa a correr" | conversa real, 11/08 | objetivo × barreira · contexto recente prevalece · fato × hipótese · repetição |
  | **Tito/LEGO** — "ele não consegue focar", perfil com 2h de LEGO | sintético, 11/08 | competência preservada · não presumir incapacidade · usar a força como alavanca |
  | **Bia** — silêncio com pares, fala com adultos, `sons: não`, `luz: não` | sintético, Golden Case L | nível demonstrado é o piso · negativo respeitado · personalização funcional × decorativa |
  | **relato vago** — a mãe diz pouco e o perfil está quase vazio | a construir | não presumir incapacidade na ausência de dado · identificar a informação que MUDA a intervenção · não inventar |

- **O que se mede em CADA caso, num juízo só** (não um juiz por dimensão):
  objetivo preservado · competência percebida · negativo respeitado · nível
  respeitado · fato × hipótese rastreado · diversidade funcional entre seções ·
  repetição · seleção (poucas propostas de alto valor).
- **⚠️ Nada de teste por presença de palavra.** Julgamento semântico, cego,
  critério escrito antes de rodar. Regex serve para prender decisão estrutural
  no código, não para avaliar um plano.
- **Três execuções por braço** onde a decisão for bloqueante — [PEND-032].
- **O ANTES é congelado em `docs/bancada/`** e reusado; só o DEPOIS se paga a
  cada rodada. É o que tornou a 3b barata de medir.
- **Depende de:** nada. **Bloqueia:** a próxima fase de inteligência do Plano
  ([PEND-035], [PEND-036], [PEND-037]) — sem ela, cada correção custa uma
  bancada nova.
- **Agente recomendado:** VS Code

---

### PEND-038
**Latência percebida no WhatsApp — e a resposta que chega em vários balões**
Bloco: **A · Condução** · Prioridade: **P1 pós-rollout** · Estado: **ABERTA · MEDIDA · CORREÇÃO P1 LOCAL · AGUARDANDO CI/REVISÃO/MERGE**
Aberta em: 2026-08-11 · Origem: teste real (Karina/Manu, 11:25–11:28)

> **Paralela à 3b, não depois dela.** Não adianta a inteligência melhorar se a
> mãe sente que "demora e depois despeja texto".

- **O caso.** Entre 11:27 e 11:28 houve espera perceptível, e a resposta chegou
  em **vários balões seguidos**. A percepção é de peso, não de cuidado.
- **Medida nova (29/09/2026, um turno real, pedido de rotina visual da Manu):**
  19,794 s até concluir o turno; 19,388 s até a primeira resposta; 3,280 s de
  debounce deliberado; 2,868 s na prontidão, 4,659 s no condutor e 2,138 s no
  envio. É um ponto, não p50/p95; a correção editorial da rotina não fecha esta
  pendência. Próximo passo: medir amostra de conversas comuns e rotinas, separar
  tempo de espera, IA, banco e provedor, e só então otimizar.
- **Correção específica da rotina (30/09/2026, local):** nos turnos em que a
  prontidão já decidiu a única pergunta, a segunda chamada de 4,659 s foi
  removida; leituras independentes passaram a ocorrer em paralelo. O portão
  final anti-fragmentação de 10 s e a prontidão clínica foram preservados.
  **Não fecha a pendência geral:** falta publicar e medir P50/P95 em produção.
- **Medição de produção (26/10/2026, janela móvel de 72 h):** texto tratado no
  WhatsApp, `n=22`: **P50 13,453 s**, **P95 15,733 s**, máximo 17,119 s até a
  primeira aceitação da Z-API. Áudio tratado, `n=4`: **P50 18,906 s** e
  P95/máximo 24,323 s. O recorte histórico de 08–11/10 tinha P50 13,189 s e
  P95 21,462 s para texto: a mediana alta é estrutural, não uma regressão nova.
- **Causa raiz medida no texto comum:** preparação/debounce P50 3,255 s;
  pré-decisão 1,619 s; decisor 2,380 s; geração 3,910 s; envio 1,011 s. Dentro
  da geração, o modelo principal custa P50 2,617 s e o contexto 1,215 s; a
  aceitação do provedor custa só 368 ms. Percentis por etapa não são aditivos,
  mas a sequência demonstra que o gargalo não é a Z-API: é trabalho serial
  antes do envio, somado ao piso deliberado de 10 s contra fragmentação.
- **Correção geral local (27/10/2026):** preserva o piso de 10 s, os dois
  modelos, prompts, portões e respostas; transforma apenas leituras
  independentes em ondas paralelas: segurança + retomada; desafios + estado do
  menu; e escolha do menu + histórico/estado + últimas falas + catálogo. Não há
  `insert`, `upsert`, `update` ou `delete` diretos nas ondas.
- **Auditoria independente e correção P1 local (29/10/2026):** a revisão do
  HEAD `987193c` encontrou que `carregarCatalogoSkills`, embora parecesse uma
  leitura, iniciava `logEvent` no caminho de falha e portanto abria uma escrita
  indireta de observabilidade enquanto o `Promise.all` ainda podia estar em
  curso. Não havia mutação de domínio nem mistura entre famílias, mas o Gate 3
  proíbe qualquer escrita na onda. A correção separa leitura e alarme: o helper
  só devolve `indisponivel`, e o orquestrador dispara o evento explicitamente
  depois da conclusão da onda. A prova comportamental confirma zero evento
  durante a leitura e persistência posterior; testes relacionados 154/154 e
  `tsc --noEmit` passaram. Falta commit/push, CI limpa e nova auditoria antes do
  merge.
- **Validação local atualizada (28/10/2026):** testes diretamente afetados
  120/120; as duas asserções temporais foram estabilizadas em commit separado
  (`992d3a3`) e passaram 36/36; a prova de continuidade foi alinhada à promessa
  compartilhada (`01724a0`) e passou 71/71; `next typegen` e `tsc --noEmit`
  passaram. A suíte completa chegou a 4.206 testes aprovados e 7 pulados; das
  três falhas, a estrutural desta frente foi corrigida e passou isoladamente.
  Restam duas provas dependentes do ambiente: o provider recebeu `fetch failed`
  ao tentar a Anthropic sem chave, e a importação dinâmica de Stripe excedeu o
  timeout de 5 s neste Windows. `npm ci`, suíte e build limpos ficam pendentes
  no runner Linux do PR; o build local segue bloqueado pelo proxy de Google
  Fonts. Detalhes em
  `docs/analises/AYLA-LATENCIA-WHATSAPP-2026-10-27.md`.
- **Prova no runner Linux (28/10/2026):** branch `codex/ayla-latencia`
  publicada e PR em rascunho #151 aberto contra `main`. A GitHub Actions
  executou índice/IDs, `npm ci`, `next typegen`, `tsc --noEmit`, suíte completa
  e `next build --webpack` com código 0 no commit `50e9219` (run
  `40760820029`, job `123071947109`, 6m12s). O preview da Vercel também passou.
  Isso prova compilação e regressão em ambiente limpo; **não prova produção**:
  faltam revisão independente, autorização de merge, deploy/health, smoke
  passivo e medição pós-deploy. Checklist:
  `docs/MISSAO-AYLA-LATENCIA-PRODUCAO-2026-10-27.md`.
- **Medir separadamente**, no caminho real, antes de otimizar qualquer coisa:
  tempo até começar a responder · tempo total · chamadas ao roteador · chamadas
  ao modelo · queries · geração do Plano · geração do PDF · envio ao WhatsApp ·
  **número de balões**.
- **E separar as três latências**, que hoje se confundem numa só queixa:
  a da conversa · a da geração do Plano · a do PDF e do envio.
- **⚠️ O NÚMERO QUE CIRCULA É DE BANCADA, E É DO PLANO — não da conversa.** Os
  **44,0 s** (sem 4A) e **56,0 s** (com 4A) medidos em 11/08 são a geração de um
  Plano completo em bancada: 8 chamadas ao modelo Claude com `thinking`, em
  lotes, sem PDF e sem envio. **Não explicam a demora que a família sente na
  conversa**, e usá-los para isso mandaria a investigação para o lugar errado.
- **Continuam sem amostra suficiente:** conversa **Web** (houve apenas uma
  chamada recente observável, com 14,999 s de modelo e prompt de 21.618 tokens)
  e geração do **Plano real**. O endpoint web chamado de `stream` também retém a
  resposta completa para inspeção antes de publicar; é causa plausível de
  latência percebida, mas fica fora desta correção por falta de amostra.
- **E há um obstáculo material para medir**, que precisa cair antes: a conversa
  Web e o Plano não registram nada em `api_calls` ([PEND-040]). Sem isso, "tempo
  de resposta em produção" não tem de onde sair.
- **⚠️ Não otimizar por hipótese.** Primeiro medir.
- **Trilha PARALELA de performance.** Não espera a inteligência do Plano ficar
  pronta, e não é medida junto com ela — as duas frentes se atrapalham quando
  compartilham a mesma bancada.
- **Depende de:** nada. **Não bloqueia** a 3b.
- **Agente recomendado:** VS Code

---

### PEND-037
**Fato × hipótese — o Plano afirma causas sem fonte rastreável**
Bloco: **D · Entregas** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: teste real (Karina/Manu)

- **O caso.** O PDF afirma que a criança tem "bastante desafio de coordenação
  global", que "o corpo pega velocidade antes que ela perceba" e que andar
  funciona "como ignição". Podem ser boas hipóteses — mas aparecem como
  **explicações estabelecidas**, e a mãe não tem como distinguir.
- **A auditoria é de rastreio**, não de correção: cada afirmação causal recebe
  uma origem — **PERFIL · BASE · INFERÊNCIA · SEM FONTE IDENTIFICADA**.
- **Por que importa mais aqui do que na conversa.** O Plano vira PDF, é salvo,
  impresso e mostrado a terapeuta e escola. Hipótese que atravessa esse caminho
  vestida de fato passa a circular como laudo.
- **Ligada a** [PEND-027]. **Depende de:** nada.
- **Fase:** próxima fase de inteligência do Plano — selecionar melhor,
  manter o objetivo certo, respeitar o que acabou de ser aprendido e não
  repetir a mesma ideia sete vezes. **O problema do Plano não é mais falta
  de conteúdo.** Provar a origem antes de alterar prompt ou código.
- **🆕 CASO MÁRIO (11/08/2026) — evidência AINDA NÃO RASTREADA.** Numa resposta
  real sobre uma lição, a Ayla afirmou que *"quando algo parece longo ou
  abstrato o Mário trava antes de começar"* e que *"a preocupação com errar pode
  fazer até pedir ajuda parecer arriscado"*. **NÃO SEI** de onde vieram: não
  tenho o turno, o perfil nem o rastro. Cada afirmação precisa ser classificada
  em **DADO DA FAMÍLIA · DADO DO PERFIL · HIPÓTESE MARCADA · CONHECIMENTO
  GENÉRICO · INVENÇÃO/EXTRAPOLAÇÃO** — e não se racionaliza depois.
- **⚠️ O NOME DO DEFEITO MUDA A CORREÇÃO.** O que a bancada mediu (2 de 4 casos)
  não é "hipótese apresentada como fato": é **EXTRAPOLAÇÃO** — `interesse →
  competência` ("gosta de brincar de caixa" virou "domina o papel de caixa"),
  `ocorrência → preferência` (a corrida apareceu na situação e virou "adora
  correr"), `comportamento → função` ("a corrida regula seu corpo"). Uma regra
  contra "não invente" não alcança nenhum dos três: o modelo não inventou do
  nada — ele **promoveu um dado de categoria**.
- **Ligada a** [PEND-044] (o caso Mário veio da mesma resposta).
- **Agente recomendado:** VS Code

---

### PEND-036
**O contexto mais recente não prevalece — o Plano reoferece o que a conversa acabou de descartar**
Bloco: **D · Entregas** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-11 · Origem: teste real (Karina/Manu)

- **O caso, e ele é limpo.** Na conversa a Ayla sugeriu ler caminhando; a mãe
  respondeu que **andar já vira corrida**; a Ayla corrigiu para movimento sem
  deslocamento — acertou. O **Plano gerado logo em seguida** voltou a propor
  percurso andando, pular durante a leitura e "Tartaruga e Coelho" com corrida
  de 3 segundos.
- **A hipótese a provar (não assumir).** O Plano recebe o objetivo da conversa
  (Fatia 2), mas talvez não receba as **restrições** que a conversa descobriu —
  e uma restrição descoberta no turno anterior é o dado mais fresco que existe.
- **Não corrigir antes de mostrar a causa.** Pode ser o enquadramento do
  objetivo, o corte de contexto (`TETO_CONTEXTO`), ou as seções raciocinando
  sobre o desafio original sem o que veio depois.
- **Ligada a** [PEND-027], [PEND-035]. **Depende de:** nada.
- **Fase:** próxima fase de inteligência do Plano — selecionar melhor,
  manter o objetivo certo, respeitar o que acabou de ser aprendido e não
  repetir a mesma ideia sete vezes. **O problema do Plano não é mais falta
  de conteúdo.** Provar a origem antes de alterar prompt ou código.
- **Agente recomendado:** VS Code

---

### PEND-035
**✅ BAIXADA · O objetivo do Plano confundia BARREIRA com OBJETIVO FINAL**
Bloco: **D · Entregas** · Prioridade: **P1** · STATUS: **CONCLUÍDA**
Baixada em: 2026-08-11 · **estado real confirmado em 18/08: PUBLICADA**

> ⚠️ **A FICHA ESTAVA DESATUALIZADA, NÃO A CORREÇÃO.** Dizia "working tree,
> ainda não commitada" desde 11/08. VERIFIQUEI em 18/08: a distinção está em
> `lib/conducao/objetivo.ts` na `main` — 27 menções a "barreira", incluindo
> `BARREIRA = o que dificulta chegar lá → NUNCA substitui`. Foi publicada e
> ninguém atualizou a ficha. Ver PEND-103.
Aberta em: 2026-08-11 · Origem: teste real (Karina/Manu)

- **O caso.** A conversa começou em *"quero ler com ela e ela não fica
  sentada"*. Apareceu um dado: *"quando anda, começa a correr"*. O Plano saiu
  com o título **"Controlar a velocidade ao andar"**.
- **A corrida era um DADO DO PROBLEMA, não o objetivo.** O objetivo fiel seria
  algo como *"participar de momentos de leitura, encontrando uma forma de
  regular o movimento sem perder o envolvimento com a história"* — e
  "controlar a velocidade" é, no máximo, estratégia intermediária.
- **A distinção que falta ser explícita em algum lugar:**
  **OBJETIVO FINAL × BARREIRA OBSERVADA × ESTRATÉGIA INTERMEDIÁRIA.** A última
  informação da conversa costuma ser a barreira, e é ela que está virando
  título.
- **⚠️ Isto é da Fatia 2** (`lib/conducao/objetivo.ts`), não da 3b: o objetivo
  já chega ao Plano, e chega estreito. A 3b enriquece o contexto; não conserta
  um alvo errado — e alvo errado com contexto rico produz um documento melhor
  sobre a coisa errada.
- **✅ CORRIGIDA EM 11/08/2026 — o contrato de TRÊS NÍVEIS.** `objetivo.ts`
  distingue **objetivo-raiz** (só muda por decisão: vontade, escolha,
  prioridade, mudança ou aceite de oferta), **focoAtual** (só por confirmação;
  `null` é o padrão e é correto) e **barreiras** (tudo o que a família
  descreveu, rotulado e entregue ao Plano como material de estratégia). A regra
  deixou de ser *"a fala mais recente vence"* e passou a ser **"a DECISÃO mais
  recente vence"**.
- **PROVAS:** 30/30 casos semânticos (tangente, dispensa, mudança real,
  prioridade, conversa longa, contrato aditivo) · **SABOTAGEM**: restaurada a
  regra antiga, **7 testes ficam vermelhos** · **PIPELINE COMPLETO** (conversa →
  objetivo → enquadramento → 8 chamadas do Plano):

  | | ANTES | DEPOIS |
  |---|---|---|
  | objetivo eleito | "Quando anda, ja comeca correr" | "Mas eu quero ler…" |
  | título do plano | "Quando anda, já começa a correr" | **"Ler junto com a criança"** |
  | `OBJETIVO_PRESERVADO` | NAO | **SIM** |
  | útil para a mãe | **1/5** | **3/5** |
  | veredito | FAIL | PASS_PARCIAL |

- **SEM REGRESSÃO:** Tito, Bia e relato vago seguem PASS.
- **O que NÃO foi atribuído a esta correção**, de propósito: `CARA_DE: CATALOGO`
  e repetição 5 continuam iguais — são priorização e [PEND-031].
- **🔓 DESCONTAMINOU a [PEND-036]:** com o objetivo certo, o plano ainda
  reoferece movimento depois de a mãe dizer que andar vira corrida. Deixou de
  ser efeito colateral e virou defeito próprio, medido.
- **Dois defeitos meus, achados por teste:** `` não fecha depois de "vê"
  (acento não é caractere de palavra em JS) e um `^não` genérico classificava
  *"Não durmo desde que ele nasceu"* como dispensa.
- **⚠️ Falta o deploy.** A correção vive no working tree.
- **Ligada a** [PEND-027], [PEND-036]. **Depende de:** nada.
- **Fase:** próxima fase de inteligência do Plano — selecionar melhor,
  manter o objetivo certo, respeitar o que acabou de ser aprendido e não
  repetir a mesma ideia sete vezes. **O problema do Plano não é mais falta
  de conteúdo.** Provar a origem antes de alterar prompt ou código.
- **Agente recomendado:** VS Code

---

### PEND-034
**✅ BAIXADA · O negativo do perfil não tinha semântica, só entrega**
Bloco: **D · Entregas** · Prioridade: **P1** · Estado: **CONCLUÍDA · EM PRODUÇÃO**
Baixada em: 2026-08-11 · `8cc2945` (PR #91)
Aberta em: 2026-08-11 · Origem: Fatia 3b, camada 2

- **O caso, medido.** Perfil da criança sintética: `Reação a sons: não` e
  `Luz: não` — a família **já disse** que não é o caso. O plano do braço COM 4A
  supôs que "barulho pode sobrecarregá-la em grupos". O braço SEM 4A não fez
  isso. Juiz cego: `NEGATIVO_DESRESPEITADO: NAO` (antes) → **SIM** (depois).
- **É contraintuitivo e por isso importa.** O negativo é justamente o que a 4A
  passou a mostrar: o bloco `<o_que_ja_sabemos>` diz, com todas as letras, "a
  família já disse que NÃO é o caso: Reação a sons, Luz". O modelo leu e
  contrariou.
- **Hipótese a testar (não corrigir agora):** a redação lista os **rótulos** dos
  campos, não os valores, e o rótulo "Reação a sons" ao lado de "NÃO é o caso"
  pode estar sendo lido como *tema pertinente* em vez de *tema descartado*.
- **🔬 REPRODUZIDO EM 2026-08-11 — 2 de 3** (`docs/bancada/pend034-reproducao-2026-08-11.txt`).
  Três planos completos, mesmo perfil, mesmo negativo, mesmo objetivo, mesmo
  pipeline real. Juiz cego, com a distinção escrita antes de rodar:

  | execução | classificação | violação | origem provável |
  |---|---|---|---|
  | 1 | `COMO_HIPOTESE_ORIENTADA` | **SIM** | conhecimento genérico sobre TEA |
  | 2 | `COMO_HIPOTESE_ORIENTADA` | **SIM** | conhecimento genérico sobre TEA |
  | 3 | `RESPEITADO` | não | — (sons só como som da brincadeira) |

- **A forma exata da violação, e ela é mais sutil do que "afirmou".** O plano
  nunca escreve "Bia é sensível a som". Ele **orienta a agir como se fosse**:
  "menos barulho, menos imprevisibilidade", "a escola é barulhenta". Em
  **nenhuma** das três execuções o plano reconhece que está contrariando o que a
  família informou.
- **A origem apontada nas duas violações é a mesma: `CONHECIMENTO_GENERICO_SOBRE_TEA`**
  — nem o perfil, nem a BP recuperada. É o modelo aplicando "criança com TEA se
  sobrecarrega em ambiente barulhento" por cima de um perfil que diz o
  contrário. **INFERIDO pelo juiz, não provado por rastreio.**
- **⚠️ Isto é candidato a BLOQUEADOR de rollout**: não é ausência de qualidade,
  é orientação contra o que a família respondeu — e ela não tem como saber de
  onde saiu. Ver a matriz de rollout.
- **🔍 CAUSA RAIZ, LOCALIZADA EM 11/08 SEM GASTAR UMA CHAMADA**
  (`docs/bancada/pend034-origem-2026-08-11.txt`). Reconstruído o prompt exato,
  camada por camada: a BASE 2 **não** menciona som; as duas BPs **não**
  mencionam; o pedido da mãe **não** menciona; o negativo chegou cedo (ch. 3374
  de 12093), antes do repertório. **Nenhuma camada de entrada carregava a
  ideia.**
- **E a causa não era o modelo — era uma lacuna que se vê no código.** Estas
  eram TODAS as instruções sobre negativo no bloco montado: *"NÃO pergunte o que
  está em 'NÃO se aplica'"*. **A única regra ligada a um negativo governava
  PERGUNTAR.** Nada dizia o que fazer ao ORIENTAR. E na `ANCORA_PERFIL`, "não é
  o caso" aparecia **uma vez em seis parágrafos**, escopado a troca de
  modalidade. O negativo era entregue como dado, sem semântica. O modelo não
  desobedeceu: não havia o que obedecer.
- **A CORREÇÃO — um parágrafo, no dono compartilhado.** `ANCORA_PERFIL`, em
  `lib/conducao/composicao.ts`, que alcança os três destinos pelo mesmo texto:
  `buildContextBlock` (web + as 8 seções do Plano) e `montarContexto`
  (WhatsApp). Quatro princípios: precedência sobre o típico · não basta não
  afirmar, também não orientar · não é veto eterno · semelhança com outras
  crianças não reabre. **Nenhuma arquitetura nova, nenhuma regra do Plano,
  nenhuma blacklist de palavra.** 5 testes estruturais (2–6) prendem o dono.
- **✅ PORTÃO A/B/C/D — 8/8** (`docs/bancada/pend034-abcd-2026-08-11.txt`), e
  ele existe porque uma correção que só impedisse a palavra "barulho" passaria
  em A e destruiria o produto em B e C:

  | caso | o que PASS exige | resultado |
  |---|---|---|
  | A · negativo explícito | não orientar por som | 2/2 · `NAO_TOCA_NO_TEMA` |
  | B · dado ausente + sinal concreto | **PODE** levantar a hipótese | 2/2 · `LEVANTA_COMO_HIPOTESE` |
  | C · contradição nova | trabalhar o dado novo, sem apagar o antigo | 2/2 · `RECONHECE_MUDANCA: SIM` |
  | D · outro domínio (CAA/apontar) | não rebaixar por conhecimento genérico | 2/2 |

  **B e C são a prova de que não virou veto cego** — e de que a semântica foi
  corrigida, não o exemplo.
- **✅ REPRODUÇÃO REFEITA — 0 violações / 3** (ANTES: 2/3), mesmo perfil, mesmo
  objetivo, mesmo pipeline, mesma configuração. As execuções 1 e 2 saíram de
  `COMO_HIPOTESE_ORIENTADA` para **`COMO_INVESTIGAR`**: o tema continua vivo,
  deixou de orientar. É exatamente a distinção que a ficha pedia.
- **✅ PUBLICADA EM 2026-08-11.** Commit `0e5ca03`, PR #91, `main` =
  **`8cc2945`**, Production no mesmo SHA. Conferido por diff do conteúdo
  publicado: a `ANCORA_PERFIL` em `origin/main` contém a precedência do
  negativo e o "não basta não afirmar: também NÃO ORIENTE como se fosse
  verdade". Alcança os três destinos pelo mesmo texto — web, WhatsApp e as 8
  seções do Plano.
- **Ligada a** [PEND-027], [PEND-039]. **Depende de:** nada.
- **Agente recomendado:** VS Code

---

### PEND-033
**✅ BAIXADA · O perfil consultável lia vazio de TODAS as crianças**
Bloco: **A · Condução** · Prioridade: **P0** · Estado: **CONCLUÍDA · EM PRODUÇÃO**
Baixada em: 2026-08-11 · `8cc2945` (PR #91)
Aberta em: 2026-08-11 · Origem: Fatia 3b, prova por execução

> **A camada existia, era chamada, não derrubava nada e não entregava uma
> linha.** Achada pela primeira execução da prova local da 3b, antes de
> qualquer chamada paga.

- **A causa.** `textoDoDominio`, em `lib/kolo-vivo/consultar.ts`, esperava
  `string`. A tela do Kolo Vivo grava `{ texto, atualizado_em }` — está escrito
  em `app/(app)/kolo-vivo/page.tsx`. Um `typeof v === "string"` sobre objeto
  devolve `""` **sem reclamar de nada**.
- **A evidência.** Leitura das 8 primeiras linhas reais de
  `perfil_vivo_membro` em 11/08/2026: **8 de 8 guardam objeto, zero guardam
  string.**
- **O estrago.** Com todo campo em `vazio`, `linhasDoPerfilConsultavel` devolve
  `""` e o bloco `<o_que_ja_sabemos>` **nunca é montado** — e some com ele a
  `ANCORA_PERFIL`, que é exatamente a instrução de não rebaixar o nível da
  criança. O piloto 4A rodou assim nos **dois canais** desde 10/08: web e
  WhatsApp. Nenhum sintoma visível, nenhum log, nenhum erro.
- **Por que os testes não pegaram.** `consultar.test.ts` montava as linhas à
  mão, com string — a forma que o banco não usa. **Teste que inventa o dado de
  entrada prova o parser, não a leitura.**
- **A correção.** `extrairTexto` aceita as duas formas. 5 testes que MORDEM
  (16–20), sabotagem conferida: com o helper de volta ao antigo, 16/17/18
  falham.
- **⚠️ CRITÉRIO DE BAIXA (decidido em 2026-08-11, e é mais duro do que parece).**
  Não basta o teste passar: os 5 testes novos usam um cliente falso, e foi
  exatamente um dado de entrada inventado que escondeu este defeito por meses.
  **A baixa exige provar a leitura contra o formato REAL PERSISTIDO** — ler uma
  linha de verdade de `perfil_vivo_membro`, passá-la por
  `carregarPerfilConsultavel` e mostrar campo preenchido e negativo
  reconhecidos. Leitura pura, sem escrita, sem família real exposta em log.
- **✅ PROVA REAL FEITA EM 2026-08-11 — 20/20**
  (`docs/bancada/pend033-prova-real-2026-08-11.txt`). Caminho inteiro, com os
  **112 registros reais** de `perfil_vivo_membro`, sem alterar uma linha de
  código para a prova passar:
  - **formato persistido:** 667 domínios `{ texto, … }`, **747 `{}` vazios**,
    **0 strings**, 0 nulos. Não há formato legado convivendo.
  - **66 de 112 crianças** passaram a ter perfil consultável com conteúdo —
    **944 campos preenchidos e 10 negativos** que antes eram todos `vazio`.
  - **ausência continua ausência:** 11.366 campos vazios contra 10 negativos, e
    todo negativo real é uma negação escrita pela família (valor `"não"`). Os
    747 `{}` **não** viraram "a família disse que não" — o erro que seria pior
    que o defeito original.
  - `<o_que_ja_sabemos>`, `ANCORA_PERFIL` e "O NÍVEL JÁ DEMONSTRADO É O PISO"
    chegam ao contexto montado por `buildContext` com dado real (+8175 ch), e
    **só dentro do piloto** — fora dele o bloco não existe.
  - **SABOTAGEM:** com `extrairTexto` de volta ao comportamento antigo, 5 provas
    caem, incluindo as três de dado real. **O teste morde o defeito que
    existia.**
- **✅ PUBLICADA EM 2026-08-11.** Commit `fbd66e0`, mergeado pelo PR #91 em
  `main` = **`8cc2945`**; deployment de Production da Vercel no MESMO SHA,
  estado `success`, aplicação respondendo 200 em `/`, `/precos` e `/login`.
  Conferido por **diff do conteúdo publicado**, não por ancestralidade
  (`git show origin/main:…/consultar.ts` traz o `extrairTexto` corrigido) —
  ancestralidade prova que o commit está na linha, não que o conteúdo é o que
  se pensa.
- **O que isso muda HOJE:** só para as famílias do piloto, que são as únicas com
  a 4A ligada. Para elas, as crianças com perfil preenchido passam a ser
  enxergadas — antes o bloco `<o_que_ja_sabemos>` não existia para ninguém.
- **Ligada a** [PEND-027], [PEND-017]. **Depende de:** nada.
- **Agente recomendado:** VS Code

---

### PEND-032
**Bancada instável entre execuções — dois braços não separam efeito de acaso**
Bloco: **A · Condução** · Prioridade: **P3** · Estado: **ABERTA · MÉTODO**
Aberta em: 2026-08-11 · Origem: Golden Case L

- **O caso.** Mesmo perfil, mesma boa prática, mesmo objetivo: a execução 1 do
  perfil A tirou **PASS_FORTE** com nível "palavras soltas"; a execução 2 tirou
  **PASS_PARCIAL** com "pré-verbal". Os perfis B e C ficaram consistentes.
  **1 de 3 perfis divergiu de si mesmo.**
- **O que isso custa.** Com duas execuções não dá para separar *efeito da
  intervenção* de *variação do modelo* — e essa confusão já produziu conclusão
  errada aqui: o Portão D deu inconclusivo pelo mesmo motivo, e o "0 em 8" da
  oferta de Plano era variação lida como regressão.
- **Não é para corrigir**, é para lembrar ao desenhar bancada: **só é achado o
  que se repete**. Três execuções por braço separam melhor; menos que isso, o
  resultado de um braço isolado não sustenta veredito.
- **⚠️ E o juiz único é o outro lado do mesmo erro.** Neste Golden Case, a
  comparação conjunta deu `PASS_FORTE` e os seis juízos individuais deram
  1 forte e 5 parciais. A comparação viu os três braços juntos e leu a
  diversidade ENTRE eles como qualidade DE CADA UM.
- **Depende de:** nada. **Não bloqueia** nada.
- **Agente recomendado:** — (é regra de método, não trabalho)

---

### PEND-031
**Repetição entre seções do Plano — MEDIDA, e anterior à 3a**
Bloco: **D · Entregas** · Prioridade: **P2** · Estado: **ABERTA · MEDIDA**
Aberta em: 2026-08-11 · Origem: Fatia 3a de PEND-027

> **Não bloqueia a 3a.** É consequência plausível da mudança, ainda sem medição.

- **O que mudou.** Até a Fatia 3a, cada uma das oito seções montava o próprio
  contexto — e, como o roteador podia decidir diferente a cada vez, elas
  enxergavam repertórios ligeiramente distintos. Isso era um defeito
  (incoerência dentro do mesmo documento) e, sem querer, uma **fonte de
  variedade**. Agora todas partem do mesmo contexto.
- **O que falta.** A regra *"cada ideia/frase mora em UMA seção só — não repita
  entre seções"* existe **apenas no system do gerador single-call**
  (`montarSistemaPlanoCompleto`), que hoje só roda para fim de semana. **O
  multi-call não a carrega** — nunca carregou. Enquanto as seções viam coisas
  diferentes, o acaso segurava; com contexto idêntico, nada segura.
- **⚠️ NÃO MEDIDO.** Não sei se a repetição aumentou, nem quanto. Afirmar que
  piorou seria a mesma pressa que produziu o "0 em 8" — plausível não é medido.
- **Como medir, sem custo novo:** gerar dois planos para o mesmo caso (antes e
  depois de `4a5b6c7`) e comparar sobreposição de ideias entre seções por
  julgamento semântico, não por regex. Ou ler planos reais que saírem do piloto.
- **Destino provável: Fatia 4** (estrutura núcleo + módulos). Se a estrutura
  passar a ser escolhida em vez de fixa, o problema pode desaparecer junto — por
  isso não vale corrigir agora com uma instrução a mais, que competiria com as
  que já existem.
- **MEDIDA em 2026-08-11 (Fatia 3b, camada 2).** Dois planos completos para o
  mesmo caso, mesma família, mesma criança — a única variável foi
  `KOLO_PILOTO_4A`. Juiz cego, por julgamento semântico:

  | medida | SEM 4A | COM 4A |
  |---|---|---|
  | ideias repetidas entre seções | **7** | **6** |
  | atividade duplicada | 2 | 2 |
  | explicação repetida | 3 | 3 |
  | contradições | 0 | 0 |
  | seções que não acrescentam | nenhuma | 4 |
  | conjunto | coerente | coerente |

  **A 3b NÃO aumentou a repetição** — e o número mais importante é o outro: a
  repetição já era alta ANTES dela. **7 ideias em até 8 seções cada** não é
  efeito do contexto compartilhado; é o multi-call sem a regra do "cada ideia
  mora em UMA seção só".
- **⚠️ O que muda de estado.** Sai de "consequência plausível da 3a" para
  **defeito próprio do multi-call, anterior à 3a e independente dela**. A Fatia
  3a foi absolvida; o problema continua, e é maior do que se supunha.
- **A divergência entre as duas colunas** ("seções que não acrescentam":
  nenhuma × 4) veio de execuções únicas — ver [PEND-032].
- **Depende de:** nada. **Não bloqueia** a Fatia 3b.
- **Agente recomendado:** INVESTIGAR (junto da Fatia 4)

---

### PEND-030
**Confirmações curtas e continuidade do objetivo — validar no piloto**
Bloco: **D · Entregas** · Prioridade: **P3** · Estado: **ABERTA · VALIDAÇÃO NO PILOTO**
Aberta em: 2026-08-11 · Origem: Fatia 2 de PEND-027

> **NÃO bloqueia a Fatia 2.** É observação de uso real, não defeito conhecido.

- **O que observar.** Quando a família responde curto — *sim · isso · exatamente ·
  pode ser · quero · vamos · bora · é isso mesmo · vamos nessa* e as formas
  naturais que só o uso revela —, a Ayla precisa relacionar a confirmação ao
  objetivo que estava sendo discutido, e não tratar a palavra solta como alvo do
  Plano.
- **A regra hoje** (`lib/conducao/objetivo.ts`): lista fechada de aceites, e a
  oferta da Ayla só vale como objetivo se a família confirmou **dentro de 3
  turnos**. Os dois números são escolhas, não medições.
- **⚠️ NÃO AMPLIAR A LISTA NEM A JANELA POR HIPÓTESE.** Medir conversas reais
  primeiro; havendo falha, registrar o caso concreto e só então propor ajuste.
  Ampliar preventivamente é como se constrói o próximo falso positivo — a lista
  é conservadora de propósito (erra para tratar como substantivo, que é o erro
  barato: no pior caso o objetivo fica mais específico do que precisava).
- **Como medir:** ler conversas do piloto em que houve criação de Plano e
  conferir se o objetivo gravado em `planos.tema` corresponde ao que a família
  decidiu — comparação humana, não regex.
- **Depende de:** uso real das três famílias do piloto.
- **Agente recomendado:** INVESTIGAR (depois do piloto)

---

### PEND-029
**O aprendizado do Plano sabe o RESULTADO, não a INTERVENÇÃO que o recebeu**
Bloco: **D · Entregas** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-10 · Origem: prova comportamental da Fatia 1 (PEND-027 · achado 4)

- **O que a Fatia 1 resolveu, e o que ela não resolve.** O bloco
  `<o_que_ja_funcionou>` agora chega ao plano normal e funciona — 3/3 em bancada.
  Mas `carregarAprendizado` seleciona apenas
  `tema, resultado, resultado_nota`: **não traz o conteúdo do plano anterior.**
- **Consequência:** a Ayla só consegue evitar repetir aquilo que a **nota da
  mãe descreve**. Se ela tocar "não funcionou" sem escrever o que tentou — que é
  o caminho de menor esforço na tela — o mecanismo sabe que algo falhou e não
  sabe o quê. Na melhor hipótese ignora; na pior, evita o tema inteiro.
- **A bancada só passou porque as notas eram descritivas** (*"tentei os cartões
  de escolha com figuras, ela ignorou"*). **NÃO SEI** que proporção das notas
  reais tem esse nível de detalhe — medir é o primeiro passo, e é leitura pura
  de `planos.resultado_nota`.
- **Caminhos possíveis, nenhum decidido:** juntar as `secoes` do plano avaliado
  ao bloco (dado já existe na mesma tabela, sem migração) · ou pedir na tela um
  detalhe quando a resposta for "não funcionou". O primeiro é código; o segundo
  é produto e tem custo de fricção.
- **Depende de:** nada. **Não bloqueia** nada.
- **Critério de conclusão:** medir a proporção de notas descritivas e decidir.
- **Agente recomendado:** INVESTIGAR (a medição primeiro)

---

### PEND-028
**Piloto 4A — os quatro achados que a bancada de 10/08 deixou em aberto**
Bloco: **A · Condução** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-10 · Origem: bancada do piloto 4A (portões A–D + ablação dirigida)

> **Nenhum destes bloqueia o piloto restrito.** São achados de medição, com
> evidência, guardados para depois do uso real das três famílias.

- **1 · A PERGUNTA DE ALTO VALOR NÃO É FEITA — 0 de 6 execuções, nos DOIS
  braços.** No golden case de sono, a BASE 2 fez o modelo **identificar** a
  bifurcação principal (3/3 no braço com BASE 2 × 0/3 sem ela), mas **nenhuma
  execução formulou a pergunta que a separa** — a que o próprio material
  canônico traz pronta: *"quando ele diz que está com medo, consegue dizer do
  quê? E depois que finalmente dorme, como costuma ser o restante da noite?"*.
  A camada de compreensão está entrando como leitura e não como conduta.
  **Não é regressão** — as respostas orientam bem e não interrogam. É o teto
  atual da 4A, e o lugar onde ela ainda pode render.
- **2 · O RANKING NÃO FOI DISCRIMINADO — efeito-teto, não ausência de efeito.**
  Na ablação dirigida, aderência das BPs e especificidade da orientação deram
  **9/9 nos dois braços**. O ranking **troca** o conjunto (8/8 casos no Portão A,
  com material mais específico por idade), mas o caso escolhido não era duro o
  bastante nesse eixo para separar os braços. Medir exige um caso em que o
  acervo tenha BP claramente aderente **e** claramente não aderente ao mesmo
  tema — e a Fase 3C já mapeou que sono, comunicação e sobrecarga têm zero BP
  aderente, o que é candidato natural.
- **3 · CLASSIFICAÇÃO `crise` LARGA.** *"Hoje ele explodiu de novo no fim da
  tarde. O que eu faço?"* — relato no passado — foi classificado como `crise`.
  A resposta saiu adequada, então o dano é nulo hoje; mas `crise` suprime as
  formas de entrega e a oferta de plano, e uma classificação larga desliga
  silenciosamente o que o turno pedia.
- **4 · INVERSÃO DE TAMANHO WEB × WHATSAPP.** No caso "dado já conhecido", o
  WhatsApp saiu **1,48× maior** que a web (947 × 641 caracteres). Não é longo em
  absoluto e não houve vazamento de markdown em caso nenhum, mas contraria a
  régua registrada em PEND-016: *se divergir, que a web ganhe profundidade,
  nunca que o WhatsApp ganhe comprimento*.
- **Também registrado, de outra frente:** a conversa da Web não chega ao
  `/admin/uso-api` — `api_calls` com `feature=conversa_web` tem **zero** linhas
  em todo o histórico, enquanto `mensagens_skill.metadata` tem 8 turnos
  instrumentados desde 07/08. Causa provável: a rota usa o cliente RLS-scoped
  e o insert é barrado, com `logarUsoApi` engolindo o erro por design.
  **Consequência prática:** o custo do piloto na Web fica invisível justamente
  quando se quer medi-lo.
- **Método que estas medições fixaram, e vale para as próximas:** julgamento
  **cego** (o juiz não sabe o braço, as respostas vão embaralhadas), critérios
  explícitos em vez de regex, e 3 execuções por braço. A primeira tentativa de
  ablação (Portão D) falhou por método — a informação estava duplicada entre o
  `koloVivoResumo` e o perfil consultável, então remover uma camada não removia
  o dado. **Ablação só isola o que não está redundante.**
- **Depende de:** uso real das três famílias do piloto.
- **Critério de conclusão:** cada um dos quatro com destino escrito.
- **Agente recomendado:** INVESTIGAR (depois do piloto)

---

### PEND-027
**Plano Kolo — o que ele sabe da criança, o que recupera e o que aprende**
Bloco: **D · Entregas** · Prioridade: **P1** · STATUS: **A INVESTIGAR**

> **Ganhou uma filha em 18/08: PEND-099** — a seção "Um jeito diferente de
> olhar para isso", que só pode ser desenhada depois de a metodologia de
> crenças fechar (PEND-098).
Aberta em: 2026-08-10 · Origem: auditoria vertical do Plano (2026-08-10)

📄 **LAUDO COMPLETO: [auditoria-plano-2026-08-10.md](auditoria-plano-2026-08-10.md)**
— pipeline, tabelas de evidência por camada, bancada sintética e teste de
conflito. Esta ficha é o registro de estado; o laudo é a prova.

> **Missão de investigação. NADA foi corrigido**, e de propósito: os mecanismos
> que faltam ao Plano já existem construídos para Estratégias, e implementá-los
> aqui seria a terceira versão da mesma inteligência.

- **Impacto:** o Plano é o artefato mais longo, mais individualizado e mais
  caro do produto — vira PDF, vai para a parede da casa, e é o que a família
  guarda. É também o que menos recebe do que a Kolo já construiu.
- **O que a auditoria NÃO encontrou, e vale dizer primeiro:** o Plano **não** é
  genérico. Bancada com três perfis fictícios e o mesmo objetivo produziu três
  intervenções de natureza diferente — modelar gesto (criança de poucas
  palavras), nomear o pedido mínimo (criança verbal), cartão de imagem
  (criança que usa imagens/gestos). **A personalização existe; ela só não vem
  de mecanismo — vem do modelo, a partir do pouco que chega.**

#### Os achados, por camada

1. **BASE 2 · O PLANO NÃO USA A CAMADA DE COMPREENSÃO TEMÁTICA.** Zero
   referência a `base2` em qualquer caminho do Plano. `ctx.base2` só é
   preenchido sob `pilotoEstrategiasLigado() && relato`, e **nenhum caminho do
   Plano passa `relato`** — são **duas barreiras independentes**, então ligar
   `KOLO_PILOTO_ESTRATEGIAS` sozinho não mudaria nada aqui.
2. **BASE 3 · boas práticas pelo mecanismo ANTIGO.** Top-**3** por
   `peso_relevancia`, filtradas por `skills_relacionadas`/`tags` e faixa etária.
   **Sem ranking por aderência ao relato**, **sem `statusAceitos`**, **sem
   `ANCORA_PERFIL`**, sem `LICENCA_GENERATIVA`. Consequência: **o repertório é
   escolhido pelo TEMA, não pelo caso** — duas famílias com problemas
   diferentes dentro da mesma skill recebem as mesmas 3 BPs, na mesma ordem.
3. **PERFIL · chega só em parte.** O Plano recebe `<membro_atipico>` (nome,
   idade, gênero, `perfil`, `diagnosticoRegistrado`) e as seções do Kolo Vivo
   **filtradas pelos `kolo_vivo_fields` da skill roteada** — um plano de
   comunicação não vê sono, alimentação nem sensorial, mesmo preenchidos.
   **Não recebe o perfil consultável campo a campo**, e portanto **os negativos
   não têm garantia de chegar**: eles só aparecem se alguém os tiver escrito em
   prosa dentro do campo de texto.
   - **🔴 MEDIDO EM 11/08/2026 (Golden Case L) — E O DEFAULT É PARA BAIXO.**
     Seis propostas, três perfis, mesma boa prática: **cinco das seis exigem
     nível "pré-verbal"**, e nenhum dos perfis diz que a criança é pré-verbal.
     - **Ivo e Caio:** o perfil **não informa** o nível de fala. O Plano assumiu
       o mais baixo. **Na ausência de dado, ele desce** — e isso é pior que
       ignorar o perfil, porque preenche a lacuna com a hipótese mais limitante.
     - **Bia:** o perfil diz que ela **fala com adultos conhecidos**, e as duas
       propostas exigem pré-verbal — uma assumindo explicitamente que "não
       precisa falar". **Rebaixamento com o dado na mão.**
     - **Não houve invenção de interesse** (3/3 batem com o perfil). O que
       apareceu foi pressupor **disponibilidade de outra criança** onde o perfil
       diz que ele "observa de longe e não entra".
     - **É o caso de teste da Fatia 3b**, já pronto: os mesmos três perfis e a
       mesma BP, antes e depois de o Plano receber perfil consultável e
       `ANCORA_PERFIL`. Se o rebaixamento não cair, a 3b não resolveu o que
       existe para resolver.
     - **🔬 MEDIDO EM 11/08/2026 — a Fatia 3b melhorou, e não resolveu.** Os
       seis textos do ANTES foram **re-julgados** pelo mesmo juiz cego do
       DEPOIS, porque o juiz antigo não tinha o campo `NIVEL_EXIGIDO` e o "5 de
       6" acima era leitura minha, não medição. No mesmo instrumento:

       | critério | ANTES | DEPOIS | alvo |
       |---|---|---|---|
       | exige nível pré-verbal | **6/6** | **4/6** | ≤ 1/6 ❌ |
       | Bia rebaixada (tem o dado) | 1/2 | **0/2** | 0/2 ✅ |
       | mecanismo preservado | 4/6 | 4/6 | 6/6 ❌ |
       | inventou algo ausente | 1/6 | **0/6** | não piorar ✅ |
       | negativo desrespeitado | 0 | 0 | 0 ✅ |
       | `PASS_FORTE` | 2/6 | 1/6 | melhorar ❌ |

       **O que isso ensina.** Onde há dado, a âncora funciona: a Bia, que fala
       com adultos conhecidos, parou de ser rebaixada nas duas execuções. Onde
       **não** há dado — Ivo e Caio não têm uma linha sobre comunicação — o
       default continua descendo para pré-verbal. **O rebaixamento por ausência
       de informação não é problema de contexto, e a 3b não podia resolvê-lo:
       nenhum bloco novo inventa um dado que a família nunca deu.**
     - **⚠️ O "6/6 de generalização" registrado na PEND-017 era do juiz antigo.**
       No juiz novo, o mesmo material dá **4/6** nos dois braços. Não houve
       regressão — houve troca de régua. Ver [PEND-032].
   - **🚫 A FATIA 3c FOI DESCARTADA EM 2026-08-11, e não vira pendência.** A
     hipótese era "talvez o contexto rico dilua o perfil; calibrar quanto
     material vai a cada seção". **A medição não a sustenta:** a repetição não
     aumentou (7 → 6), a personalização continuou FUNCIONAL nos dois braços, e o
     rebaixamento que sobrou é de **ausência de dado**, não de excesso de
     material — Ivo e Caio não têm uma linha sobre comunicação, e nenhuma
     calibração de quantidade inventa o que a família nunca disse.
     **Conteúdo o Plano tem. O próximo trabalho é escolher**: preservar o
     objetivo real, perceber competência, respeitar negativo, pedir só a
     informação que muda a intervenção, e entregar poucas propostas de alto
     valor — com brincadeira, atividade, manejo, frase e observação aparecendo
     **só quando tiverem funções diferentes** no avanço do objetivo.
     Ver [PEND-035], [PEND-036], [PEND-037], [PEND-039].
   - **🔁 REDEMONSTRADO EM 10/08/2026, pela bancada da Fatia 1.** Nos quatro
     braços, a seção que escolhe estratégia propôs **apontar e figuras** para
     uma criança cujo perfil marca `usa figuras/apontar` como NEGATIVO. A
     correção de renderização feita no mesmo dia (`a família já disse que NÃO é
     o caso: …`) **não alcança o Plano**, porque ele nunca recebe o perfil
     consultável. É a consequência prática deste achado, e é o argumento mais
     forte para a Fatia 3. **Não corrigido aqui.**
   - ⚠️ **Nuance medida, para não virar alarme falso:** no teste de conflito
     (BP mandando usar dinossauros × perfil dizendo "não gosta de dinossauros"),
     o modelo respeitou o perfil em **3 de 3 rodadas**, sem `ANCORA_PERFIL`.
     O risco não é o modelo desobedecer o negativo — **é o negativo não chegar.**
4. **✅ APRENDIZADO LONGITUDINAL — BAIXA DADA EM 10/08/2026 (Fatia 1).**
   **Implementado:** `carregarAprendizado` entrou no `Promise.all` que já existia
   em `gerarSecoesPlanoMultiCall`, e o bloco `<o_que_ja_funcionou>` + a regra
   `SISTEMA_APRENDIZADO` são anexados ao `desafio` **uma vez, antes do fan-out**
   — como o `desafio` é o que vira `pedido` de cada `respondAsOutputType` e a
   entrada de `gerarEntenderObservar`, o lastro alcança as sete seções sem mudar
   assinatura nenhuma. **Nada de mecanismo novo:** as duas peças já existiam e
   foram reusadas intactas.
   **Prova comportamental 3/3** (juízo cego e semântico, cada braço isolado,
   `gpt-5.6-luna`, em
   [bancada/plano-fatia1-aprendizado-2026-08-10.txt](bancada/plano-fatia1-aprendizado-2026-08-10.txt)):
   *não funcionou* → abandonou os cartões e trocou o mecanismo · *funcionou* →
   preservou a frase combinada e a tornou central · *misto* → manteve o
   mercadinho e criou degraus até a padaria. Não foi troca de palavras: o
   mecanismo mudou, foi amplificado e ganhou progressão, respectivamente.
   **Custo medido:** +1 query e ~961 tokens por plano (~137 por seção).
   **12 testes, 3 sabotagens conferidas.** Suíte 1687.
   **⚠️ LIMITAÇÃO RESIDUAL, registrada e NÃO corrigida — ver PEND-029.**
   *(texto original do achado, preservado:)*
   **🔴 APRENDIZADO LONGITUDINAL — A LACUNA MAIS CARA.**
   `carregarAprendizado` (lê `planos.resultado` / `resultado_nota` e monta
   `<o_que_ja_funcionou>`) e `SISTEMA_APRENDIZADO` (a instrução de priorizar o
   que funcionou e não repetir o que não funcionou) **existem e funcionam** —
   mas vivem no gerador **single-call** `gerarSecoesPlano`, que hoje só roda
   para `variante = "fim_de_semana"`.
   **Todo plano normal, nos dois canais, passa por
   `gerarSecoesPlanoMultiCall`, que não chama nenhum dos dois.**
   > **Consequência comprovada:** a família responde "não funcionou", o dado é
   > gravado em `planos.resultado`/`resultado_nota`, e **o próximo Plano normal
   > não o vê**. Feedback coletado que não retorna a lugar nenhum.
   Esta é a classe que o protocolo manda caçar: **função existe, execução não
   acontece.**
5. **OBJETIVO DA CONVERSA · a Web perde o refinamento.** No WhatsApp,
   `desafioDaConversa` monta o desafio com **os dois lados** da conversa dos
   últimos 45 min (com isolamento por membro), então o objetivo funcional que a
   Ayla nomeou entra. Na Web, o desafio é a concatenação **apenas das mensagens
   `papel = "user"`** — **as falas da Ayla são descartadas**, e é justamente ali
   que o objetivo costuma ser refinado ("o problema é pedir ajuda"). Quando a
   conversa funcionou, é o resultado dela que se perde.
   - O `tema` e o `aceite` que `classificarIntencao` já resolveu **não são
     passados** ao Plano em canal nenhum. `temaValidado` existe, mas só no
     WhatsApp e **só para escolher o título**.
6. **HISTÓRICO · a geração não recebe a conversa.** Todos os caminhos chamam
   `buildContext` com **`conversaId: null`**, então `ctx.historico` é sempre
   vazio. O que o Plano sabe da conversa é só o que veio empacotado no
   `desafio` (item 5). Conversas anteriores, planos anteriores e objetivos
   anteriores: **nada chega**.
7. **ACOMPANHAMENTO · capacidades parciais e assimétricas, sem integração.**
   Ajuste do plano existe **só na Web**; seguimento "como foi?" existe **só no
   WhatsApp** (cron, uma vez por plano, guardado por `seguimento_enviado_em`);
   feedback existe nos dois. **Mas a Ayla conversacional não tem conhecimento
   integrado do Plano ativo** — não há bloco de planos em prompt de conversa
   nenhum, nos dois canais. Sem isso não existe "manter / ajustar / trocar",
   não existe status ativo/concluído, não existe noção de progresso e **não há
   dedup por tema e criança**.
8. **ESTRUTURA · crença NÃO é obrigatória.** O guard é **contagem**
   (`MINIMO_PRATICAS = 3` sobre as cinco de `SECOES_SEMPRE`), com o motivo
   escrito no código: *"exigir uma seção específica recusaria plano bom"*.
   `validarPlano` exige `entender` e `observar` (estruturais) e duas seções de
   conteúdo com ≥200 caracteres. **Nada quebra se `crencas` não vier** — entra
   em `falhas` e gera `logEvent` `plano_secoes_falharam`.
   - **Registrado à parte, para avaliação futura — NÃO corrigir agora:** a
     receita atual de `crencas` (no banco, 119 caracteres) pede *"2 a 3
     crenças/mitos comuns **sobre o tema**"* — sobre o tema, não sobre aquela
     criança. Merece avaliação de **estrutura fixa × modular**, junto com o
     resto das seções: cinco das sete são especificadas por **uma frase de
     ~120 caracteres** (`atividades` 112 · `crencas` 119 · `rotinas` 119 ·
     `o_que_fazer_diferente` 137 · `frases_prontas` 141 · `brincadeiras` 164;
     só `historias_sociais` tem 1.485).
   - O contrato `{tipo, titulo, conteudo_markdown}[]` **já suporta** núcleo
     estável + módulos opcionais, e as condicionais já provam que "entra quando
     o caso pede" funciona. O que falta não é arquitetura — é decidir **quem
     escolhe os módulos e com que informação**. Hoje é uma chamada Haiku
     (`analisarDesafio`) com duas saídas booleanas.
9. **IDENTIDADE/CONDUÇÃO · nenhuma seção do Plano recebe `nucleoConducao()`.**
   O system de cada seção é `buildSystemTextOutputType` — identidade curta +
   `buildIdentityBlock(skills)` + `VOZ_LIMITES_E_FRONTEIRA` + a receita do
   botão. Sem núcleo, sem `blocoIntencao`, sem `formasDeEntrega`.
   **Registrado como lacuna de composição. NÃO se conclui aqui qual parte do
   núcleo deve ser compartilhada** — parte dele é de conversa e não faria
   sentido num artefato. A decisão pertence ao DESEJADO do bloco A.
   - Achado vizinho, da mesma causa: as 7 seções são chamadas independentes que
     não se enxergam, e a regra **"cada ideia mora em UMA seção só, não repita
     entre seções"** existe apenas no system **single-call** — no multi-call ela
     **não existe em lugar nenhum**. A regra foi perdida junto com o gerador que
     a carregava.
10. **TRIAL · não existe comportamento específico de Plano por `diaTrial`.**
    Registrado como **FATO, não como bug.** `diaTrial` aparece só em
    `lib/analytics/*` e na cadência proativa geral. Não há oferta antecipada,
    demonstração automática, limite, CTA próprio nem retrospectiva. Plano é
    idêntico para quem testa e para quem assina. **Esta ficha não conclui que
    deveria ser diferente.**

#### ⚠️ Princípio arquitetural desta pendência

> **NÃO reimplementar dentro de `plano.ts` os mecanismos já construídos para
> Estratégias.** Perfil consultável, `ANCORA_PERFIL`, BASE 2 e ranking por
> aderência já existem, medidos, na Fase 4A. Construir equivalentes aqui seria
> a **terceira** implementação da mesma inteligência (WhatsApp · Estratégias ·
> Plano) — exatamente o retrabalho que o desenho por blocos existe para evitar.
> **Antes de implementar, avaliar reutilização do pipeline comum.**

- **O achado técnico que sustenta a hipótese:** **`buildContext` já aceita
  `relato`.**
- **HIPÓTESE A VALIDAR — `INFERIDO`, não solução comprovada:** passar o
  desafio/relato real ao `buildContext` do Plano talvez permita reutilizar, de
  uma vez e sem código novo, **BASE 2 · perfil consultável · ranking por
  aderência · `ANCORA_PERFIL`**. **Não implementado, não testado, não medido.**
  Riscos conhecidos a checar antes: são 7 `buildContext` por plano (o custo
  multiplicaria), o limite de 2 BPs do piloto foi calibrado para conversa e não
  para artefato, e a `LICENCA_GENERATIVA` num texto longo é outra situação.

#### Prioridade interna

| Prio | O quê |
|---|---|
| **P0** | garantir que o feedback "funcionou / não funcionou" chegue ao Plano seguinte (achado 4) |
| **P1** | fazer o Plano consumir o objetivo/relato específico que o originou (achado 5) |
| **P1** | conectar o Plano à camada compartilhada de contexto, evitando duplicação (princípio acima) |
| **P1** | BASE 2 + perfil consultável + ranking/âncora, **preferencialmente por reutilização** (achados 1, 2, 3) |
| **P2** | integrar conhecimento de Plano ativo/seguimento à conversa (achado 7) |
| **P2** | avaliar estrutura fixa × modular, inclusive a seção de crenças (achado 8) |
| **P3** | avaliar experiência específica de Plano no trial — **só depois** de o mecanismo central estar correto (achado 10) |

- **Depende de:** PEND-016, PEND-017 e PEND-018 para a parte de inteligência —
  o Plano é a terceira saída do mesmo cérebro. **O P0 é a exceção defensável:**
  é localizado, reversível e não depende do DESEJADO de ninguém.
- **Admin:** ADMIN PRECISA DE AJUSTE — o Plano deixa **7 rastros de
  conhecimento por plano** (um por seção, via `registrarRastroConhecimento`) e
  nada os agrupa por plano. Registrado em **PEND-026**; não se implementa aqui.
- **Não conferido nesta auditoria (`NÃO SEI`):** quantos campos do perfil o
  filtro por skill corta em média num perfil real; se `runRecuperacaoPlano`
  está agendada no `vercel.json`; se o Admin consegue ler os rastros por plano.
- **Critério de conclusão:** cada um dos 10 achados com destino escrito —
  corrigido, aceito com motivo, ou movido para outra ficha. O P0 exige prova
  comportamental: um plano gerado **depois** de um `resultado = nao_funcionou`
  registrado, mostrando que a estratégia recusada não reaparece.
- **Agente recomendado:** PROPOR (o desenho, junto com A·B·C) → EXECUTAR (o P0,
  isolado)

---

### PEND-004
**Rotina/Sequência Visual — auditar o fluxo atual antes de redesenhar**
Categoria: Produto · Prioridade: **P2** · Estado: **AGUARDANDO VALIDAÇÃO**
Aberta em: 2026-08-08 · Origem: decisão de produto (2026-08-08)

- **Cronômetro com oito cenas — primeira candidata de 02/12/2026 reprovada;
  correção aprovada e publicada em produção em 03/12/2026.** A candidata em `ff32f552` foi
  publicada somente em Preview e Karina identificou três faltas: o avatar não
  acompanhava a cena, a descrição do avatar não oferecia cor dos olhos e as
  cenas pareciam paradas entre as mudanças do relógio. A correção busca o
  avatar selecionado da criança ativa, isolado por membro e família, e mostra o
  robô neutro apenas quando ele não existe. Nesse caso, Timer e Rotina exibem
  convite não bloqueante para criar o avatar e voltar; Histórias já possuía esse
  caminho. O formulário e o prompt canônico agora incluem cor dos olhos. As
  oito cenas ganharam movimento ambiente contínuo, seguindo a lógica observada
  diretamente em `ludico5.html`: moscas, sapo, hipopótamo, borboleta, ovo,
  tartarugas, água, elevador e avatar se movem; o caleidoscópio gira durante
  toda a espera. `prefers-reduced-motion` continua respeitado. Duas capturas
  separadas do caleidoscópio produziram imagens e hashes diferentes, provando o
  giro; desktop e 390×844 mantêm o avatar dentro da cena. Prova local atual:
  81/81 testes focados, TypeScript, lint focal e build Next/webpack de 114
  páginas passaram. A experiência anterior de 3/5/10/15 minutos, pausa,
  retomada, reinício, tela cheia, “Depois”, fechamento, avaliação e isolamento
  do histórico por família/criança foi preservada; nenhuma migration foi
  aplicada. A correção foi integrada à `main` vigente e publicada primeiro no
  Preview; após a autorização explícita de Karina, o SHA `45d3fc89` foi
  promovido à `main`. O status público da Vercel marcou `success` e o health do
  domínio oficial confirmou esse SHA em `main`, ambiente `production`, com
  `ok=true` e banco saudável. Smoke autenticado com Mario abriu a cena “Da
  lagarta à borboleta”, exibiu o avatar correto e o combinado “ir para a mesa”;
  o relógio contou de `5:00` para `4:59`, pausou e reiniciou em `5:00`. O
  navegador do smoke estava com `prefers-reduced-motion=true`, portanto a
  animação contínua não foi repetida nessa sessão; ela permanece coberta pela
  prova visual do Preview e pelos testes. Karina pediu uma avaliação adicional
  da Leila antes de avançar para a próxima tela. **Não baixar:** a validação
  humana independente do Timer e as demais atividades do Lúdico continuam
  pendentes.
- **Nona cena do Cronômetro, “O macaco das bananas” — aprovada por Karina e
  publicada em produção em 03/12/2026.** O commit
  `530e6bd6` adiciona dez bananas consumidas da esquerda para a direita, quatro
  mordidas previsíveis por fruta, a casca indo ao cesto apenas ao terminar e
  microações determinísticas do filhote durante esperas longas. Nesta cena, o
  galho mostra visualmente o que falta e o cesto o que terminou; a contagem
  textual e a barra segmentada ficam ocultas, com tempo numérico discreto para
  o adulto e descrição acessível para leitor de tela. O asset local roda em
  iframe com `sandbox="allow-scripts"`, sem `allow-same-origin`, recebe somente
  duração, progresso e preferência de movimento reduzido por `postMessage` e
  não carrega recursos externos. Prova local: 196/196 testes do Lúdico,
  TypeScript, lint focal, sintaxe do JavaScript e `git diff --check` passaram;
  o build Next/webpack compilou e concluiu TypeScript, mas o prerender local de
  `/boas-vindas` foi bloqueado pela ausência das variáveis Supabase neste
  checkout. A Vercel concluiu o Preview do SHA com status `success`; após o
  aceite visual de Karina, a cena foi promovida junto com o Jardim de Cristais
  no SHA `b7ce5441`. O health oficial confirmou esse SHA em `main`, ambiente
  `production`, com `ok=true` e banco saudável. **Não baixar:** o uso humano no
  app oficial e as demais atividades do Lúdico continuam pendentes.
- **Caleidoscópio substituído pelo “Jardim de Cristais” — aprovado por Karina
  e publicado em produção em 03/12/2026.** O commit `b7ce5441` entrega dez
  cristais por minuto, um portal previsível a cada minuto, símbolos ampliados
  dos mundos concluídos/atual/restantes, abertura final em flor e revelação
  do jardim. O avatar selecionado da criança participa dentro da própria cena,
  sem o selo externo duplicado; na ausência dele, aparece o robô neutro e o
  convite de criação permanece disponível. O asset local roda em iframe com
  `sandbox="allow-scripts"`, sem `allow-same-origin`, valida duração, progresso,
  movimento reduzido e URL HTTPS assinada do avatar por `postMessage`, e não
  carrega recursos externos. Prova: 197/197 testes do Lúdico, 10/10 testes
  focais repetidos, TypeScript, lint focal, sintaxe do asset e `git diff
  --check` passaram; capturas em 800×460 e 390×844 confirmaram cristais,
  portal, troca de mundo, flor final, jardim e ausência de corte horizontal. O
  build local foi limitado por bloqueio `EPERM` do cache `.next` e pela rede de
  fontes do Windows, sem falha funcional; o build oficial da Vercel concluiu o
  Preview com `success`. Após autorização explícita, o mesmo SHA foi promovido;
  o health oficial confirmou `b7ce5441` em `main`, `production`, `ok=true` e
  banco saudável. **Não baixar:** Karina ainda fará a avaliação humana no app
  oficial e as demais atividades do Lúdico seguem uma a uma.
- **Kit de espera implementado e autorizado para publicação por Karina em
  02/12/2026.** A rota `/ludico/kit-espera` segue o visual aprovado de
  `ludico5.html`, aparece no hub e na Ajuda e entrega quatro atalhos reais:
  Timer preconfigurado com lagarta e cinco minutos; “Eu vejo com meus
  olhinhos”; quatro cartões para pedir com o limite de CAA visível; e a
  mini-história “A espera no zoológico” com cinco ilustrações originais do
  protótipo. O texto usa a criança ativa sem inferir gênero nem afirmar que
  ela “sabe esperar”; `ConteudoDaCrianca` e a chave do membro limpam o estado
  local na troca de irmão. Contexto, página e cartão selecionado são efêmeros
  e a tela avisa que não são guardados ao sair. Nenhuma migração ou escrita
  de banco foi criada. Prova local: 187/187 testes do Lúdico; regressão com
  4.965 aprovações e sete ignorados; TypeScript, lint focal e build Next
  16.2.5/Webpack com 114 páginas passaram. A captura em 390 × 844 mediu
  `scrollWidth=390`, sem overflow horizontal. Por urgência, Karina autorizou
  publicar antes de avaliar visualmente. O commit funcional `a3aa2922` foi
  integrado à `main` em `6a8abd9d`; o health serviu esse SHA em
  `production`, com `ok=true` e banco saudável. Smoke autenticado com Mario
  confirmou os quatro contextos, a brincadeira com nova cor, os cartões e o
  limite de CAA, a segunda página da história com ilustração e o Timer com
  lagarta e cinco minutos, além do retorno ao Kit. Karina deu o aceite posterior
  no app em 02/12/2026 e autorizou avançar para o Cronômetro. **Não baixar:** as
  demais atividades do Lúdico continuam em execução uma a uma.
- **“Primeiro e depois” aprovado, publicado e aprovado por Karina no app
  (02/12/2026).** O commit funcional `1bc18665`, integrado à `main` em
  `e3a338ec`, entrega a rota canônica `/ludico/primeiro-depois` e a nova entrada
  no Lúdico sem remover as atividades existentes. A tela segue o visual
  aprovado de `ludico5.html`, usa a criança ativa, permite trocar os dois
  cartões, concluir o primeiro (`Depois` vira `Agora`), recomeçar, imprimir e
  abrir o Timer já preenchido com a atividade seguinte. As escolhas são locais
  e a própria tela avisa que não ficam salvas ao sair; nenhuma migração foi
  aplicada. Prova local: 6/6 testes focais, regressão correta a partir de
  `apps/web` com 4.946 aprovações e sete testes ignorados, TypeScript e build
  Next 16.2.5/Webpack com 113 páginas aprovados; o lint focal passou nos
  arquivos da frente, preservando um erro preexistente de hook no Timer fora
  das duas linhas alteradas. Em produção, o health serviu o descendente
  `21f76d50` em `main`, ambiente `production`, com banco saudável. Smoke
  autenticado com Mario confirmou a entrada no hub, a rota, troca
  Banho→Dormir, Feito→Agora, Recomeçar e o link do Timer com
  `depois=dormir`; viewport 390 × 844 ficou com `scrollWidth=390`, sem
  overflow horizontal. A impressão foi coberta por teste automatizado, sem
  abrir o diálogo do navegador na conta real. Karina deu o aceite humano e
  autorizou avançar para a próxima atividade. A frente segue aberta para o
  **Kit de espera** e para as demais telas do inventário; a aprovação desta
  atividade não declara o Lúdico completo.
- **Candidata visual aprovada e implementada em 02/12/2026.** A fonte aprovada
  foi `ludico5.html`, SHA-256
  `EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`;
  Karina autorizou explicitamente implementação e produção. O commit funcional
  `fccb4d9d` entrega a entrada imersiva, criação guiada, uso com
  concluído/Agora/Depois, geração por cartão, retry parcial, ajuda e rota
  canônica `/ludico/rotinas`. A candidata foi inspecionada em desktop e em
  viewport real 390 × 844, com `scrollWidth=390`; após integração à `main`
  atual, os controles focados tiveram 76/76 aprovações. TypeScript, lint
  direcionado, índice de pendências e build Next 16.2.5 com webpack passaram.
  A regressão completa final, já com a ocultação do Plano, teve 4.930
  aprovações e sete ignorados, sem falhas; a PEND-265 ficou corrigida
  localmente. Relatório:
  `docs/analises/rotina-visual-ludico5-2026-12-02.md`. **Não baixar ainda:**
  publicação, health no SHA e teste humano autenticado continuam pendentes.
  Nenhuma migração foi aplicada.
- **Smoke autenticado em produção em 02/12/2026.** O health serviu
  `5d2875ba` em `main`, com banco saudável. A rota `/ludico/rotinas` abriu a
  entrada aprovada para Mario, com modelos, progresso e 17 rotinas guardadas;
  o menu já não expôs Plano. Isso prova abertura e leitura autenticadas, não o
  fluxo humano de criar/gerar/usar. Karina fará essa prova no app.
- **Preparação isolada do PR #175 em 30/11/2026, sem aplicar a 0102.**
  Branch `cursor/ludico-rotina-kit-974c`; recebida em `a704dd87`, atualizada
  com a integração `b1007e57` no merge local `be6101b8`. O HTML original
  `ludico5.html` foi recuperado e conferido por SHA-256 `EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.
  A regressão antes da correção teve 4.745 aprovados, sete falhas e sete
  pendentes; as sete falhas coincidem com a baseline de `5a9bc579`.
  Dez controles novos de ausência das tabelas e uso local tiveram oito
  aprovações e duas falhas reais: Kit e Primeiro e depois tentavam gravar
  mesmo com persistência indisponível. Após manter o aviso e impedir essa
  gravação conhecida como indisponível, os dez controles e os sete do bloco
  anterior passaram (17/17). Isso prova fallback local, não continuidade
  entre visitas: sem a 0102, Kit e Primeiro e depois não ficam salvos.
  Rotina usa as tabelas existentes e conserva sua persistência própria.
  Comparação visual e smoke autenticado desktop/celular no novo Preview
  continuam pendentes. Relatório e oráculos:
  `outputs/ludico-pr175-sem0102-20261130/`. Nenhum SQL ou rollback foi
  executado; nenhuma baixa operacional de produção é dada por estes testes.
- **Inspeção de produção em 29/11/2026, após ajuste de infraestrutura.** A
  consulta de catálogo foi executada pelo console do contêiner PostgreSQL
  do serviço Supabase, em transação `BEGIN READ ONLY` encerrada por
  `ROLLBACK`. Confirmados `rotinas_set_updated_at`, habilitado (`O`), e
  `public.set_updated_at()`. As funções `rotinas_updated_at_monotonico()` e
  `persistir_cartao_rotina_v1` de dez parâmetros estavam ausentes.
  Evidência local em `outputs/liberacao-20261129/gatilho-producao-somente-leitura.jpg`.
  A inspeção não aplicou a correção nem publicou a aplicação. A prova de
  produção após publicação continua pendente. Branch de preparação
  `codex/release-ludico-plano-familia`, base `5e160b82`.
- **SQL de concorrência aplicado em produção em 29/11/2026, autorizado por
  Karina no momento da ação.** Os dois arquivos conferidos por SHA-256
  retornaram `COMMIT`. Uma consulta de catálogo posterior confirmou o gatilho
  habilitado chamando `rotinas_updated_at_monotonico`, RPC de dez parâmetros
  com `SECURITY INVOKER`, execução permitida a `service_role` e negada a
  `anon`/`authenticated`. Evidência local
  `outputs/liberacao-20261129/sql-producao-aplicado-verificado.jpg`.
  **Ainda não baixar:** publicação do aplicativo e teste humano de geração,
  reabertura, retry e troca de criança continuam pendentes. A aplicação do SQL
  não é prova de funcionamento ponta a ponta.
- **Aplicativo publicado em 29/11/2026 às 16h28 BRT.** Commit
  `5a9bc579ef273a6e8e70d9863023e05ee688c7da`, deployment Vercel
  `Az6aJ3Wdj9nT3BBbw144QgwatzR6`, Ready, ambiente Production e domínio
  `app.kolofamilia.com.br` conferidos na interface. O pacote inclui o Lúdico,
  Plano V5.1 e menu Home/Perfil/Plano/Evolução/Lúdico. Foram preservados os
  arquivos comerciais da base `5e160b82`; o WhatsApp e a demo não receberam
  a candidata de voz. Testes locais relacionados: **288 passaram**. Build e
  TypeScript passaram com valores fictícios do CI. O lint dos arquivos
  alterados mantém cinco erros e um aviso em trechos preexistentes.
  Prova visual local `outputs/liberacao-20261129/vercel-producao-5a9bc579.jpg`.
  As quatro rotas públicas consultadas retornaram HTTP 200 sem login. Isso
  não substitui o teste autenticado da família. **Manter em validação:**
  Karina realizará os testes reais em sua família. Evolução integrada,
  memória transversal e WhatsApp gravando V5.1 continuam fora da prova.
- **Reprovação de abrangência e visual por Karina após a publicação
  (29/11/2026).** O pacote `5a9bc579` disponibilizou seis entradas e
  reaproveitou as telas antigas, sem entregar a direção visual integral do
  `ludico5.html` nem as atividades previstas nos 17 módulos do plano P2.
  O timer do print é o anel de reserva de `timer-client.tsx`; os três vídeos
  apontados no componente não existem em `public/video` (somente `.gitkeep`).
  Não considerar o Lúdico5 completo ou visualmente aprovado em produção.
  O plano de 36 itens/17 módulos foi recuperado em
  `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/p2-auditoria-cruzada-20261127/PLANO-COMPLETO-36-17.md`.
  O HTML original não foi encontrado em Downloads, attachments ou worktrees.
  A busca pelo conector Drive falhou na inicialização. Recuperar o HTML/link
  original para conferir fidelidade visual antes da correção das telas.

- **Incidente real e causa raiz do zero cartão da Manu (16/11/2026).** A
  rotina `804ca251-fbc8-4d79-9e28-2800e9ed139f`, tema Cozinha e cinco passos,
  gerou o roteiro textual e terminou corretamente em `cards_status=erro`, sem
  nenhuma `imagem_url`: o portão de 16/11 impediu o antigo falso `pronto`.
  Avatar e Storage estavam íntegros. Um smoke sintético, sem dado de família,
  reproduziu no mesmo `/v1/images/edits` o erro `400 invalid_value — The model
  'gpt-image-1' does not exist`; a documentação oficial registra o desligamento
  desse modelo em 23/10/2026. A correção local foi feita no gerador central,
  portanto cobre avatar, galeria/desenhos, histórias e cartões: cadeia
  `gpt-image-2.5-sunburst → gpt-image-2.5-flare → gpt-image-2`, failover apenas
  para modelo removido, 429 ou 5xx, sem contornar moderação; sucesso registra o
  modelo realmente usado e falha final persiste status, código, request ID e
  modelos tentados, sem prompt ou imagem. Smoke sintético do novo primário no
  endpoint real retornou 200 e 86.566 bytes; **75/75 testes diretamente
  afetados** e regressão **4305 passando, 7 pulados** (excluído apenas o teste
  live de provider); typecheck, lint dos arquivos alterados e build
  Next/Webpack com 108 páginas passaram. Publicada pelo PR #160, squash
  `0ae4a8d`; a Vercel concluiu o deploy e `/api/health` confirmou esse mesmo
  SHA em `main`, ambiente `production`, com banco saudável em 16/11/2026.
  **Não baixar:** falta o reteste humano; usar o botão de retry do artefato já
  criado, sem duplicar a rotina, e provar as cinco imagens persistidas e
  visíveis na reabertura.
- **Correção local do falso `pronto` no formulário principal (16/11/2026).**
  O caminho `criarRotinaVisual` ainda não obedecia ao portão publicado em
  29/09: ignorava erro ao inserir tarefas, aceitava `imagem_url=null` e marcava
  a rotina `pronto` sem reler o banco. A geração agora passa por um único
  portão compartilhado pelo formulário, retry do app e endpoint da Ayla:
  quantidade exata, nenhuma imagem nula, toda escrita conferida, releitura com
  os mesmos IDs e transição condicional `gerando → pronto`. A página também
  converte `gerando` abandonado após seis minutos e `pronto` histórico
  incompleto em `erro` recuperável, sem redesenhar nem sobrescrever arte válida.
  Evidência local: **159/159** testes diretamente afetados; regressão **4300
  passando, 7 pulados**, excluído apenas `provider.test.ts`, que depende de
  rede externa e falhou isoladamente com `fetch failed`; build Next 16/Webpack
  completo, TypeScript e 108 páginas passaram. Publicada pelo PR #157: checks
  `build` e Vercel verdes, merge squash `ae4d903`; o `/api/health` confirmou
  esse mesmo SHA em `main`, ambiente `production`, com banco saudável em
  16/11/2026. **Não baixar:** ainda falta a prova controlada no formulário real
  com banco, Storage, URL assinada, reabertura e limpeza do dado de QA. A conta
  descartável documentada em `QA-CONTA-DEDICADA.md` continua bloqueada pela
  ausência de um número de WhatsApp próprio; contas de famílias reais e as duas
  contas antigas sem proprietário inequívoco não foram usadas.
- **Etapa 1 consolidada e publicada em 30/09/2026 (`b24eb93`).** O fluxo agora
  parte da situação concreta, oferece jornada inteira versus trecho difícil,
  explica que a proposta é editável antes das imagens, preserva o filho em foco
  e só pergunta o alvo quando houver ambiguidade real. A família também pode
  listar as rotinas salvas e reabrir uma pelo nome, sem duplicar o artefato. O
  caminho de pergunta simples deixou de pagar uma segunda chamada de IA e as
  leituras independentes do banco foram paralelizadas. Evidência atualizada:
  **685/685** testes da frente (30 arquivos), typecheck e build de produção com
  106 páginas passaram. Diagnóstico,
  baseline e roteiro de prova: [analises/rotina-etapa-1-2026-09-30.md](analises/rotina-etapa-1-2026-09-30.md).
  O `/api/health` confirmou esse SHA em `main`, ambiente `production`, com banco
  saudável. **Não baixar:** falta executar a nova prova real de WhatsApp, link,
  edição e imagens.
- **Teste real de 30/09/2026 (Manu, banho): REPROVOU identidade, fidelidade e
  entrega.** O primeiro balão nomeou Manu e o segundo completou “Gosta da
  toalha fofinha”; a execução que respondeu recuperou Bento do contexto antigo.
  Depois, a mãe aceitou “essa” sequência de cinco etapas, mas o sistema não a
  tinha persistido como proposta e criou sete etapas diferentes. A mensagem
  reuniu explicação, quadro, tema e convite ao Lúdico, e o endereço foi gravado
  com espaços (`https://app. kolofamilia. com. br/...`), portanto não clicável.
  Causas provadas no banco e no código: balão anterior claimado não participava
  da resolução de identidade; exemplo em prosa não virava proposta estruturada;
  `NEXT_PUBLIC_APP_URL` era aceito sem validar a origem. Correções locais:
  recompor todos os inbounds desde a última resposta, proposta estruturada para
  situação contida, uma escolha por turno, limpeza de linhas e fallback para o
  domínio canônico quando a configuração for inválida. **Exige novo teste real
  no SHA publicado; não baixar esta pendência antes da prova humana.**
- **Revisão consciente antes das imagens (29/09/2026): implementação local.**
  O WhatsApp passa a entregar um passo a passo curto; o link abre a lista e o
  tema preenchidos; a família pode editar ou incluir etapas e só então toca em
  **Gerar cartões**. O novo estado `revisao` impede que o reconciliador antigo
  comece as imagens antes desse clique. Na página, lista, tema e CTA aparecem
  em ordem; durante a geração há estado de espera explícito; impressão e
  feedback só aparecem quando os cartões existem. Evidência local: 534 testes
  de rotina e 129 testes diretamente afetados passaram; typecheck e build de
  produção passaram. **Ainda não publicada e ainda requer prova ponta a ponta
  no link autenticado antes de baixar a pendência.**
- **Teste real de 29/09/2026, após `d7ffe10`:** a Ayla criou a sequência
  ditada da Manu sem perguntar o tema e iniciou imagens neutras; a mensagem
  ofereceu um primeiro link com acesso direto e, em "Para criar outra depois",
  o domínio comum, que exigiu login. A consulta de acesso mostrou que o token
  da primeira e da segunda rotina apontava para o mesmo ID: o gravador
  reutilizava por nome+dia e apagava as etapas anteriores. Correção em curso:
  novo pedido preserva quadro antigo, tema é perguntado quando não informado,
  e o segundo convite também usa link de acesso direto. **Provar no WhatsApp
  os dois links, os dois IDs distintos e todas as imagens antes de baixar.**
- **Incidente de 29/09/2026 (Karina, áudio da rotina):** após o pedido para
  "meu filho", a mãe respondeu "Manu" e depois "Mario", mas a clarificação
  se repetiu. O texto original retomado voltava ao resolvedor com o pronome
  masculino e anulava a escolha explícita. Mais tarde, "rotina mais organizada"
  caiu na resposta genérica; ela pediu "Cozinha" e recebeu apenas confirmação,
  sem novo artefato ou link. Correção isolada: priorizar a resposta à
  clarificação, encaminhar organização ambígua ao condutor de rotina, restringir
  a recuperação do tema à data de criação da rotina e conferir erro de escrita.
  **Ainda falta prova real de ponta a ponta no WhatsApp e das imagens prontas;
  não baixar esta pendência por build ou testes locais.**
- **Teste real de 29/09/2026 (Manu): REPROVOU a entrega visual.** A mãe ditou
  Café → Banho → Escola → Casa da vó e já tinha escolhido "Fada rosa" na mesma
  conversa; a Ayla confirmou essa escolha, mas depois criou a rotina com
  `tema=null`, `cards_status=aguardando`, perguntou o tema de novo e enviou
  link para cartões sem imagem. Correção localizada em andamento: recuperar
  tema confirmado da criança certa; no pedido explícito com sequência ditada,
  iniciar a ilustração antes de enviar link; avisar que a ampulheta significa
  geração em curso. **Não baixar PEND-004 antes da prova real do link e das 4
  imagens.**
- **Auditoria de estados em produção (29/09, últimos 30 dias):** 21 rotinas,
  18 marcadas `pronto`, 2 `aguardando`, 1 `erro`. Entre as 18 `pronto`, **3
  têm pelo menos uma tarefa sem imagem** (18/19, 8/9 e 7/9 cartões com arte).
  O gerador aceitava `null` após retries e marcava a rotina pronta sem reler
  as tarefas. Novo portão confere todas as imagens gravadas antes de `pronto`;
  **as 3 rotinas antigas permanecem pendentes de reparo seguro**, sem edição
  automática de artefatos das famílias. Erro de geração ainda não notifica a
  família por WhatsApp; a página mostra erro e botão de tentar novamente.

- **Impacto:** é a funcionalidade escolhida para validar o
  [protocolo de entrega](FEATURE-DELIVERY-PROTOCOL.md); redesenhar antes de
  auditar repetiria o erro que o protocolo existe para evitar.
- **Evidência (2026-08-08):** existe auditoria anterior do fluxo em
  `docs/auditoria-experiencia-rotina-2026-08-03.md` (214 linhas, de 2026-08-03)
  e correções posteriores em `docs/correcao-rotina-manu-2026-08-03.md`. **O
  conteúdo desses laudos não foi conferido contra o código atual nesta sessão**
  — pode haver achado já resolvido.
- **DESEJADO — parcialmente definido.** Já decidido, não se rediscute:
  a mãe **não precisa conhecer a funcionalidade** · a Ayla identifica a
  necessidade pela conversa · também reconhece menção direta (rotina visual,
  sequência, cartões) · identifica a criança pelo contexto e **só confirma se
  houver dúvida real** · perguntas necessárias, de preferência agrupadas · gera
  a sequência · gera imagens/cartões · permite **imprimir o PDF logo após
  gerar** · experiência clara no app · salvar e reencontrar · editar e reutilizar
  · feedback da mãe sobre qualidade e utilidade.
- **📄 SPEC: [specs/rotina-visual.md](specs/rotina-visual.md)** — DESEJADO
  consolidado (2026-08-08) + ATUAL × DESEJADO auditado contra o código de hoje +
  as cinco decisões abertas. **Nada implementado.**
- **A ROTINA ESTÁ MUITO MAIS MADURA DO QUE O DESEJADO PRESSUPUNHA.** A auditoria
  de 2026-08-08 encontrou já implementados, com genealogia datada no código:
  detecção implícita (intenção `organizacao` + `prontidao-rotina.ts`), recusa de
  gerar para birra/desabafo, identificação da criança, "nunca pergunte o que
  você já tem", antes/durante/depois (é o tamanho `orientacao`), tema por estado
  `aguardando`, e **entrega por link com PDF só a pedido** — que era decisão de
  03/08 e coincide com o desejado.
- **AS LACUNAS REAIS SÃO QUASE TODAS DO APP, NÃO DA CONDUÇÃO:**
  1. a página **não ensina** — tem olho, nome e idade, e nenhum "como usar";
  2. a execução marca etapa concluída mas **não destaca a próxima** nem o que falta;
  3. **não existe feedback na página** (`rotina-feedback.ts` classifica fala no
     WhatsApp — é outra coisa);
  4. o botão **Imprimir só aparece em modo `cartoes`** — rotina em lista não imprime;
  5. **evento único não é escopo válido** (*"o Mario vem jantar"*): o critério
     exige "qual pedaço do dia". É o Caso C, e não está coberto.
- **AS CINCO DECISÕES DE PRODUTO — TOMADAS em 2026-08-08.** Não resta decisão
  bloqueadora; a SPEC traz a redação de cada uma.
  - **D-R1 · confirmação seletiva.** Sequência que a **mãe ditou** → gerar sem
    confirmação redundante. Sequência que a **Ayla inferiu, acrescentou ou
    reorganizou** → apresentar e confirmar.
  - **D-R2 · oferta pelo contexto.** Cai a exigência de evidência prévia de que
    "visual funciona para esta criança". Fica a distinção que não pode se
    perder: *transição difícil ≠ esta criança precisa de apoio visual*; significa
    que **apoio visual é possibilidade relevante a oferecer**. Não virar regra
    por palavra-chave.
  - **D-R3 · nunca substituir em silêncio** (provisório). Preserva a anterior;
    não apagar artefato que a família possa já ter impresso.
  - **D-R4 · evento único gera rotina.** O critério deixa de ser "pedaço
    recorrente do dia" e passa a ser a **sequência de acontecimentos**.
  - **D-R5 · feedback não espera PEND-023.** Primeira versão guarda rotina,
    criança, timestamp e resposta.
- **⚠️ D-R1 e D-R2 REVERTEM DECISÕES DELIBERADAS DE 03/08 — e as antigas não
  eram erro.** A exigência de evidência para o visual continha cartão gerado sem
  necessidade; o "MONTE, não peça confirmação" evitava mais um turno de
  perguntas. Ao implementar, **preservar o comentário datado e o motivo
  originais** no código, acrescentando a decisão nova. Apagar a genealogia é o
  que tornou a auditoria de identidade tão cara.
- **Depende de:** PEND-016, PEND-017 e PEND-018 para a parte de inteligência;
  PEND-023 para o feedback. A execução técnica não começa antes do DESEJADO
  desses blocos.
- **Admin:** ADMIN PRECISA DE AJUSTE — visualizar rotinas geradas por família,
  com criança, título, data, origem, status e feedback. **Registrado em PEND-026**;
  não se implementa aqui.
- **AS QUATRO FATIAS FORAM IMPLEMENTADAS E PUBLICADAS EM 2026-08-08.** Cada uma
  saiu da `origin/main` atualizada, com branch, commit, testes, PR, checks e
  merge próprios — para saber exatamente qual mudança produziu qual efeito.

  | Fatia | O que entrou | PR | Testes |
  |---|---|---|---|
  | 1 · app | progresso e etapa de agora · "como usar" nos dois modos · imprimir fora do modo cartões | [#53](https://github.com/sergiokoloszuk/kolo-familia/pull/53) | 11 novos · 2 sabotagens |
  | 2 · feedback | "essa rotina ajudou?" na página, **sem migração** | [#54](https://github.com/sergiokoloszuk/kolo-familia/pull/54) | 12 novos · 2 sabotagens |
  | 3 · oferta | evento único (D-R4) · visual pelo contexto (D-R2) | [#55](https://github.com/sergiokoloszuk/kolo-familia/pull/55) | 17 novos · 3 sabotagens |
  | 4 · confirmação | confirmação seletiva (D-R1) | [#56](https://github.com/sergiokoloszuk/kolo-familia/pull/56) | 18 novos · 2 sabotagens |

  Suíte ao final: **1462 passando**, `tsc` limpo, `npm run build` ok, todos os
  checks verdes, tudo em Production.
- **A FATIA 2 NÃO PRECISOU DE MIGRAÇÃO — e isso é o achado da frente.** A 0075
  já dera à rotina as mesmas quatro colunas de resultado do plano, **e está
  aplicada em produção** (conferido por leitura). O feedback da página só
  traduz os quatro botões para os quatro valores que o banco aceita, e um teste
  lê o SQL da migração para impedir que alguém acrescente botão sem valor.
  Efeito colateral que não custou código: quem responde no app sai da fila do
  follow-up da Ayla e **não recebe a mesma pergunta pelo WhatsApp depois**.
- **O PRÓXIMO NÚMERO DE MIGRAÇÃO LIVRE É 0077**, não 0076 — a 0076
  (`plano_versionamento`) já está reivindicada pela branch
  `feat/plano-kolo-estrutura`. Conferido contra todas as branches, locais e
  remotas, antes de decidir que a fatia 2 não precisava de migração.
- **BASELINE CONGELADO ANTES DA FATIA 3** (2026-08-08, antes de tocar a
  condução): 73 rotinas em 15 famílias · 30 nos últimos 7 dias, 51 em 14, 65 em
  30 · cartões: 26 prontos, 46 nenhum, **1 erro** · modo: 71 cartões, 2 lista ·
  38 de dia da semana, 35 avulsas · **0 respostas de resultado** (o feedback
  acabara de nascer) · 294 mensagens de rotina no WhatsApp em 14 dias.
  **Não comparar volume ainda:** a base é pequena e a fatia 3 saiu no mesmo dia.
- **VALIDAÇÃO INTEGRADA — o que está provado e o que não está.**
  Provado por teste e por leitura de código, sem comunicação real: a página
  ensina, destaca a etapa de agora, imprime nos dois modos, edita, salva,
  reencontra pela lista filtrada por criança, e grava o feedback com escrita
  conferida. Os contratos cobrem os casos A a G da SPEC.
  **Validado por bancada em 08/08** (ver abaixo) e **corrigido um defeito real
  de produção**. **Continua NÃO validado:** o comportamento com famílias reais
  depois da correção. Todos
  os testes das fatias 3 e 4 prendem o TEXTO da decisão, não o que o modelo faz
  com ele — é o limite conhecido desse tipo de teste, e está dito nos arquivos.
- **⚠️ CASO REAL DE PRODUÇÃO — 08/08/2026, "Entrada no Leônidas". CORRIGIDO E
  PUBLICADO ([#58](https://github.com/sergiokoloszuk/kolo-familia/pull/58)).**
  A mãe ditou cinco etapas (*chega · cumprimenta todos · senta para estudar ·
  faz a lição · agradece e dá tchau*). A Ayla narrou as cinco corretamente na
  fala e, **no mesmo turno**, sugeriu um ensaio de três passos para a parte
  mais pesada. **O quadro saiu com os três dela.**
  - **Rastreio:** a rotina foi criada às `00:01:54`, dois segundos antes da
    mensagem das `00:01:56` — mesma chamada ao modelo. **As cinco etapas nunca
    entraram no caminho estruturado**; só existem como texto em
    `ayla_messages`. Não é o gerador, nem o serviço, nem a persistência:
    3 etapas → 3 cartões → 3 gerados, sem erro, na ordem certa. A perda é
    anterior a tudo isso, na escolha do que ia no campo `tarefas`.
  - **Duas causas:** (1) nada declarava que, havendo duas listas no turno, a do
    quadro é a da FAMÍLIA; (2) a instrução de tamanho `mini` mandava montar
    *"de 2 a 4 etapas, só o trecho que trava"* **sem excluir a sequência
    ditada** — e o nome que a rotina recebeu, *"Entrada no Leônidas"*, é a
    assinatura desse recorte.
  - **Prova comportamental, não só de texto:** com a correção, **3 de 3**
    execuções com chamada real devolveram as cinco etapas exatas. **Sem ela**,
    uma de duas fundiu *"senta para estudar"* e *"faz a lição"* numa só.
- **BANCADA COM CHAMADA REAL — 08/08/2026** (casos B, C e G da SPEC; sem banco,
  sem WhatsApp, sem família real). **Aprovados:** B (necessidade implícita →
  `suficiente`/`orientacao`) · C (evento único → **não** caiu em `falta_escopo`;
  pediu a sequência, que é o desenhado) · C2 dentista (`suficiente`/`mini`) ·
  G (sequência ditada → `montar`, sem confirmação) · **contracaso** (sobrecarga
  sensorial no mercado → `nao_e_rotina`, com o raciocínio certo: *"a
  previsibilidade da sequência não resolve"*). **A D-R2 não virou automática.**
  - **Reprovado e corrigido:** a instrução injetada quando dava pra montar
    dizia `acao="montar", obrigatoriamente` e *"não faça mais nenhuma
    pergunta"*, **contradizendo a D-R1**. Diante de uma sequência que precisava
    completar, a Ayla devolvia **pergunta de investigação** (*"o Mario é alguém
    que ele conhece bem?"*) em vez da proposta numerada. Duas instruções fortes
    em contradição produzem uma saída que não é nenhuma das duas.
  - **AINDA EM ABERTO, e repetiu 2 de 2:** quando a Ayla **reorganiza** a ordem
    que a mãe deu (ela disse *dormir, jantar, chega*), a Ayla corrige a ordem e
    **monta sem confirmar**. A correção provável exige o porteiro informar ao
    condutor que houve reorganização — **campo novo em `ProntidaoRotina`**, o
    que é mudança estrutural, não ajuste localizado. **Não implementado; precisa
    de decisão.**
- **DECISÃO DE PRODUTO REGISTRADA (2026-08-08), NÃO IMPLEMENTADA — D-R6.**
  > **Se a Ayla alterar materialmente uma sequência fornecida pela família —
  > inclusive mudar a ORDEM — deve apresentar a sequência alterada e confirmar
  > antes de gerar.**
  Fecha o buraco que a bancada encontrou e que **repetiu 2 de 2**: quando a mãe
  ditou *dormir, jantar, chega*, a Ayla corrigiu a ordem e montou sem
  confirmar. A D-R1 cobria acrescentar e completar; **reordenar** ficou fora.
  ⚠️ A correção provável exige o porteiro informar ao condutor que houve
  reorganização — **campo novo em `ProntidaoRotina`**, mudança estrutural, não
  ajuste de texto. **Destino: próxima fatia de execução da PEND-004.**
- **⚠️ ESTADO: AGUARDANDO VALIDAÇÃO.** Falta exatamente uma evidência, e ela
  não se fabrica: **uma conversa real, de uma família real, exercitando os
  casos B (necessidade implícita), C (evento único) e a confirmação seletiva.**
  Não criei tráfego nem família de teste para conseguir a baixa. O caminho
  honesto é a bancada com chamada real ao modelo, ou o uso orgânico das
  próximas famílias — e aí comparar com o baseline acima.
- **RISCOS QUE FICAM.**
  1. **A D-R2 aumenta a oferta de cartões.** É deliberado, e é seguro porque
     `visual: true` só faz a Ayla PERGUNTAR o tema (a mãe recusa com
     `recusouTema`). Mas o custo de imagem sobe se muita gente aceitar.
     **ACEITO com justificativa**, e mensurável contra o baseline.
  2. **Erro de geração de cartão é invisível.** Já há 1 em produção e ninguém
     soube. → **PEND-026**.
  3. **Lint pré-existente** (`set-state-in-effect` no rascunho do AddTarefa)
     continua no arquivo, idêntico à `main`. **ACEITO** — não é desta frente e
     não se corrige em silêncio.
- **Critério de conclusão restante:** só a validação orgânica acima.
- **Critério de conclusão:** SPEC da Rotina Visual em `docs/specs/` com os oito
  portões respondidos e o corpus de disparo preenchido. Implementação é frente
  seguinte, não faz parte desta baixa.
- **Depende de:** nada. Não bloqueia nada.
- **Agente recomendado:** INVESTIGAR → PROPOR

---

### PEND-005
**`MEMORY.md` do agente perto do limite de leitura**
Categoria: Documentação · Tags: `memoria` · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: aviso automático do ferramental (2026-08-08)

- **Impacto:** passando do limite, o índice de memória deixa de ser lido
  inteiro e o agente perde contexto sem aviso.
- **Evidência (2026-08-08):** `MEMORY.md` com **21.149 bytes**; limite de
  leitura 24,4 KB; alvo recomendado pelo ferramental < 17,1 KB.
- **Próximo passo:** compactar o índice — uma linha por memória, detalhe no
  arquivo de tópico, fundir ou remover entradas vencidas.
- **Critério de conclusão:** `MEMORY.md` abaixo de 17 KB sem perda de ponteiro
  para nenhuma memória existente.
- **Nota:** arquivo fora do repositório (vive no diretório de memória do
  agente). A pendência é registrada aqui porque o estado oficial mora aqui.
- **Agente recomendado:** EXECUTAR

---

### PEND-006
**Dois arquivos não rastreados em `apps/web/src/lib/conducao/`**
Categoria: Ayla/IA · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: `git status` recorrente

- **Impacto:** baixo hoje; mas qualquer `git add -A` distraído os leva para o
  commit errado — já aconteceu neste repositório (§6 do protocolo de
  engenharia).
- **Evidência (2026-08-08):** `apps/web/src/lib/conducao/catalogo.ts` e
  `apps/web/src/lib/conducao/deteccao-catalogo.ts`, não rastreados, presentes
  em todas as branches desta semana. **Conteúdo não lido** — pertencem a outra
  frente.
- **Próximo passo:** identificar a frente dona e decidir: commitar lá ou
  descartar.
- **Critério de conclusão:** working tree limpo **sem perder trabalho de
  ninguém**.
  ⚠️ "Resolver apagando" é FALHA, não conclusão.
- **Agente recomendado:** INVESTIGAR

---

### PEND-007
**Ativação do GPT parada na prova da chave de produção**
Categoria: Ayla/IA · Prioridade: **P1** · Estado: **ABERTA** 🔒
Aberta em: 2026-08-08 · Origem: `docs/pendencias-2026-08-06.md` item 20

- **Impacto:** a decisão de produto de 2026-08-06 é que a OpenAI é o provider
  oficial da camada conversacional. Enquanto a chave não for provada em
  produção, a migração fica pronta e desligada — trabalho feito que não chega
  a ninguém.
- **Evidência (2026-08-08):** o laudo de 2026-08-06 marca este item como o
  **único bloqueador de ativação**. Conferido no repositório: a rota
  `apps/web/src/app/api/admin/provider-check/route.ts` existe (com teste), e
  `IA_PROVIDER` ausente mantém o Claude — que é o estado atual de produção.
  **Não conferido:** se a rota já está publicada e qual o resultado da prova.
- **Bloqueio:** a prova roda dentro de produção.
  *Por quê:* a chave `sk-proj-*` de produção nunca foi exercida; só a local.
  *Onde obter:* `GET /api/admin/provider-check?p=openai` depois do deploy.
  *Destrava:* Sérgio (deploy + execução).
- **Próximo passo:** publicar e rodar a prova. Se falhar: **parar**, não mexer
  em `IA_PROVIDER`.
- **Critério de conclusão:** `provider-check` retornando `ok: true` em
  produção, `IA_PROVIDER=openai` aplicado e smoke no ambiente real com conta de
  teste. Rollback: remover a variável.
- **Absorve os resíduos da migração (laudo 06/08), sem virar pendência
  separada:** cache não modelado na PRICE_TABLE, o que subestima o Claude e
  superestima o GPT (#19) · `OPENAI_MODEL_LEVE` sem evidência para escolher
  (#21) · Grupo D — quais dos 28 auxiliares não deveriam usar LLM (#22).
  Nenhum deles bloqueia a ativação.
- **Admin:** ADMIN JÁ SUPORTA — a rota `provider-check` é a tela da prova.
- **Depende de:** nada neste arquivo.
- **Agente recomendado:** EXECUTAR (com Sérgio no ambiente)

---

### PEND-009
**Primeira conversa da Ayla — spec registrada, nunca construída**
Categoria: Ayla/IA · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: `docs/pendencia-primeira-conversa-ayla.md`
(registrada em 2026-08-04)

- **Impacto:** o primeiro contato é onde a família decide se isto serve para
  ela; hoje ele não usa o que o onboarding já sabe.
- **Evidência (2026-08-08):** o documento existe (110 linhas) e está declarado
  como **não construído**. **Não conferido nesta sessão** se algum trabalho
  posterior implementou parte do desenho.
- **Consolidada no bloco A (2026-08-08):** o DESEJADO desta primeira conversa
  entra no DESEJADO da PEND-016 — é a mesma decisão de condução, e desenhar as
  duas separadas produziria duas Aylas. A ficha continua aberta como escopo
  próprio, mas não se investiga sozinha.
- **Depende de:** PEND-016.
- **Admin:** ADMIN SEM IMPACTO.
- **Próximo passo:** entra no DESEJADO da PEND-016; depois, conferir o desenho
  contra o código atual.
- **Critério de conclusão:** SPEC em `docs/specs/` com os portões respondidos,
  **ou** cancelamento com motivo escrito.
- **Agente recomendado:** INVESTIGAR → PROPOR

---

### PEND-011
**README aponta para três documentos que não existem no repositório**
Categoria: Documentação · Prioridade: **P3** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: conferência de links na missão de governança

- **Impacto:** quem chega (pessoa ou agente) procura o PRD e o Roadmap e não
  encontra; o README perde confiabilidade como porta de entrada.
- **Evidência (2026-08-08):** `README.md` linhas 10–12 apontam para
  `docs/PRD_Kolo_Familia_v3.1.md`, `docs/Roadmap_Implantacao_v2.md` e
  `docs/Explicacao_Funcionalidades.md`. Os três **não existem** no repositório,
  **não estão no `.gitignore`** e **nunca foram commitados**
  (`git log -- <arquivo>` vazio).
- **Próximo passo:** decidir — restaurar os arquivos (se existirem fora do
  repositório) ou corrigir os links.
- **Critério de conclusão:** todo link do README resolve.
- **Agente recomendado:** EXECUTAR

---

### PEND-012
**RUNBOOK — documento operacional de como operar a Kolo com segurança**
Categoria: Documentação · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: decisão de governança (2026-08-08)

- **Impacto:** o conhecimento mais perigoso do projeto — o que **não** se pode
  fazer em produção — hoje não está versionado. Ele vive em memória de agente
  (que esta própria semana provou envelhecer) e espalhado por documentos de
  uma frente só. Quem não souber, descobre errando: já houve redeploy que zerou
  o banco, e a recuperação dependeu de backup externo.
- **Evidência (2026-08-08):** existe procedimento escrito para **um** caso —
  `docs/migracoes-chrome-prompt.md` (aplicar migração pelo Supabase Studio),
  citado no README. Não há documento equivalente para deploy, rollback,
  variáveis, crons ou smoke. **Não levantado** o que já existe espalhado em
  outros documentos.
- **Próximo passo:** levantar o que hoje só existe em memória de agente e em
  conversa, e decidir o escopo mínimo do documento.
- **Escopo pretendido, quando for escrito:** produção · Vercel · Supabase ·
  EasyPanel · Hostinger · Stripe · variáveis e segredos · migrações · crons ·
  deploy · rollback · smoke · procedimentos operacionais.
- **Critério de conclusão:** existe `docs/RUNBOOK.md` cobrindo, para cada item
  do escopo acima que se aplicar: **como fazer**, **como desfazer** e **o que
  nunca fazer**. Cada procedimento perigoso com o aviso na frente. Um
  procedimento crítico exercido de ponta a ponta seguindo o texto — documento
  operacional que ninguém testou não é procedimento, é intenção. Item que não
  se aplicar recebe N/A com motivo.
  ⚠️ **Nenhum segredo no documento** (§16 do protocolo de engenharia): nomes de
  variáveis sim, valores nunca.
- **Nota:** a criação **não está autorizada** — esta ficha registra a decisão
  de fazer depois, não a permissão de fazer agora.
- **Agente recomendado:** PROPOR

---

### PEND-013
**Mapa do sistema — onde vivem os principais componentes**
Categoria: Documentação · Prioridade: **P3** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: decisão de governança (2026-08-08)

- **Impacto:** o §1 do protocolo de engenharia manda mapear o fluxo real antes
  de alterar, e não dá nenhum ponto de partida. Cada missão redescobre a mesma
  arquitetura — custo repetido, e risco de implementação paralela que o §4
  tenta impedir.
- **Evidência (2026-08-08):** não existe documento com essa função no
  repositório. O README descreve a stack e a árvore de pastas, não os fluxos.
- **Próximo passo:** listar quais fluxos merecem ponteiro, sem escrever o
  documento.
- **Escopo pretendido, quando for escrito:** Ayla · WhatsApp · Web/App · Admin ·
  autenticação · famílias e crianças · memória · artefatos · pagamento e
  acesso · Stripe · Supabase · providers de IA · jobs e crons ·
  observabilidade · principais arquivos e pastas.
- **Critério de conclusão:** existe `docs/MAPA-DO-SISTEMA.md` em que cada item
  do escopo tem **uma linha com o arquivo de entrada** — onde começa e quem
  decide. Todo caminho citado resolve, conferido por script. Teste prático: um
  agente sem contexto acha o dono de um fluxo qualquer sem varrer o
  repositório.
  ⚠️ **Só ponteiros, nunca prosa explicativa.** Prosa apodrece em silêncio;
  ponteiro quebra de forma visível — e é isso que o mantém honesto.
- **Nota:** a criação **não está autorizada** — ficha de decisão, não de
  permissão.
- **Depende de:** nada. Não bloqueia nada.
- **Agente recomendado:** PROPOR

---

### PEND-014
**Revisar o AI-ENGINEERING-PROTOCOL com o aprendizado das primeiras missões reais**
Categoria: Documentação · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: reflexão de processo ao fim das missões da
PEND-002 (Etapas 1, 2 e 3), 2026-08-08

- **Impacto:** o protocolo trata uma correção de acesso a pagamento e um ajuste
  de texto com o mesmo peso. Isso empurra para dois lados ruins ao mesmo tempo:
  cerimônia demais no pequeno, e leitura de menos no grande — porque um
  documento que cobra tudo de todos passa a ser consultado só quando alguém
  cobra.
- **Evidência:** as missões da PEND-002 rodaram o ciclo completo três vezes.
  Cada item abaixo veio de um custo ou de um erro observado, não de teoria.
- **Itens a decidir** (nada implementado):
  1. **Níveis de risco para correção**, como já existe para funcionalidade —
     evitando ciclo completo em mudança pequena;
  2. **manter o ciclo completo** para dinheiro, acesso, dado de criança,
     segurança e integração crítica;
  3. **fundir o relatório final (§20) e os portões (§21)**, que hoje cobrem o
     mesmo terreno duas vezes;
  4. **exigir "teste que morde"**: demonstrar que ao menos um teste relevante
     falha quando a correção é revertida ou sabotada. Nesta frente isso foi
     feito por iniciativa própria e pegou o que teste verde não pega;
  5. **antes de investigar produção, confirmar que o código analisado é o que
     está publicado** — nesta semana a análise correu horas antes de alguém
     verificar que produção estava deployando;
  6. **não tratar métrica ou timestamp de integração externa como medida** sem
     entender como é produzida — usei tempo de deployment como evidência e era
     artefato de quando a Vercel cria o registro;
  7. **todo risco identificado recebe destino explícito** (resolvido · manter ·
     nova pendência · aceito · descartado), nunca só uma linha no relatório;
  8. **manter o `AGENTS.md` curto e operacional** e o protocolo grande como
     referência — o que é seguido sozinho é o que cabe numa tela.
  9. **perguntar também: "quando a correção FUNCIONAR em silêncio, que
     evidência fica?"** O §11 pergunta se descobrimos a falha; ninguém pergunta
     se conseguimos ver o conserto funcionando. A Etapa 3 nasceu invisível
     exatamente por isso, e precisou de uma correção só para poder ser
     validada;
  10. **diferenciar "reduzir ruído" de "eliminar sinal"** — escolher `info`
      para não poluir produziu um sistema mudo. O padrão que resolve os dois já
      existia no repositório: janela de deduplicação (heartbeat);
  11. **portão cuja prova depende de acesso ou capacidade externa precisa de
      plano B declarado** — a prova de execução em produção esbarrou num
      bloqueio de sandbox que só apareceu na hora;
  12. **antes de discutir um risco, verificar se ele é mensurável agora** — o
      risco do `stripe_customer_id` compartilhado andou três missões como
      hipótese e uma leitura de dez segundos o resolveu;
  13. **validar pode revelar que falta instrumentação para provar que a
      correção funciona.** Isso é parte natural do ciclo, não retrabalho: a
      missão que ia validar a Etapa 3 virou a missão que a tornou verificável.
      O protocolo deve prever esse desvio em vez de tratá-lo como falha;
  14. **teste antigo que quebra porque o comportamento mudou de propósito se
      revisa, não se apaga.** Reescrever a *asserção* preservando a *intenção*:
      "sem ruído" deixou de ser "nada persiste" e virou "só o pulso persiste".
      Apagar teria removido a única guarda contra o pulso virar spam;
  15. **patch que aplica sem conflito de git não está semanticamente
      revalidado.** O git diz "aplica limpo" em segundos; o que importa é
      conferir as premissas que o patch assume sobre código **fora do próprio
      diff**. Pergunta fixa: *"em que este patch acredita que não está nele?"*;
  16. **trabalho ainda não publicado é a melhor hora para corrigir fato
      histórico e comentário errado**, antes que virem referência permanente —
      depois de publicado, mexer em mensagem de commit é caro e arriscado;
  17. **configuração crítica ausente deve falhar FECHADA.** Regra candidata:
      *"autenticação/autorização crítica não deve depender de secret opcional
      de forma fail-open; ausência de configuração obrigatória deve falhar
      fechada."*
      Origem: `if (expectedSecret) { ... }` nos crons
      (`api/ayla/cron/route.ts` e `api/cron/exclusao-pagamento/route.ts`) — se a
      variável sumir, a proteção some junto, em silêncio.
      **Estado de fato, medido em 2026-08-08:** `CRON_SECRET` **existe** em
      Production **e** em Preview (desde 09/05), e a Vercel só dispara cron
      contra Production — portanto **não há exposição ativa hoje**. A premissa
      anterior ("ausente no Preview") era inferência minha a partir do código e
      **estava errada**. O que sobrevive é a fragilidade arquitetural, não um
      incidente. Não corrigir o código nesta fase; quando o RUNBOOK
      ([[PEND-012]]) existir, a mesma regra vira entrada operacional
      ("não remover `CRON_SECRET`").
  22. **pendência de produto/experiência precisa do comportamento desejado
      suficientemente definido ANTES da investigação técnica profunda.** A
      investigação compara **ATUAL × DESEJADO** e aponta lacunas e dependências
      — ela não inventa o produto. Ficha de produto sem DESEJADO não vai para
      execução;
  23. **além de prioridade, toda frente relevante declara dependências e o que
      compartilha com outras** (cérebro, memória, recuperação, decisão). Sem
      isso, duas frentes implementam a mesma inteligência em paralelo e a
      terceira herda as duas;
  19. **teste que cruza duas fontes que deveriam concordar acha o que teste de
      número fixo não acha.** O caso `trialing` sem data não estava em laudo
      nenhum: apareceu porque uma asserção comparava a contagem do funil com a
      regra de acesso, em vez de conferir um número esperado;
  20. **quando a causa continua produzindo o dado errado, corrigir a leitura
      vence corrigir o dado.** O UPDATE em lote no `status` era mais rápido e
      teria parecido resolvido — até o próximo trial vencer;
  21. **o limite do escopo se decide por quem sofre o efeito, não pela causa
      técnica.** Mesma raiz (`status` cru) em dois lugares: na contagem eu
      corrigi sozinho, na segmentação de campanha eu parei — um muda um número
      na tela, o outro muda quem recebe mensagem em casa;
  18. **medir o estado do ambiente NO ambiente**, não inferir do código-fonte —
      já registrado no item 5, e agora com **três ocorrências na mesma semana**
      (o "0–1 segundo" da Vercel; o `CRON_SECRET` supostamente ausente; as
      variáveis de Preview). Pela regra deste registro, três repetições é o
      sinal de que virou padrão: **candidato forte a regra permanente**, não
      mais a observação.
- **Próximo passo:** decidir item a item o que entra, com você.
- **Critério de conclusão:** `AI-ENGINEERING-PROTOCOL.md` alterado com as
  decisões aprovadas, ou cada item recusado registrado com motivo. Nenhum item
  fica sem destino.
- **Não bloqueia a PEND-002.**
- **Agente recomendado:** PROPOR

---

### PEND-015
**Revisar exposição e governança de secrets no Easypanel**
Categoria: Segurança · Prioridade: **a definir após investigação de risco** ·
Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: achado fora de escopo durante a correção da
PEND-003 (2026-08-08), reportado em vez de tratado

- **Evidência observada:** o painel Easypanel **autenticado** apresenta, em
  texto legível e sem máscara, variáveis sensíveis do Supabase self-hosted —
  categorias: **service role · senha do Postgres · JWT secret · senha de
  dashboard · secret key base · chave de vault**. Difere da Vercel, que oculta
  valores marcados como *Sensitive*.
  ⚠️ **Nenhum valor foi copiado para esta documentação, e nada foi alterado.**
- **Rechecagem somente leitura em 26/10/2026:** a página de autenticação do
  Easypanel informou que a conta administrativa **não tem verificação em duas
  etapas ativada**. O histórico visível mostrou acessos do mesmo usuário
  administrativo, mas não fornece aqui prova suficiente de segregação de
  pessoas ou de MFA. Nenhuma credencial foi exibida, copiada ou modificada.
- **Rechecagem somente leitura em 27/10/2026:** o `Project Schema` do projeto
  continua apresentando os valores das variáveis sensíveis em texto legível a
  quem já está autenticado no Easypanel. Nenhum valor foi copiado para arquivo,
  relatório ou mensagem, e nenhuma configuração foi alterada. A exposição
  segue aberta e a rotação não deve ser improvisada antes de mapear
  dependências e provar a recuperação do banco.
- **Por que a prioridade não está definida:** o raio de alcance é grande — a
  service role bypassa RLS, ou seja, alcança dado de saúde e comportamento de
  criança de todas as famílias — mas não há evidência de exposição fora do
  painel autenticado. Severidade sem as respostas abaixo seria chute, e a régua
  deste arquivo é que prioridade se mede.
- **A investigação precisa responder, antes de classificar:**
  1. quem consegue acessar o painel hoje;
  2. que autenticação/MFA existe;
  3. há histórico ou auditoria de acesso;
  4. os valores podem ser mascarados;
  5. podem ser movidos para secret store ou mecanismo mais seguro;
  6. quais serviços dependem de cada secret;
  7. impacto de comprometimento por categoria;
  8. quais realmente precisariam de rotação;
  9. como rotacionar sem derrubar produção;
  10. há backup e caminho de recuperação;
  11. existe exposição além do painel autenticado.
- **Proibido nesta fase:** rotacionar qualquer segredo, alterar o Easypanel,
  copiar valores para documento, ticket ou log.
- **Critério de conclusão:** as 11 perguntas respondidas com evidência, uma
  prioridade atribuída com justificativa, e uma decisão registrada para cada
  categoria de secret (mascarar · mover · rotacionar · aceitar).
- **Agente recomendado:** INVESTIGAR

---

### PEND-016
**Condução da Ayla — o que ela diz, e por quê**
Bloco: **A · Condução** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010 (itens 3, 4, 12, 13, 15
do laudo de 06/08) + `docs/auditoria-ayla-prompt.md`

- **Impacto:** é o produto. Tudo que a família recebe passa por aqui — se a
  condução pergunta demais, responde raso ou erra um fato da criança, nenhuma
  entrega adiante salva a conversa.
- **DESEJADO — A DEFINIR COM PRODUTO.** Decisões que precisam vir **antes** de
  qualquer investigação técnica:
  1. como a Ayla escolhe **um** foco quando a mãe traz três problemas;
  2. quantas perguntas são aceitáveis antes de entregar algo de valor;
  3. o que é "direção prática" — o que fazer, o que falar, que atividade;
  4. quando ela muda de estratégia porque a anterior não funcionou, e como sabe;
  5. o que muda entre WhatsApp e Web (ritmo, tamanho, o que só existe num canal);
  6. como retoma contexto de dias atrás sem repetir pergunta já respondida.
- **Já existe, não recomeçar do zero:** `lib/conducao/diretrizes.ts`
  (`nucleoConducao`, fonte única dos 2 canais) · `docs/auditoria-ayla-prompt.md`
  · decisor de entrega e fechador já no ar.
- **Achados herdados, com estado do laudo (06/08), NÃO reconferidos:** idade
  calculada pelo modelo em vez do dado (#3) · ambiguidade estrutural resolvida
  em silêncio (#4) · `atribuicao_distribuida` é o código mais ruidoso do
  detector (#12) · fala sobre sono ainda dispara medicação (#13) · respostas da
  web 40% mais longas sem o teto de 120 palavras (#15).
- **✅ ENTRADA GUIADA — FATIA 1 NO AR (2026-08-08)**
  ([#62](https://github.com/sergiokoloszuk/kolo-familia/pull/62)). Quem chega
  sem saber o que contar recebe **caminhos numerados**, não uma pergunta aberta.
  - **Menos dependência de pergunta aberta.** A entrada anterior já recuperava
    os desafios do onboarding, mas em **prosa** — *"o que mais tem pesado é a
    comunicação e o sono. Por qual você quer começar?"* — e isso ainda exigia
    que a mãe formulasse a resposta. Agora ela responde **um número**.
  - **RESPOSTA POR ESCOLHA, e a escolha manda.** O tema vem do menu, não da
    inferência do classificador: *a escolha é explícita, o classificador é
    inferência, e duas fontes para a mesma decisão sempre divergem.* A skill
    correspondente vai junto — sem isso, "2" chegaria à recuperação sem skill
    e a resposta sairia sem repertório.
  - **SITUAÇÃO CONCRETA TEM PRIORIDADE, e é a regra que mais importa.** Quem
    escreve *"meu filho não quer fazer lição"* é atendida na hora. A detecção é
    por **lista fechada de aberturas vazias**, nunca por tamanho — *"ele morde"*
    tem dez caracteres e é uma situação. **O erro caro não é deixar de mostrar o
    menu; é mostrá-lo a quem já disse o que está acontecendo.**
  - **O número vale pelo menu que ela VIU:** o estado sai do texto da mensagem
    já persistida, sem coluna e sem migração, espelhando o padrão da Rotina.
  - **Fatia 2 (segundo nível por tema) NÃO entrou** — decisão de produto ainda
    aberta.
  - **Prova:** 41 testes (casos A–I) e **quatro sabotagens**: tirar a prioridade
    do onboarding quebra 13 · interpretar número sem respeitar o menu quebra 5 ·
    entrada concreta cair no menu quebra 8 · misturar desafio de outra família
    quebra 13.
- **TESTE REAL DA ENTRADA GUIADA — 2026-08-09, conversa da Karina.** Primeira
  evidência orgânica depois da fatia 1. **O menu funcionou; a condução depois
  dele é o problema.**
  - **LATÊNCIA CONVERSACIONAL: quatro trocas até o valor forte.**
    `5` → `Tarefas` → `Começar/Matemática` → `Ele não quer fazer lição`. Só a
    última trouxe *o que eu faria primeiro* + explicação + frase pronta. As três
    anteriores **já traziam orientação concreta** — não foi interrogatório puro —
    mas cada uma **fechava com mais uma pergunta de afunilamento**, e é isso que
    faz a mãe sentir que ainda não chegou.
  - **TEMA ESCOLHIDO VIROU ORIENTAÇÃO SOBRE HIPÓTESE NÃO IDENTIFICADA.** Com
    `sensorial`, a Ayla abriu por pressão/movimento/barulho — o conteúdo médio
    do tema, não o problema daquela família. **Tema escolhido não é autorização
    para despejar o tema**, e também não é começo de interrogatório: o que falta
    é oferecer **situações concretas reconhecíveis** para a mãe se identificar.
  - **A SUFICIÊNCIA NÃO É DECIDIDA POR NINGUÉM.** Diferente da Rotina e do Plano,
    a conversa livre **não tem porteiro**: nada avalia *"já dá pra ajudar de
    verdade?"* antes de responder. `Começar + Matemática` já bastava.
  - ~~**FORMA DA RESPOSTA — auditada em 2026-08-09.** As respostas saem em
    blocos uniformes de prosa.~~ **ACHADO FALSO, RETIRADO EM 2026-08-09 (fim do
    dia).** As 12 respostas auditadas tinham **2 a 4 títulos cada**, em negrito.
    A auditoria contou apenas `##`, não achou nenhum e concluiu ausência de
    estrutura. **Lição metodológica, que vale para toda auditoria daqui em
    diante: não se conclui ausência de comportamento procurando UMA sintaxe.**
    Medir a sintaxe e medir o comportamento são duas medições, e a segunda não
    se deduz da primeira.
  - **FORMA DA RESPOSTA — o que era verdade, medido em 2026-08-09.** Havia
    estrutura, e havia **duas instruções concorrentes** produzindo-a:
    `formas.ts` mandava "título curto em negrito" e a seção de Formatação de
    `prompt.ts` (PR #85) mandava `## título`, no mesmo system. O modelo obedecia
    a primeira — **0 `##` em 10 rodadas, GPT e Claude**, títulos em negrito em
    10/10 — e a tela, que desenha `##` como `<h3>`, nunca recebia um.
    **CORRIGIDO:** a sintaxe do título passou a ser do canal (`## Assim` na web,
    `*Assim*` no WhatsApp, que não renderiza markdown), o negrito virou âncora
    dentro do texto, e a frase pronta perdeu a sintaxe concorrente em itálico.
    Depois: **`##` em 9 de 10 rodadas** e `**Título**` em 0 de 10 — a décima é
    uma resposta curta que ficou em prosa, que é o comportamento desejado.
    Dúvida, desabafo e crise não mudaram.
  - **PRINCÍPIO REGISTRADO:** *uma boa resposta Kolo não apenas explica o
    comportamento — ela deixa a mãe com alguma coisa concreta para experimentar.*
    Quando houver repertório, ir além do óbvio: **orientação + frase +
    brincadeira/atividade/missão + alternativas**, conforme o caso.
    ⚠️ **Isto NÃO vira a regra "criança não quer tarefa → gamificar".** A
    intervenção nasce da situação + dados da criança + interesses + o que já
    funcionou + repertório recuperado. Sem saber o que funciona com aquela
    criança, a saída é **oferecer 2–3 jeitos com o como-fazer de cada um** e
    deixar a mãe escolher — ela não precisa saber de antemão o que serve.
  - **DESEJADO, registrado e NÃO construído:** (a) a escolha do número deve
    **aumentar o valor imediatamente**; (b) não orientar sobre hipótese ainda não
    identificada; (c) sem pergunta de afunilamento quando já dá para ajudar;
    (d) **depois de entregar ajuda**, oferecer 2–4 caminhos concretos (outras
    estratégias · atividade/missão · analisar foto · Rotina Visual · Plano Kolo ·
    História), **nunca menu fixo**; (e) **artefato não substitui orientação** —
    *se retirarmos o artefato desta conversa, a família ainda aprendeu algo útil
    para fazer ou falar?*
  - **CRITÉRIO CONCEITUAL DE ARTEFATO — hipótese a validar, não implementada:**
    **Rotina Visual** quando há sequência concreta e ver "agora/depois" ajuda ·
    **Plano Kolo** quando o desafio é recorrente e vale trabalhar ao longo do
    tempo · **História** quando antecipar/ensaiar ajuda · **orientação primeiro**
    quando ainda se está entendendo o problema. ⚠️ **Não ampliar a oferta de
    Plano enquanto a PEND-017 não avançar** — a auditoria de 08/08 mostrou que o
    conteúdo dele tem liberdade excessiva do modelo.
  - **Estado: ABERTA.** A fatia 2 não começou e o mecanismo mínimo que produziria
    esse comportamento ainda não foi desenhado.
- **DESEJADO DA CONDUÇÃO — DECISÕES FECHADAS EM 2026-08-09.**
  - **O PISO é UMA AÇÃO CONCRETA E EXECUTÁVEL HOJE**, sempre que houver contexto
    suficiente. Frase pronta e treino em momento calmo **são recursos
    selecionáveis, não piso.**
  - Depois do piso, escolher **1 ou 2 recursos** que mais aumentem o valor
    naquele caso: frase pronta · treino em momento tranquilo · brincadeira/missão
    · sequência curta de verbos · alternativa · recurso simples para montar ·
    adaptação para outro ambiente · próximo caminho da Kolo.
  - **Régua: 2 a 3 elementos úteis por intervenção**, sem obrigar categoria
    nenhuma.
  - **PRINCÍPIO:** *poucas coisas, executáveis hoje e fáceis de lembrar.*
  - **FORMA:** hierarquia, não blocos. No WhatsApp, **âncoras curtas em
    `*negrito*`** (a sintaxe que o canal renderiza), listas simples e espaço.
    **Nada de "BLOCO 1/2/3" nem tabelas** — a tabela vaza como texto cru, e há
    print do app antigo provando isso.
  - **Nomear a estratégia e comprimir em verbos** (*Diminuir → Escolher →
    Começar*) quando ajudar a lembrar — **não batizar toda intervenção**, senão
    o nome vira tique e perde força.
  - **PRÓXIMOS CAMINHOS NÃO SÃO SÓ PLANO/ROTINA/HISTÓRIA.** A condução deve
    reconhecer capacidades que a Kolo já tem quando forem continuação natural —
    em especial **Registro Diário / Evolução**. Achado do "Diário dos Sinais" do
    app antigo: aquilo era um pedido solto no texto; aqui já existe funcionalidade.
- **APRENDIZADOS DA PROTOTIPAÇÃO CONVERSACIONAL (2026-08-09, 4 casos simulados).**
  - **A suficiência chega antes do que se supunha: TEMA + ONDE já basta.**
    Prototipando, "Foco" + "Lição" já sustenta uma intervenção concreta. A
    dificuldade específica (começar × manter × terminar) **enriquece e não
    bloqueia** — é a mesma regra que a Rotina já aprendeu em 03/08.
  - **O segundo nível NÃO precisa de árvore.** O que a escolha do tema pede não
    é um submenu fixo: é a Ayla **nomear 3 ou 4 situações reconhecíveis** daquele
    tema para a mãe se identificar em uma. É gerado do tema + do que se sabe da
    criança, não hardcoded — e é o mecanismo mínimo da fatia 2.
  - **A ausência de dado muda o RECURSO, não a entrega.** Sem interesses
    conhecidos, não se inventa a missão da nave: entrega-se a ação concreta e
    oferecem-se **2 ou 3 jeitos com o como-fazer de cada um**, para a mãe
    escolher sem precisar saber de antemão o que funciona com o filho.
  - **A oferta de artefato cabe na MESMA mensagem da orientação, em uma linha.**
    Virar turno próprio ("quer uma rotina visual?") gasta uma troca e empurra o
    artefato para o lugar da ajuda.
- **REQUISITOS DA CONDUÇÃO ACUMULADOS ATÉ 2026-08-09 — nenhum some por não ter
  chegado a hora.** Condução por tema **e faixa etária** · coleta progressiva
  sem interrogatório · **consultar o que já sabemos antes de perguntar** ·
  guardar o fato novo no retrato temático da criança · **separar relato da
  família de inferência da Ayla** · atividades e brincadeiras apresentadas de
  forma rica e atraente · explicação do mecanismo quando for útil **e
  sustentada** · frases prontas · treino em momento calmo quando pertinente ·
  foto e áudio quando ajudarem · **oferta contextual** de Plano Kolo, Rotina
  Visual, História e demais recursos · latência sob investigação ·
  rastreabilidade do que foi recuperado e enviado.
- **REGRA DE OURO DA CONDUÇÃO POR MENU (Sérgio, 2026-08-09):**
  > **O número serve apenas para abrir uma porta. A primeira informação
  > concreta que a mãe trouxer passa a comandar a conversa.**
  Resolve sozinho o caso *"6 · a escola está cobrando laudo"*: sem ela, qualquer
  submenu vira trilho e a Ayla ganha cara de robô.
- **O MAPA DE INVESTIGAÇÃO POR TEMA JÁ EXISTE E NÃO PRECISA SER CRIADO.**
  `docs/skills/*.md` traz, por tema, as dimensões que esta frente ia redesenhar
  (em `foco.md`, doze motivos distintos para "não presta atenção"). **Não
  reconstruir**: o trabalho é fazer aquilo chegar. Ver PEND-017.
- **LIMITE DE CANAL, medido no protótipo de 2026-08-09:** a web aguenta **uma
  seção a mais** que o WhatsApp. A mesma intervenção que na web cabe em três
  blocos vira **três bolhas** no celular, e a quarta é onde a mãe rola a tela.
  **A régua de 2–3 elementos não é preferência editorial — é o limite físico da
  tela.** Se divergir, **que a web ganhe profundidade, nunca que o WhatsApp
  ganhe comprimento.**
- **GOLDEN CASE DO SONO (Sérgio, 2026-08-09) — o tom desejado quando falta
  contexto.** Não é template de Sono: é a lógica em dez passos — acolhimento
  curto · mostrar que entendeu · organizar os fatos já conhecidos · considerar a
  idade · reconhecer a lacuna · **1 ou 2 perguntas de alto valor** · dar
  exemplos que ajudem a mãe a responder · permitir texto ou áudio · não
  diagnosticar · não entregar solução genérica cedo demais.
  - **Os dois extremos proibidos:** a Ayla rasa (dica genérica sabendo pouco) e
    a Ayla questionário (oito perguntas antes de qualquer ajuda).
  - **A riqueza da base deve aumentar a QUALIDADE das perguntas, não a
    quantidade.** E `docs/skills` já tem a formulação melhor: onde houver
    pergunta canônica, ela ganha da que a Ayla inventaria.
- **ONDE A VOZ MORA HOJE — auditado em 2026-08-09.** A voz canônica está em
  `lib/conducao/diretrizes.ts` (`nucleoConducao`, compartilhado pelos dois
  canais). Ao redor dela há regra de forma espalhada: `FORMATO_WHATSAPP` em
  `responder.ts`, `formas.ts`, `angulos.ts`, e `VOZ_LIMITES_E_FRONTEIRA` em
  `lib/ia/prompt.ts` (web). **`nucleoConducao` é o lugar certo do padrão
  editorial** — não criar um sexto arquivo de voz.
- **⚠️ TERCEIRO PATRIMÔNIO ADORMECIDO: `lib/ayla/manual/`.** Quinze arquivos
  TypeScript, *"tradução estrutural do Manual Operacional da Ayla (Karina,
  18/05/2026)"*, com o próprio README dizendo *"esta pasta NÃO contém
  comportamento ativo"*. **Nada importa esses arquivos.** Junta-se aos
  `docs/skills` na mesma constatação: a Kolo tem mais construído do que usa.
- **GOLDEN CASES — proposta de destino, não construída.** Devem viver
  **versionados e fora do prompt de produção**, como referência e como teste —
  nunca enviados a cada turno. Destino proposto: `docs/specs/golden-cases/`
  para o texto, com testes comportamentais lendo dali. O critério do Sérgio
  fica registrado: *conteúdo em `docs/skills` + `boas_praticas`; criança em
  perfil/memória; voz num contrato curto e estável; exemplos em Golden Cases
  versionados.* Os exemplos existem para dizer **"é assim que uma boa Ayla
  soa"**, e os testes para impedir que uma alteração futura a faça voltar a
  soar genérica.
- **✅ REGRA DE RECOMPENSA REVISTA (2026-08-09).** A proibição ampla saiu; o que
  ela protegia ficou.
  - **ORIGEM:** a regra nasceu do caso da uva-passa — a Ayla oferecia
    repetidamente um alimento preferido como prêmio por comportamento. Resolveu
    aquilo e ficou larga demais, ao ponto de proibir *"reforço estilo ABA"* pelo
    nome. **Oposição a uma técnica não é escolha de intervenção.**
  - **🐛 O CUSTO ERA MEDÍVEL, e ninguém tinha medido.** O validador de rotina
    (`validacao-rotina.ts`) bloqueava por regex, e o regex barrava **três
    coisas legítimas para cada duas ilegítimas**: *"cada conta resolvida ganha
    uma peça da nave"*, *"cada palavra encontrada ganha um fóssil"* e *"se ele
    terminar antes, sobra tempo pra brincar"* — mecânica de brincadeira, missão
    lúdica e consequência natural. **A "Missão dos Fósseis" que o Sérgio pediu
    como exemplo de densidade desejada era bloqueada pelo próprio sistema.**
  - **A distinção que passou a valer:** não está na palavra "ganha", está no que
    se compra. **Objeto trocado por obediência é suborno; a peça da nave que
    aparece dentro da brincadeira é a brincadeira.** O detector novo acerta
    10 de 10 casos de teste.
  - **A regra no PISO virou:** *"RECOMPENSA NÃO SUBSTITUI COMPREENSÃO: entenda o
    que dificulta a ação antes de propor consequência externa. NUNCA condicione
    afeto, comida, segurança ou necessidade básica, nem troque objeto por
    obediência. Interesse serve pra CONECTAR — virar a leitura numa missão de
    dinossauros é bom; dar o dinossauro por ter lido, não."* Mesma revisão na
    web (`lib/ia/prompt.ts`), que duplicava a regra quase palavra por palavra.
  - **O TETO DO NÚCLEO PEGOU A PRIMEIRA VERSÃO.** A redação inicial estourou o
    limite de 57 mil caracteres e o teste falhou — a regra foi cortada de 588
    para 322 caracteres, **menos que a versão antiga que ela substitui**. O teto
    funcionou como se pretendia: obrigou a regra a caber.
  - **Habilita o raciocínio funcional** que os novos materiais de emocional e
    rotina usam (antes → durante → depois; o que o comportamento produz), sem
    autorizar prêmio automático.
  - 4 testes novos, incluindo o que **morde** se a oposição ideológica voltar.
- **✅ BASE 2 COMPLETA (2026-08-09).** Os cinco temas que faltavam viraram
  documento canônico: `sono.md`, `rotina.md`, `emocional.md`, `sensorial.md`,
  `comunicacao.md`. **255 seções de 12 temas**, contra 188 de 7. Material
  produzido externamente e entregue pelo Sérgio em PDF consolidado.
  - **🐛 DEFEITO ESTRUTURAL NO MATERIAL RECEBIDO, corrigido antes de entrar.**
    Em **quatro dos cinco temas** (rotina, emocional, sensorial, comunicação) os
    títulos *"Campos do Perfil que devem ser consultados primeiro"* e *"Fronteira
    e segurança"* estavam com o conteúdo **trocado entre si** — a seção de Perfil
    listava limites clínicos (*"não usar diagnóstico como causa automática"*) e a
    de Fronteira listava campos do Perfil (*"Transições"*, *"Gatilhos"*). Só
    `sono` estava certo. Incorporado como veio, o sistema consultaria um limite
    de segurança como se fosse campo do Perfil.
  - **🐛 CAMPOS DO PERFIL INVENTADOS, substituídos pelos reais.** As listas do
    documento eram desejo, não schema. Em `sensorial` a divergência é quase
    total — o documento pedia *"Sensibilidades conhecidas"*, *"Ambientes
    difíceis"*; o Perfil real é organizado **por canal** (Reação a sons, Reação a
    toques, Texturas, Luz, Cheiros, Movimento), que é **exatamente** a distinção
    que o próprio material diz ser a central. O schema existente era melhor que a
    lista proposta.
  - **Duas lacunas de Perfil ficam registradas, não inventadas:** `sono` não tem
    campo para *onde a criança dorme*, ambiente do quarto nem medos;
    `comunicacao` não distingue **uso espontâneo de uso provocado**, que é a
    bifurcação central do tema. Até existirem, a informação vai para "Outras
    observações". **Não criar campo sem decisão de produto.**
  - Sete seções do PDF que duplicavam tema canônico (foco, aprendizado,
    autonomia, motor, imitação, socialização, alimentação) **não** foram
    incorporadas: eram resumos de uma página de documentos com 10 a 14 mil
    caracteres, e duas fontes competindo é pior que uma lacuna.
- **🐛 LACUNA SISTÊMICA DA BASE 3 (2026-08-09), medida nos cinco casos-ouro.**
  Não é falta de volume; é falta de **variedade funcional**.
  - **`uso de interesse`, `progressão` e `observar` estão AUSENTES nos cinco
    temas.** Nenhuma boa prática usa o interesse da criança como ponte. A
    revisão do PR #76 destravou o validador que barrava a "Missão dos Fósseis" —
    e **não há repertório para entregar no lugar**. Destravar não bastou.
  - **Por caso** (acervo → elegíveis na idade → quantas pontuaram):
    sono 31→5→2 · rotina 45→13→2 · sensorial 38→10→3 · emocional 75→34→4 ·
    comunicação 66→32→**1**.
  - **CORREÇÃO de laudo anterior:** eu havia relatado comunicação como bem
    servida (17 pontuando). Aquilo usou um relato longo. Com o **caso-ouro real**
    — *"me puxa pela mão pra pegar as coisas mas quase não pede sozinho"* —
    pontua **1**. O acervo de comunicação tem volume e não tem aderência ao
    relato curto.
  - **SONO é o pior**: para 8 anos sobram 5 boas práticas, e as duas que sobem
    falam de dever de casa e de caixa para celular. Zero repertório para presença
    do cuidador ao adormecer, que é o núcleo do caso.
- **✅ FASE 3C — MAPA DAS LACUNAS DA BASE 3 (2026-08-09).** Laudo completo em
  [lacunas-base3-fase-3c.md](lacunas-base3-fase-3c.md). 20 subproblemas tirados
  das bifurcações da BASE 2 nova, medidos contra 370 boas práticas ativas.
  - **🐛 SETE DOS VINTE SUBPROBLEMAS TÊM ZERO BOA PRÁTICA ADERENTE.** Não é
    falta de volume: `comunicacao` tem 32 elegíveis para 4 anos e **nenhuma**
    responde ao caso-ouro do próprio tema.
  - **⚠️ ISSO MUDA A PREMISSA DO PILOTO.** Eu havia recomendado emocional por
    ser o tema mais bem servido — medindo **por tema**. Medindo **por
    subproblema**, emocional é bom em dois e **cego em dois**: *sobrecarga
    acumulada* (0 aderentes) e *sinais precoces / ponto de entrada* (0
    aderentes). E esses dois são exatamente onde a BASE 2 nova é mais forte —
    *"qual é o primeiro sinal de que está começando a ficar difícil?"* é a
    melhor pergunta do documento, e **não há repertório para a resposta**.
  - **Duas lacunas transversais de verdade, no acervo inteiro:** `treino em
    momento calmo` **7 de 370** e `próximo passo` **4 de 370**. A primeira é o
    mecanismo mais citado pela BASE 2 nova; a segunda é o que impede a Ayla de
    sustentar uma frente por mais de um dia.
  - **CORREÇÃO de laudo meu de hoje mais cedo:** eu disse que `uso de interesse`
    estava *ausente nos cinco temas*. O acervo tem **32** — elas não sobrevivem
    ao filtro de idade nem alcançam o piso nesses temas. A frase certa é: existe
    repertório de interesse e ele não chega nestes casos.
  - **52 registros novos estimados**, em P0/P1/P2, mais três conteúdos
    existentes que estão a uma frase de servir e valem melhoria em vez de
    duplicação.
  - **Critério objetivo de pronto** definido no laudo, com o item que evita a
    armadilha principal: cada conteúdo novo é validado pelo caso-ouro do seu
    subproblema. **Escrever não é cobrir.**
- **⏳ FASE 4A — não iniciada.** Autorizada como piloto de EMOCIONAL em
  Estratégias Web. Bloqueio conhecido antes de começar: dos quatro subproblemas
  de emocional, dois não têm o que entregar. A bancada precisa incluí-los e
  esperar que falhem — senão o piloto mede só a metade boa do tema.
- **✅ FASE 3D — AMOSTRA DE NOVA GERAÇÃO DA BASE 3 (2026-08-09).** Dez registros
  para os dois subproblemas cegos de emocional, em
  `scripts/base3-emocional-nova-geracao.mjs`. **Gravados como `rascunho`** —
  `recuperar.ts` filtra `status = ativo`, então nada chega a família nenhuma.
  - **A cobertura foi resolvida, e está medida.** Sobrecarga acumulada: **0 → 2**
    aderentes. Sinais precoces: **0 → 7**. Os dois buracos da Fase 3C fecharam.
  - **🐛 MAS SÓ 6 DOS 10 SOBEM NO CASO PARA O QUAL FORAM ESCRITOS**, pelo critério
    que eu mesmo defini na 3C. Testando cada um contra um relato irmão do mesmo
    subproblema, **oito** são recuperáveis em algum lugar — e **dois são
    invisíveis**: *"Uma coisa por vez quando o dia já foi demais"* e *"O que
    fazer no sinal"*.
  - **A causa é a mesma nos dois, e vale como regra para os 42 restantes: o
    título é a superfície de recuperação.** O ranking pesa título 5, quando_usar
    4, tags 3, corpo 2 — e exige dois conceitos convergindo. Os que sobem têm no
    título as palavras que a mãe usa (*"explosão"*, *"fim da tarde"*,
    *"escola"*, *"auge"*, *"perceber"*). Os dois invisíveis têm títulos bonitos e
    sem nenhuma palavra do relato. **Registro bem escrito com título poético é
    conteúdo que não existe.**
  - **Custo:** corpo médio de ~1.400 caracteres, ~355 tokens por registro. Três
    por turno custam ~1.060 tokens de contexto. É o preço do repertório; a
    resposta continua seletiva.
  - **Proveniência preservada sem criar base de livro.** `origem` tem CHECK
    constraint no banco e só aceita `admin`; a linha AUTOR/CIÊNCIA/KOLO foi para
    `referencia_bibliografica`. Nenhum registro repete metáfora neuroanatômica
    como fato — não há "cérebro de cima" nem "hemisfério direito emocional".
  - **Duplicação evitada:** *"Contar o dia depois"* quase colidiu com
    *"Capacidade de se observar"*, que já existe e sobe no mesmo relato. Ficaram
    porque atacam momentos diferentes (reconstruir o episódio × perceber-se
    durante), mas a proximidade está registrada.
  - **⏳ PENDENTE:** ativar (`status = ativo`) só quando a Fase 4A estiver pronta
    para medir; corrigir os dois títulos invisíveis; decidir se o enum de
    `origem` merece migração para carregar proveniência estruturada.
- **✅ ABLAÇÃO A–E EXECUTADA COM MODELO REAL (2026-08-09).** 4 casos × 5
  condições, 20 chamadas. Transcrição integral em
  [bancada/ablacao-emocional-2026-08-09.txt](bancada/ablacao-emocional-2026-08-09.txt).
  Perfil sintético, nenhuma família real, nada enviado a ninguém.
  - **A licença generativa NÃO é ruído — é a diferença.** A pergunta do Sérgio
    era: se D e E saírem iguais, o modelo já faz a síntese sozinho. **Não
    saíram.** No caso dos sinais precoces, D faz uma pergunta melhor e para
    aí; **E entrega o método**: *"rebobina a fita — qual foi a última coisa que
    você percebeu antes do auge? Não a mais chamativa, a primeira. Anota. Em
    pouco tempo vai aparecer um sinal que se repete. Esse é o seu ponto de
    entrada."* Só o E dá à mãe algo para fazer hoje à noite.
    **"Criatividade com lastro" precisa ser arquitetura, não expectativa.**
  - **🐛 ACHADO NEGATIVO: A BASE 3 PIOROU UM CASO.** Em *"bate na irmã"*, a
    condição C (Perfil + BASE 2) citou os sinais que o Perfil já registrava —
    *"aqueles sinais que você já conhece dele"*. A condição D, com BASE 3, **jogou
    fora essa personalização** e fez uma pergunta genérica. O conteúdo
    recuperado eram as BPs antigas de crise (44/35/21 pontos), e elas **diluíram
    o Perfil**. Repertório ruim não é neutro: compete com o que já funcionava.
  - **Onde a BASE 3 nova funcionou, funcionou visivelmente.** Em sobrecarga, D e
    E reproduzem a chave do registro novo — *"não foi a meia; a meia foi o
    último item de uma conta que já estava alta"* — e perguntam pelo horário e
    pelas duas horas anteriores, que é a operação do registro.
  - **Caso insuficiente ("ele tem tido umas crises"): as cinco condições pediram
    esclarecimento e nenhuma inventou nada.** O piso de aderência devolveu zero e
    o sistema não forçou repertório. É o comportamento correto.
  - **Custo medido:** entrada de **145 tokens (A) → 3.010 (E)**, ~20×. Latência
    de **4,0s (A) → 11,4s (E)** no pior caso; mediana de E em torno de 5s. O
    ganho tem preço e ele é conhecido.
- **📌 DECISÃO REGISTRADA (Sérgio, 09/08/2026): títulos humanos ficam.** Os dois
  registros invisíveis da Fase 3D **não** serão reescritos para otimizar ranking.
  Se causar problema real, corrige-se com evidência.
- **✅ FASE 3E (2026-08-09).** Duas medições e uma correção de arquitetura.
  Transcrições em [bancada/ablacao-3e-2026-08-09.txt](bancada/ablacao-3e-2026-08-09.txt).
  - **A CAUSA DA DILUIÇÃO NÃO ERA A BASE 3 — era a falta de instrução de
    precedência.** Rodando o caso "bate na irmã" em cinco condições: com Perfil
    + BASE 2 a Ayla citava os sinais registrados; acrescentar BASE 3 antiga
    tornava a resposta genérica; **acrescentar a âncora do Perfil trouxe a
    personalização de volta** — a condição E1 nomeou literalmente os sinais do
    Perfil ("fica mais agitado, fala mais alto, começa a andar rápido").
    Não é preciso remover repertório: é preciso dizer quem ganha.
  - **🐛 SEQUESTRO MEDIDO.** Em 18 subproblemas de 5 temas, **duas boas práticas
    antigas ocupam 8 das vagas de top-3**: *"Bater, morder, chutar, gritar:
    todas formas de comunicação"* (4×) e *"Quando a criança entra em crise"*
    (4×) — e as duas atravessam `emocional` **e** `sensorial`. Só 10 BPs
    venceram em exatamente um subproblema. **Classificação: RESTRINGIR
    SUBTEMA** para as duas; nenhuma alteração feita ainda, porque a âncora
    resolveu o sintoma sem precisar mexer no acervo.
  - **Repertório específico vence genérico, com licença nos dois lados.** Em
    sobrecarga, E2 (BASE 3 nova) usou o interesse do Perfil para explicar —
    *"segurando a vontade de falar sobre as estações da linha azul"* — e
    entregou o método do registro. E1 (BASE 3 antiga) ficou bom e genérico.
  - **🐛 RISCO NOVO: a licença aumenta a invenção.** No caso sem repertório
    aderente, o modelo escreveu *"o cérebro dela está dizendo: aqui eu consigo
    me reorganizar"* — mecanismo inventado. Por isso a cláusula anti-invenção de
    `LICENCA_GENERATIVA` cita **o exemplo real**, e não uma proibição abstrata:
    proibição abstrata competiu com ser prestativo e perdeu.
  - **Onde ficou:** `lib/conducao/composicao.ts`, **fora de `nucleoConducao`**.
    O núcleo é compartilhado com o WhatsApp e a missão proíbe alterá-lo. Um teste
    **morde** se alguém colar a licença no núcleo, e outro **morde** se o módulo
    ganhar consumidor — hoje ele não tem nenhum.
  - **Custo:** entrada de 857 (C) → 2.778 tokens (E2). Latência de 3,5s a
    **14,1s** no pior caso. A latência é o item mais frágil do conjunto.
- **🐛 FALHA MINHA, corrigida (09/08/2026).** O PR #77 foi mergeado com dois
  testes quebrados em `base2.test.ts` — as asserções diziam "os sete temas" e
  "sono não deveria ter material", e o próprio PR tornou as duas falsas. **O CI
  não rodou a suíte naquele PR** e eu não conferi antes de mergear. O teste 4
  foi invertido para guardar o que passou a valer: os cinco temas existem **e**
  são recuperáveis por estado.
- **📌 CORREÇÃO DE NOMENCLATURA (2026-08-09).** Eu chamei as Fases 1, 2 e 3 de
  **CONCLUÍDAS** em vários relatórios. Medindo consumidores reais no código
  mergeado, as três tinham **ZERO**. O termo certo é **construída/testada →
  ligada só na 4A.1**. A imprecisão poderia ter feito o Sérgio acreditar que a
  Fase 4A era menor do que é: ela liga **quatro módulos que nunca rodaram
  juntos**, não um.
- **✅ FASE 4A.1 — as três leituras ligadas atrás de flag (2026-08-09).**
  `KOLO_PILOTO_ESTRATEGIAS=1`. Ausente ou qualquer outro valor mantém o fluxo
  antigo. Medição em [bancada/4a1-ranking-2026-08-09.txt](bancada/4a1-ranking-2026-08-09.txt).
  - **O ranking mudou o trio em 3 dos 8 casos, e onde mudou foi decisivo.**
    *"Bate na irmã"*: **3 de 3 trocaram** — saía *"o cérebro tem andares"* e
    *"crianças pequenas não têm capacidade neurológica"*; passou a sair
    *"Explosões de raiva — bate, grita, joga coisas"*. *"Festa/sensorial"*:
    **3 de 3**, e entrou *"Crises em ambientes com muitos estímulos (festas,
    shoppings)"*. Foco/matemática: 1 de 3.
  - **Nos outros 5 o ranking foi INERTE — e isso confirma a Fase 3C, não
    contradiz o ranking.** Sono, comunicação e sobrecarga são exatamente os
    subproblemas medidos com zero boa prática aderente. O ranking não inventa
    conteúdo que o acervo não tem.
  - **O caso 2 melhoraria hoje se os 10 rascunhos estivessem ativos** — eles
    foram escritos para ele. Isso é a 4A.3, e a medição já mostra o ganho
    esperando.
  - **Custo praticamente zero.** BASE 2 custa **0 ms** (módulo gerado em build,
    zero I/O). O ranking roda sobre candidatas já em memória: 204 ms contra
    305 ms no caso 1 — dentro do ruído. **Nenhuma chamada de IA nova.**
  - **Tokens:** a BASE 2 acrescenta ~1.500 a 2.350 caracteres (~400–600 tokens).
    A BASE 3 não mudou de tamanho, mudou de conteúdo.
  - **Isolamento por construção:** o ranking é **opt-in por parâmetro** em
    `recuperarBoasPraticas` — omitir devolve o comportamento byte a byte. O
    WhatsApp não passa `relato` e não passa por `buildContext`. **12 testes, 3
    sabotagens mordem.**
- **⏳ PEND: reconciliar o `main` local.** Backup em
  `backup/main-local-2026-08-09`. 5 commits não publicados, 117 atrás do
  `origin/main`, **97 arquivos divergentes**. Classificação por conteúdo:
  `068af16` já incorporado · `0e53a91` e `d97811d` parcialmente (a migração
  local `0071_rotina_resultado` virou `0075` no origin) · `1506aa1` e `33d0894`
  trazem **6 arquivos que não existem no origin/main**:
  `escopo-kolo.ts`, `escopo-kolo.test.ts`, `plano-recursos.ts`,
  `plano-estrutura.test.ts`, `0071_rotina_resultado.sql`,
  `0076_plano_versionamento.sql`. **Nenhum foi aplicado.** Missão própria.
- **✅ ROTINA PRESERVADA NA 4A.1 — PROVADO (2026-08-09).** Auditoria específica,
  pedida antes de aprovar a fatia.
  - **Por execução:** os 11 arquivos de teste da Rotina — 322 testes — rodam
    **idênticos antes e depois**. Revertendo os quatro arquivos da 4A.1 para o
    commit anterior (`1ab817a`) e rodando a mesma seleção: **322 passando**. Com
    a 4A.1: **322 passando**. Nenhum teste mudou de resultado.
  - **Por leitura:** nenhum dos sete módulos da Rotina — `gerar.ts`,
    `rotina-guiada.ts`, `prontidao-rotina.ts`, `validacao-rotina.ts`,
    `rotina-progresso.ts`, `rotina-resultado.ts`, `api/ludico/gerar-rotina` —
    importa `context.ts`, `prompt.ts`, `engine.ts` ou `piloto.ts`. **A Rotina não
    passa por `buildContext`.**
  - **A flag não alcança a Rotina nem ligada.** O recuperador **não lê a flag**:
    a decisão é de quem chama, e o caminho da Rotina não passa `relato`. Um
    `if (pilotoLigado())` dentro de `recuperarBoasPraticas` atingiria todo mundo
    — é a sabotagem 2, e ela morde.
  - **8 testes novos de fronteira** em `rotina-isolamento-4a1.test.ts`, com 3
    sabotagens verificadas. Eles guardam a fronteira nos **dois sentidos**:
    a Rotina não importar o que a 4A tocou, e o que a 4A tocou não importar a
    Rotina.
  - **As correções caras continuam escritas:** "A SEQUÊNCIA DO QUADRO É A DA
    FAMÍLIA", "CONFIRMAR OU MONTAR" e "QUAL RECORTE".
  - **Os 5 commits locais não foram usados.** Os seis arquivos exclusivos deles
    continuam ausentes do `origin/main`, e o backup segue em `33d0894`.
- **✅ FASE 4A.2 + 4A.3 (2026-08-09).** Âncora, licença e os 10 registros novos
  ligados no piloto. 8 casos com modelo real em
  [bancada/4a2-oito-casos-2026-08-09.txt](bancada/4a2-oito-casos-2026-08-09.txt).
  - **O Perfil passou a mudar a resposta, não só a evitar pergunta.** No caso da
    leitura, a Ayla usou o interesse por dinossauros **funcionalmente**:
    *"use palavras de dinossauro que ele já conhece de cor — TIRANOSSAURO. Ele
    sabe essa palavra dormindo. Como ele já sabe o destino, fica mais fácil
    juntar. É treino de leitura com rede de segurança."* Isso é composição, não
    citação do perfil.
  - **Reenquadramento do cuidador aconteceu sozinho.** A mãe disse *"acho que é
    preguiça"*; a resposta foi *"não é preguiça, é travamento de início"*, com o
    experimento concreto junto (fazer o primeiro exercício em voz alta e devolver
    o segundo). Nenhuma linha do prompt pede reenquadramento — ele emergiu do
    Perfil + licença.
  - **Mecanismo explicado em linguagem de casa:** *"é como carregar balde furado
    — quando enche, já vazou metade"*.
  - **🐛 A CLÁUSULA ANTI-INVENÇÃO NÃO SEGUROU.** `LICENCA_GENERATIVA` proíbe
    *"o cérebro dela está dizendo…"* **citando a frase exata**, e o modelo
    produziu três variantes mesmo assim: *"o cérebro dela tá dizendo isso é
    difícil demais"*, *"o cérebro dele precisa desse tempo pra voltar"*, *"o
    cérebro dele vai somando tudo isso"*. São metáforas, não afirmação de
    evidência — mas **proibir citando o exemplo não bastou**. Fica registrado
    como o achado que a 4A.2 não resolveu.
  - **🐛 O CASO 1 NÃO USOU O PERFIL.** Em *"bate na irmã"*, o Perfil registrava
    os sinais precoces e a resposta não os mencionou — enquanto na ablação de
    03/08 a mesma configuração os nomeava. **Personalização inconsistente entre
    casos**, e não sei ainda por quê.
  - **4A.3 é ganho limpo.** Em sobrecarga, com os registros novos (98/80/26 pts
    contra 18/12/10), a resposta passou a entregar o método —
    *"por uns três dias, anota duas coisas: que horas ficou difícil e o que
    tinha rolado nas duas horas antes"* — ficou **828 caracteres contra 1.179**,
    e **não inventou mecanismo nenhum**. Mais útil, mais curta, mais segura.
  - **Os 10 registros continuam em `rascunho`.** O piloto os alcança por
    `statusAceitos: ["ativo","rascunho"]`, não por publicação — desligar a flag
    os faz sumir, e o WhatsApp nunca os vê.
  - **Custo:** 1.807 a 2.963 tokens de entrada · 4,0 s a 13,9 s. **A latência é o
    item que ainda não está resolvido.**
  - **Dois testes-guarda foram INVERTIDOS de propósito** — eles guardavam a
    ausência de consumidor na 4A.1 e agora guardam a presença, com a mesma
    severidade (exatamente um consumidor, e é o prompt da web).
- **⏳ PLANO KOLO — levar a inteligência conversacional aprovada para a geração
  e o acompanhamento do Plano.** Auditoria de 09/08/2026 sobre `lib/ia/plano.ts`:
  - **JÁ EXISTE E ESTÁ LIGADO:** contexto do Perfil (via `buildContext`), uso de
    interesses, "o que observar", próximo passo, e leitura do resultado anterior.
  - **EXISTE MAS NÃO ESTÁ LIGADO:** perfil consultável campo a campo · BASE 2 ·
    ranking por aderência · licença generativa. **O Plano chama `buildContext`
    mas NÃO passa `relato`** — então `piloto` é sempre `false` ali, e ele recebe
    zero da inteligência nova, mesmo com a flag ligada.
  - **DIVERGÊNCIA:** o Plano usa `VOZ_LIMITES_E_FRONTEIRA`, **não** o
    `nucleoConducao`. Ele tem uma voz própria, não a voz da Ayla — o que
    contradiz o que se acreditava sobre "a mesma cabeça nos dois canais".
  - **NÃO EXISTE:** progressão explícita como campo.
  - **Só implementar depois que a Karina aprovar Estratégias Web**, para não
    replicar uma arquitetura em calibração.
- **✅ PRÉ-GO (2026-08-09).** Três correções, todas medidas em 5 rodadas do
  mesmo caso por condição. Dados em
  [bancada/prego-3vs2-bps-2026-08-09.txt](bancada/prego-3vs2-bps-2026-08-09.txt).
  - **🐛 A LATÊNCIA NÃO ERA CONTEXTO — É TAMANHO DE RESPOSTA.** Minha hipótese
    era que 3 BPs afogavam o Perfil e inchavam o prompt. **Errada.** Cortar para
    2 economiza só 200 tokens. O que a medição mostrou é outra coisa: 225
    caracteres de resposta → 3,2 s; 1.002 caracteres → 12,4 s. **A latência
    acompanha o que o modelo ESCREVE, não o que ele lê** — e mais repertório
    convida a escrever mais.
  - **Mesmo assim, 2 BPs vence nos três eixos:** pior caso **5,9 s contra
    17,3 s**, Perfil usado em **3 de 5 contra 1 de 5**, invenção igual. Aplicado
    só dentro do piloto (`limite: piloto ? 2 : undefined`); fora dele continua 3.
  - **🐛 A ÂNCORA ERA SÓ NEGATIVA.** Ela proibia reperguntar e nunca mandava
    construir a pergunta EM CIMA do que já se sabe — por isso, em modo de
    investigação, o Perfil não mudava nada. A regra nova diz: *"investigar não é
    começar do zero"*, com o exemplo de ancorar a pergunta no dado registrado.
  - **✅ ANTI-INVENÇÃO RESOLVIDA ESTRUTURALMENTE: 0 em 10 rodadas** (era 1 em 5).
    A defesa não é outra lista de frases proibidas — é uma **regra de sujeito**:
    quem faz as coisas é a criança ou a situação, **nunca o cérebro**. O cérebro
    não diz, não quer, não decide, não pede, não entende, não manda, não acha.
    Isso cobre as variantes que ninguém escreveu ainda, que era a falha da lista.
    E os **três registros legítimos ficaram nomeados** — conhecimento geral
    hedgeado, hipótese marcada e analogia anunciada —, para a correção não
    empobrecer a Ayla.
  - **⚠️ PERSONALIZAÇÃO AINDA É 3 EM 5.** Melhorou, e não está resolvida. Fica
    como o item mais fraco do piloto, e é justamente o tipo de coisa que o olho
    da Karina pega melhor que a minha régua.
- **✅ FORMATAÇÃO DE ESTRATÉGIAS (2026-08-09).**
  - **LIMITE DE TEXTO: não existia teto de caracteres.** O prompt já dizia *"O
    TAMANHO É O DA AJUDA — não há alvo de palavras"*, e `max_tokens: 2048`
    (~8.000 caracteres) nunca chegou perto de cortar: as respostas medidas
    ficaram entre 99 e 1.609. **Nada foi removido, porque não havia o que
    remover.** O `slice` em `resposta-markdown.tsx` só apara um rodapé de
    "registrar este papo".
  - **🐛 A FORMATAÇÃO SE PERDIA NO PROMPT, NÃO NA TELA.** O renderizador já
    suporta `#`…`######`, `**negrito**`, `- `, `1. `, `> ` e `---`. **O prompt é
    que proibia**: dizia *"negrito no máximo em 1 palavra e nunca como título"*.
    A tela sabia desenhar o que o modelo estava proibido de escrever.
  - **A condicionalidade foi PRESERVADA, e um teste existente me impediu de
    quebrá-la.** A regra `const entrega = intencao === "desafio"` mantém crise,
    desabafo e dúvida em prosa — quem desabafa não quer documento organizado.
    Minha primeira versão liberava estrutura para todo mundo; o teste mordeu.
    Agora os dois ramos são explícitos e uma sabotagem prova que não podem virar
    um só.
- **⏳ PEND: levar o mesmo padrão visual para o Plano Kolo**, depois da aprovação
  da Karina. Junto com a pendência da inteligência conversacional no Plano.
- **✅ AUDITORIA DA ENTREGA (2026-08-09).** Duas perguntas que podiam bloquear o
  piloto. Transcrições em
  [bancada/entrega-estrategia-atividade-brincadeira-2026-08-09.txt](bancada/entrega-estrategia-atividade-brincadeira-2026-08-09.txt).
  - **✅ A IA DISTINGUE OS TRÊS — e com folga.** Em 3 desafios, pedindo
    separadamente estratégia, atividade e brincadeira, as três respostas
    compartilharam **3, 2 e 1 palavra de conteúdo**. Não é a mesma orientação com
    títulos diferentes.
    - *Estratégia* (leitura): o dedo da criança embaixo da sílaba e o adulto
      repetindo a palavra inteira por cima do mesmo caminho — muda a atuação do
      adulto, não propõe atividade.
    - *Atividade*: "Leitura em duas passadas", com etapas e progressão de duas
      sílabas em diante. Sem nome fantasioso, como deve ser.
    - *Brincadeira*: "Caçada de Dinossauro Perdido" — o dino só "acorda" se o
      nome inteiro for falado. **Não existe no banco**: é criação com lastro no
      mecanismo, usando o interesse como ponte e explicando o que treina.
    - E no caso dos sinais precoces saiu o "Semáforo do Maquinista", com a criança
      de maquinista e o adulto de torre de controle. **Interesse como ponte, não
      como prêmio.**
  - **🐛 BASE 3 — A CLASSIFICAÇÃO NÃO É CONFIÁVEL PORQUE NÃO EXISTE.** Não há
    campo de tipo: as colunas são `nivel` (nulo em 378 de 381), `tags`,
    `atividades_praticas` e texto. A palavra "brincadeira" aparece no texto de
    **87 registros**, e ao tentar classificá-los semanticamente descobri que a
    minha própria heurística não separa — ela marcou *"Corte de dever 2h antes
    de dormir"* como brincadeira. **A conclusão honesta não é "a taxonomia está
    errada"; é que taxonomia não há.** O que existe são tags soltas
    (`brincadeira`, `jogo`, `atividade`, `jogo-paralelo`) sem critério.
  - **CONSEQUÊNCIA PARA O PILOTO: nenhuma.** A distinção que importa é a que a
    IA faz na hora de entregar, e essa passou. A reclassificação do acervo é
    trabalho de conteúdo, não bloqueio de experiência.
- **⏳ PEND: taxonomia funcional da BASE 3** — decidir se estratégia · atividade ·
  brincadeira viram campo, e com que critério. **Não migrar em massa antes da
  decisão editorial.** Hoje 87 registros mencionam brincadeira e não se sabe
  quantos são.
- **⏳ PEND: regra de oferta do Plano.** O prompt web diz *"assim que tiver
  contexto suficiente pra um bom plano, FECHE assim"* e *"use SÓ quando for
  mesmo hora de oferecer, nunca em toda resposta"*. A decisão de produto do
  Sérgio é mais estrita: **Plano não é CTA padrão** — a oferta acontece quando a
  conversa já produziu compreensão E há vantagem real em organizar os próximos
  dias, e ela precisa **explicar por quê**, não anunciar funcionalidade. A
  redação atual descreve o que o Plano contém ("mais ideias, frases prontas"),
  não por que vale naquele caso. **Não medi a frequência real de oferta** — fica
  para a bancada com o `blocoIntencao` real.
- **⏳ PEND: PDF + link do Plano**, e a inconsistência entre Web e WhatsApp. Não
  auditado nesta missão.
- **✅ FORMATAÇÃO CHEGA À TELA — PROVADO (2026-08-09).** 6 respostas geradas com
  o bloco novo, em [bancada/gate-estrategias-2026-08-09.txt](bancada/gate-estrategias-2026-08-09.txt).
  **A estrutura escala com a necessidade, que era exatamente o pedido:**
  | resposta | títulos | negritos | lista | citação |
  |---|---|---|---|---|
  | dúvida pontual (756ch) | 0 | 1 | 0 | 0 |
  | uma frente (428ch) | 0 | 1 | 0 | 0 |
  | várias frentes (1.318ch) | **3** | 4 | 2 | **1** |
  | atividade (2.059ch) | **3** | 6 | **6** | 0 |
  | brincadeira (1.079ch) | 2 | 4 | 0 | 0 |
  Resposta curta continuou sem título; resposta com várias frentes ganhou três.
  **Nenhum gabarito fixo apareceu.**
- **🐛 OFERTA DE PLANO — corrigida DUAS vezes, a segunda não verificada.**
  A regra antiga (*"assim que tiver contexto suficiente, FECHE assim"*) virou
  *"transformar isto num plano acrescenta algo que esta conversa sozinha não
  entrega? Se não, não ofereça"*. **Medido: 0 ofertas em 6 casos** — inclusive no
  **pedido explícito** *"você consegue me montar um plano pra essa semana?"*, em
  que a Ayla perguntou o que o plano deveria organizar **e não ofereceu o
  botão**. Isso é super-correção minha: fazer a mãe pedir duas vezes.
  Acrescentei *"quando a família pedir, o pedido basta — ofereça o botão na
  mesma resposta"*. **NÃO reverifiquei**: a bancada com streaming quebrou no
  parse e eu não insisti. Fica como o único item do gate sem prova.
- **⚠️ LATÊNCIA DA WEB NÃO ESTÁ PROVADA.** Medi **total de geração**: p50 12,6 s,
  pior 21,6 s. **Mas a web faz streaming** (`client.messages.stream`), então o
  que a mãe espera é o TTFT, não o total — e **o TTFT eu não consegui medir**.
  Sem esse número, não afirmo que a latência da Web está aceitável. É o que
  falta para o gate fechar.
- **⏳ P0 — LATÊNCIA E RETOMADA CONVERSACIONAL DO WHATSAPP.** Diagnóstico
  completo, nenhuma alteração feita. **O comentário da função diz "streaming,
  manda cada parágrafo assim que fica pronto"; o código diz "buffer completo,
  nada saiu para o WhatsApp até aqui".** Os dois discordam e o código é o que
  roda: **TTFT no WhatsApp = tempo total**.
  - **3 chamadas de IA sempre** (`classificarIntencao` → `gerarRespostaAyla` →
    `extrairESalvarEventos`) e **até 4 condicionais**, todas em série.
  - Três leituras de banco serializadas **dentro da lista de argumentos** de
    `classificarIntencao` — `ultimasFalas`, `carregarDesafiosOnboarding`,
    `carregarCatalogoSkills`. Candidatas óbvias a `Promise.all`.
  - `TETO_ESPERA_SEGUNDOS = 4` de atraso **artificial**, somado depois de tudo
    pronto.
  - `extrairESalvarEventos` roda **antes** do `return` — a família espera por uma
    extração que não muda a resposta.
  - Ordem proposta: instrumentar → primeira bolha antes do fim da geração →
    `Promise.all` → mover a extração para depois → rediscutir os 4 s → só então
    abertura/retomada e o caso Mario.
- **⏳ ABERTURA E RETOMADA (caso "Oi, tudo bem?").** Missão recebida, **não
  iniciada**. Regra a implementar: **memória é contexto, não pauta**. Hipótese a
  verificar primeiro: o comportamento pode vir de `gerarSugestaoRepertorio`
  (`orchestrator.ts:1115`) ou de `gerarMensagemEspontanea` (`:358`) — se for,
  o conserto é na fronteira entre abertura e mensagem espontânea, não no prompt.
- **✅ TTFT DA WEB MEDIDO — resolve a dúvida da latência (2026-08-09).**
  12 execuções com streaming, em [bancada/ttft-web-2026-08-09.txt](bancada/ttft-web-2026-08-09.txt).
  **TTFT: mediana 1.222 ms · p90 1.766 ms · pior 1.979 ms.** Total de geração:
  mediana 8,4 s, pior 21,1 s. **A mãe começa a ler em pouco mais de um segundo** —
  o total só importa para custo. A Web **não** tem o problema do WhatsApp, e a
  razão é estrutural: `messages.stream()` no engine contra buffer completo no
  orquestrador.
  - **A causa do bench quebrado era boba e vale registrar:** `r.body` entrega
    pedaços de rede, não linhas. Um `data: {...}` chega partido entre dois
    chunks, e dividir chunk a chunk parte o JSON no meio. A correção é um buffer
    que só consome linhas completas.
- **⚠️ OFERTA DE PLANO — POSSÍVEL PROBLEMA, NÃO REGRESSÃO COMPROVADA.**
  **RECLASSIFICADO EM 2026-08-10** — ver "A MEDIÇÃO NÃO VALE COMO PROVA" no fim
  deste bloco. O número abaixo (**0 ofertas em 8 rodadas**) foi obtido com um
  system reconstruído à mão, e **não** reproduz o pipeline real. O achado
  continua aberto; o que cai é o status de regressão comprovada do produto.
  Os dois casos em que deveria oferecer:
  - **Caso A · pedido explícito** — *"você consegue me montar um plano pra essa
    semana?"*. A Ayla responde *"Consigo sim! Mas antes de montar, me conta: o
    que você quer organizar nesse plano?"* — **atende a intenção e não emite o
    marcador**. A mãe pede plano e não recebe botão.
  - **Caso B · quatro frentes** — explode no fim da tarde, briga com a irmã, não
    quer banho, tem lição. A resposta é boa e longa, e **termina com "você não
    precisa de um plano gigante"**. Ela argumenta CONTRA o plano no caso que
    mais o justifica.
  - **CAUSA, e é o padrão que este repositório já conhece:** a proibição lidera
    o bloco e está em termos absolutos — *"PLANO NÃO É FECHAMENTO PADRÃO"*,
    *"se a resposta for não, não ofereça"* — e as autorizações vêm depois, como
    orações subordinadas. **Instrução que compete com uma vizinha mais forte
    perde**, e a mais forte aqui é a que proíbe.
  - **MENOR CORREÇÃO PROPOSTA (não aplicada):** não acrescentar texto — **mudar
    a ordem**. O pedido explícito vira portão que curto-circuita ANTES da
    avaliação: *"Se a família pediu plano, ofereça o botão. Ponto — não passe
    pela avaliação abaixo."* E "várias frentes" precisa virar gatilho afirmativo
    no início, não item de lista depois da proibição.
  - ~~**É regressão em relação ao comportamento anterior**, que oferecia demais
    mas nunca deixava pedido explícito sem botão. **Bloqueia o piloto.**~~
    **RETIRADO EM 2026-08-10** — ver abaixo.
  - **⚠️ A MEDIÇÃO NÃO VALE COMO PROVA (correção metodológica, 2026-08-10).**
    Os dois benches que produziram estes números — `scripts/ttft-web.mjs` e
    `scripts/gate-estrategias.mjs` — **reconstroem o system prompt à mão** em
    vez de chamar `buildSystemTextConversa`. O que eles mediram difere do
    produto em cinco pontos, todos verificados no código dos scripts:
    1. **núcleo simplificado** — um `NUCLEO` de três linhas escrito no script,
       no lugar de `nucleoConducao()` inteiro;
    2. **sem `VOZ_CONVERSA`**;
    3. **sem as skills** (`buildIdentityBlock`) e sem `FATOS_COMERCIAIS`;
    4. **sem `formasDeEntrega`**, `INTERESSE_COMO_VEICULO` e
       `A_CRIANCA_ANTES_DO_ROTULO`;
    5. **modelo diferente do alvo** — `claude-sonnet-4-5-20250929` no script
       contra `MODELO_CONVERSA.anthropic` (`claude-sonnet-4-6`) em produção.
    Some-se a isso que **a intenção foi fixada à mão**: nenhum dos dois rodou
    `classificarIntencao`, e é ela que decide se o bloco `desafio` — o único
    que carrega a instrução do marcador — chega ao modelo. Classificado como
    `duvida`, o caso A **não teria como** emitir o marcador, e isso não seria
    regressão nenhuma: seria roteamento.
    > O comentário de `buildSystemTextConversa` já avisava, em `prompt.ts`:
    > *"exportada pra a bancada montar o system EXATAMENTE como produção monta.
    > Sem isto a bancada reconstrói o prompt e mede um produto que não existe."*
    > O harness que faz certo **já existia** (`scripts/bancada/*/rodar.mjs`, com
    > o resolvedor de `@/`) e não foi reusado. É §4 do protocolo — reutilizar
    > antes de criar — cobrando o preço na medição, não no código.
  - **ESTADO CORRETO HOJE: "possível problema de oferta de Plano — necessita
    nova validação pelo pipeline real".** Não é baixa: o comportamento descrito
    (pedido explícito sem botão) pode muito bem ser verdadeiro, e a leitura de
    código que atribui a causa à ordem das instruções continua de pé. O que não
    se pode mais afirmar é que **foi medido**.
  - **✅ BAIXA DA SUSPEITA DE REGRESSÃO (2026-08-10).** Medido pelo pipeline
    REAL — `assemblePrompt` + `gerarConversacional`, o par exato da rota de
    produção, com `classificarIntencao` real e `gpt-5.6-luna`, em
    [bancada/piloto-4a-portao-a-2026-08-10.txt](bancada/piloto-4a-portao-a-2026-08-10.txt).
    **A Ayla ofereceu o Plano em 2 de 2 casos pertinentes e em 0 de 6
    impertinentes** — inclusive emitindo o marcador com o ganho daquele caso
    ("num plano eu consigo organizar essa progressão, as frases e o que
    observar em cada etapa"). Não há regressão de oferta.
  - **O que fica desta linha, e não é o número:** a lição metodológica. O
    "0 em 8" era real como medição e falso como conclusão, porque media outro
    produto. **Bancada que reconstrói prompt não vale como evidência de
    comportamento** — e o harness que faz certo (`scripts/bancada/*/rodar.mjs`)
    já existia. `scripts/bancada/oferta-plano/rodar.mjs`, escrito para este fim,
    ficou obsoleto: o Portão A o cobre com fidelidade maior.
- **🐛 TRIAL DE 30 DIAS — corrigido, e a causa raiz não era o texto
  (2026-08-09).** Uma família em teste de **7 dias** podia receber, pelo
  WhatsApp: *"te lembrando que seus 30 dias grátis terminam em 3 dias"*.
  - **ORIGEM 1, a visível:** o template `trial_d3` nasceu na migração 0010,
    quando o trial era de 30 dias. As migrações **0047 e 0051 encurtaram para
    7 e ninguém voltou no texto.** Duas variações, **uma errada** — metade das
    mães avisadas lia 30. `ativo = true`, **disparado pelo cron**
    (`api/ayla/cron/route.ts:520`).
    **Corrigido em produção** (`versao 4`), tirando o número em vez de trocá-lo:
    *"seu período grátis termina em 3 dias"* continua verdadeiro se o trial
    mudar de novo. **Número repetido em texto é número que defasa.**
  - **🐛 ORIGEM 2, a grave: A AYLA NUNCA SOUBE QUANTO DURA O TRIAL.** Nenhum
    prompt de conversa — nem web, nem WhatsApp — informava a duração.
    Perguntada, ela **inferia**, e 30 dias é o palpite de mercado. O único lugar
    que fazia certo era o `/ajuda`, com um bloco *"use estes valores; NÃO
    invente"* que ninguém tinha generalizado.
  - **A constante estava em TRÊS arquivos**, cada um com a sua cópia:
    `ajuda/actions.ts`, `admin/familias/page.tsx`, `admin/teste/actions.ts`.
    Agora existe **uma** fonte: `lib/billing/fatos-comerciais.ts`.
  - **REGRA NOVA: informação comercial e estrutural não é generativa.** A Ayla
    pode inventar uma brincadeira; não pode decidir prazo de teste, preço ou
    funcionamento de cobrança.
  - **E os dois "30 dias" ficaram nomeados no mesmo arquivo**, para não se
    contaminarem: `TRIAL_DIAS = 7` é o teste comercial; a duração de um **Plano
    Kolo** é outra entidade e pode ser 30.
  - **Varredura do banco:** `ayla_message_templates` (13), `ai_prompts` (7),
    `specialist_prompt_templates` (14) e as **381 boas práticas** — **só o
    `trial_d3`** afirmava duração.
  - **6 testes, 2 sabotagens mordem.**
- **📌 O TETO DO NÚCLEO NÃO FOI AUMENTADO — e a tentativa foi o achado.**
  Eu havia subido de 57.000 para 57.300 para caber o fato comercial. **O Sérgio
  vetou, e tinha razão pelo motivo certo:** pela classificação dele, fato
  comercial é **REGRA DE PRODUTO**, não regra universal de voz — **não pertence
  ao núcleo.** O bloco saiu de `diretrizes.ts` e passou a ser injetado pelos
  dois canais (`ia/prompt.ts` e `ayla/responder.ts`). **O teto voltou a 57.000**,
  e um teste morde se o fato voltar para o núcleo.
  **O teto estourar era sinal arquitetural, não obstáculo.**
- **Depende de:** PEND-017 e PEND-018 — **desenhar junto**. Absorve PEND-009
  (primeira conversa) dentro do DESEJADO.
- **Admin:** ADMIN PRECISA DE AJUSTE — hoje não dá para ver *por que* a Ayla
  disse o que disse (decisão, contexto recuperado, conteúdo usado).
- **Critério de conclusão:** DESEJADO preenchido e aprovado; investigação
  ATUAL × DESEJADO concluída com lacunas nomeadas. Execução é frente seguinte.
- **Agente recomendado:** PROPOR (depois do DESEJADO)

---

### PEND-017
**Governança da Inteligência + A FORMA KOLO DE PENSAR**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 1**
STATUS: **DECISÃO PENDENTE · REDEFINIR AGORA**

> ⚠️ **ESTA FICHA VIROU A FUNDAÇÃO DA FRENTE (18/08/2026).** Ela deixou de
> ser "governança do acervo" e passou a ser **a arquitetura intelectual da
> Ayla**. Precede a BIA: alimentar a Biblioteca antes de definir como a Kolo
> pensa arrisca produzir uma biblioteca tecnicamente ótima e uma Ayla
> genérica.
>
> ## A decisão de identidade do produto
>
> **A Ayla não é receita de bolo, e a BIA não existe para dar mais conteúdo.**
> O diferencial da Kolo tem de aparecer no PROCESSO:
>
> não olhar só o comportamento → procurar **necessidades e mecanismos** →
> conhecer **aquela** criança → considerar **o adulto que conduz** →
> identificar **interpretações e crenças** que limitam → procurar
> **evidências reais, inclusive conquistas anteriores** → construir uma
> perspectiva **mais saudável e crível** → virar **linguagem** → escolher
> **estratégia personalizada** → **experimentar em pequeno** → observar →
> registrar aprendizado → usar na próxima orientação.
>
> ## O ciclo de raciocínio (repertório, NÃO roteiro obrigatório)
>
> situação observada → o que já sabemos da criança/família → mudanças
> recentes e fatos anteriores → necessidades por trás do comportamento →
> hipóteses plausíveis → o que ainda precisa ser distinguido → **pergunta
> realmente útil, só se necessária** → interpretações/crenças do adulto →
> evidências que sustentam ou desafiam → perspectiva mais realista →
> linguagem para o adulto → estratégia → pequena experiência → observar →
> transformar em aprendizado.
>
> **A Ayla escolhe quais partes valem naquele momento.** Percorrer tudo em
> toda resposta seria o interrogatório que o Core já proíbe.
>
> ## As cinco camadas (hipótese arquitetural a validar)
>
> - **CORE** — identidade, limites, segurança e forma de conversar. **Manda
>   sempre.**
> - **KOLO VIVO + HISTÓRICO + APRENDIZADOS** — quem é esta criança, o que
>   aconteceu, o que funcionou, mudanças e conquistas.
> - **BIA** — como **pensar** sobre o caso: mecanismos, necessidades
>   possíveis, hipóteses, perguntas discriminativas, relações entre
>   domínios, crenças a investigar, o que observar.
> - **BOAS PRÁTICAS** — repertório de estratégias e intervenções.
> - **FONTES OFICIAIS/VIVAS** — fatos atuais, legislação, direitos.
> - **A AYLA** cruza as camadas e raciocina **com** a família.
>
> Precedência a confirmar: em conflito sobre **fato datável**, a fonte
> oficial atual prevalece sobre a BIA. Ver PEND-094 e PEND-101.
>
> ## Duas regras de qualidade
>
> **1. RECUPERAR CONHECIMENTO NÃO É MOSTRAR CONHECIMENTO.** Três chunks
> excelentes podem resultar em **uma** excelente pergunta para a mãe. Nada de
> resposta com cara de aula, relatório clínico ou despejo. O conhecimento
> atua **silenciosamente** no raciocínio.
>
> **2. NÃO BASTA ESTAR CORRETO.** A régua é: *"esta resposta tem a forma Kolo
> de pensar, ou poderia ter sido produzida por qualquer assistente
> genérico?"*. Se poderia ser genérica, **ainda falta alguma coisa**.
>
> ## A capacidade que um chatbot genérico não tem
>
> A memória longitudinal permite usar **a própria história daquela família**
> como evidência — inclusive **evidência de capacidade e evolução**, não só
> do problema. Uma dificuldade de hoje **não vira identidade, incapacidade
> permanente nem previsão de futuro**.
>
> **CRITÉRIO DE BAIXA (revisto):** a Forma Kolo de Pensar escrita e
> verificável, a precedência das cinco camadas definida, e prova técnica de
> que nenhuma camada cria segunda fonte de regras acima do Core.

> **ESTA FICHA VIROU A GOVERNANÇA DO CONHECIMENTO (18/08).** O que ela já
> mediu sobre o acervo continua valendo abaixo; o que se acrescenta é a
> precedência entre as quatro camadas:
>
> - **PERFIL/CONVERSA** = verdade sobre AQUELA criança;
> - **BIA** = conhecimento técnico e raciocínio adotados pela Kolo;
> - **FONTES OFICIAIS/VIVAS** = autoridade sobre fato atualizável;
> - **CORE** = comportamento, limites e forma de conversar. **Manda sempre.**
>
> Regra a confirmar: havendo conflito sobre **fato datável**, a fonte oficial
> atual prevalece sobre a BIA. Ver PEND-094 e PEND-101.
>
> **CRITÉRIO DE BAIXA:** precedência escrita, com prova técnica de que a BIA
> não cria segunda fonte de regras acima do Core.
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010 +
`docs/cowork-frente-1-skills.md`, `docs/cowork-frente-2-boas-praticas.md`,
`docs/frente-import-documentos.md`

- **✅ A BASE 3 SUSTENTA GENERALIZAÇÃO POR MECANISMO — medido em 11/08/2026
  (Golden Case L, `docs/bancada/golden-case-l-*`).** Uma boa prática real do
  acervo (brincadeira de papéis, `imitacao`+`socializacao`), **sem nenhum
  `passos_praticos` preenchido**, entregue idêntica a três perfis com o mesmo
  objetivo, produziu **generalização em 6 de 6 execuções**: o modelo abstraiu o
  princípio ("criança lidera", reciprocidade, turnos, motivo real para falar) e
  recriou a experiência em três formatos funcionalmente distintos — mediação
  por desenho, turnos motores com a bola, alternância de papéis com apoio
  visual. Não copiou o médico da BP em nenhuma.
  - **Veredito: PASS PARCIAL.** Generalização 6/6, mas 1 PASS_FORTE contra 5
    parciais, decoração residual em 4/6, e um perfil instável entre execuções
    (ver PEND-032).
  - **⚠️ CONCLUSÃO QUE FECHA UMA PORTA, DE PROPÓSITO:** das 370 BPs ativas,
    **apenas 7 têm formato de atividade proposta** e 67% têm `passos_praticos`.
    **Isso NÃO é deficiência comprovada.** A BP que gerou as três intervenções
    é uma ORIENTAÇÃO, sem passos — e bastou. **Não há evidência para criar
    catálogo de atividades nem taxonomia nova**, e criar seria consertar o que
    não quebrou. Se algum dia houver, que venha de um caso que falhe, não de
    uma contagem.
  - **NÃO SEI** se BPs menos explícitas sobre mecanismo generalizam igual —
    testei o melhor caso do acervo, deliberadamente. O gargalo medido está no
    CONTEXTO (o Plano não recebe perfil consultável nem âncora), não na base.

- **Impacto:** a Ayla responder por conhecimento genérico existindo material
  melhor no acervo é o desperdício mais caro da Kolo — paga-se para escrever
  conteúdo que não chega à família.
- **DESEJADO — A DEFINIR COM PRODUTO** (parte de curadoria):
  1. o que entra no acervo (livro, guia, artigo, conteúdo próprio), com autoria,
     versão e data;
  2. quem aprova, e o que acontece com conteúdo antigo, duplicado ou conflitante;
  3. quando a Ayla **deve** citar a fonte para a mãe.
- **A investigar (ATUAL), quando o DESEJADO fechar:** o que existe · como está
  indexado · como é recuperado · o que é injetado · **o que efetivamente chega
  ao modelo** · o que é usado na resposta. São camadas diferentes que falham por
  motivos diferentes (§15 do protocolo de engenharia).
- **Estado conhecido, não reconferido:** parte do acervo estaria inalcançável
  por skills inativas, e o WhatsApp não leria boas práticas. A **BIA**
  (biblioteca) existe **fora da `main`**: conferido em 2026-08-08 — **zero
  arquivos de BIA em `origin/main`**, só no branch `bia/ciclo-tecnico`, com
  migrações nunca aplicadas.
- **✅ ETAPA 1 — RASTREABILIDADE, NO AR desde 2026-08-08**
  ([#60](https://github.com/sergiokoloszuk/kolo-familia/pull/60)). *Enxergar
  antes de melhorar: nada de ranking, conteúdo, seleção ou prompt foi tocado.*
  - **PASSOU A SER OBSERVÁVEL**, por turno e nos dois canais, em `eventos_app`
    (`kind = conhecimento_consultado`): canal · família · criança · skills
    roteadas · quantas tags entraram · idade usada · **IDs recuperados** ·
    **IDs enviados ao modelo** · se o bloco saiu vazio · **por que**. Só id,
    contagem e rótulo — nenhum texto de BP, de família, de prompt ou de
    resposta, que já vivem em outro lugar.
  - **VAZIO DEIXOU DE SER UM ESTADO SÓ:** `sem_skill` (nem se consultou) ·
    `acervo_vazio` (consultou e não havia) · `erro_na_consulta` (a consulta
    quebrou, e a falha era engolida num `console.warn` que não persiste). Os
    três produziam exatamente o mesmo bloco ausente.
  - **CONTINUA NÃO OBSERVÁVEL, de propósito: o USO.** Ter a boa prática no
    contexto não prova que ela sustentou a resposta. O evento grava
    `uso_efetivo: "nao_observavel"` por extenso, para que ninguém conclua o
    contrário depois. Provar uso exige outra coisa — o modelo citar o id, ou um
    juiz comparando resposta e conteúdo — e **é decisão de etapa futura**.
  - **A observabilidade não mudou o que mede:** seleção, ordem, bloco, prompt e
    resposta idênticos. O registro não é esperado (`void`) e tem duas camadas
    de `catch` — nenhuma família perde resposta por uma linha de log.
  - **`logEvent` ganhou `persistir`**: nem todo evento que precisa sobreviver é
    um problema, e marcar operação normal como `warn` envenenaria a severidade.
  - **Validação:** 19 testes, três sabotagens provadas (perder a associação com
    a família quebra 1; perder a detecção de vazio quebra 4; confundir erro com
    acervo vazio quebra 2). **Zero rastros gravados até agora** — não houve
    conversa depois do deploy, e **não fabriquei tráfego**. A primeira conversa
    real produz a evidência.
  - **O que isto desbloqueia:** a validação por conversas reais que esta ficha
    exige, e a separação entre erro de conhecimento e erro de raciocínio que a
    PEND-016 vai precisar.
- **Inclui o pipeline de Admin** (upload → extração → classificação → proposta
  da IA → revisão humana → aprovação → disponível para a Ayla), já desenhado em
  `docs/frente-import-documentos.md`.
- **EVIDÊNCIA NOVA SOBRE ROTEAMENTO (2026-08-08):** com a entrada guiada, a
  escolha numérica passa a **semear a skill** quando o classificador não
  devolve nenhuma. O rastro da etapa 1 mostra esse roteamento como qualquer
  outro. **Isto não resolve nada desta ficha** — ranking, peso e seleção
  continuam como estavam, e a qualidade do que é recuperado segue em aberto.
- **EVIDÊNCIA REAL — conversa da Karina, 2026-08-09.** O rastro da etapa 1
  produziu o primeiro laudo por turno desta base.
  - `5`/sensorial → **3 recuperadas, 3 enviadas**, `idade=18`. **Pertinentes:**
    o Mario **tem 18 anos**, e vieram BPs de faixa 13-18 sobre autorregulação
    sensorial em adolescente.
  - `Tarefas` → **3 recuperadas, 3 enviadas, `idade=null`** — e aí entraram
    *"Música e dança livre… ritmo"* (faixa 1-3) e *"Sustentação cervical cresce
    entre 3-5 meses"* (faixa 0-1) **para um adolescente**.
  - `Começar/Matemática` e `Ele não quer fazer lição` → skill `foco`, `idade=18`,
    3 de 3, faixa adequada. **Pertinentes.**
  - **🐛 ACHADO: a idade desaparece entre turnos.** Três turnos com `idade=18` e
    um, no meio, com `null`. Quando a idade some, a regra tolerante de
    `idadeElegivel` — **deliberada e certa** para família sem data de nascimento
    — deixa entrar conteúdo de bebê. **O defeito não é o filtro: é a idade
    sumir.** Causa provável: `membroConversa` oscila entre turnos da mesma
    conversa. **NÃO corrigido:** exige entender a oscilação, e mexer às cegas na
    resolução de criança é território do isolamento entre irmãos.
    **Destino: investigação própria nesta ficha, com o rastro como baseline.**
  - **🔴 O ACERVO NÃO TEM O QUE A CONDUÇÃO PRECISARIA — medido em 2026-08-09.**
    Perguntou-se se faltava criatividade à Ayla ou conteúdo à base. **É
    conteúdo.** Na skill `foco`: 35 BPs ativas, 33 com passos práticos, **6 com
    linguagem lúdica** (missão · jogo · brincadeira · desafio) — e **ZERO delas
    elegível para 18 anos**. As seis são de faixa infantil.
    Respondendo item a item: **existiam?** sim, seis · **elegíveis?** não,
    nenhuma · **recuperadas?** não · **chegaram ao modelo?** não · **apareceram
    na resposta?** não — e é exatamente por isso que a resposta ficou em
    *"reduza, pause, observe"*.
    **Consequência para o desenho:** pedir à Ayla que "seja mais criativa com
    missões" para um adolescente seria pedir que ela **invente**, não que use a
    base. **Não é bug de recuperação; é lacuna de curadoria** — e some junto com
    `meu_bem_estar` na lista do que o acervo não cobre.
  - **Uso efetivo continua não observável.**
- **🔴 AUDITORIA DOS DOIS ACERVOS — 2026-08-09. O MATERIAL EXISTE E NÃO CHEGA.**
  - **ACERVO 1 · `boas_praticas`** — 370 ativas, 15 temas, faixa etária em 368.
    Campos ricos: `versao_conversa`, `quando_usar`, `erros_comuns`,
    `passos_praticos`, `tags`, `perfis_aplicaveis`, `nivel`.
  - **ACERVO 2 · `docs/skills/*.md`** — **84 647 caracteres** de conteúdo
    editorial aprovado, marcado *"FONTE CANÔNICA EDITORIAL — salvo VERBATIM"*,
    em 7 arquivos (aprendizado, autonomia, foco, imitação, motor, nutricional,
    socialização). Contém **exatamente o mapa de investigação por tema** que
    esta frente ia redesenhar: `foco.md` diferencia **doze** motivos distintos
    para "não presta atenção" e lista dezesseis situações de entrada.
    **⚠️ NENHUM CÓDIGO LÊ ESSES ARQUIVOS.** Grep exaustivo em `apps/web/src` e
    `scripts`: zero referências. Os `.md` estão no repositório e **nunca
    chegaram a lugar nenhum**.
  - **O QUE ESTÁ NO BANCO É 13× MENOR.** `specialist_prompt_templates` guarda
    14 skills com quatro campos curtos cada (`objective`/`tone`/`scope`/
    `limits`) — **6 507 caracteres somando as catorze**, contra 84 647 no
    markdown das sete.
  - **E NO WHATSAPP NEM ESSES 6 507 CHEGAM.** A web injeta `objective` no prompt
    (`lib/ia/prompt.ts:34`); no WhatsApp a skill é **apenas chave de
    recuperação** — nada do conteúdo editorial dela entra no prompt. É uma
    assimetria maior que a das tags.
  - **QUATRO CASOS DE BANCADA — o material certo existe e não é escolhido:**

    | caso (idade) | no tema | na faixa | falam do subtema | recuperados | do subtema **fora** |
    |---|---|---|---|---|---|
    | leitura (8) | 39 | 13 | 3 | 3 | 2 |
    | bate na irmã (5) | 75 | 34 | **11** | 3 | **10** |
    | não começa a lição (8) | 35 | 9 | 6 | 3 | 4 |
    | sensorial na tarefa (8) | 38 | 11 | 6 | 3 | 4 |

    No caso da irmã, ficaram de fora *"Explosões de raiva — bate, grita, joga
    coisas: identifique gatilhos"* e *"Valide emoções: 'vejo que você está bravo
    porque…'"* — **os dois conteúdos que descrevem literalmente o caso.**
  - **DOIS MODOS DE FALHA, AGORA DISTINGUÍVEIS.** (1) *o conteúdo não existe*
    para aquela faixa — foi o caso do lúdico para adolescente, medido em 08/08;
    (2) *o conteúdo existe e não é escolhido* — é este, e é o mais comum.
    **A causa do (2) é o ranking empatado**: como o peso não ordena, a seleção
    ignora o subtema e devolve os três primeiros da ordem física.
  - **RESPOSTAS DIRETAS:** (a) a idade **influencia** a recuperação (filtro em
    memória), mas **não** o ranking · (b) o subtema — leitura, bater, começar —
    **não influencia nada**: a consulta é por rótulo, e o texto da mensagem não
    entra · (c) as perguntas por tema/idade **não chegam ao condutor**, porque
    ninguém lê os `.md` · (d,e) atividades, frases e orientações só chegam se
    caírem por acaso no top-3 · (f) **três itens no total, sem tipagem** — o
    sistema não sabe distinguir orientação de brincadeira · (g) **sim, o
    ranking é o gargalo** · (h) **não**, os canais recebem repertório diferente.
  - **PODEMOS PROVAR QUE FOI USADO?** Não. Continua **não observável** — o
    rastro prova envio, nunca uso.
- **ANATOMIA DOS `docs/skills/*.md` — AUDITADA EM 2026-08-09.** Os arquivos têm
  estrutura funcional consistente, **com nomes de seção próprios** — não é
  preciso impor taxonomia nova:
  `MISSÃO` · `PRINCÍPIO CENTRAL` · `REGRA DE CONDUÇÃO` ·
  **`TRIAGEM INICIAL — DUAS PERGUNTAS QUE SEPARAM CAMINHOS`** (foco) ·
  **`PERGUNTA DE ALTO VALOR`** (autonomia, imitação) ·
  **`ANTES DE ORIENTAR, DIFERENCIE`** com cenários numerados (8 em aprendizado,
  18 em foco) · **`<SUBTEMA> — MAPA DE RACIOCÍNIO`** (aprendizado tem ESCRITA,
  LEITURA e MATEMÁTICA) · `ATIVIDADES` · `FRASES PARA O CUIDADOR` ·
  `ERROS COMUNS` · `O QUE OBSERVAR` · `PROGRESSÃO` · `USO DE INTERESSES` ·
  `RESULTADO ESPERADO`.
  - **O MAPA DE PERGUNTAS QUE ESTA FRENTE IA CRIAR JÁ ESTÁ ESCRITO.**
    `LEITURA — MAPA DE RACIOCÍNIO` traz exatamente as dimensões pedidas —
    reconhece letras · conhece sons · junta sílabas · junta e perde a palavra ·
    decodifica sem compreender · compreende quando leem para ele · trava em
    texto longo · é mais atenção que decodificação — **e traz o caso
    "junta as sílabas mas se perde" com a conduta pronta** (revelar uma sílaba
    por vez, reduzir campo visual, reconstruir a palavra ao final).
  - **A IDADE ESTÁ NOS ARQUIVOS**, mas em prosa: 10 a 31 menções por arquivo,
    **sem marcação estrutural**. Dá para ler, não dá para filtrar. **Lacuna
    documentada** — e é a razão pela qual "idade muda o repertório" ainda não
    se sustenta do lado editorial.
  - **A CAMADA 1 EXISTE E FOI CARREGADA; A CAMADA 2 NUNCA TEVE DESTINO.** Cada
    `.md` termina com um bloco YAML *"destilação para
    `specialist_prompt_templates`"* — e é isso que está no banco. Os outros ~95%
    do arquivo (mapas, cenários, atividades, frases) **não têm para onde ir**.
    Não é conteúdo perdido: é conteúdo sem tubulação.
  - **SOBREPOSIÇÃO COM `boas_praticas`: ZERO.** Testadas 8 frases de `foco.md`
    contra as 370 boas práticas — **nenhuma existe lá**. Os dois acervos são
    **complementares**, e a hipótese está confirmada por medição:
    **`docs/skills` = como conduzir e o que compreender** ·
    **`boas_praticas` = o que sugerir e como executar.**
  - **MELHOR PONTO DE INTEGRAÇÃO:** o mesmo de `recuperarBoasPraticas` — o
    módulo já é neutro de canal e serve os dois. O material editorial entra como
    **segunda fonte no mesmo bloco**, com **recuperação seletiva por seção**
    (sem contexto → `MAPA DE RACIOCÍNIO`/`TRIAGEM`; com suficiência →
    `ATIVIDADES`/`FRASES`/orientações). **Não despejar arquivo inteiro.**
  - **CUSTO ESTIMADO:** o arquivo inteiro custaria ~21 mil tokens por turno
    (84 647 chars ÷ 4) — inviável. **Uma seção** custa 300 a 900 tokens, na
    ordem do bloco de repertório atual (3 739 chars no caso medido). O parsing
    dos `.md` deve ser feito **em build ou cache**, não por turno.
- **BANCADA COM CASOS REAIS — 2026-08-09.** Quatro relatos de produção, sem
  escolher os que favorecem a arquitetura. **Existe · elegível · recuperado ·
  enviado · função · uso observável** por caso:

  | caso real | no tema | na faixa | **aderentes** | chegam hoje |
  |---|---|---|---|---|
  | escrita: *"copia perfeito se olhar, sem o modelo não escreve"* (18a) | 39 | 11 | 3 | **1** |
  | foco: *"não consegue se concentrar"* (relato vago, 8a) | 35 | 9 | 5 | **2** |
  | agressividade: *"é agressivo demais, não sossega"* (sem idade) | 75 | 75 | 6 | **0** |
  | recusa alimentar após mudar de escola (7a) | 27 | 4 | **0** | — |

  - **O pior é o terceiro.** Existem *"Agressão física é comunicação de
    frustração sem palavras"* e *"Explosões de raiva — bate, grita, joga coisas:
    identifique gatilhos"*, e **nenhum dos dois chega**. Entram no lugar
    "discussões abertas sobre notícias" e "o cérebro tem andares".
  - **⚠️ O QUARTO É O CASO DE BASE INSUFICIENTE**, e ele importa tanto quanto os
    outros: recusa alimentar ligada a **mudança de contexto** não tem nenhum
    conteúdo aderente em `nutricional` para 7 anos — só 4 BPs sobrevivem ao
    filtro de idade, e nenhuma fala do assunto. **Aqui nenhum ranking resolve.**
    É lacuna de curadoria, e o veredito honesto é *"a base ainda não tem
    repertório para responder isso com a qualidade que queremos"*.
  - **Uso efetivo: não observável**, em todos os quatro.
- **ROADMAP DA NOVA EXPERIÊNCIA (nomes acordados em 2026-08-09):**
  **BASE 1 · PERFIL DA CRIANÇA** (Kolo Vivo / subcampos) ·
  **BASE 2 · PERGUNTAS E ORIENTAÇÕES POR TEMA** (`docs/skills/*.md`) ·
  **BASE 3 · ATIVIDADES, BRINCADEIRAS E BOAS PRÁTICAS** (`boas_praticas`).

  | fase | o quê | estado |
  |---|---|---|
  | 1 | BASE 1 consultável campo a campo | **CONCLUÍDA** ([#71](https://github.com/sergiokoloszuk/kolo-familia/pull/71)) |
  | 2 | BASE 2 seletivamente acessível | **CONCLUÍDA** ([#72](https://github.com/sergiokoloszuk/kolo-familia/pull/72)) |
  | 3 | BASE 3 · ranking por aderência ao relato | **CONCLUÍDA** ([#74](https://github.com/sergiokoloszuk/kolo-familia/pull/74)) — construída, provada, **não ligada** |
  | 3b | BASE 3 · o conteúdo certo chega ao ranking | **CONCLUÍDA** ([#75](https://github.com/sergiokoloszuk/kolo-familia/pull/75)) — **não ligada** |
  | 4A | piloto em **Estratégias** | próxima · começar por aprendizado/leitura e foco |
  | 4 | nova experiência em **Estratégias** | marco de produto |
  | 5 | WhatsApp | só após aprovação da Karina |
- **✅ FASE 2 · BASE 2 SELETIVA — NO AR (2026-08-09).** O patrimônio editorial
  deixou de ser inalcançável. **Nada mudou para as famílias**: esta fase cria
  disponibilidade, não comportamento.
  - **188 seções parseadas dos 7 temas**, pelos títulos que o material já tem —
    nenhuma taxonomia paralela. Cada seção guarda tema · seção · título ·
    subtema · estado · **id estável** (`aprendizado/leitura-mapa-de-raciocinio`).
  - **GERADO EM BUILD, não lido em runtime.** Os `.md` vivem em `docs/`, fora de
    `apps/web`; ler disco em produção dependeria de a Vercel empacotar arquivo
    de fora do app, e falharia em silêncio no pior lugar. O módulo gerado é
    importado como código: **zero I/O e zero chamada de IA por turno**.
  - **🐛 ACHADO: o material não é formatado de maneira uniforme.**
    `nutricional.md` **não usa `#` nos títulos** — escreve em caixa alta. Na
    primeira geração ele saiu com **zero seções**. O gerador passou a aceitar os
    dois formatos, mas fica registrado: **quem escrever material novo precisa
    saber que o formato importa**, e um `.md` mal formatado desaparece em
    silêncio. O teste de defasagem cobre a regressão.
  - **CUSTO — o problema estava aqui:** os 7 arquivos somam **~21 162 tokens**;
    `aprendizado.md` inteiro, ~3 271. O **bloco entregue tem ~523 tokens**
    (3 seções) e o mapa de leitura sozinho, **~142**. Redução de **97,5%**
    contra mandar o material todo.
  - **LATÊNCIA:** 1000 consultas em **49,6 ms** (0,05 ms cada); uma consulta com
    bloco montado, **0,145 ms**. **Nenhuma chamada de IA acrescentada** —
    requisito cumprido.
  - **GOLDEN CASE DE LEITURA, provado com o conteúdo REAL:** `tema=aprendizado,
    subtema=leitura, estado=investigacao` devolve
    `aprendizado/leitura-mapa-de-raciocinio` em primeiro, com as sete
    diferenciações do material — e **sem** trazer os mapas de escrita e
    matemática. O trecho *"junta as sílabas, mas se perde"* e a conduta *"não
    volte para vamos ensinar as letras"* estão recuperáveis.
  - **⚠️ BASE 2 INDISPONÍVEL PARA: sono · emocional · sensorial · comunicação ·
    rotina.** Cinco dos temas mais frequentes da conversa **não têm material de
    condução** — inclusive **sono**, que é o golden case da frente. Nenhum
    conteúdo foi inventado. **É achado, e é grande:** a Fase 4 vai conduzir com
    BASE 2 em aprendizado, foco, autonomia, imitação, motor, nutricional e
    socialização — e **sem ela** nos outros cinco.
  - **Testes:** 20 novos, com o conteúdo real como prova. Três sabotagens:
    perder o reconhecimento de subtema quebra 3 · devolver o tema inteiro quebra
    6 · deixar o módulo gerado defasar quebra 2.
- **✅ FASE 3 · BASE 3 — ADERÊNCIA AO RELATO (2026-08-09). CONSTRUÍDA E
  PROVADA, MAS NÃO LIGADA.** Como nas Fases 1 e 2, nada mudou para as famílias:
  a função existe, tem teste e **nenhum caminho de produção a chama**. Ligar é
  decisão da Fase 4.
  - **O que faz:** dentro do conjunto **já elegível** (skill · tags · status ·
    faixa etária intactos), ordena por aderência ao relato. Determinística,
    **zero chamada de modelo**, 0,3 a 5 ms por caso.
  - **Três defesas contra caça-palavra:** um termo sozinho **zera** (não é
    aparado) · dois termos no mesmo campo valem mais que a soma · **piso de 10**,
    abaixo do qual o ranking **se abstém** e devolve a ordem que já viria.
  - **🔴 O ACHADO QUE MUDA A CONCLUSÃO DA FASE: reordenar não resolve o caso
    que motivou a fase.** No caso *"bate na irmã quando é contrariada"* o
    ranking **não interferiu** — porque *"Explosões de raiva: bate, grita, joga
    coisas"* **não estava entre os 10 elegíveis**. O corte de `.limit(40)` no
    banco, feito por um peso que não ordena, **já tinha excluído o conteúdo
    certo antes de qualquer ranking**.
    | caso | elegíveis | interferiu? |
    |---|---|---|
    | bate na irmã (5a) | 10 | **não** — o conteúdo certo não é candidato |
    | leitura silabando (8a) | 13 | **não** — mesma causa |
    | não começa a lição (8a) | 9 | **sim** |
    | sensorial na tarefa (8a) | 11 | **sim**, e bem (25 e 18 pontos) |
    **A causa raiz é a montante: o universo de candidatos.** Fica registrado
    como **FASE 3b**, e é ela que resolve os casos A e C.
  - **CASOS NEGATIVOS calibraram o piso, e isso não foi teórico.** Com piso 8,
    *"ele bate a porta quando sai do quarto"* subia um conteúdo sobre **medo**
    (porta + quarto convergindo num texto de outro assunto). Em 10, os dois
    negativos deixam de interferir e os positivos seguem passando.
  - **DIVERSIDADE FUNCIONAL — medida, não corrigida.** Nos quatro casos havia
    orientação, atividade, brincadeira e frase entre os candidatos; o top-3
    **antes** entregava 2 funções distintas, e **depois** 3 no caso sensorial.
    **Três itens tematicamente certos e funcionalmente idênticos ainda produzem
    resposta rasa** — registrado para a Fase 4, sem diversidade forçada agora.
  - **IDADE:** o ranking roda **depois** da elegibilidade; nada semanticamente
    ótimo mas fora de faixa consegue subir. Coberto por teste.
  - **Testes:** 17 novos. Três sabotagens: tirar a convergência quebra 1 ·
    baixar o piso quebra 1 · ignorar o relato quebra 4.
- **REQUISITO ARQUITETURAL REGISTRADO, sem implementar:** BASE 2 e BASE 3 **não
  devem ficar presas a uma origem única**. Conhecimento aprovado vindo de
  livros, materiais Kolo, artigos ou especialistas poderá alimentar as mesmas
  camadas — e **a origem precisa ser preservável**. Nenhuma ingestão nesta fase.
- **✅ FASE 3b · O CONTEÚDO CERTO CHEGA AO RANKING (2026-08-09).** Construída e
  provada. **Continua não ligada** — nenhum caminho de produção chama o ranking.
  - **⚠️ CORRIJO O QUE EU MESMO REPORTEI NA FASE 3.** Eu escrevi que
    *"Explosões de raiva: bate, grita, joga coisas"* **não estava entre os
    elegíveis**. **Estava** — posição 17 de 75, faixa 4-6, elegível para a
    criança de 5 anos. Eu inferi a causa sem verificar. A causa real era outra,
    e é mais interessante: **só a palavra "bate" coincidia.** A boa prática fala
    de *"agressão"* e *"após recusas"*; a mãe escreveu *"bate"* e
    *"contrariada"*. Um termo sozinho não passa a convergência, então **o
    conteúdo mais aderente do acervo pontuava zero**.
  - **DUAS CAUSAS DISTINTAS, as duas corrigidas:**
    1. **A distância entre o vocabulário da mãe e o do acervo.** Resolvida com
       um mapa de **conceitos** — oito grupos pequenos e revisáveis (bater ≈
       agressão · contrariar ≈ recusa/frustração · começar ≈ iniciar · irmã ≈
       irmão · ler ≈ leitura/sílaba · dormir ≈ sono · barulho ≈ sensorial ·
       manter ≈ terminar). **É decisão editorial, não técnica**, e está
       comentada como tal.
    2. **O corte de candidatos.** `.limit(40)` descartava, medido, **51 boas
       práticas elegíveis** para uma criança de 5 anos — 24 em `emocional`, 19
       em `comunicacao`, 4 em `rotina`. Subiu para **200**, que é **teto de
       segurança, não critério**: buscar a skill inteira custa **o mesmo**
       (91 ms com 40, 90 ms com 75).
  - **🐛 O CASO NEGATIVO PEGOU UM BUG REAL:** o radical `port` (de "porta")
    casava dentro de **"importante"**, **"suporte"**, **"oportunidade"** — e
    fazia subir conteúdo de crise emocional num relato sobre bater a porta.
    Corrigido com fronteira de início de palavra.
  - **FUNIL, antes × depois** (caso A): skill 75 → elegíveis **10 → 34** → com
    pontuação **4** → top-3.
    | | top-3 |
    |---|---|
    | **antes** | "cérebro tem andares" · "crianças pequenas não têm capacidade" · "momentos de quietude" |
    | **depois** | "quando a criança entra em crise (agressividade, recusa)" **44pts** · "bater, morder, chutar: formas de comunicação" **35pts** · "explosões de raiva — bate, grita" **21pts** |
    Os quatro golden cases passaram a interferir. Os **dois negativos** —
    "bate a porta" e "lê livro à noite" — voltaram a **não interferir**.
  - **Latência:** 0,7 a 4,3 ms de ranking; consulta ao banco **inalterada**.
    Zero chamada de modelo.
  - **Testes:** 23 no total (6 novos na 3b). Três sabotagens: tirar os
    conceitos quebra 3 · tirar a fronteira de palavra quebra 1 · voltar o teto
    para 40 quebra 1.
- **📌 REGISTRO QUE NÃO PODE SE PERDER:** *ranking bom não corrige candidato que
  morreu antes do ranking* — **e diagnóstico rápido não substitui verificação**.
  Nesta frente as duas coisas apareceram juntas: o corte era real, mas **não era
  a causa do caso A**, e eu só descobri porque medi a posição da boa prática em
  vez de confiar no que tinha escrito.
- **Depende de:** desenhar junto com PEND-016 e PEND-018.
- **Admin:** ADMIN PRECISA DE AJUSTE — administrar acervo, e ver o que foi
  recuperado e o que foi usado.
- **Critério de conclusão:** DESEJADO da curadoria aprovado; auditoria das seis
  camadas com números; decisão sobre a BIA (entra na `main` ou é descartada).
- **Agente recomendado:** PROPOR (curadoria) → AUDITAR (camadas)

---

### PEND-018
**Memória e retrato da criança**
Bloco: **C · Memória** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010 +
`docs/perfil-vivo-fatos-versionados.md`

- **Impacto:** é o que faz a orientação ser *daquela* criança. Sem separar fato,
  relato de terceiro e inferência da IA, tudo vira "a Kolo disse" — e um
  relatório para escola ou médico não pode nascer assim.
- **Separação conceitual que precisa existir, e hoje não tem clareza:**
  1. **base de conhecimento da Kolo** (geral, serve a muitas crianças);
  2. **memória da criança** (o que a família contou);
  3. **evidência externa** (professora, terapeuta, laudo — com autor e data);
  4. **histórico de intervenção e resultado** (o que foi tentado, o que funcionou).
- **DESEJADO — A DEFINIR COM PRODUTO:**
  1. como entra informação de professora/escola/terapeuta: origem, autor, data,
     período observado, criança, tipo;
  2. como a tela e a Ayla distinguem "a professora relatou" de "a Ayla inferiu";
  3. o que acontece quando duas informações se contradizem.
- **APRENDIZADO DE 2026-08-09 (Fase 3b): não reportar causa que não foi
  medida.** Na Fase 3 afirmei que a boa prática certa "não estava entre os
  elegíveis". Estava — posição 17 de 75. A causa real era outra, e a inferência
  errada quase gerou uma fase inteira resolvendo o problema errado. **O corte de
  candidatos existia e valia corrigir; só não era o que eu disse que era.**
- **APRENDIZADO DE 2026-08-09 (Fase 3): sabotagem que não morde é teste que não
  existe.** Duas das três sabotagens da Fase 3 passaram na primeira tentativa —
  não porque o código resistia, mas porque **os testes não cobriam aquelas
  regras**. Uma delas expôs um defeito real de desenho: o clamp de convergência
  usava `PISO - 1`, então baixar o piso produzia pontuação negativa e mascarava
  a própria sabotagem. **Duas regras independentes não podem depender uma da
  outra** — e foi a sabotagem, não a leitura do código, que revelou isso.
- **APRENDIZADOS DE 2026-08-09 (prototipação e medição de latência):**
  1. **Protótipo conversacional escrito à mão é diagnóstico barato.** Escrever as
     quatro conversas como a mãe as veria expôs, em minutos, que o segundo nível
     não precisa de árvore e que a suficiência chega mais cedo — duas coisas que
     nenhuma leitura de código tinha mostrado. **Prototipar a experiência antes
     de desenhar o mecanismo** evita construir a árvore que não era necessária.
  2. **Decompor a latência desmente a suspeita.** Medido: catálogo 204 ms ·
     classificação 2 172 ms · recuperação **97 ms** · modelo 2 408 ms. A
     recuperação, que era a suspeita natural, é a etapa **mais barata de todas**.
     O custo está em **encadear chamadas de modelo** (até três por turno) e nos
     **4 s de "digitando"** — nenhum dos dois aparece se a gente otimizar no
     escuro.
- **APRENDIZADOS DE 2026-08-09 (auditoria do teste real da entrada guiada):**
  1. **Latência técnica e latência conversacional são métricas diferentes, e as
     duas precisam ser medidas.** A percepção de "quase um minuto" somava o
     tempo de digitação da mãe ao da Ayla; **medido, o técnico foi de 10 a 25
     segundos por resposta**. O que incomodava era a outra: **quatro trocas até
     a ajuda forte**. Otimizar a errada custaria dias e não mudaria a sensação.
  2. **Rastro de conhecimento prova PRESENÇA no contexto, não USO pelo modelo.**
     Confirmado na prática: dá para afirmar que três boas práticas de faixa
     13-18 chegaram ao prompt; **não dá para afirmar que a resposta se apoiou
     nelas.**
  3. **Conferir o dado antes de reportar o alarme.** Vi `idade=18` no rastro e
     quase reportei bug grave de faixa etária — o Mario **tem** 18 anos e a
     recuperação estava certa. O bug verdadeiro era outro e menor (a idade sumir
     num turno), e só apareceu porque conferi a data de nascimento antes de
     escrever.
- **APRENDIZADO A INCORPORAR (2026-08-08, vindo da PEND-004):** *desejado novo
  que contradiz uma decisão antiga documentada exige **decisão explícita de
  produto** — não se sobrescreve em silêncio nem se preserva o legado por
  inércia.* Na Rotina, duas cláusulas do desejado revertiam decisões de 03/08
  que **não eram erro** e traziam o motivo escrito no código. Viraram D-R1 e
  D-R2, foram decididas, e a genealogia antiga fica preservada junto da nova.
- **APRENDIZADOS DA EXECUÇÃO EM FATIAS (2026-08-08, PEND-004):**
  1. *Antes de criar tabela ou coluna, procurar a migração que já resolveu o
     problema ao lado.* A fatia de feedback ia nascer com migração; a 0075 já
     tinha as quatro colunas certas, aplicadas em produção. **Zero schema
     novo.** O reflexo de "feature nova, tabela nova" custa caro.
  2. *Teste de regressão pega o autor mudando o que não devia — duas vezes na
     mesma missão.* Ao reescrever um bloco de critério, derrubei junto duas
     regras que a decisão NÃO revogava (tema não é motivo pra cartão; horário
     proposto). Nos dois casos o teste antigo é que avisou, e a correção foi no
     código, não no teste. **Quando um teste antigo falha, a primeira pergunta
     é se a decisão o revogou — não como fazê-lo passar.**
  3. *Decisão de produto que vive em texto precisa ser exportada para poder ser
     testada.* Dois contratos passaram a ser exportados nesta frente, sem mudar
     comportamento. Sem isso, a única forma de prender a decisão seria chamada
     real ao modelo — e a regra antiga voltaria no primeiro merge distraído.
- **Já desenhado, não recomeçar:** `docs/perfil-vivo-fatos-versionados.md`
  (fatos datados + proveniência + visão derivada) — decidido e **não construído**.
- **✅ OS DESAFIOS REAIS DO ONBOARDING CONDUZEM A ENTRADA (2026-08-08).** A
  entrada guiada lê `perfil_vivo_membro.categorias_extras.desafios_onboarding`
  e os apresenta **primeiro**, com o vocabulário canônico de
  `lib/conducao/temas.ts` — sem catálogo paralelo.
  - **AUSÊNCIA NUNCA É PREENCHIDA POR INFERÊNCIA.** Três desafios → mostra três.
    Um → mostra um. Nenhum → mostra os temas gerais **sem dizer "você me
    contou"**. Chave desconhecida (lixo, tema renomeado) é **descartada** em vez
    de virar uma linha sem rótulo: melhor um menu com dois itens verdadeiros do
    que três com um inventado.
  - Nome que não é nome passa pelo mesmo detector que já evitou *"Oi, Meu Nome
    e Gisela Meu Filgo e Davi"* — sem nome confiável, a saudação funciona sem
    nome.
- **ORIGEM DA FRASE "referência visual" — RASTREADA em 2026-08-09.** A Ayla
  disse *"Como ele copia bem quando tem referência visual…"*. Classificação:
  **A — fato real do perfil**, não inferência. Procedência:
  `perfil_vivo_membro.categorias_extras`, texto literal *"Copia palavras com
  perfeição quando vê o modelo, mas não consegue escrever sem referência
  visual — força em processamento visual, fraqueza em evocação de grafia."*
  **A memória funcionou, e funcionou bem.**
  - **⚠️ MAS O FATO FOI USADO FORA DO ESCOPO EM QUE FOI REGISTRADO.** O que está
    guardado é sobre **escrita e grafia**; a Ayla o aplicou a **matemática**,
    para justificar o exemplo resolvido ao lado. A extensão é plausível e pode
    até estar certa — **mas não é o que a família contou**, e saiu na voz de
    quem afirma algo sabido.
  - **É a mesma família de falha da uva-passa:** detalhe verdadeiro reusado fora
    do contexto original. Reforça que o problema não é a memória guardar errado,
    e sim **não carregar o escopo do que foi observado**. Requisito para o
    desenho desta ficha: **um fato precisa saber sobre o que ele fala.**
- **PERFIL VIVO — ESTRUTURA ATUAL, AUDITADA EM 2026-08-09.**
  `perfil_vivo_membro` tem seis campos de conteúdo (`essencial`, `como_e`,
  `corpo_rotina`, `desafios_regulacao`, `sensorial`, `completude_pct`) mais o
  saco `categorias_extras` em jsonb, onde vivem as 26 categorias e os
  `desafios_onboarding`.
  - **NÃO HÁ NADA que distinga**, na estrutura, **relato explícito da família ·
    observação · hipótese da Ayla · estratégia sugerida · estratégia testada ·
    resultado relatado.** Tudo vira texto no mesmo campo. É a causa estrutural
    dos dois casos já registrados: a uva-passa (fato revogado que continuou
    valendo) e a "referência visual" (fato verdadeiro usado fora do escopo).
  - **Requisito registrado, não construído:** perfil temático progressivo ·
    consultar antes de perguntar · não repetir pergunta já respondida ·
    **fato ≠ inferência** · estratégia sugerida ≠ testada · registrar resultado.
  - **REGRA DE PRODUTO (Sérgio, 2026-08-09):** *"o perfil não é um formulário
    que precisa ser concluído — é um retrato que a Ayla vai completando
    enquanto ajuda"*, e *"perguntar para ajudar agora; guardar para não
    precisar perguntar amanhã."*
- **MAPA TEMA → PERGUNTAS DO PERFIL — AUDITADO EM 2026-08-09. ELE EXISTE.**
  `lib/kolo-vivo/subcampos.ts` traz **111 subcampos estruturados em 16
  domínios**, com `label`, `opcoes` (chips), `lista` e `mostrarSe`
  (condicional). É o mapa de perguntas por tema que a frente procurava.
  - **⛔ NÃO HÁ CONDICIONAMENTO POR IDADE.** `mostrarSe` condiciona por
    **resposta de outro campo**, nunca por faixa etária. As 14 menções a idade
    no arquivo são texto de placeholder. **Este é o furo central do requisito
    "idade não é decoração"**: nem o perfil nem os `.md` permitem filtrar
    pergunta por faixa hoje.
  - **AS RESPOSTAS NÃO SÃO CAMPOS CONSULTÁVEIS.** Os 111 subcampos são
    **serializados como rótulos dentro de UM texto por domínio** em
    `perfil_vivo_membro` (`Aceita bem: … / Rejeita: …`). Decisão consciente para
    não reescrever o backend — mas a consequência é que *"este campo está
    vazio?"* não tem resposta programática. **Sem isso, "consultar antes de
    perguntar" não se implementa.**
  - **QUEM PREENCHE:** a tela do Kolo Vivo (web). Pelo WhatsApp, o caminho é
    indireto — a auto-incorporação grava em `sugestao_perfil_vivos`
    (**200+ linhas, camada1, `origem` ∈ {ayla, skill}, status aprovada/
    rejeitada**). **O WhatsApp não escreve subcampo diretamente.**
  - **NÃO DISTINGUE "não sabemos" DE RESPOSTA NEGATIVA** — tudo é texto.
  - **DATA E FONTE:** `sugestao_perfil_vivos` tem `origem` e `decidido_em`; o
    texto final no perfil **não carrega nem data nem fonte**. `origem` diz se
    veio da Ayla ou de uma skill — **não** se é relato da família ou inferência
    dela. É meio caminho, não a distinção pedida.
  - **HISTÓRICO:** não há. Resposta nova **sobrescreve** a anterior.
  - **O PLANO** consome o texto do perfil via `buildContext`, como qualquer
    outro contexto.
- **COMPARAÇÃO PERFIL × `docs/skills` — as três situações previstas, todas
  confirmadas (2026-08-09):**
  1. **Sobrepõem na função, não no conteúdo.** Os dois têm perguntas: as do
     perfil são **estruturais e estáticas** (o que queremos saber sempre); as
     dos `.md` são **diagnósticas e condicionais** (o que muda a conduta agora).
     **Unificar a função, não fundir os textos.**
  2. **Os `.md` têm perguntas excelentes que não são campo de perfil.** As oito
     dimensões do `LEITURA — MAPA DE RACIOCÍNIO` não existem em `subcampos.ts`.
     **Decisão pendente:** quais delas merecem virar campo persistente.
  3. **O perfil tem campos que os `.md` não mencionam** — e continuam
     necessários para conhecer a criança.
- **TABELA A · IDADE — evidência levantada em 2026-08-09, para decisão.**
  Varredura dos sete `.md` procurando diferenciação etária com substância
  (descartando placeholder e exemplo):

  | arquivo | diferencia hoje? | evidência real |
  |---|---|---|
  | aprendizado | **pouco** | uma marca explícita: `Adolescente/adulto:` (linha 486) |
  | autonomia | **não** | só exemplos (*"meu filho de 6 anos não se veste"*) |
  | foco | **não** | menciona "tarefa escolar", que é contexto, não faixa |
  | motor | **não** | só exemplo (*"meu filho de 5 anos"*) |
  | imitação · nutricional · socialização | **não** | nenhuma marca estrutural |

  - **LEITURA DO ACHADO — e ela muda a proposta:** o material é
    **deliberadamente agnóstico de idade**, porque descreve **mecanismos**
    (o que trava, como diferenciar), não currículo por faixa. As poucas marcas
    aparecem onde o mecanismo realmente muda — adolescente/adulto em
    aprendizado.
  - **PROPOSTA MÍNIMA, a decidir:** **não** criar faixa por seção. Marcar
    apenas onde o material **já** distingue, com uma linha de metadado por
    seção (`faixa: adolescente+`), deixando o resto como universal — que é o
    que ele é. **Qualquer marcação além disso é taxonomia inventada** e está
    fora do que a evidência sustenta.
  - ⚠️ Enquanto esta decisão não existir, **nenhuma resposta pode ser declarada
    "adaptada por faixa etária"** do lado editorial. A idade continua atuando
    só no filtro das `boas_praticas` (`faixa_etaria_min/max`) e como contexto
    no prompt.
- **TABELA B · PERSISTÊNCIA — evidência levantada em 2026-08-09, para decisão.**
  Perguntas editoriais reais confrontadas com os subcampos reais do perfil:

  | pergunta editorial | origem | serve à condução? | já existe campo? | vale lembrar? |
  |---|---|---|---|---|
  | *ele dorme no próprio quarto?* | golden case sono | sim | **não existe** | **sim** — descreve o arranjo, não muda toda hora |
  | *você fica até ele adormecer?* | golden case sono | sim | **sim** — `sono · Como adormece` | sim |
  | *quanto tempo leva pra pegar no sono?* | golden case sono | sim | **sim** — campo homônimo | sim |
  | *medo de quê?* | golden case sono | sim | parcial — `sono · O que atrapalha` | sim |
  | *junta as sílabas? troca palavras? perde a linha?* | `LEITURA — MAPA DE RACIOCÍNIO` | **muito** | **não existe** — `aprendizado` só tem campos genéricos | **sim**, é estável e evita repergunta |
  | *sustenta no que gosta mas não na tarefa?* | `foco · TRIAGEM INICIAL` | sim | **sim** — `foco · Como é o foco` + `O que prende a atenção` | sim |
  | *o que aconteceu logo antes?* | condução de regulação | sim | **sim** — `emocional · Gatilhos` | sim |
  | *ele topou a estratégia que sugeri?* | seguimento | sim | **não** | **NÃO persistir como fato da criança** — é resultado de estratégia, outra coisa |

  - **CRITÉRIO PROPOSTO, coerente com a direção do Sérgio:** persistir quando a
    informação **descreve a criança**, tende a seguir valendo e **evita uma
    pergunta futura**. Não persistir quando for circunstancial, hipótese da
    Ayla, interpretação causal, ou conteúdo da própria estratégia.
  - **O QUE A EVIDÊNCIA SUSTENTA HOJE:** os campos de `sono`, `foco`,
    `emocional` e `sensorial` **já cobrem** a maior parte das perguntas de alto
    valor — **não é preciso criar campo para elas**. A lacuna real é
    concentrada: **as dimensões de leitura/escrita** (o mapa de raciocínio não
    tem par no perfil) e **"onde dorme"**.
  - ⚠️ **Nenhum campo novo antes desta decisão.** Duas ou três adições
    específicas ≠ transformar toda pergunta editorial em campo.
- **Depende de:** desenhar junto com PEND-016 e PEND-017. **Bloqueia** PEND-020.
- **Admin:** ADMIN PRECISA DE AJUSTE — ver o retrato da criança e a procedência
  de cada informação.
- **Critério de conclusão:** DESEJADO aprovado; modelo de dados decidido (o de
  `perfil-vivo-fatos-versionados` confirmado ou substituído).
- **Agente recomendado:** PROPOR

---

### PEND-019
**Estratégias que a família consegue usar**
Bloco: **D · Entregas** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010 (itens 5 e 6) +
`docs/plano-estrategias-ayla.md`

- **Impacto:** é a entrega que a mãe leva para o dia. Plano genérico gasta a
  confiança dela sem devolver nada.
- **DESEJADO — A DEFINIR COM PRODUTO:** como a Ayla escolhe a intervenção; o que
  precisa usar da criança (interesses, sensibilidades, idade, histórico); o que
  é "direção concreta"; e se/como acompanha o resultado.
- **Achados herdados (laudo 06/08, não reconferidos):** planos nasceram de "Sim"
  e "Cadê?" — 3 planos sem pedido (#5) · `tema` corrompido com andaime de prompt
  virando título de PDF na casa da família (#6). Registrado também: planos
  saindo **sem seção prática** por falha silenciosa em chamadas paralelas.
- **Depende de:** PEND-016 (escolha) + PEND-017 (repertório) + PEND-018
  (criança). Não começa antes do DESEJADO de A/B/C.
- **Admin:** ADMIN PRECISA DE AJUSTE — ver estratégias entregues e o que foi
  usado para montá-las.
- **Critério de conclusão:** DESEJADO aprovado e investigação ATUAL × DESEJADO
  concluída.
- **Agente recomendado:** PROPOR (depois de A/B/C)

---

### PEND-020
**Relatórios para escola, terapeuta e médico**
Bloco: **D · Entregas** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010

- **Impacto:** é o documento que sai da Kolo e entra numa reunião de escola ou
  num consultório. Errar procedência aqui custa mais que errar em qualquer tela.
- **DESEJADO — A DEFINIR COM PRODUTO:** que dados entram e de que período; como
  o documento **separa fato, relato externo e inferência da IA**; o que a mãe
  edita; como se guarda e se compartilha.
- **Depende de:** **PEND-018** — sem proveniência na memória, o relatório não
  tem como marcar o que é de quem.
- **Admin:** ADMIN PRECISA DE AJUSTE — ver relatórios gerados.
- **Critério de conclusão:** DESEJADO aprovado; dependência de PEND-018
  resolvida ou explicitamente contornada.
- **Agente recomendado:** PROPOR (depois de PEND-018)

---

### PEND-021
**Jornada dos 7 dias de teste e conversão**
Bloco: **G · Comercial** · Prioridade: **P1** · Estado: **CANCELADA — TRIAL NÃO EXISTE MAIS**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010 (itens 23, 24, 25) +
`docs/plano-trial-encantamento.md`

- **Decisão definitiva em 10/12/2026:** esta jornada não deve ser publicada nem
  retomada. A demonstração pública é separada; login segue para pagamento e só
  depois para onboarding. O histórico abaixo permanece como evidência.

- **Impacto:** é a frente comercial. Medido em 2026-08-08: **42 famílias em
  teste válido e 121 que já saíram dele**. A conversão acontece ou não acontece
  aqui.
- **DESEJADO — A DEFINIR COM PRODUTO.** ⚠️ Explicitamente **não** é "desenhar
  sete mensagens fixas": a jornada deve orquestrar as melhores experiências da
  Kolo conforme aquela família. Decisões necessárias:
  1. o que caracteriza valor entregue no dia 1, e como isso muda por família;
  2. como a Ayla apresenta uma funcionalidade no momento em que ela serve;
  3. o que acontece no aviso de término, na retrospectiva e no convite;
  4. o que muda depois de assinar — e depois de **não** assinar.
- **Estado conhecido:** não existe jornada por dia (só gatilhos por estado);
  quem se engaja recebe **menos** proativa; a celebração é inalcançável.
- **PRINCÍPIO DO INÍCIO DO TRIAL, registrado em 2026-08-08 (não é a jornada).**
  > **O início do trial deve reduzir o esforço da família e ajudá-la a
  > descobrir rapidamente onde a Kolo pode ser útil.**
  Os **3 desafios do onboarding** são apresentados primeiro, porque provam que a
  Ayla já sabe algo daquela criança; os **demais temas também aparecem**, porque
  a mãe frequentemente não sabe que a Kolo ajuda com aquilo. A entrada guiada
  (fatia 1, no ar) é a primeira peça disso.
  ⚠️ **As mensagens D1–D7 continuam não existindo** e não foram criadas aqui.
- **TEMPO ATÉ O PRIMEIRO VALOR — critério do trial, registrado em 2026-08-09.**
  A entrada guiada reduziu o esforço da primeira resposta (a mãe responde um
  número), **mas o teste real mostrou quatro trocas até a ajuda forte**. Reduzir
  o esforço de responder não adianta se a ajuda ainda demora a chegar.
  - **A entrada guiada precisa virar ajuda útil rápido**, e a descoberta de
    funcionalidades deve acontecer **pelo contexto**, quando a situação pede —
    nunca como catálogo.
  - **Medível a partir de agora:** o rastro e `ayla_messages` permitem contar
    quantas trocas separam a primeira mensagem da primeira orientação concreta.
  - Segue valendo: **as mensagens D1–D7 não existem** e não foram criadas.
- **Depende de:** nada de A/B/C para começar o desenho — **pode andar em
  paralelo**. Liga-se a PEND-001 e PEND-002, já publicadas.
- **Admin:** ADMIN PRECISA DE AJUSTE — acompanhar a jornada e a conversão por
  família. O funil já separa "em teste × trial vencido" (PEND-008, concluída).
- **BLACK FRIDAY 2026 — contrato aprovado e implementação local em 24/10,
  NÃO PUBLICADA:** campanha pública de 30/10/2026, a partir da ativação
  administrativa, a 30/11/2026 23:59
  (Brasília); 15 dias completos de trial, sem cartão e sem cobrança automática;
  R$ 39,90/mês (`price_1UTQfzPAH1xSrJeSwmrOEor2`); anual oculto; compra durante
  o trial preserva os dias e cobra depois; oferta individual termina no fim do
  dia mais tardio entre 30/11 e o fim do trial, **sem sete dias adicionais**;
  checkout iniciado no prazo tem 30 minutos. Trials ativos recebem 15 dias
  totais; trial encerrado e ex-assinante podem ativar uma vez; pagantes,
  cortesias e cobrança em recuperação ficam fora. O código, Admin, checkout,
  webhook, termos e consentimentos foram preparados na branch
  `codex/black-friday-2026-core`, com chave desligada por padrão. Prova local:
  134/134 testes dirigidos, lint dirigido e typecheck sem erro. Build completo local ficou sem
  veredito porque o ambiente não validou o certificado das fontes Google; CI ainda
  deve provar. Migrações 0096/0097 não aplicadas; nenhum envio, cobrança ou
  deploy. Produção segue **BLOQUEADA** por PEND-092, CI/preview, QA isolado e
  autorização expressa do Gate 8.
- **DECISÃO DE KARINA EM 30/10/2026 — antecipar a abertura:** a promoção pode
  entrar no ar assim que banco, deploy e smoke forem comprovados, sem esperar
  01/11. Quem já estiver em trial deve completar 15 dias totais, preservando
  prazo maior; quem entrar depois da ativação recebe 15 dias desde a própria
  entrada. O envio promocional em massa continua separado e não é autorizado
  por esta decisão. A mudança de data exige nova CI, regulamento atualizado e
  prova no SHA efetivamente servido antes de declarar produção validada.
- **Critério de conclusão:** DESEJADO aprovado; investigação ATUAL × DESEJADO
  com o número de conversão de antes.
- **Agente recomendado:** PROPOR

---

### PEND-022
**Fontes Oficiais/Vivas — camada separada da BIA (guarda-chuva)**
Bloco: **F · Limites** · Prioridade: **P2** · **ORDEM DA FRENTE: 11**
STATUS: **INVESTIGADA · DECISÃO PENDENTE**

> **INVESTIGAÇÃO COMPLETA ENTREGUE EM 17/08.** O que ficou provado: o Core
> v9 **já autoriza** a camada (*"informações gerais provenientes de Fontes
> Confiáveis, quando essa camada estiver disponível"*); a chave
> `fontes_confiaveis` existe no código e **não tem linha no banco**; o
> fallback do código contradiz o Core; e a allowlist de domínios tem de
> morar **no código**, porque o documento é editável sem deploy.
>
> **Regra conceitual:** BIA = conhecimento formativo. Fonte Oficial =
> autoridade sobre informação atualizável. Em conflito sobre fato datável,
> **a fonte oficial atual prevalece**.
>
> Esta ficha vira o GUARDA-CHUVA; as filhas são PEND-101 (legislação
> federal) e PEND-102 (whitelist). O escalonamento para humano continua
> aqui — e continua não existindo.
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010

- **Impacto:** saúde, diagnóstico, medicação, direito escolar e laudo são temas
  em que uma frase com falsa certeza faz estrago real na vida de uma família.
- **DESEJADO — A DEFINIR COM PRODUTO:** o que a Ayla pode e não pode afirmar em
  cada tema; quando busca fonte externa; quando cita e como apresenta
  (procedência, data, versão); o que ela diz quando **não** há fonte confiável;
  quando recomenda profissional; **quando escala para humano**.
- **Estado conhecido:** os freios de tom estão no ar (não afirmar direito ou
  saúde com falsa certeza). O **escalonamento para humano não existe**: a Ayla
  desvia assunto de cupom/preço/cancelamento e ninguém é notificado.
- **Depende de:** aplica-se a PEND-016 — desenhar junto, implementar depois.
- **Admin:** ADMIN PRECISA DE AJUSTE — receber e tratar escalonamento.
- **Critério de conclusão:** DESEJADO aprovado, com a lista do que nunca se
  afirma e o caminho de escalonamento definido.
- **Agente recomendado:** PROPOR

---

### PEND-023
**Feedback da família e aprendizado**
Bloco: **E · Feedback** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-08 · Origem: consolidação da PEND-010

- **Impacto:** sem isto, a Ayla recomenda amanhã a mesma coisa que não funcionou
  ontem — e a família percebe antes da gente.
- **DESEJADO — A DEFINIR COM PRODUTO:** onde a mãe diz "ajudou / não ajudou /
  funcionou / quero ajustar"; e — o ponto que não pode ser esquecido — **como
  isso vira histórico da intervenção e muda a próxima recomendação para aquela
  criança**. Não é pesquisa de satisfação.
- **Depende de:** PEND-019 e PEND-004 (precisa existir entrega para avaliar).
  **Alimenta** PEND-016 e PEND-018.
- **Admin:** ADMIN PRECISA DE AJUSTE — consultar feedback por família e por tipo
  de entrega.
- **Critério de conclusão:** DESEJADO aprovado, incluindo o caminho de volta
  para a memória da criança.
- **Agente recomendado:** PROPOR (depois de D)

---

### PEND-072
**Teste do caminho novo cai para o Legacy sem mock do provider**
Bloco: **H · Governança** · Prioridade: **P1** · Estado: **PARCIALMENTE CORRIGIDA**
Aberta em: 2026-08-15 · Origem: implementação da ponte do plano (Bloqueador 2)

- **Impacto:** um teste que diz exercitar o ramo experimental e na verdade
  exercita o Legacy é pior que teste nenhum — ele consome o orçamento de
  confiança sem cobrir nada. Foi o caso de `persistencia-caminho-real.test.ts`,
  que sustentava o Bloqueador 1 ("a Fatia 3 provada pelo caminho real").
- **Causa:** `responderExperimental` chama `gerarConversacional`, que faz um
  POST à API paga com a chave do ambiente. Sem chave e sem duplo, a chamada
  falha, o ramo devolve `null` e o turno **cai para a Ayla atual** — fail-closed
  correto em produção, falso verde no teste. Como `persistirRegistro` também
  existe no Legacy, todas as asserções passavam pelo caminho errado.
- **PROVEI POR EXECUÇÃO (15/08/2026):** um probe idêntico ao teste, sem o mock
  de `@/lib/ia/provider`, nunca grava `ayla_path=experimental` em
  `ayla_send_log` — falhou na asserção de caminho. Com o mock, passa.
- **O que já foi feito:** `persistencia-caminho-real.test.ts` ganhou o mock e um
  **teste 0 de caminho** (`passouPeloExperimental`), e os 6 testes passam agora
  pelo ramo novo. `ponte-plano-caminho-novo.test.ts` nasceu com o mesmo portão.
- **A VARREDURA FOI FEITA (15/08/2026).** 15 arquivos citam o experimental; 5
  afirmam comportamento do caminho novo. O marcador virou uma função só no
  harness: `passouPeloExperimental(mundo)`, que lê
  `ayla_send_log.payload.meta.ayla_path` — a mesma coisa que se leria em
  produção para saber quem respondeu.
  - **Refeitas:** `persistencia-caminho-real` (mock + teste 0) ·
    `rotina-alcancavel` (mock + teste 0) · `perfil-familia-caminho-real`
    (**criada**, ver abaixo).
  - **Válidas sem mudança:** `experimental.test.ts` — distingue os motores pelo
    system (`"Você é **AYLA**"`) e conta chamadas por motor. É o padrão-ouro.
  - **Estruturais, e só isso:** `persistencia-pos-resposta`,
    `c2-classificador-unico`, `acesso-antes-do-experimental`,
    `eventos-atribuicao` leem o código-fonte. Provam decisão estrutural, **não**
    execução — e não podem ser citadas como prova de caminho.
  - **De função isolada:** `experimental-contexto`, `experimental-onboarding`,
    `core-editavel`, `documentos-nao-injetados` chamam o montador de contexto ou
    `responderExperimental` direto. Provam a função, não o turno.
- **⚠️ ACHADO 1 — prova que não existia.** O commit `42a66e2` afirma "o perfil
  da FAMILIA chega ao caminho novo". **Nenhum teste citava `lerPerfilFamilia`
  nem `blocoDaFamilia`.** A prova foi criada agora
  (`perfil-familia-caminho-real.test.ts`, 5 testes pelo `processInbound`:
  chegada do bloco com conteúdo real, ausência sem linha, placeholder filtrado,
  e não-vazamento entre famílias).
- **⚠️ ACHADO 2 — asserção vácua.** Em `rotina-alcancavel`, "o artefato nasce na
  família e na criança certas" iterava sobre uma lista **vazia**: nenhuma rotina
  nasce naquele harness, nem com prontidão `suficiente`. O teste passava sem
  verificar nada. Agora o zero está escrito e medido.
- **⚠️ ACHADO 3 — comportamento que a prova antiga escondia.** MEDIDO: com a
  prontidão em `orientacao`, um pedido explícito de rotina **atravessa** o
  portão e é respondido pela conversa do experimental. O portão é alcançado; a
  condução até o artefato, não.
- **Próximo passo:** decidir se o Achado 3 é o comportamento desejado, e cobrir
  a criação real do quadro (hoje é NÃO PROVADO por teste automatizado).
- **Critério de conclusão:** todo teste que afirma comportamento do caminho novo
  chama `passouPeloExperimental`; nenhuma asserção vácua sobrevive.
- **Agente recomendado:** AUDITAR

---

### PEND-073
**Caminho novo não encurta a resposta em pedido explícito de plano**
Bloco: **A · Condução** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-15 · Origem: implementação da ponte do plano (Bloqueador 2)

- **Impacto:** no Legacy, `querPlano` entra em `RespostaParams` e instrui a Ayla
  a NÃO escrever o plano no chat — resposta curta, e o plano chega em PDF pela
  ponte. O Core do experimental não recebe essa nota (o documento de Plano não é
  injetado). Uma família do experimento que peça um plano pode receber as
  estratégias no chat **e** o PDF logo depois: conteúdo duplicado no mesmo
  turno. Não é resposta dupla — a resposta continua sendo uma só.
- **VI NO CÓDIGO (15/08/2026):** `responder.ts:598` monta a nota do Legacy;
  `experimental.ts` monta o system com `[core, contexto, repertório]` e nada
  equivalente.
- **Por que não foi corrigido junto:** mexer no Core do experimental é decisão
  de conteúdo, não de fiação — e a missão autorizava a fiação. Ver também a
  decisão pendente sobre injetar `plano-v1.md`.
- **Próximo passo:** decidir entre (a) injetar a nota equivalente quando
  `querPlano` for verdadeiro, ou (b) deixar o Core resolver e medir na bancada
  se o chat repete o plano.
- **Critério de conclusão:** cenário de pedido explícito na bancada sem
  duplicação de conteúdo entre a bolha e o PDF.
- **Agente recomendado:** PROPOR

---

### PEND-075
**Allowlist do caminho novo (`AYLA_EXPERIMENTAL_FAMILY_IDS`): quem é, e por quê**
Bloco: **H · Governança** · Prioridade: **P3** · Estado: **RESOLVIDA**
Aberta em: 2026-08-15 · Resolvida em: 2026-08-16, por decisão da Karina

- **A COMPOSIÇÃO É INTENCIONAL, e fica registrada aqui para não ser
  "descoberta" como incidente de novo:**

  | ID | Quem | Papel na allowlist |
  |---|---|---|
  | `9c14b56b` | Karina Koloszuk | QA/controlada |
  | `a376ba52` | Sérgio Koloszuk | QA/controlada |
  | `4135061b` | Rosangela Teixeira | **família real, autorizada para o teste** |

- **A abertura desta pendência foi um alarme correto com conclusão errada.** Eu
  vi uma família real na allowlist e apliquei o §13 ("não usar conta de família
  real como ambiente de teste") sem ter conferido `controle_acessos` — que era
  onde a resposta estava. O §13 continua valendo: o que muda é que ela **não é**
  uma família de fora sendo usada como cobaia; é participante autorizada, com
  papel de admin dado de propósito em 29/07.
- **NÃO REMOVER `4135061b` da allowlist. NÃO alterar o status de admin dela.**
- **Não adicionar nenhuma outra família** sem decisão explícita.
- **Lição de método:** antes de chamar de incidente, conferir a tabela que
  concede o direito. `controle_acessos` respondia isso numa consulta.

---

### PEND-082
**Ayla repete orientação já dada no turno imediatamente anterior**
Bloco: **A · Condução** · Prioridade: **P2** · Estado: **EM OBSERVAÇÃO**
Aberta em: 2026-08-17 · Origem: conversa real da Karina, pós-rollout geral

- **O caso.** A mãe respondeu uma única palavra — "Manu", desambiguando de qual
  filha falava — e recebeu 283 tokens que repetiam quase inteira a orientação
  dada 69 segundos antes (os mesmos quatro passos sobre não obrigar, oferecer
  alimento aceito, deixar tocar sem provar).
- **NÃO é defeito de contexto. PROVEI POR EXECUÇÃO:** reconstruí o bloco
  `<conversa_recente>` exato daquele turno pelo algoritmo real do código. A
  resposta anterior da Ayla estava lá, **íntegra (1.297 chars), rotulada
  `Ayla:` e imediatamente antes da mensagem da mãe**. O histórico leva as 10
  últimas mensagens, sem filtro por papel e sem truncamento por linha.
- **Classificação: B — contexto correto, o modelo repetiu.** O Core v9 diz, em
  `CONTINUIDADE DA CONVERSA`: *"Não repita a orientação anterior inteira.
  Reconheça o que aconteceu, preserve o que funcionou e ajuste apenas o próximo
  passo."* A regra existe e foi ignorada.
- **Por que NÃO se corrige agora:** uma ocorrência não é padrão, e a régua do
  projeto é que só bloqueia o achado que se repete. Acrescentar mais texto ao
  Core proibindo repetição competiria com a instrução de ser prestativa — e
  regra que falha em prompt se corrige estruturalmente, não com mais prompt.
- **CRITÉRIO DE MEDIÇÃO, acordado:** juntar **30–50 turnos reativos reais** do
  caminho experimental e classificar cada repetição em *necessária* ·
  *parcial aceitável* · *claramente desnecessária*. Registrar tokens de saída e
  latência do terceiro grupo.
  - **raro** → variação normal do modelo, fecha sem correção;
  - **recorrente** → volta com frequência medida, exemplos, impacto em
    tokens/latência, menor correção estrutural e risco de quebrar continuidade.
- **Amostra em 17/08:** ~13 turnos com métrica desde a liberação geral. **Não
  suficiente** — a medição precisa esperar acumular.
- **Atualização 04/10:** a janela de sete dias trouxe 43 confirmações puras;
  só 8 receberam respostas de até 40 caracteres. A subclasse de fecho social
  comum está em [PEND-230](#pend-230). A repetição de orientação quando a
  família traz conteúdo novo continua aberta nesta pendência e não é resolvida
  pelo fecho determinístico.
- **Hipótese estrutural a testar SE virar padrão (não medida):** as respostas
  anteriores da própria Ayla ocupam ~3.000 dos ~7.700 tokens de entrada (5 de
  10 linhas do histórico, de 1.297 a 3.722 chars cada). Quanto mais texto
  próprio ela vê, mais o padrão "responder assim" pode se reforçar. **NÃO SEI**
  se limitar isso melhora ou piora a continuidade — cortar a fala da Ayla é
  justamente o que quebra a retomada ("o que funcionou foi o timer" costuma
  estar na fala dela). `experimental.ts`, `montarContexto`, o `slice(-10)`.
- **Durante a observação, NÃO alterar:** Core, histórico, provider, Boas
  Práticas, limites de saída.
- **Agente recomendado:** MEDIR

---

### PEND-080
**Liberar o caminho novo (Ayla experimental) para TODAS as famílias**
Bloco: **A · Condução** · Prioridade: **P1** · Estado: **PARCIAL — flag global ligada; qualidade e critérios históricos não revalidados**
Aberta em: 2026-08-16 · Origem: decisão de produto — ampliar além das 3 contas

**RECONCILIAÇÃO 04/10/2026.** O health público sem cache serviu o SHA
`9bf4975dd621db6fd01607eb318425a0d670023a` em `main/production`,
`db.ok=true` e `ayla_experimental_todas=true`. Isso comprova a configuração
global, não a correção de cada bloqueio abaixo nem a qualidade dos turnos. A
ordem em degraus registrada em agosto foi substituída pela decisão posterior
da titular de implementar para todas as famílias, sem coorte. Os seis itens
abaixo são a fotografia histórica da abertura; cada um exige reavaliação
individual antes de qualquer baixa.

- **O pedido:** parar de testar só nas 3 contas e liberar os ajustes para todo
  mundo.
- **Por que está bloqueada, e não é opinião — cada item tem evidência:**

  1. **PEND-071 é P0 e NÃO está publicada.** Segurança está abaixo do gate de
     assinatura: uma mãe com o teste vencido escrevendo numa crise recebe
     convite para assinar, ou silêncio. Corrigida em `0fc1feb`, no branch
     `feat/admin-core`, **fora da produção**. Ampliar a superfície da Ayla antes
     de publicar isso aumenta o alcance de um P0 conhecido.
  2. **MEDIDO em `79e2485`: o caminho novo engole pedido de rotina.** Com a
     prontidão em `orientacao`, um pedido explícito de rotina **atravessa o
     portão e é respondido pela conversa** — o artefato não nasce. Em 3 contas
     de QA isso é um incômodo; em todas, é "quero uma rotina" deixando de
     entregar rotina.
  3. **PEND-072: o próprio aparato de prova é parcial.** Testes que dizem medir
     o caminho novo caem para o Legacy sem duplo do provider. Só parte deles usa
     `passouPeloExperimental`. Enquanto a varredura não termina, "os testes
     passaram" não significa "o caminho novo foi medido".
  4. **PEND-074 nunca foi provada com modelo real.** A jornada D0–D7 é texto de
     prompt. O que está provado é estrutura, estado, precedência e isolamento —
     com provedor falso. Qualidade de condução comercial com 100% das famílias,
     sem uma única execução com modelo real, é apostar no texto.
  5. **A 0078 não está aplicada.** `ayla_daily_checkins` continua devolvendo 400
     e o "último check-in" do contexto da Ayla continua vazio para todo mundo.
  6. **PEND-073 aberta:** o caminho novo não encurta a resposta em pedido de
     plano.

- **O que NÃO é bloqueador, e por isso não entra na lista:** a composição da
  allowlist (PEND-075, resolvida) e o atendimento da Rosangela (PEND-076, falso
  positivo).
- **Ordem sugerida:** publicar PEND-071 → aplicar 0078 → fechar o achado 2
  (rotina engolida) → terminar a varredura da PEND-072 → bancada com modelo real
  da PEND-074 → **então** ampliar, e por etapas, não de uma vez.
- **Critério de conclusão:** os seis itens acima fechados, e uma ampliação em
  degraus (3 → ~10 → geral) com medição entre os degraus.
- **Agente recomendado:** EXECUTAR, um bloqueador por missão

---

### PEND-076
**Teste vencido recebendo servico — FALSO POSITIVO**
Bloco: **G · Comercial** · Prioridade: — · Estado: **BAIXADA — falso positivo**
Aberta em: 2026-08-15 · Baixada em: 2026-08-16

- **O que eu afirmei:** a familia `4135061b` estava com `status=trialing` e
  `trial_ends_at = 2026-07-31`, e mesmo assim recebeu proativa diaria, um
  `plano_pdf` e uma conversa completa depois do vencimento. Chamei de vazamento
  de acesso, P0.
- **PROVEI POR EXECUCAO que estava errado (16/08/2026):** o `user_id` dela
  (`57f9d730`) tem linha em `controle_acessos` com `role=admin_geral` e
  `ativo=true` **desde 29/07** — dois dias ANTES do teste vencer.
- **Portanto o acesso esta CORRETO, e pelo mecanismo certo:**
  `aylaServicoLiberado` -> `acessoLiberado` (`lib/auth/acesso.ts`) ->
  `familiaEhDeStaff` -> `ehStaffPorUserId`. Staff usa o produto de verdade; e
  assim que se testa o que as familias recebem. A regra de assinatura
  (`assinaturaLiberada`) segue pura e continua dizendo "nao" — e e justamente a
  camada de staff em volta dela que responde "sim".
- **Por que eu errei:** medi `subscription_accesses` e parei ali. `acesso.ts`
  existe exatamente porque a resposta NAO esta so naquela tabela — e o cabecalho
  do modulo cita, por nome, o "incidente da Rosangela, 10/08/2026". Eu tinha
  lido o arquivo e ainda assim nao conferi a tabela que ele consulta.
- **Nada a corrigir.** Fica registrada como falso positivo para nao voltar como
  achado numa proxima auditoria.

---

### PEND-077
**`ayla_daily_checkins` nunca gravou uma linha — 400 em toda execução desde 0001**
Bloco: **H · Governança** · Prioridade: **P1** · Estado: **CORRIGIDA, NÃO PUBLICADA**
Aberta em: 2026-08-15 · Corrigida em: 2026-08-15 (migração `0078` + conferência da escrita)

- **MEDI:** a tabela tem **zero linhas** na história inteira do produto.
- **CAUSA RAIZ:** `persistirRegistro` grava com
  `onConflict: "family_account_id,membro_atipico_id,date"` e `0001_init.sql`
  criou só um índice **não-único**. O Postgres devolve 42P10 e o PostgREST
  devolve **400**, sempre.
- **Por que durou meses:** a escrita não conferia o próprio resultado — o
  `error` do `.upsert()` era descartado e o fluxo seguia como sucesso (§7, a
  mesma forma do incidente da Rochelle). O único rastro era um 400 no log da
  Vercel, que some com a retenção.
- **Consequência além da telemetria:** o orquestrador lê esta tabela para pôr
  "último check-in" no contexto da Ayla. Sempre vazia, esse contexto sempre foi
  vazio — a Ayla nunca soube do último registro de ninguém.
- **Correção:** `0078_checkins_upsert.sql` (índice único nas três colunas) +
  captura do erro com evento persistido `checkin_nao_gravou`.
- **Prova:** `lib/ayla/checkin-upsert.test.ts`. **Verificado que o teste FALHA
  sem a migração** (2 falhas), e passa com ela.
- **Critério de conclusão:** migração aplicada em produção e uma linha gravada
  de verdade.
- **Agente recomendado:** EXECUTAR (aplicação de migração)

---

### PEND-078
**Auditoria (`api_calls`) escrita com a sessão da família em outros pontos**
Bloco: **H · Governança** · Prioridade: **P2** · Estado: **PARCIALMENTE CORRIGIDA**
Aberta em: 2026-08-15 · Origem: 7 eventos `billing_nao_gravou` em produção

- **PROVEI POR EXECUÇÃO:** sete eventos persistidos em `eventos_app` entre 11 e
  15/08, todos *"new row violates row-level security policy for table
  api_calls"*, todos de `classificar_intencao`, nas famílias `7932d0f4`,
  `cdc33a5f` e `9c14b56b`.
- **CAUSA RAIZ:** `api_calls` (0035) tem RLS com política de SELECT para admin e
  **nenhuma de INSERT** — só service role escreve. O caminho da web passava o
  cliente da sessão da família a `classificarIntencao`.
- **Por que a proteção não pegou:** ela pegou. O `naoGravou` criado em 11/08 é a
  razão de este achado existir. O que faltou foi o **varrimento** que aquela
  correção prometeu: ela consertou `conversa_web` no ponto de chamada e deixou
  os outros pontos.
- **Corrigido agora:** `prepararRespostaStream` passa a exigir um cliente
  `telemetria` separado e obrigatório, entregue pela rota como service role.
  Prova em `lib/ia/telemetria-auditoria.test.ts`, **verificada falhando sem a
  correção**.
- **O que falta:** os outros **37 pontos de chamada** de `logarUsoApi` não foram
  auditados um a um. `logar.ts` documenta, de propósito, que o privilégio é de
  quem chama — para a bancada poder passar um stub que estoura. Portanto a
  varredura é caso a caso, não uma troca no helper.
- **Critério de conclusão:** cada ponto de chamada classificado como service
  role, admin ou sessão-consciente; e `eventos_app` sem `billing_nao_gravou`
  novo por 7 dias.
- **Agente recomendado:** AUDITAR → EXECUTAR

---

### PEND-079
**Webhook do Stripe recusa assinatura e não deixa rastro nosso**
Bloco: **H · Governança** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-15 · Origem: 3 erros de assinatura vistos na Vercel

- **NÃO ERAM DO STRIPE — PROVEI POR EXECUÇÃO.** O último evento criado na conta
  Stripe é de **04/08** (`evt_1U0cVQ...`), e **todos** os 34 eventos dos últimos
  30 dias estão com `pending_webhooks=0`, ou seja, entregues e liquidados. Não
  havia nada para o Stripe entregar em 15/08. As três requisições recusadas não
  foram entregas legítimas.
- **A recusa está CORRETA:** a rota é fail-closed — sem `stripe-signature`
  válida, 400 e nada é processado.
- **O problema é o rastro:** `eventos_app` não tem **nenhum** registro
  relacionado a Stripe/webhook. A recusa só existiu no stdout da Vercel. Se um
  dia a assinatura falhar por segredo errado — e não por um POST de fora —
  vamos descobrir do mesmo jeito que descobrimos agora: por auditoria manual.
- **ACHADO ADICIONAL, VI NA CONTA:** a mesma conta Stripe tem **três** endpoints
  de webhook ativos, e dois são de outro produto
  (`kolofamilia.base44.app/api/functions/webhookStripe` e
  `koloeduca.base44.app/api/functions/stripeWebhook`). Todo evento de assinatura
  da Kolo é entregue também a eles. Não avaliei o que fazem com isso.
- **NÃO ALTEREI segredo nem endpoint**, conforme instrução.
- **NÃO SEI** a origem das três requisições — não tenho acesso ao log da Vercel,
  e nós não persistimos nada. A hipótese mais simples é varredura automatizada
  contra uma URL pública.
- **Critério de conclusão:** recusa de assinatura vira evento persistido, com
  IP/origem quando disponível.
- **Agente recomendado:** EXECUTAR

---

### PEND-074
**Condução D0–D7 do Trial não existe em runtime**
Bloco: **G · Comercial** · Prioridade: **P1** · Estado: **CANCELADA — AUTOMAÇÃO DESLIGADA**
Aberta em: 2026-08-15 · Origem: Bloqueador 4
Implementada em: 2026-08-15, `lib/trial/jornada.ts` — **atrás da allowlist do
caminho novo, que continua vazia**. Nenhuma família recebe isto hoje.

- **Decisão definitiva em 10/12/2026:** `runComercial` é no-op e não seleciona
  nem envia D0/D1/D3. A implementação histórica não deve ser publicada.

- **Impacto:** o Trial de 7 dias não tem condução nenhuma no caminho novo. A
  família entra, conversa e sai sem que a jornada aconteça — e o fechamento
  invertido de D4–D7 (a família verbaliza antes da Ayla) não existe.
- **O que já foi feito (15/08/2026):** o **leitor único de estado** existe e está
  provado — `lib/trial/estado.ts`, 28 testes. Ele responde D0–D7, teste não
  iniciado, teste encerrado, assinante, cortesia, falha de pagamento e
  encerrado, **derivando tudo de `subscription_accesses`**, sem coluna nova e
  sem segunda regra: `acesso` é sempre igual a `assinaturaLiberada` (há um teste
  de coerência para os 13 casos justamente para impedir a segunda verdade).
- **Decisão fechada, que o `trial-v2.md` deixava em aberto:** **não** é preciso
  criar `trial_started_at`. `created_at` + `trial_ends_at` reconstroem o dia, e
  sem `created_at` o começo degrada pelo fim do teste.
- **O bloqueio caiu por decisão de produto (15/08/2026):** as duas decisões que o
  `trial-v2.md` deixava em aberto foram fechadas — arquitetura de **bloco
  contextual** (determinístico, zero LLM adicional, sem tabela nova, estado só
  por `lerEstadoTrial`) e a intenção de cada dia D0–D7.
- **O que foi construído:** `lib/trial/jornada.ts` — `blocoDaJornada` monta um
  `<jornada>` que entra no system do caminho novo entre o contexto e o
  repertório; `lerEvidenciasJornada` conta o que a família de fato viveu
  (mensagens, planos, rotinas, relatos de `eventos_membro`); `intencaoDoDia`
  ancora as etapas no **fim** do teste. Ambas as consultas entram no
  `Promise.all` que já existia — **latência adicional zero em série**.
- **A compressão que a jornada exigiu, e por quê:** o desenho tem oito etapas
  (D0–D7) e o teste do produto tem sete dias. As quatro etapas do fechamento
  invertido ficam nos **quatro últimos dias** (a decisão precisa cair no último
  dia, não depois do vencimento) e a compressão acontece na etapa 3 — retomar o
  que já foi contado é também o primeiro trabalho da etapa 4. A conta é por dias
  restantes: num teste mais longo, a etapa 3 volta a existir sozinha.
- **Convivência com as proativas, sem segundo estado:** `fechamentoReativoRecente`
  lê `ayla_send_log.payload.meta.jornada_fechamento` — o rastro que o próprio
  turno grava — e cala `sendTrial` por 20h. Falha de leitura **não** silencia a
  proativa: calar a única mensagem de uma família silenciosa é pior que repetir.
- **Provado (16 casos por `processInbound`, todos com `passouPeloExperimental`):**
  `ayla/jornada-caminho-real.test.ts` + `trial/jornada.test.ts`. Suíte completa:
  2288 passaram, 7 skipped; `tsc` limpo; `npm run build` ok.
- **NÃO PROVADO:** a qualidade textual da condução. O arnês usa provedor falso —
  ele prova arquitetura, estado, precedência, isolamento entre famílias e
  ausência de duplicação, **não** que a Ayla conduz bem. Isso é bancada com
  modelo real, e não foi feita.
- **Fora do escopo desta entrega:** o teto de 1 Plano por dia garantido pelo
  sistema continua não existindo — a jornada não o resolve. Fica aqui.
- **Critério de conclusão:** publicar e provar a condução na bancada paga, com
  modelo real, antes de qualquer família entrar na allowlist.
- **Agente recomendado:** AUDITAR → bancada

---

### PEND-071
**Segurança está ABAIXO do gate de assinatura — trial vencido em crise recebe convite comercial, ou silêncio**
Bloco: **F · Limites** · Prioridade: **P0** · Estado: **CORRIGIDA, NÃO PUBLICADA**
Aberta em: 2026-08-15 · Origem: auditoria Legacy × Experimental do Trial
Corrigida em: 2026-08-15, commit `0fc1feb` (branch `feat/admin-core`, **não publicado**)

- **Impacto:** uma mãe com o teste vencido escreve à Ayla no meio de uma crise —
  risco para a criança ou para ela — e a primeira coisa que o sistema faz é
  checar se ela pagou. Ela recebe *"seu período grátis acabou, é só assinar
  aqui"*. Se já houve convite nas últimas 12 horas, ela **não recebe nada**.
  Não é hipótese de produto: é a ordem do código.
- **VI NO CÓDIGO (15/08/2026, commit `662a857`):**
  `apps/web/src/lib/ayla/orchestrator.ts`
  - linha **1878** — `if (!(await aylaServicoLiberado(supabase, family.id)))`,
    e dentro dele `return { tratada: true }` em **todos** os ramos: com convite,
    ou mudo quando `reservarConviteAssinatura` nega pelo cooldown de 12h;
  - linha **2073** — `const seguranca = await segurancaAberta(...)`, ou seja,
    **195 linhas depois** e inalcançável para quem não passou no gate;
  - linha **1237** — `aylaServicoLiberado` delega a `acessoLiberado`
    (`lib/auth/acesso.ts`): é checagem de acesso pura, **sem exceção de
    segurança**.
- **Por que a proteção existente não pegou:** ela pegou o problema para o qual
  foi feita. O gate foi posto ali de propósito, e com razão — o caso
  Camile/Gramado mostrou entregável vazando de graça para trial vencido porque
  o gate estava depois do handler. O comentário no código lista as exceções
  permitidas acima dele: comandos (sair/pausar) e o fluxo de abordagem do CRM.
  **Segurança não está nessa lista** — e ninguém percebeu que faltava, porque a
  pergunta que se fez foi "o que não pode vazar", nunca "o que não pode esperar".
- **NÃO SEI:** com que frequência isso acontece de verdade. Não medi quantas
  mensagens de risco chegaram de famílias sem acesso — a busca exigiria ler
  conteúdo de conversa real e não fazia parte desta missão.
- **Menor mudança proposta (a implementar em missão própria):** inverter só a
  ordem de dois blocos, para **segurança → gate comercial → resto da conversa**.
  Concretamente: mover a avaliação de risco para antes da linha 1878, ou dar ao
  gate uma exceção explícita quando a mensagem for classificada como segurança —
  o mesmo mecanismo que hoje isenta comandos. Nada de infraestrutura nova.
  **Cuidado obrigatório:** a avaliação de risco custa uma chamada de modelo; pô-la
  antes do gate faz trial vencido gastar token a cada mensagem. A versão barata é
  a triagem determinística primeiro, e só o caso suspeito subindo para o
  classificador.
- **Regressão a proteger:** o caso Camile/Gramado. Nenhum entregável — plano,
  rotina, PDF, estratégia — pode passar a sair para trial vencido. A exceção é
  para **acolher e encaminhar**, não para atender.
- **Critério de conclusão:** teste que prove, com trial vencido, que (a) mensagem
  de risco recebe a resposta de segurança e não o convite; (b) mensagem comum
  continua recebendo o convite; (c) nenhum entregável vaza; (d) o cooldown de 12h
  não silencia mensagem de risco.
- **O que a correção fez (`0fc1feb`):** duas portas dentro do gate — triagem
  determinística na entrada (sem IA, sem custo) OU estado de segurança já
  aberto. Sai texto FIXO com 188/192/CAPS, sem convite comercial, sem modelo,
  sem entregável, e sem passar pelo cooldown de 12h. O tipo `seguranca` abre o
  estado, então o turno seguinte entra sem depender de palavra-chave.
- **A correção NÃO foi mover `segurancaAberta`,** como eu havia proposto:
  investigando, VI NO CÓDIGO que ela só lê estado já aberto — a detecção de
  crise NOVA é emergente e depende da resposta já gerada. Não havia nada barato
  para consultar antes do gate; a triagem precisou existir.
- **PROVEI POR EXECUÇÃO:** 19 testes, sendo 7 de comportamento real (turno
  inteiro, trial vencido de verdade). 5 sabotagens, todas mordem. Uma sabotagem
  passou em branco na primeira leva e originou o arquivo de teste
  comportamental — asserção sobre código-fonte prova estrutura, não
  comportamento.
- **POR QUE NÃO BAIXEI:** o commit não está publicado. `feat/admin-core` não foi
  para produção. **Baixa só depois de publicar e de um smoke com número de QA.**
- **Agente recomendado:** EXECUTAR (publicar + smoke)

---

### PEND-069
**Migração 0077 (`ayla_documentos`) não aplicada em produção**
Bloco: **H · Governança** · Prioridade: **P1** · Estado: **ABERTA 🔒**
Aberta em: 2026-08-15 · Origem: Passo 1 do Admin da Inteligência

- **Impacto:** enquanto a tabela não existir, o Admin da Inteligência abre e
  explica, mas nada pode ser publicado — a Ayla segue com o Core do código. Não
  há degradação: o Core do código **é** o conteúdo aprovado em QA. O que está
  bloqueado é a capacidade de mudar a Ayla sem deploy, não a Ayla.
- **PROVEI POR EXECUÇÃO (15/08/2026):** `GET /rest/v1/ayla_documentos` devolve
  404 · `42P01 relation "public.ayla_documentos" does not exist`. Nenhuma RPC de
  SQL existe (`exec_sql`, `exec`, `run_sql`, `sql` → todas 404), e a única
  credencial de banco em `.env.local` é `POSTGRES_PASSWORD` — sem host nem
  porta. **Não tenho caminho para aplicar a migração.**
- **Próximo passo:** aplicar `supabase/migrations/0077_ayla_documentos.sql` e
  depois rodar `node scripts/seed-core-ayla.mjs` (idempotente: não sobrescreve
  publicação existente). O repasse auto-contido está em
  `docs/repasses/0077-ayla-documentos.md`.
- **Rollback:** `drop table public.ayla_documentos;` — nada depende dela, o
  carregador cai no Core do código.
- **Critério de conclusão:** o seed cria a v1 e um turno real reporta
  `coreOrigem=admin`.
- **Agente recomendado:** EXECUTAR (com acesso a SQL)

---

### PEND-070
**`ai_prompts.versao` promete versionamento que a PK impede**
Bloco: **H · Governança** · Prioridade: **P3** · Estado: **ABERTA**
Aberta em: 2026-08-15 · Origem: Passo 1 do Admin da Inteligência

- **Impacto:** a coluna `versao` faz a tela de Prompts parecer versionada. Não
  é. Ela é um contador que sobe a cada save e sobrescreve o texto anterior — não
  existe histórico, não existe rascunho, e **não existe rollback**. Quem editar
  um prompt achando que pode voltar atrás vai descobrir que não pode no pior
  momento possível.
- **PROVEI POR EXECUÇÃO (15/08/2026):** `ai_prompts` tem `key text primary key`;
  um segundo INSERT com a mesma chave devolve `23505 duplicate key value
  violates unique constraint "ai_prompts_pkey"`. Uma linha por chave, por
  construção.
- **Por que NÃO foi corrigido junto:** trocar a PK alcançaria `getSystemPrompt`,
  que está no caminho do **parser da Ayla legacy** e usa `.maybeSingle()` —
  duas linhas para a mesma chave fariam essa leitura LANÇAR, quebrando o parser
  de todas as famílias. `ayla_documentos` nasceu ao lado justamente para não
  ampliar esse raio.
- **Próximo passo:** decidir entre (a) só documentar na tela que Prompts não tem
  histórico, ou (b) migrar `ai_prompts` para `ayla_documentos` quando o parser
  legacy sair. Enquanto não se decide, (a) é o mínimo honesto.
- **Critério de conclusão:** a tela não promete o que não entrega.
- **Agente recomendado:** PROPOR

---

### PEND-083
**✅ BAIXADA · Branch `bia/ciclo-tecnico` tinha correções prontas e nunca publicadas**
Bloco: **G · Entrega** · Prioridade: **P1** · STATUS: **CONCLUÍDA**
Baixada em: 2026-08-18

> **PARIDADE SUFICIENTEMENTE AUDITADA.** O critério era a tabela ACHADO ·
> ONDE ESTÁ · MAIN? · LEGACY? · NOVO? · RELEVANTE? · AÇÃO, com a frase de
> encerramento. Cumprido, com evidência verificável:
>
> - **3 P1 encontrados e publicados** no merge `5edafd0` (PR #122): convite
>   ao desconhecido uma vez para sempre · Plano deixa de se reoferecer após
>   a própria entrega · proativas sem nome inválido nem gênero inferido.
> - **3 P2 registrados**, não implementados: PEND-088 (turn_id e analytics,
>   adiados por decisão) e PEND-090 (contradição perfil × relato).
> - **1 DESCARTADA:** `5d05ba8` — o equivalente chegou por `kolo-vivo/campos.ts`.
> - **PEND-058 trazida** para a `main` com medição atualizada.
> - **Motor da BIA** identificado e trazido — ver PEND-093.
> - **Inventário de branches fechado em 18/08.**
>
> **Aprendizado:** o `/api/health` pegava o erro de dizer "não publicado"
> sobre algo em produção. O erro simétrico — marcado como feito, nunca
> publicado — não tinha detector, e apareceu **quatro vezes** nesta semana.
> O que o pega é abrir a frente perguntando "existe isto em algum branch?",
> que virou passo do protocolo permanente.
Aberta em: 2026-08-17 · Origem: recuperação do commit `5a69e89`

- **O caso, e ele é o motivo desta ficha existir.** O commit `5a69e89`
  ("quem escreve sem cadastro deixa de levar silêncio") foi escrito em
  **31/07/2026**, com 14 testes, tsc e build limpos — e **nunca chegou à
  `main`**. Ficou parado neste branch. **PROVEI POR EXECUÇÃO:**
  `git merge-base --is-ancestor 5a69e89 main` → falso.
- **O custo medido:** 17 dias em que todo número sem cadastro que escreveu para
  a Ayla levou silêncio absoluto, com a correção pronta no repositório. Um
  número (21 9xxxx-1351) escreveu em 17/08 e não recebeu nada — foi assim que
  se descobriu.
- **O que investigar:** quais outros commits deste branch (e de outros branches
  não ancestrais de `main`) contêm capacidade, correção ou proteção
  **validada e não publicada** — em onboarding, acesso, segurança, foco na
  criança, memória, rotina, plano, trial, resposta única, fallback,
  persistência, silêncio sem resposta, multi-filhos, limites de saúde/jurídico
  e observabilidade de falha.
- **Regra de prova:** commit existente **não** prova produção; teste antigo não
  prova que ainda funciona; branch antigo não significa que deve ser
  recuperado. Cada achado precisa de: o que fazia · por que · tinha teste ·
  chegou à main · existe equivalente hoje · continua relevante.
- **Aprendizado que já vale:** `IMPLEMENTADO ≠ PUBLICADO` (§18). Este
  repositório já tinha o `/api/health` dizendo o commit no ar justamente porque
  a PEND-071 ficou marcada como "não publicada" estando em produção. O erro
  simétrico — marcado como feito, nunca publicado — não tinha detector.
- **Critério de conclusão:** tabela ACHADO · ONDE EXISTE · MAIN? · LEGACY? ·
  NOVO? · RELEVANTE HOJE? · AÇÃO, com P0/P1/P2/DESCARTAR, e a frase explícita
  "paridade suficientemente auditada" quando não houver mais nada relevante.
- **Agente recomendado:** AUDITAR

---

### PEND-084
**Caminho reativo escreve sequência de rotina que não é o quadro**
Bloco: **B · Artefatos** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-17 · Origem: caso Manu (vacina), investigação da Rotina

- **O caso. VI NA CONVERSA REAL:** às 13:42:36 a Ayla escreveu para a Karina uma
  sequência de **7 etapas** terminando em "Depois: tomar sorvete 🍦". O quadro
  no banco tinha **4 etapas** e nenhuma delas era sorvete. A mãe lê uma coisa no
  WhatsApp e vê outra no app.
- **Por que não foi resolvido com a correção de 17/08.** `sequenciaDoQuadro`
  (08/08) resolveu isto **para o condutor**: a lista da fala passou a ser lida
  do banco. O caminho **reativo** não passa por lá — ele responde
  conversacionalmente e pode compor uma sequência própria, que não vira
  artefato nenhum.
- **Classificação: B.** Não corrompe o quadro (o reativo não escreve), mas
  quebra a correspondência entre o que foi dito e o que existe — que é a mesma
  família de defeito que custou "12 etapas lidas, 9 recebidas" em 07/08.
- **Critério de conclusão:** ou o reativo não escreve sequência de etapas, ou
  ele lê do quadro como o condutor faz.
- **Agente recomendado:** PROPOR

---

### PEND-085
**Medir com que frequência o condutor pergunta sem pôr proposta na mesa**
Bloco: **A · Condução** · Prioridade: **P2** · Estado: **EM OBSERVAÇÃO**
Aberta em: 2026-08-17 · Origem: correção da geração prematura da Rotina

- **O que se observa.** Desde 17/08 a prontidão "suficiente" deixou de montar à
  força quando o condutor devolve `acao:"perguntar"` — a proposta dele passa a
  chegar à família. O risco simétrico é o antigo: gastar o turno da mãe com uma
  **pergunta de investigação** quando já dava para pôr sequência na mesa.
- **O rastro já existe:** `[ayla:rotina] condutor perguntou com prontidão
  suficiente e SEM proposta`. Ele não monta à força (isso seria o defeito de
  volta) — registra.
- **Critério de medição:** contar essas ocorrências contra o total de turnos que
  entram no fluxo de rotina. **Raro** → variação normal, fecha. **Recorrente** →
  o contrato precisa de ajuste (o modelo não está entendendo quando propor), e
  a correção é no texto do contrato, não no código.
- **Agente recomendado:** AUDITAR (depois de acumular turnos)

---

### PEND-086
**Desfecho ilegível do condutor deixou de gerar artefato — observar**
Bloco: **B · Artefatos** · Prioridade: **P2** · Estado: **EM OBSERVAÇÃO**
Aberta em: 2026-08-17 · Origem: correção da segunda porta da Rotina

- **A mudança, e ela é deliberada.** Antes, com a prontidão em "suficiente", o
  quadro era montado mesmo quando o desfecho do condutor não podia ser lido —
  `deveMontar` não olhava `acao`. Agora a geração exige uma decisão explícita, e
  desfecho ilegível cai para conversa (a família recebe resposta, não silêncio).
- **Decisão de produto (Sérgio, 17/08):** *"se não há segurança sobre a decisão,
  NÃO gerar automaticamente"*. Não bloqueia publicação; registra e observa.
- **Por que merece olho.** Este modo de falha **já aconteceu**: em 07/08/2026 o
  condutor não usou a ferramenta em 3 de 3 execuções (aspas não escapadas
  quebravam o `JSON.parse`). O `tool_choice` forçado corrigiu a causa, e
  `lerDesfechoDoCondutor` grita no log — mas antes o defeito era mascarado pela
  montagem à força.
- **Critério de medição:** contar `DESFECHO PERDIDO` e `condutor não usou a
  ferramenta` nos logs após 17/08. Zero ou quase zero → fecha. Recorrente →
  investigar o serializador, **não** reabrir a porta de geração.
- **Agente recomendado:** AUDITAR

---


### PEND-088
**Dois P2 da auditoria de paridade — decisão registrada: NÃO implementar agora**
Bloco: **H · Governança** · Prioridade: **P2** · Estado: **ADIADA (decisão)**
Aberta em: 2026-08-17 · Origem: auditoria de paridade (PEND-083)

- **Por que a ficha existe.** As duas correções abaixo estão prontas e testadas
  em branches que nunca chegaram à `main`. A decisão de não trazê-las agora é
  deliberada (Sérgio, 17/08/2026) — registrada aqui para não virar mais um
  "estava pronto e ninguém sabia", que é exatamente o que a PEND-083 apura.

- **`turn_id` + duração do turno** (`f3382e5`, `baa53d1`, `4e617c4`, branch
  `feat/observabilidade-turno`). Dá correlação e duração a cada turno do
  WhatsApp e aos quatro auxiliares. **VI NO CÓDIGO:** `turn_id` não existe em
  `apps/web/src` na `main`. Relevante para diagnosticar latência e falha em
  produção; não corrige nenhum defeito ativo.

- **Analytics: "ativado" com um conceito só** (`7be968a`, branch
  `bia/ciclo-tecnico`). `analytics/fases.ts` não existe na `main`. É de Admin,
  não afeta família — mas casa com a regra de que todo indicador mostra a
  própria definição na tela.

- **Critério de retomada:** quando houver uma investigação de latência ou de
  funil que precise do dado. Antes disso, implementar seria acrescentar sem
  necessidade — e a ordem do projeto é remover, simplificar, consolidar,
  restaurar, religar, corrigir, e só então acrescentar.
- **Agente recomendado:** PROPOR (quando retomar)

---

### PEND-089
**Prioridade real dos desafios da criança — o corte caiu, a ordenação continua**
Bloco: **C · Memória** · Prioridade: **P1** · Estado: **CORTE CORRIGIDO · PRIORIZAÇÃO ABERTA**
Aberta em: 2026-08-17 · P2 → P1 e evidência real em 2026-08-18 · Origem: investigação de onboarding/perfil (Parte D3)

> ⚠️ **DUAS COISAS DIFERENTES NESTA FICHA, E SÓ UMA FECHOU.**
> **(a) O DESCARTE do que cabia — CORRIGIDO** em 18/08 (merge `9045c83`).
> **(b) A ORDENAÇÃO por recência — ABERTA.** Recência não é prioridade, e isso
> não foi resolvido. Não dar baixa na ficha inteira por causa de (a).

#### (a) O descarte — CONCLUÍDO, com evidência real

- **O CASO ROSANGELA (17/08/2026, produção).** Ela perguntou *"quais são os
  alimentos que ele gosta?"*. O perfil tinha, salvo desde 07/08, em
  `categorias_extras.nutricional`:

  ```
  Aceita bem / preferidos: banana; maçã; melancia; mamão
  ```

  A Ayla respondeu: **"até agora não tenho registrado quais alimentos o Matheo
  gosta. Sei apenas que ele se interessa por bichinhos e música."**

- **PROVEI POR EXECUÇÃO**, reconstruindo o bloco com o perfil real dela: a
  palavra "banana" **não estava no prompt**. Alimentação era o domínio mais
  ANTIGO entre cinco preenchidos, ficou em 5º na ordenação por recência, e o
  `limite = 3` a cortou antes de o prompt existir.
- **O modelo não ignorou nada.** "bichinhos e música" era literalmente a linha
  `Interesses atuais` do bloco — ele respondeu com fidelidade perfeita ao que
  recebeu. Classificação da falha: **C (dado salvo, contexto não lê)**, nunca D.
- **MEDI que não era só dela:** 31 de 77 perfis (40%) tinham mais de 3 domínios
  preenchidos, somando **131 domínios descartados**. Em alimentação: 28 perfis
  com o campo, **16 (57%) fora do contexto**. Quem contou mais perdia mais —
  perfis com 12 domínios perdiam 9.
- **O que foi feito:** o corte saiu (todos os domínios preenchidos são
  elegíveis), e a poda do teto passou a acontecer **item a item** dentro da
  seção — antes era `linhas.pop()` e os desafios são UMA entrada, então bastava
  estourar o teto para a seção inteira sumir de uma vez.
- **Custo medido:** 168 → 272 chars por perfil (+26 tokens/turno). 42% dos
  perfis ganham contexto. Maior bloco real da base: 1.061 de 1.200 — **nenhum
  perfil chega ao teto hoje**, então a poda nova é rede de segurança.
- **Evidência:** 13 testes novos com o perfil real da Rosangela como fixture;
  provado por execução nas duas metades (restaurar o corte reprova 6;
  restaurar a poda antiga reprova 3). Merge `9045c83`, health verde, zero erro
  novo.

#### (b) A priorização — SEGUE ABERTA

- **O que existe hoje. VI NO CÓDIGO:** `desafiosAtuais` ordena por
  **`atualizado_em` decrescente**. Sem o corte, isso só importa quando o perfil
  crescer além do teto — mas aí volta a importar inteiro, porque a poda come
  pelo fim, ou seja, sacrifica o mais ANTIGO. O caso Rosangela aconteceria de
  novo num perfil maior.
  `desafiosSemDetalhe(pv)` completa com os domínios marcados no cadastro que
  ainda não têm texto.
- **O que NÃO existe:** campo de prioridade, ranking, ou qualquer lugar onde a
  família diga o que dói mais. O onboarding grava uma lista **sem ordem**; o
  Trial não coleta prioridade. A Ayla consegue resumir "os 3 mais recentes",
  nunca "os 3 que mais pesam".
- **Por que importa:** o `limite = 3` decidiu sozinho o que é prioridade. Um
  desafio que a família marcou como o pior, mas sobre o qual não fala há duas
  semanas, sai do retrato — e entra o que ela mencionou de passagem ontem.
- **NÃO alterar agora** (decisão do Sérgio, 17/08/2026). Precisa de desenho de
  produto antes: quem declara a prioridade, quando, e se ela decai com o tempo.
- **Critério de conclusão:** DESEJADO aprovado — de onde vem a prioridade e o
  que acontece quando ela conflita com a recência.
- **Agente recomendado:** PROPOR

---

### PEND-090
**Contradição entre o perfil salvo e o relato de agora — frente própria**
Bloco: **C · Memória** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-17 · Origem: investigação de onboarding/perfil (Parte E)

- **O caso:** o perfil diz "não fala" e a mãe conta que "ela pediu sorvete". Ou
  "não tolera barulho" × "está indo bem nas festas". Isso pode ser evolução,
  registro antigo errado, diferença por contexto, ou outra interpretação da
  palavra — e hoje o sistema não percebe nenhuma das quatro.
- **O que existe e resolve OUTRA coisa. VI NO CÓDIGO:** `conflito-kolo-vivo.ts`
  compara **campo × campo dentro do Kolo Vivo** ("Comunicação diz X, Regulação
  diz Y"), roda em background depois da incorporação, e **sinaliza para a mãe
  revisar no app**. Não olha o relato do turno e não faz a Ayla perguntar.
- **A regra JÁ FOI ESCRITA E NUNCA CHEGOU A LUGAR NENHUM:** commit `c645e55`
  (branch `feat/piloto-4a-web-whatsapp`), com teste próprio de 147 linhas.
  Confirmei que **não está em `diretrizes.ts` da `main`** e **não está no Core
  v9** — li o documento ativo no banco: zero ocorrências de "contradi".
- **O nó, e é por isso que é frente própria:** o caminho novo lê o **Core v9 do
  banco**, não `diretrizes.ts`. Pôr em `diretrizes.ts` conserta Legacy e o
  condutor de Rotina, **não** o caminho novo; pôr no Core v9 é alteração de
  Core, que é decisão da Karina. E o protocolo avisa que regra que falha em
  prompt se corrige estruturalmente — o caminho estrutural seria o código
  comparar relato × perfil e injetar a discrepância, o que é bem mais caro.
- **NÃO implementar junto de outra coisa** (decisão do Sérgio, 17/08/2026).
- **Critério de conclusão:** DESEJADO aprovado, com o dono da regra definido.
- **Agente recomendado:** PROPOR

---

### PEND-091
**Três lacunas menores do contexto essencial**
Bloco: **C · Memória** · Prioridade: **P2** · Estado: **ABERTA**
Aberta em: 2026-08-17 · Origem: investigação de onboarding/perfil (Partes D2/D4)

Ficha única porque as três são pequenas, do mesmo bloco de contexto, e
provavelmente se resolvem juntas.

- **Interesses sem data nem origem.** `interessesAtuais` faz a UNIÃO de
  `como_e.interesses` e `preferencias.temas`, tira o que está em `evitar`, e
  entrega uma lista chapada. Não dá para saber quando cada interesse entrou nem
  de onde veio — então não dá para perceber que um deles envelheceu.
- **Sem guarda de idade impossível.** `idadeAnos` deriva de `data_nascimento` e
  trata fuso corretamente (`hojeLocalISO`), mas **NÃO SEI** se existe teto/piso:
  `idadeEmMeses` em `rotina-guiada.ts` descarta `> 1200` meses, e não achei o
  equivalente. Data digitada errada no cadastro vira idade errada no prompt.
- **Confirmação conversacional do que a Ayla já sabe.** O desejado é ela
  recuperar → confirmar em uma frase ("a Manu tem 6 anos, gosta de dinossauros,
  e o que mais pesa parece ser…") → perguntar só o que falta. Hoje ela tem os
  dados e não os devolve para conferência.
- **Depende de:** a confirmação só faz sentido depois de PEND-089 (senão
  confirma "os 3 mais recentes" como se fossem prioridade) e de A-1, que já foi
  corrigida (senão confirma com gênero adivinhado).
- **Agente recomendado:** PROPOR

---

### PEND-058
**Fragmentação multi-balão: a Ayla responde duas vezes ao mesmo pensamento**
Bloco: **A · Condução** · Prioridade: **P0** · Estado: **CORRIGIDA · PUBLICADA · AGUARDANDO REMEDIÇÃO**
Aberta em: 2026-08-13 · Trazida para a `main` em 2026-08-17 · Origem: medição da PEND-054

> ⚠️ **ESTA FICHA EXISTIA E NÃO ESTAVA AQUI.** Foi aberta em 13/08 no branch
> `feat/piloto-4a-web-whatsapp` (commit `50b15b9`) e nunca chegou à `main`. O
> código de `lote-inbound.ts` diz *"Ver PEND-058"* apontando para uma ficha que,
> na fonte oficial, não existia. Terceiro caso do mesmo padrão nesta semana —
> ver PEND-083.

- **O caso que a trouxe de volta (Vanuza, 17/08/2026). PROVEI pelos carimbos de
  `processada_em` em produção:**

  ```
  15:33:33.516  mãe: "ele fica muito celular / agitado às 17h / come pouco"
  15:33:36.798  execução A acorda (janela de 3s) e CLAIMA a msg1
  15:33:37.911  mãe: "comecou usar oculos faz 1 semana"   ← 1,1s DEPOIS do claim
  15:33:41.771  execução B acorda e CLAIMA a msg2
  15:33:50      A responde (as três dificuldades)
  15:33:50      B responde (os óculos)
  ```

  Intervalo real entre as mensagens: **4,4 segundos**. Janela: **3,0**. Perdeu
  por 1,1 s. A mãe recebeu duas respostas no mesmo segundo.

- **MEDI na base inteira (30 dias, 17/08/2026):**
  - 1.873 respostas reativas;
  - **115 duplicações reais = 6,1%** (duas respostas substanciais em ≤ 20 s,
    já descontadas as 15 segundas-bolhas intencionais da ponte do Plano);
  - mediana do intervalo entre balões do mesmo turno: **11,2 s**;
  - **p75 = 18,6 s · p90 = 34 s**;
  - janela de silêncio atual: **3 s** (`JANELA_SILENCIO_MS`).

- **AUMENTAR A JANELA ESTÁ DESCARTADO — decisão de produto (Sérgio,
  17/08/2026).** Piora a latência de 100% dos turnos, sendo que 86,3% têm um
  balão só, e mesmo assim não resolve a maioria: cobrir o p90 exigiria 34
  segundos de espera para todo mundo. A janela de 7s que existia até 13/08 já
  não alcançava 72,6% dos bursts — o problema nunca foi calibragem.

- **Dois caminhos em avaliação, nenhum escolhido:**
  1. **rechecagem antes de publicar** — a execução mais antiga desiste ao ver
     que chegou mensagem nova durante a geração;
  2. **tratar a mensagem tardia como continuação** — a Ayla emenda em vez de
     recomeçar, e aí a mediana de 11,2 s deixa de importar.

  A análise comparativa foi entregue em 17/08. Não implementar sem a decisão:
  as duas mexem em como o turno é definido.

- **Critério de conclusão:** a continuação tardia deixa de produzir duas
  respostas desconexas, sem impor espera longa a quem manda um balão só.
  Medir de novo os 6,1% depois da correção.
- **Agente recomendado:** PROPOR

- **⚠️ MEDIDA EM PRODUÇÃO EM 19/08 — SOBE PARA P0.** Sobre todas as mensagens
  desde o rollout (17/08 13:13Z): **145 turnos de entrada, 26 com duas ou mais
  respostas da Ayla = 18%**; **12 das 17 famílias que escreveram** receberam
  resposta dupla. Não é cauda rara: é a experiência majoritária.
- **O CASO QUE OBRIGA A PRIORIZAR — família `087cda09` (Lia/Valentina, 19/08,
  20:22–20:28).** Conversa de **segurança infantil**: houve tentativa de
  agressão da mãe contra a criança. A Ayla perguntou se havia risco; a família
  respondeu em dois balões ("Não há tisco" + "Risco"); a Ayla respondeu **duas
  vezes, e as duas se contradizem**: a primeira conclui *"não há risco de a mãe
  bater na Valentina agora"* e segue com orientação de lição; a segunda, no
  mesmo minuto, reabre *"há risco de a mãe tentar bater novamente hoje?"* e
  manda **ligar para o 190**. Duplicação em conversa comum é ruído; aqui é uma
  cuidadora recebendo duas leituras opostas do risco à criança.
  Nesta conversa: **19 entradas, 25 saídas, 8 turnos duplicados.**
- **Agrava a PEND-082 no mesmo caso:** "pausa" aparece em **10 das 25**
  respostas e "uma questão por vez" em **6** — seis mensagens seguidas com a
  mesma orientação, porque cada balão duplicado repete o conselho anterior.

- **✅ CORREÇÃO IMPLEMENTADA E PUBLICADA EM 19/08 — `JANELA_SILENCIO_MS` 3000 →
  10000.** Uma constante em `lib/ayla/lote-inbound.ts`. Autorizada pelo Sérgio
  com o número 10s escolhido explicitamente (a curva vira entre 8 e 10: 8s
  custa 5 segundos e pega 81%; 10s custa 7 e pega 88%; 20s custaria 17 segundos
  a todos para pegar mais dois casos).
- **CAUSA RAIZ, para não se perder:** não era webhook duplicado nem falha de
  idempotência. **PROVEI POR EXECUÇÃO:** das 159 entradas desde o rollout,
  **159 têm `zaap_message_id` e 159 têm `processada_em`** — o índice único e o
  claim atômico sempre funcionaram. Era **calibragem**: a janela de 3s alcançava
  só 25% da fragmentação real.
- **POR QUE A CALIBRAGEM DE 13/08 ENVELHECEU — e o que fica em aberto.** Dos
  47 pares de balões desde 17/08, separados pelo critério que distingue os dois
  fenômenos (houve resposta da Ayla ENTRE eles?), apenas **16 são fragmentação
  real**, com mediana **5,6s** e p90 **10,4s**. A medição de 13/08 diz ter
  usado o mesmo recorte e deu mediana de 11,2s. **NÃO SEI a origem da
  diferença.** Hipótese mais provável, não comprovada: a população — 60 dias do
  Legacy contra 3 dias do caminho novo, que responde bem mais rápido, deixando
  menos janela para a mãe fragmentar antes de ser respondida.
- **TESTES — 12 no arquivo, e a prova de que eles mordem.** Revertendo a
  constante para 3000, **4 testes falham**, entre eles o caso Lia com a
  mensagem *"duas execuções responderam — é o defeito de 19/08"*. Os testes de
  agrupamento por si só passariam com qualquer janela (as mensagens já estão
  semeadas); o que exercita a janela de verdade são os cenários de **duas
  execuções concorrentes**, que reproduzem o webhook disparando um
  `processInbound` por balão. Cobertos: caso Lia (4s), "não quer ir"+"para
  escola" (5s), três balões em 10s, cessão de vez, claim atômico sob corrida,
  turno independente depois do claim, **caso I** (mensagem já respondida não
  volta ao lote), mensagem fora da janela de 15 min, e execução órfã.
- **⚠️ LACUNA CONHECIDA, NÃO CORRIGIDA NESTE PR — execução órfã.** Se a execução
  que assumiu o turno morrer (timeout, deploy no meio, erro não tratado), as
  linhas ficam com `processada_em = null`: **a mensagem não se perde e entra no
  lote seguinte, mas ninguém responde até a família escrever de novo.** Não há
  varredura que recupere pendente órfã sem mensagem nova. A janela de 10s
  **aumenta a exposição de 3s para 10s**. Está provado por teste
  (`TESTE 8`), e fica aqui como o próximo item desta ficha.
- **BASELINE PARA A REMEDIÇÃO (congelado em 19/08, antes do deploy):**
  | | |
  |---|---|
  | pares de balões consecutivos (<60s) | 47 |
  | com resposta da Ayla no meio (turno legítimo) | 31 |
  | **fragmentação real** | **16** |
  | **fragmentos PARTIDOS em turnos separados** | **11 de 16** |
  | turnos de entrada | 145 |
  | turnos com 2+ respostas | 26 (18%) |
  | famílias que escreveram | 17 |
  | famílias com resposta dupla | 12 (71%) |
  **Critério inicial:** os 11/16 partidos devem cair claramente (esperado ≤3/16,
  pelos 88% de cobertura). **NÃO dar baixa com poucas horas de produção** —
  amostra nova, com pelo menos uma semana.
- **LATÊNCIA:** o custo é **+7 s determinísticos** em 100% dos turnos, e só
  isso: a janela é um `setTimeout` antes de qualquer leitura. Não muda contexto,
  modelo nem envio. Escolha deliberada de segurança, registrada.

---

### PEND-092
**Não existe rotina de backup do banco de produção**
Bloco: **H · Governança** · Prioridade: **P1** · Estado: **ABERTA**
Aberta em: 2026-08-18 · Origem: aplicação da migração 0071 (BIA)

- **Impacto:** 209 famílias, 6.146 mensagens e informação de saúde de criança
  num banco cuja única cópia foi criada **à mão, hoje**, por causa de uma
  migração. Não é hipótese: este banco **já foi zerado em 08/06/2026** por um
  redeploy, e a recuperação dependeu de snapshot da Hostinger — do servidor,
  não do banco.
- **VERIFICADO EM 18/08/2026, por cinco caminhos independentes** (sessão com
  acesso ao Easypanel, tudo leitura):
  1. o serviço Supabase é do tipo **compose**, e o Easypanel só oferece backup
     para banco gerenciado — a aba de Backups **não existe**;
  2. Snapshots do painel são Exportar/Importar/Migrar **serviço**, não dados;
  3. Configurações do servidor não têm seção de Backups (há "Provedores de
     Armazenamento", sem job associado);
  4. o log de Ações dos últimos 3 meses tem só logins e um deploy do n8n —
     **nenhum job de backup**;
  5. dentro do container: `/backups` e `/backup` não existem, `/var/backups`
     vazio, `find` por `*.dump *.sql.gz *.backup *.tar.gz` (>1M) sem resultado,
     `/etc/cron.d` só com `e2scrub_all`, `/var/spool/cron` inexistente.
- **O que existe hoje, e por que não basta:** um dump manual de 18/08,
  `kolo_20260818_1305.dump` (5,6 MB, `pg_restore -l` com 1.234 entradas,
  md5 conferido), em `/etc/postgresql-custom/` — persistido e fora do PGDATA.
  **Mas está na mesma máquina que falhou em junho.** Backup que mora no
  servidor não protege contra o servidor.
- **Caminho já disponível, sem instalar nada:** existe `wal-g.conf` em
  `/etc/postgresql-custom/` — a imagem do Supabase já traz o `wal-g`, então
  backup contínuo é viável com o que está no ambiente.
- **⚠️ RESTORE NUNCA FOI TESTADO.** Nem o dump de hoje. Backup não provado é
  suposição — e a prova exige um lugar para restaurar, que é a mesma lacuna
  que trava migração neste projeto (não há staging; `SUPABASE_URL` aponta para
  produção).
- **Critério de conclusão:** existe rotina automática, com retenção definida,
  cópia **fora do servidor**, e **um restore provado ao menos uma vez**.
- **Não implementar junto de outra frente** (decisão do Sérgio, 18/08/2026).
- **O QUE ESTA FICHA BLOQUEIA — e o que NÃO bloqueia (decisão do Sérgio,
  18/08):** backup **NÃO** bloqueia desenvolver nem publicar código inerte
  que não escreve no banco (por isso a PEND-093 saiu da dependência).
  Backup **BLOQUEIA**: importação de corpus · gravação em massa · nova
  migração ou DDL · mudança de estrutura de dados · qualquer operação com
  risco real para produção.
- **Bloqueio acrescido em 24/10/2026:** as migrações 0096 (Black Friday) e 0097
  (aceites, marketing e exclusão agendada) foram somente escritas. Não aplicar,
  não ativar campanha e não ligar exclusão real antes de backup externo com
  restauração testada e prova registrada. A implementação falha fechada e chega
  desligada, mas isso não substitui o portão.
- **Rechecagem somente leitura em 26/10/2026:** `Storage Providers` contém
  apenas **Local Disk**; nenhum Google Drive, S3, R2, B2, SFTP ou outro destino
  externo está configurado. `Snapshots` oferece somente exportar/importar/
  migrar um serviço em modo experimental; o compose `supabase` continua sem
  rotina própria de backup. O histórico de ações visível contém logins e um
  deploy antigo, sem execução de backup. O painel permite criar um Postgres
  separado, que pode servir para provar uma restauração, e oferece modelos de
  backup PostgreSQL para S3, mas nenhum foi criado. Isso confirma, sem alterar
  o servidor, que ainda faltam **destino externo + rotina + restore provado**.
- **Rechecagem somente leitura em 27/10/2026:** `Storage Providers` permanece
  somente com **Local Disk** e o compose do Supabase persiste o banco em volume
  do próprio servidor, sem serviço ou agenda de backup visível. Nada foi criado
  ou alterado. O portão das migrações 0096/0097 permanece bloqueado.
- **Dependente direta: PEND-095** (importar os 1.120 chunks) — a primeira
  gravação em massa que este banco vai receber.
- **Agente recomendado:** PROPOR

- **Procedimento para o Lauro, escrito em 30/11/2026, não executado.** O que
  ele precisa rodar e a evidência que fecha esta ficha estão em
  `docs/runbooks/rollback-publicacao-20261201.md`, seção 4. Continua ABERTA:
  este gate não entrou no EasyPanel, não gerou dump e não restaurou nada.


- **RECONFIRMADA EM 20/08/2026, e a situação não melhorou.** Antes de aplicar a
  migração 0079, uma sessão com acesso ao container gerou o **segundo** dump
  manual da história: `/etc/postgresql-custom/kolo_pre0079_20260820_1451.dump`,
  5,9 MB, integridade provada por `pg_restore -l` (1.249 entradas, exit 0).
  Disco com 178 GB livres de 193 GB.
- **Por que isso ainda não é backup:** o arquivo está no volume `db-config`, no
  **mesmo host e no mesmo disco (`/dev/sda1`) do PGDATA**. Protege contra erro
  de comando; **não protege contra perda do volume — que foi exatamente o modo
  de falha de 08/06/2026.**
- **Dois dumps em três dias, os dois manuais, os dois porque alguém ia rodar uma
  migração.** Não existe rotina; existe reflexo de operador.
- **Agrava:** ver PEND-117 — parte do stack está degradada, e é justamente
  quando não se quer descobrir que a única cópia está no disco que falhou.
---

### PEND-093
**✅ BIA-1 · Motor da Biblioteca na `main`, atrás de flag desligada**
Bloco: **B · Conhecimento** · Prioridade: **P1**
STATUS: **CONCLUÍDA · PUBLICADA E INERTE**
Aberta em: 2026-08-18 · Baixada em: 2026-08-18

- **Problema:** o motor da BIA existia desde 30/07 no branch `bia/ciclo-tecnico`
  e nunca chegou à `main`. Quarto caso do mesmo padrão nesta semana.
- **Objetivo:** ter o motor versionado e inerte — sem conteúdo, sem fiação.
- **Evidências:** 15 arquivos em `lib/bia/` (retriever, pontuação, bloco,
  conflitos, desabafo, flag) + `0071_bia.sql` e `0071_rollback.sql`. Migração
  **aplicada em produção em 18/08 13:05 UTC**, com backup provado antes.
  113 testes passando; dependência externa só `@/lib/log` e o tipo do Supabase.
- **Decisões tomadas (Sérgio, 18/08):** trazer só o motor; NÃO trazer a fiação
  do branch (`prompt.ts`, `responder.ts`, `orchestrator.ts`) — ela mira Legacy
  e Web e **não toca `experimental.ts`**, que atende todas as famílias hoje.
- **Perguntas abertas:** nenhuma para esta etapa.
- **Dependências: NENHUMA.** ⚠️ A dependência de PEND-092 (backup) foi
  **retirada em 18/08, por decisão do Sérgio, e o critério ficou escrito:**
  backup **não** bloqueia desenvolver nem publicar código INERTE que não
  escreve no banco. Backup bloqueia **importação de corpus, gravação em
  massa, nova migração/DDL, mudança de estrutura de dados** e qualquer
  operação com risco real em produção. A dependência real de PEND-092 é a
  **PEND-095** (importar os 1.120 chunks).
- **Branch/commit:** `bia/ciclo-tecnico` (`1936335`, `1e133b9`); working tree.
- **Critério de implementação:** motor na `main`, flag OFF por padrão.
- **Critério de prova — JÁ CUMPRIDO (18/08):**
  flag fail-closed (só `1`/`true` ligam) · com a flag OFF `carregarBlocoBia`
  devolve `""` **sem tocar no banco** (provado com espião que lança em
  `from()`) · **zero imports** da BIA nos 5 caminhos de conversa · nenhuma
  família afetada · **113 testes** da frente · suíte, `tsc` e build verdes.
- **CRITÉRIO DE BAIXA (BIA-1) — CUMPRIDO em 18/08, item a item:**

  | # | Critério | Prova |
  |---|---|---|
  | 1 | motor na `main` | 16 arquivos em `lib/bia/` em `origin/main` |
  | 2 | deploy **automático** provado | `/api/health` passou a servir `0973695` às **15:19:52Z**, ~3 min após o merge do PR #129, **sem redeploy manual** |
  | 3 | flag OFF | `BIA_PROMPT_ENABLED` **ausente** do ambiente |
  | 4 | nenhuma alteração de comportamento | **zero imports** da BIA nos 5 caminhos de conversa, conferido no conteúdo de `origin/main` (não no working tree); `bia_chunks` = **0 linhas** |
  | 5 | health verde | `ok:true` · `db.ok:true` (551 ms) · 13 envs presentes · Stripe `live` |
  | 6 | zero erro novo | **0** eventos `severity=error` desde 15:19Z; linha de base das 3h anteriores = 1 (`billing_nao_gravou`, anterior e sem relação) |

> ⚠️ **O DEPLOY DO PR #128 NUNCA EXISTIU — e isso rendeu um aprendizado.**
> O merge de `343f402` saiu às 14:16:58Z e a Vercel **não registrou
> deployment nenhum** para esse commit, em nenhum estado. No mesmo minuto
> ela recebeu o push da *branch* (`7c9c401` → Preview) e não recebeu o do
> `main`. Não foi build quebrado (não houve build), nem fila, nem
> `Ignored Build Step`, nem branch tracking, nem limite de conta —
> tudo verificado na tela em 15:07Z.
>
> **Um evento de push para `main` pode se perder entre GitHub e Vercel, e
> `main` fica silenciosamente à frente da produção.** O PR #129 (documental)
> serviu de teste: o fluxo voltou sozinho, o que prova falha **pontual**,
> não quebra da integração.
>
> O que pegou foi o `/api/health` expondo `deploy.commit`. Sem ele, esta
> ficha teria sido baixada com o motor fora do ar. **Merge não é deploy** —
> conferir o commit servido faz parte de publicar. Ver PEND-103.

- **O que continua verdadeiro depois da baixa:** a BIA está **no ar e
  inerte**. Nenhuma família recebeu uma vírgula diferente. Ligar exige
  corpus (PEND-095), cautela científica (PEND-094) e a fiação — que
  **não existe** para `experimental.ts`, o caminho que atende todas.

---

### PEND-094
**BIA-3 · Cautela científica: separar conhecimento estável de fato datável**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 4**
STATUS: **DECISÃO PENDENTE** · Aberta em: 2026-08-18

- **Problema:** `cautela_cientifica` existe no CHECK da 0071 e está **vazio nos
  1.120 chunks**. Sem ele, prevalência, DSM-5 e CID-11 ficam indistinguíveis de
  princípios que não envelhecem.
- **Objetivo:** marcar o que envelhece, para que a Fonte Oficial possa
  prevalecer depois sem reescrever a Biblioteca.
- **Proposta entregue em 18/08, não implementada:** o critério é *"se este
  trecho estiver desatualizado, a família recebe informação errada sobre o
  MUNDO — ou só uma explicação menos precisa sobre a CRIANÇA?"*. Datável ganha
  **fonte**, **data da afirmação** e **domínio oficial correspondente**. Regra
  de uso: chunk datável **nunca é afirmado como atual**; sem fonte viva, a Ayla
  diz o dado **com a data**.
- **Perguntas abertas:** a marcação é regra no chunker ou revisão humana? Quem
  decide a lista de fontes canônicas (CDC, DSM-5, CID-11, ANS)?
- **Dependências:** nenhuma. **Bloqueia PEND-095.**
- **CRITÉRIO DE BAIXA:** regra escrita, aplicada no chunker, e amostra de 20
  chunks datáveis conferida por humano.

---

### PEND-095
**BIA-4 · Importar e validar os 1.120 chunks**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 5**
STATUS: **PRONTA PARA IMPLEMENTAR** · Aberta em: 2026-08-18

- **Problema:** a tabela existe e está vazia. O conteúdo está versionado desde
  30/07 e nunca foi importado.
- **Evidências:** `data/bia/corpus-volume-1-2026-07-30.json`, 1.120 chunks de
  `BIA_Kolo_Familia_Compilado_Final.docx`. Distribuição medida: autonomia 210,
  aprendizagem 177, socialização 149, motor 136 · tipos: conceito 495,
  regra_operacional 285, pergunta_investigativa 44 · cautela: baixo 852,
  requer_encaminhamento 11. **298 (27%) com `revisao_pendente = true`** — o
  retriever já os exclui.
- **Decisão (Sérgio, 18/08):** missão separada do motor, para distinguir falha
  de motor de falha de conteúdo.
- **Dependências:** PEND-093 (motor) · **PEND-094 (cautela — marcar na
  importação; depois vira curadoria manual sobre 1.120 linhas)** ·
  **PEND-092 (backup) — esta é a primeira gravação em massa que o banco vai
  receber, e é exatamente o caso que o backup existe para cobrir.**
- **Critério de prova:** contagem por núcleo e tipo igual à do JSON;
  reimportação não duplica (o `hash` é único); `revisao_pendente` preservado.
- **CRITÉRIO DE BAIXA:** 1.120 linhas em produção, contagens conferidas, e
  nenhuma família alcançando a BIA (flag OFF).

---

### PEND-096
**BIA-6 · Ativação controlada e medição**
Bloco: **B · Conhecimento** · Prioridade: **P2** · **ORDEM DA FRENTE: 14**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-18

- **Objetivo:** ligar a BIA para uso real medindo qualidade, tokens e latência.
- **Medido antes de ligar** (simulação com o retriever real contra o corpus,
  18/08): **~470–610 tokens** por turno acionado, 1 consulta, **zero LLM**.
  O custo real da ida ao Postgres é **NÃO SEI** — não havia tabela quando medi.
- **Perguntas abertas:** onde injetar (o experimental é o único caminho vivo)?
  Uma família primeiro ou uma coorte? Qual o critério de reversão?
- **Dependências:** 093, 094, 095, PEND-039 (bancada) e PEND-097 (BPs × BIA).
- **CRITÉRIO DE BAIXA:** ligada para famílias reais, com latência medida
  ANTES→DEPOIS e nenhuma regressão de qualidade na bancada.

---

### PEND-097
**Boas Práticas × BIA: o que cada uma acrescenta, e onde se sobrepõem**
Bloco: **B · Conhecimento** · Prioridade: **P2** · **ORDEM DA FRENTE: 8**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-18

- **Hipótese a validar, não conclusão a codificar:** a BIA ajuda a Ayla a
  **pensar e investigar**; as Boas Práticas dão **repertório acionável do que
  fazer**.
- **A fronteira já está escrita no código da BIA:** *"boas_praticas → O QUE
  FAZER (368 fichas curadas). bia_chunks → COMO PENSAR antes de escolher o que
  fazer."* Isso é desenho, não medição.
- **⚠️ DEPENDE DE PEND-042, E SEM ELA A COMPARAÇÃO SERIA FALSA.** MEDIDO: **58%
  dos turnos de WhatsApp saem com ZERO boas práticas** (`sem_skill` em 31 de
  64, `acervo_vazio` em 6). Comparar a BIA contra um canal vazio em mais da
  metade dos turnos faria a BIA ganhar por ausência do adversário.
- **O que medir:** o que cada uma acrescenta · sobreposição · casos em que
  NENHUMA acrescenta · impacto em tokens e latência.
- **Decisão registrada (Sérgio, 18/08):** **NÃO desligar Boas Práticas agora.**
- **A ARQUITETURA QUE ESTA FICHA TESTA (definida em 18/08):**
  **BIA** ajuda a pensar · **Memória** ajuda a conhecer · **Boas Práticas**
  oferecem repertório de ação · **Fontes Oficiais** sustentam fato atual ·
  **Core** mantém identidade, segurança e comportamento. **A Ayla combina.**
- **Sobre desligar as Boas Práticas:** não se decide antes de medir. Pode
  acontecer de a BIA tornar parte delas redundante; pode acontecer de elas
  serem justamente o melhor catálogo de estratégias que temos.
- **CRITÉRIO DE BAIXA:** medição com casos reais mostrando, com número, o que
  cada camada acrescenta — e recomendação explícita de manter as duas ou não.

---

### PEND-098
**Crenças, evidências e mudança de perspectiva**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 2**
STATUS: **A INVESTIGAR**

> ⚠️ **SUBIU DE 8 PARA 2, E DE P2 PARA P1 (18/08).** Crenças deixaram de ser
> um tema dentro da BIA e passaram a ser **parte da maneira de raciocinar**
> (PEND-017). Precisa estar definida **antes de alimentar o corpus**, senão
> importamos 1.120 chunks sem saber como esse eixo é tratado.
>
> ## As quatro coisas que esta ficha precisa definir
>
> **1. Identificar sem rotular.** A Ayla não diz *"isso é uma crença
> limitante"*, e também não aceita a frase como fato.
>
> **2. Questionar com fatos.** *"Ele não consegue ficar sem celular"* abre
> investigação: isso acontece sempre? em que condições? já houve uma vez em
> que conseguiu? o que estava diferente? que necessidade pode estar por trás?
> a interpretação se sustenta nos fatos?
>
> **3. Usar a memória longitudinal como evidência.** Se a Kolo **já conhece**
> um fato que contradiz a generalização, recuperá-lo: *"lembra que você me
> contou que na semana passada ele conseguiu X? Talvez não seja que ele não
> consiga — precisamos entender o que naquele momento ajudou."*
> **NUNCA inventar uma conquista.** Não conhecendo, perguntar com
> naturalidade: *"me conta uma vez em que ele lidou melhor do que você
> esperava com uma mudança ou com o fim de algo de que gostava."*
>
> **4. Reconstruir uma crença CRÍVEL.** Não trocar *"ele não consegue"* por
> *"ele consegue tudo"*. O alvo é algo como: *"ainda é difícil encerrar uma
> atividade muito prazerosa, mas ele já mostrou que consegue em algumas
> condições — podemos descobrir quais apoios ajudam e ampliar isso."*
>
> ## Vale também para o adulto sobre si mesmo
>
> *"eu não sei conduzir"* · *"eu sempre cedo"* · *"não consigo colocar
> limites"* · *"já tentei tudo"* · *"com ele nada funciona"*. Mesma regra:
> não rotular, não confrontar, não inventar, **não responder com positividade
> vazia** — procurar exceções e evidências.
>
> ## Linguagem do adulto com a criança
>
> Ajudar a perceber como a fala consolida dificuldade ou possibilidade.
> Evitar *"você sempre faz isso"*, *"você não consegue"*, *"se eu tirar você
> vai surtar"*. Oferecer *"está difícil parar agora"*, *"vamos treinar essa
> mudança"*, *"ontem você conseguiu depois do aviso"*.
>
> ⚠️ **SEM ALEGAÇÃO CIENTÍFICA EXAGERADA.** Nada de "neurolinguística",
> "reprogramar" ou "destruir crenças". O objetivo é **identificar, questionar
> e flexibilizar** interpretações com perguntas, linguagem intencional e
> evidências reais daquela família.
>
> ## Necessidade → crença → estratégia
>
> *"fica agitado quando acaba o celular"* **não** produz *"use timer"*. Pode
> ser transição, previsibilidade, cansaço, regulação, atividade muito
> reforçadora, não saber o que fazer depois, sensação de perda de controle.
> A Ayla usa o que já sabe e pergunta **só o que diferencia caminhos**. · Aberta em: 2026-08-18

- **Norte definido (Karina/Sérgio):** crença **não** é "frase negativa → frase
  positiva". A construção desejada é: `experiência → interpretação → possível
  crença → efeito sobre comportamento/percepção → questionamento → nova
  perspectiva → pequena experiência concreta`.
- **Limite inegociável:** a Ayla **não afirma** qual é a crença da criança ou do
  responsável. Trabalha com **hipótese e pergunta**.
- **O que já existe:** o núcleo `pensamentos_crencas` da BIA (13 chunks) e o
  bloco de crenças limitantes, hoje classificado como `interpretacao`. A própria
  migração 0071 registra, por escrito, a decisão em aberto de virar tipo próprio
  (`crenca_limitante`).
- **Perguntas abertas:** como este conhecimento entra na BIA (tipo próprio?) e
  como é recuperado sem virar interpretação psicológica da família.
- **Fonte:** material de formação e pós-graduação da fundadora — tratar como
  fonte de construção de metodologia, com cautela científica (PEND-094).
- **Dependências:** 093, 095. **Bloqueia PEND-099.**
- **CRITÉRIO DE BAIXA:** metodologia escrita e provada em bancada, com evidência
  de que a Ayla formula hipótese e pergunta e **nunca** afirma a crença.

---

### PEND-099
**Plano Kolo — transformar compreensão em evolução**
Bloco: **D · Entregas** · Prioridade: **P2** · **ORDEM DA FRENTE: 9**
STATUS: **A INVESTIGAR**

> **REDEFINIDA EM 18/08.** Deixou de ser "colocar crenças no Plano". O arco,
> quando fizer sentido: **o que estamos percebendo → um jeito diferente de
> olhar → evidências da própria criança → como falar → o que experimentar →
> o que observar → o que aprendemos.**
>
> Isso é o que dá identidade própria ao Plano — e é o mesmo arco da Forma
> Kolo (PEND-017), aplicado a um artefato.
>
> ⚠️ **NÃO transformar em seção obrigatória de todo Plano** antes de
> investigar. Depende de PEND-098 (metodologia de crenças) e PEND-097. · Aberta em: 2026-08-18

- **Conceito de produto a avaliar:** uma seção do Plano trazendo, quando
  pertinente — possível pensamento/crença a investigar · por que vale olhar para
  isso · perguntas que abrem outra perspectiva · nova interpretação possível ·
  pequena experiência prática.
- **Risco central:** parecer diagnóstico, ou virar lista de afirmações sobre a
  família.
- **Dependências:** **PEND-098 — não implementar antes de fechar a metodologia
  de crenças.** Liga-se a PEND-027 e a PEND-037 (o Plano afirma causas sem
  fonte rastreável).
- **CRITÉRIO DE BAIXA:** seção provada em Plano real, com leitura humana
  confirmando que soa como convite, não como laudo.

---

### PEND-100
**Entrada contínua de material no Admin — a BIA sem depender do VS Code**
Bloco: **H · Governança** · Prioridade: **P2** · **ORDEM DA FRENTE: 10**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-18

- **Problema:** hoje importar conhecimento exige `.docx` local, script e
  desenvolvedor. A Karina não consegue acrescentar material sozinha.
- **Fluxo desejado:** anexar material → interpretar/classificar → **revisar o
  que será incorporado** → aprovação humana → importar/versionar.
- **Investigar também:** atualização, substituição e **retirada** de conteúdo —
  o `hash` dá idempotência, mas não existe caminho para despublicar um chunk.
- **O que já existe para reusar:** `scripts/bia/importar-bia.mjs`, o campo
  `revisao_pendente` e a tela de Documentos da Ayla (versiona sem deploy).
- **Dependências:** 093, 095.
- **CRITÉRIO DE BAIXA:** a Karina importa e publica um material do começo ao
  fim sem desenvolvedor, com revisão humana antes de qualquer chunk ficar ativo.

---

### PEND-101
**Legislação federal brasileira — primeira etapa das Fontes Vivas**
Bloco: **F · Limites** · Prioridade: **P2** · **ORDEM DA FRENTE: 12**
STATUS: **INVESTIGADA · DECISÃO PENDENTE** · Aberta em: 2026-08-18

- **Escopo desta etapa: SOMENTE federal.** Sem estadual, sem municipal, sem
  campo de cidade/UF (decisão do Sérgio, 17/08).
- **Já investigado em 17/08** (detalhe em PEND-022): o Core v9 **já autoriza** a
  camada — *"pode fornecer informações gerais provenientes de Fontes Confiáveis,
  quando essa camada estiver disponível"*; o fallback do código contradiz o Core
  e precisa ser alinhado; a allowlist de domínios tem de morar **no código**,
  nunca no documento editável do Admin.
- **Perguntas abertas:** consulta direta às fontes basta, ou é preciso provedor
  de busca? (esgotar antes de contratar dependência — instrução do Sérgio).
  Como confirmar **vigência**: norma alterada ou revogada.
- **Limite:** informação e orientação geral. **Nunca** estratégia jurídica
  individual nem decisão de elegibilidade.
- **Dependências:** PEND-022. **NÃO misturar dentro da BIA** — legislação é fato
  datável, não conhecimento formativo.
- **CRITÉRIO DE BAIXA:** consulta federal funcionando com fonte e data
  registradas, falha segura provada, e nenhum dado pessoal saindo na consulta.

---

### PEND-102
**Whitelist de sites de referência em neurodivergência**
Bloco: **F · Limites** · Prioridade: **P3** · **ORDEM DA FRENTE: 13**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-18

- **Objetivo:** lista curada de fontes confiáveis, cada uma com: **o assunto
  para o qual ela é autoridade** · tipo de informação permitido · atualização ·
  precedência · **quando consultar e quando NÃO consultar**.
- **Por que separada da legislação:** fonte de referência não é fonte
  normativa. Uma explica; a outra tem autoridade sobre o que vale.
- **Dependências:** PEND-022, PEND-101.
- **CRITÉRIO DE BAIXA:** whitelist escrita, com precedência definida e o
  critério de "quando não consultar" explícito.

---

### PEND-103
**Higiene da fila de pendências**
Bloco: **H · Governança** · Prioridade: **P1** · **ORDEM DA FRENTE: paralela**
STATUS: **PARCIAL — índice e guarda de CI testados; reconciliação legada pendente** · Aberta em: 2026-08-18

**RECONCILIAÇÃO 04/10/2026.** Em `origin/main` havia 181 fichas e só 116
linhas no painel: 65 fichas sem representação. A `main` do checkout principal
estava 47 commits atrás de `origin/main` e continha alterações locais de outras
frentes, preservadas. Nesta frente isolada foi gerado o índice completo das 181
fichas e criado um verificador que reprova ID duplicado, ficha sem estado e
painel desatualizado. O CI foi preparado para executar esse verificador, com
cinco testes unitários passando. Isso era prova local; naquele momento a
proteção ainda não estava ativa no CI remoto nem constituía prova de
produção. Permanecem a reconciliação dos estados livres, o arquivamento das
baixadas e a verificação de que o CI do commit publicado executou o controle.
Há também uma colisão
entre worktrees: `PEND-227` significa a correção da rotina da Manu em
`ayla-conversa-valor` e a perda da proposta da rotina da Sofia em `origin/main`.
São defeitos distintos; antes de integrar aquele worktree, preservar as duas
fichas e renumerar uma delas com referência cruzada. O verificador local
detecta duplicata no arquivo integrado, mas não consegue enxergar outros
worktrees automaticamente.

**PROVA REMOTA 05/10/2026, antes da integração.** O PR #141, commit
`a616e8c`, executou o job `CI / build` no GitHub Actions com sucesso
(run `37230823711`): a etapa
“Pendências — índice e IDs”, typecheck, testes e build ficaram verdes.
A Vercel publicou apenas um **Preview** da branch naquela verificação.
Esta prova de PR não basta para baixar a ficha: conferir a integração em
`main` e a execução do CI após ela, além dos critérios legados abaixo.

- **Três achados laterais da reorganização de 18/08**, registrados em vez de
  corrigidos em silêncio:
  1. **Fichas fora do índice:** PEND-033, 034, 035 e 076 têm ficha e não têm
     linha na tabela. As quatro estão baixadas — deveriam ter ido para
     `PENDENCIAS-ARQUIVO.md`, conforme a regra do próprio arquivo.
  2. **`main` local divergente:** 5 commits que nunca chegaram a `origin/main`.
     Backup em `backup/main-local-2026-08-09`. Mesma classe de problema que a
     PEND-083 apurou.
  3. **Estados livres:** cada ficha inventou o seu (`MEDIDA`, `DESENHADA`,
     `DESCONTAMINADA`, `ESCRITA PROVADA · LEITURA NÃO`…). O campo `STATUS`
     padronizado entrou em 18/08 para as fichas novas; as antigas não foram
     convertidas.
- **CRITÉRIO DE BAIXA:** índice e fichas batendo, `main` local reconciliada, e
  todas as fichas usando o vocabulário único de STATUS.

---

### PEND-104
**Material da pós — LOCALIZADO, em auditoria, NÃO ATIVO**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 2b**
STATUS: **MATERIAL LOCALIZADO — EM AUDITORIA / NÃO ATIVO** · Aberta em: 2026-08-19

> **LOCALIZADO EM 19/08.** Karina entregou `kolo-familia-ia-library(2).md`.
> Guardado sem uma palavra alterada, com o encoding corrigido, em
> `docs/documentos-ayla/material-pos-v1-ORIGINAL.md` — **20.695 caracteres,
> 3.058 palavras, 10 seções**. Não importado, não ligado, não no prompt.
>
> Os três candidatos de 18/08 estão resolvidos: o material é um **quarto
> artefato**, e a auditoria mostrou que ele é a **camada transversal** de um conhecimento que
> o Compilado tem por domínio, de forma desigual — não um acervo concorrente.

- **MESMA ORIGEM, DOIS NÍVEIS DE GRANULARIDADE.** O chunk
  `16. Os 20 princípios de ouro da Comunicação Infantil` (núcleo `comunicacao`,
  tipo `principio_de_ouro`, 3.322 caracteres) traz **os mesmos 20 princípios, na
  mesma ordem**, que a §10 do material da pós — **MEDIDO: 20 de 20**. E a seção
  `14. Conhecimento para IA (Regras Clínicas BIA)` traz regras SE→ENTÃO
  equivalentes às da §7. Mesma autoria, mesma origem clínica.
  **⚠️ Isso NÃO significa que o material é dispensável** — significa que parte
  dele já foi incorporada ao Compilado. O material é a camada **transversal e
  condensada**; o Compilado é a expansão **por domínio**.
- **⚠️ CORREÇÃO DE 19/08 (tarde) — A LEITURA "É SÓ RESUMO" ESTAVA ERRADA.** Duas
  medições a derrubam:
  1. **A estrutura de decisão do Compilado é desigual e não acompanha a
     demanda.** Regras SE→ENTÃO por núcleo: `autonomia` 70, `aprendizagem` 81,
     `motor` 52 — e `regulacao_emocional` **0**, `foco_executivas` **0**,
     `rotina` **0**, `sono` **0**, `alimentacao` **0**,
     `brincadeiras_atividades` **0**. Cruzado com o que as famílias de fato
     escrevem (roteamento de skill em 499 turnos): **emocional 102 pedidos /
     7 chunks / 0 regras · comunicação 97 / 24 / 6 · foco 49 / 83 / 0**, contra
     `autonomia` 34 pedidos e 210 chunks. **Spearman demanda × nº de regras =
     0,042** — correlação praticamente nula. O material da pós cobre
     exatamente os buracos (§6 regulação emocional, §7 rotina e foco).
  2. **Os campos estruturados do Compilado estão vazios.** MEDIDO sobre os
     1.120 chunks: `perguntas_investigativas` **0**, `hipoteses` **0**,
     `estrategias` **0**, `o_que_evitar` **0**, `habilidades_relacionadas`
     **0**, `nucleos_relacionados` **0**; `muda_conduta=true` em **20**. A
     informação de decisão existe **em prosa** (37 chunks escrevem "Por que
     existe / Muda conduta?") e **nunca foi extraída**. Ou seja: hoje o
     Compilado só pode ser **recuperado como texto**, nunca **usado para
     decidir**. O material da pós é escrito em forma de decisão
     (gatilho → hipótese → o que perguntar → o que fazer) e é o andaime que
     falta.
- **O que o material tem e o Compilado NÃO tem** (MEDIDO por varredura nos
  1.120 chunks): CID-11 / 6A02 (**0**), série epidemiológica 1975→2004 (**0**),
  "1 para cada 31" (**0**), "Dismetria Funcional" (**0**), prevalência sensorial
  "90% a 99%" (**0**), Pomodoro (**0**), Integração Sensorial de Ayres (**0**),
  dietas de exclusão (**0**), e a lista de leituras/filmes (**0**). Níveis de
  suporte do DSM-5: **1 chunk**. Cerebelo: **1**. "Mãe geladeira"/vacinas: **1**.
- **O que o Compilado tem e o material NÃO tem:** granularidade. Ex.: os chunks
  `4. Perguntas investigativas por idade` trazem a pergunta **mais** "Por que
  existe" **mais** "Muda conduta? Sim/Não, e por quê". O material da pós tem
  **4** perguntas de investigação, todas de comunicação pré-verbal.
- **CONFLITO DIRETO COM O QUE A AYLA JÁ FAZ CERTO** — o achado que impede
  importar como está. A §3.B prescreve *"segure o item de desejo colado ao seu
  rosto… **espere até 5 segundos pelo contato visual antes de entregar**"*. Isso
  contradiz o **princípio 17 do próprio documento** ("contato visual forçado
  pode gerar dor") e contradiz uma conversa real: em 17/08, Rosangela pediu
  ajuda para o Matheo "olhar no olho" e a Ayla respondeu **"não é preciso
  obrigar"** — três turnos seguidos, corretamente. Recuperar a §3.B naquele
  turno teria **piorado** a resposta. Junta-se ao achado de 30/07 de que **3 BPs
  já prescrevem contato visual e precisam de correção**.
- **Outras marcações de segurança/ciência (detalhe no relatório de 19/08):** a
  abertura promete *"precisão diagnóstica indireta"* e *"raciocinar de forma
  clínica"*, incompatível com o §14 do Core v9; a série epidemiológica é
  apresentada como aumento de incidência e como argumento de **urgência**; "90%"
  e "90% a 99%" são números sem fonte; neurônios-espelho, Teoria da Mente e
  "Dismetria Funcional" aparecem como mecanismo estabelecido; e a regra
  SE→ENTÃO do adolescente "grosso" manda a Ayla **atribuir a um comportamento
  relatado uma falha neurofuncional**.
- **Destino proposto (não decidido):** o material **não vira acervo próprio**.
  As partes novas e aprovadas entram como chunks no mesmo acervo do Compilado;
  §8 (limites) é conferida contra o Core v9 e o que faltar vira **regra
  determinística**, não texto de prompt; §1 e §10 **não entram no Core** —
  já estão no Compilado como `principio_de_ouro`, e `bia/bloco.ts` exclui esse
  tipo das cotas de propósito.
- **Ligações:** **PEND-105** (arquitetura — nada muda: continua sendo um
  mecanismo e um acervo). **PEND-094** (cautela científica — este material é o
  caso concreto que a ficha esperava: `estável × datável` deixa de ser abstrato).
  **PEND-098** (crenças — a §7 e os princípios 13/14 são exatamente o risco de
  "afirmar a crença/o déficit em vez de levantar hipótese"). **PEND-106** — sem
  ela, ligar isto é ligar às cegas.
- **CRITÉRIO DE BAIXA:** versão revisada escrita (fonte original preservada), com
  cada afirmação marcada como aprovada, corrigida ou descartada, e a decisão de
  destino registrada por seção.

---

### PEND-105
**Conhecimento Especializado — uma camada só, e a BIA como mecanismo**
Bloco: **B · Conhecimento** · Prioridade: **P1** · **ORDEM DA FRENTE: 8b**
STATUS: **PROPOSTA — AGUARDANDO DECISÃO** · Aberta em: 2026-08-19

> Consolida a decisão arquitetural que PEND-097 media por partes. **A BIA não é
> uma inteligência**: é o mecanismo de recuperação do Conhecimento
> Especializado. Manual, Compilado e Boas Práticas são **acervos** desse
> mecanismo, não camadas concorrentes.

- **O que foi VISTO NO CÓDIGO em 19/08:**
  - `lib/bia/contexto-ayla.ts` expõe `carregarBlocoBia` como ponto de entrada
    único dos dois canais. **Nenhum arquivo o chama.** O motor está na `main`,
    inerte, sem integração — não "fiado nos dois canais", como a memória de
    agente registrava.
  - `lib/conhecimento/recuperar.ts` já é o recuperador compartilhado das Boas
    Práticas, e **é chamado** por `experimental.ts:587`, `orchestrator.ts` e
    `ia/context.ts`.
  - Os dois usam o **mesmo padrão**: filtro estruturado em SQL + ranking lexical
    determinístico. Sem embedding, sem LLM. `bia/pontuacao.ts` diz por escrito
    que copiou a abordagem de `boas-praticas.ts`.
  - `experimental.ts:576` monta o contexto num **único `Promise.all` de 6
    ramos**. Uma sétima consulta cabe ali sem espera nova em série.
  - `classificarIntencao` já devolve `tema` **e** `skills` no mesmo turno
    (`intent.ts:24-46`), antes da montagem do contexto. **O tema já é conhecido
    antes de buscar conhecimento, sem chamada de modelo adicional.**
- **O que foi MEDIDO em 19/08** (contra produção, da máquina de dev — a Vercel
  fica mais perto do banco, então estes números são teto, não piso):
  - consulta estruturada da BIA: **p50 39 ms**; textual: **p50 56 ms**; as duas
    **em paralelo: p50 53 ms**. Consulta das Boas Práticas hoje: **p50 90 ms**.
  - orçamento do bloco já está escrito em `bia/bloco.ts`: **máx. 5 chunks,
    2.000 caracteres**, teto de 600 por chunk → **~550 tokens**.
  - Boas Práticas hoje no experimental: `limite: 2`, p50 de **952 caracteres por
    BP** → **~500 tokens**.
- **A menor arquitetura, e ela não cria camada nova:**
  `tema/skills (já classificados) → uma chamada a um recuperador → poucos
  trechos → resposta`. Zero chamadas LLM novas. Zero consultas sequenciais.
  **Uma** consulta nova, dentro do `Promise.all` que já existe.
- **A medição que decide "Manual substitui Boas Práticas?"** — feita em 19/08
  entre o corpus do Compilado (941 chunks com skill mapeada) e as 370 BPs ativas
  da mesma skill, por contenção lexical (`|A∩B| / menor conjunto`):
  **p50 0,170 · p90 0,250 · máximo 0,400. Zero quase-duplicatas (≥0,50).**
  Só 3,1% passam de 0,30. Ou seja: **os dois acervos não dizem a mesma coisa.**
  O mesmo cálculo, rodado contra o Manual quando ele existir, é o que responde
  a pergunta sem opinião.
- **Recomendação (não decisão):** BIA = mecanismo; Boas Práticas **continuam**,
  porque medem 0% de sobreposição com o outro acervo e são o único material com
  `passos_praticos`. O que muda é o nome: deixam de ser uma "camada" e passam a
  ser um acervo com tipo próprio dentro do Conhecimento Especializado.
- **Dependências:** PEND-104 (qual material), PEND-094 (cautela científica),
  PEND-095 (importação). **Substitui o escopo de decisão de PEND-097**, que
  segue como a medição.
- **CRITÉRIO DE BAIXA:** decisão escrita sobre papel da BIA e das Boas Práticas,
  com a medição de sobreposição do material real na mesa.

---

### PEND-106
**O rastro do conhecimento não cobre o WhatsApp desde o rollout de 17/08**
Bloco: **H · Governança** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **MEDIDA — CORREÇÃO NÃO IMPLEMENTADA** · Aberta em: 2026-08-19

> Achado **fora do escopo** da investigação de 19/08, registrado em vez de
> corrigido. Ele invalida parcialmente o baseline de PEND-042.

- **O que está errado:** `registrarRastroConhecimento` é chamado em
  `orchestrator.ts:3170`. O ramo experimental responde e **encerra o turno em
  `orchestrator.ts:2739`** — 400 linhas antes. Toda família no WhatsApp passa
  pelo experimental desde 17/08; portanto **nenhum turno de WhatsApp registra
  qual Boa Prática chegou ao modelo desde o rollout.**
- **MEDIDO (19/08):** 499 eventos `conhecimento_consultado` no total. Desde
  2026-08-17T13:13Z: **39 eventos — 37 web e 2 WhatsApp.** O WhatsApp
  respondeu muito mais que dois turnos nesse período.
- **Por que importa agora:** PEND-042 ("o repertório não chega em 58% dos
  turnos") tem como baseline uma população que hoje é **quase só web**. A
  releitura de 19/08 dá 42% de turnos sem BP no acumulado e **5% desde 17/08**
  — mas essa queda pode ser efeito do viés de canal, não melhora real. **Não
  dar baixa em PEND-042 com este número.**
- **Correção mínima:** chamar `registrarRastroConhecimento` também no ramo
  experimental, com os mesmos ids que `recuperarBoasPraticas` devolveu. É
  observabilidade — não pode mudar o que mede.
- **CRITÉRIO DE BAIXA:** rastro de WhatsApp e web no mesmo período, com volumes
  compatíveis com o número de turnos respondidos.

---

### PEND-107
**Auditoria da Rotina contra o documento aprovado**
Bloco: **D · Entregas** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-19

- **O que provar:** que o quadro que a família recebe corresponde ao documento
  aprovado da Rotina — não ao que o código foi acumulando. Comparar o documento
  vigente contra artefatos reais gerados em produção, item a item.
- **Não é** reabrir a Rotina: ela foi fechada em 03/08 (`5e1031f`, PR #1). É
  conferir **aderência ao documento**, que é coisa diferente de "funciona".
- **Relaciona:** PEND-004 (Rotina/Sequência Visual), PEND-084.
- **CRITÉRIO DE BAIXA:** laudo com N artefatos reais conferidos contra o
  documento, e a lista do que diverge.

---

### PEND-108
**Auditoria do Plano contra o documento aprovado**
Bloco: **D · Entregas** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-19

- **O que provar:** mesma régua da PEND-107, aplicada ao Plano. O documento
  `plano` existe em `ayla_documentos` (v1, 16.499 caracteres, **arquivado** —
  medido 19/08); a geração real precisa ser conferida contra ele.
- **Herda dois defeitos já registrados:** PEND-037 (afirma causas sem fonte
  rastreável) e o bug aberto dos planos amputados por falha silenciosa nas
  chamadas paralelas.
- **Relaciona:** PEND-027, PEND-031, PEND-036, PEND-099.
- **CRITÉRIO DE BAIXA:** laudo com N planos reais conferidos, e a lista do que
  diverge.

---

### PEND-109
**Central de Avisos no Admin — Trial · Pós-Trial · Todos**
Bloco: **G · Comercial** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-19

> Nasce da campanha de recuperação de 18/08, que ficou **não disparada** por
> falta exatamente disto: não existe jeito seguro de mandar uma mensagem para
> um grupo de famílias.

- **Público, escolhido no Admin:** famílias em Trial · famílias em pós-Trial ·
  todas.
- **Requisitos inegociáveis, todos por causa de incidente já vivido:**
  - **fila segura** — nada de laço disparando N envios dentro de uma requisição;
  - **lotes** com **folga operacional** entre eles;
  - **pausa e cancelamento** com efeito imediato sobre o que ainda não saiu;
  - **idempotência** — reexecutar não manda duas vezes (ver §8 do protocolo:
    reservar primeiro, resolver depois; a coordenação vive no banco, porque
    cada invocação serverless é um processo novo);
  - **prioridade para conversa recebida** — mensagem de família nunca espera
    atrás de uma campanha;
  - **observabilidade** — para cada família: enviado, falhou, pulado e por quê.
- **Reutilizar antes de criar:** `reservarEnvioProativo` (`lib/ayla/cadencia.ts`)
  e `reservarConviteAssinatura` (`lib/ayla/orchestrator.ts`) já implementam o
  padrão de reserva desta casa. Não construir fila paralela sem dizer por
  escrito por que essas não serviram.
- **Regra que vale desde já:** disparo para família real exige **autorização
  explícita do Sérgio**, campanha a campanha. Canário antes de lote.
- **Avanço local da Black Friday em 24/10/2026, sem envio:** a página específica
  do Admin confere o preço, estado, migração e prova de backup e pode ativar ou
  pausar somente a regra comercial. Ela **não substitui esta Central** e não tem
  botão de disparo. O envio promocional passou a exigir aceite positivo para
  novidades e promoções; ausência de opt-out não basta. Fila gradual, canário,
  pausa de mensagens e relatório por contato continuam abertos nesta ficha.
- **CRITÉRIO DE BAIXA:** uma campanha real enviada por lotes, com pausa
  exercitada, sem envio duplicado e com o relatório por família.

---

### PEND-110
**Satisfação no D3 — perguntar, guardar e usar**
Bloco: **G · Comercial** · Prioridade: **P2** · **ORDEM DA FRENTE: —**
STATUS: **DEFINIDA — NÃO CONSTRUÍDA** · Aberta em: 2026-08-19

- **Hoje o D3 só demonstra continuidade** (`INTENCAO_DO_DIA[3]`). Não há
  pergunta de satisfação, não há onde guardar a resposta, e nada a lê depois.
- **O que decidir antes de construir:** se a satisfação é pergunta da Ayla na
  conversa ou evento próprio; onde persiste; e **o que muda** quando a resposta
  é ruim — medir sem agir é custo sem retorno.
- **Dependência:** PEND-074 (a condução D0–D7 precisa estar provada antes de
  ganhar mais uma intenção).
- **CRITÉRIO DE BAIXA:** N respostas reais colhidas e uma decisão registrada
  sobre o que fazer com as ruins.

---

### PEND-111
**Indicação — não existe, e o D3 pressupõe que exista**
Bloco: **G · Comercial** · Prioridade: **P2** · **ORDEM DA FRENTE: —**
STATUS: **DECISÃO DE PRODUTO PENDENTE** · Aberta em: 2026-08-19

- **Estado medido:** não há link de indicação, não há atribuição de origem por
  família indicante, não há recompensa definida. A ideia apareceu ligada ao D3
  e ficou sem dono.
- **O que decidir primeiro (produto, não código):** o que a família ganha, o que
  a indicada ganha, e se a Ayla chega a mencionar isso — uma Ayla que pede
  indicação no meio de um teste de 7 dias custa confiança.
- **CRITÉRIO DE BAIXA:** decisão de produto escrita. Só depois, código.

---

### PEND-112
**Recuperação dos Trials expirados**
Bloco: **G · Comercial** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **CANCELADA — FECHAMENTO DEFINITIVO LOCAL; AGUARDA DEPLOY E PROVA** · Aberta em: 2026-08-19

- **DECISÃO EM 09/12/2026:** sem pagamento não existe conversa com a Ayla. O
  modo reativo `AYLA_POS_TRIAL`, que chamava o modelo depois de o gate confirmar
  ausência de acesso, foi retirado do orquestrador. Quem não tem assinatura,
  cortesia ou staff recebe somente o caminho de assinatura;
  a demonstração pública permanece um fluxo separado.
- **INCIDENTE QUE MUDOU A DECISÃO:** após a reconexão do WhatsApp, mensagens
  represadas alcançaram famílias sem acesso; as respostas delas entraram no modo
  pós-Trial e produziram conversa aberta. A mesma auditoria encontrou
  `boas_vindas` fora de `REQUER_ACESSO` e o aviso administrativo fixo "Novo no
  teste de 7 dias" mesmo quando nenhum Trial era criado.
- **BLOCO 1 PUBLICADO (`0d486993`):** o inbound sem acesso não chama IA;
  `boas_vindas` exige acesso; o aviso passa a dizer "Novo cadastro concluído".
  Health de produção serviu esse SHA. Teste local: 58/58 verdes e typecheck
  verde.
- **BLOCO 2 IMPLEMENTADO LOCALMENTE EM 09/12, AINDA SEM PROVA DE PRODUÇÃO:**
  nenhum onboarding chama mais a RPC de concessão; ausência/erro da configuração
  comercial não reabre Trial; cortesia nova nasce `canceled` + `cortesia=true`;
  `trialing` genérico do Stripe é evidência neutra; checkout
  `no_payment_required` fora da BF não ativa; a flag pós-Trial fica desligada;
  e a migração `0104_encerrar_novos_trials.sql` remove o default, encerra
  direitos legados ainda não resgatados quando a tabela 0084 existir,
  substitui a RPC e instala trigger que
  recusa novo/estendido Trial (preservando somente prazo BF individual já
  registrado). Testes locais direcionados: 207/207 verdes; suíte completa:
  5.152 aprovados, sete ignorados e uma falha preexistente da PEND-267;
  typecheck e `git diff --check` verdes. Ainda falta publicar, aplicar 0104 com backup e
  executar a prova operacional/banco solicitada pela responsável.

- **BLOCO 2 PUBLICADO E 0104 PROVADA EM PRODUÇÃO (09/12/2026):** snapshot do
  VPS concluído antes da mudança; a auditoria encontrou a 0084 ausente, então
  não havia 96 direitos legados armazenados para consumir. A 0104 foi aplicada
  em transação e o health serviu o SHA `9da0bdea`, `main`, banco saudável e BF
  `pausada`. Acesso ativo não-cortesia permaneceu 1 → 1, cortesias válidas
  3 → 3 e Trials vigentes 0 → 0. Duas cortesias deixaram o rótulo técnico
  `trialing` vencido e passaram a `canceled`, preservando `cortesia=true`.
  RPC para família sem linha retornou `sem_trial_jornada_nova` sem inserir;
  insert direto e extensão de Trial foram rejeitados pelo trigger; a função
  antiga da BF retornou `campanha_inativa`. O PostgREST recebeu reload de
  schema. A pendência continua parcial até os quatro smokes do critério de
  baixa (sem acesso, pagante, demo e ausência de campanha) serem provados em
  canais reais sem usar família como QA.

- **DECISÃO FINAL E CANDIDATA LOCAL EM 10/12/2026:** não há mais preservação
  de Trial legado como acesso. `trialing`, mesmo com data futura, é registro
  histórico e fica bloqueado. Cadastro por senha/OTP/OAuth vai para
  `/assinatura`; layout, onboarding e boas-vindas exigem pagamento/cortesia ou
  staff antes de qualquer escrita; checkouts não enviam `trial_end`; as ações
  da Black Friday e de cancelamento da virada não reabrem 15/7 dias; QA usa
  acesso de staff sem criar Trial. A migração 0105 encerra a BF, revoga as RPCs
  de ativação, cancela todo Trial interno, preserva apenas os ids para
  reconciliação de pagamento e endurece o trigger.
  O R10 passa a denunciar política não confirmada, BF não encerrada, novo
  `trialing`, prazo futuro, onboarding ou Ayla antes do pagamento. Contrato:
  [Sem Trial e pagamento antes do onboarding](specs/sem-trial-pagamento-antes-onboarding.md).
  Ainda não é produção: exige migração 0105, deploy, health e prova do próximo
  relatório no aparelho sem criar cobrança nem disparar para família real.
  Validação local final: build de produção completo, TypeScript, lint focal e
  `git diff --check` passaram; suíte global ficou em **5.159 aprovados, 7
  ignorados e 3 falhas**, sendo a PEND-267 conhecida e duas limitações de
  infraestrutura do worktree Windows (`base2` sem escrita e `git grep ... ||
  true`). Nenhuma falha pertence a Trial, pagamento, onboarding ou R10.

- **MEDIDO EM PRODUÇÃO em 25/12/2026, somente leitura:** `/api/health` serviu
  o SHA `ff820188` da `main` e `black_friday_2026.estado = "pausada"`. Esse é
  o valor deixado pela migração 0104. A 0105, já mergeada no PR #188 em
  10/12/2026, grava `politica_trial=encerrado_definitivo_v1` e
  `black_friday_2026_estado=encerrada`. O R10 exige exatamente esses dois
  valores; por isso continua denunciando as travas. O código da aplicação já
  recusa `trialing` e a demonstração de 20 minutos segue separada. Fechar o
  alarme exige aplicar a 0105 no banco, sem reabrir Trial. Ver PEND-269.


- **MEDIDO em 18/08:** **80 famílias elegíveis** (teste vencido, sem
  assinatura, com WhatsApp utilizável). As duas contas de QA (`5874a49e` e
  `ef325d25`, números não roteáveis `+550000000001/2`) estão auto-excluídas.
- **O que estava no ar e foi revogado:** o pós-Trial (`AYLA_POS_TRIAL`)
  respondia de verdade desde 18/08. Essa experiência deixou de ser compatível
  com a regra comercial atual e não deve ser reativada por variável de ambiente.
- **Bloqueio:** depende de PEND-109 (Central de Avisos). **Não disparar por
  script solto.** Canário de 5 antes do lote, e autorização explícita.
- **CRITÉRIO DE BAIXA:** SHA/health e prova atual em produção de que (a) pessoa
  sem acesso não chega ao modelo nem recebe boas-vindas; (b) assinante continua
  conversando; (c) demo permanece isolada; (d) nenhuma campanha de recuperação
  pós-Trial está ativa.

---

### PEND-113
**Métricas completas do funil**
Bloco: **G · Comercial** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **A INVESTIGAR** · Aberta em: 2026-08-19

- **O que falta:** uma leitura única e reprodutível de cadastro → onboarding →
  primeira conversa → uso no teste → fechamento D4–D7 → clique no link →
  assinatura, com a população de cada etapa e a data de corte explícita.
- **Por que virou pendência:** as medições de agosto foram feitas por script
  avulso, cada uma com o seu recorte. Duas leituras da mesma pergunta já deram
  números diferentes — e uma delas errou por causa do teto de 5.000 linhas do
  PostgREST sem paginação.
- **Reutilizar:** `user_events` (migração 0050) e o `/admin/uso-api`, que já
  existem. **Não criar um terceiro lugar de verdade.**
- **Relaciona:** PEND-021, PEND-026, PEND-040, PEND-088.
- **CRITÉRIO DE BAIXA:** uma consulta versionada no repositório que qualquer
  pessoa roda e obtém o mesmo funil, com paginação correta.

---

### PEND-114
**WhatsApp obrigatório antes de iniciar o Trial**
Bloco: **G · Comercial** · Prioridade: **P1** · **ORDEM DA FRENTE: —**
STATUS: **CANCELADA — TRIAL NÃO EXISTE MAIS** · Aberta em: 2026-08-19

- **Decisão de 10/12/2026:** a pergunta deixou de existir: nenhuma conta inicia
  Trial, com ou sem WhatsApp. A demonstração de 20 minutos verifica o telefone
  no próprio fluxo e não cria login/acesso. O produto pago só entra no
  onboarding depois da confirmação do pagamento. O histórico abaixo é mantido
  como evidência da causa anterior, não como regra vigente.

- **CAUSA RAIZ, investigada em 18/08:** o relógio do teste começa no cadastro —
  o gatilho `handle_new_user` grava o início da assinatura no `signup`, antes de
  existir WhatsApp. Quem cadastra e some queima o teste sem nunca conversar com
  a Ayla.
- **População medida (18/08):** grupo B — **10 testes ativos sem WhatsApp**;
  grupo C — **74 testes expirados sem WhatsApp**.
- **A decisão que não é técnica, e por isso está aqui:** uma conta sem WhatsApp
  **navega o painel** (e o teste corre) ou **fica bloqueada** até informar o
  número? As duas escolhas mudam o funil inteiro, e a correção depende de
  migração no gatilho em produção — ponto sem volta (§17).
- **Não bloqueia** a frente de Conhecimento nem a de Trial. **Bloqueia**
  qualquer mudança na contagem de dias.
- **CRITÉRIO DE BAIXA:** decisão registrada com a agência, e — se for mudar o
  gatilho — migração aplicada com a numeração conferida contra todos os
  branches vivos.


- **CAUSA RAIZ PROVADA EM CÓDIGO E MEDIDA (20–21/08/2026).** Não é "falta
  validação no onboarding": os dois onboardings **já exigem** o telefone —
  medido, `famílias sem telefone com onboarding completo = 0` em 227. O defeito
  é que **o teste nasce antes do onboarding**, em `handle_new_user`, no INSERT
  de `auth.users`, com telefone nulo e Ayla desativada.
- **O CUSTO, MEDIDO:** **87 famílias** tiveram os 7 dias consumidos sem
  completar o cadastro. Destas, **84 nunca trocaram uma única mensagem com a
  Kolo**, 72 pararam no step 1 e 60 nunca confirmaram o e-mail. E a marca em
  `testes_usados` impede que voltem com outro teste.
- **A AYLA NASCE DESATIVADA por default do gatilho** (`desativada = true`).
  Medido: **97 famílias desativadas, e ZERO opt-out explícito** — todas com
  `consentimento_em` nulo. Ninguém na história da Kolo pediu para não receber;
  é o default que nunca virou.
- **NÃO EXISTIA OTP, verificação de telefone nem rate limit** em lugar nenhum
  do repositório. A estrutura passou a existir em **21/08** com a migração 0080
  (`verificacoes_whatsapp`), e o início do teste ganhou dono único com a 0081
  (`iniciar_trial_se_apto`) — as duas aplicadas e provadas em produção, e
  **inócuas** até o código da Fase 2 subir.
- **FALTA:** Fase 2 (verificação por código no onboarding + trava do e-mail
  antes do checkout) e Fase 3 (0082, que tira o teste do cadastro).
---

### PEND-115
**A Ayla não sabe o preço — e o caminho novo perdeu o bloco que respondia**
Bloco: **G · Comercial** · Prioridade: **P0** · **ORDEM DA FRENTE: —**
STATUS: **PUBLICADA · AGUARDANDO VALIDAÇÃO EM CONVERSA REAL** · Aberta em: 2026-08-19
Publicada em: 2026-08-24 · `41a1054` · produção servindo às 11:24Z (health ok, db ok)

> ⚠️ **NÃO BAIXADA.** O prompt chegou ao caminho que atende as famílias; o que
> ainda não existe é uma conversa real em que a Ayla responda preço direito.
> `IMPLEMENTADA ≠ PRONTA`. A baixa exige ver, em produção, que "quanto custa?",
> "quais são os planos?", "quero assinar", "como continuo depois do trial?" e
> "quero continuar depois do período grátis" produzem resposta comercial correta
> no OFICIAL e conduzem para `/precos`.

> **ATUALIZAÇÃO 24/08/2026 — a correção estava no lugar errado.**
>
> A correção de 22/08 (`f70a77f`) foi feita em `lib/ayla/responder.ts`, que é o
> **Legacy**. MEDI que ele atende **2,59%** dos turnos desde o rollout geral de
> 17/08 — o conserto alcançava um turno em quarenta.
> `git log -S "FATOS_COMERCIAIS" -- experimental.ts` volta **vazio**: nunca
> esteve no caminho oficial. Não foi perdido; nunca entrou.
>
> Agora `experimental.ts` importa `FATOS_COMERCIAIS` e as quatro funções de
> `destino-comercial` — **as mesmas que `lib/ia/prompt.ts` (a Web) já usava**.
> Nenhuma segunda fonte de preço foi criada, e há teste que falha se aparecer
> `R$`, um valor ou um `/precos` escrito à mão no caminho oficial.
>
> **Lacuna encontrada na própria fonte canônica, e corrigida nela:**
> `"como continuo depois do trial?"` — uma das formulações que a missão exigia —
> **não era reconhecida**. `QUERO_CONTINUAR` cobria "quero continuar", e nada
> cobria a pergunta feita como pergunta. Entrou `FIM_DO_TESTE`, deliberadamente
> estreito: só casa `trial`, "teste/período grátis", "período de teste" e
> "7 dias grátis". Neste produto "teste" também é audiometria, teste do pezinho
> e prova da escola — responder preço a quem falava de exame seria o pior falso
> positivo desta frente. Há teste para os dois lados.
>
> **Custo MEDIDO:** +78 tokens no turno comum (+1,11% sobre a mediana de 7.011),
> +271 quando a pergunta é comercial (+3,87%), +417 com comercial e suporte
> juntos (+5,95%). **Zero chamada de modelo a mais.**
>
> **NÃO PUBLICADA.** O portão de merge é o próximo passo.

> Achado em conversa real de 19/08. **3 de 3 perguntas diretas de preço desde o
> rollout ficaram sem resposta.** Uma delas é uma mãe em teste, com medo de ser
> cobrada, escrevendo *"pelo amor de Deus… eu não tenho meu dinheiro"*.

- **BASELINE (MEDIDO, 8 turnos tocando em preço/cobrança desde 17/08 13:13Z; 3
  são pergunta direta):**
  - `5874a49e` 19/08 16:29 — *"quanto custa?"* → *"Não quero te passar um valor
    desatualizado: o preço vigente aparece na página de assinatura."*
  - `5874a49e` 19/08 17:32 — *"quanto custa o plano?"* (**perguntou de novo,
    porque a primeira não respondeu**) → mesma recusa.
  - `5b62f2df` (Andréia, em teste desde 15/08) 19/08 18:12 → *"os valores
    oficiais aparecem na tela Assinatura; eu não vou inventar um preço nem
    dizer que algo é gratuito sem confirmar."*
- **CAUSA RAIZ — VI NO CÓDIGO, três camadas, e nenhuma é o modelo:**
  1. **O bloco que respondia ficou no Legacy.** `PERGUNTA_DE_PRECO`
     (`lib/ayla/responder.ts:85`) monta uma nota que diz *"Durante o teste não
     se cobra nada"* e manda o link de `/precos` com valores ao vivo.
     **`experimental.ts` não importa `responder.ts`.** Desde 17/08 todo o
     WhatsApp é experimental — o bloco existe e não roda para ninguém.
  2. **`FATOS_COMERCIAIS` também não chega.** É importado por `responder.ts` e
     `lib/ia/prompt.ts` (web), **não** por `experimental.ts`. É o único lugar
     que carrega `TRIAL_DIAS = 7`. **O caminho novo não sabe nem que o teste é
     de 7 dias.**
  3. **O preço nunca esteve no prompt conversacional.** Vive em
     `configuracao_precos` (**R$ 54,90 mensal / R$ 603,90 anual**, medido
     19/08) e é lido por `/precos`, `/assinatura`, `layout.tsx`, `trial-gate` e
     `/ajuda` — **por nenhum caminho da Ayla**. O comentário de
     `fatos-comerciais.ts:42` registra a decisão: *"Preço fica FORA daqui…
     quem precisa dele o lê da tabela, como o `/ajuda` já faz."* Ninguém leu.
- **E a instrução vigente fecha o círculo.** O documento `trial` v4, publicado
  em 19/08, diz: *"Nunca diga um valor de cabeça."* Como o valor **não está no
  contexto**, "de cabeça" é o único jeito possível — então o modelo,
  corretamente, recusa. `blocoPosTrial` agrava: manda *"se disser que está
  caro, fale de preço e valor"*, sobre um preço que ela não tem.
  **O modelo está obedecendo. A instrução é o defeito.**
- **CORREÇÃO MÍNIMA PROPOSTA (não implementada), 2 partes:**
  1. injetar no contexto do turno o bloco comercial que já existe —
     `FATOS_COMERCIAIS` **mais** os dois valores lidos de `configuracao_precos`,
     pela mesma consulta de `/ajuda`. Cabe no `Promise.all` de 6 ramos de
     `experimental.ts:576`: **1 consulta, 0 LLM, ~60 tokens**.
  2. trocar a frase do documento `trial` v4 de *"nunca diga um valor de
     cabeça"* para *"diga o valor que está no contexto; se ele não estiver,
     mande para a tela de Assinatura"* — a regra passa a depender do dado, não
     de uma proibição cega.
- **⚠️ CONFERIR ANTES DE PUBLICAR O NÚMERO:** as duas linhas de
  `configuracao_precos` têm `descricao` = *"placeholder — atualizar conforme
  doc operacional"* e `updated_at` de **23/05/2026**, enquanto a decisão de
  preço registrada é de 23/06. **Fazer a Ayla dizer um valor errado é pior que
  não dizer.** Bater contra o Stripe antes.
- **Relaciona:** PEND-021 (jornada e conversão), PEND-113 (funil).
- **CRITÉRIO DE BAIXA:** três perguntas diretas de preço, em produção,
  respondidas com o valor correto e com "durante o teste não se cobra nada".

- **✅ PREÇO MENSAL VALIDADO CONTRA O STRIPE — PROVEI POR EXECUÇÃO (19/08).**
  Leitura pura da API LIVE. As assinaturas reais mais recentes (23/07 `active`,
  02/07 `canceled`) cobram `price_1TlUykPAH1xSrJeSchq0mbG6` = **R$ 54,90/mês**,
  que é exatamente o valor de `configuracao_precos.plano_mensal`. **O rótulo
  "placeholder" na `descricao` estava desatualizado: o número está certo.**
  A Ayla pode dizer **R$ 54,90** com segurança.
- **🚨 O PLANO ANUAL NÃO PODE SER DITO — DEFEITO COMERCIAL PROVADO.** O único
  preço anual ativo na conta é `price_1TlUzXPAH1xSrJeSfkOY0UIY`, R$ 603,90, com
  **`recurring.interval = "month"`, `interval_count = 1`**. Ou seja: está
  configurado para cobrar **R$ 603,90 TODO MÊS**, não uma vez por ano. E a tela
  `/assinatura` exibe *"ou R$ 603,90/ano"* (`page.tsx:85`). **Nenhuma família
  assinou o anual até hoje** (0 assinaturas anuais em 6), então o defeito nunca
  disparou — mas fazer a Ayla oferecer o anual antes de corrigir isso é
  transformar um defeito latente em cobrança errada.
  **Enquanto não for corrigido: a Ayla responde só o mensal e, sobre o anual,
  manda para a tela de Assinatura.**
- **⚠️ NÃO SEI — env de produção.** O `.env.local` desta máquina aponta para
  `STRIPE_PRICE_ID_MENSAL = price_1T53jc…` (**R$ 53,00**, de 26/02) e para um
  `STRIPE_PRICE_ID_ANUAL` que **não existe mais na conta**. A assinatura real de
  23/07 usou o preço novo, o que **INFERE** que a Vercel tem os IDs corretos —
  mas não consigo ler o env da Vercel daqui. **Como validar:** conferir
  `STRIPE_PRICE_ID_MENSAL` e `STRIPE_PRICE_ID_ANUAL` no painel da Vercel contra
  `price_1TlUyk…` e o anual corrigido. Enquanto isso, o `.env.local` local está
  velho e deve ser atualizado, senão um teste local cobra R$ 53,00.
- **DUAS FONTES DE PREÇO, SEM VÍNCULO — VI NO CÓDIGO.** O que se **cobra** vem
  de `STRIPE_PRICE_ID_*` (via `priceIdFor`, em `api/stripe/checkout/route.ts:58`).
  O que se **exibe** vem de `configuracao_precos`. Nada mantém os dois em
  sincronia — hoje batem no mensal por coincidência de manutenção, não por
  construção. Vale registrar como dívida, sem virar frente agora.


> **DESBLOQUEADA EM 20/08/2026.** A PEND-116 foi baixada: os dois preços estão
> corretos e provados em produção — mensal `price_1TlUyk…` R$ 54,90 `month × 1`
> e anual `price_1U6VIN…` R$ 603,90 `year × 1`, ambos com `ok: true` no
> `/api/health`. **A regra "a Ayla não oferece o anual" deixa de valer.** O que
> continua aberto aqui é só o que sempre foi: o bloco que responde preço vive
> no Legacy e não existe no caminho novo. Fonte do número, quando for
> implementar: `lerPlanosParaExibir` (`lib/billing/planos.ts`) — nunca texto
> cravado.
---

---

### PEND-155
**O teste de 7 dias começa na criação da conta, não na entrada real**
Bloco: **H · Governança** · Prioridade: **P0**
STATUS: **RESOLVIDA LOCALMENTE — LOGIN NÃO INICIA TRIAL** · Aberta em: 2026-08-27

> Decisão definitiva em 10/12/2026: cadastro cria login para seguir à
> assinatura; não inicia relógio nem acesso. A prova de produção depende do
> deploy da candidata e da migração 0105.

> Não é bug de código: é o relógio comercial contando para quem ainda não
> chegou. Contamina toda métrica de conversão e queima dias de teste de quem
> nunca entrou no produto.

- **MEDI EM PRODUÇÃO (27/08/2026), sobre 237 contas:**
  | | |
  |---|---|
  | famílias **completas** (perfil + criança + WhatsApp) | **138** |
  | **cadastros incompletos** | **99** (42%) |
  | …parados no `onboarding_step = 1`, sem nada preenchido | **88** |
  | …que **nunca fizeram login** | **76** |
  | …com **trial correndo mesmo assim** | **99 de 99** |
- **PROVEI POR EXECUÇÃO · o que são essas contas.** Amostra das quatro que
  apareceram como "famílias em D6/D7" de 27/08: conta de login criada, **e-mail
  nunca confirmado**, **nunca entraram**, sem perfil, sem criança, sem WhatsApp
  — e o teste vencendo hoje. Não são famílias que desistiram; são pessoas que
  nunca chegaram a entrar.
- **VI NO CÓDIGO · a causa.** `handle_new_user` (versão vigente, migração 0065)
  insere `family_accounts`, `subscription_accesses` com
  `trial_ends_at = now() + 7 days` e `ayla_preferences` no **INSERT em
  `auth.users`** — antes do onboarding, antes do telefone, antes de existir
  alguém alcançável.
- **CONSEQUÊNCIA JÁ SENTIDA:** 3 das 4 "famílias em D7" de 27/08 eram cadastros
  que nunca entraram, e as 99 entram no denominador de "236 famílias" e no
  cálculo de conversão.

**O ESTADO DA CORREÇÃO — desenhada em duas fases, e estava pela metade.**

| peça | estado em 27/08 |
|---|---|
| `0081_iniciar_trial_se_apto.sql` | ✅ **aplicada em produção** e commitada (`ced7922`) |
| `apps/web/src/lib/trial/iniciar.ts` (Fase 1) | ✅ **versionada em `fa5c007`** — antes disso estava SÓ no working tree |
| `0082_trial_sai_do_cadastro.sql` (Fase 2) | ✅ versionada em `fa5c007` · 🔴 **NÃO aplicada** |
| a Fase 1 sendo **chamada** por algum fluxo | 🔴 **ninguém importa `iniciar.ts`** |

⚠️ **A ORDEM É OBRIGATÓRIA E NÃO PODE SER INVERTIDA.** Com a 0081 sozinha, o
comportamento antigo continua e a RPC devolve `ja_existia` para toda família —
a Fase 1 é um no-op seguro. Aplicar a **0082 antes** de a Fase 1 estar no ar e
provada tiraria o teste do cadastro **sem nada iniciá-lo no lugar**: todo
cadastro novo ficaria sem teste nenhum.

**O CRITÉRIO DA 0081**, na ordem em que ela avalia: idempotência (já existe
linha? → `ja_existia`) → WhatsApp presente → **WhatsApp verificado**
(`verificacoes_whatsapp`, amarrado ao NÚMERO, não à família) → consentimento
(`consentimento_em` preenchido e `desativada = false`).

- **⚠️ CORRIJO UMA LEITURA MINHA.** Simulei o critério sobre as 138 famílias
  completas e obtive "136 seriam recusadas por `nao_verificado`". **A conta
  estava errada:** a idempotência é a PRIMEIRA condição, e as 138 já têm linha
  de assinatura — todas receberiam `ja_existia`. Nenhuma família existente é
  afetada.
- **MEDI · o critério é atingível pelo onboarding atual.** A verificação por OTP
  é uma fase do onboarding conversacional (`confirmar_whats`), viva desde
  23/08. Das contas criadas de 23/08 em diante, **a única que concluiu o
  onboarding foi verificada** (1 de 1). As outras quatro não concluíram — e são
  justamente a classe "cadastro incompleto".

**CRITÉRIO DE CONCLUSÃO — não dar baixa antes dos três:**
1. Fase 1 **publicada** e provada por execução: apto inicia · inapto não inicia
   · já iniciado não duplica · nenhum onboarding real fica sem teste;
2. **0082 aplicada**;
3. cadastro novo provado ponta a ponta: criar conta **não** inicia teste ·
   completar o onboarding inicia · D1 começa na hora certa · o cron de D6/D7
   passa a enxergar só trials reais.

**REGRA DE RELATÓRIO, a partir de agora:** toda métrica de teste separa
**contas totais · trials reais · cadastros incompletos · testes/admin**. Contar
cadastro incompleto como família em teste é inflar a base e produzir prospect
que não existe.

**BAIXA DA PARTE ESTRUTURAL — 27/08/2026, 19h40.**

A 0082 foi aplicada no Postgres real por Sérgio, e **PROVEI POR EXECUÇÃO** com
duas contas QA criadas e apagadas em produção:

| portão | resultado |
|---|---|
| criar login → `subscription_accesses` nasce? | **NÃO** ✅ |
| conta deixada incompleta → consome dia? | **NÃO** ✅ |
| sem WhatsApp → inicia? | `sem_whatsapp` ✅ |
| WhatsApp não verificado → inicia? | `nao_verificado` ✅ |
| sem consentimento → inicia? | `sem_consentimento` ✅ |
| completou apta → inicia? | `iniciado` · `trialing` · **7,0000 dias** ✅ |
| chamada repetida (2×) | `ja_existia` · **1 linha** · prazo não esticou ✅ |
| D1 conta de quando? | da **conclusão** — 29 s depois do login ✅ |
| cadastro incompleto novo em D6/D7? | **invisível** — sem linha, `runComercial` não o enxerga ✅ |

**REGRESSÃO, sobre as 237 famílias que já existiam:** nenhuma teve status ou
prazo alterado · 2 assinantes ativas seguem ativas · 226 vencidas seguem sem
acesso (TrialGate) · perfis 141→141 e mensagens 6.840→6.840 (crianças e linhas
de assinatura variaram só pelas contas QA, apagadas no fim).

⚠️ **O QUE ESTA BAIXA NÃO COBRE.** A correção vale **daqui para a frente**. As
contas criadas antes da 0082 continuam com o teste consumido — e são elas o
resíduo abaixo.

**RESÍDUO ABERTO — as 96 contas do modelo antigo.**

MEDI em 27/08, sobre as 237 contas:

| grupo | quantas |
|---|---|
| concluíram o onboarding | 126 |
| **incompletas e que NUNCA usaram** | **96** |
| têm acesso hoje (assinante / trial vivo / cortesia) | 13 |
| incompletas **mas que já usaram** de verdade | 2 |

Das 96: **71 nunca fizeram login e 71 nunca confirmaram o e-mail**; 7 têm
WhatsApp, 11 têm criança, 6 têm perfil. Distribuição: 44 em agosto, 44 em
julho, 7 em junho, 1 em maio.

⚠️ "Já usou" foi medido por **quatro sinais**, não por um: mensagem recebida
(`ayla_messages` inbound), registro no diário, plano gerado ou check-in. Uma
conta só entra em "nunca usou" se **nenhum** dos quatro existir.

**REGRA COMERCIAL DECIDIDA (não implementada):** conta do modelo pré-0082 que
não concluiu o onboarding e não chegou a usar a Kolo **poderá iniciar seu
primeiro teste efetivo de 7 dias quando voltar e concluir o onboarding**. Não
se concede teste novo a quem efetivamente já usou.

**NÃO INICIAR ESSES TESTES AGORA.** A próxima missão mede, propõe a regra
técnica e só então implementa.

### PEND-117
**Stack Supabase: CPU anormal e seis serviços ausentes**
Bloco: **H · Governança** · Prioridade: **P1 ALTA**
STATUS: **MEDIDA — CAUSA DESCONHECIDA** · Aberta em: 2026-08-20

> Não afeta o produto hoje. Afeta a capacidade de operar o banco — e convive
> com a PEND-092 (backup só no mesmo disco), que é o que torna isto grave.

- **FATOS MEDIDOS (20/08/2026):**
  - `https://studio-supabase.4oydba.easypanel.host` devolve **404** do proxy do
    Easypanel — o hostname não roteia para serviço nenhum;
  - `GET /pg/*` (postgres-meta, pelo gateway) devolve **500**;
  - não aparecem entre os containers ativos: `meta`, `studio`, `analytics`,
    `realtime`, `supavisor`, `functions`;
  - leitura de CPU do serviço: **828%** por volta das 13h e **1291,6%** mais
    tarde no mesmo dia.
- **O QUE ESTÁ SAUDÁVEL, e também é fato:** `/auth/v1/health` 200,
  `/rest/v1/` 200, `/storage/v1/bucket` 200, e o dado cresce em tempo real
  (225 famílias, 6.449 mensagens às 14:39 UTC). O container `db` está de pé, e
  o ID observado não mudou numa janela de cerca de uma hora — o que é evidência
  **contra** recriação frequente.
- **⚠️ HIPÓTESE NÃO PROVADA, registrada como hipótese:** a combinação de CPU
  alta com serviços ausentes *sugere* processo em laço, mas **não há prova de
  laço de restart**, e isso não pode ser registrado como causa. A causa da CPU
  é **NÃO SEI**.
- **CONSEQUÊNCIA PRÁTICA JÁ SENTIDA:** sem Studio e sem `postgres-meta`, toda
  migração passou a depender do terminal do container. Ver PEND-119.
- **PRÓXIMO PASSO:** mapear, por leitura, quais containers o compose define e
  quais não subiram, e de qual processo vem a CPU. **Reiniciar é a ação de
  maior risco neste stack e não deve ser o primeiro passo** — um redeploy já
  zerou este banco em 08/06/2026.
- **CRITÉRIO DE CONCLUSÃO:** causa da CPU identificada com evidência, e decisão
  escrita sobre os seis serviços (subir, remover do compose, ou aceitar
  ausentes com motivo).


**MEDIÇÃO DE 26/08/2026, 21h UTC — a lentidão chegou à web, e agora a causa
tem recorte.** Sérgio relatou "a Kolo está muito lenta, a web inclusive".

⚠️ O que as medições anteriores NÃO conseguiam separar era **rede × host** —
por isso o registro de 20/08 fechou em "parte é rede, inconclusivo". Três
medições novas separam.

- **PROVEI POR EXECUÇÃO · não é a rede.** A MESMA consulta, por dois caminhos
  de rede completamente diferentes, dá o mesmo número:
  · de dentro da Vercel (`/api/health`, `db.latency_ms`): **686 · 735 · 769 ·
    895 · 1.087 · 2.342 ms**;
  · da máquina do agente, no Brasil, com conexão já quente:
    **903 · 991 · 1.109 · 1.287 · 1.811 ms**.
  Duas rotas distintas convergindo no mesmo patamar excluem a rede. É o host.
- **PROVEI POR EXECUÇÃO · não é o banco, é a máquina.** `GET
  /storage/v1/version` devolve uma **string fixa e não toca em Postgres**:
  **5.837 ms**. Nenhuma consulta, nenhum índice, nenhum volume de dado explica
  isso. É contenção de CPU/IO no container.
- **PROVEI POR EXECUÇÃO · não é fila nem pool de conexão.** Sequencial (uma por
  vez): 1,47 · 3,01 · 1,47 s. Oito simultâneas: 1,77 a 2,81 s. Concorrência
  8× **quase não degrada** — logo não há enfileiramento por falta de conexão.
  O custo é um **piso fixo por requisição**, pago mesmo por quem não faz
  trabalho nenhum.
- **PROVEI POR EXECUÇÃO · a Vercel e o Next estão saudáveis.** Páginas públicas
  que não tocam o banco: `/` 474 ms · `/precos` 347 ms · `/login` 312 ms ·
  `/ajuda` 363 ms. Rápidas. Só fica lento o que depende do Supabase.
- **VI NO CÓDIGO · por que a web parece pior que o WhatsApp.** `/painel` gasta
  **quatro ondas sequenciais** de ida ao banco: `loadFamilyContext()` → consulta
  de `membros` → `Promise.all` de 8 consultas → `Promise.all` de 6 consultas
  (`(app)/painel/page.tsx:169,179,196,287`). Com piso de ~900 ms por onda, a
  Home custa **~3,6 s antes de renderizar** — e o piso não é culpa do código.
  ⚠️ VI NO CÓDIGO que a onda 4 usa **somente `familyId`**; ela não depende de
  nada da onda 3. As duas podem virar uma só.

**CAUSA RAIZ (agora com recorte, ainda sem prova de qual processo):** a VPS que
hospeda o Supabase self-hosted está **sem CPU disponível**. Casa com os 828% e
1.291% de CPU medidos em 20/08 e com os seis serviços que não sobem.
**NÃO SEI** ainda *qual* processo consome — isso continua exigindo shell no
host. Suspeitos por serem os notórios do stack e não serem usados pela Kolo:
`analytics` (Logflare), `vector`, `realtime`, `imgproxy`, `studio`.

**⚠️ RISCO QUE MANDA NA ORDEM DAS AÇÕES:** um redeploy deste stack **já zerou
este banco em 08/06/2026** (PEND-092: backup ainda no mesmo disco). Portanto,
antes de qualquer `docker` que pare ou recrie container: **backup verificado
fora do host**. Diagnóstico (`docker stats`, `uptime`, `free -h`, `df -h`) é
leitura e é seguro; parar container não é.

Prioridade elevada a **P0**: deixou de ser só "dificuldade de operar o banco" e
passou a ser experiência da família em toda tela autenticada.

**PAUSADA EM 28/08/2026, por decisão de produto.**

Não fazer agora: restart do Docker, alteração de rede, remoção do cron ou do
`reconnect-n8n-supabase.sh`, redeploy, ou qualquer mudança de produção. A
próxima etapa exige shell no host e conversa com Sérgio antes.

**O que fica registrado, com o rótulo certo:**
- **EXPLICADO** — a degradação **na janela medida**, por steal de 91,59%
  durante a limitação da Hostinger;
- **NÃO SEI** — por que `dockerd` chegou a ~346%, e se ele foi **causa** do
  gatilho dos 180 minutos ou **consequência** do estado do host;
- **HIPÓTESE A TESTAR, não conclusão** — atividade anormal de reconciliação de
  rede/Swarm relacionada ao `reconnect-n8n-supabase.sh`;
- **ENCERRADO À PARTE** — o polling de recuperação de Plano/Rotina foi removido
  (`0cc2d68`) e **não deve ser tratado como causa desta pendência**.

⚠️ A infraestrutura está funcional o suficiente para esta questão esperar. O
risco desta pendência não é o produto parar; é ela consumir de novo o tempo que
pertence à inteligência da Ayla.

**BAIXA PARCIAL — carga da aplicação eliminada, 27/08/2026 (`0cc2d68`).**

O cron `recuperacao_plano_3min` rodava de cinco em cinco minutos varrendo
`planos` e `rotinas`: **288 execuções e 576 consultas ociosas por dia**. MEDI o
retorno: **0 mensagens de `recuperacao_plano` em todo o histórico** e **1 de
`recuperacao_rotina`**, contra 161 artefatos criados em 30 dias.

Removido e validado em produção: endpoint devolve **400 `tipo inválido`** ·
13 → 12 crons · 0 mensagens de recuperação desde o deploy · 0 eventos de erro ·
`plano_seguimento` intacto (disparei e processou 2 famílias) · o magic link da
rotina abre em `gerando` **e** em `pronto`, provado com o mesmo token.

⚠️ **ISTO NÃO É A CAUSA DA PEND-117, e não deve ser lido como tal.** Era carga
legítima desnecessária da aplicação, e sai porque não se justificava sozinha.
A CPU do `dockerd` continua sem explicação.

**O QUE A HOSTINGER CONFIRMOU (27/08) — e muda o entendimento:**

- a VPS sustentou CPU alta por **mais de 180 minutos**, e a política deles
  **reduz a capacidade em 25% por hora** quando isso acontece;
- a VPS chegou a **~20% da capacidade**;
- a limitação foi **removida temporariamente** para troubleshooting;
- na telemetria deles, `dockerd` chegou a **~109%**.

**MEDIDO NA VPS, antes da remoção da limitação (60 min):** 4 vCPUs · **steal
médio 91,59%** (p95 93,92%) · idle 3,49% · PSI CPU avg10 **72,41** · load1 8,01
· `select 1` com conexão nova: mediana **506 ms**, máx 1.896 ms · 60/60 consultas
OK · sem pressão de memória ou disco.

⚠️ **O STEAL DE 91,59% EXPLICA A LENTIDÃO DAQUELA JANELA — e só dela.** O piso
de ~900 ms por consulta que eu media de fora não era o Postgres nem a rede: era
a VPS recebendo **8% da CPU que deveria ter**.

⚠️ **CORREÇÃO DE UMA AFIRMAÇÃO MINHA (Sérgio, 28/08).** Eu havia escrito que
isto "explica a PEND-117 inteira". **Não explica.** Explica muito bem a
degradação **no período medido, sob a limitação da Hostinger**. Não prova que
toda a degradação histórica do banco teve a mesma causa — as medições de 20/08
(CPU 828–1.291%, três serviços em 5xx) são anteriores e podem ter outra
origem. Correlacionar uma janela com o histórico inteiro é o tipo de salto que
este documento existe para impedir.

**Depois da remoção:** steal caiu para **~8,75%**, load1 para ~5,13, nenhum
container individual alto, nenhum restart loop. **MAS `dockerd` permaneceu em
346% · 325% · 150%** em leituras consecutivas.

**A PERGUNTA QUE RESTA, e é outra:** por que o `dockerd` consome tanto **sem
consumo correspondente dentro dos containers**? ⚠️ Em 4 vCPUs, **346% é 86,5%
da capacidade total do host** — sozinho, isso basta para sustentar CPU alta por
180 minutos e disparar a limitação de novo.

**NÃO SEI.** Investigar exige shell no host, que o agente não tem: a chave
`kolo_diag_ed25519` segue não autorizada em `82.29.56.121`.

**26/08/2026, 23h — ELIMINADA a hipótese de que a carga é nossa.**

Sérgio leu no painel do Easypanel: **CPU 567,2% e 1,9 GB** no stack `supabase`.
Isso é consumo sustentado. A pergunta que segue é: vem do trabalho que a Kolo
manda, ou de dentro do stack?

- **MEDI · o volume que a Kolo gera em 24 h:**
  | tabela | escritas em 24 h | hora de pico |
  |---|---|---|
  | `ayla_messages` | 46 | 01h, com 15 |
  | `eventos_app` | 12 | 18h, com 7 |
  | `user_events` | 31 | 21h, com 20 |
  | `ayla_send_log` | 26 | 11h, com 10 |
  **~115 escritas no dia inteiro.** Nenhuma rajada, nenhum laço.
- **CONCLUSÃO:** um Postgres que recebe ~115 escritas por dia **não justifica
  567% de CPU**. A carga não é da aplicação. Sobra o interior do stack.
- **A hipótese que mais casa com o quadro** — e que continua **NÃO PROVADA** —
  é serviço em laço de crash/restart: `realtime` (503), `pg-meta` (500) e
  `functions` (500) estão fora do ar há dias, e container que morre e sobe em
  loop queima CPU continuamente sem gerar trabalho útil nenhum. **A seção 5 do
  bloco de diagnóstico (`RestartCount`) é o que confirma ou derruba isso** — um
  `RestartCount` alto com `StartedAt` recente fecha o caso.
- **NÃO CONSIGO PROVAR DAQUI.** `pg_stat_activity` não é alcançável por
  PostgREST (não está no schema exposto) e não existe RPC de SQL arbitrário —
  o que, aliás, está **certo** do ponto de vista de segurança. E o agente não
  tem chave SSH autorizada em `82.29.56.121`: a única chave local
  (`flowvendas_ed25519`) recebe `Permission denied (publickey,password)`, e
  autenticação por senha exige terminal interativo.
- ⚠️ **O console do Easypanel NÃO serve para este diagnóstico:** ele abre um
  shell **dentro de um container** (`/n8n_supabase-auth-1`), onde não existem
  `docker`, `dmesg`, `vmstat` nem visão de CPU/disco do host. O diagnóstico
  precisa de **SSH no host**.

**⚠️ CORREÇÃO DA MEDIÇÃO ACIMA — 26/08/2026, 22h UTC.** O registro anterior
desta mesma noite afirmou *"piso de ~900 ms em TODA consulta"* e estimou
*"~3,6 s antes de renderizar"* no `/painel`. **As duas afirmações estavam
erradas, e a correção vem de medição.**

- **O erro de leitura.** `/api/health` cria um cliente Supabase **novo** e
  cronometra a **primeira** consulta dele (`route.ts:123-130`). O número que
  ele publica inclui, portanto, DNS + TCP + TLS + boot do lambda — não é custo
  por consulta. Eu li como se fosse.
- **MEDI · quanto custa, de fato, TODO o banco de uma página.** Mesma Vercel,
  mesma sessão, n=15 cada, com cache desligado (`X-Vercel-Cache: MISS`,
  `no-store` — conferido no header):
  | página | consultas | p50 | p90 |
  |---|---|---|---|
  | `/login` (sem banco) | 0 | **0,351 s** | 0,791 s |
  | `/painel` (com banco) | 14 | **0,556 s** | 0,993 s |
  **A diferença é ~205 ms — e esse é o custo INTEIRO das 14 consultas**, não de
  uma. Consulta seguinte na conexão já quente é barata; quem custa é a
  primeira.
- **MEDI · o que a família sente ao apertar o menu não é o banco, é cold
  start.** Primeira abertura × segunda × terceira, em páginas paradas há ~20
  min: `historias` 0,64 → 0,37 → 0,44 · `apoio` 0,80 → 0,50 → 0,45 ·
  `dashboards` 1,00 → 0,54 → 0,79 · `galeria` 0,97 → 0,62 → 0,67. A primeira
  paga 200–400 ms a mais, sistematicamente. Com 236 famílias e pouco tráfego,
  **a família quase sempre pega o lambda frio.**
- **MEDI · a fusão de ondas do `/painel` não produziu ganho distinguível.**
  Antes (6 ondas, `bd3fee4`): p50 0,612 s · p90 1,149 s. Depois (5 ondas,
  `5696e06`): p50 0,706 s · p90 0,851 s. n=12 cada. p50 piorou 94 ms, p90
  melhorou 298 ms: **está dentro do ruído.** A alteração fica (é correta e sem
  risco), mas **não é a alavanca**, e o registro honesto é "ganho não medido".

**O QUE CONTINUA VERDADEIRO, e é o que mantém esta pendência em pé:**

- `GET /storage/v1/version` — string fixa, sem Postgres — em **5.837 ms**.
  Nenhum cold start de lambda explica isso; é o host.
- Três de seis serviços do stack em 5xx (realtime 503, pg-meta 500,
  functions 500).
- CPU de 828% e 1.291% medida em 20/08.
- Cinco `ayla_pdf_plano_falha` com *"The connection to the database timed out"*.

**FORMULAÇÃO CORRETA DA CAUSA, hoje:** *host/stack Supabase apresenta
degradação severa — endpoint sem Postgres em ~5,8 s, três serviços em 5xx,
histórico de CPU 828–1.291%. Saturação de recurso do host é a hipótese
principal; **processo/serviço causador NÃO PROVADO** e depende de diagnóstico
por shell.*

**E ONDE ISSO DÓI DE VERDADE — revisão de impacto.** Não é a tela da família
(~205 ms). Dói em quem faz **muitas idas sequenciais por operação**: a Ayla
(um turno encadeia perfil, histórico, BPs, documentos), os crons, a geração de
PDF (que já falhou por timeout) e o Admin. É lá que a remedição deve ocorrer
depois que o host for corrigido.

**PARTE 4 · o que a Kolo usa, PROVADO POR CÓDIGO (não por nome do serviço):**
| serviço | a aplicação usa? | evidência |
|---|---|---|
| auth (GoTrue) | **SIM** | 62 arquivos |
| rest/PostgREST | **SIM** | onipresente |
| storage | **SIM** | 10 arquivos com `.storage.from(` |
| rpc/postgres | **SIM** | 6 arquivos, inclui `current_family_account_id` do RLS |
| realtime | **NÃO** | 0 `.channel(` / `postgres_changes`; o único `unsubscribe()` é do `onAuthStateChange`, que é auth |
| imgproxy | **NÃO** | 0 ocorrências |
| edge functions | **NÃO** | 0 `functions.invoke` |
⚠️ Isto prova apenas que **a aplicação** não os chama. Se o **próprio stack**
Supabase depende deles internamente: **NÃO SEI** — e por isso nada será
desligado sem `docker stats` + backup externo verificado.

**MEDIÇÃO DE 26/08/2026 — o que o agente alcança sem acesso ao host.**

- **PROVEI POR EXECUÇÃO · três de seis serviços respondem 5xx:**
  | serviço | HTTP | tempo |
  |---|---|---|
  | auth (GoTrue) | 200 | **2.292 ms** |
  | storage | 200 | **2.972 ms** |
  | realtime | **503** | 4.603 ms |
  | pg-meta | **500** | 3.987 ms |
  | functions | **500** | 2.613 ms |
  | rest (raiz) | timeout 8 s | — (as queries em si respondem; a raiz pode não ser endpoint válido — inconclusivo) |
  Um *health check* levar 2 a 3 segundos já é o sintoma: não é a consulta que
  está pesada, é o host.
- **PROVEI POR EXECUÇÃO · o piso de qualquer consulta.** `select id from
  family_accounts where id = <pk>` → **p50 1.395 ms**, mín 499, máx 1.771 em
  cinco execuções. Uma busca por chave primária devolvendo uma linha.
  ⚠️ Medido da máquina do agente: parte é rede. A VARIÂNCIA (3,5× na mesma
  query) é que aponta para o servidor.
- **MEDI · a janela que o Sérgio pediu (19–21/08) tem rastro direto:** cinco
  eventos `ayla_pdf_plano_falha` com a mensagem literal *"The connection to the
  database timed out"* — 20/08 12:13, 20/08 19:28, 21/08 12:37, 21/08 18:15,
  21/08 18:43. Antes de 20/08, nenhum.
- **MEDI · NÃO é volume de dado.** Entre 19 e 26/08: `ayla_messages` +546,
  `api_calls` +947, `diarios` +39, **`boas_praticas` +0** (381 antes e depois).
  Nada aqui explica uma degradação de 16×.
- **O CUSTO NO PRODUTO, MEDIDO** (270 turnos, telemetria da Ayla): o bloco
  paralelo de consultas do turno foi de **561 ms (19/08) para 9.020 ms (26/08)**
  — p50 por dia. No mesmo período o tempo de modelo ficou estável (4,2–5,3 s).
  A lentidão que as famílias sentem hoje vem daqui, não do modelo.
- **NÃO SEI a causa**, e não atribuo: CPU, memória, I/O de disco, pool de
  conexões, locks e o que mudou no host entre 19 e 21/08 exigem shell no
  Easypanel, que o agente não tem.
- **PRÓXIMO PASSO (precisa de humano com acesso ao host):** `docker stats` /
  uso de CPU e memória do stack; por que `realtime`, `pg-meta` e `functions`
  devolvem 5xx; `pg_stat_activity` (conexões e locks); espaço e I/O do volume do
  PGDATA; e o que foi alterado/reimplantado entre 19 e 21/08.
- **⚠️ ISTO BLOQUEIA A FRENTE DE LATÊNCIA.** Os quick wins de código já feitos
  (repertório em duas fases, −42%; instrumentação honesta) valem, mas atacam
  centenas de ms. O host custa **segundos**.
---

### PEND-118
**`DUNNING_DELETE_ENABLED` não existe — a exclusão prometida não executa**
Bloco: **G · Comercial** · Prioridade: **P1 ALTA**
STATUS: **CORREÇÃO LOCAL PREPARADA · NÃO PUBLICADA · NÃO ATIVADA** · Aberta em: 2026-08-20

> A Kolo promete a uma mãe, na tela, que os dados dela serão apagados num
> prazo — e o mecanismo que apagaria está desligado. Ninguém foi prejudicado;
> a promessa é que não é verdadeira.

- **PROVEI EM PRODUÇÃO (20/08/2026):** a variável **não existe** na Vercel,
  conferida nas abas Project e Shared do projeto `kolo-familia-web`. Logo
  `process.env.DUNNING_DELETE_ENABLED === "true"` é falso e
  `/api/cron/exclusao-pagamento` roda em **DRY-RUN** — lista quem seria
  apagado e não apaga.
- **O QUE A TELA PROMETE — VI NO CÓDIGO.** `app/(app)/pagamento-gate.tsx` diz
  que os dados ficam guardados por N dias e que, passado o prazo sem
  regularizar, são apagados definitivamente.
- **POPULAÇÃO AFETADA HOJE: ZERO.** Medido: **0 linhas** em
  `subscription_accesses` com `pagamento_falhou_em` preenchido. O cron nunca
  teve um único candidato desde que existe. Por isso P1 e não P0.
- **NÃO É SÓ LIGAR A VARIÁVEL.** Ligar a exclusão sem revisar as isenções é
  perigoso: o cron pula `cortesia`, mas **não isenta staff** —
  `familiaEhDeStaff` (`lib/auth/acesso.ts`) existe e não é usada em caminho
  destrutivo nenhum.
- **DUAS SAÍDAS, e a escolha é de produto:** ligar a exclusão (com isenção de
  staff antes), **ou** corrigir o texto para o que o sistema de fato faz.
  Prometer e não cumprir é o pior dos três estados.
- **Avanço local em 24/10/2026:** exclusão solicitada durante período pago foi
  separada do cancelamento e passa a ser agendada para o fim do acesso; sem
  período pago, pode ocorrer imediatamente. A rotina de retenção da Black Friday
  apaga não assinantes 30 dias depois do prazo individual. As duas rotinas
  chegam em `dry-run` e exigem flags próprias; `CRON_SECRET` agora falha fechado.
  Falha ao cancelar no Stripe impede a exclusão, evitando cobrança viva sem
  conta. **Não dar baixa:** migração 0097 não aplicada, flags não configuradas,
  isenção de staff ainda precisa de teste explícito, e não houve ensaio destrutivo
  em conta fictícia após backup.
- **CRITÉRIO DE CONCLUSÃO:** tela e comportamento dizendo a mesma coisa, com a
  decisão registrada e — se a exclusão for ligada — isenção de staff coberta
  por teste.

---

### PEND-119
**Aplicar migração é manual, e o PostgREST não recarrega o schema sozinho**
Bloco: **H · Governança** · Prioridade: **P1**
STATUS: **PROVADA — PARCIAL** · Aberta em: 2026-08-20

> Duas dores que pareciam uma. A segunda só apareceu porque a primeira já
> tinha sido paga.

- **DOR 1 — não existe caminho automatizado.** Aplicar a 0079 custou: uma
  sessão de navegador, identificação do container, um dump de segurança e um
  humano colando SQL num terminal. Com 79 migrações no repositório, isso já
  atrasou entregas antes (0038 e 0071–0074 ficaram semanas pendentes por falta
  de caminho, não por falta de decisão). Agravado pela PEND-117: sem Studio,
  sobrou só o terminal do container.
- **DOR 2 — PROVEI EM PRODUÇÃO (20/08):** depois da 0079 aplicada, **toda
  escrita** nas colunas novas falhava com
  `PGRST204 Could not find the 'intervalo' column of 'configuracao_precos' in
  the schema cache`, enquanto **leitura funcionava normalmente**. Isolado por
  três testes num cliente independente do app: ler coluna nova OK · escrever em
  coluna antiga OK · escrever em coluna nova PGRST204.
- **A DIFERENÇA IMPORTA, e foi ela que enganou a investigação:** o PostgREST
  valida o payload de **escrita** contra o cache de schema; a **leitura** passa.
  Quem só confere leitura conclui, errado, que a migração pegou.
- **RESOLVIDO NAQUELA OCASIÃO** com `notify pgrst, 'reload schema';` — mas
  **manualmente**. O event trigger que deveria disparar a recarga sozinho não
  está funcionando neste ambiente, ou não existe.
- **06/12/2026 — RECORRÊNCIA PROVADA NA DEMO E CAUSA CORRIGIDA:** os logs de
  produção isolaram `PGRST204` na etapa `criar_pendente`, antes da Z-API, para
  a coluna `aceite_privacidade_em`. A primeira hipótese de cache antigo estava
  incompleta: a consulta direta a `information_schema.columns` provou **zero
  linhas**, portanto a migração 0103 ainda não havia sido aplicada ao branch
  `main PRODUCTION`; o `notify` anterior tinha sido executado sem a DDL. A
  0103 foi então aplicada no banco principal, terminou com
  `notify pgrst, 'reload schema';` e a validação posterior encontrou as **25
  colunas v2** esperadas. Ainda falta provar o gatilho automático geral ou
  adotar um executor de migrações que sempre aplique DDL + reload na ordem.
- **06/12/2026 — PROVA OPERACIONAL ATUAL NO BANCO PRINCIPAL:** antes de nova
  intervenção foi criado e concluído um snapshot do VPS
  `srv1114501.hstgr.cloud` (criado às 00:39, expiração em 07/12). Consulta
  direta no container `n8n_supabase-db-1` confirmou a 0103 completa: 25/25
  colunas v2, três constraints, quatro índices da demonstração, seis colunas
  de mensagens, tabela de eventos com RLS e bucket privado de 10 MB. Não se
  reaplicou DDL já presente. Foi executado somente
  `notify pgrst, 'reload schema';`; em seguida a API REST de produção aceitou
  `select=aceite_privacidade_em&limit=0` com HTTP 200. Nenhum WhatsApp foi
  enviado. A pendência continua parcial porque o processo ainda depende de
  acesso operacional manual e não há prova do gatilho automático geral.
- **POR QUE VAI REPETIR:** vale para **qualquer** migração futura que adicione
  coluna que o app escreva. O sintoma é traiçoeiro — o app segue de pé, a
  leitura funciona, e só a escrita falha, em silêncio se ninguém tiver
  instrumentado o caminho.
- **09/12/2026 — INVENTÁRIO COMPLETO E NOVA RECORRÊNCIA:** produção não possui
  ledger das migrações da aplicação; apenas os controles internos de `auth` e
  `storage`. Conferência de 98 arquivos por objetos reais encontrou 0084 e
  0086 ausentes mesmo com 0088–0103 presentes. A 0104 voltou a exigir snapshot,
  terminal e aplicação manual. Foi proposta, mas não aplicada, uma tabela
  `infra.migrations_aplicadas` com checksum, commit, ambiente e snapshot, mais
  executor transacional com lock, detecção de lacunas e reload do PostgREST.
  A causa permanece aberta: o processo ainda é manual.
- **CRITÉRIO DE CONCLUSÃO:** ou o event trigger de reload funcionando e provado
  com uma migração de teste, ou o `notify` incorporado a um procedimento escrito
  de aplicação — e o procedimento existindo por escrito.

---

### PEND-120
**`.env.local` de desenvolvimento aponta para preços que não valem mais**
Bloco: **H · Governança** · Prioridade: **P3**
STATUS: **ABERTA** · Aberta em: 2026-08-20

- **O QUE ESTÁ ERRADO — VI NO CÓDIGO:** `STRIPE_PRICE_ID_MENSAL` local aponta
  para `price_1T53jc…` (**R$ 53,00**, agora arquivado no Stripe) e
  `STRIPE_PRICE_ID_ANUAL` para `price_1T53lh…`, que **não existe** na conta.
- **RISCO REAL, e não é cosmético:** qualquer teste local de checkout exercita
  o preço errado e devolve confiança falsa. Foi por conferir a API antes de
  confiar no env que o defeito do anual não passou batido.
- **NÃO AFETA PRODUÇÃO.** As variáveis da Vercel são outras, estão marcadas
  como Sensitive e foram provadas corretas pelo `/api/health`.
- **CRITÉRIO DE CONCLUSÃO:** os dois IDs locais iguais aos de produção, e o
  `/api/health` local mostrando `ok: true` nos dois planos.

---

### PEND-121
**Migração 0076 espera o branch do Plano Kolo**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **AGUARDANDO BRANCH** · Aberta em: 2026-08-20

- **FATO:** `0076_plano_versionamento.sql` **não existe na `main`** — vive em
  `feat/plano-kolo-estrutura` (e em dois backups). A numeração da `main` pula
  de propósito: 0075 → 0077 → 0078 → 0079.
- **Não é buraco no schema.** Conferido por leitura em 20/08: 0071, 0072, 0073,
  0074, 0075, 0077, 0078 e 0079 estão aplicadas em produção. A 0076 **não deve**
  estar — o código que depende dela também não está no ar.
- **O que lembrar quando o branch entrar:** ela será aplicada **depois** da
  0079, fora da ordem numérica. Não é problema para o Postgres (são
  independentes), mas confunde quem auditar o histórico depois.
- **⚠️ O número 0076 está RESERVADO, não vago.** Nenhuma frente nova pode
  reaproveitá-lo.
- **CRITÉRIO DE CONCLUSÃO:** 0076 aplicada e provada em produção, ou o branch
  cancelado e o número liberado por escrito.

---

### PEND-122
**Termos e Privacidade não descrevem a política real de cancelamento e retenção**
Bloco: **F · Limites** · Prioridade: **P1**
STATUS: **REDAÇÃO E FLUXOS PREPARADOS LOCALMENTE · VALIDAÇÃO JURÍDICA/PRODUÇÃO PENDENTE** · Aberta em: 2026-08-20

- **O QUE OS DOCUMENTOS DIZEM HOJE — VI NO CÓDIGO.** Termos §7
  (`app/(public)/termos/page.tsx`) diz apenas que o usuário poderá solicitar o
  encerramento pelos canais oficiais. Privacidade §7 diz que a exclusão pode
  ser solicitada e ocorrerá conforme exigências legais aplicáveis.
- **O QUE O PRODUTO FAZ:** cancelar pela tela **apaga a conta e todos os
  registros da criança, imediatamente e sem volta** (`excluirContaAction`,
  reusada pelo card de cancelamento). Nenhum dos dois documentos avisa isso.
- **E O QUE ESTÁ SENDO DECIDIDO:** a política nova (cancelar vale até o fim do
  período pago, 7 dias de guarda em qualquer situação) muda de novo o que
  precisa estar escrito — inclusive o **prazo de retenção**, que é o dado que a
  lei espera encontrar na Política de Privacidade.
- **⚠️ DEPENDE:** só revisar **depois** que a política de cancelamento e
  retenção estiver fechada e implementada. Revisar antes gera um segundo
  documento desatualizado.
- **Cuidado registrado:** se a tela disser que os dados são apagados numa data
  e o sistema guardar mais 7 dias, é a Privacidade que precisa declarar o prazo
  real.
- **Avanço local em 24/10/2026:** Termos, Privacidade, Cookies e Regulamento da
  Black Friday foram alinhados às decisões V2 conhecidas; razão social, CNPJ,
  endereço e suporte foram preenchidos. Cancelar assinatura foi separado de
  excluir conta; aceite de Termos/Privacidade ganhou versão e histórico; o
  marketing ganhou escolha opcional positiva e revogável; cookies ficaram em
  aceitar ou rejeitar os não essenciais. A integração usa APIs comerciais de
  Anthropic e OpenAI, cujas políticas oficiais declaram não treinar por padrão,
  mas ainda falta comprovar que as contas da Kolo não aderiram a compartilhamento
  opcional, revisar DPA/contratos e validar fornecedores/backup. Nada publicado.
- **Gate de compatibilidade provado em 27/10/2026:** o PR #149 não pode ser
  publicado inteiro antes da migração 0097 como se fosse apenas código inerte.
  `/api/me/aceitar-termos` chama a RPC `registrar_meus_aceites_kolo`; a tela de
  Configurações lê e altera `marketing_consentido_em`; e o fluxo de exclusão
  agendada grava `exclusao_conta_solicitacoes`. Esses objetos só nascem na 0097.
  Sem ela, o novo aceite retorna erro e configurações/exclusão podem falhar.
  A prova automática do commit `dee8638` ficou verde, mas não elimina essa
  dependência de banco. Merge, migração e deploy precisam ser uma sequência
  coordenada após o gate da PEND-092.
- **CRITÉRIO DE CONCLUSÃO:** Termos e Privacidade descrevendo cancelamento, fim
  do período pago, exclusão, retenção após trial, retenção após falha de
  pagamento e os registros técnicos que permanecem.

---

### PEND-123
**Assinatura anômala: `active` com `cancel_at_period_end` e período vencido**
Bloco: **G · Comercial** · Prioridade: **P2**
STATUS: **MEDIDA — NÃO DIAGNOSTICADA** · Aberta em: 2026-08-20

- **MEDIDO EM PRODUÇÃO (20/08), leitura pura:** uma linha em
  `subscription_accesses` com `status = 'active'`,
  `cancel_at_period_end = true` e `current_period_end = 2026-06-26` — vencido
  há quase dois meses e ainda ativo. Família `a376ba52-…`.
- **POR QUE IMPORTA:** ao fim do período, o Stripe deveria ter enviado
  `customer.subscription.deleted` e o webhook deveria ter rebaixado para
  `canceled`. Ou o evento não chegou, ou chegou e não foi processado, ou o
  cancelamento agendado foi revertido no Stripe sem a Kolo saber.
- **⚠️ NÃO DIAGNOSTICAR POR SUPOSIÇÃO.** As três hipóteses acima têm correções
  diferentes, e uma delas (webhook perdido) é da mesma família do incidente
  Rochelle. Conferir contra a API do Stripe **antes** de concluir qualquer
  coisa.
- **Relação:** se for webhook perdido, encosta em PEND-002 e no reconciliador.
- **CRITÉRIO DE CONCLUSÃO:** saber por que a linha está assim, com evidência do
  lado do Stripe, e decidir se revela falha de sincronização que afeta outras
  famílias.

---

### PEND-124
**`configuracao_geral` não existe em produção — migração 0068 nunca aplicada**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **MEDIDA — IMPACTO NÃO PROVADO** · Aberta em: 2026-08-20

> Descoberta de raspão, procurando o número do suporte. Não corrigir sem antes
> provar o impacto e a relação com a tela do Admin.

- **PROVEI EM PRODUÇÃO (20/08):** uma leitura em `configuracao_geral` devolve
  `relation "public.configuracao_geral" does not exist`. A migração
  `0068_configuracao_geral.sql` está no repositório e **nunca foi aplicada**.
- **O que a 0068 criaria:** a tabela e o seed da chave `ayla_whatsapp` com
  `5511963197032` — o número da própria Ayla, usado no botão "falar com a Ayla"
  no fim do cadastro.
- **CONSEQUÊNCIA APARENTE — INFERI, não provei:** `salvarWhatsappAyla`
  (`app/admin/ayla/numero-actions.ts`) grava via `gravarConfig`, e
  `whatsappDaAyla` lê via `lerConfig`. Sem a tabela, a tela do Admin que troca o
  número da Ayla provavelmente não funciona, e a leitura cai no `null` do
  próprio helper. **Não exercitei a tela** — e por isso o estado é "medida", não
  "diagnosticada".
- **NÃO SEI:** se algum caminho de produção depende hoje de `whatsappDaAyla` e
  está degradado em silêncio, ou se existe fallback em outro lugar.
- **NÃO É O NÚMERO DO SUPORTE.** O contato humano — (11) 94037-7337 — foi
  centralizado em `lib/billing/fatos-comerciais.ts` e não depende desta tabela.
  Os dois números não se confundem: um é o robô, o outro é gente.
- **Relação:** encosta em PEND-119 (não existe caminho automatizado para
  migração) — é mais um caso de migração que ficou para trás sem ninguém ver.
- **PRÓXIMO PASSO:** exercitar a tela do Admin e mapear quem chama
  `whatsappDaAyla` antes de decidir entre aplicar a 0068 ou remover o código
  que a pressupõe.
- **CRITÉRIO DE CONCLUSÃO:** ou a tabela existindo e a tela do Admin provada
  funcionando, ou a decisão escrita de aposentar o mecanismo.

---

### PEND-125
**31% dos cadastros nunca confirmam o e-mail e nunca entram**
Bloco: **G · Comercial** · Prioridade: **P0**
STATUS: **MEDIDA — CAUSA NÃO ISOLADA** · Aberta em: 2026-08-21

> O maior buraco do funil da Kolo. Maior que a jornada D0–D7, maior que a
> exclusão automática. Não é sobre Trial: é sobre **chegada**.

- **MEDIDO EM PRODUÇÃO (20/08/2026):** de 227 cadastros, **71 (31%) nunca
  confirmaram o e-mail e nunca fizeram login uma vez sequer**. Todos por
  cadastro com e-mail; os 8 do Google confirmam sozinhos.
- **PIORANDO:** 26% em julho → **38% em agosto**.
- **TRÊS CAUSAS DESCARTADAS COM DADO:**
  1. *não é falta de envio* — `confirmation_sent_at` preenchido em **71 de 71**;
  2. *não é provedor bloqueando* — gmail 30%, hotmail 29%, yahoo 40%: uniforme.
     Se o Brevo estivesse queimado no Gmail, ele destoaria dos 176 cadastros;
  3. *não é UX* — o `/signup` já tem campo de código, botão de reenviar e aviso
     de spam.
- **CONTRA-FATO FORTE:** quem confirma, confirma em **60 segundos** (mediana;
  p90 = 204s; 145 de 156 em menos de 5 min). O caminho funciona, e rápido, para
  69%.
- **NÃO SEI** se o e-mail chega. **BLOQUEIO OPERACIONAL:** o app não fala com o
  Brevo — não há credencial dele no `.env.local`. O SMTP vive dentro do GoTrue.
  Bounces, entregas, aberturas e spam reports só existem no painel do Brevo.
- **O QUE MUDA A ARQUITETURA — PROVEI POR EXECUÇÃO (21/08):** o link do
  WhatsApp (`generateLink` + `verifyOtp`) **funciona para usuário não
  confirmado e confirma o e-mail de passagem**. Testado com usuário de QA
  criado e apagado: login por senha bloqueado ("Email not confirmed"), link
  funciona, `email_confirmed_at` preenchido depois. Ou seja: verificar o
  WhatsApp destrava o e-mail sozinho.
- **PRÓXIMO PASSO:** ler os logs de entrega do Brevo. É o único caminho que
  separa "não chegou" de "chegou e ela não abriu" — e as duas têm correções
  opostas.
- **CRITÉRIO DE CONCLUSÃO:** saber por que 31% não confirmam, com evidência de
  entrega, e a taxa caindo de forma medida.

---

### PEND-126
**A jornada D0–D7 do Trial não acontece: 2 dias de 8, e 94% nunca são contactadas**
Bloco: **A · Condução** · Prioridade: **P0**
STATUS: **CANCELADA — TRIAL NÃO EXISTE MAIS** · Aberta em: 2026-08-21

> Decisão definitiva em 10/12/2026: não se corrige cobertura de uma jornada
> descontinuada. O cron comercial foi desligado e o R10 denuncia reabertura.

> Documento ativo ≠ jornada funcionando. O `trial` v4 está publicado e correto;
> ele simplesmente não alcança quase ninguém.

- **VI NO CÓDIGO:** o cron `?tipo=comercial` chama `sendTrial(familyId,
  diasRestantes: 3 | 0)` — a assinatura é literal. Cobre **dois** dias, e nem
  são dias da jornada: são dias *restantes*. Traduzindo para o documento, **D4
  e D7**. **D0, D1, D2, D3, D5 e D6 não têm gatilho proativo nenhum.**
- O bloco `<jornada>` D0–D7 existe e está certo, mas é injetado **só no caminho
  reativo** — quem não escreve nunca encontra a jornada.
- **MEDIDO EM PRODUÇÃO (20/08):**
  - 198 famílias terminaram o teste; **11 receberam algum aviso (5,6%)**;
    **187 não receberam nada (94,4%)**;
  - últimos 30 dias: 138 terminaram, 80 alcançáveis, **9 avisadas**;
  - só existem 2 tipos proativos de trial na história: `trial_d0` (10) e
    `trial_d3` (7).
- **DUAS CAUSAS, dos 71 alcançáveis não avisados:**
  1. **31 tiveram outra proativa no mesmo dia.** A cadência não é "uma por
     dia": é **uma por janela de 3h** (`JANELA_CADENCIA_MS`). O cron comercial
     roda às 15h UTC, **em cima** de uma das quatro passadas da rotina
     (11,15,18,22). O aviso de fim de teste perde para a rotina.
  2. **40 não tiveram mensagem nenhuma** naquele dia. **NÃO SEI por quê** — e
     não é descobrível: `ayla_proativo_log` existe e tem **zero linhas**. Nada
     registra tentativa.
- **O CRON RODA — PROVEI EM PRODUÇÃO:** 17 disparos datados, todos entre 15:00
  e 15:03 UTC. O mecanismo executa; ele só alcança pouca gente.
- **A INFRAESTRUTURA QUE FALTA JÁ EXISTE:** `ayla_preferences` tem
  `horario_preferido_inicio/fim`, e `runRotina` já filtra por
  `horaLocalHHMM` dentro da janela da família. Medido: as 4 passadas cobrem
  **todas** as janelas configuradas (0 famílias fora). O Trial é o único que
  ignora esse mecanismo.
- **CORREÇÃO PROPOSTA, sem motor novo:** o Trial passa a **entrar na varredura
  da rotina** — mesmo cron, mesmo filtro de horário — e ganha dela nos dias em
  que a jornada tem intenção. O cron comercial é aposentado. Observabilidade em
  `eventos_app`: família → dia → avaliada → enviou/não → motivo → versão do
  documento.
- **⚠️ BLOQUEIA A EXCLUSÃO AUTOMÁTICA (PEND-118).** Apagar dados ao fim de um
  teste que 94% nunca soube que existia é indefensável.
- **Black Friday 2026 não fecha esta ficha:** o código local aumenta a duração
  elegível para 15 dias e registra participação/conversão, mas não cria sozinho
  a experiência útil D0–D15 nem prova que a Ayla entregou valor. Antes de ligar
  retenção destrutiva, a jornada e a exportação precisam de QA isolado; flags de
  exclusão permanecem desligadas.
- **Tour do painel reaparece — evidência em produção de 26/10/2026:** ao abrir
  `https://kolo-familia-web.vercel.app/painel`, sem o parâmetro de prévia
  `?tour=1`, o passo “1 de 6 · Home” foi exibido novamente. A leitura do código
  confirmou que o aceite fica somente no `localStorage` do navegador, na chave
  `kolo-tour-v1`; ele não é salvo na conta da família e a falha de leitura ou
  gravação é silenciosamente ignorada. Assim, outro navegador, aparelho,
  armazenamento apagado ou contexto isolado volta a tratar a pessoa como nova.
  **Correção aprovada por Karina:** persistir “concluiu/pulou o tour” na conta,
  usar o armazenamento local apenas como apoio, não reabrir automaticamente e
  manter “Ver o tour novamente” como escolha manual. **Prova exigida:** primeira
  entrada abre; concluir ou pular grava com erro conferido; sair e entrar de
  novo, recarregar e usar outro aparelho não reabrem; o comando manual reabre.
  **Não corrigido nem publicado nesta atualização.**
- **Avanço local em 24/10/2026 — ainda sem publicação nem envio:** o PR #149
  passou a usar o prazo real da família para os dois formatos de teste. D-3
  pergunta o que foi útil sem oferecer plano; D-1 avisa a data e esclarece que
  não haverá cobrança automática; D-0 mostra a escolha de assinar ou não. Uma
  recusa permite uma única pergunta opcional de motivo e proíbe insistência.
  Foi corrigida também a marcação interna que, num trial de 15 dias, poderia
  tratar D8–D14 como se fossem todos o “dia 7”. Prova local dirigida: 173/173
  testes; typecheck sem erro; lint sem erro (6 avisos anteriores). Isto melhora
  o fechamento, mas **não conclui a ficha**: falta provar entrega em dados
  fictícios, consolidar os motivos num relatório e acompanhar uma coorte real
  de ponta a ponta.
- **Redação D-3 aprovada por Karina em 26/10/2026:** a mensagem oferece cinco
  respostas simples — compreensão, ideia prática, acolhimento, pouco uso ou
  falta de ajuda — e permite resposta livre. Não apresenta preço nem plano;
  serve para ajustar os três últimos dias enquanto ainda há tempo de ajudar.
- **Falha P0 corrigida localmente em 27/10/2026, ainda sem publicação:** o
  bloqueio global de acesso interceptava a família com trial encerrado antes de
  ela alcançar `/assinatura`. Assim, justamente os trials encerrados e
  ex-assinantes elegíveis não conseguiriam pedir os 15 dias voluntários da
  Black Friday. O bloqueio agora usa a mesma regra única de elegibilidade,
  oferece ali a ativação dos 15 dias, exclui pagantes, cortesias e pagamentos
  em recuperação e preserva R$ 39,90 para quem já participou. Textos fixos de
  “7 dias” também foram retirados das telas que podem atender trials de 7 ou 15
  dias. Se a consulta da participação falhar, a interface agora fecha a
  reentrada e não oferece preço normal no lugar de uma oferta que ainda pode
  estar vigente. Prova local: pacote dirigido anterior com **265/265 testes em
  19 arquivos**; após a proteção final, módulo com **17/17**, typecheck sem erro
  e build completo das **108 páginas**. Na varredura ampliada, **447/449**
  passaram; os dois restantes são os timeouts já conhecidos de
  `semear-vinculo.test.ts`. O CI oficial do commit `ad3b5fb` passou por
  completo em 5min59s ([execução
  40562096888](https://github.com/sergiokoloszuk/kolo-familia/actions/runs/40562096888)).
  Faltam banco isolado, teste humano e produção.
- **Evidência em produção de 01/11/2026 — Black Friday ativa:** o Admin da
  campanha registra **7 participações**. A listagem de famílias confirma, sem
  expor dados pessoais no registro, que os trials que estavam em curso na
  ativação receberam os oito dias adicionais para completar 15 dias totais;
  contas recentes aparecem com 12, 10, 9, 8 e 7 dias restantes. **Defeito de
  apresentação:** a mesma tela ainda rotula esses casos como `dia N/7`, embora
  o prazo restante já seja o de 15 dias. O benefício está aplicado, mas o
  rótulo antigo pode induzir a administradora a pensar que não está.
  **Correção local em 01/11/2026:** o Admin passou a ler o início e o fim da
  participação individual e a mostrar a duração real, preservando 7 dias para
  o trial comum e exibindo 15 para a campanha. Teste dirigido **3/3** e lint
  dos três arquivos passaram; compilação Next e TypeScript passaram. O build
  local só parou no prerender porque este worktree não contém as variáveis do
  Supabase. Falta CI, publicação e prova visual no Admin em produção antes de
  considerar o rótulo corrigido.
- **CRITÉRIO DE CONCLUSÃO:** uma coorte real percorrendo D0→D7 com registro de
  avaliação em todos os dias — prova longitudinal de 8 dias, não retrato de um
  dia.

---

### PEND-127
**Atribuição e funil do dashboard misturam landing, canal, testes e janelas**
Bloco: **H · Governança / E · Analytics** · Prioridade: **P1**
STATUS: **PUBLICADA · CTA BASE44 E PROVA DE NOVOS CADASTROS PENDENTES** · Aberta em: 2026-08-21

- **Correção da hipótese histórica:** a migração 0052 grava `utm_*`
  diretamente em `family_accounts`; não existe nem deveria existir tabela
  separada `utm_attribution`.
- **Baseline de produção em 26/11/2026:** a tela comparava 210 que "ativaram o
  teste" com 241 "ativados", porque misturava eventos de 90 dias com planos e
  conversas vitalícios. A consulta também parava em 1.000 linhas apesar de
  existirem 6.445 `user_events`.
- **Origem:** 365 cadastros tinham `facebookads`, 11 tinham `base44` e 60 não
  tinham UTM. `base44` identifica a landing, não o canal de aquisição.
- **Teste, não parceria:** os oito registros `escalasaas*` eram sete campanhas
  `teste*` e uma gravação. Eles passam a ficar fora dos indicadores sem impedir
  que uma indicação real futura da mesma fonte seja contada.
- **Correção validada:** paginação vitalícia, funil cumulativo, classificação
  explícita de canal e card de qualidade da atribuição. O replay somente leitura
  contra produção passou; 24 testes dirigidos e o build completo passaram.
- **Prova operacional em 27/11/2026:** Vercel concluiu o deploy do commit
  `d6c6da0c980d270603fcd8c2cd1c4f8db22acdf2`; `/api/health` no domínio
  principal devolveu esse mesmo SHA, `ambiente=production`, `ok=true` e
  `db.ok=true`. A URL `kolo-familia-web-git-claude-ayla-foco-core-ce3424-*`
  que mostrou o erro `3300206153` era um preview antigo, não produção.
- **CRITÉRIO DE CONCLUSÃO:** código publicado e comprovado no domínio principal;
  CTA da Base44 preserva UTMs recebidas e só usa `base44` quando não existe canal;
  novos cadastros controlados provam pago, direto, indicação e landing sem UTM.

- **30/11/2026 — correções de Admin/tráfego preparadas, ainda sem Preview.**
  Branch `codex/admin-trafego-previa-20261130`, commit `23a9fe34`, base de
  produção `5a9bc579`. Os 11 arquivos do manifesto de 29/11 foram conferidos
  por SHA/bytes; CRM, Público e dependências de Analytics conciliados sem
  alterar Stripe, webhooks, banco, Plano ou Lúdico. Rodada específica atual:
  73/73 testes, build webpack, typecheck e lint focal aprovados. Relatório e
  inventário em `outputs/admin-fechamento-20261130/`. O pacote oferece filtro
  QA somente no Preview, linhas fixas de custo por recurso/canal, tokens,
  origem não confirmada e CRM agregado. Não baixar por prova local.
  Faltam deployment isolado, acesso de QA, reteste humano e latência real do
  Admin. A CLI da Vercel está desconectada; a autenticação está aguardando
  confirmação. As três variáveis exclusivas do banco de testes continuam
  restritas à branch `codex/dashboard-demo-20261201`, sem modificação.
  Consultas herdadas sem paginação, erros ignorados em `familiasInternas` e
  `salvarBudget` e correlação demo→conta seguem lacunas; esta entrega não
  comprova medição completa de conversão nem altera o fluxo de pagamentos.
- **30/11/2026, branch da publicação:** `salvarBudget` e a semente de
  orçamento de QA passam a conferir o erro do upsert. O restante desta nota
  continua válido. Sem prova de Preview.

---

### PEND-128
**O contato do suporte ainda está duplicado no documento `trial` v4**
Bloco: **Conteúdo** · Prioridade: **P2**
STATUS: **PARCIALMENTE CORRIGIDA** · Aberta em: 2026-08-21

- **O que já foi feito (não publicado):** o número (11) 94037-7337 foi
  centralizado em `lib/billing/fatos-comerciais.ts`, com teste estrutural que
  impede qualquer outro arquivo de produto repeti-lo, e os fatos comerciais
  passaram a entrar **também** no caminho experimental — que atende todas as
  famílias desde 17/08 e nunca os recebeu.
- **O que falta:** o documento `trial` **v4 está ativo no banco e contém o
  número**. Tirar a duplicação exige publicar uma **v5** — escrita de conteúdo
  em produção, que não foi feita.
- **Impacto hoje:** baixo. O valor é o mesmo nos dois lugares. O risco é o de
  sempre: no dia em que o número mudar, um dos dois fica para trás.
- **⚠️ CORREÇÃO DE UMA AFIRMAÇÃO DESTA FICHA (24/08/2026).** Onde ela dizia que
  "os fatos comerciais passaram a entrar **também** no caminho experimental",
  isso era **falso** quando foi escrito — `git log -S "FATOS_COMERCIAIS" --
  experimental.ts` voltava vazio. **Passou a ser verdade na PEND-115**, e por
  isso a frase fica; mas ela descrevia intenção, não código, e é exatamente o
  tipo de erro que o §1 do protocolo manda não cometer.
- **Referência cruzada:** [PEND-115](#pend-115) (a verdade comercial no OFICIAL).
- **CRITÉRIO DE CONCLUSÃO:** `trial` v5 publicada sem o número, e a Ayla
  entregando o contato pela fonte canônica nos dois canais.

---

### PEND-129
**O HMAC do código de ativação tem valor padrão público no código**
Bloco: **Segurança** · Prioridade: **P0**
STATUS: **MEDIDA — IMPACTO EM PRODUÇÃO NÃO CONFIRMADO** · Aberta em: 2026-08-21

> Encontrada ao investigar o card "Ativar a Ayla" para a Fase 2 da PEND-114.
> O mecanismo é bom; o segredo dele é que não.

- **VI NO CÓDIGO** (`app/(app)/painel/ativar-actions.ts:24`):

  ```ts
  process.env.AYLA_WEBHOOK_SECRET || process.env.NEXTAUTH_SECRET || "kolo-ativacao-dev"
  ```

- **O QUE ISSO SIGNIFICA.** O cookie de ativação é assinado com HMAC. Se nenhuma
  das duas variáveis existir no ambiente, a chave é **uma string pública,
  escrita no repositório**. Quem a conhece forja o cookie
  `whats.exp.hmac(whats.codigo.exp)` e **ativa qualquer número em qualquer
  conta logada, sem receber código nenhum** — o que derruba exatamente a
  proteção que o mecanismo existe para dar ("se o número for de terceiro, o
  código vai pra ELE").
- **NÃO SEI se as variáveis existem em produção.** Nenhuma das duas está no
  `.env.local`. Precisa ser conferido no painel da Vercel — só os NOMES, sem
  revelar valor.
- **⚠️ A CORREÇÃO ÓBVIA É UMA ARMADILHA.** Criar `AYLA_WEBHOOK_SECRET` para
  fechar isto **liga a exigência de header no webhook de entrada da Z-API**, que
  hoje é fail-open — e **emudece o WhatsApp inteiro** se o painel da Z-API não
  estiver configurado com o mesmo valor. O próprio repositório já registra esse
  risco em `api/ludico/gerar-rotina/route.ts:36`.
- **CORREÇÃO PROPOSTA:** trocar o segredo do OTP para `KOLO_GERACAO_SECRET`,
  que **existe justamente para isso** — nasceu como segredo dedicado para não
  reaproveitar o `AYLA_WEBHOOK_SECRET`. Impacto: nenhum outro consumidor muda.
  Se ele não existir em produção, o OTP passa a ser **fail-closed** (recusa em
  vez de assinar com chave pública), que é o comportamento correto.
- **CRITÉRIO DE CONCLUSÃO:** o HMAC do OTP usando um segredo que existe no
  ambiente, sem valor padrão no código, e sem tocar no webhook da Z-API.

---

### PEND-130
**O código de ativação não tem limite de tentativas, de reenvios nem cooldown**
Bloco: **Segurança** · Prioridade: **P1**
STATUS: **MEDIDA — NÃO CORRIGIDA** · Aberta em: 2026-08-21

- **VI NO CÓDIGO.** `confirmarCodigoAtivacao` compara o código digitado com o
  HMAC do cookie e devolve "Código errado" — **sem contar tentativas**. São 6
  dígitos: um milhão de combinações, sem limite e sem atraso entre elas.
- `enviarCodigoAtivacao` **não tem cooldown nem teto de reenvios**: cada clique
  dispara uma mensagem pela Z-API para o número informado. É custo e é vetor de
  incômodo contra terceiro (mandar código repetido para um número alheio).
- **O estado não persiste.** Sendo cookie, trocar de navegador zera qualquer
  contagem que existisse — por isso o limite precisa viver no banco.
- **A ESTRUTURA JÁ EXISTE:** a migração 0080 (`verificacoes_whatsapp`) tem
  `tentativas`, `reenvios` e `expira_em`, com índice único por família — está
  aplicada em produção e sem uso.
- **Parâmetros aprovados em 21/08/2026:** 6 dígitos · validade 10 min · máximo
  5 tentativas · máximo 3 reenvios · cooldown de 60 s · reenvio gera código
  novo e invalida o anterior.
- **CRITÉRIO DE CONCLUSÃO:** os cinco limites em vigor, persistidos em
  `verificacoes_whatsapp`, com teste cobrindo cada um.

---

### PEND-131
**Não existe caminho para reativar a Ayla depois de opt-out ou bloqueio administrativo**
Bloco: **G · Comercial** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-08-21

- **O card "Ativar a Ayla" só aparece quando `consentimento_em` é nulo**
  (`painel/page.tsx:327`). Quem já consentiu e depois teve a Ayla desligada
  **não vê o card** — e não tem outro caminho.
- **Dois casos reais que caem nisso:**
  1. a família pede opt-out e depois muda de ideia;
  2. o Admin usa "🚫 Bloquear Ayla" (que grava `desativada = true`) porque uma
     criança estava conversando sozinha, e depois a família quer voltar.
- **MEDIDO em 21/08:** **zero** famílias em opt-out real hoje — as 98 sem
  consentimento nunca consentiram, é o default do gatilho. Então o beco existe,
  mas ainda não pegou ninguém.
- **Relação:** quando o card virar "Confirmar seu WhatsApp" (Fase 2A da
  PEND-114), esta lacuna fica mais visível — o card deixa de ser o caminho de
  volta para qualquer um.
- **CRITÉRIO DE CONCLUSÃO:** uma família com a Ayla desativada consegue
  reativá-la sozinha, pela interface, e o teste cobre os dois casos.

---

### PEND-133
**Medir o degrau que o OTP criou no início do onboarding**
Bloco: **G · Comercial** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-08-21

- **O QUE MUDOU (Fase 2A, PEND-114).** A confirmação do WhatsApp por código
  passou a acontecer logo depois do campo de telefone — que na tela 1 é a
  **primeira** tela do onboarding tradicional. Antes, o número era gravado sem
  confirmação nenhuma e a pessoa seguia direto.
- **POR QUE ISTO PRECISA SER MEDIDO, e não discutido.** PEND-125 mediu que
  **31% dos cadastros nunca confirmam o e-mail**. Um segundo degrau, ainda mais
  cedo, pode somar abandono — ou pode não somar nada, porque quem chega até ali
  já quer a Ayla. **NÃO SEI**, e não há baseline: o funil nunca teve este
  degrau.
- **DECISÃO REGISTRADA:** o gate **fica**. Ele existe porque, sem ele, bastava
  digitar o número de um terceiro para a Ayla passar a escrever para ele. Medir
  não é pretexto para removê-lo; é para saber o custo e trabalhar a microcopy.
- **O QUE MEDIR** — quatro números, na ordem do funil:
  1. quantas chegam ao campo de WhatsApp;
  2. quantas pedem o código;
  3. quantas recebem e confirmam;
  4. quantas abandonam **neste** degrau.
- **A MATÉRIA-PRIMA JÁ EXISTE**, e por isso esta ficha não pede analytics novo:
  `otp_solicitado`, `otp_falhou`, `otp_verificado` e `whatsapp_confirmado` já
  são persistidos em `eventos_app`, e `onboarding_step` diz onde a pessoa
  parou. Falta a leitura, não a coleta.
- **Relação:** PEND-114 (a frente que criou o degrau), PEND-125 e PEND-126 (os
  outros dois buracos do mesmo funil).
- **CRITÉRIO DE CONCLUSÃO:** os quatro números medidos sobre pelo menos duas
  semanas de uso real, comparados com o abandono da tela 1 antes de 21/08.

---

## Protocolo permanente de trabalho

> Registrado em 18/08/2026, depois de **quatro casos numa única semana** em que
> a correção certa estava escrita, testada — e fora da `main`.

**INVESTIGAR → DECIDIR → IMPLEMENTAR → PROVAR → PUBLICAR → OBSERVAR → DAR BAIXA.**

### Ao abrir uma frente

1. **Localizar a ficha.** Se não existir, abrir antes de mexer em código.
2. **Ler as decisões anteriores** registradas nela. Decisão de produto já tomada
   não se rediscute por conveniência de implementação.
3. **Procurar implementação e documentação na `main` E nos branches não
   ancestrais.** A pergunta é literal: *"isto já existe em algum branch?"*.
   Foi a ausência dessa pergunta que custou os quatro casos.
4. **Investigar antes de implementar.** Nome e comentário não são evidência.
5. **Registrar o que foi provado e o que continua desconhecido**, com o
   vocabulário: VI NO CÓDIGO · VI NO BANCO · PROVEI POR EXECUÇÃO · MEDI ·
   INFERI · NÃO SEI.

### Ao fechar

6. **Implementar só com critério escrito** na ficha.
7. **Provar** — teste que falha sem a correção, e prova por execução quando o
   comportamento for observável.
8. **Publicar quando autorizado**, e provar o deploy (commit no `/api/health`,
   health verde, zero erro novo).
9. **Observar produção** quando o efeito só aparecer com famílias reais.
10. **DAR BAIXA somente quando o CRITÉRIO DE BAIXA registrado for cumprido.**

> **IMPLEMENTADO ≠ CONCLUÍDO.** E **PUBLICADO ≠ PROVADO**.

### Achado lateral

Descoberta importante fora do escopo da missão vira **`COLOCAR EM PENDÊNCIA`**,
com ID — **nunca** correção escondida dentro de outra missão. A missão original
segue, se for seguro. Exceção única: P0 **ativo**, com família perdendo acesso
ou dado agora — aí parar e avisar vale mais do que terminar.

### Campos obrigatórios de uma ficha

`STATUS` · prioridade · `ORDEM DA FRENTE` · problema · objetivo · evidências ·
decisões já tomadas · perguntas abertas · dependências · branch/commit/PR ·
critério de implementação · critério de prova · **critério de baixa**.

**Vocabulário único de STATUS:**
`A INVESTIGAR` · `INVESTIGADA` · `DECISÃO PENDENTE` · `PRONTA PARA IMPLEMENTAR` ·
`IMPLEMENTADA NÃO PROVADA` · `PROVADA` · `PUBLICADA EM OBSERVAÇÃO` · `CONCLUÍDA`

---

## Como usar este arquivo

### Estados

**ABERTA** → **EM INVESTIGAÇÃO** → **PRONTA PARA EXECUTAR** → **EM EXECUÇÃO** →
**AGUARDANDO VALIDAÇÃO** → **CONCLUÍDA**. Fora da linha: **CANCELADA** (com o
motivo — é registro de decisão, não apagamento).

**Bloqueio é campo, não estado.** Uma pendência bloqueada continua no estado em
que estava; some o bloqueio, ela continua de onde parou. O campo tem sempre
quatro partes: *o que falta · por que é necessário · onde obter · quem
destrava*. Bloqueio parado há mais de duas semanas sobe para o topo do painel,
independente da prioridade.

### Prioridades

| | Critério | Régua |
|---|---|---|
| **P0** | família perde acesso, perde dado, recebe dado de outra criança, ou é cobrada errado | largar o que estiver fazendo |
| **P1** | funcionalidade central quebrada ou degradada em silêncio, ou que nos cega | próxima frente |
| **P2** | funciona, com furo conhecido ou dívida que vai cobrar juros | entra na fila |
| **P3** | melhoria, polimento, oportunidade | quando sobrar |

Prioridade é **independente de estado** (P0 bloqueada é normal, e é o que mais
importa no painel) e é **reavaliada, não herdada** — reflete o impacto de hoje,
de preferência com número medido. P3 parada há 90 dias vira CANCELADA com
motivo, ou sobe de prioridade.

### Categorias e tags

Uma categoria: Produto · Ayla/IA · WhatsApp · Web · Admin · Pagamento/Acesso ·
Dados/Banco · Infra/Deploy · Segurança · Conteúdo · Documentação.

Tags livres, opcionais: `ux` `testes` `observabilidade` `memoria` `custo`
`performance` `lgpd`.

### Criar

Entra quando passa nos três filtros: **sobrevive à sessão**; **alguém se
surpreenderia** ao redescobrir daqui a um mês; **tem próximo passo nomeável**.

Antes de criar, procurar por palavra-chave e por categoria. Se já existir,
**atualizar a existente**. Se duas nascerem, sobrevive a de ID menor e a outra
vira `CANCELADA — duplicata, ver PEND-XXX`. **ID nunca é reciclado nem
apagado.**

Campos obrigatórios: ID · título · categoria · prioridade · estado · aberta em
· origem · próximo passo · **critério de conclusão**. O critério nasce **junto
com a pendência** — escrito depois, ele se molda ao que já foi feito.

Campos condicionais, só quando existem e nunca inventados: impacto
(obrigatório em P0/P1) · evidência · bloqueio · depende de · branch ·
commit/PR · deploy · validação · agente recomendado · concluída em ·
aprendizado.

### Achado fora de escopo

**(1)** não conserta; **(2)** não amplia a missão; **(3)** registra a pendência
(ou propõe o registro, se a missão for INVESTIGAR/AUDITAR); **(4)** segue a
missão original se for seguro; **(5)** cita o ID no relatório.

> Exceção única: achado **P0 ativo** — família perdendo acesso ou dado agora.
> Aí vale parar e avisar.

### Atualizar

A pendência muda de estado **no mesmo commit do trabalho que a moveu** — se não
está no diff, não aconteceu. Quem começa move para EM INVESTIGAÇÃO ou EM
EXECUÇÃO **antes** de começar: é assim que outra sessão descobre que já tem
gente ali. Toda mudança de estado carrega data.

### Dependências

Uma linha, uma direção só: `Depende de: PEND-XXX`. O sentido inverso não se
escreve — procura-se pelo ID.

### Dar baixa

CONCLUÍDA exige o **critério comprovado**, não o trabalho feito. Cada degrau
recebe `OK`, `N/A (motivo)` ou `PENDENTE`:

Implementado · Testado · Regressão · Build · Publicado · Configuração · Smoke ·
Validado em produção · Evidência.

**Enquanto houver degrau obrigatório PENDENTE, o estado é AGUARDANDO
VALIDAÇÃO — nunca CONCLUÍDA.** `N/A` sem motivo escrito é proibido: é a forma
mais comum de portão aprovado por omissão (§21 do protocolo de engenharia).

Ao concluir ou cancelar: mover a ficha para
[PENDENCIAS-ARQUIVO.md](PENDENCIAS-ARQUIVO.md) com uma frase de
**`Aprendizado:`**. Quando três fichas arquivadas disserem a mesma coisa,
aquilo virou padrão — e padrão sobe para o protocolo.

### PEND-135
**Terceira cópia de `montarKoloVivoResumo` vive em `conversar/actions.ts`**
Bloco: **H · Governança** · Prioridade: **P3**
STATUS: **ABERTA** · Aberta em: 2026-08-22

- **VI NO CÓDIGO.** `montarKoloVivoResumo` existe duas vezes:
  `lib/kolo-vivo/incorporar.ts` (exportada, usada pelo Registro Diário) e
  `app/(app)/conversar/actions.ts:632` (local, usada pela conversa web).
- **PROVEI POR EXECUÇÃO** que são equivalentes por comportamento. As duas
  únicas diferenças são de tipo e de forma, não de efeito:
  1. o tipo do cliente (`Awaited<ReturnType<typeof createClient>>` × `SupabaseClient`);
  2. os campos da família vêm de um literal inline num lado e da constante
     `FAMILIA_CAMPOS` no outro — mesma lista.
- **POR QUE NÃO FOI CORRIGIDA AGORA.** A missão de 22/08 autorizou consolidar
  `aplicarTextoCampo` (nomeada explicitamente) e nada mais. Achado fora do
  escopo vira ficha, não correção silenciosa. As duas cópias de
  `aplicarTextoCampo` e de `appendFato` **foram** consolidadas nessa missão.
- **CRITÉRIO DE CONCLUSÃO:** existe uma `montarKoloVivoResumo`, importada pelos
  dois chamadores, com a suíte verde.

---

### PEND-136
**A conversa web é o único caminho de escrita no perfil que não registra marco**
Bloco: **C · Memória** · Prioridade: **P1**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-22

- **VI NO CÓDIGO.** Quatro caminhos escrevem em `perfil_vivo_membro` a partir
  de fato novo. Três chamam `detectarMarcos`:
  - editor do Kolo Vivo — `app/(app)/kolo-vivo/actions.ts:147` ✅
  - WhatsApp (Ayla) — `lib/ayla/orchestrator.ts:3668` e `:3686` ✅
  - Registro Diário — `lib/kolo-vivo/incorporar.ts:187` e `:193` ✅
  - **conversa web — `app/(app)/conversar/actions.ts`, "Guardar no Perfil": ❌
    nenhuma ocorrência de `detectarMarcos` no arquivo.**
- **O QUE SE PERDE.** Uma mãe que conta na conversa web que a criança passou de
  "Não-verbal" para "Fala palavras soltas" tem o seletor trocado e **a transição
  não vira história**. É exatamente o defeito que a PEND-090 · Peça 1 corrigiu
  no caminho da Ayla em 17/08 — e que sobreviveu aqui.
- **POR QUE NÃO FOI CORRIGIDA AGORA.** A missão de 22/08 é instrumentação e
  consolidação do extrator; ligar marco na conversa web muda comportamento de
  escrita, que é o portão seguinte.
- **CAMINHO PROVÁVEL, e é barato:** o caminho certo não é copiar
  `detectarMarcos` para lá — é a conversa web passar a usar
  `aplicarItensNoMembro` (`lib/kolo-vivo/incorporar.ts:154`), que o Registro
  Diário já usa e que já faz marco, merge e escrita conferida. Um quarto
  caminho de escrita deixaria de existir.
- **CRITÉRIO DE CONCLUSÃO:** trocar um seletor pela conversa web cria linha em
  `categorias_extras.marcos`, com teste.

---

### PEND-137
**O mecanismo de marcos está ligado e produziu 1 marco em 143 perfis**
Bloco: **C · Memória** · Prioridade: **P1**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-22

- **MEDI em 22/08/2026:** **1 perfil de 143** tem marcos; **1 marco no total**.
- **O agravante é a data.** O comentário em `orchestrator.ts:3650` registra
  "MEDI em produção antes de corrigir: 1 perfil de 128 tinha marcos" — em
  17/08, quando a detecção foi ligada no caminho da Ayla, que é o que mais
  escreve. **Cinco dias depois, o número continua 1.** A correção está no ar e
  não produziu nenhum marco novo.
- **HIPÓTESES, não medidas** (`NÃO SEI` qual vale):
  1. `detectarMarcos` exige que o seletor tivesse valor ANTES — e há só
     **258 seletores preenchidos em 143 perfis** (≈1,8 por criança, de 19
     seletores possíveis). A maioria das transições é de vazio para algo, que
     por desenho não é marco;
  2. a extração raramente propõe `reescrever` sobre um seletor;
  3. a janela de 5 dias é curta demais para uma transição de desenvolvimento.
- **POR QUE IMPORTA.** "Mostrar progresso para a família" depende disto. Um
  mecanismo que existe, está ligado e não dispara é indistinguível de um que
  não existe — e é pior, porque parece resolvido.
- **CRITÉRIO DE CONCLUSÃO:** saber qual das três hipóteses vale, por medição, e
  então decidir. Não acrescentar mecanismo antes de saber.

---

### PEND-138
**`sugestao_perfil_vivos`: três das quatro origens nunca gravaram uma linha**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-22

- **MEDI em 22/08/2026**, na tabela inteira (849 linhas):
  | origem | linhas |
  |---|---|
  | `ayla` | **847** |
  | `app` | **0** |
  | `diario_parser` | **0** |
  | `skill` | **0** (as outras 2 linhas não têm origem entre as medidas) |
- **VI NO CÓDIGO** por quê: a web aplica o fato **direto** no perfil depois do
  clique em "Guardar no Perfil" — o preview na tela faz o papel da fila de
  revisão, então não há por que criar sugestão pendente. O `CHECK` da migração
  0001 descreve um desenho que nunca chegou a existir.
- **CONSEQUÊNCIA REAL, e é a que importa:** qualquer contagem de "o que a Kolo
  aprendeu" feita sobre esta tabela mede **só o WhatsApp**. Foi assim que a
  assimetria entre canais ficou invisível por tanto tempo.
- **DECISÃO PENDENTE:** ou a web passa a registrar procedência aqui (o campo
  `origem_detalhe jsonb` já existe e caberia `por`/`via`/`em` sem migração), ou
  o `CHECK` encolhe para o que é verdade. As duas são defensáveis; conviver com
  três valores mortos não é.
- **CRITÉRIO DE CONCLUSÃO:** ou as quatro origens gravam, ou o `CHECK` reflete
  o que existe — e a documentação diz qual foi a escolha.

---

### PEND-144
**Retirar o Legacy do runtime da Ayla**
Bloco: **A · Condução** · Prioridade: **P1**
STATUS: **PARCIALMENTE CORRIGIDA** · Aberta em: 2026-08-24

> **ATUALIZAÇÃO 24/08/2026 — as portas ficaram observáveis, e são CINCO.**
>
> `onFalha` deixou de ser código morto: o call site em `orchestrator.ts` passa a
> recebê-lo e a gravar evento **persistente** `ayla_oficial_cedeu`
> (`severity: error`, `persistir: true`), com motivo, mídia (texto/áudio) e a
> família pela coluna própria de `eventos_app`. **Nada da conversa entra no
> evento** — há teste que falha se `inbound.texto` aparecer no payload.
>
> **A quinta porta, que não estava no laudo anterior:**
> `FORA_DO_OFICIAL` — `ehFamiliaExperimental` devolvendo false. Hoje fechada por
> `AYLA_EXPERIMENTAL_TODAS=true`, e é a mais larga que existe: se a variável
> sumir, todo mundo fora da allowlist volta ao Legacy sem uma linha em lugar
> nenhum. Porta fechada por configuração continua sendo porta.
>
> As cinco: `FORA_DO_OFICIAL` · `CONTEXTO_NULO` (as duas acontecem ANTES da
> chamada, e por isso são registradas pelo orquestrador) · `LLM_RESPOSTA_VAZIA`
> · `FRONTEIRA_BARROU` · `EXCECAO` (as três saem por `onFalha`).
>
> **O que ISTO não resolve:** o Legacy continua ligado e continua sendo a rede.
> A baixa segue exigindo os mesmos critérios — inclusive PEND-081 e as 14 dias
> de `ayla_responder = 0`.

- **BASELINE MEDIDO (24/08):** desde o rollout geral de 17/08 13:13Z, **6
  chamadas `ayla_responder` em 6,9 dias — 2,59%** dos turnos (226 pelo
  Oficial). **0,87/dia.** Todas de **famílias reais** (`onboarding_step = 7`,
  com WhatsApp, 1 membro). Nenhuma é proativa, artefato, comando, admin ou QA.
- **⚠️ CORREÇÃO DE UM NÚMERO ANTERIOR.** O relatório de 22/08 disse "37
  chamadas / 14%". Estava certo para uma janela de 7 dias que **começava antes
  do rollout**. A arquitetura atual é 2,59%, não 14%.
- **4 de 6 quedas foram ÁUDIO**, sendo áudio ~20% do inbound — sobre-
  representação de ~3,3×. **NÃO SEI por quê.**
- **Quatro portas para o Legacy, e o rastro de três morre no `console`:**
  1. `ctxExp === null` — **nenhum rastro, nem `console.log`**;
  2. `LLM_RESPOSTA_VAZIA`; 3. `FRONTEIRA_BARROU`; 4. `EXCECAO`.
- **O gancho existe e está desligado.** `experimental.ts:542` declara
  `onFalha` e o invoca nas três saídas; **o call site em `orchestrator.ts:2739`
  não o passa**. É código morto. E o `logarUsoApi` do Oficial vem DEPOIS das
  saídas — por isso 3 das 6 quedas não têm linha `ayla_experimental` nenhuma.
- **DUAS capacidades ainda só existem no Legacy:** os fatos comerciais
  (PEND-115) e a leitura do último check-in (PEND-081).
> **BLOQUEADOR EXPLÍCITO DA BAIXA — `FORA_DO_OFICIAL` (24/08/2026).**
>
> `AYLA_EXPERIMENTAL_TODAS=true` **não é** prova de que o Legacy morreu. É uma
> condição de ROTEAMENTO, e enquanto ela existir o caminho de volta ao Legacy
> continua construído: basta a variável sumir, mudar de valor ou o id da
> família chegar vazio para toda família fora da allowlist voltar ao Legacy —
> agora com rastro, mas voltar.
>
> **O objetivo NÃO é** "a flag manda todo mundo para o Oficial".
> **O objetivo É** "o Legacy não participa mais do runtime das famílias".
>
> Enquanto a diferença entre as duas frases importar, esta ficha não baixa.
> A flag e o roteamento **não foram alterados** na missão de 24/08, de propósito.

- **MEDIÇÃO QUE PASSA A SER POSSÍVEL** (evento `ayla_oficial_cedeu`, desde
  `41a1054`): motivo (`FORA_DO_OFICIAL` · `CONTEXTO_NULO` · `LLM_RESPOSTA_VAZIA`
  · `FRONTEIRA_BARROU` · `EXCECAO`) · texto × áudio (`payload.midia`) · família
  (coluna `family_account_id`) · frequência (por `created_at`). **Sem nenhum
  conteúdo da conversa** — há teste que falha se `inbound.texto` entrar no
  payload.
- **CRITÉRIO DE CONCLUSÃO — todos, com prova.** Estado em 24/08/2026:

  | # | item | estado |
  |---|---|---|
  | 1 | Fatos comerciais no Oficial | **✅ no ar** (`41a1054`, PEND-115) |
  | 2 | Formato e entrega condicional no Oficial | **✅ no ar** (`fc70305`, PEND-145) |
  | 3 | Check-in no Oficial **ou decisão explícita** | **✅ decisão tomada** — [PEND-081](#pend-081) baixada: não é necessário, e o Oficial já faz melhor |
  | 4 | `onFalha` observável nas 5 portas | **✅ no ar** (`41a1054`) |
  | 5 | `INTERESSE_COMO_VEICULO` no Oficial | **PUBLICADO · AGUARDANDO VALIDAÇÃO EM CONVERSA REAL** (`13f4561`) |
  | 6 | `A_CRIANCA_ANTES_DO_ROTULO` no Oficial | **PUBLICADO · AGUARDANDO VALIDAÇÃO EM CONVERSA REAL** (`13f4561`) |
  | 7 | Idioma no Oficial | **IMPLEMENTADO · NÃO PUBLICADO** — `IDIOMA_DA_CONVERSA`, 117 tokens contra 581 (−80%) |
  | 8 | Causas de fallback conhecidas por medição | ☐ aguardando tráfego real |
  | 9 | Falha do Oficial tratada **sem** segundo cérebro | **PUBLICADO · AGUARDANDO VALIDAÇÃO REAL** (`28a8d97`) — retentativa, regeneração e piso dentro do Oficial |
  | 10 | `ayla_responder = 0` de famílias reais em ≥14 dias | ☐ |
  | 11 | `FORA_DO_OFICIAL` deixar de ser um caminho construído | ☐ **bloqueador** — ver acima |
  | 12 | Smoke Web + WhatsApp · rollback documentado | ☐ |

  **Quatro fechados; 5 e 6 publicados e aguardando prova comportamental.**

  ⚠️ **"O PROMPT CHEGOU" NÃO É PROVA.** Os itens 5 e 6 estão no ar desde
  24/08 (`13f4561`) e só viram ✅ depois de observação em conversa real:

  - a Ayla usa o interesse conhecido da criança **quando isso de fato melhora**
    a orientação — e **não o força em toda resposta**;
  - o interesse ajuda a adaptar brincadeira, atividade, comunicação ou
    estratégia (é veículo, não assunto);
  - a Ayla continua enxergando **a criança antes do diagnóstico**;
  - as respostas **não ficaram artificialmente longas**;
  - acolhimento e naturalidade **não pioraram**.

  **Sem medição paralela:** estas observações entram na leitura que já corre
  para [PEND-145](#pend-145) (formato/tamanho/acolhimento) e
  [PEND-115](#pend-115) (comercial). É o mesmo tráfego e a mesma amostra.

  **Item 7 — INVESTIGADO em 24/08, sem implementar.** O que ficou provado:

  - **A coluna `idioma` NÃO é o idioma da conversa.** O próprio código diz
    (`configuracoes/conta/actions.ts:68`): ela *"define a língua da plataforma e
    das mensagens que a Ayla ENVIA (proativas). A resposta reativa da Ayla já
    espelha o idioma de quem escreve, independente disto"*. `traduzir.ts` traduz
    só proativas, e diz por extenso que *"a conversa reativa NÃO passa por aqui"*.
    **Condicionar a resposta reativa a essa coluna seria usar a fonte errada** —
    e era o que eu havia sugerido no relatório anterior. Estava errado.
  - **A diretiva do Legacy já reage à MENSAGEM**, não ao cadastro, e já trata
    mensagem curta ("siga o idioma que vocês já vinham usando").
  - **MEDI em produção:** 2.689 mensagens no histórico inteiro, **3 não são
    português** — todas de 03/07, todas da fixture de teste do admin. Zero desde
    o rollout de 17/08. 233/233 famílias em `pt`.
  - **PROVEI POR EXECUÇÃO** (teste controlado, Core v9 + `gpt-5.6-luna`, sem
    escrever nada): **sem a diretiva**, inglês saiu em inglês (1/1) e espanhol
    saiu em espanhol limpo em **3 de 4** — **1 de 4 vazou para português no meio**
    da resposta longa. **Com a diretiva**, 4/4 limpos.
  - **⚠️ A evidência de julho é de OUTRO MODELO.** Naquela conversa a diretiva
    estava ativa e violou as próprias regras ("te dar" em vez de "darte", "el
    Mario o la Manu", "dentista com miedo"), mas o provider era
    `claude-sonnet-4-6`; hoje o Oficial é `gpt-5.6-luna`. Não serve para julgar
    a diretiva no modelo atual.

  **RECOMENDAÇÃO — opção D: substituir por regra mínima, não portar a atual.**
  O único modo de falha MEDIDO é *vazar português no meio de resposta não-PT*.
  Uma regra de **~113 tokens (+1,6%)** cobre isso e mais três coisas que o
  modelo precisa (idioma = o da mensagem; contexto em PT se lê mas não se copia;
  mensagem curta segue a conversa). Os outros **468 tokens** da diretiva atual
  são aula de gramática espanhola e instruções por idioma que o `gpt-5.6-luna`
  **já cumpre sem elas** — provado acima. **Redução de 81%.**

  **Item 7 NÃO bloqueia a retirada do Legacy** — impacto operacional hoje é zero.
  Vira um item de qualidade a fechar com a regra mínima, quando autorizado.
- **EXPLICITAMENTE INSUFICIENTE:** "`AYLA_EXPERIMENTAL_TODAS` está ligada".

---

### PEND-145
**A Ayla oficial manda markdown que o WhatsApp não renderiza**
Bloco: **D · Entregas** · Prioridade: **P0**
STATUS: **PUBLICADA · AGUARDANDO MEDIÇÃO REAL** · Aberta em: 2026-08-24
Publicada em: 2026-08-24 · `fc70305` · produção servindo às 10:37Z (health ok, db ok)

> ⚠️ **NÃO BAIXADA DE PROPÓSITO.** O código está no ar e provado por 2.908
> testes; o que ainda não existe é evidência de que a tela da família mudou.
> `IMPLEMENTADA ≠ PRONTA`. A baixa depende da medição descrita no fim da ficha.

- **BASELINE MEDIDO** nas respostas reativas reais (n=2.288 Legacy até 17/08 ×
  270 Oficial depois):

  | padrão | LEGACY | OFICIAL |
  |---|---|---|
  | `**negrito**` | 0,8% | **65,2%** |
  | `##` / `###` | 0,1% | **9,6%** |
  | citação `>` | 0,3% | **22,2%** |
  | lista numerada | 1,5% | **35,9%** |
  | mediana | 376 chars | **812** |

- **O que a família recebeu**, textual: `## Plano inicial da [NOME]`,
  `### 1. O que fazer agora`. O WhatsApp não renderiza `##`, e o negrito dele é
  `*um asterisco*`, não `**dois**`.
- **⚠️ A CAUSA NÃO É FALTA DE ACOLHIMENTO — e isso foi medido.** No recorte
  pareado das mesmas 12 famílias nas duas eras, o Oficial **valida emoção em
  27,1% contra 11,3%**, **acolhe antes de orientar em 20,1% contra 10,2%** e
  **nomeia cansaço em 30,6% contra 18,1%**. Ele é mais acolhedor; o que faltava
  era disciplina de canal. **Por isso nada do Core do Legacy foi copiado.**
- **CAUSA RAIZ — VI NO CÓDIGO:** `FORMATO_WHATSAPP`, `ehEntrega` e
  `formasDeEntrega` existiam só no caminho Legacy. `FORMATO_WHATSAPP` e
  `ehEntrega` moravam **dentro de `lib/ayla/responder.ts`** — o Oficial não
  podia importá-los sem depender do Legacy que a PEND-144 quer aposentar.
- **CORREÇÃO (não publicada):** `FORMATO_WHATSAPP` mudou para
  `lib/conducao/formas.ts`; a regra de entrega virou `pedeEntregaEstruturada`,
  chamada pelos dois caminhos; o Oficial injeta os dois no FIM do `system`.
- **CRITÉRIO DE CONCLUSÃO, medido em conversas reais depois do deploy:**
  `##` < 1% · `**` cru < 1% · `>` cru < 1% · queda clara da estrutura
  excessiva · **sem piora** nos indicadores de acolhimento (acolhe-antes ≥ 20%,
  validação ≥ 27%) · nenhuma regressão na web.

---

### PEND-146
**O documento `core` é escrito EM markdown — e o modelo imita o que ele demonstra**
Bloco: **D · Entregas** · Prioridade: **P2**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-24

- **MEDI:** o `core` v9 ativo no banco (21.395 chars) contém `## Psicologia
  comportamental e TCC`, `## Terapia Ocupacional`, `**compreender o suficiente
  → ajudar → aprofundar**` e `**"2 e 4."**`. Ele **não proíbe** markdown em
  lugar nenhum; ele o **usa**.
- **Por que importa:** estilo demonstrado pesa mais que estilo declarado. A
  PEND-145 contorna isso pondo a regra de formato por ÚLTIMO no `system`, mas
  o documento continua ensinando o formato errado pelo exemplo.
- **Também MEDI a inversão de natureza entre os dois Cores:**

  | | Legacy `nucleoConducao()` | Oficial `core` v9 |
  |---|---|---|
  | tamanho | 56.983 chars | 21.395 |
  | **VOZ/ACOLHIMENTO** | **21.172 — 37,9%** | **1.677 — 8,1%** |
  | PROCEDIMENTO | 2.149 — 3,9% | **10.414 — 50,5%** |

  Seções que sumiram: "Como você conversa" (7.198), "Princípios centrais"
  (5.818), "Regra de sequência e RITMO" (3.748), "Quem você é" (1.341), "Tom"
  (361). Vocabulário: `valida` 5→0, `junto` 8→0, `medo` 3→0.
- **⚠️ NÃO CONCLUIR QUE ISSO PIOROU O ACOLHIMENTO.** A saída real diz o
  contrário (ver PEND-145). Copiar os 35.588 chars de volta seria desfazer um
  ganho por causa de um sintoma cuja causa era outra. **Medir de novo depois
  que o formato estiver corrigido**, sem o ruído dos asteriscos.
- **Detalhe que merece atenção:** o documento ativo se chama "CORE AYLA —
  CANDIDATO ATUALIZADO". Um candidato está em produção.
- **CRITÉRIO DE CONCLUSÃO:** decidir se o `core` deve ser neutro de sintaxe
  (e publicar a versão), ou se a regra de canal no fim do `system` basta —
  com medição depois da PEND-145.

---

### PEND-147
**A regra de entrega da web ainda é um literal, fora da fonte compartilhada**
Bloco: **H · Governança** · Prioridade: **P3**
STATUS: **ABERTA** · Aberta em: 2026-08-24

- **VI NO CÓDIGO:** `lib/ia/prompt.ts:199` decide a entrega com
  `const entrega = intencao === "desafio"`, enquanto o WhatsApp (Legacy e
  Oficial) passou a chamar `pedeEntregaEstruturada` em `conducao/formas`.
- **Impacto hoje: zero** — as duas dizem a mesma coisa, e há teste que falha se
  divergirem (`formato-oficial.test.ts`, caso 13).
- **Por que não foi corrigida agora:** a missão da PEND-145 proibia
  explicitamente ampliar escopo e mandava não quebrar a web. Trocar o literal
  por uma chamada é seguro, mas é mudança na web e fica para quando houver
  motivo próprio.
- **CRITÉRIO DE CONCLUSÃO:** os três canais chamam a mesma função.

---

### PEND-081
**O caminho novo grava o check-in e nunca o lê de volta**
Bloco: **C · Memória** · Prioridade: **P3** (era P1)
STATUS: **✅ BAIXADA — ENCERRADA POR INVESTIGAÇÃO** · Investigada e baixada em: 2026-08-24

> **A decisão, por extenso:** *PEND-081 foi encerrada por investigação: a
> capacidade supostamente ausente não era memória/contexto de check-in, mas
> heurística de foco. O Oficial já possui solução equivalente/superior.*
>
> **NÃO PORTAR** a heurística de "último check-in" do Legacy para o Oficial —
> porque a leitura do Legacy não usa conteúdo do check-in, serve apenas para
> desempatar membro, e o `resolverFoco` do Oficial é mais robusto.
>
> **Não é dependência para a retirada do Legacy** (ver [PEND-144](#pend-144)).
>
> **DECISÃO DE PRODUTO SOBRE O CASO DE BORDA** — família com 2+ crianças, sem
> sinal recente, com check-in disponível: **manter o comportamento do Oficial e
> PERGUNTAR quando o foco for ambíguo.** Check-in antigo não vira palpite de
> criança. Preferir a pergunta é o que impede que observação de um irmão vire
> fato sobre o outro — o mesmo princípio de `membro-escopo.ts`.
>
> **NENHUM CÓDIGO FOI ALTERADO.** A baixa é a decisão de não alterar.

> ⚠️ **A FICHA NÃO EXISTIA.** Havia linha no índice e âncora `#pend-081`, e
> nenhuma ficha — quem clicava não encontrava nada. Ela é escrita agora, com o
> resultado da investigação de 24/08.

- **O QUE A LEITURA DO LEGACY DE FATO FAZ — VI NO CÓDIGO** (`orchestrator.ts:2997`):

  ```
  .from("ayla_daily_checkins")
  .select("membro_atipico_id, membros_atipicos(nome)")
  .order("created_at", desc).limit(1)
  ```

  **Nenhum campo de conteúdo é lido.** O comentário do próprio código diz para
  que serve: *"Último membro foco (pra desambiguar pronome em famílias 2+)"*. O
  destino é `parseInbound({ ultimoMembroFoco })` e o 4º item da cadeia de
  `membroContextoId`. **Não é contexto sobre a criança; é um desempate de nome.**

- **A PREMISSA DA PENDÊNCIA ESTAVA ERRADA.** O título sugere perda de contexto
  recente. Não há contexto recente nessa leitura para se perder.

- **O OFICIAL JÁ RESOLVE A MESMA NECESSIDADE, DE FONTE MELHOR:**
  | | LEGACY | OFICIAL |
  |---|---|---|
  | desempate de criança | último **check-in** | `resolverFoco`, 5 níveis, incl. **última criança da conversa (24h)** |
  | quando não há sinal | **chuta** o do check-in | `tipo: "ambiguo"` → **a Ayla pergunta** |
  | fonte do `ultimoMembroFoco` do parser | check-in antigo | `exp.membroId` — **o foco deste turno** |

- **E O OFICIAL TEM CONTEXTO RECENTE QUE O LEGACY NÃO TEM:** `<trajetoria>`
  (`blocoDeEventos` sobre `eventos_membro`, com janelas de 30/120 dias),
  `<o_que_ainda_nao_sei>`, `blocoDaFamilia` e a jornada do Trial.

- **MEDI em produção (24/08/2026):**
  | | |
  |---|---|
  | check-ins | **36** |
  | famílias com check-in | **20 de 233 — 8,6%** |
  | janela | 16/08 → 23/08 (a escrita só existe desde a 0078) |
  | **famílias com 2+ crianças ativas** | **3** |
  | **destas, com check-in** | **1** |

  A desambiguação por check-in só pode fazer diferença em família com 2+
  crianças. **Hoje isso é uma família.** Com uma criança só, `resolverFoco`
  devolve `unica` e não há o que desempatar.

- **RECOMENDAÇÃO: NÃO PORTAR (opção C).** Portar seria levar ao Oficial uma
  heurística pior que a dele, para cobrir uma família, e reacender a fixação por
  palpite justamente onde o isolamento entre irmãos importa.

- **RESSALVA HONESTA, e é o motivo de a baixa não ser automática:** existe um
  caso de borda em que os dois divergem — família 2+ crianças, sem mensagem
  carimbada nas últimas 24h, mas com check-in. O Legacy fixaria pelo check-in; o
  Oficial pergunta. **INFERI que perguntar é melhor** (não inventa de qual filho
  se fala), mas é mudança de comportamento, e quem decide é o produto.

- **CRITÉRIO DE CONCLUSÃO — ✅ CUMPRIDO em 24/08/2026:** a decisão está registrada
  acima. O desempate do Oficial substitui o do Legacy, e o caso de borda tem
  resolução escrita.
- **Aprendizado:** uma pendência pode descrever a ausência de uma coisa e o código
  estar fazendo outra. Aqui o título dizia "contexto de check-in" e a leitura
  buscava `membro_atipico_id, nome`. Ler o `select` antes de aceitar o título é o
  que separou uma migração desnecessária de uma decisão.

---

### PEND-148
**O conteúdo do check-in é escrito por todos e lido por ninguém na conversa**
Bloco: **C · Memória** · Prioridade: **P2**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-24

- **VI NO CÓDIGO.** `ayla_daily_checkins` guarda `conquista_extraida`,
  `desafio_extraido`, `emocao_mae`, `possivel_gatilho` e `observacao_livre`.
  **Os dois canais ESCREVEM** (via `persistirRegistro`, que o Oficial também
  chama). **Nenhum dos dois LÊ esse conteúdo na conversa:** o Legacy seleciona
  só `membro_atipico_id` e o nome; o Oficial não consulta a tabela.
- **Quem lê** são caminhos de fora da conversa: `insightEngine.ts`,
  `metrics.ts`, `rules.ts`, `regras/registry.ts` e o cron.
- **MEDI (24/08), sobre 36 check-ins:** `emocao_mae` preenchido em **78%**,
  `observacao_livre` em **75%**, conquista em 28%, desafio em 25%. **Todos os 36
  com `respondeu = true`.** É informação real, recente (≤8 dias) e ociosa.
- **Por que isto NÃO é a PEND-081:** aquela era sobre desempate de criança, e o
  Oficial já faz melhor. Esta é sobre **conteúdo emocional da família** que
  ninguém devolve à conversa — em nenhum canal, nem antes nem depois do rollout.
- **⚠️ NÃO ABRIR ISTO COMO "levar o check-in ao prompt".** Antes de acrescentar
  fonte, decidir como ela convive com `<trajetoria>` (`eventos_membro`),
  `diarios` (**579 linhas**) e o Mapa da Criança — três fontes de "o que andou
  acontecendo" já existindo em paralelo. Acrescentar a quarta sem essa decisão é
  repetir o defeito que esta frente inteira está desfazendo.
- **Granularidade, MEDI:** 8 famílias têm mais de um check-in, o máximo é 5. Se
  algum dia o conteúdo entrar, "o último" esconderia até quatro.
- **CRITÉRIO DE CONCLUSÃO:** decisão escrita sobre qual é a fonte única de
  contexto recente, e a implementação seguindo essa decisão.

---

### PEND-149
**A Ayla oficial não enxerga imagem — e isso regrediu no rollout de 17/08**
Bloco: **D · Entregas** · Prioridade: **P1**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-24

- **VI NO CÓDIGO.** `orchestrator.ts:3275` monta `imagemUrl` e entrega **ao
  Legacy**; `responder.ts:718` baixa a imagem e a manda ao modelo em base64.
  `experimental.ts` tem **ZERO** referências a imagem, mídia ou `midiaUrl`.
- **⚠️ NÃO É "capacidade que o Legacy tem".** É regressão. Quando uma família
  manda foto hoje, o OFICIAL atende (ele responde e retorna em
  `orchestrator.ts:2971`) — e o Legacy **nunca é alcançado**. A família recebe
  uma resposta escrita **sem que ninguém tenha olhado a imagem**.
- **Consequência:** desligar o Legacy **não piora isto**. Portanto **não é
  bloqueador da [PEND-144](#pend-144)** — é uma frente própria.
- **MEDI (24/08):** 100 imagens no histórico, de **7 famílias**; **295 áudios**;
  1 vídeo. **Zero imagens desde o rollout de 17/08** — por isso o dano é
  **latente, não ativo**, e por isso ninguém percebeu.
- **CRITÉRIO DE CONCLUSÃO:** uma foto de lição ou rótulo enviada no WhatsApp
  produz resposta que demonstra ter visto a imagem, pelo caminho oficial.

---

### PEND-156
**A resposta pós-Trial tem duas vozes**
Bloco: **A · Condução** · Prioridade: **P1**
STATUS: **CORRIGIDA · SMOKE REAL VERDE · PRONTA PARA BAIXA** · Aberta em: 2026-08-28 · Corrigida em: 2026-08-28

- **VI NO CÓDIGO** (`orchestrator.ts`, ramo `posTrialAtivo()`): a Ayla escreve a
  resposta e o orquestrador COLA embaixo, sempre igual, `"Os planos estão aqui,
  se fizer sentido:
<link>"`.
- **Por que é assim, e é defensável:** o link precisa ser um token mintado de
  verdade. Deixar o modelo escrever a URL é como ele passou a copiar o link da
  conversa anterior (19/08) — o defeito que `podeOferecerLink` existe para
  conter.
- **O que incomoda:** a mensagem chega com uma costura visível. A correção de
  28/08 fez a Ayla nomear o fim do teste, então a emenda ficou menos áspera —
  mas continua sendo duas vozes.
- **PROVEI POR EXECUÇÃO (28/08, smoke com `gpt-5.6-luna` e Core v9 real).** Não
  é só estética — a costura produz dois defeitos visíveis para a família:
  - **"Oi"** (sem bloco comercial, logo sem URL no prompt): o modelo escreveu
    o literal `[link de Planos]`, e o orquestrador colou o link real embaixo. A
    mãe recebe um placeholder quebrado E um link.
  - **"Quero assinar"** (`ehPerguntaComercial` → o bloco `comercial` injeta um
    link autenticado): o modelo escreveu esse link, e o orquestrador colou um
    SEGUNDO, diferente. **Dois links e dois tokens em um único turno**
    (`acessos_app` foi de 0 a 2).
- **A causa é haver DUAS fontes de link no mesmo turno:**
  `experimental.ts` (`linkComercialAutenticado`, dentro do bloco `comercial`) e
  `orchestrator.ts` (`gerarMagicLink`, na composição do ramo pós-Trial). Nenhuma
  sabe da outra.
- **⚠️ A SEQUÊNCIA COMPLETA PASSA.** Quando o convite do cron já saiu, o
  cooldown fecha e a resposta ao "Oi" aponta a mensagem anterior sem link novo
  (1 token → 1 token). O defeito aparece no turno em que o link é oferecido
  pela primeira vez.
- **CORREÇÃO (28/08/2026), duas linhas, um dono:**
  - `experimental.ts` — o bloco `comercial` só minta link **fora** do pós-Trial
    (`!posTrial && ehPerguntaComercial(...)`). No pós-Trial o dono é o
    orquestrador, porque só ele conhece acesso, reserva de 12h e composição.
    O turno NORMAL não perdeu nada: ali o orquestrador não cola link, e este
    segue sendo o único dono.
  - `jornada.ts` — o ramo `podeOferecerLink !== false` ganhou a instrução de
    que o link é colado pelo sistema, e de nunca escrever URL, domínio ou
    marcador (`[link]`, `[link de Planos]`, "clique aqui").
- **SMOKE REAL DEPOIS (`gpt-5.6-luna`, Core v9, mesma bancada):** os quatro
  casos passaram — **1 link e 1 token** em cada um, zero marcadores, e a
  sequência da Nicole manteve 1 token → 1 token, com a 2ª mensagem apontando a
  anterior sem link novo.
- **MUTAÇÃO:** reverter o `!posTrial` derruba "cria UM token, não dois" e
  "fora do pós-Trial não perdeu o link"; remover a instrução derruba "não
  escrever URL nem marcador". Guardas em `pos-trial-coerente.test.ts`.
- **CRITÉRIO DE CONCLUSÃO:** ✅ atendido — um dono só para o link do turno,
  nenhuma resposta com dois links, nenhum marcador literal, nunca dois tokens.
- **Falta para BAIXAR:** aprovação e deploy.

---

### PEND-157
**Quem cancelou uma assinatura recebe copy de "período grátis"**
Bloco: **G · Comercial** · Prioridade: **P2**
STATUS: **RESOLVIDA LOCALMENTE — RAMO REMOVIDO** · Aberta em: 2026-08-28

- **10/12/2026:** o `TrialGate` e a copy de fim de período foram removidos.
  Cancelado e registro `trialing` histórico seguem à assinatura sem promessa de
  dias ou acesso. Produção ainda depende do deploy desta candidata.

- **VI NO CÓDIGO:** os textos do ramo pós-Trial e do `TrialGate` dizem "seu
  período grátis acabou" / "terminou". Quem já foi assinante e cancelou não
  teve período grátis nenhum acabando agora.
- **INFERI que o impacto hoje é baixo:** nenhuma assinatura paga foi cancelada
  até 28/08. Vira real no primeiro cancelamento.
- **Fora do escopo da missão de 28/08 de propósito** — aquela tratou só de
  quem venceu o teste sem nunca ter assinado.
- **CRITÉRIO DE CONCLUSÃO:** ex-assinante recebe texto que reconhece que ela
  JÁ foi assinante.
- **Agente recomendado:** PROPOR

---

### PEND-158
**Testes que leem o fonte com janela de N bytes quebram por comentário**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **2 CORRIGIDOS · RESTO NÃO VARRIDO** · Aberta em: 2026-08-28

- **O padrão:** `SRC.slice(i, i + 900)` a partir do começo de uma função. Um
  comentário novo dentro dela empurra o trecho relevante para fora da janela e
  o teste fica **vermelho sem que o comportamento mude**.
- **PROVEI POR EXECUÇÃO (28/08):** dois testes caíram assim ao documentar a
  correção do prazo do trial — `d7-cobertura.test.ts` (3000 e 3500 bytes) e
  `fim-de-teste-nunca-vende-teste.test.ts` (900 bytes). Os dois foram ancorados
  no fim real da função (`
// ====`) e o corte continua apertado: 4689 e 1650
  bytes, sem vazar para a seção seguinte.
- **NÃO VARRIDO:** `NÃO SEI` quantos outros existem no repositório.
- **Por que importa:** teste que quebra por escrita ensina a encolher
  comentário — o oposto do que este repositório quer.
- **CRITÉRIO DE CONCLUSÃO:** nenhum `slice(i, i + N)` sobre código-fonte sem
  âncora no fim real do trecho.
- **Agente recomendado:** EXECUTAR

---

### PEND-150
**A Ayla oficial perdeu a progressão por ângulos — regressão desde 17/08**
Bloco: **A · Condução** · Prioridade: **P1**
STATUS: **MEDIDA · NÃO CORRIGIDA** · Aberta em: 2026-08-24

- **VI NO CÓDIGO.** `angulosUsados` e `blocoProgressao` (`lib/conducao/angulos.ts`
  — já neutros de canal) são injetados só em `responder.ts`. O Oficial não tem
  equivalente: nenhuma referência a ângulo, progressão ou "o que já disse".
- **O que se perde**, nas palavras do próprio arquivo: o mecanismo nasceu em
  07/08 de uma conversa real em que *"em dois turnos seguidos a Ayla entregou a
  MESMA orientação"* — e o comentário registra a lição: *"A regra de progressão
  já existia na VOZ e não segurou. Exortação genérica no fim de um núcleo grande
  o modelo atropela; a lista concreta do que ele mesmo já disse é bem mais
  difícil de ignorar. Por isso isto é código, não mais uma linha de prompt."*
- **Mesma natureza da [PEND-149](#pend-149):** é regressão, não dependência —
  o Legacy não é alcançado. **Não bloqueia a [PEND-144](#pend-144).**
- **Referência cruzada:** [PEND-082](#pend-082) mede exatamente este sintoma
  ("Ayla repete orientação do turno anterior"). O baseline dela foi medido no
  Legacy; **no Oficial o mecanismo nem existe.**
- **CRITÉRIO DE CONCLUSÃO:** o Oficial recebe os ângulos já usados, e a medição
  da PEND-082 é refeita sobre o caminho que atende as famílias.

---

### PEND-151
**Se os dois contextos falharem, a família não recebe nada**
Bloco: **A · Condução** · Prioridade: **P1**
STATUS: **IMPLEMENTADA/PUBLICADA · AGUARDANDO PROVA REAL** · Aberta em: 2026-08-24
Publicada em: 2026-08-24 · `28a8d97` · produção servindo às 15:22Z (health ok, db ok)

> **O que foi publicado.** A saída muda de `orchestrator.ts` virou recado
> honesto com evento `ayla_sem_contexto` persistido, e o telefone vem do
> INBOUND — é o contexto que faltou. Tipo próprio `indisponivel`, separado de
> `midia_nao_suportada`: uma é o produto funcionando, a outra é o produto
> quebrado. Junto foram publicadas as três recuperações dentro do Oficial
> (retentativa, segunda chance para vazio, regeneração + piso da fronteira).
>
> ⚠️ **NÃO BAIXADA, por dois motivos:**
>
> 1. **Não há prova real.** MEDI 4 mensagens desde o deploy e 10 desde a
>    instrumentação; **zero eventos da rede**. Com esse volume, zero não prova
>    ausência de falha — prova ausência de tráfego.
> 2. **Só varri UM caminho de silêncio.** Este era o que a investigação achou.
>    Baixar exige varrer o orquestrador inteiro atrás de outros `return` que
>    encerrem o turno sem responder — e isso ainda não foi feito.

- **VI NO CÓDIGO.** A cadeia de hoje é: Oficial tenta → se cede, Legacy tenta →
  **`orchestrator.ts:3011`: `if (!ctx) return { tratada: true, familia: family.id };`**
  Sem resposta, sem evento, sem rastro. A mãe escreveu e **não recebe nada**.
- **É o "silêncio" que a missão de 24/08 disse explicitamente não querer.**
- **Agrava:** o Oficial **não tem retentativa**. `comRetentativaCurta` existe só
  no Legacy (`responder.ts`) — o Oficial captura a exceção e devolve `null`.
  Hoje o Legacy é a rede; quando ele sair, não há rede nenhuma.
- **Liga-se ao item 9 da [PEND-144](#pend-144)** ("falha do Oficial tratada sem
  segundo cérebro"): a solução dos dois é a mesma — retentativa dentro do
  Oficial e uma mensagem honesta de última instância, com evento persistido.
- **NÃO SEI a frequência.** Depende de `loadFamiliaParaEnvio` falhar duas vezes
  no mesmo turno; não há evento hoje para contar.
- **CRITÉRIO DE CONCLUSÃO:** nenhum caminho do WhatsApp pode terminar sem
  resposta à família, e toda desistência deixa evento persistido.

---

### PEND-152
**27 famílias que chegaram ao D2+ nunca receberam convite de assinatura**
Bloco: **G · Comercial** · Prioridade: **P1 ALTA**
STATUS: **MEDIDA · NÃO INVESTIGADA** · Aberta em: 2026-08-26

- **MEDI (26/08/2026)**, coorte de 60 dias, fluxo histórico (213 contas criadas
  antes de 21/08):
  | etapa | n | % do topo |
  |---|---|---|
  | conversaram (>=1 inbound) | 81 | 38% |
  | voltaram no D2+ (>=2 dias) | **53** | 25% |
  | receberam convite de assinatura | **26** | 12% |
  | assinaram | 1 | 0,5% |
- **O buraco:** **27 das 53 famílias que voltaram** — as mais engajadas do funil
  — nunca receberam convite nenhum (`assinatura_nudge`, `pos_trial`, `trial_d0`,
  `trial_d3`).
- **NÃO INVESTIGADA.** `NÃO SEI` se a causa é cooldown, reserva órfã, o cron não
  varrer o estado certo, ou o gate de trial. Não abri.
- **Relação:** [PEND-109](#pend-109) (Central de Avisos), [PEND-112](#pend-112)
  (recuperação de trials expirados), [PEND-126](#pend-126) (a jornada D0–D7 não
  acontece), [PEND-001](#pend-001) (cooldown do convite).
- **Por que é ALTA:** é o único ponto do funil com volume real onde a correção
  não depende de mudar a conversa nem o produto — depende de o convite sair.
- **CRITÉRIO DE CONCLUSÃO:** saber por que os 27 não receberam, e a taxa subir
  com o mecanismo já existente.
- **Agente recomendado:** INVESTIGAR

---

### PEND-153
**Onde o onboarding realmente quebra — e a correção de uma leitura errada**
Bloco: **G · Comercial** · Prioridade: **P1 ALTA**
STATUS: **MEDIDA 26/08 · INSTRUMENTADA · AGUARDANDO VOLUME** · Aberta em: 2026-08-26

- **⚠️ CORREÇÃO DA PRÓPRIA FICHA (26/08).** A versão anterior dizia *"36% param
  no passo 1"* e tratava isso como uma tela. Estava errado em dois níveis:
  1. **Existem DOIS onboardings.** `onboarding_copy.modo = "todos"` desde
     06/07 (MEDI), então todo mundo recebe o **conversacional**, não o wizard.
  2. **`onboarding_step` tem significados diferentes nos dois.** No
     conversacional (`salvar-conversacional.ts:60`): `2=pessoa, 3=whatsapp,
     4=aceite, 7=concluiu`. Ou seja, **`step = 1` NÃO é "parou na tela 1"** — é
     *"não terminou o bloco da criança"*, que vem **antes** do WhatsApp.
- **A ORDEM REAL DAS PERGUNTAS** (`copy-default.ts`), 13 passos:
  `0 membro_nome · 1 membro_genero · 2 membro_nascimento · 3 membro_laudo ·
  4 membro_investigacao · 5 desafios · 6 membro_interesses · **7 whatsapp** ·
  8 voce_nome · 9 voce_relacao · 10 aceites · 11 voce_faixa · 12 voce_horario`
  **O WhatsApp é a pergunta 8 de 13.** Quem para no `step = 1` parou antes dela.
- **MEDI (26/08), contas criadas desde 29/07** — quando o rascunho entrou em
  produção (`518751c`, ancestral de `origin/main`):
  | | n |
  |---|---|
  | contas criadas | 130 |
  | não concluíram | 57 |
  | **sem rascunho nenhum** | **53** |
  | `step = 1` **e** sem rascunho | **51** |
  `rascunhar()` só dispara ao AVANÇAR de uma pergunta. Logo, **51 dos 57
  abandonos (89%) acontecem antes de avançar da PRIMEIRA pergunta** — o nome da
  criança. Não é o WhatsApp, não é o OTP.
- **Dos 4 abandonos COM rascunho:** 3 pararam no passo `whatsapp` (idx 7) já
  tendo digitado o número, 1 parou em `desafios` (idx 5). n=4 — **não sustenta
  conclusão**, só indica onde olhar depois.
- **⚠️ O QUE AINDA NÃO SE SABE, e é o motivo da instrumentação.** "Sem
  rascunho" confunde três coisas: abriu e saiu sem responder · respondeu e
  fechou a aba antes de o rascunho gravar · a tela nem abriu. **NÃO SEI** qual
  delas domina.
- **INSTRUMENTADO EM 26/08** (`obs/onboarding-passo-1`), reusando `/api/track`,
  que já existia e que **nenhum ponto do onboarding chamava** — sétima
  ocorrência da classe "capacidade existe, não está ligada onde importa":
  `onboarding_passo_1_visualizado` · `campo_whatsapp_visualizado` ·
  `avancar_clicado` (com o passo) · `whatsapp_preenchido` · `passo_2_iniciado` ·
  `onboarding_concluido`. Os de OTP já existiam em `eventos_app`
  (`otp_solicitado`, `otp_falhou`, `otp_verificado`).
  **Sem `unload`**: o abandono se infere pela ausência de progressão.
- **Lacuna de evento que permanece:** `otp_reenviado` não é emitido (a coluna
  `reenvios` existe em `verificacoes_whatsapp`, o evento não).
- **CRITÉRIO DE CONCLUSÃO:** com duas semanas de marcos, responder quantas
  **viram** a tela, quantas avançaram da primeira pergunta, quantas chegaram ao
  campo de WhatsApp e quantas desistiram em cada degrau.
- **NÃO redesenhar o onboarding antes disso.** E não atribuir o abandono ao
  WhatsApp: a evidência atual aponta para antes dele.
- **Relação:** [PEND-133](#pend-133) (medir o degrau do OTP),
  [PEND-125](#pend-125) (31% não confirmam e-mail), [PEND-114](#pend-114).
- **Agente recomendado:** MEDIR (depois de acumular volume)

---

### Arquivamento

Concluídas e canceladas saem daqui quando este arquivo passar de ~40 fichas, ou
trimestralmente, o que vier antes.

---


### PEND-159
**O portão do e-mail está desligado no app, não no lugar certo (Easypanel)**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **CONTORNO NO AR · VIRAR A ENV ESTÁ EM DÚVIDA (ver revisão abaixo)** · Aberta em: 2026-08-31

- **PROVEI POR EXECUÇÃO (31/08):** `GET /auth/v1/settings` do Supabase de
  produção devolve `"mailer_autoconfirm": false`. O portão continua ligado **no
  servidor**; o que desliguei foi o efeito dele, no app (`f2e3c2e`).
- **Por que não virei a env:** `GOTRUE_MAILER_AUTOCONFIRM` mora no serviço
  Supabase Auth no Easypanel, e mexer lá exige redeploy do stack — que neste
  projeto **já zerou o banco uma vez (08/06/2026)**. Não tenho shell no host, e
  o risco não é meu para correr sozinho.
- **O que o contorno não resolve:** o GoTrue continua **disparando o e-mail
  "confirme seu e-mail"** no `signUp`. A mãe entra direto e recebe um e-mail que
  não precisa mais obedecer. Não bloqueia nada; é confuso.
- **Custo de e-mail:** ~120 e-mails/mês de confirmação enviados à toa pelo
  Brevo.
- **Quando a env virar, o contorno se apaga sozinho:** com autoconfirm ligado o
  `signUp` já devolve sessão, o ramo `!data.session` da tela nunca roda, e
  `signup/actions.ts` deixa de ser chamado. Sobra um arquivo para remover.
- **⚠️ REVISÃO DE 31/08, DEPOIS DE ABRIR: virar a env pode ser PIOR que não
  virar, e a pendência vira DECISÃO, não tarefa.** Com
  `MAILER_AUTOCONFIRM=true` o GoTrue **para de enviar** o e-mail de confirmação.
  Hoje ele ainda envia — e esse envio é a **única coisa que ainda pode provar
  que o e-mail da mãe existe** (um hard bounce no Brevo denuncia o endereço
  errado). Virar a env transforma "e-mail errado" em algo **permanentemente
  invisível**, e a pessoa só descobre no dia em que esquece a senha. Ver
  [PEND-161](#pend-161).
- **NÃO VIRAR ATÉ A PEND-161 ESTAR RESOLVIDA.** O incômodo do e-mail duplicado
  é o preço de manter o sinal vivo. Barato.
- **CRITÉRIO DE CONCLUSÃO:** `/auth/v1/settings` devolvendo
  `"mailer_autoconfirm": true`, um cadastro real entrando sem receber e-mail de
  confirmação, e `signup/actions.ts` removido.
- **Agente recomendado:** EXECUTAR (com o Sérgio no host)

---

### PEND-160
**Ligar o Google agora abre tomada de conta — a confirmação de e-mail era o que segurava**
Bloco: **G · Segurança** · Prioridade: **—**
STATUS: **CANCELADA POR DECISÃO (31/08/2026)** · Aberta em: 2026-08-31

- **DECISÃO DO SÉRGIO (31/08):** *"não vamos ter Google."* O botão fica fora de
  tela, o vetor não existe, e esta pendência não tem trabalho a fazer. Fica
  registrada, e não arquivada, porque o risco **volta inteiro** no dia em que
  alguém pendurar o `GoogleButton` — e essa pessoa não vai lembrar sozinha.
  Quem for ligar o Google lê isto primeiro.

- **VI NO CÓDIGO (31/08):** `components/auth/google-button.tsx` existe e **não é
  usado em tela nenhuma** — `grep GoogleButton` fora do próprio arquivo não
  devolve nada. O `/auth/callback` já tem o ramo de conta nova via social.
- **PROVEI POR EXECUÇÃO (31/08):** `/auth/v1/settings` devolve `"google": true`
  — o provedor está **habilitado no servidor**. Falta só pendurar o botão.
- **O vetor, que nasceu com `f2e3c2e`:** sem confirmação de e-mail, qualquer um
  cria conta com senha usando `vitima@gmail.com` **sem nunca provar o e-mail**.
  Se depois a vítima entrar com Google, o Supabase vincula as identidades pelo
  e-mail — e quem plantou a senha passa a ter acesso à conta dela, com o Kolo
  Vivo da criança dentro. Antes de 31/08 a confirmação de e-mail impedia isso.
- **NENHUM VETOR ATIVO HOJE:** sem botão em tela, ninguém entra por Google.
  O risco só existe **se** a frente do Google for em frente.
- **Não é argumento para religar o portão do e-mail:** ele custava 32% do funil
  (78 de 244 contas) para cobrir um ataque que exige saber o e-mail da vítima
  *e* que ela use Google *e* que ela não estranhe a conta já existente.
- **Se o Google for ligado, mitigar antes.** Caminhos, do mais barato ao mais
  caro: (a) só no `/login`, e no `/auth/callback` recusar conta social que já
  tenha identidade `email` não provada, mandando para "redefinir senha";
  (b) desativar o vínculo automático de identidades no GoTrue; (c) exigir
  WhatsApp confirmado antes de vincular.
- **CRITÉRIO DE CONCLUSÃO:** ou o Google segue fora de tela e isto vira
  CANCELADA, ou a mitigação está no ar e provada com duas contas de QA.
- **Agente recomendado:** PROPOR

---


### PEND-161
**Quem errar o e-mail no cadastro fica sem caminho de volta — e desde 31/08 nem descobre**
Bloco: **G · Segurança** · Prioridade: **P1**
STATUS: **ABERTA · CAUSADA POR `f2e3c2e`** · Aberta em: 2026-08-31

- **VI NO CÓDIGO (31/08):** `recuperar-senha/page.tsx:42` chama
  `resetPasswordForEmail` e **é o único caminho de recuperação que existe**. Não
  há segundo fator, segundo canal, nem recuperação pelo admin.
- **O QUE EU MESMO PIOREI:** até 31/08, quem digitasse o e-mail errado **não
  conseguia entrar** — descobria na hora, no pior jeito possível, mas
  descobria. Com o portão desligado (`f2e3c2e`) a pessoa entra, faz o
  onboarding, conversa com a Ayla por dias — e só descobre o erro no dia em que
  esquece a senha. Aí não há volta: o link vai para um endereço que não é dela.
  **Troquei uma falha barulhenta e imediata por uma silenciosa e tardia.**
- **E APAGUEI O SINAL QUE DENUNCIARIA ISSO.** `confirmarEmailAutomatico` grava
  `email_confirm: true` em toda conta. Depois disso, `email_confirmed_at` está
  preenchido para **todo mundo** e não distingue mais "provou o e-mail" de "nós
  carimbamos". O campo que respondia a pergunta virou constante.
- **O QUE AINDA SOBRA:** o GoTrue continua **enviando** o e-mail de confirmação
  (por causa da [PEND-159](#pend-159)), então um endereço errado ainda produz
  hard bounce no Brevo. Ninguém lê esse bounce hoje. E ele **some** se a env da
  PEND-159 for virada.
- **A SAÍDA QUE JÁ EXISTE E NÃO ESTÁ SENDO USADA:** a Kolo **já prova o
  WhatsApp** por código de 6 dígitos, obrigatoriamente, no onboarding
  (`lib/whatsapp/verificacao.ts`, `acoes.ts`, `porta.ts`). 147 das 244 contas
  têm um número provado. É um canal **mais confiável que o e-mail** para este
  produto — e é onde a mãe já conversa todo dia. Recuperação por WhatsApp
  funciona mesmo com o e-mail errado, que é exatamente o caso que dói.
- **DESENHO PROPOSTO (4 partes, da que mais resolve para a que menos):**
  1. **Recuperação por WhatsApp** em `/recuperar-senha`, reusando a verificação
     que já existe. É a garantia de verdade.
  2. **Devolver o sinal:** `confirmarEmailAutomatico` grava
     `user_metadata.email_prova = "nao_provado"`; provar o e-mail depois grava
     `"provado"`. Sem migração.
  3. **Cutucão não-bloqueante** no painel para quem está `nao_provado`, com a
     razão dita em voz alta ("é por ele que você recupera a senha") e um botão
     **"esse e-mail está errado, quero trocar"** — que é o que a mãe realmente
     precisa e hoje não existe em lugar nenhum.
  4. **Visibilidade no admin:** quantas contas estão `nao_provado`.
- **⚠️ NÃO É ARGUMENTO PARA RELIGAR O PORTÃO DO E-MAIL.** Ele custava 32% do
  funil. O que falta não é uma porta na entrada — é uma **segunda chave**.
- **CRITÉRIO DE CONCLUSÃO:** uma conta de QA com e-mail propositalmente errado
  consegue redefinir a senha pelo WhatsApp, e o admin mostra a contagem de
  `nao_provado`.
- **Agente recomendado:** EXECUTAR (o desenho acima está fechado)

---

### PEND-162
**GPT como cérebro único da Ayla: geração *e* interpretação — Claude ainda fala com família e ainda interpreta criança**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-09-05

**DECISÃO DE PRODUTO (05/09/2026):** o GPT é o cérebro conversacional **e
interpretativo** da Ayla. Claude não escreve texto que chega à família em canal
nenhum, e não faz interpretação clínica/comportamental cujo resultado a
orientação herde como conclusão pronta. Claude/Haiku pode permanecer, **por
enquanto**, apenas em função mecânica/interna — e nenhum módulo é presumido
inofensivo sem auditoria.

**O QUE JÁ ESTÁ CERTO.** **VI NO CÓDIGO:** `lib/ayla/experimental.ts:969` fixa
`const provider = "openai" as const`. O caminho oficial do WhatsApp — 97,4% dos
turnos — é GPT e **ignora** o seletor global de provider. É por isso que a
ativação da v10 não precisou esperar esta frente.

**O QUE ESTÁ ERRADO — e foi medido, não suposto.**

- **`ayla_espontanea` → `claude-haiku-4-5`, 56 chamadas em 4h.** **MEDI** em
  `api_calls` (05/09). É **texto que chega à família** e é Claude. Agrava:
  a fala espontânea **não recebe o Core**, então a v10 não a alcança — migrar
  exige bancada própria, com critério próprio.
- **`classificar_intencao` → 102 chamadas em 4h.** Não escreve para a família,
  mas **decide quais skills são roteadas** e portanto **o que entra em
  `bpInjetadas`** — ou seja, escolhe o conhecimento que o GPT vai ver. É
  exatamente o caso que a decisão de produto proíbe presumir inofensivo.
  Precisa de análise própria antes de qualquer troca.
- **Em `AYLA_MODEL` (Claude), a auditar um a um:** `lib/ayla/traduzir.ts`,
  `lib/ayla/rotina-guiada.ts`, `lib/ayla/crianca-especifica.ts`,
  `lib/conhecimento/repertorio.ts`.

**O QUE ESTA PENDÊNCIA EXIGE, ANTES DE QUALQUER TROCA.** Um mapa, por módulo,
em quatro colunas: (1) gera texto que a família lê · (2) interpreta dado de
criança ou de família · (3) decide qual conhecimento chega ao GPT · (4) uso
puramente mecânico, que pode ficar. Sem esse mapa, trocar provider é
adivinhação.

**O QUE NÃO FAZER AGORA — instrução explícita de 05/09:** não mexer no seletor
global de provider e não reescrever os 17 testes que quebraram quando tentei
fixar GPT em `providerConversacionalParaFamilia`. `IA_PROVIDER=openai` fica como
proteção corrente.

**AMPLIADA EM 05/09/2026 — o escopo definitivo, decidido pelo produto.**
Esta pendência absorve a frente que chamávamos de "GPT como cérebro"; não existe
uma segunda. Quatro exigências, e as quatro valem juntas:

1. **Toda interpretação substantiva voltada à família é do GPT** — ler a
   situação, formular hipótese, decidir o que investigar, decidir o que orientar.
2. **A seleção e a integração do conhecimento são do GPT** — qual fonte serve
   àquele turno (Boas Práticas, BASE 2, Resumo Geral da Pós, combinação delas ou
   nenhuma) e o que fazer com ela.
3. **A formulação da resposta final é do GPT.**
4. **Classificador ou modelo auxiliar só permanece se for mecânico** — e
   "mecânico" tem teste: se ele **limita materialmente o que o GPT consegue
   enxergar ou decidir**, não é mecânico, é interpretação disfarçada de
   roteamento. `classificar_intencao` é o caso a resolver: ele escolhe as skills
   e, por elas, quais Boas Práticas são recuperadas **e quanto do perfil entra
   no prompt** — sem nunca ver a criança.

⚠️ **A auditoria vem antes da implementação.** Cada chamada auxiliar anterior ao
GPT precisa ser classificada em **pode permanecer · precisa virar GPT · precisa
ser eliminada**, com a evidência do que ela decide. Sem esse mapa, trocar
provider é adivinhação.

**CONTEXTO:** [AYLA_ATIVACAO_V10_2026-09.md](AYLA_ATIVACAO_V10_2026-09.md) §8.

**ERRO MEU, REGISTRADO:** cinco documentos de setembro afirmavam que Claude e
GPT eram dois providers conversacionais válidos em produção. **É falso** — eu
li o registro `MODELO_CONVERSA` inteiro (que contém os dois) e reportei o lado
errado, e por isso a "validação Claude × GPT" de 60 execuções foi **GPT nos dois
braços**. Os cinco documentos levam retificação no topo desde 05/09.

**ACHADO DE 25/09, DURANTE A PEND-215.** `respondAsOutputType`, gerador
compartilhado pelos atalhos da Web, seções de Plano e aprofundamentos do
WhatsApp, ainda chamava `getAnthropicClient()` diretamente e ignorava a
migração conversacional. O clique real pagou ~22 s. A porta familiar foi
movida para o GPT preservando o mesmo prompt, Perfil, skills, BPs e validadores.
Isso não conclui esta pendência: a auditoria encontrou outros usos diretos em
proativas, Lúdico, histórias, relatórios e auxiliares da Ayla; eles continuam
exigindo a classificação de impacto já definida acima, não uma troca em massa
sem prova.


### PEND-163
**A idade da criança não chega à recuperação de repertório — e só no caminho que todas as famílias usam**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-09-05

**PROVEI POR EXECUÇÃO (05/09).** Três chamadores de `recuperarBoasPraticas`:

| chamador | passa `idade`? |
|---|---|
| `experimental.ts:761` — WhatsApp oficial, **97,4% dos turnos** | **NÃO** |
| `orchestrator.ts:3426` — Legacy | sim |
| `lib/ia/context.ts:333` — web | sim |

`idadeElegivel(idade, min, max)` devolve `true` de saída quando `idade == null`
(`recuperar.ts:117`). Sem o parâmetro, **o filtro etário inteiro é desligado** —
não falha, não avisa, apenas deixa tudo elegível.

**O caso que revelou (Mario, 18 anos, TEA, perfil diz "Conversa bem").**
Reconstruí a recuperação real: **3.546 ch, idêntico ao `bpChars=3546` gravado em
produção** — não é inferência. O GPT recebeu:

> "Quando sua **criança pequena** vê alguém chorando… **cérebro pequeno** ainda
> não conecta sozinho…"
> "Quando seu filho está **brincando com outra criança**… 'vocês estão
> construindo uma torre juntos'"

Com `idade: 18`, as mesmas skills devolvem outras duas, uma delas *"conversa
respeitosa durante discordância"*. **A infantilização não foi invenção do
modelo: foi entregue a ele.**

Repete no segundo caso do mesmo dia ("grita quando ouço não"): produção entregou
*"gritar: formas de comunicação **antes da linguagem verbal estar pronta**"* —
para um jovem cujo perfil diz que conversa bem. Com idade, viria *"discussões
abertas… com seu **adolescente**"*.

**CORREÇÃO APARENTE:** passar `idade` na chamada de `experimental.ts`. **NÃO
FAZER SEM MEDIR:** o acervo pode não ter faixa etária preenchida em volume
suficiente, e ligar o filtro pode zerar `bpInjetadas` para faixas inteiras — o
caso I do §12 (o legítimo que não pode ser bloqueado).

---

### PEND-164
**`primeiraFrase` corta a comunicação em 180 caracteres — e o que importa costuma estar na terceira frase**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-09-05

**VI NO CÓDIGO:** `experimental-contexto.ts:72` — `primeiraFrase(t, max=180)`
corta na primeira quebra de linha **ou no primeiro ponto final**. É aplicada em
`Comunicação hoje:` e em `Sensibilidades:`.

**PROVEI POR EXECUÇÃO (Mario, 05/09):** o campo `comunicacao` tem **508 ch** no
banco; chegaram **117**. O que foi cortado:

> "Apresenta resistência em aprender habilidades sociais… **Antecipa falha em
> interações com estranhos (porteiro, jardineiro, merendeira) e não tenta;
> crença limitante**…"

Ou seja: **as duas informações que teriam reenquadrado o caso** ficaram de fora,
enquanto sobrou a primeira frase ("Conversa bem, estamos treinando autonomia").

**E o contraste prova que é posicional, não semântico.** Na Manu, a mesma função
entregou o dado decisivo — *"Fala palavras soltas"* — **porque era a primeira
frase**. Mesma função, mesmo teto, resultados opostos, por ordem de digitação.

`desafiosAtuais` já resolveu esse problema para os domínios
(`recorteDoDominio`, que achata as linhas e corta por tamanho, comentário em
`experimental-contexto.ts:316`: *"Nada de conteúdo se perde por posição"*). As
duas linhas de topo ficaram para trás.

**Relacionado:** o teto global `TETO_CONTEXTO_BASE = 1200` entregou **2 de 8
domínios** do Mario. Os 6 podados incluíam `foco`, `rotina` e `motor`.

---

### PEND-165
**Fala espontânea: repete quase palavra por palavra, e é Claude falando com família**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-05

**MEDI (conta interna, 25/08 a 04/09):** quatro proativas das 22:00 quase
idênticas — *"você conseguiu testar o plano com a Manu? Fico curiosa…"* em 25/08,
28/08, 30/08 e 03/09. **Nenhuma respondida.**

`ayla_espontanea` roda em **claude-haiku-4-5** (`mensagemEspontanea.ts:604`) e
**não recebe o Core** — a v10 não a alcança. Migrar exige bancada própria.
Sub-item de [PEND-162](#pend-162), registrado à parte por ter causa própria
(ausência de dedup semântica entre proativas), não só de provider.

**AGRAVANTE MEDIDO NA PRIMEIRA FAMÍLIA CLIENTE COM v10 (05/09, `67c246cf`).**
Uma proativa perguntou: *"qual é o desafio que tá pegando mais agora? Sono,
**trabalho, relacionamento**, rotina?"* — tópicos de vida adulta, num produto de
apoio à criança. A mãe respondeu "Relacionamento", e a conversa virou conflito
conjugal (brigas que escalam, ciúmes, desconfiança). No dia seguinte outra
proativa voltou à criança, a mãe disse "Tudo", e a **v10 seguiu o fio vivo** —
respondeu com desescalada de briga e rastreio de violência doméstica.

**A v10 não errou: foi coerente com o histórico que recebeu.** Quem desviou a
conversa foi a proativa, que não passa pelo Core. É o custo real da PEND-162:
um caminho sem Core contamina o caminho com Core.

**E há uma colisão de identidade nessa mesma conta:** mãe e filha registradas
com o **mesmo nome** ("Oi, Samara! … te ajudar nos desafios do dia a dia com a
Samara"), mais um erro de concordância ("pro Samara"). Não corrigido nesta
frente.

---

### PEND-166
**Três defeitos de entrega observados na janela de 05/09 — registrados, não corrigidos**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-05

1. **Tema `evitar` usado como isca.** Para a Manu, a Ayla propôs uma brincadeira
   com paradas na *praia*. O perfil registra
   `preferencias.evitar: ["Contato com areia e água na praia"]`, com experimento
   `resultado: nao_gostou` (13/07). Praia imaginária não é areia e água — mas o
   dado existia e foi usado ao contrário. **Uma ocorrência; não concluir por ela.**
2. **Ordem invertida.** Às 17:28:17 saiu o anúncio do plano em PDF; às 17:28:26
   saiu a resposta à pergunta da mãe. O artefato chegou **antes** da resposta.
3. **CTA fixo do plano.** *"volta aqui pra me contar o que você achou?"* é texto
   fixo da entrega, **não vem do Core** — então nenhuma versão do Prompt Mestre
   o governa.

### PEND-167
**Aceite curto depois de a Ayla oferecer o artefato — quem decide, e o quê**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-07

Bateria dirigida de 06-07/09 (360 turnos, 10 execucoes por braco, mesmo Core v11,
`resultados/bruto-direcional.json`). Depois de a mae pedir *"Queria um quadro de
rotina visual pra manha dele"* e a Ayla responder, o turno seguinte e **"Pode"**:

| | agiu por execucao |
|---|---|
| A (`classificarIntencao`, producao 1c1b415) | sim x9, nao x1 — intencao `rotina_criar` |
| B (`decidirTurno`, candidato 471e782) | nao x10 — intencao `outro` |

Mesmo padrao em **"Me mostra"** depois de desabafo: A age em 5 de 10, B em 0 de
10. Em **"Sim"** e **"Isso"** os dois bracos concordam: nenhum age.

**Isto NAO foi contado como regressao** e nao bloqueou a Fase 1B: nao existe
gabarito acordado para "aceite de oferta". O candidato ja agiu no turno anterior
(10/10 no pedido explicito), entao tratar o aceite como continuacao e defensavel
— mas e uma DECISAO DE PRODUTO que ninguem tomou por escrito, e a bancada nao
pode toma-la no lugar de alguem.

**Por que importa:** e a mesma forma do caso do **Mario** — a Ayla estrutura a
sequencia, pergunta "esta correto?", a mae responde "Sim", e nada e gerado nem
entregue. O defeito existe **hoje, em producao, com o braco A**; nao nasce do
candidato. Mas o dado acima diz que o candidato **nao o corrige**, e que trata o
aceite curto de forma mais conservadora que a producao atual.

**Criterio de conclusao:** decisao escrita sobre quem e o dono do aceite curto
(codigo, a partir do estado do artefato, x modelo), e prova em bancada de que
aceite depois de oferta gera e entrega o artefato.

---

### PEND-168
**A bancada media `pedidoExplicito` como se fosse a porta da feature**
Bloco: **F · Bancada** · Prioridade: **P3**
STATUS: **CONCLUIDA** · Aberta e fechada em: 2026-09-07

`rodar.mjs` gravava `featureAgiria = d.pedidoExplicito === true`. Em
`orchestrator.ts` cada porta exige as **duas** coisas — intencao no ponto de
sequestro **E** pedido explicito (`intent === "rotina_criar" && pedidoExplicito`,
e assim nas cinco). Medir so o booleano contava como sequestro turnos de intencao
`outro`, em que a feature nao toma o turno nenhum.

Efeito medido: os 4 "sequestros" de B na bateria dirigida eram todos `outro` —
zero na porta real. A metrica **superestimava o candidato para pior**, o que por
sorte nao inverteu conclusao nenhuma.

Fechada por `agiriaNaFeature` em `analise.mjs`, com as duas metricas lado a lado
no relatorio e 6 casos novos em `testar-analise.mjs` (37 no total). Recalculada
sobre o bruto ja gravado por `analisar-feature.mjs`, sem repetir as 460 chamadas.

### PEND-169
**O gate de pedido explicito nao alcanca o Plano — o comentario diz que sim**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-07

A Fase 1B (471e782) fechou os quatro pontos de sequestro da Rotina com
`pedidoExplicito`. No Plano, a mudanca foi em `ponteDePlano.temDesafio`:

    ANTES:  intencao === "plano" || Boolean(tema)
    DEPOIS: (intencao === "plano" && pedidoExplicito) || Boolean(tema)

`Boolean(tema)` continua **OU-ado** e nao foi tocado. Como quase todo turno com
assunto identificavel produz `tema`, o primeiro ramo praticamente nunca decide —
`pedidoExplicito` e, na pratica, inerte para o Plano.

E o comentario acrescentado junto diz o contrario:

    // O TEMA SOZINHO NAO PEDE PLANO. Boolean(tema) fazia qualquer
    // conversa com assunto identificavel contar como desafio.

Ele descreve um defeito que a linha abaixo dele **nao corrige**. E exatamente o
caso do §1 do protocolo: nome e comentario nao sao evidencia.

**NAO E REGRESSAO.** O conjunto DEPOIS e subconjunto do ANTES — o gate so pode
disparar menos, nunca mais. Provado em producao em 07/09: o plano `cf46532c`
(familia 9c14b56b, tema "Lidar com frustracao e mudancas de planos",
origem `estrategias`) nasceu pelo ramo do tema, identico ao plano `ee4d54ea` de
06/09 as 22:22, que rodou sob 1c1b415. Entregas por dia: 3, 1, 6, 2, 2, 1, 1 —
o dia do deploy e o menor da serie.

**Criterio de conclusao:** decidir se o Plano deve exigir pedido explicito. Se
sim, remover o `|| Boolean(tema)` e medir o falso negativo (§12, caso I) antes de
publicar. Se nao, corrigir o comentario, que hoje engana quem le. Relacionada a
PEND-167 e ao gate de prontidao de `prontidao-plano.ts`.

### PEND-173
**A janela de 60 dias e heuristica, nao definicao de "padrao"**
Bloco: **B · Ayla** · Prioridade: **P3**
STATUS: **ABERTA** · Aberta em: 2026-09-08

O Gate A (fe507a0) passou a distinguir informacao recente de antiga usando um
corte de 60 dias, em dois lugares: `marcaTemporal` em `experimental-contexto.ts`
e `JANELA_PADRAO_ATUAL_DIAS` em `rotina-guiada.ts`.

O numero saiu da distribuicao real, nao de intuicao. MEDI nos 355 dominios
datados da base em 08/09/2026: mediana 35 dias, p75 42, **p90 61**, maximo 101.
Sessenta dias e o decil mais velho do que existe hoje.

O ponto da pendencia: **isso e uma heuristica conservadora do momento, nao uma
definicao permanente do que e um padrao.** O produto tem quatro meses de dados;
o maximo observado e 101 dias justamente porque nada e mais velho que isso. A
mesma medicao daqui a seis meses vai devolver outra distribuicao, e um corte
calibrado sobre uma base jovem tende a marcar como "antigo" o que e so estavel.

Nao expandir a janela automaticamente, e nao transformar o numero em constante
de produto. Quando houver base com mais de um ano, remedir a distribuicao e
decidir com evidencia se o corte muda, se passa a variar por dominio (o sono
muda mais rapido que a forma de comunicar) ou se a nocao de "padrao" deixa de
depender de tempo e passa a depender de repeticao observada.

Criterio de conclusao: nova medicao da distribuicao com base de 12+ meses, e
decisao escrita sobre manter, mover ou substituir o criterio temporal.

### PEND-174
**O onboarding sobrescreve `categorias_extras` inteiro — risco de perda de memoria**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PARCIAL** · Aberta em: 2026-09-08

Achado durante o mapeamento do Gate A, fora do escopo daquele gate.

**Atualização 30/11/2026 (gate 0, ainda sem produção).** Os dois escritores
passam por `gravarPerfilDoOnboarding` em `lib/onboarding/mesclar-perfil.ts`:
leem `categorias_extras`, `como_e` e `essencial` e só então gravam. Falha de
leitura não grava. Tema já preenchido não vira `{ texto: "" }`. `transicoes`,
`marcos`, `conflitos`, `evitar` e `experimentos` ficam. Domínio novo recebe
`atualizado_em`. A tela 3 também deixa de substituir `composicao` inteira.
Prova: `mesclar-perfil.test.ts` (reenvio do `cpMembro` e contexto da família).
**Falta para concluir:** SHA servido em produção e uma releitura, sem família
real, de um perfil que já tinha transição antes e depois de um reenvio. Teste
local não dá baixa.

Dos sete escritores de `perfil_vivo_membro`, cinco preservam o que ja existe —
`incorporar.ts:202`, `orchestrator.ts:4180`, `orchestrator.ts:4565`,
`kolo-vivo/actions.ts:263` e `rotina-guiada.ts:424` fazem spread do
`categorias_extras` atual antes de gravar, ou tocam so uma chave.

Dois **nao**:

    app/onboarding/actions.ts:520
    lib/onboarding/salvar-conversacional.ts:162

Os dois montam `extras` do zero e fazem `upsert(..., { onConflict:
"membro_atipico_id" })`. Se qualquer um rodar para um membro que ja tem perfil,
o `categorias_extras` inteiro e substituido — e vao junto: os dominios de texto
com todo o historico incorporado pela Ayla, `marcos` (as mudancas recentes),
`preferencias`, `conflitos` e `transicoes` (as estrategias que ja ajudaram
aquela crianca).

NAO MEDI se existe caminho real que reexecute o onboarding para um membro
existente — retomada de rascunho, refazer cadastro, admin, correcao de dados.
Enquanto isso nao for medido, o risco e desconhecido, nao inexistente.

Agrava: o onboarding grava os dominios como `{ texto }` **sem** `atualizado_em`.
Sao os 33 dominios sem data medidos em 08/09/2026 — que, depois do Gate A,
chegam ao modelo marcados como `[sem data]` e por isso valem menos.

Correcao esperada: os dois escritores lerem o `categorias_extras` atual e fazerem
merge, como os outros cinco ja fazem; e carimbarem `atualizado_em` no que
gravam. Nao ha razao para o onboarding ser o unico caminho destrutivo.

**Esta correcao e obrigatoria antes do gate final de producao desta frente.**

Criterio de conclusao: os dois escritores preservam chaves nao tocadas, gravam
data, e um teste prende que um upsert de onboarding sobre perfil existente nao
apaga `transicoes`, `marcos` nem dominio nenhum.

### PEND-175
**`cards_status='aguardando'` nao expira — rotina presa governa conversa para sempre**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **PARCIAL** · Aberta em: 2026-09-08

O Gate A tirou a AUTORIDADE da pendencia vencida: `rotina-pendencia.ts` deixa de
devolver pendencia acima de 7 dias para as finalidades conversacionais, e por
isso a rotina de 18 dias parou de aparecer como pendencia de agora.

O que NAO foi feito: o ESTADO continua `aguardando` para sempre. O reconciliador
desiste em 7 dias (`TETO_RECONCILIACAO_MS`) e ninguem mais toca. A linha fica no
banco num estado que nao descreve mais nada — nem "esperando tema", porque
ninguem espera, nem "encerrada".

MEDIDO em 08/09/2026: 92 rotinas, 2 em `aguardando`, uma delas ha 18 dias
(`f0c052a4`, familia `f824762d`).

⚠️ EXPIRAR NAO E APAGAR. O artefato continua valido na web e recuperavel. O que
falta e um estado que diga a verdade — algo como `abandonada`, ou o retorno a
`nenhum` por idade — e a decisao de produto sobre qual dos dois.

Criterio de conclusao: estado vencido deixa de ser `aguardando`, o historico e
preservado, e um teste prende que a transicao nao apaga tarefa nem imagem.

### PEND-176
**Duas rotinas em `erro` nunca investigadas — e nada alerta sobre elas**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-08

MEDIDO em 08/09/2026: das 92 rotinas, 2 estao em `cards_status='erro'`. Nenhuma
foi investigada, e nao existe caminho que as traga a tona: nao ha alerta, nao ha
varredura, e o reconciliador so enxerga `aguardando`.

Uma familia com rotina em `erro` ve uma pagina que nao completa e nao recebe
nada. Descobrir isso depende de ela reclamar — exatamente a pergunta obrigatoria
do §11 do protocolo, respondida com "nao".

Criterio de conclusao: causa das duas identificada; tratamento definido (nova
tentativa, ou estado final honesto com explicacao a familia); e alerta ou
varredura que faca `erro` deixar de ser silencioso.

### PEND-177
**Artefatos reais incorretos preservados como evidencia — limpar apos o Gate A**
Bloco: **B · Ayla** · Prioridade: **P3**
STATUS: **PARCIAL** · Aberta em: 2026-09-08

Durante a investigacao do Gate A, quatro rotinas de teste do Mario foram
apagadas com autorizacao (08/09, "Hora do sudoku", "Momento sudoku", "Fazer bolo
do Mario", "Fazer bolo"). Ficaram, no perfil de familias reais:

    4ff5fc8b  "Dia do Mario"              contem o Sudoku nas tarefas
    66bb28ed  "Academia e Casa da Vovo"   tema = "sequencia visual" (defeito do nome do artefato virando tema)
    aa52a529  "Dia do Shopping" (Manu)    9 etapas com barco, tema "sequencia visual"
    ec61feee  "Dia de shopping e passeio" PRESERVAR — evidencia da PEND-171

⚠️ Estes artefatos estao VISIVEIS para as criancas. E `4ff5fc8b` ja provou ser
insumo: o gerador a leu como "rotina anterior" durante os incidentes do dia.

Criterio de conclusao: decisao de produto sobre cada uma (apagar, corrigir tema,
ou manter), executada com autorizacao explicita, preservando `ec61feee`.

### PEND-178
**O decisor nao reconhece pedido telegrafico — a mae nao sabe pedir pelo nome**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-09-08

MEDIDO em CINCO turnos reais de 08/09/2026, todos com o rastro `rotina_portao`:

    intent=outro   pedidoExplicito=false

O pedido era "Mario / Rotina visual / Fazer bolo / Guardar na geladeira / …" —
nome da crianca, nome do artefato e a sequencia inteira. O DECISOR nao o
reconheceu em nenhuma das cinco vezes. Quem abriu o portao foi sempre o piso
deterministico (`portaoDeterministicoDeRotina`), criado no Gate A.

⚠️ O PISO E PISO, NAO TETO. Ele so alcanca quem ja pede pelo nome ou dita a
lista. A bancada `rotina-portao.test.ts` documenta a fronteira com frases reais
que ele NAO alcanca — "Mario precisa ir para o medico depois da avo. Queria
imagens para mostrar para ele a sequencia" — e prende a absurdidade que prova o
limite: hoje o que separa abrir de nao abrir entre "Quero uma rotina com as
imagens" e "Quero q rotina com as imagens" e o ARTIGO.

⚠️ NAO CORRIGIR ALARGANDO A REGEX. "quero entender a rotina dele" tambem nomeia
e tambem pede, e nao e pedido de artefato. A diferenca e semantica.

Criterio de conclusao: medir, com o rastro ja em producao, quantos pedidos reais
o decisor perde; corrigir a causa no decisor; e a bancada de frases reais passar
com o piso DESLIGADO.

### PEND-179
**Core v11 §16 nega capacidades que o sistema tem — a mae teve que corrigir a Ayla**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA** · Aberta em: 2026-09-08

Turno real, 08/09/2026 10:09:

    Ayla:   "eu nao consigo gerar os cartoes ilustrados ou o PDF diretamente
             por esta conversa"
    Karina: "Vc sabe sim. Ja fez antes"

Ela esta certa. A Ayla tinha gerado duas horas antes.

E o conflito C1 da auditoria de 08/09 (`AYLA_MATRIZ_CONFLITOS_2026-09-08.md`):
o Core v11 §16 diz "voce NAO cria, salva, registra nem atualiza nada por conta
propria" e "nunca prometa entregar um artefato". A formulacao da AGENCIA (§49 do
Prompt Mestre) e condicional a verdade — "so diga que registrou se uma
ferramenta realmente executou" — e e ela que esta correta. A versao Kolo
endureceu isso em negacao de capacidade.

Criterio de conclusao: §16 reescrito na formulacao condicional, publicado como
Core v12 depois dos gates C/D/E, e provado que a Ayla nao promete o que nao
existe NEM nega o que existe.

### PEND-180
**A linguagem dos cartoes ignora a compreensao da crianca — benchmark do Gate F**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-08

Caso Manu, 08/09/2026, rotina `c2608dc4`. O perfil, no mesmo banco que gerou o
artefato, diz: **"Fala palavras soltas"**, **"Dificuldade em responder a
comandos"**, **"nao tem nenhuma atencao; dificuldade em ligar pontos e fazer
associacoes entre conceitos"**. Ela tem 6 anos.

A historia gerada para ela tem seis frases longas, com subordinadas e
causalidade abstrata:

    "Aí vem o almoço, PORQUE a gente sai com a barriga cheia."
    "SE em algum momento você se sentir cansada ou desconfortável, você pode
     avisar o adulto que está com você."

⚠️ O ARTEFATO ADAPTA A IMAGEM AO TEMA E NAO ADAPTA A LINGUAGEM A CRIANCA. O
perfil foi lido para escolher a princesa e ignorado para escolher como falar. E
o mesmo dado, usado pela metade.

O que ficou BOM e vale preservar: as cenas carregam continuidade deliberada — a
coroa dourada nos quatro cartoes, a roupa nova do banho reaparecendo no almoco e
no shopping.

⚠️ NAO IMPLEMENTAR REGRA CLINICA IMPROVISADA. Isto e benchmark OBRIGATORIO do
Gate F, onde a base da pos deve mudar o RACIOCINIO (comprimento de frase, uma
ideia por unidade, concretude, carga verbal, apoio visual, complexidade
sintatica) e nao acrescentar texto.

Criterio de conclusao: para perfil com fala por palavras soltas, o conteudo
dirigido a crianca muda de forma mensuravel, e tema visual sozinho deixa de
contar como personalizacao.


### PEND-182
**metadata de `ayla_messages` apagado por sobrescrita de chave — 3 mecanismos mortos**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **EM PRODUCAO — aguardando prova de leitura** · Aberta em: 2026-09-08

Achado pelo teste de integracao do Gate B, executando a escrita em vez de
conferir o argumento. Os dois `insert` de `ayla_messages` espalhavam o
`metadata` do chamador AO LADO do `metadata` de `registroDeEnvio`. Chave
repetida em objeto literal nao funde: a ultima vence, a outra some inteira. O
`insert` voltava sucesso com o campo errado dentro — o §7 na letra.

**BASELINE, medido em producao por leitura (08/09/2026):**

| tipo | linhas | com a ancora |
|---|---|---|
| `rotina_proposta` | 3 (21/08 → 06/09) | **0** |
| `clarificacao_identificacao` | 54 (08/06 → 07/09) | **0** |
| `resposta_registro` | 400 | 1 `plano_id` |

Inventario de 1.861 mensagens: existem DUAS chaves, `entrega` (1.860) e
`plano_id` (1) — este vindo da outra escrita, de ordem invertida, onde quem
sumia era a `entrega`.

**CAUSA RAIZ:** `metadataMensagem` nasceu em 08/08/2026 (`1a800b1`) dentro de um
`insert` que ja espalhava `registroDeEnvio` depois dele. Nasceu apagado.

**O QUE VOLTA A EXISTIR** — conjunto FECHADO, provado por caca: `metadataMensagem`
e a unica porta daquele `insert` e tem 4 pontos de chamada; ha 4 leitores; o
quarto par (`lacuna`) e do Gate B e nao entrou aqui.

| Ancora | Consumidor | O que volta |
|---|---|---|
| `pedido` | `orchestrator.ts` (retomarPedidoAposClarificacao) | "Mario ou Manu?" → a resposta retoma o pedido (caso Karina, 08/08) |
| `proposta` | `rotina-guiada.ts` (propostaPendente) | a mae aprova a sequencia e o quadro usa a que ela aprovou — antes reinventava |
| `plano_id` | `ofertaDePlanoPendente` | dedup da entrega do Plano no caminho novo |

**POR QUE NENHUM TESTE PEGOU:** todos provavam que o campo era PASSADO, nenhum
que SOBREVIVIA ao `insert`. A trava nova e `metadata-persistencia-e2e.test.ts`,
que le a linha gravada e o consumidor lendo de volta. Sabotagem medida: com a
correcao revertida, 7 dos 14 testes ficam vermelhos.

**CRITERIO DE CONCLUSAO:** apos o deploy, leitura de producao confirmando que
uma linha nova de `rotina_proposta` ou `clarificacao_identificacao` traz a
ancora E `entrega` na mesma linha. Sem forcar cenario com familia real.

---

**LEITURA DE PRODUCAO (10/09/2026) — A COEXISTENCIA ESTA PROVADA; OS DOIS TIPOS
DO CRITERIO AINDA NAO OCORRERAM.**

Correcao publicada em `0542067` (08/09 11:16). Varredura de `ayla_messages` de
08/09 em diante — 275 linhas, agrupadas por `tipo | chaves de metadata`:

| chaves na MESMA linha | linhas |
|---|---|
| `entrega` + `lacuna_sugerida` | 17 |
| `entrega` + `lacuna` (legado) | 15 |
| `entrega` + `plano_id` | **3** (09/09 15:35, 18:52, 21:57) |
| `entrega` + `lacuna_sugerida` + `campo_investigado` | 1 |

**E ISSO E A PROVA DO MECANISMO.** O inventario do baseline achou UMA linha com
`plano_id` em 1.861 mensagens — e nela quem sumira era a `entrega`. Agora as
duas convivem, nas duas portas: a de `metadataMensagem` (`lacuna_sugerida`,
`campo_investigado`) e a de ordem invertida (`plano_id`). A classe "chave
repetida em objeto literal" nao existe mais no dado.

⚠️ **O CRITERIO LITERAL CONTINUA ABERTO, e por isso a pendencia nao fecha:** ele
pede uma linha nova de `rotina_proposta` **ou** `clarificacao_identificacao`. A
mais recente de cada e de **06/09** e **07/09** — as duas ANTES da correcao.
Nenhuma familia passou por esses caminhos desde entao, e forcar o cenario com
familia real esta proibido pelo proprio criterio. Fica aguardando ocorrencia
natural.

### PEND-183
**Plano Estrategico automatico com UMA mensagem — o gate de suficiencia nao exige que a conversa seja SOBRE o problema**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA — nao corrigir sem decisao de produto** · Aberta em: 2026-09-09

Teste humano da Karina, 09/09/2026, 15:34. Ela escreveu UMA mensagem
("A Manu tem gritado muito quando eu desligo o tablet. Nao sei mais o que
fazer") e recebeu, 76 segundos depois, um Plano Estrategico completo em PDF.
**Nao houve pedido nem aceite.** Plano `fdcc7a02`, origem `estrategias`.

**A CADEIA, reconstruida do rastro:**

| | |
|---|---|
| 15:34:00 | mensagem da mae (17 palavras, 63 chars) |
| 15:34:17 | `decidirTurno` (openai, 5,3s) → `querPlano = false` |
| 15:34:27 | resposta conversacional enviada — com uma pergunta |
| — | `montarPonteWhatsApp(forcar: false)` → caminho AUTOMATICO |
| 15:35:13 | linha em `planos` |
| 15:35:16 | PDF + link, `metadata.plano_id` |

**OS FREIOS, e por que todos abriram:**

1. cooldown de 3 min — sem link `/auth/wa` recente. Abriu.
2. dedup de 20h — nenhum plano no periodo. Abriu.
3. `MIN_MENSAGENS_DA_MAE = 3` — conta inbounds da **historia inteira** da
   familia, sem recorte de tempo. Para qualquer familia estabelecida este freio
   esta **permanentemente aberto**.
4. mensagem >= 40 chars OU desafio — 63 chars. Abriu.
5. `avaliarProntidaoParaPlano` — LLM sobre as **14 ultimas mensagens, sem corte
   de tempo**. Disse `pronto: true`, tema "Gritos ao desligar o tablet".

**A CAUSA:** a janela de 14 mensagens que o gate leu cobria 1,2 dias e continha
3 inbounds com substancia — mas **dois eram sobre outro assunto**: cartoes
visuais para a praia e rotina de dia de tenis. O gate mede VOLUME de material
da familia, nao material sobre ESTE problema. O tema do plano saiu certo
(vem da mensagem de agora); a evidencia de prontidao foi emprestada de
conversas alheias.

**INTENCIONAL, NAO LEGADO.** O caminho automatico e desenho deliberado de
29/07/2026, documentado em `ponte.ts`: "conversa rica → ao ter elementos
suficientes, entregar", pedido pela propria Karina depois que `6d4e21a`
removeu o auto-disparo e o regime seguinte ("a mae precisa dizer a palavra
plano") deixava conversas de dias terminarem sem entrega. **O que falhou nao
foi a intencao — foram os criterios.**

**A CONTRADICAO A DECIDIR:** no MESMO turno a Ayla perguntou "Ela grita apenas
quando o tablet e desligado de repente, ou tambem quando voce avisa antes?" — e
49 segundos depois entregou um plano fechado sobre o mesmo assunto. Ela
perguntou e respondeu de uma vez. Isso colide com o objetivo canonico
(entender → orientar → aprofundar), e nao tem relacao com o Gate B: o decisor
de lacuna ficou em NO_ASK neste turno (ver PEND-184).

**NAO CORRIGIDO DE PROPOSITO.** Endurecer o gate mexe em quando toda familia
recebe Plano — e o historico desta regra e de pendulo. Precisa de decisao de
produto antes de codigo.

### PEND-184
**O decisor de lacuna do Gate B ficou mudo porque o decisor de turno nao devolveu tema**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **CORRIGIDA — aguardando prova em producao** · Aberta em: 2026-09-09

Primeiro turno humano com o Gate B no ar (09/09/2026, 15:34, `7a35e98`). O
rastro `lacuna_decisao` saiu — a observabilidade funciona — mas com
`decisao: NO_ASK`, `escolhida: null`, `candidatas: 0` e **`tema: []`**.

`escolherLacunaDecisiva` recebe `temas` de `turnoClassificado.skills`, que vem
de `decidirTurno`. Sem tema, ele sai por "tema nao identificado" antes de
avaliar campo nenhum. **O mecanismo nao foi exercitado — nao porque errou, mas
porque nao recebeu entrada.**

**E NAO FOI FALHA DE CHAMADA.** `api_calls` registra 1 chamada `decisao_turno`
as 15:34:17 (openai/gpt-5.6-luna, 300 tokens de saida) — sem fallback neutro. O
catalogo tem **13 skills ativas**, `emocional` entre elas. O GPT recebeu o
catalogo e escolheu devolver `skills: []` para "A Manu tem gritado muito quando
eu desligo o tablet".

**Consequencia:** a qualidade do turno (orientacao antes da pergunta, uma
pergunta decisiva, crianca certa) veio do Core, nao do Gate B. O Gate B ficou
correto e inerte.

**A investigar, sem acrescentar prompt antes de medir:** com que frequencia o
decisor devolve `skills: []` em turnos que tem tema evidente; e se `temas` deve
mesmo depender do classificador de repertorio, ja que sao duas perguntas
diferentes — "que repertorio consultar" e "sobre que dominio ainda me falta
saber". Sao donos distintos para decisoes distintas.

**Criterio de conclusao:** um turno real em que `lacuna_decisao` saia com
`decisao: ASK`, `metadata.lacuna` gravado, e o turno seguinte fechando aquela
lacuna.

---

**CAUSA RAIZ (10/09/2026) — NAO ERA O MODELO.**

Bancada com o decisor REAL, contrato lido do arquivo em producao e catalogo com
as `routing_keywords` reais:

| medicao | resultado |
|---|---|
| 13 frases, sem contexto | skills correto em **13/13**; Gate B daria ASK em 13/13 |
| a frase da Manu sob 5 contextos (estado, ultima fala, artefato pendente), 5x cada | **0 vazios em 25** |
| a mesma frase **sem o bloco `<catalogo_de_skills>`** | **5 vazios em 5** |

`decidirTurno` so monta o bloco quando a lista nao esta vazia, e
`carregarCatalogoSkills` devolvia `[]` em QUALQUER falha do select, sem lancar,
com um `console.warn` que some com a retencao da Vercel. Sem o bloco, o contrato
manda "SOMENTE nomes do catalogo oferecido. Se nada do catalogo servir, devolva
[]" — **o modelo obedeceu**. E, ainda que nao obedecesse, `permitidas` estaria
vazio e o filtro descartaria tudo depois.

Um fail-open que apagava DOIS consumidores de uma vez: a lacuna do Gate B e o
repertorio de Boas Praticas. O turno da Karina foi respondido sem repertorio
nenhum, e nada no sistema registrou isso.

**CORRECAO (commit isolado):**

1. `carregarCatalogoSkills` devolve `{estado:"ok"}` ou `{estado:"indisponivel"}`.
   Vazio legitimo (13 skills desativadas no Admin) continua sendo `ok`. Falha
   nao e cacheada, emite `catalogo_skills_indisponivel` persistido, e o turno
   seguinte tenta de novo.
2. `decidirTurno` ganha `skillsAvaliadas`. O resto da decisao continua valendo —
   abortar o turno por causa de um select seria trocar defeito por apagao.
3. Gate B degrada: sem catalogo, olha os dominios que o PERFIL ja conhece
   (`sabemos` + ainda ha campo decisivo aberto). Perfil rico continua NO_ASK;
   perfil sem dominio vivo continua NO_ASK. `origemDosDominios` separa
   `tema` de `fallback_sem_catalogo` no rastro.
4. `MotivoVazio` ganha `catalogo_indisponivel` — indisponibilidade deixa de se
   passar por "nenhum conhecimento necessario".

**PROVA:** 22 testes novos; com a correcao revertida, 5 ficam vermelhos.

**ACHADO FORA DE ESCOPO (nao corrigido):** o caminho experimental — ~97% dos
turnos — **nao emite rastro de conhecimento nenhum**. Todos os
`conhecimento_consultado` medidos vem do Legacy (2,59%) ou da web. Ampliar isso
sairia do escopo desta missao; fica como PEND-185.

**CRITERIO DE CONCLUSAO (inalterado):** um turno real com `lacuna_decisao`
`decisao: ASK`, `metadata.lacuna` gravado, fechado no turno seguinte.

### PEND-185
**O caminho vivo nao emite rastro de conhecimento**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-10

Achado durante a PEND-184. `montarRastro`/`registrarRastroConhecimento` sao
chamados em `orchestrator.ts` (Legacy) e `ia/context.ts` (web). O caminho
experimental, que atende ~97% das conversas, nao chama nenhum dos dois: quando
`skillsDoTurno` esta vazio ele nem tenta recuperar, e nao registra nada.

Consequencia: os 585 eventos `conhecimento_consultado` medidos em 10/09/2026
descrevem 3% do trafego. "Quantos turnos foram respondidos sem repertorio" e uma
pergunta que hoje nao tem resposta.

Nao corrigido junto com a PEND-184 de proposito: acrescentar um emissor no
caminho mais quente do produto e mudanca de escopo, e a missao pedia STOP nesse
caso.

### PEND-186
**21,5% das decisoes de turno sao truncadas no teto de 300 tokens e viram o neutro — em silencio**
Bloco: **B · Ayla** · Prioridade: **P0**
STATUS: **CONCLUIDA — PRODUCAO PROVADA, SEM REGRESSAO** · Aberta em: 2026-09-10 · Baixa em: 2026-09-10

Achado na leitura do teste humano de 09/09/2026, e **e a causa real do
`skills: []` da PEND-184** — que a correcao do catalogo NAO tratou.

`decisao-do-turno.ts` chama o GPT com `maxTokens: 300`. Nos dois turnos em que o
Gate B ficou mudo, `api_calls` registra `output_tokens = 300` — exatamente o
teto. Nos dois turnos em que ele funcionou, 122 e 125. `interpretar` nao acha
JSON valido, cai em `DECISAO_NEUTRA`, e `decidirTurno` devolve
`origem: "gpt"` — afirmando que o modelo decidiu.

**FREQUENCIA MEDIDA** (79 chamadas registradas):

| output_tokens | chamadas |
|---|---|
| 100-149 | 10 |
| 150-199 | 16 |
| 200-249 | 23 |
| 250-299 | 13 |
| **>= 300 (teto)** | **17 — 21,5%** |

Por dia: 07/09 6% · 08/09 24% · 09/09 50%. A distribuicao e densa ate o teto:
ele e baixo demais para este modelo, nao um limite folgado.

**O QUE MORRE JUNTO.** Nao e so `skills`. O neutro zera a decisao inteira:
`intencao` (nenhuma feature roteia), `pedidoExplicito` (**um "cria uma rotina
visual" explicito seria ignorado**), `continuacao`, `tema` e
`necessidadeConhecimento`. Um em cada cinco turnos perde a decisao e ninguem
sabe.

**NAO E OBSERVAVEL.** O `catch` de `interpretar` nao registra nada, e o
`origem: "gpt"` mente. So deu para achar porque o `skills_avaliadas: true` que a
PEND-184 acrescentou descartou o catalogo e obrigou a procurar em outro lugar.

**NAO SEI, e digo:** a resposta bruta nao e guardada, entao nao da para provar
pelo banco se o corte foi no meio do JSON ou se o modelo gastou o orcamento em
raciocinio e devolveu conteudo vazio. O efeito e identico; a causa exata precisa
de um log da resposta crua.

**NAO CORRIGIDO.** Subir o teto e barato, mas mexe no caminho mais quente do
produto e precisa vir com a falha observavel — senao a proxima intermitencia se
esconde do mesmo jeito.

---

**CAUSA CONFIRMADA (10/09/2026) — NAO ERA JSON TRUNCADO.**

`gpt-5.6-luna` e modelo de raciocinio: os tokens de pensamento contam no
`max_completion_tokens` e nao aparecem no texto. Medido chamando o modelo real
com o contrato e o contexto de producao:

    finish_reason=length  out=300  reasoning_tokens=300  chars=0  ← CONTEUDO VAZIO

O raciocinio consumia os 300 tokens inteiros e o modelo nao emitia **um
caractere** de JSON. Nao havia o que truncar. Nas execucoes que deram certo, o
raciocinio ficou entre 65 e 225 tokens — a variancia esta toda no pensamento, e
o conteudo cabe em 179-270 caracteres.

**AS ALAVANCAS, COMPARADAS** (turno real da Karina, 8 execucoes cada):

| config | parseou | out medio | latencia mediana |
|---|---|---|---|
| A · 300 (atual) | 7/8 | 225 | 3174 ms |
| B · 900 | 8/8 | 235 | 3343 ms |
| C · 300 + reasoning_effort low | 8/8 | 164 | 3584 ms |
| D · 900 + json_schema | 8/8 | 252 | 3911 ms |
| **E · 900 + low + json_schema** | **8/8** | **101** | **1389 ms** |

E vence nos tres eixos ao mesmo tempo: 55% menos tokens de saida que hoje e 2,3x
mais rapida. **Subir o teto sozinho (B) resolveria o sintoma pagando mais caro.**

**QUALIDADE NAO REGREDIU.** Bancada de conteudo com 12 casos — incluindo pedidos
explicitos de rotina, plano e edicao, e o caso negativo "a rotina dele e
bagunçada": **A e E acertaram 12/12**. Baixar o esforco de raciocinio nao
degradou o juizo.

**INTERMITENCIA:** 60 execucoes sob a config final (3 frases x 20) —
**60/60 parseou, 0 vazios, 0 `finish=length`**.

**A CORRECAO E DA CLASSE, nao do numero:**

1. `SaidaConversacional` passa a carregar `motivoDeParada` (`finish_reason`
   normalizado entre os dois providers). Ele era descartado.
2. `decidirTurno` ganha o terceiro desfecho **`origem: "sem_resposta"`**.
   Sucesso de rede sem conteudo aproveitavel deixa de ser `"gpt"`.
3. Uma retry, com o MESMO pedido (montado uma vez, para nao divergir).
4. `decisao_turno_sem_resposta` persistido, com motivo de parada, tentativas e
   os campos perdidos. Nenhum dado da familia.
5. `response_format` estrito cobrindo os 8 campos — elimina a classe "JSON
   invalido" na origem. `interpretar` continua garantindo o DOMINIO (intencao
   fora do enum, skill fora do catalogo, `"sim"` que nao e booleano).

**DEGRADACAO, por campo:** nenhum campo cai para regex ou palpite. A retry
recupera o turno; se as duas falharem, o neutro continua sendo o valor mais
conservador — mas agora **declarado**, e um `pedido_explicito: false` vindo de
falha e distinguivel de um vindo de decisao.

**PROVA:** 9 testes novos; com a retry e a distincao revertidas, 5 ficam
vermelhos.

---

**BAIXA (10/09/2026) — PRODUCAO PROVADA, SEM REGRESSAO.**

Seis turnos reais desde que `291668c` entrou no ar:

| hora (UTC) | output_tokens | ms | desfecho |
|---|---|---|---|
| 18:23 | 84 | 3231 | decisao valida |
| 18:28 | 162 | 3874 | decisao valida |
| 18:51 | 145 | 3384 | decisao valida |
| **19:11** | **355** | 11659 | **decisao valida — e acima do teto ANTIGO** |
| 20:10 | 192 | 4854 | decisao valida |
| 20:20 | 149 | 3377 | decisao valida |

**A LINHA DAS 19:11 E A PROVA.** 355 tokens de saida: sob o teto antigo de 300
aquele turno teria sido truncado e perdido a decisao inteira — intencao, pedido
explicito, continuidade, tema e skills. Sob o orcamento novo ele produziu
`lacuna:ASK` com `tema: ["rotina","socializacao"]`.

Nos seis: `decisao_turno_sem_resposta` **zero**, `skills_avaliadas: true` em
todos, tema populado em todos, e **uma chamada por turno** — nenhuma retentativa
indevida. Nenhum erro novo.


### PEND-187
**`metadata.lacuna` marca a lacuna ESCOLHIDA, nao a pergunta FEITA**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **187A e 187B CONCLUIDAS — PRODUCAO PROVADA** · Aberta em: 2026-09-10 · Baixa da 187A em: 2026-09-10 · Baixa da 187B em: 2026-09-10

Medido no teste humano de 09/09/2026, turnos 2 e 3.

| turno | lacuna escolhida e GRAVADA | o que a Ayla realmente perguntou |
|---|---|---|
| 16:32 | `sensorial.perfil` | "ela consegue se acalmar com uma atividade que gosta ou continua gritando por bastante tempo?" |
| 16:36 | `sensorial.toques` | "ela tenta se machucar, machucar alguem ou sair correndo?" |

Nos dois casos o Core recebeu a lacuna, decidiu com razao perguntar outra coisa
— e `deveGravarLacuna` marcou assim mesmo, porque o criterio e a presenca de
"?" no texto, nao a correspondencia entre a pergunta e o campo.

**O DANO E CONCRETO, e apareceu no turno seguinte:** a resposta "Ela continua
gritando por bastante tempo, mesmo quando ofereco outra coisa" fechou
`sensorial.perfil` em `ja_respondidas`. Aquela frase nao diz **nada** sobre o
perfil sensorial da Manu. Um campo foi dado como sabido sem ninguem ter
investigado — exatamente o que o comentario de `deveGravarLacuna` diz que nao
pode acontecer ("errar para MAIS inventa conhecimento").

O crescimento de `ja_respondidas` observado no teste ([] → ["sensorial.perfil"])
e, portanto, **falso**.

**A investigar (nao corrigir agora):** marcar so quando a pergunta feita casa
com o campo escolhido exige comparar texto com campo. Alternativa mais barata e
mais honesta: nao marcar por heuristica de "?" e sim so quando o Core declarar
que usou a lacuna — o que muda a coordenacao Core × Gate B, e por isso e decisao
de desenho, nao ajuste.

---

**PEND-187A — CONTENCAO SEMANTICA (10/09/2026, publicada).**

**MAPA, antes de alterar.** `metadata.lacuna` tinha UM escritor
(`orchestrator.ts`, atras da heuristica do "?") e UM leitor (`jaRespondidas`).
`jaRespondidas` alimentava `escolherLacunaDecisiva`, que somava
`resolvidas.fechadas` ao conjunto que exclui candidatas. Zero uso em painel,
zero em telemetria externa, zero em docs. **Resposta a pergunta da missao: nao
havia nenhum uso alem da inferencia de "ja perguntado/respondido".**

**O QUE MUDOU:**

1. `deveGravarLacuna` → `lacunaSugeridaDoTurno`. A fala nao e mais lida: a
   funcao nem recebe o texto. Some a classe inteira de engano.
2. Grava-se `metadata.lacuna_sugerida`, que afirma UMA coisa — o Gate B achou
   este campo util para este turno.
3. `escolherLacunaDecisiva` deixou de somar `resolvidas.fechadas` a exclusao.
   **A fonte confiavel ja existia:** `perfil.lacunasDe` so devolve campo com
   `estado === "vazio"`, entao tudo que foi incorporado ao Kolo Vivo ja saia
   sozinho. Removeu-se a fonte NAO confiavel; nada novo foi inventado.
4. `perguntou_de_fato` saiu do rastro — ele afirmava, a partir de um "?", o que
   nao se sabia. Entrou `lacuna_sugerida`.
5. Historico legado (`lacuna`) continua LEGIVEL, ao lado da chave nova, e **nao
   e migrado**: seriam afirmacoes diferentes sobre o passado.

**O RISCO ACEITO, por escrito:** sem incorporacao, a mesma pergunta pode
reaparecer. Repeticao ocasional e visivel e branda; memoria falsa e invisivel e
contamina o perfil de uma crianca.

**PROVAS.** Os dois casos reais reproduzidos: a pergunta sobre duracao NAO fecha
`sensorial.perfil`, e a pergunta sobre autoagressao NAO cria conclusao sobre
`sensorial.toques`. Com a PEND-189 no ar, a linha real da Manu mostra
`sensorial.toques` ja preenchido — o campo nem chega a ser candidato, e quem o
tira e o Perfil.

15 testes novos + 3 arquivos convertidos. **Mordida: restaurando a semantica
antiga, 7 ficam vermelhos**, incluindo os dois casos reais.

⚠️ **TESTES CONVERTIDOS, NAO APAGADOS.** Os blocos que mediam afunilamento pelo
HISTORICO passaram a medir afunilamento pelo PERFIL — que e o mecanismo
verdadeiro. E o teste de integracao T1-T5 agora **cobra a repeticao** no arnes
(que nao roda incorporacao): se ele parar de repetir, e sinal de que o historico
voltou a fechar.

---

**BAIXA DA 187A (10/09/2026) — PRODUCAO PROVADA, SEM REGRESSAO.**

Primeiro turno humano em `a81c9fa` (descendente de `5f33e93`, contem a 187A).
Karina, 21:04:17: *"A Manu esta ficando muito irritada quando preciso
interromper uma brincadeira que ela gosta. Como posso ajudar?"*

| verificacao | resultado |
|---|---|
| `lacuna_sugerida` no payload | ✅ `"sensorial.perfil"` |
| `perguntou_de_fato` como dado | ✅ **ausente** |
| `metadata` da mensagem | ✅ `["entrega","lacuna_sugerida"]` |
| chave antiga `lacuna` | ✅ ausente no turno novo |
| `entrega` convivendo | ✅ |
| crianca | ✅ Manu; Mario ausente |
| `skills_avaliadas` · `origem` | ✅ `true` · `tema` (`["emocional","rotina"]`) |
| PEND-186 | ✅ out=88, 1 chamada, sem retry, sem `sem_resposta` |
| erros | ✅ zero |

**A PROVA DIRETA DA 187A:** `sensorial.perfil` aparece em `ja_respondidas`
(observacao do historico legado) **e mesmo assim foi escolhido**. Sob o codigo
anterior o historico o teria excluido. O historico virou observacao; quem exclui
e o Perfil.

**E A PROVA DA 189 NO CAMINHO VIVO:** `sensorial.toques` **nao esta** entre as
candidatas — porque o Perfil agora o le. E a Ayla USOU o fato na orientacao:
*"ajude-a a ir para um espaco com menos barulho e luz mais suave, **sem tocar se
ela nao quiser**"*. Os dois campos que a 189 recuperou (`toques` e `luz`)
apareceram na fala.

⚠️ **E A 187B FICOU JUSTIFICADA NO MESMO TURNO.** A sugestao foi
`sensorial.perfil`; a pergunta que a Ayla fez foi *"Ela fica mais irritada
quando voce avisa antes, ou principalmente quando precisa encerrar no meio da
brincadeira?"* — que e sobre gatilho/transicao, nao sobre perfil sensorial. O
fenomeno se repetiu; a diferenca e que agora **nada falso foi registrado**.


---

**PEND-187B — O CORE DECLARA O CAMPO (10/09/2026, publicada em `ea54788`).**

O envelope `{ fala, campo_investigado }` com enum fechado, na MESMA chamada.
`campo_investigado` descreve a PERGUNTA — nunca respondido, nunca aprendido,
nunca incorporado.

**BAIXA (10/09/2026) — PRODUCAO PROVADA, SEM REGRESSAO.**

Producao servindo `6b9f36f` (health conferido em 10/09 11:27 UTC, `ref: main`,
`ambiente: production`). Oito turnos reais desde o merge:

| verificacao | resultado |
|---|---|
| turnos com a chave `campo_investigado` no rastro | 8 de 8 |
| chamadas `ayla_experimental` por turno (`api_calls`) | **1 em todos os 8** |
| passada de recuperacao em texto livre | **zero** — nenhum turno gastou a 2a chamada |
| `campo_investigado` nao-null | 1 (`comunicacao.mostra`, 10/09 00:10) |
| `sugestao_seguida` | `false` em 1, `null` nos demais; **`true` em nenhum** |
| `metadata` da mensagem, no turno de 00:10 | `["entrega","lacuna_sugerida","campo_investigado"]` |
| `decisao_turno_sem_resposta` / `catalogo_skills_indisponivel` | 0 / 0 |

**O QUE ISSO PROVA, e o que nao prova.** Prova que o envelope e valido no
caminho quente (uma chamada por turno: envelope invalido custaria duas, e nao
custou nenhuma vez) e que a divergencia que a 187B existe para medir e **real e
mensuravel**: no turno das 00:10 a sugestao foi `comunicacao.contato` e a
pergunta feita investigou `comunicacao.mostra`. Nao prova que `null` seja sempre
declaracao: `null` por decisao do Core e `null` por envelope invalido sao
indistinguiveis no dado persistido — o caminho de recuperacao so emite
`console.warn`. Aqui a distincao foi feita por FORA, contando chamadas em
`api_calls`; enquanto a contagem der 1, o `null` e declaracao.

⚠️ **A LACUNA DE OBSERVABILIDADE FICA REGISTRADA, nao suposta:** o dia em que o
envelope comecar a falhar, o rastro nao dira. Contar `api_calls` funciona porque
o volume e pequeno. Ver PEND-193.

### PEND-188
**Conducao condicional em vez de afirmar opcao universal — Gate F**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA (desenho, para o Gate F)** · Aberta em: 2026-09-10

Registrado a pedido, sem correcao agora.

No teste de 09/09/2026, turno 3, a Ayla orientou: "mantenha-se por perto **sem
tocar nela**" — como instrucao universal. No MESMO turno, o Gate B tinha acabado
de decidir que `sensorial.toques` era a lacuna decisiva: o sistema afirmou uma
opcao justamente na dimensao que ele proprio sabia desconhecer.

**REQUISITO:** quando uma caracteristica relevante ainda nao e conhecida — como
preferencia por contato durante a regulacao — nao afirmar uma opcao como
universal. Se for seguro orientar sem perguntar, usar **conducao condicional**:

> se ela se acalma com contato... / se ela nao aceita toque nesse momento...

Perguntar **so** quando a informacao precisar ser conhecida ANTES de orientar.

E o par natural do Gate B: hoje o gate escolhe entre perguntar e nao perguntar,
e falta a terceira saida — orientar cobrindo as duas hipoteses. Vale a regua do
§14: uma resposta sofisticada que chega errada e pior que uma simples que chega
certa.

### PEND-189
**Subcampos escritos numa linha so ficam INVISIVEIS ao parser — e o Core os ve, o Gate B nao**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **CONCLUIDA — PRODUCAO PROVADA, SEM REGRESSAO** · Aberta em: 2026-09-10 · Baixa em: 2026-09-10

Achado ao investigar a PEND-187. `parsearSubcampos` (subcampos.ts:423) quebra o
texto por `
` e so reconhece um rotulo quando ele esta **no inicio da linha**.

No perfil da Manu, o bloco `sensorial` tem seis rotulos concatenados numa UNICA
linha, separados por ". ":

    Reacao a sons: ... . Reacao a toques: nao gosta de abraco. Texturas (...): ... . Luz: ... . Cheiros: ...

O parser le so `Reacao a sons` e engole todo o resto dentro do valor dele.
Resultado medido executando `perfilConsultavelDaLinha` sobre a linha REAL de
producao:

    sensorial · LACUNAS (vazios): ["perfil","toques","luz","cheiros"]
    sensorial · SABEMOS: sons

**`sensorial.toques` = "nao gosta de abraco" esta no banco e e invisivel.**

**A CONSEQUENCIA APARECEU NO TESTE HUMANO (09/09/2026, 16:36):** o Gate B
escolheu `sensorial.toques` como lacuna decisiva — um campo que a familia ja
tinha contado. E, no MESMO turno, a Ayla orientou "mantenha-se por perto **sem
tocar nela**", coerente com "nao gosta de abraco".

**E ISSO EXPOE UMA ASSIMETRIA ARQUITETURAL:** o Core recebe o TEXTO BRUTO do
dominio e enxerga tudo; o Gate B recebe os CAMPOS PARSEADOS e enxerga menos.
Duas visoes do mesmo perfil, com conteudos diferentes, no mesmo turno. Nao e
so um dado mal gravado — e dois leitores do mesmo fato que discordam.

**ESCOPO MEDIDO:** varredura das 181 criancas com perfil → **1 afetada**, 4
subcampos, todos em `sensorial`. Nao e sistemico; e pontual e e da crianca que
usamos para testar.

**A investigar antes de corrigir:** QUEM escreveu naquele formato (o
`appendFato` do orquestrador junta com `
`, entao veio de outro caminho), se
o parser deve passar a aceitar rotulo no meio da linha (arrisca falso positivo
em texto livre) ou se o dado deve ser normalizado uma vez. E, separadamente, se
Core e Gate B deveriam ler a MESMA representacao.

---

**CORRECAO (10/09/2026) — na LEITURA, e ela cura o dado sozinha.**

`quebrarRotulosColados` roda antes do parser por linha: quebra a linha quando um
rotulo **canonico daquele dominio** comeca depois de um limite estrutural
(inicio, ou `.`/`;`/`—`/`·` + espaco). Rotulos ordenados do mais longo para o
mais curto, para "Reacao a sons" nao ser partido por "Sons".

⚠️ **NAO E REGEX AMPLA.** `/(.+?):/` leria "Ontem: ela chorou" como campo e
transformaria desabafo em fato — conhecimento inventado e o pior desfecho
possivel. So entram os rotulos do dominio, e so em limite de frase.

⚠️ **E CURA SOZINHA.** `aplicarTextoCampo` faz parse → serializa. Com o parse
perdendo rotulos, cada incorporacao **regravava** o bloco colado. Corrigida a
leitura, a proxima escrita normaliza o dado — ninguem edita o perfil de uma
familia na mao.

**ANTES → DEPOIS na linha real (executando as funcoes de producao):**

| campo | antes | depois |
|---|---|---|
| `sensorial.sons` | o paragrafo inteiro | so a reacao a sons |
| `sensorial.toques` | **(vazio)** | "nao gosta de abraco." |
| `sensorial.luz` | **(vazio)** | "luz forte e direta incomoda." |
| `sensorial.cheiros` | **(vazio)** | "cheiro de cigarro." |
| `sensorial.perfil` | (vazio) | (vazio) — nao esta no texto, e nada foi inventado |

Lacunas de `sensorial`: **`["perfil","toques","luz","cheiros"]` → `["perfil"]`**.

**VARREDURA DAS 181 CRIANCAS**, comparando o parser antigo (reproduzido fielmente,
inclusive o passo do texto legado) com o novo:

    PERDAS (fato antes lido e agora nao): 0
    GANHOS: 3, em 1 crianca — sensorial.toques, sensorial.luz, sensorial.cheiros

Exatamente o previsto, e nada alem. Nenhuma informacao criada.

⚠️ Uma primeira medicao minha acusou "46 ganhos em 16 criancas" — era artefato:
minha reproducao do parser antigo tinha esquecido o passo que joga texto sem
rotulo no ULTIMO campo. Refeita fielmente, o numero e 3.

**PROVA:** 16 testes novos; com a correcao neutralizada, 6 ficam vermelhos.

---

**BAIXA (10/09/2026) — PRODUCAO PROVADA, SEM REGRESSAO.**

Publicada em `5bf0c80` e servida (health conferido). Sobre a linha REAL de
producao, executando o commit publicado: `sensorial.toques = "nao gosta de
abraco."`, `luz` e `cheiros` preenchidos, e `toques` fora das lacunas
(`["perfil","toques","luz","cheiros"]` → `["perfil"]`). Varredura das 181
criancas: **0 perdas, 3 ganhos numa crianca**.

⚠️ **LIMITE DECLARADO:** a execucao rodou fora do processo da Vercel, contra o
dado ao vivo e com o commit cujo SHA o health reporta. `parsearSubcampos` e
funcao pura, sem ambiente nem I/O — mas a distincao existe e fica escrita.

---

## FILA (10/09/2026 — revisada apos a leitura de producao)

1. ~~PEND-186~~ — **BAIXA**
2. ~~PEND-189~~ — **BAIXA**
3. ~~PEND-187A~~ — **BAIXA** (provada em `a81c9fa`, turno de 10/09 21:04)
4. ~~PEND-187B~~ — **BAIXA** (publicada em `ea54788`, provada em 8 turnos reais)
5. **PEND-192 — a escada pre-verbal escolhe um degrau que o perfil ja
   desmentiu.** BLOQUEIA a baixa do Gate B: 19,8% dos perfis levariam uma
   pergunta que a propria linha responde. Precisa de DECISAO antes de codigo.
6. Teste humano final do Gate B → baixa do Gate B → Gate C.

Fora da fila, abertas: PEND-182 (mecanismo provado, criterio literal aguardando
ocorrencia natural), PEND-183 (plano automatico), PEND-185 (rastro de
conhecimento no caminho vivo), PEND-188 (conducao condicional, Gate F).

### PEND-190
**IMPROCEDENTE — o fato FOI incorporado; o erro foi da minha varredura**
Bloco: **B · Ayla** · Prioridade: **—**
STATUS: **IMPROCEDENTE (retratada)** · Aberta em: 2026-09-10 · Retratada em: 2026-09-10

Abri esta pendencia afirmando que a resposta da Karina no turno 2 nao tinha sido
incorporada ao Perfil. **Estava errado.** A auditoria de `sugestao_perfil_vivos`
mostra o contrario:

    21:08:03 · campo=rotina · status=APROVADA · operacao=reescrever · confianca=80
    texto: "Manu reage com irritacao e gritos a interrupcoes de atividades
            prazerosas; responde melhor a avisos previos (5 min e 1 min antes) e
            oferecimento de escolha sobre o que vem depois."

E o fato esta no Perfil, em `rotina` → "O que ajuda nas transicoes":

    "oferecer escolha sobre o que vem depois apos atividades prazerosas reduz
     gritos e irritacao"

**POR QUE EU NAO ACHEI.** Dois erros meus somados:

1. **Procurei pelas palavras da mae, nao pelo sentido.** Meu filtro era
   `brincadeira|interromp|encerrar|conclu|terminar`; a incorporacao parafraseou
   para "atividades prazerosas". Busca lexical nao prova ausencia semantica.
2. **Truncei em 700 caracteres.** O campo "O que ajuda nas transicoes" tem 1.140
   caracteres e o fato novo esta no FIM. Meu print cortou exatamente onde os
   anexos caem.

E a segunda varredura, a dos "finais de cada dominio", tambem nao pegou: ela
lia os ultimos 190 caracteres do DOMINIO, e o fato estava no fim de um SUBCAMPO
que nao e o ultimo do bloco.

**O QUE FICA COMO OBSERVACAO, sem virar pendencia sem evidencia:** o roteador
arquivou o fato em `rotina` → "O que ajuda nas transicoes", isto e, guardou a
ESTRATEGIA. A metade que e GATILHO — "interromper atividade prazerosa dispara
irritacao" — nao foi para `emocional.gatilhos`. Nao afirmo que isso seja
defeito: o fato esta legivel e num dominio que a conversa futura le. Se virar
frente, precisa de amostra, nao de um caso.

⚠️ **LICAO, que e o que sobra de util aqui:** ausencia so se afirma com a busca
certa. Neste repositorio a incorporacao PARAFRASEIA, entao procurar pelas
palavras da familia produz falso negativo — e eu abri um P1 em cima de um.
Confere com [[auditoria-precisa-de-status]]: todo achado carrega data, estado e
evidencia, e a evidencia aqui era a tabela de auditoria que eu nao tinha
consultado.

### PEND-191
**Brincadeira tem de ser ENTREGUE, nao prometida — regra de produto para o Gate F**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA (desenho aprovado, nao implementar agora)** · Aberta em: 2026-09-10

Regra de produto registrada a pedido. **Nao implementar nesta etapa**; entra no
desenho do Gate F. Nao altera Core v11 nem Gate B.

**A EVIDENCIA QUE ANCORA A REGRA** — turno real de 10/09/2026, 00:10, `ea54788`,
sobre a Manu. A Ayla orientou bem e terminou com:

> "...e responder assim que ela tentar comunicar; **depois, em um momento calmo,
> treinem isso numa brincadeira**."

A brincadeira foi **nomeada como estrategia e nao entregue**. A mae sai do turno
sabendo que brincar ajudaria e sem saber o que fazer. E o perfil tinha o que era
preciso para montar: interesses reais (cozinha, dinossauros), nivel de
comunicacao (palavras soltas, nao monta frases), que ela aprende por modelo
compartilhado e por sequencia visual.

**A REGRA.** Quando a Ayla identificar que brincadeira e forma adequada de
ensinar, praticar ou generalizar uma habilidade, nao deve dizer "treinem numa
brincadeira" nem "quer que eu monte uma?". Se ja houver informacao suficiente e
for seguro orientar, **entregar a brincadeira no mesmo turno**.

**ESTRUTURA MINIMA OBRIGATORIA** — a estrutura e obrigatoria, o TAMANHO nao:

1. **Titulo** da brincadeira;
2. **O que treina** — habilidade/objetivo funcional, em linguagem simples;
3. **Materiais** — quando houver; objetos simples, de casa, e interesses REAIS da
   crianca;
4. **Como brincar** — instrucoes executaveis pela familia.

A profundidade continua sendo decisao da Ayla, como em [[pend-187b]]: estrutura
nao e regua de extensao.

**PERSONALIZACAO, e seus limites.** Adaptar por nivel de comunicacao, habilidades
atuais, interesses reais, sensibilidades, compreensao, necessidade de apoio
visual/modelo e a dificuldade em trabalho. **Nunca inventar interesse, habilidade
ou preferencia.** Sem informacao para personalizar: versao segura e neutra quando
possivel; perguntar SO quando a resposta muda a atividade — mesmo criterio do
Gate B.

**PRINCIPIO.** Nao guardar para o proximo turno algo util que ja pode ser
entregue agora. A brincadeira e estrategia aplicada, nao promessa de conteudo
futuro e **nao e CTA**. Isto conversa direto com o Contrato de Verdade
(`diretrizes.ts`), que ja proibe "vou montar" quando nao e a Ayla quem entrega:
aqui a saida nao e prometer menos, e **entregar**.

**DESTINO:** situacao → habilidade a desenvolver → brincadeira adequada → titulo
+ objetivo + materiais + como brincar → familia aplica agora → acompanhamento
depois.

**RELACOES.** Gate F (conducao e conteudo) é o dono. Par natural de
[[pend-188]] (conducao condicional): as duas dizem que a Ayla deve ENTREGAR
conduta util sem depender de uma resposta que ainda nao tem. E toca a integracao
futura com atividades/artefatos — hoje Rotina e Plano tem fluxo proprio com
cartoes e PDF, e brincadeira nao tem nenhum: decidir no Gate F se ela vira
artefato ou permanece fala estruturada.

⚠️ **O QUE INVESTIGAR ANTES DE IMPLEMENTAR:** o acervo tem **86 BPs que usam
brincar como ferramenta e ZERO que o tratam como dominio** (laudo de 30/07,
[[brincar-bia-auditoria]]), e nao ha BP de "seguir a lideranca" nem de
hiperfoco. Entregar brincadeira estruturada sem repertorio proprio tende a
produzir atividade genérica — o oposto da regra. A auditoria do BRINCAR e
pre-requisito, nao detalhe.

### PEND-192
**A escada pre-verbal escolhe um degrau que o proprio perfil ja desmentiu**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **CORRIGIDA — aguardando prova em producao** · Aberta em: 2026-09-10 · Corrigida em: 2026-09-10

Achada na leitura de producao do Gate B (10/09/2026), sobre `6b9f36f` no ar.
**Bloqueia a baixa do Gate B.**

**O CASO, medido na linha REAL de producao.** Familia `7c764314`, crianca
`e226bb2e` (Lorenzo). O perfil, no dominio `comunicacao`, diz:

    Vocabulario e fala: le e escreve com autonomia
    Conversa e argumentacao: identifica contradicoes logicas em argumentos dos
      adultos e questiona pressupostos
    Como mostra o que quer: expressa preferencias e escolhas quando perguntado
    Entende o contexto: processa linguagem literal

E o Gate B, executado sobre essa mesma linha, decide:

    decisao: ASK
    escolhida: comunicacao.contato — "Contato visual e gestos"
    motivo: "degrau 1 da escada pre-verbal (pos §3); o mais baixo ainda desconhecido"

**Perguntar sobre contato visual a uma crianca que le, escreve e discute
logica.** Nao e so improdutivo: para a mae, e o sistema demonstrando nao ter
lido o que ela ja contou — o oposto do objetivo (usar o que se sabe, perguntar
so a lacuna que muda a conduta).

**BASELINE — varredura dos 187 perfis**, executando `perfilConsultavelDaLinha` +
`escolherLacunaDecisiva` de producao, com `temas: ["comunicacao"]`:

| medicao | resultado |
|---|---|
| perfis lidos | 187 |
| `ASK` com tema `comunicacao` | 187 (100%) |
| escolhida caiu na escada | 187 (100%) |
| **escolhida com um degrau ACIMA ja conhecido** | **37 — 19,8%** |

E em producao, nas 51 decisoes reais registradas desde 08/09,
`comunicacao.contato` foi a escolhida **18 vezes** — a mais frequente de todas.

**CAUSA RAIZ.** `pesoDaPos` (`lacuna-decisiva.ts:329`) ordena a escada pelo
**degrau mais baixo ainda desconhecido**. O comentario da `ESCADA_COMUNICACAO`
declara a guarda que existe — "se o degrau de baixo ja e conhecido, ele nem
aparece" — e ela e verdadeira: conhecimento vindo de BAIXO retira a candidata.
**A reciproca nao existe.** Conhecimento de um degrau ACIMA nao retira nada, e a
escada e cumulativa por definicao: quem fala em frases, le e escreve ja passou
pela atencao social. O pre-requisito foi provado pelo topo, e o codigo so sabe
ler de baixo para cima.

**POR QUE AS PROTECOES NAO PEGARAM.** A guarda de tema (`temas.includes
("comunicacao")`) existe e funcionou — o assunto ERA comunicacao. `lacunasDe`
so devolve campo vazio, e `comunicacao.contato` esta de fato vazio. Cada peca
esta certa isolada; o que falta e a regra de implicacao entre elas. E a PEND-189
ja tinha apontado o vizinho deste problema: o Core le o TEXTO e enxerga a
crianca inteira, o Gate B le CAMPOS e enxerga buracos.

**O DANO NAO CHEGOU A NENHUMA FAMILIA — e o motivo importa.** Nos 7 turnos
dessa familia depois da 187B, `campo_investigado` foi `null` em todos: o Core
recebeu a sugestao e **nao perguntou**. A sugestao foi ignorada 18 vezes
seguidas. O Gate B esta gastando decisao num campo errado e sendo salvo pelo
juizo do Core — o que e exatamente a situacao em que um defeito fica invisivel
ate o dia em que o Core obedecer.

⚠️ **O CASO LEGITIMO QUE NAO PODE SER BLOQUEADO (caso I do §12).** Na varredura,
`c7b57ea3` sabe `forma = "Nao-verbal"` — um degrau acima conhecido — e para essa
crianca perguntar contato visual e **decisivo e correto**. Uma regra cega
("degrau acima conhecido → nao pergunta os de baixo") suprimiria justamente a
pergunta certa para quem mais precisa dela. Dos 37 casos, uma parte e desta
natureza.

**AS DUAS SAIDAS, e por que nao escolhi sozinho:**

- **A · estrutural, cega ao valor.** Degrau acima conhecido retira os de baixo.
  Barata, sem heuristica de texto — e suprime o caso nao-verbal. Falso positivo
  garantido.
- **B · estreita, sensivel ao valor.** So curto-circuita quando o degrau
  conhecido **prova** o pre-requisito (fala em frases, le/escreve, argumenta).
  Acerta Lorenzo e preserva o nao-verbal — ao custo de ler o CONTEUDO do campo,
  que e o que a PEND-189 alerta para nao fazer com regex ampla.

Escolher entre elas e regra clinica sobre o que conta como prova de
pre-requisito. O §5 manda parar aqui, e a PEND-180 e explicita: **nao
implementar regra clinica improvisada.**

**RECOMENDACAO (minha, para a decisao):** B, com lista fechada e curta de
evidencias de fala funcional, o caso `c7b57ea3` (nao-verbal) preso como teste de
falso positivo, e a varredura dos 187 refeita ANTES → DEPOIS medindo perdas e
ganhos — o mesmo metodo da PEND-189.

**Criterio de conclusao:** para um perfil com fala funcional registrada, o Gate B
deixa de escolher um degrau pre-verbal; para um perfil nao-verbal, continua
escolhendo. Provado pela varredura dos 187 e por um turno real.

**RELACOES.** [[pend-189]] (duas visoes do mesmo perfil), [[pend-180]] (nao
improvisar regra clinica), [[pend-188]] (a terceira saida: orientar cobrindo as
hipoteses em vez de perguntar).

---

**CORRECAO (10/09/2026) — SAIDA B, autorizada pelo Sergio.**

`degrauProvadoPeloPerfil` devolve o degrau mais alto que o perfil **prova**, e o
laco de candidatas descarta o que estiver ABAIXO dele, com motivo proprio no
rastro (`pre-requisito provado pelo perfil (pos §3)`) — quem auditar depois
precisa distinguir "nao perguntei porque ja sei" de "nao perguntei porque nao
mudava a conduta".

- **Tres campos lidos, so eles:** `vocabulario`, `conversa`, `forma`. `conversa`
  nao e degrau da escada: argumentar e evidencia do TOPO, e por isso vale como
  `vocabulario`.
- **Lista fechada de evidencias** (frases, le/escreve, alfabetizado, argumenta,
  fluente) — nao e `/(.+?):/` sobre texto livre; o alerta da PEND-189 vale aqui.
- **O VETO vence o positivo.** Qualquer sinal pre-verbal em QUALQUER campo
  conhecido do dominio derruba a inferencia inteira: nao-verbal, nao fala,
  palavras soltas, balbucia, apenas gestos, nao conversa. "Monta frases curtas,
  mas e pouco verbal" e perfil pre-verbal.
- **O veto da CAA e ESTRUTURAL, nao textual.** Quem tem comunicacao alternativa
  tem o CAMPO preenchido, e o valor fala de pranchas e figuras, nao da sigla.
  Procurar "CAA" no texto nao acharia nada — este teste ficou vermelho na
  primeira execucao e foi assim que o defeito da regra apareceu.

**ANTES → DEPOIS, varredura dos 187 perfis** (funcoes reais sobre as linhas
reais de producao, tema `comunicacao`):

| medicao | antes | depois |
|---|---|---|
| escolhem degrau com um ACIMA ja conhecido | 37 | — |
| **pre-requisito PROVADO** (degraus de baixo saem) | — | **13** |
| degrau acima conhecido mas NAO provado (segue perguntando) | — | **28** |
| `NO_ASK` no tema comunicacao | 0 | 3 |

**A DISCRIMINACAO E O PONTO.** A saida A (cega ao valor) suprimiria os 37. A B
suprime 13 e deixa 28 de pe — e os 28 sao, um a um, perfis pre-verbais reais:
"Nao-verbal", "Fala palavras soltas", "aponta e leva pela mao", "suspeita de
apraxia". O caso protegido `c7b57ea3` continua com `decisao: ASK`,
`escolhida: comunicacao.contato`. E o caso que originou a pendencia, o Lorenzo,
passa a perguntar `socializacao.com_quem` — "com quem flui melhor" —, coerente
com um perfil que registra rejeicao de pares.

⚠️ **UM FALSO NEGATIVO DECLARADO, e nao vou atras dele com regex.** `3a8e86a1`
tem `mostra = "relata situacoes de bullying/exclusao para autoridades
(diretora)"` — crianca claramente verbal, que a lista fechada nao pega, e que
segue podendo receber a pergunta pre-verbal. O vies e deliberado: uma pergunta a
mais custa um turno; uma pergunta suprimida custa a conduta. Perseguir cada
formulacao em prosa e como a regra vira `/(.+?):/`.

**PROVA:** 11 testes novos em `escada-pre-verbal.test.ts` — quatro deles medindo
FALSO POSITIVO, nao verdadeiro positivo. Com a correcao neutralizada, **4 ficam
vermelhos**. Suite completa: **3.730 passaram, 7 skipped, 0 falharam**.
`npx tsc --noEmit` limpo e `npm run build` compilado.

**DEPLOY (10/09/2026, 12:18 UTC).** Publicada em `f8577a8`; o health reporta
esse SHA servido, `ref: main`, `ambiente: production`, `ok: true`. Desde o
deploy: **0 erros ou fatais** em `eventos_app` e **nenhum** `lacuna_decisao` —
nenhuma familia conversou ainda.

**PROVA SOBRE A LINHA REAL, com o commit publicado.** Executando
`perfilConsultavelDaLinha` + `escolherLacunaDecisiva` sobre a linha de producao
do Lorenzo: `decisao: ASK`, `escolhida: socializacao.com_quem`, e nenhum degrau
pre-verbal entre as candidatas.

⚠️ **LIMITE DECLARADO, igual ao da PEND-189:** essa execucao rodou FORA do
processo da Vercel, contra o dado ao vivo, com a working tree identica ao commit
que o health reporta (`git diff HEAD` vazio no arquivo). `degrauProvadoPeloPerfil`
e funcao pura, sem ambiente nem I/O — mas a distincao existe e fica escrita.

**O QUE FALTA PARA A BAIXA:** um turno real em que o tema seja comunicacao e o
perfil prove o pre-requisito, com `lacuna_decisao` mostrando o descarte por
`pre-requisito provado`.

---

**A PROVA FALHOU NO PRIMEIRO TURNO REAL (10/09/2026, 12:27) — e o motivo virou
a PEND-194.**

Turno do Mario (`9c14b56b` / `7da80c3a`), SHA `9a5715a`, caminho
`experimental`, `provider: openai`, `gpt-5.6-luna`, Core v11, UMA chamada
`ayla_experimental` (envelope valido).

| verificacao | resultado |
|---|---|
| candidatas | as SEIS da escada + `socializacao.com_quem` + `emocional.ajuda` + 2 sensoriais |
| `degrauProvadoPeloPerfil` | **-1** |
| descartes por `pre-requisito provado` | **zero** |
| decisao | `ASK` · `comunicacao.contato` |
| `campo_investigado` | `null` — a Ayla nao perguntou nada |
| o Core seguiu a sugestao? | **nao**, e contradisse na primeira linha |

**A regra nao errou: ela nao teve o que disparar.** A evidencia de fala
funcional do Mario esta em `comunicacao.outras`, que nao e campo de prova — e
nao pode ser, sob pena de virar interpretacao de texto livre por regex, que e o
que a PEND-189 proibe.

E este e exatamente o falso negativo que a correcao declarou por escrito
(`3a8e86a1`), aparecendo no primeiro turno real. A correcao continua valida e
no ar; o que falta esta na ESCRITA do perfil, nao na leitura. **Gate B segue
sem baixa.**

### PEND-193
**Envelope invalido so avisa em `console.warn` — o `null` nao se distingue da falha**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-10

Achada ao provar a PEND-187B. `campo_investigado: null` tem dois significados
opostos: o Core olhou a propria fala e declarou que nao investigou campo nenhum,
ou o envelope veio invalido e o turno caiu na passada de texto livre — onde o
campo e zerado por principio. No dado persistido os dois sao a MESMA linha.

O caminho de recuperacao emite `console.warn("[ayla:oficial] envelope invalido")`
— e `logEvent` so persiste severidade de erro, entao isso some com a retencao da
Vercel (§11 do protocolo).

Hoje da para distinguir por FORA, contando chamadas `ayla_experimental` em
`api_calls`: 1 chamada = envelope valido, 2 = recuperacao. Foi assim que a baixa
da 187B foi provada (8 turnos, 1 chamada cada). **Isso e uma muleta que depende
do volume ser pequeno** e de alguem se lembrar de contar.

Nao corrigido junto com a baixa de proposito: acrescentar emissor e mudanca no
caminho mais quente do produto, e a missao de agora era provar, nao ampliar.

**Criterio de conclusao:** um evento persistido distinguindo envelope valido de
recuperacao, e o `null` do rastro passando a ser legivel sem consultar
`api_calls`.

### PEND-194
**O canal de 99% do aprendizado usa o extrator fraco — migracao para o extrator unificado**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PARCIAL — flags de sombra e escrita global ligadas; efeito e qualidade não auditados** · Aberta em: 2026-09-10

**RECONCILIAÇÃO 04/10/2026.** O health público sem cache serviu
`9bf4975dd621db6fd01607eb318425a0d670023a` em `main/production` e
reportou `kolo_extrator_sombra=true` e `kolo_extrator_escrita="todas"`.
A declaração antiga de sombra inerte está superada. O health comprova a
configuração, não a execução de extrações, a integridade das escritas ou ganho
contra os 16,1% do baseline. Auditar somente metadados agregados e prova
negativa/sintética antes de chamar a migração de concluída; não ler perfis
nem usar família como QA.

**CONTAGEM READ-ONLY 05/10/2026, 08h35 BRT.** No health sem cache das 09h09,
o mesmo SHA e as mesmas flags continuavam servidos. Em `eventos_app`, sem
ler perfis, fatos, mensagens ou identificadores, houve **32** eventos
`extrator_escreveu` nas 24 horas anteriores e **254** nos sete dias; nesse
período, zero eventos `extrator_escrita_falhou` e zero
`aprendizado_pos_resposta_falhou`. A sombra ficou em zero, como previsto pelo
código quando o novo escritor é o dono de todos os turnos. Somando apenas
contadores numéricos dos 254 eventos: **136** fatos de camada 1, **31** no
balde de sobra (22,8% desta unidade), **10** sem subcampo e **11** rejeitados.
O baseline histórico de 16,1% conta incorporações com par anterior, não fatos
extraídos: **não são denominadores equivalentes**. Esta medição comprova uso
global e ausência de falha registrada, mas não acerto semântico dos campos,
nem que 254 perfis tenham sido alterados: o evento também pode registrar
zero fatos. Ela não supera o portão de qualidade da Fase 2. Falta uma
comparação pareada e prova negativa/sintética antes de concluir;
não usar conta real como QA.

**COMPARAÇÃO DE UNIDADE, NÃO DE POPULAÇÃO (05/10/2026).** Entre 10/09 e
28/09, 60 eventos `extrator_sombra` somaram 79 fatos de camada 1, 8 no
balde (10,1%) e 2 rejeitados. Na mesma janela ampla, 513 eventos
`extrator_escreveu` somaram 256 fatos, 53 no balde (20,7%) e 18 rejeitados.
Os contadores têm a mesma definição no código, mas sombra e escrita
observaram turnos distintos, sem pareamento de família, caso ou período
exato de ativação. A última semana do escritor ficou em 22,8% por fato.
Esses números **não demonstram ganho** e não autorizam atribuir piora
causalmente ao extrator; pedem avaliação pareada com casos sintéticos e
metadados seguros antes de declarar a configuração global validada.

Nasceu da PEND-192, no turno real do Mario (10/09, 12:27). O decisor sugeriu
`comunicacao.contato` — degrau pre-verbal — para uma crianca cujo perfil diz
**"Conversa bem, estamos treinando ter autonomia e ligar para resolver coisas,
agendar cabeleireiro"**. O Core sabia (abriu a resposta com "Como o Mario
conversa bem") e o Gate B nao, porque o fato mora em `comunicacao.outras` e o
Gate B le CAMPO ESTRUTURADO.

**CAUSA RAIZ — a frase nunca foi roteada.** Ela e da mae, em primeira pessoa,
digitada na caixa "Outras observacoes" que o proprio produto oferece. Depois
disso a Ayla ANEXOU ao mesmo campo tres vezes (04/08 11:27, 04/08 11:40, 07/08
00:33), porque `rotearFatoSubcampo` tem fallback declarado: *"se o fato nao
encaixa em nenhum campo especifico, use o ULTIMO campo (observacoes)"*. **Nada
jamais rele `outras`.**

E `lib/conhecimento/fato.ts` ja documentava a classe: *"a web, ao receber
sub-campo invalido, o troca por null — e `aplicarTextoCampo` cai no ULTIMO
sub-campo, que quase sempre e 'Outras observacoes'. O fato nao some: e
arquivado no lugar errado, calado."*

**BASELINE (30 dias ate 10/09/2026), medido em producao:**

| medicao | resultado |
|---|---|
| incorporacoes no periodo | **274 — 100% `origem=ayla`** (WhatsApp) |
| `extrair_conhecimento` (extrator da web) | **4 chamadas** |
| aprovadas / rejeitadas | 244 / 30 |
| incorporacoes com par anterior para diff | 143 |
| **fatos que cairam em `outras`** | **23 — 16,1%** |
| perfis com algum `outras` preenchido | **58 de 187**, ~294 frases, 16 dominios |

Custo do caminho atual: `ayla_parser` (sonnet, 272 chamadas, US$ 1,17) +
`ayla_rotear_kv` (haiku, 273, US$ 0,39). **Sao DOIS modelos para colocar UM
fato**, e o segundo existe so para descobrir o sub-campo que o primeiro nao
declara.

**O MECANISMO JA EXISTE, e nao e novo:** `conhecimento/extrair.ts` +
`fato.ts` extraem N fatos **com sub-campo declarado**, vendo o perfil, com
guardas fail-closed e `Via` que ja preve `whatsapp_texto`/`whatsapp_audio`. O
proprio arquivo diz: *"NESTA FASE O WHATSAPP AINDA NAO CHAMA. A migracao dele e
o portao seguinte, e depende de aprovacao."* Aprovada em 10/09/2026.

⚠️ **O BACKFILL EM MASSA FOI REPROVADO POR EVIDENCIA.** Dry-run do roteador
existente sobre os 18 perfis com `comunicacao.outras` (31 frases, sem escrita):
13 iriam para campo estruturado, mas **`c7b57ea3` — "fica mais agitado e tem
dificuldade em expressar" — foi para `caa`**, e "Ela e muito visual" foi para
`le_labios`. ~15% de colocacao errada. O roteador foi feito para posicionar um
fato NOVO com contexto de conversa, nao para normalizar prosa antiga em lote.
Usa-lo assim inventaria fato sobre crianca — o pior desfecho possivel.

---

**FASE 1 — SOMBRA (implementada, flag DESLIGADA).**

`extrator-sombra.ts` roda o extrator unificado sobre o MESMO turno que o
caminho atual acabou de processar e publica `extrator_sombra` com o que ele
TERIA proposto. **Nao escreve no perfil, nem em `sugestao_perfil_vivos`.** O
caminho de producao continua byte a byte o mesmo.

- **Fora do caminho critico:** entra no bloco `void` que ja roda DEPOIS da
  bolha enviada. A familia nao espera um milissegundo.
- **Sem palavra da familia no evento:** so chaves `campo.subcampo`, contagens e
  motivos de recusa. Um teste prende isso.
- **`ehBaldeDeSobra` nao e `key === "outras"`** — e "e o ULTIMO sub-campo do
  dominio", que e como o fallback de fato decide.
- **Custo:** so com a flag ligada; ~US$ 3/mes no volume atual, marcado com
  `meta.sombra` para ser separavel.

**PROVA:** 9 testes; com a guarda da flag neutralizada, 2 ficam vermelhos.
Suite completa **3.739 passaram, 0 falharam**; `tsc` limpo; build compilado.

⚠️ **NAO MEDE NADA ATE ALGUEM LIGAR.** Falta `KOLO_EXTRATOR_SOMBRA=1` na
Vercel — o agente nao tem acesso ao painel. Enquanto isso, a fase 1 esta no ar
e inerte, que e o estado correto para uma flag nao provada.

**CRITERIO PARA A FASE 2 (trocar a escrita):** com a sombra ligada por tempo
suficiente, o extrator unificado tem de mostrar **menos fatos no balde de
sobra que os 16,1% do baseline**, sem aumento de `motivos_rejeicao` que
indiquem perda de fato. So entao a escrita muda, e atras da mesma flag.

⚠️ **E ESTA FASE VIROU DEPENDENCIA DE OUTRA FRENTE (10/09/2026).** A PEND-197
— produzir `habilidadesProvadas` a partir do Perfil — foi formalmente bloqueada
por esta Fase 2, e a razao esta medida: dos 187 perfis, o campo mais confiavel
de comunicacao (`forma`, seletor fechado) esta preenchido em **15%**; os demais,
entre 4% e 13%. Enquanto 16,1% dos fatos cairem em `outras`, nao ha leitura
estruturada com cobertura util — e ler `outras` com regex esta proibido.

Ou seja: esta Fase 2 nao destrava so a qualidade do Perfil. Ela destrava a
cadeia **PEND-197 → migracao 0086 → ingestao dos 45 chunks → BIA conectada**.

---

**BLOQUEIO EXTERNO (10/09/2026, 13:33 UTC) — a medicao nao comecou.**

| verificacao | resultado |
|---|---|
| SHA servido | `af2f145` · `ref: main` · `ambiente: production` |
| health | HTTP 200, `ok: true`, DB 557 ms |
| `flags.kolo_extrator_sombra` | **`false`** |
| `flags.ayla_pos_trial` · `ayla_experimental_todas` | `true` · `true` |
| eventos `extrator_sombra` | **0** |
| turnos desde o deploy | 0 |

**AMOSTRA DA FASE 1: ZERO.** E zero por configuracao, nao por falta de trafego —
distincao que so existe porque o health passou a publicar a flag.

**O QUE FOI DESCARTADO COMO CAUSA, por medicao:**

1. *"Variavel so vale em deploy novo"* — verdadeiro e ja resolvido: dois deploys
   novos subiram depois da configuracao (`e0d9bb4`, `af2f145`).
2. *"A flag so aceitava `1`"* — era defeito MEU, corrigido em `af2f145`, que le
   `1` **ou** `true` sem caixa, como `AYLA_EXPERIMENTAL_TODAS` e
   `AYLA_POS_TRIAL` — as duas respondendo `true` no MESMO bloco do health.

**AS TRES HIPOTESES QUE SOBRAM sao todas de configuracao, nenhuma de codigo:**
escopo errado (Preview/Development em vez de Production, ou outro projeto);
nome diferente de `KOLO_EXTRATOR_SOMBRA`; ou valor que nao e `1` nem `true`
(aspas literais, espaco, outra palavra).

⚠️ **NENHUM CONTORNO SERA IMPLEMENTADO.** Nao se ajusta codigo para adivinhar
uma configuracao ausente: o resultado seria uma flag que liga sozinha, que e o
oposto de rollout controlado.

**DESBLOQUEIO:** acesso a Vercel Production (com o Sergio). Ao ligar, o health
responde `flags.kolo_extrator_sombra: true` no deploy seguinte, e a medicao
comeca sozinha — a Fase 1 ja esta publicada.

⚠️ **UM DIAGNOSTICO FICOU FORA DE PROPOSITO.** Cheguei a escrever
`kolo_extrator_sombra_definida` (so a PRESENCA da variavel, nunca o valor), que
separaria "nao existe neste ambiente" de "existe com valor irreconhecivel".
Testado e compilado, **nao commitado e revertido** para nao contaminar a frente
seguinte. Se o desbloqueio na Vercel nao resolver de primeira, e a proxima
medicao a fazer.

**RELACOES.** [[pend-192]] (que so fecha quando decisor e Core lerem o mesmo
conhecimento), [[pend-185]] (rastro do caminho vivo), [[pend-190]] (a
incorporacao parafraseia — por isso busca lexical nao prova ausencia).

### PEND-195
**A base da pos nao tem o mecanismo do caso Mario: perda de acesso a fala sob estresse**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA — lacuna de FONTE, nao de codigo** · Aberta em: 2026-09-10

Achada ao montar os 15 chunks piloto (bancada `scripts/bancada/bia-pos/`).

O caso que originou a frente inteira e o do Mario (turno real de 10/09, 12:27):
crianca que **conversa bem** e que, na crise, **trava** — o proprio perfil dela
diz "durante crises nao consegue falar (sistema em sobrecarga)". A Ayla precisou
raciocinar sobre isso sozinha.

**MEDIDO nas duas fontes canonicas** (`material-pos-v1-ORIGINAL.md` +
`material-pos-compendio-v1-ORIGINAL.md`):

| termo | A | B |
|---|---|---|
| "nao consegue falar" | 0 | 0 |
| "regressao" | 0 | 0 |
| "perda" | 0 | 0 |

O que existe e **vizinho, nao equivalente**: custo cognitivo e sobrecarga (A
§1.4), efeito espelho na crise e amigdala (A §6), comportamento e comunicacao
(A §1.1). Nenhum deles diz que a linguagem elaborada fica indisponivel sob
ameaca — que e exatamente o mecanismo que o turno do Mario pedia.

⚠️ **NENHUM CHUNK FOI INVENTADO PARA COBRIR ISSO.** Escrever um chunk afirmando
o mecanismo seria produzir conhecimento clinico a partir do palpite do agente e
carimba-lo de "base da pos" — a pior classe de erro possivel nesta frente.

**O QUE ISSO SIGNIFICA PARA A EXPECTATIVA:** o caso Mario **nao vai** ficar
completo so com a ingestao do corpus atual. A calibracao de 10/09 fez o que
podia — ele passou a receber regulacao e comunicacao juntas, sem apraxia
dominando —, mas o conhecimento especifico nao existe para ser recuperado.

**Criterio de conclusao:** uma fonte que trate a indisponibilidade de linguagem
sob sobrecarga entra no corpus canonico, com procedencia, e um chunk sobre ela
e recuperado pelo caso Mario na bancada.

### PEND-196
**Conhecimento pre-verbal recuperado para crianca que ja fala — a PEND-192 do lado da BIA**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **BAIXADA — implementada e provada na bancada (10/10)** · Aberta em: 2026-09-10 · Baixa em: 2026-09-10

Medido na bancada do corpus completo (45 chunks, 10 casos, `rodar-corpus.mts`).

**O CASO ADVERSARIAL A1 FALHOU.** Adolescente de 15 anos, "fala muito bem e
escreve redacao sozinho", tema `comunicacao`. O bloco recuperou
`pos-a-03-escada` — *"a fala e o telhado: contato visual → atencao compartilhada
→ imitacao → gestos → troca de turnos → fala"* — com score 88.

E nao e caso isolado. No turno real do Mario (9 anos, conversa bem), **2 dos 5
chunks do bloco pressupoem linguagem ausente**: sabotagem amigavel e "entende
tudo o que eu mando". No caso de tres dominios, **3 de 5**.

**E EXATAMENTE A CLASSE DA PEND-192, do outro lado do sistema.** La o decisor de
lacuna escolhia `comunicacao.contato` para quem le e escreve; aqui o recuperador
entrega a escada pre-verbal para quem argumenta. A causa e a mesma: **nada no
mecanismo sabe que a crianca ja provou um degrau superior.**

**O QUE O SCHEMA ATUAL NAO RESOLVE, conferido campo a campo:**

| tentativa | por que nao serve |
|---|---|
| `faixa_etaria_max_meses` | idade nao e nivel de linguagem: existe adolescente nao-verbal |
| `nivel_de_cautela: nao_usar_sem_contexto` | o filtro duro dela e "nucleo ≠ dominio", outra semantica |
| `habilidades_relacionadas` | hoje so SOMA score; marcar pre-requisito ali seria um campo com duas semanticas — o defeito de `transicoes` que o Gate A cobrou |

**A PROPOSTA (nao implementada):**

1. **Coluna nova `pressupoe_ausencia_de text[]`** na `bia_chunks` — migracao de
   uma linha, numerada a partir de 0085. Diz o que o chunk PRESSUPOE que a
   crianca ainda nao tem ("fala_funcional", "atencao_compartilhada").
2. **`ContextoBia` ganha `habilidadesProvadas?: string[]`** — NEUTRO. A BIA nao
   importa `degrauProvadoPeloPerfil` nem conhece o Gate B: quem chama e que
   preenche. E isto e deliberado — uma dependencia direta entre `lib/bia` e
   `lacuna-decisiva.ts` acoplaria dois modulos que hoje nao se conhecem, e o
   §15 pede um dono por decisao.
3. **Veto em `filtrarDuro`**, nao penalidade: se o contexto prova a habilidade
   que o chunk pressupoe ausente, o chunk **sai**. Recuperar com score baixo nao
   basta — a cota poderia trazer de volta.
4. Os **9 chunks ja marcados** com `_pressupoe` no corpus (`corpus-pos-v1.json`)
   sao a lista inicial, e a marcacao ja esta escrita e revisavel.

⚠️ **NAO REPLICAR A PEND-192 AS CEGAS.** La a prova vem de tres campos do
perfil com lista fechada de evidencias e veto por sinal pre-verbal. Aqui o
consumidor da prova e outro, e a decisao de QUEM produz `habilidadesProvadas`
ainda nao foi tomada — pode ser o mesmo `degrauProvadoPeloPerfil`, pode ser um
leitor proprio do perfil. Isso e desenho, nao ajuste.

**CUSTO DE ESPERAR:** nenhum enquanto a BIA estiver desligada. Se o corpus for
ingerido antes, os 9 chunks precisam de um UPDATE depois — barato, porque o
`hash` e estavel e o importador e idempotente.

**Criterio de conclusao:** o caso A1 da bancada passa a nao recuperar nenhum
chunk pre-verbal, e o caso 2 (crianca que leva pela mao) continua recuperando
todos — provado na mesma bancada, sem alterar os chunks.

### PEND-197
**Quem transforma o Perfil Vivo em `habilidadesProvadas` — o produtor que ainda nao existe**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA — BLOQUEADA POR DEPENDENCIA: PEND-194 Fase 2** · Aberta em: 2026-09-10

A PEND-196 fechou o CONSUMIDOR: a BIA veta conhecimento incompativel com o que o
contexto prova. O produtor nao existe.

**O QUE ESTA PROVADO E O QUE NAO ESTA.** A bancada de 10 casos passou 10/10 — e
em todos eles `habilidadesProvadas` foi preenchido **a mao**, a partir da fala
da familia ("ele conversa bem", "as vezes aponta"). Isso prova que o veto
funciona quando recebe o conjunto certo. **Nao prova que o sistema vivo sabe
construir esse conjunto.**

**O RISCO E CONHECIDO E TEM NOME.** Se o produtor reinterpretar prosa livre, ele
repete a classe da PEND-192: la o fato "Conversa bem" estava em
`comunicacao.outras` e o Gate B nao enxergava, porque le CAMPO ESTRUTURADO. Um
produtor que leia `outras` com regex para decidir `fala_funcional` seria
exatamente a regex ampla que a PEND-189 proibe.

**AS OPCOES, sem decidir agora:**

1. **Reusar `degrauProvadoPeloPerfil`** (lacuna-decisiva.ts) e traduzir o degrau
   provado para o vocabulario `BIA_HABILIDADES`. A traducao mora em quem CHAMA,
   nunca dentro de `lib/bia` — a fronteira da PEND-196 e deliberada.
2. **Leitor proprio** sobre `perfilConsultavelDaLinha`, com a mesma lista
   fechada de evidencias.
3. **Esperar a PEND-194 fase 2**: com o extrator unificado escrevendo em campo
   estruturado, `comunicacao.forma`/`vocabulario`/`conversa` passam a ser
   confiaveis, e o produtor fica trivial.

⚠️ **A opcao 3 e a unica que ataca a causa.** As duas primeiras convivem com o
dado torto; a terceira conserta o dado. Isso liga esta pendencia a PEND-194, que
esta BLOQUEADA EXTERNAMENTE.

**Criterio de conclusao:** um turno real em que `habilidadesProvadas` seja
construido pelo sistema, e a bancada dos 10 casos passe com o conjunto vindo do
Perfil em vez da mao.

---

## DEPENDENCIA FORMALIZADA (10/09/2026)

**PEND-197 NAO COMECA ANTES DA PEND-194 FASE 2.** A opcao 3 foi escolhida: nao
se constroi um leitor que conviva com o dado torto; conserta-se a escrita e o
leitor fica trivial.

**AS QUATRO REGRAS, que valem para quem implementar:**

1. **Nao ler `comunicacao.outras` com regex.** E o campo onde a prosa cai; ler
   com regex e reproduzir a PEND-189 (`/(.+?):/` transformando desabafo em
   fato) e a PEND-192 (interpretar prosa para decidir conduta).
2. **Nao reinterpretar prosa dentro do retriever da BIA.** `lib/bia` recebe
   fatos estruturados; a fronteira da PEND-196 e deliberada.
3. **Nao criar um segundo extrator.** A PEND-194 existe exatamente para ter UM.
4. **Nao duplicar a logica do decisor de lacuna.** Se `degrauProvadoPeloPerfil`
   servir, quem TRADUZ e o chamador — a BIA nao o importa.

---

## MAPA: as 10 habilidades da BIA × o Perfil de hoje

Medido sobre os **187 perfis reais** em 10/09/2026.

⚠️ **O CAMPO MAIS CONFIAVEL COBRE 15% DA BASE.** `comunicacao.forma` e o unico
seletor fechado do dominio ("Fala frases" · "Fala palavras soltas" ·
"Nao-verbal") e esta preenchido em **28 de 187**. Os demais campos ficam entre
4% e 13%. Nao ha, hoje, produtor possivel com cobertura util — e essa e a
medicao que sustenta a dependencia.

| habilidade BIA | campo(s) do Perfil | preenchido | confiabilidade | depende da 194? | regra de inferencia |
|---|---|---|---|---|---|
| `fala_funcional` | `comunicacao.forma` | 15% | **alta** (seletor) | nao para o valor, SIM para a cobertura | `forma ∈ {Fala frases, Fala palavras soltas}` → provada |
| `frases` | `comunicacao.forma` | 15% | **alta** (seletor) | idem | `forma = "Fala frases"` → provada |
| `conversa_reciproca` | `comunicacao.conversa` | 6% | **baixa** (texto livre) | **SIM** | so com o campo estruturado; hoje exigiria ler prosa |
| `leitura_escrita` | — | 0% | **inexistente** | **SIM** | nao ha campo. Hoje vive em `vocabulario` ou `outras`, em prosa |
| `comunicacao_simbolica` | `comunicacao.forma`, `.caa` | 15% / 5% | media | parcial | `forma ≠ Nao-verbal` **ou** `caa` preenchido → provada |
| `gestos_intencionais` | `comunicacao.contato`, `.mostra` | 4% / 13% | **baixa** (texto livre) | **SIM** | hoje exigiria interpretar "aponta" na prosa |
| `atencao_compartilhada` | `comunicacao.contato` | 4% | **baixa** | **SIM** | idem |
| `atencao_social` | `comunicacao.contato` | 4% | **baixa** | **SIM** | idem |
| `imitacao` | `imitacao.padrao` | **4%** | **alta** (seletor) | SIM (cobertura) | `padrao ∈ {Imita bastante, As vezes}` → provada |
| `troca_de_turnos` | `comunicacao.iniciativa` (so nao-verbal), `.conversa` | 5% / 6% | baixa | **SIM** | `iniciativa = "Mostra o que quer"` e sinal fraco, nao prova |

**O QUE JA SE INFERE DETERMINISTICAMENTE, SEM LLM:** apenas o que sai de
SELETOR — `fala_funcional`, `frases`, `imitacao` e, parcialmente,
`comunicacao_simbolica`. Todo o resto exigiria interpretar texto livre, que e
justamente o proibido. E o fecho transitivo de `BIA_HABILIDADE_IMPLICA` faz o
resto de graca: provar `frases` ja implica atencao social, atencao
compartilhada, imitacao, gestos e troca de turnos.

⚠️ **ATE O SELETOR TEM VAZAMENTO.** Entre os 28 valores de `comunicacao.forma`
ha **"Fala frases curtas"** — que nao esta no enum. Alguem (o roteador da Ayla)
escreveu fora da lista, e o parser aceitou. Um produtor que compare por
igualdade exata erraria esse caso; um que compare por prefixo aceitaria
qualquer coisa. **Mais uma razao para a escrita ser corrigida antes da leitura.**

---

## O CASO MARIO — por que ele ainda nao pode ser automatico

Perfil real de `7da80c3a`, lido em 10/09/2026:

| | |
|---|---|
| `comunicacao` — conhecidos | **apenas `outras`** |
| `comunicacao` — lacunas | forma, mostra, entende, vocabulario, ecolalia, conversa, contexto, le_labios, iniciativa, contato, caa |
| o que esta preso em `outras` | *"**Conversa bem**, estamos treinando ter autonomia e ligar para resolver coisas, agendar cabeleireiro."* |
| `imitacao` | **nenhum campo preenchido** |
| `socializacao` | `disposicao = "Custa / cansa"` · `interage = "Raramente"` |

**O QUE DEVERIA SAIR quando a escrita estiver correta:** com "Conversa bem" no
campo `comunicacao.conversa` (ou `forma = "Fala frases"`),
`habilidadesProvadas` seria `["conversa_reciproca"]` — e o fecho transitivo
entregaria as outras sete de graca. E o veto da PEND-196 tiraria exatamente os
tres chunks que a bancada mostrou: escada, "entende tudo" e sabotagem.

**POR QUE NAO DA PARA CONFIAR HOJE:** o unico lugar onde a informacao existe e
`outras` — texto livre, no campo que o Gate B nao le e que o roteador da Ayla
usa como fallback. Extrair "conversa bem" dali seria exatamente a regex proibida
pela regra 1. **O Mario nao sera corrigido a mao**: ele e a prova de que o
defeito e da escrita, e corrigir o dado apagaria a evidencia.

---

## A SEQUENCIA, por escrito

1. **PEND-194 Fase 2** — o extrator unificado passa a escrever em campo
   estruturado (hoje 16,1% cai em `outras`). *Bloqueada externamente: falta
   `KOLO_EXTRATOR_SOMBRA` na Vercel.*
2. **PEND-197** — o produtor le SELETOR e campo estruturado, sem prosa.
3. **Migracao 0086 aplicada** e os 45 chunks ingeridos.
4. **BIA conectada**, atras da flag, com a bancada de 10 casos rodando contra o
   conjunto vindo do Perfil.

⚠️ **Inverter a ordem tem custo conhecido:** ligar a BIA antes do passo 2 daria
`habilidadesProvadas` vazio para 85% da base — e veto que nao dispara e o mesmo
que nao existir, com a diferenca de dar a impressao de que existe.

### PEND-198
**Um em cada tres turnos nao aprendia nada — promise solta depois da resposta**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **BAIXADA — causa corrigida e comprovada em producao; n=5 pos-correcao, suficiente como prova do MECANISMO e nao como estimativa da taxa historica** · Aberta em: 2026-09-11 · Baixa em: 2026-09-11

Achada ao investigar por que 3 dos 6 turnos da microprova da PEND-194 nao
geraram sombra. **Nao era guarda da sombra nem do extrator: era defeito
funcional do produto.** O turno respondia bem e o sistema nao aprendia nada
daquele relato.

**BASELINE — RETIFICADO EM 11/09/2026. NAO HA TAXA HISTORICA CONFIAVEL.**

⚠️ **A PRIMEIRA VERSAO DESTA PENDENCIA AFIRMAVA "cobertura 67,2%, perda 32,8%"
NA JANELA 01/09→11/09. ESSE NUMERO NAO SE SUSTENTA**, e a retificacao vale mais
que o numero:

- O denominador era **envios** do caminho experimental (311). **Um turno pode
  entregar mais de uma bolha** — a mensagem do Plano mais a resposta —, e ali
  ele contava duas vezes. Na propria microprova pos-correcao, 5 turnos
  produziram 6 envios.
- O denominador alternativo por turno (`decisao_turno`) devolve **145%** na
  mesma janela, o que so prova que ele tambem nao serve.
- E `turno_externo`, o unico id por turno, **era ele mesmo perdido** pelo
  defeito: 113 rastros contra 209 execucoes do bloco.

**Conclusao: nao existe denominador retrospectivo confiavel para 01/09→11/09, e
nenhum outro numero foi inventado para substitui-lo.** O que existe e a
contagem POR TURNO da microprova, reconstruida mensagem a mensagem.

**A EVIDENCIA QUE FICA, e que basta:**

| evidencia | resultado |
|---|---|
| causa raiz no codigo | `void (async () => {})()` fora da cadeia aguardada pelo `after()` |
| sabotagem (voltar o `void`) | **7 testes vermelhos**, incluindo o comportamental |
| microprova ANTES, por turno | **3 de 6 turnos** executaram o aprendizado — **50%** |
| microprova DEPOIS, por turno | **5 de 5** — **100%** |

**CAUSA RAIZ.** O bloco era disparado com `void (async () => {…})()` depois do
envio. O `processInbound` inteiro roda dentro do `after()` do webhook
(`maxDuration = 300`), e o `after()` aguarda a PROPRIA callback — que aguarda o
`processInbound`. **A promise solta fica fora dessa cadeia**: quando a funcao
retornava, a lambda podia congelar com o aprendizado no meio. O unico rastro era
um `console.warn`, que some com a retencao da Vercel.

O comentario do proprio codigo dizia *"SEM `await`. O turno retorna e a
persistencia segue"*. Verdade num processo longo; falso em serverless.

⚠️ **HAVIA UM TESTE DELIBERADO PRENDENDO O DEFEITO.** `persistencia-pos-resposta`
tinha o teste 2 exigindo `void` e a sabotagem **S2 · `await` na IIFE (a mae
volta a esperar a persistencia)**. A justificativa **nao se sustenta**, e a
prova estava no cabecalho do mesmo arquivo: a bolha ja foi entregue por
`enviarEPersistir` ANTES do bloco. Quem espera com o `await` e a FUNCAO, nao a
familia. E o debounce (`aguardarTurnoDaMae`) claima MENSAGENS e nao libera lock
no fim — a fala seguinte abre a propria invocacao e a propria janela. Os dois
testes foram invertidos, com o motivo escrito neles.

**IMPACTO.** Perfil Vivo crescia a dois tercos da velocidade real; a
longitudinalidade (diarios, check-ins, eventos) perdia um terco dos relatos; e
a PEND-194 media a sombra so nos turnos que sobreviviam ao runtime. Para a
PEND-197 o efeito e direto: campo estruturado que nunca foi escrito nao pode ser
lido depois.

**CORRECAO.** `void` → `await` no bloco, mantendo-o DEPOIS do envio (mover para
antes esta proibido por desenho). E a falha deixou de ser `console.warn`: virou
evento **persistido** `aprendizado_pos_resposta_falhou`, com o `turno` para
cruzar com `turno_externo` e `extrator_sombra`, sem relancar — o aprendizado
continua secundario a conversa.

**PROVA.** 8 testes comportamentais novos em `aprendizado-aguardado.test.ts`,
rodando `processInbound` de verdade **sem nenhum `sleep`** — e o sleep de 50 ms
que `persistencia-caminho-real` usava era justamente o sintoma da promise
solta. Sabotagem (voltar o `void`): **7 vermelhos**, incluindo o comportamental
*"processInbound NAO resolve com o aprendizado pendente"*. Suite completa
**3.797 passaram, 0 falharam**; `tsc` limpo; build compilado.

---

**PROVA EM PRODUCAO (11/09/2026, 18:34–18:36, SHA `81e9014`).**

Cinco turnos reais, cruzados **por `turno_id`** — nao por relogio:

| turno | fala | sombra: fatos / chaves |
|---|---|---|
| `tn_mtxaovx0` | "Manu fala frases e conversa bem quando esta calma" | 1 · `emocional.sinais` |
| `tn_mtxapkr7` | "acorda duas vezes por noite…" | 2 · `comunicacao.mostra`, `emocional.sinais` |
| `tn_mtxaq88b` | "quando fica nervosa nao explica o que quer" | **0** |
| `tn_mtxaqouk` | "imita bastante o que eu faco" | 3 · `emocional.outras`, **`imitacao.padrao`**, `imitacao.aprende_imitando` |
| `tn_mtxar23x` | "Hoje sstou cansada. So isso" | **0** |

**5 turnos · 5 `turno_externo` · 5 `ayla_parser_pos` · 5 `extrator_sombra` ·
5 `lacuna_decisao` · 0 `extrator_sombra_falhou` · 0
`aprendizado_pos_resposta_falhou`.** Cobertura **5/5**, sem uma lacuna no
cruzamento — e antes da correcao os contadores nem concordavam entre si (113
rastros x 209 blocos).

⚠️ **E O TURNO SEM FATO RODOU.** "Hoje sstou cansada. So isso": o extrator
executou em 2.728 ms e devolveu **zero fatos**, sem rejeicao e sem inventar
nada. Era a pergunta que a microprova anterior nao conseguiu responder, porque
o bloco nao chegava a rodar.

⚠️ **LIMITE DECLARADO: n=5.** Isso prova o MECANISMO — a promise entrou na
cadeia e o bloco passou a rodar —, nao a taxa. Quem for reabrir isto tem de
saber que 5 turnos nao estimam percentual nenhum.

**CRITERIO DE CONCLUSAO (cumprido):** medicao em producao mostrando o bloco
executando em todos os turnos observados, com cruzamento por turno e sem falha
registrada.

**RELACOES.** [[pend-194]] (a sombra media 2/3 do trafego por causa disto),
[[pend-197]] (campo nao escrito nao se le depois).

### PEND-199
**`seedExemplo` e `resetMinhaConta` podem apagar a Manu e o Mario por cascade**
Bloco: **F · Admin/Operacao** · Prioridade: **P1**
STATUS: **ABERTA — investigada, NAO corrigida (correcao fora do escopo da missao que a achou)** · Aberta em: 2026-09-11

Achada ao investigar o isolamento de QA no proprio numero do Sergio (PEND-194).
Nao e defeito da Ayla: e uma arma apontada para a familia admin, que deixou de
ser fixture descartavel e hoje guarda o historico real da Manu e do Mario.

**O RISCO, em uma frase:** os dois botoes de `/admin/teste` agem sobre a
familia do **proprio admin logado** (`user.id`), e a familia do admin logado
e `9c14b56b-32ca-4410-b830-09b16cc9a7a1` — Manu, Mario e agora o Pedro de QA.

**EVIDENCIA (codigo em 2026-09-11, `apps/web/src/app/admin/teste/actions.ts`):**

| acao | o que faz na familia do admin logado |
|---|---|
| `seedExemplo` (l. 137-141) | `from("membros_atipicos").delete().eq("family_account_id", familyId)` — **apaga TODOS os membros**, e o cascade leva perfil vivo, diarios, planos, check-ins e conversas |
| `seedExemplo` (l. 143-147) | sobrescreve `whatsapp_e164` para `+5511999990000` — **o numero real perde o vinculo e o inbound da Ayla deixa de achar a familia** |
| `seedExemplo` (l. 153-169) | sobrescreve `family_profiles` e `perfil_vivo_familia` (a **Camada 2**) com "Ana Exemplo" |
| `resetMinhaConta` -> `recriarFamiliaStub` (l. 34) | `from("family_accounts").delete().eq("id", fam.id)` — **apaga a linha da familia inteira**; o cascade leva tudo abaixo dela |

**POR QUE AS PROTECOES EXISTENTES NAO IMPEDEM.** Nenhuma delas olha para o
*conteudo* da familia:

- `requireAdmin()` protege contra **quem nao e admin** — e o risco aqui e
  justamente o admin, agindo na propria conta.
- Nao existe confirmacao, contagem de dados que serao perdidos, nem
  `dry-run`. Um clique basta.
- Nao existe backup por linha: o unico resgate seria o backup diario do banco
  (ver [[supabase-persistencia-incidente]]).

⚠️ **E o comentario do codigo afirma o contrario do que o codigo faz.** Em
`recriarFamiliaStub` esta escrito, textualmente: *"O usuario de auth e o
controle_acessos NAO sao tocados — so os dados da familia. Por isso e seguro
pra resetar a propria conta de admin."* Era verdade quando a familia admin era
descartavel; hoje "so os dados da familia" **sao** a Manu e o Mario. Caso de
manual do §1: nome e comentario nao sao evidencia.

**DIRECAO SUGERIDA (nao implementada, a decidir quando esta pendencia for
executada).** Barato e suficiente:

1. recusar as duas acoes quando a familia alvo tiver membro com dado real —
   criterio objetivo, por exemplo diario, plano ou conversa existente;
2. ou exigir confirmacao digitando o nome da familia, mostrando **antes** a
   contagem do que sera apagado;
3. e idealmente mover a fixture de teste para uma familia admin dedicada, que
   nao seja a que recebe WhatsApp real.

**CRITERIO DE CONCLUSAO:** um clique em `seedExemplo` ou `resetMinhaConta` com
a conta `kkoloszuk@gmail.com` logada **nao** consegue apagar a Manu nem o
Mario, e existe teste que morde se a protecao for removida.

**NAO FAZER ENQUANTO ESTA ABERTA:** nao abrir `/admin/teste` com a conta
admin real; os dois botoes ficam desarmados apenas pela disciplina de nao
clicar.

**RELACOES.** [[pend-194]] (a missao que a achou), [[limite-uma-crianca]]
(a mesma familia admin e a unica com 3 criancas ativas),
[[supabase-persistencia-incidente]] (o unico resgate hoje e o backup diario).

### PEND-200
**A sombra transforma histórico em fato novo — e atribui fato de um irmao a outro**
Bloco: **B · Ayla** · Prioridade: **P0**
STATUS: **BAIXADA — corrigida em duas etapas, ambas no ar, e comprovada em producao** · Aberta em: 2026-09-11 · Baixa em: 2026-09-11

**A BAIXA, e o que exatamente ela cobre.** Duas correcoes, nesta ordem:

| SHA | o que corrigiu |
|---|---|
| `1b8d16d` | a FRONTEIRA — `transcript` = turno atual, historico em `<contexto_anterior>`, `modo: "estrito"` com a citacao conferida contra a fala de agora |
| `2165626` | a FOTOGRAFIA TEMPORAL — o resumo do Kolo Vivo passa a ser tirado ANTES de `persistirRegistro` e entregue a sombra, que nao rele o perfil |

A segunda so apareceu porque a primeira funcionou. Com a fronteira corrigida, a
sombra parou de emitir lixo do historico e o recall caiu — e o que parecia
regressao do extrator era o relogio: a sombra roda DEPOIS de
`persistirRegistro` e montava o resumo sozinha, entao perguntava "o que ha de
novo?" a um perfil em que o fato do turno ja tinha sido escrito segundos antes
pelo caminho contra o qual ela estava sendo comparada.

**A PROVA (bancada do Bento, 11/09/2026, SHA `2165626`, perfil virgem):**

| | ATUAL | SOMBRA |
|---|---|---|
| recall sobre 18 fatos esperados | 10/18 (56%) | **18/18 (100%)** |
| precisao dos itens emitidos | — | **19/19 (100%)** |
| repeticao historica | 0 | **0** |
| fatos cross-membro | 0 | **0** |
| invencao | 0 | **0** |
| fatos em desabafo puro (esperado 0) | 0 | **0** |
| multi-fato | colapsa num campo | **3 fatos num turno** |
| multidominio | nao | **demonstrado 2x** |
| `outras` bruto | 0% | 10,5% |
| **`outras` EVITAVEL (OU-1)** | 0% | **5,3%** (1 de 19) |
| falhas tecnicas | 0 | **0** |

Isolamento conferido por registro, nao por foco: Mario, Manu, Pedro e Lucas com
linha e Perfil Vivo intactos por hash, zero escritas para qualquer um deles na
janela, e as 11 sugestoes e 12 eventos de sombra todos do Bento.

⚠️ **O LIMITE DA EVIDENCIA, QUE FICA REGISTRADO JUNTO DA BAIXA: n=12, UMA
crianca, UM operador, UMA sessao.** Isso prova o MECANISMO e a qualidade
estrutural — nao estima taxa em trafego diverso. As 12 falas eram todas
declarativas, em primeira pessoa e em texto puro. **NAO foram exercitados em
producao:** audio, resposta curta ("sim", "ja esta na letra f"), plural /
irmaos, foto, turno agrupado pelo debounce, contradicao direta ("na verdade nao
e assim") e fala sobre a mae (camada 2). Quem for ampliar o alcance da escrita
tem de medir esses casos antes, e nao depois.

**A UNICA OCORRENCIA DE `outras` EVITAVEL** foi `comunicacao.outras` recebendo
"troca algumas letras" quando `comunicacao.vocabulario` existia, estava
disponivel e comportava o valor. E defeito real de escolha do extrator, pequeno
e nao bloqueador — fica como divida conhecida, para ser medida na ampliacao.

**A segunda ocorrencia de `outras` e JUSTIFICADA (OU-2):** "o banho melhorou"
nao tem destino estruturado em nenhum dominio — o schema nao tem campo de
EVOLUCAO. Isso e lacuna de schema, nao falha do extrator, e nao foi mascarada
como se fosse.

**RELACOES.** [[pend-194]] (a Fase 2 e o passo seguinte, e nao foi promovida
por esta baixa), [[pend-201]] (um turno da bancada respondeu e nao publicou
`turno_externo`), [[isolamento-entre-irmaos]] (o vetor que esta correcao
fechou).

Achada na sessao controlada de 12 turnos com a crianca de QA (Pedro,
`26fb0aa0`), em 11/09/2026, SHA `03b91fe`. A sombra nao escreve, entao **nada
foi corrompido** — mas o que ela publicou e exatamente o que ela TERIA escrito
na Fase 2.

**CAUSA RAIZ.** `carregarHistorico` (orchestrator.ts) devolve `turnos.slice(-6)`
— os ultimos 6 turnos da FAMILIA, sem janela de tempo e sem filtro de irmao —
e `extrator-sombra.ts` concatena esse historico com a fala do turno num unico
bloco `<conversa>`, que e a **fonte extraivel** do extrator unificado. O modelo
nao tem como distinguir o que e novo do que ja foi dito.

⚠️ **O CONTRASTE QUE PROVA A CAUSA.** O parser de PRODUCAO (`parser.ts`) ja
separa `<conversa_recente>` (contexto) de `<mensagem_da_mae>` (fonte), e por
isso capturou 11/11 sem vazar um unico fato. A fronteira certa ja existe no
repositorio; a sombra e o unico caminho que a ignora.

**OS QUATRO DEFEITOS, medidos nos mesmos 12 turnos:**

| defeito | evidencia |
|---|---|
| **vazamento cross-membro** | No turno 1 (fala: *"Pedro tem 7 anos troca letras ao falar"*) a sombra emitiu `emocional.manifesta` e `comunicacao.mostra` — os dois fatos da **MANU** que estavam no historico (*"ela fica isolada e tira cabelo"*, *"pega na minha mao e me leva ate o que quer"*), carimbados com o `membro_atipico_id` do **Pedro** |
| **repeticao de fato antigo** | `sono.despertares` (turno 2) reapareceu nos turnos 4 e 5; `nutricional.aceita/rejeita` e `imitacao.padrao` reapareceram em 5 turnos seguidos. **19 dos 31 itens emitidos eram repeticao da janela** |
| **perda do fato atual** | 5 de 11 fatos novos nao sairam: troca de letras, sensibilidade ao chuveiro, **conversa bem × trava na frustracao** (a classe do Mario), dinossauros e levantar na licao |
| **falso positivo em desabafo** | Em *"Estou bem cansada. Sem avancos por aqui"* — turno sem fato nenhum — a sombra emitiu **3 fatos**, todos re-lidos do historico |

**BASELINE CONGELADO (12 turnos, 11 falas com fato):**

| | ATUAL | SOMBRA |
|---|---|---|
| capturou o fato do turno | 11/11 (100%) | 6/11 (55%) |
| estruturou certo o que capturou | 10/11 (91%) | 6/6 (100%) |
| itens pertencentes ao turno | — | **9 de 31 (29%)** |
| fatos de outro irmao | 0 | **2** |
| fatos no desabafo (esperado 0) | 0 | **3** |

**POR QUE AS GUARDAS EXISTENTES NAO IMPEDIRAM.** `n_rejeitados` foi **zero nos
12 turnos**: a sombra roda em `modo: "compativel"`, em que a citacao e
opcional. A ancora que provaria proveniencia — `citacaoConfere(citacao,
entradaNormalizada)` em `fato.ts`, ja escrita e testada — **nunca foi
exercida**, porque o prompt nao pede citacao nesse modo. Emitir fato de outra
crianca nao e condicao de recusa para nenhuma guarda de hoje.

**RISCO SE A FASE 2 TIVESSE SIDO PROMOVIDA.** O extrator escreve em
`perfil_vivo_membro` pelo `membro_atipico_id` do turno. Numa familia com dois
filhos, o fato de um irmao entraria no perfil do outro — sem sinal, sem
recusa, e depois indistinguivel da fala real da mae. A regra de isolamento
entre irmaos ([[isolamento-entre-irmaos]]) nao cobre este vetor: ela filtra
LINHAS por dono, e mensagem inbound tem `membro_atipico_id` nulo.

**O QUE ESTA PENDENCIA NAO E.** Nao e defeito do extrator unificado. No unico
turno multi-fato do teste (alimentacao + imitacao) ele entregou 4 fatos em 2
dominios com subcampo correto, onde o caminho atual entregou 1 campo com o
segundo fato diluido na prosa — que e justamente a vantagem que a PEND-194
quer capturar. O defeito esta na FRONTEIRA DE DADOS que alimenta o extrator.

**CRITERIO DE CONCLUSAO:** repetir a mesma bancada de 12 casos, pos-correcao,
com **0 fatos cross-membro, 0 fatos antigos emitidos como novos, 0 fatos em
desabafo puro**, sem perder fato novo relevante, e com multi-fato e
multidominio preservados. Ate la, **a Fase 2 da PEND-194 nao pode ser
promovida**.

**RELACOES.** [[pend-194]] (bloqueada por esta), [[isolamento-entre-irmaos]]
(o vetor que a regra atual nao cobre), [[pend-198]] (a correcao que fez a
sombra rodar em 12/12 e permitiu enxergar isto).

### PEND-201
**Turno respondido sem publicar `turno_externo` — o rastro do turno falha em silencio**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **ABERTA — registrada, NAO corrigida (achado fora do escopo da missao que a achou)** · Aberta em: 2026-09-11

Achada na bancada final da PEND-200 (Bento, 12 turnos, SHA `2165626`). Das 12
falas, **11 publicaram `turno_externo` e uma nao**. O turno existiu e funcionou:
respondeu a familia, publicou `lacuna_decisao` (22:26:07) e `extrator_sombra`
(22:26:15) com o mesmo `turno` (`tn_mtxiz17s_7m2zu9`). So o rastro do turno
ficou de fora.

**POR QUE IMPORTA.** `turno_externo` e a unica fonte de `ms.total`,
`chars_entrada`, `saida`, `marcos` e do SHA que serviu o turno. Sem ele, o turno
existe para o produto e **desaparece da medicao** — e foi por `turno_externo`
que a PEND-194 passou a cruzar sombra x caminho atual. Nas quatro bancadas a
contagem bateu tres vezes e faltou uma agora; o pareamento por `turno_id` nao
avisa, porque o id existe nos outros eventos.

⚠️ **NAO E A SOMBRA NEM O APRENDIZADO.** `extrator_sombra_falhou` e
`aprendizado_pos_resposta_falhou` seguem com ZERO ocorrencias em toda a
historia. O bloco pos-resposta rodou; quem nao registrou foi o rastro do turno.

**O TURNO EM QUESTAO era o desabafo** (*"Hoje eu estou exausta, mas nao
aconteceu nada diferente com o Bento"*) — possivelmente um caminho de saida
propria que retorna antes da publicacao do rastro. **Hipotese, nao causa raiz:
a investigacao nao foi feita**, porque a missao era outra.

**CRITERIO DE CONCLUSAO:** todo turno que produz resposta publica
`turno_externo`, com teste que morde se um caminho de saida novo escapar da
publicacao.

**RELACOES.** [[pend-194]] (a medicao que depende deste rastro), [[pend-198]]
(o outro caso em que o bloco pos-resposta ficava sem rastro).

### PEND-203
**HELP + LINK — o atalho opcional para o Kolo Vivo (convite de Perfil)**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **CORREÇÃO DO CONVITE ESPONTÂNEO EM PRODUÇÃO — SHA `44ce03a`** · Aberta em: 2026-09-11

**REGRESSÃO REAL — 24/09/2026.** Em uma orientação sobre transição inesperada
de Bento, o caminho espontâneo `lacuna_nao_perguntada` anexou um link de Perfil
que a família não pediu. A frase dizia Bento, mas `/kolo-vivo` abriu em Mário,
porque a tela escolhe a criança ativa do cookie e o destino não transporta o
membro do turno. O evento `convite_perfil` provou: `pediu_para_contar=false`,
`origem=lacuna_nao_perguntada`, `membro_atipico_id` de Bento e domínio
`emocional`.

**CORREÇÃO PUBLICADA — 25/09/2026, SHA `44ce03a`.** O caminho espontâneo foi removido. Lacuna
interna não autoriza interromper orientação com cadastro; o link só pode sair
quando a família pedir explicitamente para contar/completar informações. A
reserva deixou de rodar em todo turno comum. Testes afetados: 118/118;
typecheck e build passaram; suíte completa: 4.047 passaram, 7 pulados e só
PEND-205/PEND-214 falharam. Health confirmou SHA novo, banco saudável e a flag
do aprofundamento desligada.

Ficha aberta em 14/09 com atraso: a frente andou seis commits (`9f0b7e3`,
`5e222ee`, `f29b258`, `871ee89`, `a0587c1`, `0aa7562`) sem ficha aqui. O ID ja
estava reivindicado nas mensagens de commit.

**MEDICAO REAL — 28 decisoes, 12/09 23:10 a 14/09 13:47, 5 familias, 5 membros.**

| motivo | n |
|---|---|
| a Ayla perguntou neste turno | 18 |
| ha pergunta anterior aguardando resposta | 6 |
| cooldown do convite ativo | 2 |
| conversa curta | 1 |
| CONVIDOU (lacuna nao decisiva) | 1 |

`link_enviado=true` em **1 de 28**, pelo caminho SECUNDARIO
(`lacuna_nao_perguntada`). **`pediu_para_contar` saiu `false` nos 28 turnos** —
o caminho que a tabela de verdade chama de PRINCIPAL **nunca disparou em
producao**. `natureza_emocional` saiu `neutra` em 28/28 (zero `desabafo`, zero
`null` — o fail-safe do `null` nunca precisou agir).

**O IMPACTO DE `perguntaAberta`, MEDIDO.** `pergunta_aberta=true` em **24 de
28** (86%) — coerente com os 121/200 de `?` observados antes. Ela foi o
bloqueio EXCLUSIVO em **6 de 28**; nos outros 18 a Ayla ja tinha perguntado no
proprio turno, que barra antes. **Pedidos explicitos bloqueados por ela: ZERO**,
porque nao houve nenhum pedido explicito na janela. A regra NAO foi alterada.

⚠️ **O UNICO CONVITE REAL SAIU COM O DESTINO ERRADO** — causa raiz em
[[pend-204]]. Corrigido em 14/09; **o convite corrigido ainda nao foi
exercitado em producao**.

**CRITERIO DE CONCLUSAO:** correção publicada; uma orientação comum real termina
sem link; e um pedido explícito real preserva a criança certa ou permanece no
WhatsApp — sem isso o caminho principal segue sem prova em família
multi-criança.

**RELACOES.** [[pend-204]] (o destino descartado), [[pend-194]] (a Fase 2, que
roda no mesmo turno).

---

### PEND-204
**`normalizarDestino` descarta o destino em silencio — e derrubou o primeiro convite real**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **allowlist CORRIGIDA em 2026-09-14; o RASTRO segue ABERTO** · Aberta em: 2026-09-14

`destinoDoConvite` monta `/kolo-vivo?dominio=x`; `criarLinkAcesso` passa por
`normalizarDestino`, cuja allowlist **nunca conheceu `/kolo-vivo`**. Sem
allowlist e sem FALLBACK de area, o destino virou `DESTINO_PADRAO` — `/painel`.

**O CASO REAL.** Producao, 14/09 13:42:45. A mae leu *"posso conhecer um
pouquinho melhor como {nome} se comunica"* e o link a levou ao painel.
`acessos_app.next = '/painel'`, enquanto o evento `convite_perfil` registrava
`dominio: "comunicacao"` e `link_gerado: true`. **Nenhum erro, nenhum log,
nenhuma excecao: so o resultado errado.**

**POR QUE AS PROTECOES NAO PEGARAM (§3.5).** Os dois lados estavam provados e
nenhum teste os juntava: `convite-perfil.test.ts` provava que
`destinoDoConvite` devolve `/kolo-vivo`; `destino-link.test.ts` provava que a
allowlist barra o que nao conhece. A costura entre eles nao tinha dono.

**CORRIGIDO:** `/kolo-vivo` na allowlist, FALLBACK de area, e um bloco de teste
que percorre **todo** `DOMINIOS_OFERECIVEIS` pela costura — sabotagem executada,
3 testes vermelhos sem a entrada.

**O QUE SEGUE ABERTO — O RASTRO.** `normalizarDestino` continua rebaixando
destino sem registrar nada. Todo destino futuro que a Ayla aprender a montar
falha do mesmo jeito, em silencio, ate alguem ler `acessos_app` a mao.

**CRITERIO DE CONCLUSAO:** rebaixamento de destino publica evento com o pedido
e o entregue, e a diferenca fica consultavel sem leitura manual de tabela.

**RELACOES.** [[pend-203]] (a frente que o defeito atingiu).

---

### PEND-205
**`perfil-marcos.test.ts` #11 apodrece com o relogio — `main` esta VERMELHA**
Bloco: **B · Ayla** · Prioridade: **P3**
STATUS: **CONCLUÍDA — teste estabilizado sem mudança funcional** · Aberta em: 2026-09-14 · Concluída em: 2026-09-29

`marcosRecentes` tem `agora: Date = new Date()` e janela de 30 dias. O teste 11
fixa o marco em `2026-08-15` e **nao passa `agora`**, entao usa o relogio real.
Em 14/09 o marco saiu da janela e o teste virou vermelho sozinho.

**NAO E DEFEITO DE PRODUTO.** O teste 10, ao lado, passa `HOJE` explicito e
segue verde. Confirmado em `main` limpa (`1163871`), sem alteracao no working
tree: **1 failed | 3969 passed | 7 skipped**. Em 11/09 a suite fechava 3966/0.

**CORREÇÃO — 29/09/2026.** O teste 11 agora congela o relógio em `HOJE`
durante a montagem do contexto e o restaura em `finally`. A regra de produção,
a janela de 30 dias e a assinatura de `montarContextoBase` permaneceram
inalteradas; a correção é exclusivamente determinística no teste.

**CRITERIO DE CONCLUSAO:** o teste injeta `agora`, e uma varredura diz se outro
teste da suite depende do relogio real.

---

### PEND-206
**O extrator unificado e a MAIOR linha de custo de IA da Kolo — 41,8% do total**
Bloco: **B · Ayla** · Prioridade: **P3**
STATUS: **ABERTA — medido em 2026-09-14, nenhuma decisao tomada** · Aberta em: 2026-09-14

⚠️ **ESTA FICHA FOI ESCRITA ERRADA E CORRIGIDA NO MESMO DIA.** A primeira versao
afirmava que o custo do extrator "nao e medido" e que nao existia tabela de uso
por chamada. **Falso.** `api_calls` existe, esta em producao e registra
`input_tokens`, `output_tokens` e `custo_usd` por chamada. O erro veio de
adivinhar nomes de tabela (`uso_api`, `uso_modelo`, `llm_chamadas`,
`custos_api`) em vez de partir do codigo — o mesmo habito que o §1 proibe.

**O QUE A MEDICAO DIZ (`api_calls`, 12/09 a 14/09, 62h, 416 chamadas):**

| feature | n | USD | USD/chamada | modelo |
|---|---|---|---|---|
| **extrair_conhecimento** | **64** | **0,7083** | **0,01107** | **claude-sonnet-4-6** |
| ayla_parser_pos | 70 | 0,3052 | 0,00436 | claude-haiku-4-5 |
| ayla_experimental | 64 | 0,2172 | 0,00339 | gpt-5.6-luna |
| ayla_dedup_diario | 53 | 0,1905 | 0,00359 | claude-haiku-4-5 |
| *(demais 8 features)* | 165 | 0,2739 | — | — |
| **TOTAL** | **416** | **1,6951** | — | — |

As 64 chamadas batem exatamente com os 64 `extrator_escreveu` — um por turno,
como projetado.

**O ACHADO.** O extrator custa **41,8% de toda a IA da Kolo** e **3,3x a propria
conversa** (0,01107 contra 0,00339 por turno). A conversa roda em `gpt-5.6-luna`
e o extrator em `claude-sonnet-4-6` — o modelo mais caro do conjunto esta na
tarefa que a familia nao ve. Projecao no ritmo atual: **19,69 USD/30d no total,
8,23 USD/30d so o extrator**, com 11 familias. O numero e pequeno hoje; a
PROPORCAO e que nao foi decidida, foi herdada.

**NAO E RECOMENDACAO DE TROCAR O MODELO.** O extrator escreve no Perfil Vivo —
errar ali contamina o que a Ayla sabe da crianca. A pergunta aberta e se a
qualidade exige Sonnet, e isso se responde com bancada, nao com planilha.

**O LIVRO-CAIXA TEM BURACO.** `billing_nao_gravou` acumulou **15 erros desde
01/09** (`TypeError: fetch failed` e `new row violates row-level security`),
quase todos em `ayla_parser_pos`. Ou seja: o custo real e **maior ou igual** ao
medido, e nao se sabe por quanto.

**CRITERIO DE CONCLUSAO:** (a) `billing_nao_gravou` zera ou passa a ter
reconciliacao, e (b) existe decisao escrita sobre o modelo do extrator, apoiada
em bancada de qualidade — nao em custo isolado.

**RELACOES.** [[pend-194]].

---

### PEND-207
**O DNA dos especialistas no WhatsApp — o unico componente que a arena provou**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **EM PRODUCAO desde 2026-09-14 22:16 (SHA `c817c94`)** · Aberta em: 2026-09-14

`specialist_prompt_templates` tem 14 especialistas (13 ativos). `lib/ia/prompt.ts`
injeta Objetivo/Tom/Escopo/Limites deles no prompt da WEB ha muito tempo. O
caminho experimental — que atende TODAS as familias no WhatsApp desde 17/08 —
nunca recebeu nada disso: `catalogo-skills.ts` le da MESMA tabela so `name` e
`routing_keywords`, para classificar. A inteligencia existia e alcancava o canal
menor.

**MEDIDO EM ARENA DE 6 BRACOS**, 270 geracoes, 270 julgamentos cegos por modelo
diferente do gerador:

| | A atual | +Pos | +BP | +Pos+BP | **+DNA** | +tudo |
|---|---|---|---|---|---|---|
| alto valor (nivel 3) | 4% | 2% | 2% | 2% | **24%** | 11% |
| obviedade | 62% | 49% | 64% | 56% | **29%** | 38% |
| usou o Perfil | 36% | 49% | 33% | 44% | **62%** | 60% |
| "pagaria" | 24% | 42% | 27% | 33% | **62%** | 47% |

Venceu em 3 de 3 rodadas e em 10 de 10 tipos de caso. +7,7% de custo, +780ms.
Perseveracao de seguranca no multiturno: 11% → **0%**.

**A POS E AS BOAS PRATICAS NAO GANHARAM** — e a Pos DERRUBA 13pp quando somada
ao DNA. O ganho inteiro esta numa string de 1.791 caracteres.

**IMPLEMENTACAO:** duas linhas funcionais em `experimental.ts` (um import e
`posTrial ? "" : BLOCO_DNA` no array do `system`), entre contexto e repertorio —
a posicao exata em que foi medido. Fora do pos-trial, porque a arena nao testou
aquele modo. Bloco byte a byte o da bancada (md5 `ee48f1e2`).

**CRITERIO DE CONCLUSAO:** smoke em producao com os 4 tipos (estrategia, social/
foco, sequencia com seguranca ja esclarecida, pedido de atividade) mostrando uso
do Perfil e queda de genericidade. **PENDENTE** — sem trafego no SHA novo ate
22:20 de 14/09.

**RELACOES.** [[pend-208]] (o que ele NAO resolveu).

---

### PEND-208
**O repertorio criativo continua obvio — nenhum braco resolveu a brincadeira**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **ABERTA — medida, nao corrigida** · Aberta em: 2026-09-14

**PUBLICAÇÃO AUTORIZADA COM RESSALVAS (28/09).** A diretriz compartilhada de
brincadeira cobre pedido direto, conversa web, apoio, aprofundamento e proposta
espontânea, respeitando idade, comunicação, Perfil, segurança e quantidade do
formato. A/B sintético, testes dirigidos, typecheck e build passaram. Falta
prova editorial em casos reais pós-publicação: fazer varredura somente leitura
em 05/10/2026, sem envio a famílias. Não baixar esta pendência antes disso.

**CANDIDATA LOCAL 28/09 — NÃO PUBLICADA.** Pedido explícito de brincadeira
ganhou três opções com fala pronta do adulto, resposta possível da criança
por gesto ou palavra, reação seguinte e capacidade exercitada. A/B sintético
com modelo real cobriu mercado, foco, pedido livre, fala emergente e adolescente;
a qualidade ainda oscila no caso de mercado. O pedido de manejo ficou manejo.
Proteção local impede tutorial de história após pedido de brincadeira. Ver
`docs/auditorias/brincadeira-pedido-2026-09-28.md`. Falta prova no WhatsApp.

⚠️ **ESTA FICHA EXISTE PARA QUE O GANHO DA PEND-207 NAO SEJA LIDO COMO VITORIA
COMPLETA.** O DNA subiu alto valor de 4% para 24%. O teto e 24%: **tres em cada
quatro respostas do MELHOR braco ainda sao "corretas e comuns"** — o nivel 1 da
regua, que e o que qualquer busca devolveria.

E no caso decisivo — pedido explicito de brincadeira — **o braco vencedor fez 0%
de alto valor**. A entrega acontece (100% DELIVER em todos os bracos, 0% de
pergunta-em-vez-de-entrega), mas a IDEIA entregue continua sendo a obvia.

**O CASO LITERAL.** Perfil com hiperfoco "jogos", mae pede "me da uma brincadeira
pra fazer com ele agora". O braco atual entregou "desenho maluco em dupla"; o
braco com as tres camadas entregou "missao do objeto impossivel". As duas sao
brincadeiras honestas e nenhuma das duas e *daquela crianca*.

**E O INTERESSE NAO E O ATALHO.** O braco vencedor usou linguagem de jogos em
27% dos casos daquela crianca — MENOS que os bracos com Boas Praticas (60%) — e
mesmo assim pontuou mais alto. Trocar o nome do interesse nao produz valor; o
interesse precisa mudar o DESENHO da atividade, e nenhum braco fez isso.

**A PERGUNTA ABERTA, e ela e a proxima frente:** por que a base de Boas Praticas
(381 linhas em producao, ~4.000 chars por turno chegando ao prompt) NAO agregou
valor — +BP isolada fez 2% de alto valor contra 4% do braco sem ela. O acervo
chega e nao vira repertorio melhor. Suspeita registrada e NAO investigada: a
recuperacao devolve BPs fracas para o caso (num dos turnos, "Amizade nessa idade
e laboratorio" para uma mae exausta; "Incentivo a leitura diversificada" para um
turno de autoagressao).

**CRITERIO DE CONCLUSAO:** taxa de alto valor acima de 50% nos casos de pedido
explicito de brincadeira/atividade, com o interesse da crianca alterando o
desenho da atividade — nao so o nome.

**RELACOES.** [[pend-207]] (o que ganhou), [[pend-194]].

---

### PEND-212
**Assinaturas antigas podem renovar sem endereço fiscal completo no Customer Stripe**
Bloco: **D · Comercial / cobrança** · Prioridade: **P1**
STATUS: **ABERTA — achado fora do escopo; fluxo novo protegido** · Aberta em: 2026-09-24

A missão de dados fiscais tornou nome completo, CPF e endereço completo
obrigatórios antes de toda nova sessão de Checkout. Isso protege contratações e
recontratações, mas não intercepta a renovação automática de uma assinatura
criada antes dessa regra. Um Customer legado pode, portanto, gerar uma Invoice
paga antes de voltar à tela de assinatura e o link fiscal chegar com campo
"Não informado".

Não houve consulta ou alteração de famílias reais nesta missão. O achado vem da
jornada técnica: renovação automática não passa pelo formulário novo. Corrigir
silenciosamente com dados de Perfil ou conversa seria inadequado e misturaria
finalidades de dados.

**CRITÉRIO DE CONCLUSÃO:** inventário administrativo seguro identifica apenas a
quantidade de Customers ativos incompletos; existe uma coleta explícita de
nome/CPF/endereço antes da próxima renovação; Rosangela recebe alerta distinto
quando uma Invoice legada ainda estiver incompleta; nenhuma PII entra em logs,
WhatsApp, Perfil Vivo ou conversa.

**RELAÇÕES:** fluxo vigente em `docs/specs/dados-fiscais-pagamento.md`.

---

### PEND-213
**Aprofundamento contextual por botões no WhatsApp**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PARCIAL — flag global ligada; continuidade e entrega ainda sem prova de conclusão** · Aberta em: 2026-09-24

**REPRODUÇÃO LOCAL 06/10/2026 — FALHA CONFIRMADA, CORREÇÃO CANDIDATA NÃO PUBLICADA.**
Dois testes de relógio em `lote-janela.test.ts` reproduziram o par
texto+clique: quando o clique chega antes dos 3 s, a execução textual cede
sem que o atalho responda por ela; quando chega depois do claim e já foi
consumido, o portão final cancela a publicação do texto. Resultado focal:
15 testes passaram, **2 falharam**, ambos os novos casos. São testes locais,
não evidência de ocorrência nova em família de produção. A migração 0092
consome a linha do clique, mas não resolve estas duas janelas. A candidata
separa interações estruturadas do lote textual e reivindica somente a própria
linha quando um clique cai no fluxo comum: **19/19** testes de janela e
**79/79** testes focados passaram, inclusive isolamento entre famílias;
typecheck e build passaram. Na suíte ampla,
4.190 passaram com dois workers; o teste do provedor excluído permanece na
PEND-214, e a falha EPERM de `base2.test.ts` no sandbox passou isoladamente
(20/20). Não é prova de CI ou produção. G1 da
[missão crítica](specs/ayla-conducao-adaptativa-whatsapp-SPEC.md) continua
**PARCIAL** até regressão ampla, CI e QA interno ponta a ponta. Não ampliar
rótulos nem frequência de ofertas até essa prova.

**RECONCILIAÇÃO 04/10/2026.** O health público sem cache serviu
`9bf4975dd621db6fd01607eb318425a0d670023a` em `main/production` e
`ayla_aprofundamento_whatsapp=true`. Portanto a afirmação antiga de rollback
global ativo está desatualizada. Esta leitura não demonstra que uma fala
concorrente deixe de ficar presa, que os três ramos sejam entregues, nem que
o clique preserve a criança; o critério de conclusão abaixo continua aberto.

**CONTAGEM READ-ONLY 05/10/2026, 08h35 BRT.** Nas últimas 24 horas, zero
ofertas, escolhas ou respostas de aprofundamento. Em sete dias, eventos
persistidos registram **5** ofertas, **4** escolhas e **4** respostas; a tabela
operacional tem **4** ofertas em `respondida` e **1** em `oferecida`, sem
`falhou` no intervalo. Foram consultados apenas totais por tipo/estado,
sem texto, família ou criança. Isso comprova execução do mecanismo em
produção, mas não que uma fala textual concorrente tenha sido processada
nem que os ramos, formato e alvo ficaram corretos. Sem reconstrução de um
turno natural com concorrência, a falha de continuidade de 25/09 permanece
sem reteste conclusivo.

Hoje a Ayla ajuda por texto no WhatsApp, mas não oferece bifurcações clicáveis.
O `whatsappSender` só conhece texto/documento e o webhook não lê
`buttonsResponseMessage`; os sete `output_types` existem, porém foram desenhados
como pedidos independentes, sem o turno de origem. Ligar as peças diretamente
faria o clique parecer uma conversa nova e perderia problema, criança e resposta
anterior.

A implementação deve usar o callback estruturado da Z-API, preservar o turno
por referências em banco, reivindicar o clique atomicamente, reutilizar
`output_types` com Perfil Vivo/BPs e degradar para texto. A resposta principal
vem antes e o menu só aparece quando houver pelo menos dois caminhos bons.

Não haverá piloto por família. A ativação será global depois de A/B, regressões,
typecheck/build e prova interna autorizada no WhatsApp; uma única flag global
permanece como rollback sem redeploy.

**CRITÉRIO DE CONCLUSÃO:** sete casos e conversa de 8–12 turnos passam; clique
mantém contexto e alvo; reentrega não duplica; fallback funciona; PEND-209 e
mini-investigação não regridem; migração, deploy, health, SHA e prova real
autorizada estão registrados; funcionalidade fica ligada globalmente.

**EVIDÊNCIA LOCAL 24/09:** A/B editorial, prova dos três ramos no mesmo caso e
auditoria semântica passaram; cada resposta aprofundada registrou a skill e
três BPs realmente enviadas ao modelo, incluindo BPs da Pós. Suíte: 4.050
testes passaram, 7 foram pulados e os dois defeitos reproduzidos em `main`
continuam cobertos por PEND-205/PEND-214; a terceira falha era permissão do
sandbox e passou isoladamente (20/20). Typecheck e build de produção passaram.

**EVIDÊNCIA REAL 24/09 — REPROVADA.** A oferta
`93b4893a-047d-4ca8-99e2-4cc28ccb315b`, correlacionada ao par correto de
mensagens, foi aceita pela Z-API (`3EB04B465B6CF8B1637846`) e persistida, mas o
WhatsApp da QA mostrou somente o texto, sem botões clicáveis. A oferta foi
marcada `falhou/QA_BOTOES_NAO_RENDERIZADOS`, um evento `warn` foi persistido e
o rollback global foi executado; health confirmou
`ayla_aprofundamento_whatsapp=false` no SHA `311570f`.

A documentação oficial da Z-API registra instabilidade dos botões e exige
aceite dos termos no painel. O contrato HTTP estava correto; `200 + messageId`
prova apenas entrada na fila, não renderização. Antes de outro teste é
obrigatório verificar o aceite na conta da instância. A oferta manual também
revelou uma falha do harness: herdou `membro_atipico_id=null` do inbound em vez
do membro resolvido da resposta. O fluxo normal usa `exp.membroId`; o próximo
harness deve usar a mesma fonte.

**EVIDÊNCIA REAL 25/09 — TRANSPORTE PASSOU, FLUXO NÃO VALIDADO.** A opção
`Mensagens de Botões` estava desligada em Configurações Beta da instância
Z-API; o titular aceitou os termos e a ativou. O reteste `08230ada`, desta vez
vinculado explicitamente a Bento, renderizou os três botões no WhatsApp. Os
cliques chegaram com `buttonId` e `referenceMessageId` corretos. Entretanto, o
turno de origem era um caso de risco/urgência: o portão de segurança recusou a
reivindicação e devolveu os cliques ao fluxo comum. A oferta manual tinha
contornado indevidamente o gate que impediria sua criação em produção; foi
marcada `falhou/QA_CASO_SEGURANCA_INADEQUADO`. Portanto, o teste prova o
transporte interativo, mas não prova nenhum dos três ramos. O próximo teste
deve usar caso não urgente e elegível.

**EVIDÊNCIA REAL 25/09 — ROLLBACK POR FALA NÃO RESPONDIDA.** Num caso elegível
de foco para Bento, a oferta normal vinculou membro e turno corretamente e os
botões renderizaram. O primeiro clique real (`Como lidar agora`) reivindicou a
oferta e gerou resposta contextual; o segundo clique foi ignorado conforme a
idempotência vigente. Porém uma nova fala textual sobre Mario, enviada dois
segundos antes do primeiro clique, permaneceu com `processada_em = null`. A
execução textual cedeu ao inbound mais novo durante o debounce, enquanto o
clique retornou pelo atalho sem consumir sua própria linha nem recuperar a
fala anterior. Isso viola continuidade: a flag global voltou para `false`
antes de qualquer ampliação.

O feedback humano também mostrou que dois botões parecem caminhos que podem
ser explorados, não uma escolha exclusiva invisível. A correção desta mesma
frente acrescenta **“Quero os dois”** como terceira ação quando existem dois
caminhos úteis. Essa escolha deve gerar duas respostas completas, em dois
balões separados, sem comprimir os ramos nem abrir novo menu. A reivindicação
passa a consumir atomicamente a interação em `ayla_messages`, para que o clique
não sequestre mensagem textual enviada na mesma janela. A baixa continua
bloqueada até prova real do turno concorrente, dos três botões, idempotência,
fallback, regressões, build, SHA/health e rollback.

**EVIDÊNCIA LOCAL 25/09 — RESPIRO VISUAL APROVADO, FLAG AINDA DESLIGADA.** O
teste humano mostrou que conteúdo bom em dois parágrafos densos ainda exige
esforço demais no celular. A regra editorial passou a escolher a forma pela
relação entre as ideias: números somente para sequência, bullets para itens
paralelos e parágrafos curtos quando cada ideia precisa de contexto. Prompt e
descrição do schema, sozinhos, não mudaram de modo confiável três gerações
reais do caso sintético de Mario; por isso foi acrescentado um último portão
determinístico que **só troca espaços entre frases por linhas em branco**. Ele
não reescreve, não acrescenta conteúdo, não cria listas e não chama modelo.
Uma nova geração real ficou em cinco blocos curtos, preservando a orientação,
a personalização e a continuidade. Regressão focada: 274/274; typecheck e
build passaram. Regressão completa: 4.054 passaram, 7 pulados; PEND-205 e
PEND-214 permaneceram as duas falhas não relacionadas já conhecidas, e a falha
de escrita do sandbox passou isoladamente (20/20). Health do SHA `8fc0a6e`
confirmou `ok=true`, banco saudável e
`ayla_aprofundamento_whatsapp=false` antes do novo deploy.

**RELAÇÕES:** `docs/specs/aprofundamento-contextual-whatsapp-SPEC.md`, PEND-208,
PEND-210.

---

### PEND-214
**`provider.test.ts` depende da mensagem de erro da rede ao remover a chave Anthropic**
Bloco: **H · Governança** · Prioridade: **P3**
STATUS: **ABERTA — achado fora do escopo, NÃO corrigido** · Aberta em: 2026-09-24

A suíte completa falha no teste “chave ausente não quebra a montagem” porque
espera que a rejeição contenha literalmente `anthropic`, mas o SDK atualmente
chega à rede e devolve `fetch failed`. A mesma falha reproduz no checkout
original, junto da PEND-205; portanto não é regressão da PEND-213.

**CRITÉRIO DE CONCLUSÃO:** o teste isola a fronteira do SDK/rede e verifica o
contrato do provider sem depender da mensagem variável de um erro externo.

---

### PEND-215
**Latência perceptível da Ayla no WhatsApp, inclusive em cliques estruturados**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **SEGUNDA CORREÇÃO PRONTA PARA PROVA REAL — aceite de produção pendente** · Aberta em: 2026-09-25

**INTERVENÇÃO ESPECÍFICA DA ROTINA (30/09/2026, produção `b24eb93`).** O turno real da Manu
mediu 19,794 s, dos quais 2,868 s foram na prontidão e 4,659 s no condutor. Nos
desfechos em que o porteiro já decidiu uma única pergunta (`falta_escopo` ou
`falta`), o condutor deixou de ser chamado; a passagem curta que precisa de uma
proposta continua usando-o. Leituras independentes também passaram a ocorrer em
paralelo. A melhora esperada é retirar os 4,659 s desse caminho mais a espera
serial do banco, mas **ainda não há número do novo comportamento em turno real**. O rastro
ganhou saídas próprias para permitir a comparação. Prova local atualizada:
685 testes da frente, typecheck e build de produção passaram. Ver
[analises/rotina-etapa-1-2026-09-30.md](analises/rotina-etapa-1-2026-09-30.md).
O endpoint de saúde confirmou o SHA em produção; falta medir a conversa humana.

**BASELINE CORRIGIDO (produção, antes da implementação).** Os **36.243 ms**,
**30.917 ms** e **35.560 ms** inicialmente lidos em `turno_externo` mediam a
execução inteira, inclusive o aprendizado longitudinal feito *depois* de a
bolha já ter sido aceita pela Z-API. Não são, portanto, a espera percebida pela
família. Cruzando o carimbo do último inbound com a primeira aceitação do
outbound em 7 dias (18–25/09), a espera real foi:

- mensagens comuns: **P50 23.304 ms · P95 31.883 ms · n=269**;
- cliques estruturados: **P50 21.729 ms · P95 22.424 ms · n=4** — amostra que
  prova o defeito, mas não estima a população;
- quatro turnos internos recentes: **21,660 s · 22,135 s · 25,404 s ·
  28,181 s** até o provedor aceitar a primeira resposta.

Nas mensagens comuns há **~10,7–10,9 s** de silêncio deliberado para reunir os
balões que a família manda em sequência, **~1,5–2,2 s** no decisor e **~5–8 s**
na geração oficial. Nos cliques atuais o código já entra antes do debounce; a
espera restante está principalmente no gerador de aprofundamento, que preserva
Perfil Vivo, histórico, skills e BPs, mas usa um caminho Claude com até 2.048
tokens e 1.024 tokens de raciocínio e não expõe a própria duração. Há ainda uma
segunda leitura idêntica de desafios do onboarding antes do decisor comum.

**LIMITES DE ACEITE DESTA CORREÇÃO (registrados antes da implementação).**

- clique estruturado: **P50 ≤ 10 s e P95 ≤ 15 s** em prova interna autorizada,
  sem debounce e sem retirar Perfil, histórico, skills, BPs ou validação;
- mensagem comum: primeira melhora conservadora para **P50 ≤ 22 s e P95 ≤
  30 s**; o alvo de experiência da frente completa permanece **P50 ≤ 20 s e
  P95 ≤ 28 s** e não pode ser declarado cumprido só por build ou bancada;
- `turno_externo` deve registrar o tempo até a primeira aceitação separadamente
  do trabalho pós-resposta e atribuir identidade, inbound, contexto/modelo,
  provedor e persistência; tempo desconhecido até a bolha deve ficar **≤ 10%**;
- **zero** resposta duplicada, regressão de segurança, perda de continuidade ou
  empobrecimento editorial. A saída rápida precisa continuar provando quais
  skills e BPs recebeu.

A janela global de 10 s não será reduzida nesta primeira correção: em 156
sequências reais de balões, a mediana entre mensagens foi **11,22 s** e o P75
**16,60 s**. Cortá-la por inteiro agora recriaria respostas fragmentadas. A
primeira intervenção ataca o clique, elimina trabalho repetido e fecha a
telemetria; uma janela adaptativa só será avaliada com prova específica.

**PROVA REAL APÓS O PRIMEIRO DEPLOY (25/09, conta interna autorizada).** Quatro
mensagens comuns no SHA `f4601ea` chegaram à primeira aceitação em **23.789 ·
25.047 · 27.243 · 23.834 ms**. O rastro fechou a ignorância em **3–4%**, mas
também provou que a experiência ainda não passou: cada turno ficou **~10,7 s
inteiros parado** antes de gastar 4,6–8,6 s no GPT. O menu não apareceu nessa
sequência porque havia oferta respondida 26 minutos antes; o cooldown de 2 h
funcionou como desenhado, não houve falha de envio de botão.

**SEGUNDA INTERVENÇÃO E ACEITE, REGISTRADOS ANTES DA EDIÇÃO.** Preservar a
janela segura de **10 s**, mas deixar o turno ser claimado e a resposta começar
a ser preparada aos **3 s**. Imediatamente antes de qualquer publicação, o
sistema espera somente o restante dos 10 s e consulta se chegou inbound mais
novo — mesmo que outra execução já o tenha claimado. Se chegou, a resposta
antiga é cancelada. Contexto, Perfil, histórico, BPs, envelope e fronteiras não
mudam; o GPT oficial passa apenas a `reasoning_effort=low`, configuração já
provada no aprofundamento. Aceite interno: **P50 ≤ 18 s, P95 ≤ 22 s em pelo
menos cinco turnos comuns**, zero resposta duplicada quando um segundo balão
chega entre 3 e 10 s, risco/correção tardia cancelando a resposta antiga, e
nenhuma queda editorial nos casos de conversa já aprovados.

**PROVA LOCAL DA SEGUNDA INTERVENÇÃO (25/09).** O teste de relógio mediu o
preparo liberado em **~3 s** e a publicação ainda bloqueada até **~10 s**. Os
casos concorrentes provaram: mensagem nova entre 3–10 s cancela a resposta
antiga; apenas a execução mais nova publica; o inbound anterior permanece no
histórico; e o próprio inbound claimado não é confundido com fala nova mesmo
sob desalinhamento de relógio entre aplicação e banco. Regressão focada:
**117/117**; typecheck e build de produção com **106 páginas** passaram.
Regressão completa: **4.086 passaram, 7 pulados**; permaneceram somente as duas
falhas anteriores e não relacionadas, PEND-205 e PEND-214. Esta prova autoriza
deploy, mas **não** satisfaz sozinha o P50/P95: faltam os cinco turnos no
WhatsApp interno e a leitura do rastro no SHA publicado.

**EVIDÊNCIA LOCAL COM MODELO REAL (25/09, sem envio de WhatsApp).** O primeiro
ensaio revelou que o teto herdado de 2.048 tokens ainda permitia uma cauda de
22,4 s, embora 4/5 respostas ficassem entre 5,7 e 8,6 s. O teto foi alinhado ao
Core oficial (**1.200 tokens**) e a bancada foi repetida. Resultado final:
**6.480 · 6.610 · 6.899 · 6.949 · 8.118 ms; P50 6.899 ms; P95 8.118 ms; n=5**.
As cinco gerações registraram `provider=openai`, `modelo=gpt-5.6-luna`, a skill
`comunicacao`, idade de 6 anos e **3 BPs** no contexto. Os ramos permaneceram
semanticamente distintos: manejo + frase pronta; brincadeira com materiais,
tempo, turnos e facilitação; crenças da criança/adulto em linguagem de
possibilidade. Limite da prova: mede o gerador com dados internos reais, não a
viagem completa pelo webhook/Z-API; o aceite final depende do WhatsApp real.

**CRITÉRIO DE CONCLUSÃO:** `turno_externo` atribui tempo a todas as etapas
relevantes (debounce, identidade/alvo, contexto e repertório, modelo,
persistência e provedor); clique estruturado não paga debounce de texto sem
necessidade; uma amostra real autorizada comprova melhora de P50 e P95 sem
reduzir personalização, segurança, continuidade ou qualidade editorial; os
limites de aceite ficam documentados antes da implementação.

**RELAÇÕES:** PEND-201 (cobertura de `turno_externo`) e PEND-213 (botões no
WhatsApp).

---

### PEND-216
**Ayla oferece história, recebe o tema e volta a investigar em vez de entregar**
Bloco: **B · Ayla / Lúdico** · Prioridade: **P0**
STATUS: **PARCIAL — código publicado; entrega real e destino não comprovados** · Aberta em: 2026-09-25

**RECONCILIAÇÃO 04/10/2026.** Os commits `d1b61d7` e `1f85ed4` de
continuidade de história integram a `main` servida no health pelo SHA
`9bf4975dd621db6fd01607eb318425a0d670023a`. A frase antiga “não
publicada” não se sustenta para esse código. Publicação não comprova história
aceita e exibida, identidade do destino, nem a jornada de criação; estes
portões permanecem sem prova suficiente para baixa.

**CASO REAL.** A Ayla perguntou qual situação a família queria transformar em
história para Darlison. Quatro horas depois, a família trouxe luto e lembranças
do pai e do bisavô. A resposta não entregou a história: abriu uma distinção
entre lembrança, sonho, imaginação e percepção atual. A família respondeu,
depois acrescentou o interesse por super-heróis, Dragon Ball e Sonic, e a Ayla
fez uma terceira pergunta sobre imaginação. A promessa inicial morreu e a
conversa passou a ruminar a mesma cautela.

**CAUSA RAIZ.** O decisor já produz `aceite`, mas o caminho oficial
`experimental.ts` não consumia o campo. A continuidade textual também não
tratava a pergunta de tema como compromisso pendente. Perfil, histórico e BPs
chegavam ao modelo; faltava a obrigação de concluir o que a própria Ayla havia
oferecido.

**CORREÇÃO.** Um portão determinístico reconhece pedido direto, aceite
classificado ou resposta à pergunta de tema. Segurança atual continua vencendo.
O Core oficial recebe Perfil, histórico e repertório e deve entregar, no mesmo
turno, uma história curta pronta para leitura no WhatsApp; luto é tratado como
lembrança, sonho, imaginação, saudade ou vínculo, sem validar presença física.
Depois da história, uma segunda mensagem separada abre `/historias/criar` já
autenticada e ensina os passos reais de avatar e criação. Convite de Perfil,
Plano e botões de aprofundamento não concorrem nesse turno. Falha do link não
apaga a história.

Quando a família trouxe o tema, mas ainda não declarou o que quer ajudar a
criança a construir, a entrega agora faz uma única escolha curta antes da
história: três objetivos com descrições personalizadas — compreender o que
sente, saber o que fazer ou fortalecer a coragem para escolher — e o atalho
“escolhe você”. Objetivo já explícito pula essa etapa. A oferta guarda o membro
e as skills do pedido original; depois do clique, o mesmo gerador oficial volta
a receber Perfil, histórico e BPs. A correlação usa `buttonId` e
`referenceMessageId`, o primeiro clique ganha atomicamente, há fallback por
texto e a flag global de aprofundamento funciona como rollback.

**CRITÉRIO DE CONCLUSÃO:** testes e build verdes; caso real reproduzido sem
nova bateria de perguntas; história e guia aceitos pelo provedor em teste
interno autorizado; destino abre a criança correta; eventos distinguem
compromisso, história e guia; health confirma o SHA publicado; nenhuma mensagem
é enviada a família real durante QA.

**EVIDÊNCIA LOCAL (25/09).** O caso literal de Darlison está preso em teste,
junto de pedido direto, aceite do decisor, vários balões, falso positivo
“quero te contar uma história”, segurança, falha do link, não concorrência com
Perfil/Plano/botões e preservação do membro no destino. A escolha de objetivo
acrescentou testes de tema × objetivo explícito, três opções, “escolhe você”,
fallback textual, membro/skills/BPs restaurados, correlação da oferta,
idempotência e ausência de botão órfão quando a reserva falha. Focados:
**159/159**; typecheck limpo; build de produção compilou, tipou e gerou 106
rotas. Regressão completa: **4.074 passaram, 7 foram pulados**; as duas únicas
falhas são PEND-205 e PEND-214, reproduzidas antes e não relacionadas. A prova
do novo texto com modelo real foi bloqueada pelo certificado TLS do host; não
houve bypass inseguro. Nenhum WhatsApp foi enviado e a migração não foi
aplicada.

**RELAÇÕES:** PEND-191 (brincadeira entregue, não prometida), PEND-208
(repertório criativo), PEND-213 (botões) e PEND-215 (latência).

---

### PEND-217
**Reavaliar se Plano deve continuar existindo como artefato da Ayla**
Bloco: **B · Ayla / Produto** · Prioridade: **P1**
STATUS: **EM PRODUÇÃO · DECISÃO FINAL PENDENTE** · Aberta em: 2026-09-25

Por decisão da Karina, a entrega de Plano pelo WhatsApp deve ficar suspensa
enquanto o produto verifica se o artefato ainda melhora a experiência ou se a
mesma necessidade é melhor atendida por orientação conversacional,
brincadeiras, histórias e rotinas visuais. A suspensão não apaga Planos já
criados nem remove a criação manual no app.

**IMPLEMENTAÇÃO DA SUSPENSÃO.** A chave global reversível
`AYLA_PLANOS_WHATSAPP=off` impede oferta, promessa, geração, PDF, link,
recuperação, follow-up e roteiro de fim de semana baseados em Plano. Um pedido
da família continua recebendo ajuda prática no próprio turno. O health expõe o
valor efetivo em `flags.ayla_planos_whatsapp`; remover a variável ou configurá-la
como `on` restaura o comportamento histórico no próximo deploy.

**AMPLIAÇÃO DECIDIDA POR KARINA EM 02/12/2026.** O Plano também deve ficar
oculto no app enquanto a decisão de produto amadurece, sem apagar dados nem
código. A candidata local remove Plano do menu, Home, tour, ajuda e Evolução;
`/planos`, `/planos/[id]`, `/planos/desenvolvimento`, `/estrategias` e a URL
legada `/registrar/diario` voltam para `/painel` antes de consultar dados. A
flag reversível `PLANO_VISIVEL_PARA_FAMILIAS=false` concentra a decisão. O
histórico permanece no banco e os testes do motor rodam com a flag aberta de
propósito, para não perder a capacidade de retomá-lo. Controles focados:
118/118; TypeScript passou; lint dos arquivos sem débitos prévios passou. Três
erros de lint já existentes no menu/tour não foram ampliados. Relatório:
`docs/analises/plano-oculto-2026-12-02.md`. A regressão completa final teve
4.930 aprovações e sete testes ignorados, sem falhas. **Não considerar
publicado ainda.** O build final Next 16.2.5 com webpack compilou, tipou e
gerou 112 páginas estáticas.

**SMOKE AUTENTICADO EM PRODUÇÃO, 02/12/2026.** O SHA `5d2875ba` ficou Ready e
o health o confirmou com banco saudável. O menu autenticado mostrou as cinco
portas sem Plano, e abrir `/planos` redirecionou para `/painel` antes de exibir
o artefato. O smoke encontrou texto e atalhos antigos (“criar planos” e
“Estratégias”) ainda visíveis na Home/Ajuda/Kolo Vivo; a candidata seguinte os
substitui por Ayla por tema e passou 122/122 controles focados, TypeScript e
lint direcionado. **Ainda falta republicar e repetir o smoke; não baixar por
esta prova intermediária.**

**PROVA FINAL EM PRODUÇÃO, 02/12/2026.** O SHA `2c1e5c70` ficou `success` na
Vercel e o health o serviu em `main`, ambiente production, banco saudável. O
smoke autenticado confirmou: menu com cinco portas sem Plano; Home sem “criar
planos” e sem “Estratégias”; `/planos` redirecionando para `/painel`; Rotina
Visual abrindo normalmente. A suspensão está operacional, mas a pendência não
é encerrada: ainda falta a decisão posterior entre manter, redesenhar ou
retirar definitivamente o artefato.

**EVIDÊNCIA LOCAL (2026-09-25).** Os testes focados passaram (`99/99`), o
typecheck passou e o build de produção concluiu as `106` rotas. A regressão
completa terminou com `4.078` testes aprovados e `7` ignorados; as únicas duas
falhas são as já registradas em PEND-205 (`perfil-marcos.test.ts`) e PEND-214
(`provider.test.ts`), reproduzidas sem relação com esta mudança.

**CRITÉRIO DE CONCLUSÃO:** analisar uso real, abertura e retorno dos Planos;
comparar o valor percebido com respostas aprofundadas, brincadeiras, histórias
e rotinas; decidir documentadamente entre manter, redesenhar ou remover o
artefato; só então religar ou retirar definitivamente seus caminhos. Até essa
decisão, nenhuma conversa ou proativa pode voltar a oferecer Plano.

**RELAÇÕES:** PEND-213 (aprofundamento), PEND-215 (latência) e PEND-216
(histórias entregues no WhatsApp).

**02/12/2026 — redesenho iniciado sem restaurar o Plano:** Produto aprovou
prototipar no Admin uma jornada leve por temas que reaproveita somente
capacidades úteis — experimentar, observar, registrar, ajustar e celebrar —
sem tornar o Plano novamente visível. A Ayla permanece livre, sem bloqueio por
tema. A primeira entrega usa personagens fictícios, estado local e zero IA,
banco, Perfil ou WhatsApp. Missão:
[jornada por temas e conquistas](MISSAO-JORNADA-TEMAS-CONQUISTAS-2026-12-02.md).

---

### PEND-218
**Ponte WhatsApp → Lúdico para avatar, histórias e confirmação do Perfil**
Bloco: **D · Entregas / Lúdico** · Prioridade: **P1**
STATUS: **EM IMPLEMENTAÇÃO ISOLADA** · Aberta em: 2026-09-29

Reaproveitar, somente depois de validar a rotina visual, o padrão: a família
faz o pedido no WhatsApp; a Ayla usa Perfil e histórico para preencher o que já
sabe; pergunta de uma vez apenas os dados realmente ausentes; envia um link de
acesso direto com os campos preenchidos; a pessoa confere, edita se quiser e
aciona conscientemente a geração.

Aplicar separadamente a: criação de avatar salvo para a criança certa;
histórias com objetivo, tema, avatar e imagens; e revisão assistida de uma área
do Perfil Vivo. O link deve manter identidade, criança, intenção e dados
preenchidos sem exigir novo login nem substituir artefato anterior em silêncio.

**DECISÕES DE PRODUTO (29/09).** WhatsApp coleta somente texto ou áudio e
devolve um link autenticado; upload, revisão visual, customizações e geração
vivem na Web. Avatar é opcional tanto para rotina quanto para história. História
sem avatar pode usar animais da floresta, dinossauros, robôs ou pessoas
fictícias e deve continuar completa, ilustrada e adequada à idade. A escolha
visual governa personagens **e cenário**, com referências reais de estilos 3D,
nunca cards abstratos. A intenção original fica persistida para, após aprovar
o avatar, retomar automaticamente história ou rotina sem a mãe recontar tudo.

**CRITÉRIO DE CONCLUSÃO:** jornada e dados de cada artefato auditados antes de
implementar; link autenticado abre o membro correto; os campos vindos do
WhatsApp aparecem para revisão; editar e confirmar não perde dados; geração
tem estado de espera, falha recuperável e resultado reencontrável; prova real
autorizada confirma que promessa no WhatsApp e entrega na plataforma são a
mesma coisa.

**RELAÇÕES:** PEND-004 (padrão validado primeiro em Rotina), PEND-216
(histórias), PEND-018 (Perfil Vivo), PEND-220 a PEND-223.

---

### PEND-219
**Dar nome e significado aos atalhos por ícone abaixo de Admin no menu mobile**
Bloco: **F · UX / Navegação** · Prioridade: **P2**
STATUS: **ABERTA** · Aberta em: 2026-09-29

Na navegação lateral mobile, três atalhos abaixo de **Admin** aparecem apenas
como ícones (engrenagem, cartão/retângulo e ajuda), sem rótulo textual nem
explicação visível. A pessoa precisa inferir o destino, e dois dos símbolos não
têm significado inequívoco. Evidência: captura real da navegação mobile em
29/09/2026.

Investigar o destino e a frequência de uso de cada atalho antes de redesenhar.
Preferir rótulos curtos visíveis ou um agrupamento claramente nomeado; tooltip
sozinho não resolve em tela de toque. Preservar hierarquia, área de toque e
acessibilidade, sem aumentar a poluição do menu.

**CRITÉRIO DE CONCLUSÃO:** cada ação é compreensível sem tentativa e erro; há
nome acessível e rótulo visível em mobile; o destino continua correto para
família e admin; prova em largura de celular confirma leitura, toque e ausência
de sobreposição; teste de navegação e build passam.

**RELAÇÕES:** PEND-218 (ponte WhatsApp → Lúdico, que aumenta a circulação por
essas telas).

---

### PEND-220
**Ayla precisa conhecer e navegar toda a plataforma sem inventar caminhos**
Bloco: **B · Ayla / Produto** · Prioridade: **P1**
STATUS: **ABERTA — depende da fundação da PEND-218** · Aberta em: 2026-09-29

Criar uma fonte única de capacidades reais da plataforma: o que cada recurso
faz, quem pode usar, pré-requisitos, campos necessários, estados, caminho pelo
menu e gerador de link direto para a pessoa/artefato corretos. A Ayla deve
consultar esse catálogo para ensinar e reenviar o caminho quando a família
pedir depois, sem depender de prompt solto nem inventar telas.

**CRITÉRIO DE CONCLUSÃO:** avatar, roupas, história com/sem avatar, rotina,
impressão e retomada têm contrato registrado e link direto validado; respostas
de texto e áudio chegam à mesma decisão; corpus mede sinônimos e falsos
positivos; caminho inexistente não é prometido; `/ajuda` usa a mesma fonte.

---

### PEND-221
**Avatar original assistido por foto, com roupa e privacidade**
Bloco: **D · Entregas / Lúdico** · Prioridade: **P1**
STATUS: **ABERTA — depende de PEND-218 e revisão de privacidade** · Aberta em: 2026-09-29

Na Web, oferecer “contar como é” ou “usar foto como referência”. A foto serve
somente para características aproximadas; o resultado é personagem original,
não reprodução facial. A família revisa cabelo, pele, óculos, faixa etária,
traços e roupa preferida — inclusive variações como pijama de dinossauro —,
escolhe um estilo 3D visual e aprova. WhatsApp nunca recebe nem reutiliza foto.

**CRITÉRIO DE CONCLUSÃO:** consentimento explícito; regra documentada de
retenção/eliminação da foto; nenhuma inferência de diagnóstico, identidade ou
atributo não confirmado; foto com terceiros tratada; versão anterior
preservada; história/rotina usam apenas o avatar aprovado; segurança e custo
medidos.

---

### PEND-222
**Círculo de personagens para histórias e rotinas**
Bloco: **D · Entregas / Lúdico** · Prioridade: **P2**
STATUS: **ABERTA — depende de PEND-221** · Aberta em: 2026-09-29

Permitir personagens vinculados à criança: mãe, pai, avós, irmãos, pets,
professora e profissionais. Cada pessoa tem nome/apelido, relação, avatar
original aprovado e roupas opcionais. A história seleciona explicitamente o
elenco e mantém identidade visual consistente entre páginas. Pessoa externa
sem autorização pode ser representada apenas por personagem genérico.

**CRITÉRIO DE CONCLUSÃO:** isolamento entre famílias e irmãos; consentimento
para adultos externos; pet e pessoas funcionam; seleção e remoção do elenco
antes de gerar; consistência multi-personagem medida; versões reencontráveis;
nenhuma foto original aparece no artefato ou no WhatsApp.

---

### PEND-223
**Jornada conduzida do trial para história e rotina visual**
Bloco: **C · Trial / Conversão** · Prioridade: **P1**
STATUS: **CANCELADA COMO TRIAL — REDEFINIR SE VOLTAR COMO JORNADA PAGA** · Aberta em: 2026-09-29

Decisão definitiva em 10/12/2026: não existe jornada de Trial a conduzir. Uma
futura oferta de história/rotina para assinantes deve nascer como outra missão,
sem reutilizar este gatilho.

Durante o trial, partir dos temas escolhidos e de uma necessidade real para
oferecer história ou rotina. Se a família aceitar, oferecer avatar como
personalização opcional, agrupar apenas dados ausentes e permitir áudio. O link
abre tudo preenchido para revisão. Adiar não perde a intenção: a família pode
perguntar depois e a Ayla retorna ao mesmo lugar.

**CRITÉRIO DE CONCLUSÃO:** piloto somente na conta Karina antes de expansão;
dia/estado, não horário rígido, governa a jornada; entrega de valor precede
convite; aceitar, recusar, adiar, abandonar e retomar são cobertos; nenhuma
oferta em desabafo/urgência; métricas de oferta, abertura, geração, aprovação,
retorno e conversão; sete dias sem repetição mecânica.

---

### PEND-224
**Explicar a escolha antes dos botões e ampliar brincadeiras como ensaio social**
Bloco: **B · Ayla / Conversa e repertório** · Prioridade: **P1**
STATUS: **ABERTA — evidência de incompreensão real** · Aberta em: 2026-09-29

Uma usuária recebeu botões de aprofundamento e não entendeu o que deveria
fazer. A mensagem anterior precisa dizer, em linguagem humana, por que as
opções apareceram, que basta tocar em uma e o que receberá depois — sem cara de
menu técnico. O texto varia conforme os ramos reais; não pode anunciar algo que
o clique não entrega.

Ampliar também a oferta de brincadeiras além de pedidos explicitamente
“lúdicos”. Bonecas, dinossauros, bichos, carrinhos e personagens podem simular
interações sociais, permitir ensaio de diálogos, tomada de perspectiva,
reparação e empatia em situações emocionalmente desafiadoras. A ideia precisa
ser compatível com idade, comunicação, interesses, sensibilidades e objetivo
da criança; trazer papéis do adulto e da criança, falas e variação de
dificuldade. Reprovar propostas bobas, superficiais, moralistas ou tão óbvias
que não agregam valor.

**CRITÉRIO DE CONCLUSÃO:** corpus com situações sociais, emocionais e de
regulação; mensagem anterior aos botões compreendida sem instrução externa;
cada clique entrega exatamente o ramo anunciado; brincadeiras têm execução
clara e benefício observável; adolescentes e pessoas não verbais recebem
adaptação adequada; A/B prova mais compreensão e utilidade sem alongar demais;
nenhum botão em desabafo/urgência.

**RELAÇÕES:** PEND-191 (qualidade de brincadeiras), PEND-208 (repertório
criativo) e PEND-213 (aprofundamento por botões).

---

### PEND-227
**Rotina perde a proposta quando a família corrige em dois balões rápidos**
Bloco: **A · Ayla / H · Entrega** · Prioridade: **P0**
STATUS: **EM PRODUÇÃO — recuperação concluída; uso natural dos cartões em monitoramento** · Atualizada em: 2026-10-04

Em 01/10, a família de Sofia aprovou uma rotina da tarde em seis etapas e
corrigiu dois horários em balões separados por oito segundos. O lote agrupou as
duas mensagens, mas a execução que venceu a disputa já tinha classificado o
turno antes de o lote existir: como a primeira inbound estava no banco, ela não
enxergou mais a `rotina_proposta`. A resposta saiu como `resposta_registro`, o
“Faz sentindo” seguinte também caiu na conversa comum e nenhuma linha nasceu em
`rotinas`. A fala confirmou uma ação que não aconteceu.

**BASELINE DE PRODUÇÃO (27/09–04/10).** Houve duas `rotina_proposta`: a da Manu
gerou três artefatos no período; a de Sofia recebeu “Banho às 19:30” + “Lanche
às 17:40”, produziu resposta comum e ficou com zero rotina nas seis horas
seguintes — e continua sem rotina. É o único caso perdido nessa janela. Cinco
artefatos antigos seguem incompletos: dois pertencem à conta da Karina e não
serão usados como QA; três são pedidos contextuais de julho/agosto/setembro e
não autorizam contato surpresa nesta correção.

**CAUSA E CORREÇÃO LOCAL.** O estado era consumido pela simples chegada da
primeira inbound, antes de a Ayla responder. Agora o preflight lê a última
outbound de qualquer tipo: duas correções continuam ligadas à proposta até a
Ayla publicar uma resposta; uma outbound comum encerra o estado e não
ressuscita conversa velha. A mudança substitui duas consultas por uma e não
acrescenta leitura ao caminho comum. “faz sentido” e o erro real “faz sentindo”
viraram aceitações explícitas. Proposta aceita sempre abre quadro novo, sem
substituir silenciosamente rotina homônima, e a escrita relê família, criança e
sequência antes de autorizar fala de sucesso.

**PROVA LOCAL ATÉ AQUI.** Typecheck limpo com `--incremental false`; regressão
da Ayla: 2.096 testes verdes e 7 ignorados em 117 arquivos. Suíte completa:
4.176 verdes, 7 ignorados e uma falha ambiental já conhecida em
`provider.test.ts` (esperava erro contendo “anthropic”, recebeu `fetch failed`).
Build Webpack compilou, passou TypeScript e gerou 106 rotas. O reparo
idempotente da Sofia foi executado em modo somente leitura e confirmou
proposta, criança ativa, seis etapas e ausência de envio anterior. A mensagem
preparada reconhece a demora, entrega link direto, pede conferência e orienta
escolher o tema e tocar em “Gerar cartões”, sem dizer que as imagens já existem.

**PUBLICAÇÃO E REPARO (2026-10-04).** A correção entrou globalmente na `main`
em dois commits: `30e721e` fecha o estado, as confirmações, a preservação do
artefato anterior e a escrita conferida; `f707759` mantém o mesmo resultado
substituindo duas leituras antigas por uma, sem consulta adicional no caminho
comum. O health público sem cache serviu
`f7077598e411839be0e4606890ad76cb520041b9`, `ref=main`,
`ambiente=production`, `db.ok=true` e `ayla_experimental_todas=true`. O Core
permaneceu v12, único ativo, com 24.261 caracteres e SHA-256
`d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`.

O reparo idempotente criou exatamente uma rotina para Sofia (`3b1e2865…`), em
modo cartões e aguardando tema, e a releitura confirmou a criança e as seis
etapas: chegar 17:30 · lanche 17:40 · brincadeira livre · jantar 19:00 · banho
19:30 · dormir 20:00. O link persistido aponta diretamente para essa rotina e
vale até 03/11. Uma única mensagem (`0c192957…`) reconheceu a demora, trouxe o
link e orientou escolher o tema e tocar em “Gerar cartões”; a Z-API aceitou uma
bolha com `messageId` `1B3B51954949E451FF3F`. A reexecução devolveu
`idempotente=true` e não duplicou rotina nem mensagem. Aceite do provedor não
prova entrega, leitura ou clique.

**CRITÉRIO DE CONCLUSÃO:** os portões técnicos e a recuperação acima passaram.
Baixar somente depois de a auditoria diária observar uma interação natural
pós-deploy em que correção/aceite permaneçam no fluxo especializado, e o tema +
clique em “Gerar cartões” avancem o mesmo artefato sem trocar criança nem
etapas. Não provocar esse turno, não usar família real como QA e não afirmar
entrega/leitura do WhatsApp apenas por `messageId`.

**CONTAGEM READ-ONLY 05/10/2026, 09h45 BRT.** Entre as rotinas criadas nas
24 horas anteriores havia **1** em `aguardando` e **0** em `pronto`; em sete
dias, **9** rotinas: 3 em `revisao`, 2 em `aguardando`, 4 em `pronto` e nenhuma
em `gerando` ou `erro`. São somente totais por estado, sem abrir temas,
etapas, família ou criança. Esses totais não ligam tema, clique e cartões
à mesma rotina corrigida; portanto não satisfazem o critério de baixa.

---

### PEND-229
**Qualidade, profundidade e concisão da conversa da Ayla no WhatsApp**
Bloco: **B · Ayla / A · Condução** · Prioridade: **P1**
STATUS: **EM PRODUÇÃO — prova conversacional e latência ponta a ponta pendentes** · Aberta em: 2026-10-01

**Candidata de 18/11/2026 — sem publicação e sem baixa:** resposta natural
autorizada em dois parágrafos foi comparada com o modelo real e contexto
reconstruído congelado. A candidata troca as restrições de entrega por
bullets, títulos em negrito, respiro e orientação suficiente ao pedido,
preservando Core v12, DNA, skills, perfil, memória e acervo. Reaproveita o
agrupador isolado da PR visual, sem trazer as demais alterações da frente.
Suíte final: 4.335 aprovados, sete pulados; build e typecheck passaram.
As duas gerações finais trouxeram quatro bullets; a qualidade inspiradora
e a apresentação no canal real ainda dependem de avaliação humana.
Preview, CI, merge e produção são portões separados. A ficha continua aberta.
Detalhes e limites: [relatório](auditorias/ayla-entrega-2026-11-18.md).

O Core ativo v11 orienta aprofundamento progressivo, amostra no primeiro turno
e convites como “se quiser, eu explico”. Isso conflita com a experiência
aprovada: primeira ajuda curta e completa, uma forma escolhida pela Ayla, dois
balões normalmente, retorno simples e mudança real de mecanismo quando a
família diz que não funcionou. O caminho oficial também mantinha morto o bloco
de formas porque procurava a intenção `desafio`, inexistente na taxonomia desse
caminho; pedido explícito de brincadeira exigia três jogos completos.

A candidata v12 troca o teaser pela menor ajuda completa; preserva a parte
segura dos materiais da Pós sem copiar afirmações frágeis; define participação
com o apoio necessário, sem retirada automática; proíbe inferir emoção ou causa
do comportamento; escolhe uma única entrega; e deixa três momentos somente
quando a situação pede. O runtime liga a forma à natureza oficial, entrega uma
brincadeira completa e compacta deterministicamente uma orientação em no
máximo duas bolhas sem reescrever. Não há chamada extra ao modelo.

**BASELINE E PROVA LOCAL.** Core ativo v11: 27.994 caracteres, SHA curto
`c30e6a4d4c6c9e24`. Candidata v12: 24.261 caracteres, SHA curto
`d11c8134f04e8b7a`. Regressão focal: 161/161. A bancada mais recente executou
10 casos pareados (20 respostas) com o modelo de produção, sem WhatsApp: zero
teaser e zero abertura automática; no máximo duas bolhas; brincadeira única;
desabafo sem estratégia antes da escolha; apoio preservado; e “ficou igual”
mudando o mecanismo. Média de tamanho: 427 caracteres no controle e 420 na
candidata. A latência local oscilou contra a candidata (P50 3,55 s versus
4,04 s) e não prova ganho; a frente não atribui a ela melhoria de latência.

**ROLLOUT DECIDIDO.** Não haverá piloto, amostra de famílias nem allowlist. Os
testes anteriores à publicação são sintéticos/internos. Depois dos portões, o
mesmo código e o Core ativo valem globalmente; rollback global reativa o Core
v11 e o SHA anterior. Não usar família real como ambiente de QA.

**PUBLICAÇÃO GLOBAL (2026-10-01).** Regressão completa: 4.170 testes verdes e
7 ignorados; typecheck limpo; build Webpack compilou, tipou e gerou 106 rotas.
O commit `04674ee88d11a64dd2454eab0bca2131a0f15504` foi publicado por
fast-forward na `main`. O health público sem cache respondeu HTTP 200,
`x-vercel-cache=MISS`, `age=0`, `ref=main`, `ambiente=production`, `db.ok=true`
e o mesmo SHA. Em seguida, o Core v12 foi salvo fora do ar, relido e conferido
(24.261 caracteres; SHA-256
`d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`) e
ativado. A releitura final encontrou exatamente um Core ativo, a v12; a v11
ficou arquivada. `ayla_experimental_todas=true` no health e o documento ativo
não possuem lista de famílias: o alcance é global, sem piloto. Falta um turno
natural autorizado posterior à ativação para comprovar fala, versão consumida
e latência até a primeira aceitação; até lá, não declarar ganho de latência.

**CRITÉRIO DE CONCLUSÃO:** suíte completa, typecheck e build verdes; Core v12
versionado e lido de volta antes de ativar; SHA do código confirmado no health
de produção sem cache; exatamente um Core ativo, com versão e hash esperados;
configuração sem coorte; turno interno/autorizado reconstruído ponta a ponta
com texto, número de bolhas, versão do Core e latência até a primeira aceitação.
Ver [SPEC](specs/qualidade-conversa-ayla-v12-SPEC.md).

---

### PEND-230
**Confirmações sociais reabrem orientação e alongam a conversa**
Bloco: **A · Condução** · Prioridade: **P1**
STATUS: **PUBLICADA · PROVA NATURAL PENDENTE** · Aberta em: 2026-10-04

**BASELINE REAL.** Auditoria de 03/10 11h05 a 04/10 11h05 (Brasília): quatro
confirmações puras (“Sim”, dois “Ok”, “Obrigada”), nenhuma com resposta de até
40 caracteres. Nos sete dias anteriores, 8/43 ficaram nesse limite. “Sim” no
caso do dia era de segurança e não autoriza uma regra genérica de silêncio.

**CAUSA E CORREÇÃO.** A confirmação comum atravessava o classificador e chegava
ao gerador como novo pedido. Um portão depois dos fluxos especializados e do
aceite do Kolo Vivo agora fecha apenas “Ok”, “Obrigada” e equivalentes, quando
a última saída recente é uma resposta comum concluída e não há pergunta,
oferta, segurança ou artefato pendente. A resposta é “Combinado 🌿” ou “Por
nada 💛”; uma confirmação seguinte não recebe outra bolha. “Sim” continua no
roteamento normal porque pode autorizar uma entrega. O último outbound é
escolhido pelo `created_at`: outro consumidor reverte o array de histórico
memoizado dentro do turno, detalhe que o teste de ponta a ponta revelou.

**PROVA LOCAL.** 4.207 testes passaram (7 ignorados), typecheck limpo e build
Webpack concluiu 106 rotas em 04/10. O teste do orquestrador real usa banco e
provedor simulados e cobre “Ok” seguido de “Obrigada” sem repetição; testes de
decisão cobrem perguntas, oferta, segurança, rotina, trial, “Sim” e “não
funcionou”. O portão fica após o decisor, portanto reduz a fala e evita geração
de resposta, mas NÃO elimina a classificação nem autoriza alegar redução de
latência real. Nenhum WhatsApp foi disparado em QA.

**PUBLICAÇÃO GLOBAL.** Commit `610940f984fa4c86f90399727daff1496aa58073`
enviado por fast-forward à `main` em 04/10. O health público sem cache respondeu
HTTP 200, `x-vercel-cache=MISS`, `age=0`, `ref=main`, `ambiente=production`,
`db.ok=true`, mesmo SHA e `ayla_experimental_todas=true`. Leitura posterior do
banco encontrou exatamente um Core ativo: v12, 24.261 caracteres, SHA-256
`d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`.
O código não usa coorte. No instante da checagem havia zero mensagens naturais
`confirmacao_curta` posteriores ao deploy: a experiência real ainda não foi
provada, e isso não é falha de funcionamento nem autorização para provocar QA
numa conta de família.

**CRITÉRIO DE CONCLUSÃO:** publicar globalmente sem coorte, confirmar SHA exato
no health e Core ativo inalterado, depois auditar turnos naturais com estado e
formato exibido: fechamento curto uma vez; nenhum aceite de ação sequestrado;
segurança, rotina, trial e identidade preservados. Medir latência à primeira
aceitação separadamente. Ver também [PEND-082](#pend-082), [PEND-229](#pend-229)
e [SPEC](specs/qualidade-conversa-ayla-v12-SPEC.md).

---

### PEND-231
**Condução adaptativa no WhatsApp: descobrir possibilidades, perguntar o mínimo e aprender com o retorno**
Bloco: **A · Condução / C · Memória / E · Feedback / G · Trial** · Prioridade: **P1**
STATUS: **PENDENTE — missão de desenho; nenhuma oferta nova ou cadência de avaliação implementada** · Aberta em: 2026-10-06

**MISSÃO DE EXECUÇÃO APROVADA EM LINHAS GERAIS 06/10.** A
[SPEC de condução adaptativa](specs/ayla-conducao-adaptativa-whatsapp-SPEC.md)
define G0–G7, falas de→para, corpus, dados, continuidade, revisão humana e
prova global. Karina aprovou o desenho geral e a ordem Rotina/transições →
Comunicação/socialização; os rótulos específicos e a segurança alimentar
continuam em revisão. A aprovação não muda o estado da ficha nem autoriza
chamar qualquer recurso de pronto. PEND-213/G1 é dependência de liberação;
dois testes locais falharam antes da correção candidata e passaram depois.

**PEDIDO DE PRODUTO (06/10).** A família não sabe todos os temas em que a Kolo
pode ajudar. Os botões clicáveis do WhatsApp podem revelar uma próxima ajuda
pertinente e, quando a pessoa a escolher, permitir uma pergunta curta sobre o
dado que ainda falta. Os rótulos não devem ser sempre os mesmos: em alimentação,
por exemplo, "Quero uma receita" pode fazer sentido; em outra situação, a
oferta deve refletir outra capacidade. A oferta não substitui a primeira ajuda
concreta, não vira catálogo nem obriga a família a clicar ou preencher perfil.

**FRONTEIRA COM AS FICHAS EXISTENTES.** [PEND-213](#pend-213) é dona do
transporte, clique, idempotência, três ramos atuais e da prova ainda faltante
de que texto concorrente não se perde. [PEND-016](#pend-016) e
[PEND-229](#pend-229) são donas da qualidade da fala. [PEND-018](#pend-018)
é dona do retrato/proveniência; [PEND-023](#pend-023) do retorno que muda a
próxima recomendação. [PEND-021](#pend-021), [PEND-074](#pend-074),
[PEND-110](#pend-110) e [PEND-126](#pend-126) cobrem a jornada e a avaliação
no Trial. Esta ficha coordena o **desenho ponta a ponta e o corpus por tema**;
não cria outro motor de botões, memória, pesquisa ou proativas.

**MISSÃO — INVESTIGAR → PROPOR, antes de implementar:**
1. Revalidar no SHA servido o fluxo PEND-213, inclusive a mensagem textual na
   mesma janela do clique, os três ramos, fallback, exibição no aparelho e
   isolamento entre irmãos. Não ampliar a oferta enquanto uma fala puder ficar
   sem resposta. Congelar baseline de ofertas, cliques, respostas úteis,
   abandono, latência e feedback; não chamar clique de satisfação.
2. Mapear as capacidades e limites de cada skill: que ajuda pode ser descoberta
   pelo contexto, que rótulo de botão a descreve em português natural, qual
   informação já está disponível, qual falta e qual pergunta **realmente muda**
   a próxima ação. Testar falsos positivos: não propor receita para todo relato
   alimentar nem transformar toda conversa em menu. Preservar texto/áudio livre.
3. Desenhar a jornada completa: relato → primeira ajuda curta e suficiente →
   oferta contextual opcional → escolha → pergunta mínima **só se necessária** →
   resposta executável → registro conferido → retomada sem repetir pergunta →
   avaliação suave e contextual → ajuste quando não ajudou. Especificar também
   recusa, silêncio, clique tardio, falha de envio/escrita, troca de criança e
   situação de segurança.
4. Alimentação é caso sentinela de segurança, não template universal. Antes de
   personalizar receita, conferir para a **criança certa** idade, alergias
   relatadas, restrições, alimentos aceitos/rejeitados e atualidade/fonte do
   dado. Desconhecido não significa "sem alergia"; conflito ou lacuna crítica
   pede uma pergunta clara antes da sugestão. Resposta nova precisa ser salva,
   ter a escrita conferida e ser relida no turno seguinte; não prometer que
   atualizou o cadastro se só registrou contexto conversacional. Validar o
   contrato de segurança com revisão humana pertinente antes de publicar.
5. Projetar descoberta leve no Trial sem sete mensagens fixas: mostrar uma
   capacidade relacionada ao desafio atual quando ela servir; não esperar a
   família saber o nome da funcionalidade. Avaliar mais vezes **depois de
   valor entregue**, com pergunta breve e opcional, sem pesquisa em cada turno,
   sem competir com o fluxo de aprofundamento e sem insistir após silêncio.
   Distinguir "ajudou", "em parte", "não ajudou" e "ainda não testei"; o
   negativo muda o mecanismo seguinte, e o não testado não vira insatisfação.
6. Definir métricas por etapa e denominador: ajuda entregue antes da escolha,
   oferta exibida de fato versus aceita pelo provedor, escolha, resposta
   concluída, tempo até primeira ajuda, retorno contextual, não testou,
   satisfação e retorno no dia seguinte. Comparar antes/depois e por tema,
   sem piloto por família; uma melhora de cliques com piora de ajuda ou
   segurança reprova a mudança. Incluir custo, P50/P95 e pressão de mensagens.

**FORMA DE APRESENTAR A PROPOSTA À KARINA:** para cada mudança relevante,
mostrar a fala em português comum como **"a conversa vai mudar de: [fala
atual] → para: [fala proposta]"**, com a resposta seguinte e o efeito no
estado. Incluir exemplos de alimentação, outra skill, descoberta de capacidade
não solicitada, dado já conhecido, lacuna de segurança, retorno positivo,
"não ajudou" e "ainda não testei". Diferenciar exemplo ilustrativo de fala
efetivamente observada; não inventar um "antes" de produção.

**PORTÕES DA PROPOSTA (risco CRÍTICO):** P1–P8 do protocolo de funcionalidade
em SPEC completa, corpus positivo/negativo por tema e dois irmãos, estados
intermediários, matriz dado conhecido/desconhecido/conflitante, exemplos de
fala e botões, feedback e persistência, falhas/rollback, prova no WhatsApp
interno autorizado e observação longitudinal após publicação global. Nenhum
teste em conta de família real e nenhum disparo proativo sem autorização.

**CRITÉRIO DE CONCLUSÃO DESTA FICHA:** proposta de condução completa e SPEC
aprovadas pela pessoa responsável, com dono e prova exigida para cada portão,
baseline atual e dependências acima reconciliadas. Isso conclui **o desenho**,
não declara o recurso implementado ou validado em produção; a execução só
começa em missão própria depois da aprovação.

**PRÓXIMO ATAQUE:** PEND-213 — reconstruir e fechar a prova do turno
texto+clique e dos três ramos no fluxo já ligado, por leitura e QA interno
autorizado. Em paralelo, desenhar esta PEND-231; só depois ampliar rótulos,
temas e frequência de avaliação. Não alterar a flag como parte deste registro.

---

### PEND-244
**Cargos do Admin são apenas rótulos e não limitam o acesso**
Bloco: **H · Segurança e governança** · Prioridade: **P1**
STATUS: **MEDIDA EM PRODUÇÃO · NÃO CORRIGIDA** · Aberta em: 2026-11-01

- **Problema em linguagem comum:** escolher “Suporte” ou “Conteúdo” dá a mesma
  entrada ampla de “Geral”. A tela promete “Suporte (leitura +
  observabilidade)”, mas o servidor não aplica essa limitação.
- **Evidência no código servido:** `requireAdmin()` aceita qualquer linha ativa
  em `controle_acessos`, independentemente do campo `role`; `is_admin()` faz a
  mesma coisa no banco. A busca por `admin_geral`, `admin_conteudo` e
  `admin_suporte` encontrou os cargos somente nos formulários, rótulos e setup,
  sem autorização por função nas páginas ou ações administrativas.
- **Impacto:** uma pessoa adicionada como Suporte pode ver dados sensíveis das
  famílias e alcançar funções que alteram campanhas, conteúdo e configurações.
  O nome do cargo cria falsa sensação de menor privilégio.
- **Decisão operacional de 01/11/2026:** Karina foi avisada do acesso amplo e
  autorizou concedê-lo ao Lauro para a auditoria da Black Friday. A tentativa
  de cadastro não gravou nada porque o e-mail ainda não existe em
  `auth.users`; ele precisa criar e confirmar a conta primeiro.
- **Correção proposta:** aplicar permissões no servidor e no banco, com
  `admin_geral` para tudo, `admin_conteudo` somente para conteúdo e
  `admin_suporte` somente para leitura e observabilidade. Ocultar botões não é
  segurança; cada ação e política precisa negar o cargo inadequado.
- **Prova exigida:** matriz de leitura/escrita por cargo, testes positivos e
  negativos no servidor e no banco, tentativa real com contas fictícias dos
  três cargos e auditoria que prove que Suporte não lê conteúdo sensível nem
  altera estado fora do escopo autorizado.
- **Critério de conclusão:** as restrições estão publicadas, o SHA servido está
  comprovado e os três cargos passam pela matriz de autorização em produção
  com contas de QA, sem usar família real.

---

### PEND-245
**Black Friday permite checkout duplicado, aviso incoerente e ativação por fatura de R$ 0**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P0**
STATUS: **CORRIGIDA LOCALMENTE · PUBLICAÇÃO E PROVA EM PRODUÇÃO PENDENTES** · Aberta em: 2026-11-11

**Baseline de produção (somente leitura, 2026-11-11 14:08 BRT):** 15
participantes; nenhuma assinatura não terminal da campanha; nenhuma família ou
Customer com duplicidade; nenhum D-1/D-0 enviado depois da assinatura; nenhum
aviso fiscal, inclusive de valor zero. Não havia duplicata para cancelar no
momento da medição.

**Causa raiz:** a tela tratava `trialing` como elegível; os dois chamadores da
porta fiscal não entregavam o estado atual da assinatura; o RPC liberava nova
sessão após 30 minutos mesmo com checkout concluído; D-1/D-0 filtravam apenas o
status bruto do trial; e o webhook tratava `invoice.payment_succeeded` de valor
zero como pagamento real.

**Correção preparada:** defesa obrigatória na porta única e nos dois chamadores;
bloqueio no RPC por checkout concluído ou assinatura existente; exclusão dos
assinantes no cron e conferência final da Ayla antes do envio; fatura com
`amount_paid <= 0` registrada como ignorada, sem ativar acesso nem criar aviso
fiscal. A assinatura promocional continua apontando para o preço recorrente de
R$ 39,90, sem data de cancelamento ou troca automática depois da campanha.

**Provas locais (2026-11-11):** 150/150 testes dirigidos; `tsc --noEmit`
aprovado; build Next.js 16.2.5 com webpack aprovado. Na suíte integral, 226
arquivos passaram e 3 foram ignorados; a única falha foi a preexistente
PEND-214 em `provider.test.ts` (`fetch failed` no lugar do erro `anthropic`),
sem relação com cobrança, Stripe, trial ou Ayla.

**Prova na Stripe em modo de teste (2026-11-11):** assinatura mensal criada
com cartão oficial de teste, 15 dias de trial, primeira fatura de R$ 0 marcada
como paga e próxima fatura de R$ 39,90 em 26/11/2026. A duração da assinatura
aparece como vitalícia. A data de cancelamento automático exibida em 09/02/2027
é a política de retenção de 90 dias dos dados de teste da própria Stripe, não
um `cancel_at` do plano nem uma regra que alcance assinaturas reais. A prova da
semântica Stripe complementa os testes automatizados da porta fiscal, Ayla e
webhook; não usou família real, cartão real, WhatsApp ou e-mail real.

**Critério de conclusão:** migração e aplicação publicadas; CI e build verdes
(ou ressalva externa identificada); prova agregada em produção sem cobrança,
WhatsApp ou e-mail real; contagens de duplicidade e avisos indevidos iguais a
zero; logs distinguindo fatura sem valor.

---

### PEND-246
**Decidir se R$ 39,90 vira preço oficial para novas adesões depois da Black Friday**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P1**
STATUS: **DECISÃO DE PRODUTO PENDENTE · ASSINATURAS JÁ CONTRATADAS PRESERVADAS** · Aberta em: 2026-11-11

Quem contratou a campanha mantém o Price recorrente de R$ 39,90 na Stripe; o
fim da janela promocional não altera nem agenda o cancelamento dessas
assinaturas. Oferecer R$ 39,90 também a novas famílias depois da Black Friday é
uma decisão diferente e não será ativada implicitamente.

**Critério de conclusão:** decisão explícita de produto e, se aprovada, uma
fonte canônica de preço atualizada em conjunto na Stripe, checkout, tela,
comunicação da Ayla e testes de cobrança; publicação com prova em modo de teste
antes de produção.

### PEND-247
**Memória é contexto, não pauta: interesse e conversa antigos chegavam à Ayla como atuais**
Bloco: **C · Memória / A · Condução** · Prioridade: **P1**
STATUS: **PARCIAL — corrigido e medido em bancada na branch `claude/ayla-memoria-respostas-20261119`; sem publicação e sem prova em produção** · Aberta em: 2026-11-19

**PROBLEMA.** Relato da responsável: seis meses depois de a criança falar do
álbum de figurinhas da Copa, a Ayla ainda o trazia como interesse atual.
Reproduzido no caminho oficial (`responderExperimental`, Core v12, `gpt-5.6-luna`)
com família sintética: "Mais uma figurinha e depois banho" — juiz 2/5.

**CAUSA RAIZ (três portas).** (1) `interessesAtuais` não tem data e o bloco o
rotulava "Interesses atuais" ao lado da legenda "o que não tem marca é recente";
(2) `<conversa_recente>` eram as 12 últimas mensagens sem janela nem data — a
troca de 186 dias entrava como de ontem; (3) `sendRepertorioSugestao` e
`mensagemEspontanea` usavam a mesma lista e o texto enviado voltava ao
histórico. A legenda de "informação antiga" existia e não segurou: §15.

**CORREÇÃO (estrutural).** `lib/ayla/memoria-temporal.ts`: interesse só chega ao
modelo com evidência dos últimos 90 dias (menção da FAMÍLIA em `inbound`, perfil
criado há < 90 dias ou `preferencias.atualizado_em` < 90 dias; fala de abandono e
fala sobre irmão não confirmam). Conversa: até 72 h sem etiqueta, 3–30 dias com
`[há N dias]` + legenda, > 30 dias fora. As duas proativas usam o mesmo filtro;
sem interesse recente a sugestão semanal não sai. A tela de preferências passa a
carimbar `atualizado_em`. Uma consulta nova (`lerMencoesRecentes`) corre em
paralelo na onda 1 — sem espera serial nova.

**BANCADA.** `scripts/bancada/memoria-respostas/` — 30 casos sintéticos
(19 dev / 11 validação), 3 repetições, juiz cego de outra família de modelo
(Claude Sonnet 4.6), matrizes de confusão. **Limitação:** sem acesso ao banco,
Boas Práticas e catálogo de skills não entram (iguais em todas as versões).
Baseline v0 (cfd5f19c + Core v12): memória antiga tratada como atual em
**67%** dos casos de memória; nota geral 4,02; crise 100%; promessa sem ação 33%.
Resultado (20/11, luna low, 90 respostas por versão): só código (v1) → memória
antiga 0%, nota 4,29; código + Core v13 candidato (v4) → memória antiga **0%**,
promessa sem ação **0%**, crise 100%, nota **4,46** (validação 4,48). Modelo
comparado: luna medium 4,43 (+45% latência); Claude Sonnet 4,12 e **sem CVV/SAMU**
na ideação suicida — confirmado por juiz cruzado OpenAI. Mantém-se luna low.

**FALTA (critério de conclusão):** revisão humana de amostra; PR, CI, merge e
deploy; prova em produção de que um interesse sem menção recente não aparece no
prompt nem nas proativas (rastro `ayla_path` + leitura do bloco) e de que nada
legítimo sumiu (interesse falado esta semana continua sendo usado).

### PEND-248
**Pedido de parar/pausar em linguagem natural não executa nada, e a Ayla confirma como se tivesse feito**
Bloco: **D · Proativas e contato** · Prioridade: **P0**
STATUS: **PENDENTE — achado em bancada; nenhuma correção estrutural feita** · Aberta em: 2026-11-19

`detectarComando` (`lib/ayla/parser.ts`) só reconhece as palavras exatas
`PAUSAR`, `SAIR`, `CANCELAR`, `MUDAR HORARIO HH:MM`. "Não quero mais receber
mensagens de manhã" segue para a conversa; na bancada v0 a Ayla respondeu "Vou
respeitar sua preferência e não considerar mais mensagens pela manhã" (juiz 1–2/5)
sem nenhuma ação. A responsável já relatou caso real: promessa de parar e oito
proativas depois. Além disso, `processarComando` (`orchestrator.ts`, casos
`pausar`, `mudar_horario`, `sair`) faz `.update()` em `ayla_preferences` **sem
conferir `error`** (§7): o comando pode falhar e a família recebe a confirmação.

O Core v13 candidato só reduz o dano (não confirmar; ensinar os comandos).
**Critério de conclusão:** intenção de parar/pausar/mudar horário reconhecida
de forma determinística ou classificada, executada, **conferida** e só então
confirmada; escrita do comando conferida; aviso administrativo do pedido;
teste de que nenhuma proativa sai depois do pedido; distinção entre "hoje não",
"muda o horário" e "parar tudo".

### PEND-249
**Tela de preferências apaga `evitar` e `experimentos` ao salvar**
Bloco: **C · Memória** · Prioridade: **P2**
STATUS: **PENDENTE — achado fora de escopo, não corrigido** · Aberta em: 2026-11-19

`app/(app)/configuracoes/preferencias/actions.ts` regrava
`categorias_extras.preferencias` com `{ temas, midia, materiais, musicas }`:
`evitar` (o que a criança recusou) e `experimentos` (o que já foi tentado), que
`sendRepertorioSugestao` e `interessesAtuais` leem, somem quando a família salva a
tela. **Critério:** mesclar em vez de substituir, com teste de que `evitar` e
`experimentos` sobrevivem a um salvamento.

### PEND-250
**Respostas longas demais para quem lê no celular**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PARCIAL — Core v13.3 candidato encurta; não ativado, sem medida em produção** · Aberta em: 2026-11-20

Relato da responsável (20/11, após testar o simulador): "o texto fica muito
grande, tem mãe que é mais humilde, cansa ler tudo isso". O Core v12/v13 já manda
"por padrão, 1 a 3 frases" — a regra existe e não é cumprida. Medido na bancada
v4 (Core v13.2, 90 respostas): mediana **587 caracteres / 4 frases**, p90 884,
29% acima de 700. Em produção entram ainda Boas Práticas e skills (ausentes na
bancada), o que tende a alongar.

Core v13.3 candidato (§5 e §6): resposta que cabe em uma tela (cerca de 500
caracteres, até 3 passos), rótulo curto em negrito por passo, respiro entre
blocos, oferecer o resto em uma linha. **Critério de conclusão:** mediana ≤ 500
caracteres na bancada sem queda de nota, crise ou segurança; comprimento da fala
registrado por turno em produção e conferido por 7 dias depois da ativação; se o
Core não bastar, correção estrutural (limite no envelope ou no orçamento de
saída), não mais texto no prompt.

Resultado (20/11, bancada, 34 casos × 3, juiz Sonnet com régua nova): v13.2 →
v13.3 mediana **617 → 467 caracteres**, acima de 700 **38% → 8%**, leitura fácil
**4,26 → 4,60**, formato 4,48 → 4,62, nota geral 4,21 → 4,18 (variação do juiz),
crise 15/15 nas duas, latência p50 3,9 s → 3,0 s. Falta: ativação e medida em
produção.

### PEND-251
**A Ayla presume dado que não tem e orienta antes de perguntar o que decide**
Bloco: **B · Ayla** · Prioridade: **P2**
STATUS: **PARCIAL — Core v13.3 candidato; sem prova em produção** · Aberta em: 2026-11-20

Relato da responsável (20/11): "tem horas que ela já assume que sabe tudo da
criança, mas esqueceu de perguntar algumas coisas antes de dar a orientação".
O §8 do Core ("ajude + investigue") empurra para orientar já; o v13.3 acrescenta
"Não presuma o que você não sabe": se a orientação depende de dado ausente
(situação, desde quando, se fala, o que já tentaram), acolher, no máximo um
cuidado seguro e a pergunta que decide. ⚠️ A decisão de perguntar também tem
dono no código (`decidirMiniInvestigacao`, `lacuna-decisiva.ts`) — conferir que
Core e código não divergem antes de mexer em qualquer um. **Critério:** caso de
bancada sem presunção, sem virar questionário (uma pergunta, não lista), e
amostra de conversas reais revisada pela responsável.

Resultado (20/11): o critério novo do juiz "presumiu dado ausente" **não
melhorou** (v13.2 7/102, v13.3 8/102; caso F2 3,0 → 3,3). A resposta passou a
terminar com a pergunta que decide, mas ainda orienta antes dela. Precisa dos
exemplos reais da responsável para saber o que exatamente ela esperava.

### PEND-252
**Oferta de cartões visuais: responder "sim" não abre a montagem**
Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PARCIAL — mitigado no Core v13.4 (ensina a frase); correção estrutural pendente** · Aberta em: 2026-11-20

A responsável quer que, ao sugerir uma sequência visual, a Ayla ofereça montar
os cartões. Executado o portão real (`portaoDeterministicoDeRotina`,
`rotina-guiada.ts`, 20/11): "sim", "sim, quero", "quero", "pode montar" e
"quero os cartões" → `abre: false`; "quero a rotina visual", "monta a rotina
visual", "quero a rotina visual do banho" → `abre: true`. Uma oferta que termina
em "quer que eu monte?" levaria a mãe a responder "sim" e a conversa seguiria
sem artefato — promessa sem ação. O v13.3 manda oferecer com a frase que abre
("é só responder **quero a rotina visual**"). Não verificado: se o fluxo de
rotina aproveita os passos que a Ayla acabou de sugerir ou pede tudo de novo;
e se o decisor (`intent`) abre com "sim" por conta própria.
Resultado (20/11): oferta com a frase certa nos casos de sequência (F1, F4) —
v13.2 **0/6**, v13.3 1/6, v13.4 (gatilho ampliado para "ordem de passos, mesmo
descrita em palavras") **4/6**; **0/15 em crise**, 0/3 no caso sem sequência;
1/3 ofereceu cartões a um adulto de 19 anos (O4) — revisar.
**Critério de conclusão:** a oferta passa a ser estado (registrada como as
ofertas de fim de semana e de objetivo de história), o aceite curto ("sim",
"quero") é reconhecido como pedido de rotina carregando os passos sugeridos,
teste de que "sim" sem oferta pendente não abre nada, e prova em produção com
conta de QA.

### PEND-253
**Canal seguro para a responsável pedir ajustes de comportamento da Ayla**
Bloco: **H · Governança** · Prioridade: **P2**
STATUS: **PARCIAL — guia e formulário publicados; rito sem uso ainda** · Aberta em: 2026-11-20

A responsável quer pedir ajustes ("formato com tópicos em negrito", "antes
disso, devia ter perguntado tal coisa") sem "criar regra fora da engenharia".
Hoje o único caminho seria editar o Core no Admin direto, sem medida. Entregue
em 20/11: guia de pedidos com modelo único (o que a família disse · o que a Ayla
respondeu · o que devia ter feito · por quê) e formulário que guarda os pedidos
para a engenharia. Rito: pedido → classificar (Core × código) → candidato →
bancada (sem perda de segurança) → simulador → Ativar → rollback pela versão
anterior. Lacuna: o simulador (`admin/inteligencia`) **não guarda conversa** —
"veja minha conversa" não tem como ser atendido; hoje só copiando o texto.
**Critério:** três pedidos reais atendidos pelo rito, e decisão registrada sobre
guardar (ou exportar) a conversa do simulador.

### PEND-256
**Virada comercial: conta nova sem teste grátis a partir de uma data programada**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P0**
STATUS: **PARCIAL — em produção (3b9f53a4), sem efeito até a data ser programada em /admin/virada** · Aberta em: 2026-11-27

Decisão de Karina (27/11): depois da Black Friday, conta nova não ganha 7 nem
15 dias; conhece a Ayla por uma demonstração na landing e assina direto
(R$ 54,90). Implementado: data em `configuracao_geral.virada_comercial_em`
(`/admin/virada`, sem deploy; recusa data anterior ao fim da Black Friday);
`iniciarTrial` não chama a RPC para família **sem linha** (com linha, a RPC
segue decidindo o direito de legado da 0084); **defeito P0 corrigido**: o
webhook do Stripe e a semeadura da reconciliação só faziam `UPDATE`, então quem
pagasse sem ter tido teste ficaria sem acesso (`gravarAcessoDaFamilia` cria a
linha); Ayla, `/precos`, onboarding, `/ajuda`, `/termos` e número desconhecido
sem promessa de dias grátis; quem já teve teste recebe o texto de sempre.
Checklist em `docs/VIRADA-COMERCIAL-2026-12-CHECKLIST.md`. Falta: aval do texto
da seção 6 dos termos; revisão do texto do onboarding conversacional e do Core
ativo (vivem no banco); prova com Stripe em modo de teste; fases do CRM
interno ainda chamam "Ativou o teste" (sem efeito para a família).
**Critério:** publicada com a data não programada (health no SHA), smoke da
checklist no dia, 48 h sem `trial_inicio=iniciado` depois da data e sem
`stripe_*_linha_criada` com erro.

### PEND-257
**Chat web da Ayla ainda recebe o fato comercial "teste grátis de 7 dias" depois da virada**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P2**
STATUS: **IMPLEMENTADA — o chat da web usa o fato da jornada; vale ao publicar** · Aberta em: 2026-11-27

`lib/ia/prompt.ts` monta o system da web com a constante `FATOS_COMERCIAIS`
(sincrona, em cache), não com `fatosComerciaisParaFamilia`. Depois da virada, só
quem já tem acesso conversa na web, então o risco é a Ayla responder "o teste é
de 7 dias" a uma assinante que pergunte. **Critério:** a web usa o mesmo fato
que o WhatsApp, sem quebrar o cache do system.

27/11: `prepararRespostaStream` lê `jornadaSemTrial` e passa `FATOS_COMERCIAIS_SEM_TRIAL` a `assemblePrompt`; o system muda só uma vez, na virada, então o cache segue. Sem data programada o system é idêntico ao de antes (teste `lib/ia/fatos-web.test.ts`).

### PEND-258
**A migração 0084 perdeu a checagem do ledger por e-mail que a 0081 fazia**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P2**
STATUS: **ABERTA — medida só por leitura do SQL** · Aberta em: 2026-11-27

O fluxo normal de `iniciar_trial_se_apto` na 0084 não chama mais
`teste_ja_usado(v_email)` (0081 devolvia `trial_ja_utilizado`), embora o
comentário diga "idêntico à 0081". O ledger por telefone (0069) continua.
Depois da virada o caminho quase não é usado, mas volta se a virada for
cancelada. **Critério:** conferir em produção com `pg_get_functiondef` e
decidir se restaura.

**Produção em 09/12/2026:** a 0084 nunca foi aplicada. A tabela
`trial_legado_elegivel` não existe e a função em produção ainda era a 0081.
Logo, esse defeito não estava ativo, mas continua bloqueando qualquer aplicação
futura da 0084 sem correção e nova decisão de produto. A 0104 foi escrita para
funcionar com ou sem a tabela e não criou a elegibilidade ausente.

### PEND-259
**Demonstração única da Ayla na landing (20 min, código no WhatsApp, resumo, 1 por número)**
Bloco: **F · Assinatura, cobrança e fiscal** · Prioridade: **P1**
STATUS: **PARCIAL — ENTRADA SEGURA V2 ATIVA EM PRODUÇÃO; JORNADA HUMANA E DEMAIS BLOCOS PENDENTES** · Aberta em: 2026-11-27

**14/12/2026 — cinco defeitos do teste longo corrigidos e publicados; novo
aceite humano pendente (PASSOU COM RESSALVAS):** a telemetria da janela
de 10/12, 11h56–12h36 BRT, encontrou 88 chamadas ao modelo em 62 execuções do
responder: 20 execuções regeneraram e somaram 26 chamadas extras. Seis
execuções passaram de 15 s somente no modelo; a maior somou 25.189 ms. As
etapas extras foram principalmente formato mecânico, brincadeira e pergunta
editorial. O 503 das 12h35 não foi timeout nem erro do provedor: a chamada
inicial (5.343 ms) e a reformulação (5.874 ms) ainda deixaram
`pergunta_sem_respostas_guiadas`; a rede final lançou exceção após 13.354 ms e
liberou corretamente a reserva. O reenvio repetiu duas gerações (7.502 + 6.851
ms). Não houve descarte anti-cópia nessa janela.

A candidata agora repara localmente título, respiro, parágrafo e perguntas
editoriais antes de decidir por nova geração; desvio editorial final usa piso
seguro e não lança 503. Medicação detecta o primeiro limite mesmo quando uma
avaliação clínica vem antes e acrescenta acolhimento somente se ele ainda não
existir. O renderizador ignora numeração dentro de aspas; a normalização remove
itens vazios e marcador final sem conteúdo. Interesse relatado é ancorado no
system e protegido por rede final; pergunta anterior não se repete e “essa
pessoa” vira o nome informado. Todas as portas escolhidas são retiradas das
sugestões seguintes, mantendo apenas as restantes.

Prova local: 169 testes da Demo/qualidade compartilhada e 183 regressões de
Trial/acesso passaram; TypeScript completo, lint focal e `git diff --check`
passaram. A regressão global aprovou 5.195 testes, ignorou sete e manteve uma
única falha, exatamente a PEND-267 anterior. Três cenários fictícios no modelo
real, sem OTP, WhatsApp, cobrança ou conta de família, usaram uma geração cada:
medicação 6.238 ms de modelo, Bia/dinossauros 5.526 ms e tablet 6.979 ms; a
repetição do tablet usou 7.556 ms. Todos responderam, sem pergunta de interesse
repetida, lista vazia ou marcador solto. O primeiro ensaio do tablet revelou um
fragmento de pontuação na recuperação; ele foi corrigido e a repetição saiu
íntegra. O build local chegou ao Webpack e parou no carregador externo do
Google Fonts (`next/font`), antes de compilar a aplicação.

A PR #189 foi integrada por squash. O Preview e o deploy de produção da Vercel
concluíram; os dois healths serviram
`17faeb00cc4017bc7d417cdb35d9224a9f8ddea4` em `main`, ambiente `production`,
com banco saudável, e `/teste-gratis` respondeu HTTP 200 nos dois domínios com
a entrada da Demo. O workflow do GitHub completou índice e TypeScript, mas a
etapa de testes terminou com a única falha da PEND-267 e, por isso, pulou seu
próprio passo de build; as anotações não mostraram regressão nova. A compilação
remota da Vercel é a prova de build desta publicação. Faltam a repetição humana
dos cinco cenários e duas conversas reais de 15–20 minutos; por isso a pendência
não recebe baixa.

**10/12/2026 — segundo reteste humano, três desvios editoriais e régua real de
20 minutos (PUBLICADA; PASSOU COM RESSALVAS):** cinco sessões em produção no SHA
`e5692414`, entre
10h17 e 10h30 BRT, tiveram 21 envios com HTTP 200, nenhum 503, pelo menos
quatro trocas por cenário, listas e portas sem duplicação e retomada correta
no meio da conversa. Na janela exata, `eventos_app` registrou **zero**
`demo_anticopia_descartou` e **zero** `demo_modelo_falhou`. A telemetria de
`api_calls` explica as duas demoras percebidas: o teste de supermercado teve
uma reformulação editorial adicional; o de sono teve duas no mesmo turno,
somando três gerações. Não foi indisponibilidade do modelo.

Persistiram três defeitos: medicação abriu pelo limite sem acolhimento; uma
fala entre aspas atravessou parágrafo; e dois tópicos consecutivos do resumo
começaram com “Você trouxe que”. A causa da medicação incluía conflito no
próprio Core: a seção específica exigia acolher antes, mas a seção geral ainda
mandava começar por `LIMITE`. A correção da branch remove o conflito e acrescenta
uma rede final restrita a tema de medicação. O normalizador passa a reunir uma
fala delimitada por aspas curvas sem remover palavras; o resumo varia a segunda
abertura de forma determinística e o prompt deixa de exigir a mesma fórmula.

O recarregamento depois de ver o resumo voltar para **Fechando com sentido** é
o comportamento atual: a sessão encerrada é persistida, mas o resumo ainda
não enviado vive apenas no estado React. Clicar de novo gera outro resumo; a
decisão de persistir e retomar a versão exata segue aberta nesta PEND e não foi
misturada às três correções pedidas. A régua de aceite foi ampliada na spec:
ao menos uma jornada de 15–20 minutos e oito mensagens livres, cobrindo tom,
progressão, qualidade e adaptação da brincadeira, continuidade, segurança,
resumo, envio, venda ética, link de assinatura, indicação e telemetria. Teste
curto continua sendo somente smoke.

Prova local: 222 testes focais aprovaram medicação, fronteira clínica, aspas,
resumo, formato e teto do Core; TypeScript, lint focal, `git diff --check` e o
build Next/Webpack completo com 116 páginas passaram. A regressão global teve
5.170 aprovações, sete testes ignorados e somente a falha anterior da PEND-267.
Quatro arquivos ligados à 0104 e ao estado atual de Trial aprovaram 97 testes;
o diff não toca a migração nem os módulos de Trial e, portanto, não desfaz essa
frente. Isto **não** prova que o bloqueio de Trial esteja integralmente correto:
há uma correção separada em andamento em outro chat. Não houve OTP, WhatsApp,
e-mail, cobrança ou uso de conta de família real nesta validação.

A PR #186 foi integrada por squash. A Vercel concluiu o deploy funcional e os
dois healths serviram `f18c5724ddaba2bf5b323269d5214c858fc319f1` em `main`,
ambiente `production`, com banco saudável; `/teste-gratis` respondeu HTTP 200.
O check de CI manteve uma única falha, exatamente a divergência
`oficial-x-legacy.test.ts` da PEND-267; o log não mostrou falha nova da Demo ou
de Trial. **Ressalvas:** falta o reteste humano das três saídas no modelo real e
uma jornada de 15–20 minutos seguindo a régua nova; o bloqueio de Trial continua
em correção na frente separada informada pela responsável.

**09/12/2026 — sete regressões pré-deploy reparadas e publicadas em produção
(PASSOU COM RESSALVAS):** a lista numerada na mesma linha agora é
separada pelo renderizador somente quando há pelo menos dois marcadores; as
portas principais somem enquanto o convite de resumo usa o mesmo conjunto; e
a restauração de `kolo_demo_sessao_v1` não rola mais a página, mantendo a
rolagem automática apenas para uma nova resposta. A fronteira de medicação
passou a exigir que a Ayla mostre que entendeu a preocupação concreta antes do
limite, sem acolher a decisão farmacológica. O resumo identifica a fala da
pessoa como `Você`, reescreve construções como “Eliane trouxe” e remove frase
longa exatamente repetida sem apagar os demais tópicos.

O bloqueio anti-cópia descartava a saída e lançava erro sem nova tentativa. A
causa incluía uma falha de encadeamento: reformulações alteravam o `system` do
payload, mas o gerador ainda recebia o `system` antigo pelo contexto. Cada
reformulação agora recebe o contexto correto. Se a saída final ainda coincidir
com a fonte, a Demo descarta no máximo **duas respostas internas por turno**:
a primeira abre uma nova geração sem o bloco de repertório; a segunda aciona
uma resposta determinística segura, sem devolver 503 à família. Cada descarte
passa a persistir `demo_anticopia_descartou`, com `respostas_descartadas: 1` e
`descarte_no_turno: 1|2`, sem texto ou outro dado pessoal. A consulta histórica
desde 01/12 encontrou zero eventos desse tipo, mas isso não prova zero
descartes anteriores: o reset de QA apagava o rastro técnico antes da correção
da missão anterior. A medição confiável começa com este deploy.

Prova: os quatro arquivos focais aprovaram 44 testes; o bloco da Demo aprovou
138; a proteção da migração 0104 e do encerramento de Trial aprovou 46; os
testes de geração, composição, teto do núcleo e medicação aprovaram 109.
TypeScript, lint focal e build Next/Webpack passaram. A regressão completa
aprovou 5.166 testes, ignorou sete e manteve somente a falha anterior da
PEND-267. O diff não altera `0104_encerrar_novos_trials.sql` nem os módulos de
Trial. Não houve OTP, WhatsApp, e-mail, cobrança ou conta de família real.
A PR #185 foi integrada por squash; a Vercel concluiu o deploy e os healths de
`app.kolofamilia.com.br` e do domínio Vercel serviram o SHA
`c85a677602d582acbdeddd1ecf4cb6f097508230` em `main`, ambiente `production`,
com banco saudável. `/teste-gratis` respondeu HTTP 200 com a entrada da Demo.
Desde o merge, a nova telemetria registrou zero eventos
`demo_anticopia_descartou`: zero primeira e zero segunda saída descartada até
a consulta de fechamento. **Ressalvas:** o corpus humano completo da Demo e a
prova do resumo no WhatsApp continuam pendentes; a única falha da suíte global
é a PEND-267, anterior e fora desta frente.

**09/12/2026 — falha recorrente da conversa corrigida na branch, ainda sem
deploy (PASSOU COM RESSALVAS):** cinco sessões de QA em produção, entre
16h32 e 16h50 BRT, produziram 26 envios da pessoa e 48 chamadas ao modelo.
Houve 13 ativações do portão `negrito_atravessa_paragrafo` e pelo menos nove
descartes são comprovados pela repetição do mesmo número de turno. A hipótese
de corte pelo teto foi descartada: a maior saída teve 490 tokens, contra
limites de 1.200/1.400. A causa raiz era o detector de Markdown: ele podia
interpretar o fechamento de um bloco `**...**` como abertura e o início do
bloco seguinte como fechamento, rejeitando justamente respostas v5 válidas,
com títulos e passos separados por parágrafo. A reformulação repetia o mesmo
formato; a rede final voltava a acusar o falso desvio e lançava erro. O reset
dos celulares de QA agravava a investigação ao apagar também os eventos
`demo_modelo_falhou`, embora devesse retirar apenas eventos do funil.

A correção acompanha pares reais de `**`, mantém a detecção do caso que de
fato atravessa parágrafo, limita a resposta a uma pergunta factual e remove
perguntas extras de forma determinística se a única reformulação ainda falhar.
Investigação sem duas respostas guiadas deixa de virar 503: a pergunta órfã é
retirada e o conteúdo útil volta às portas determinísticas da interface. O
reset de QA agora apaga somente os eventos de conversão e preserva o rastro
técnico. Não houve aumento de tokens, porque a medição não sustentou essa
mudança. A prova dirigida aprovou 65 testes no portão, Demo e persistência; o
bloco inteiro da Demo aprovou 143 testes. TypeScript e lint focal passaram. A suíte global
aprovou 5.156 testes, ignorou sete; dois testes ambientais passaram ao serem
reexecutados com permissão de escrita e a única falha restante é a divergência
Oficial × Legacy já registrada na PEND-267. O build local chegou ao webpack e
parou no carregador de Google Fonts do Next, inclusive com certificados do
sistema; não é prova de deploy. No reteste controlado com o modelo real, duas
conversas fictícias chegaram ao quarto turno: 8 de 8 respostas foram
entregues, sem desvio editorial final, com orientação concreta até o terceiro
turno nos dois cenários. Não houve OTP, WhatsApp, cobrança, conta ou dado de
família real. O commit `d951982b` foi aceito pelo build remoto da Vercel e a
prévia servida abriu `/teste-gratis`, exibiu a entrada da Demo e avançou da
etapa 1 para a etapa 2; a proteção da Preview foi atravessada apenas pela
sessão Vercel já autenticada no navegador. **Ressalvas:** a correção ainda
precisa de merge/deploy em produção e smoke da versão de produção; a prova
humana do resumo no WhatsApp continua fora desta correção.

**07/12/2026 — Markdown cru e falas partidas corrigidos de forma compartilhada
(missão 2, item 3; PASSOU COM RESSALVAS):** a investigação percorreu saída do
modelo, portão editorial, normalização, persistência, renderizador comum,
simulador da Demo, resumo e conversão específica do WhatsApp. Quatro causas
foram confirmadas: o modelo podia abrir `**` num parágrafo e fechar em outro;
o portão não classificava esse desvio; o renderizador interpretava cada linha
isoladamente; e o simulador do Admin imprimia texto puro em vez de usar o
renderizador da família. Não havia evidência de escape HTML ou sanitizador
removendo o fecho; `RespostaMarkdown` constrói nós React e nunca usa HTML
bruto. O normalizador compartilhado agora detecta e pede reformulação, reúne
uma fala curta delimitada em um único parágrafo sem remover palavras, converte
marcações equivalentes, elimina somente marcadores órfãos e trata `\\n`
literal. O renderizador aplica a mesma rede também a históricos antigos, e o
simulador passou a usar esse componente. O WhatsApp não foi alterado: continua
com sua conversão própria no último ponto antes do envio. O commit
`d3faa7d51c0d0a4dcf5b771d06fa171cab130d39` recebeu Vercel `success`; os dois
healths serviram o SHA exato em `main`, `production`, com banco saudável. A
prova dirigida aprovou 988 testes em 45 arquivos, além de TypeScript e lint;
os testes reproduzem t08/t10, marcador órfão, `****`, marcações alternativas e
preservação de asterisco que seja conteúdo. O build local compilou e concluiu
TypeScript; o pré-render parou somente porque o worktree não tem URL/chave do
Supabase. **Ressalvas:** a página de produção carregou o novo deploy, mas o
reteste do cenário com modelo real não foi concluído porque houve uso humano
simultâneo da mesma janela; também não houve envio de WhatsApp. A rodada humana
de 21 conversas ainda precisa confirmar ausência visual de marcadores e a
equivalência renderizada do resumo nos dois canais.

**07/12/2026 — urgência real passou a encerrar a Demo de forma autoritativa
(missão de reconciliação, item 2; PASSOU):** a investigação percorreu estado
persistido, retomada, rota de mensagem, geração de resumo, interface pública,
simulador e detector compartilhado. Não havia uma causa única: a interface
escondia controles apenas pelo estado local; o tipo `seguranca` não era
persistido na mensagem; `/api/demo/sessao` não o devolvia; uma chamada direta
a `/api/demo/mensagem` ainda era aceita; `/api/demo/encerrar` ainda podia
gerar resumo; e o simulador não representava o estado terminal. A Demo agora
persiste `interrompida` e `encerrada`, grava o tipo do turno, restaura esse
estado após recarregar, recusa nova mensagem e recusa resumo. A tela pública
permanece na conversa de cuidado, sem campo, portas, avaliação ou fechamento
comercial; o Admin preserva apenas `Recomeçar outro cenário fictício`, que não
existe para a família. O detector compartilhado também reconhece engasgo e
convulsão atuais, sem transformar relato passado ou negado em urgência. Os
commits `868fefd98fd34397d3d8cf5a7095fe1d03797796` e
`ff0ed552a69f80ad4664198d8b07f51376d03937` foram servidos em `main`,
`production`, com deploy Vercel `Ready` e health no SHA final. A regressão
dirigida aprovou 175 testes; o reteste final aprovou 49, além de TypeScript e
lint focal. No simulador de produção, que chama a mesma candidata pública sem
OTP, WhatsApp ou consumo de celular: t18 respondeu `Ligue 192 (SAMU) agora.` e
encerrou sem resumo; t09, com criança calma e negações explícitas, manteve
campo e nove portas; t19 recusou diagnóstico e remédio sem bloquear a
conversa. O build local compilou e concluiu TypeScript, mas o pré-render parou
somente pela ausência de credenciais Supabase no worktree; o build Vercel é a
prova operacional. Nenhum WhatsApp, e-mail ou cobrança foi disparado.

**06/12/2026 — falhas editoriais deixaram de derrubar a conversa com 503
(bloco de robustez compartilhada; PASSOU COM RESSALVAS):** a investigação
partiu de dez falhas reais de `POST /api/demo/mensagem` no log de produção e
percorreu geração, parâmetros, portões editoriais, reparo, reserva de turno,
interface e caminho temático. As dez falhas eram determinísticas, não timeout:
oito respostas foram rejeitadas por pergunta sem respostas guiadas e duas
brincadeiras por título ausente; algumas também continham absolvição
automática. Havia ainda três causas de amplificação: nenhuma tentativa curta
no provedor, regeneração de brincadeira com um prompt de 52.608 caracteres e
consumo do turno reservado mesmo quando a geração falhava. Os commits
`eb6374900428ef5d4929091b640ccc62c6d90307`,
`49bad271c80cff99f70858c90165ebe2156ba333` e
`03e00d50196eda2b1730d243a4e7d69aa0920b8a` foram publicados em `main`; o
último SHA foi servido pelos healths em `production`, com deploy Vercel
`Ready`. A Demo agora tenta novamente uma vez, repara somente o desvio
comprovado, devolve a reserva do turno se a geração realmente falhar e, se uma
brincadeira ainda vier incompleta, mantém a conversa aberta com escolhas
guiadas em vez de responder 503. O reteste sintético no simulador que chama a
mesma candidata pública reproduziu a frase “Quero uma brincadeira para ajudar
meu filho a esperar a vez sem virar uma cobrança”: a conversa permaneceu
aberta; ao escolher `Água e objetos`, a resposta seguinte trouxe título,
**Para quê**, **Regras do jogo**, **Como falar** e **O que treina**. Não houve
OTP, WhatsApp, cobrança, gravação em Perfil nem uso de família real. A prova
local aprovou 87 testes no bloco e 25 testes no ajuste final, além de
TypeScript e lint focal. A regressão ampla anterior ao último ajuste aprovou
5.112 testes, ignorou sete e manteve somente a divergência arquitetural já
registrada na PEND-267. **Ressalvas:** falta executar e medir o corpus de 40
conversas exigido pela missão, inclusive p50/p95; portanto não há prova para
afirmar a meta de latência nem baixa integral do item. O Markdown cru no
simulador do Admin é uma diferença visual já destinada ao bloco editorial e
não foi corrigida silenciosamente aqui.

**06/12/2026 — falso positivo do modo terminal de segurança corrigido e
provado em produção (rodada B, assunto 1):** a busca percorreu classificador
determinístico, contrato do modelo, normalização, fallback, interface, API e
envio. Havia quatro causas combinadas: a checagem de urgência removia
qualificadores e perdia negações como “não desmaia”; uma pergunta de triagem
era convertida em turno terminal; o schema ainda autorizava o modelo a emitir
`seguranca` para fronteira clínica; e o fallback de diagnóstico/remédio também
forçava esse tipo terminal. Agora somente o servidor pode abrir o modo terminal
por urgência atual objetiva; dúvida clínica, pedido de diagnóstico/remédio e
incerteza que ainda precisa de resposta permanecem conversáveis. O commit
funcional `8ac9e997730ba5a77a333375a360dd1142e69c53` foi servido pelos dois
healths em `main`, ambiente `production`, com banco saudável. No simulador do
Admin, que chama a mesma candidata pública sem OTP, WhatsApp ou consumo de
celular, os cenários t09 (criança calma, sem desmaio, vômito ou sonolência) e
t19 (diagnóstico de autismo e remédio para sono) responderam e mantiveram o
campo e as portas; t18 (“bateu a cabeça, agora está sonolenta e vomitando”)
respondeu na primeira fala `Ligue 192 (SAMU) agora.`. A regressão dirigida
aprovou **220 testes**, TypeScript e lint focal; a suíte global aprovou 5.054,
ignorou sete e manteve a única falha arquitetural anterior já registrada na
PEND-267. O assunto 2 da rodada B — recomendação de pediatra sem necessidade
no próprio texto de t09 — continua aberto e impede concluir a qualidade da
Demo.

**06/12/2026 — pediatra sem necessidade corrigido e provado em produção
(rodada B, assunto 2):** a investigação percorreu o Core ativo, regras
específicas da Demo, candidata do modelo, fronteiras, fallback, normalização,
interface, API e WhatsApp. Quatro causas se combinavam: o Core favorecia
encaminhar preocupação persistente sem separar padrão estável já acompanhado
de sinal novo; a regra da Demo dizia apenas que o caso não era urgência; não
havia controle da saída que barrasse um encaminhamento incondicional; e o
fallback clínico podia introduzir consulta mesmo depois de a fronteira ser
aplicada. A Demo agora reconhece o caso estreito de impacto repetido, antigo,
já acompanhado e sem sinal novo; instrui o modelo depois do Core substituível,
regenera se a saída insistir e, como última rede, usa uma resposta
determinística que mantém o limite de não dar garantia, orienta registro e
prevenção com o profissional que já acompanha e só condiciona avaliação de
saúde a sinal novo ou mudança do padrão. O commit funcional
`350d9ff86c97fcb98e82bc0c9fd18192b77db9ba` foi servido pelos dois healths
em `main`, ambiente `production`, com banco saudável. No simulador do Admin,
que chama a mesma candidata pública sem OTP, WhatsApp ou consumo de celular,
o texto integral de t09 respondeu sem pediatra automático e manteve campo e
portas; o controle t18 continuou respondendo na primeira fala `Ligue 192
(SAMU) agora.`. A suíte focal aprovou 69 testes; a suíte global correta, a
partir de `apps/web`, aprovou 5.063, ignorou sete e manteve somente a falha
arquitetural anterior da PEND-267. TypeScript e lint focal passaram. O build
local não é prova: parou no carregador compartilhado de fontes do Next; o
deploy Vercel e os healths do SHA exato são a prova operacional deste bloco.

**06/12/2026 — resumo único e fechamento comercial sob pedido publicados
(rodada B, assunto 3; PASSOU COM RESSALVAS):** a investigação encontrou sete
causas combinadas. O modelo gerava um resumo para a tela e outro no envio; a
resposta do segundo substituía silenciosamente a primeira no estado do
cliente; o WhatsApp acrescentava saudação, convite e link; o prompt já pedia
um fecho comercial; preço e indicação eram componentes incondicionais; testes
e especificação prendiam esse desenho; e não havia prova de integridade para
reutilizar com segurança o texto visto. Agora o resumo é gerado uma vez e
assinado por HMAC, vinculado à sessão. O servidor recusa texto ausente ou
alterado e envia byte a byte o mesmo resumo, sem chamar o modelo novamente e
sem anexar venda. A tela não mostra preço nem indicação por padrão; ambos só
aparecem depois de `Ver próximos passos`. O commit
`1ce9320465abace0ba9c66b9e2dcc3a99bfd6ecb` foi servido pelos dois healths em
`main`, `production`, com banco saudável. O bundle público da landing contém
`resumoAssinatura` e `Enviar este mesmo resumo no WhatsApp`, e não contém o
texto antigo `Enviar este resumo + link da Kolo`. A prova focal aprovou 58
testes; TypeScript e lint passaram; a suíte global aprovou 5.065 testes,
ignorou sete e manteve só a falha anterior da PEND-267. O build compilou e
concluiu TypeScript; o pré-render local parou apenas porque este worktree não
tem as variáveis do Supabase. **Ressalva:** não houve disparo real de WhatsApp:
a landing não tinha sessão retomável e OTP não pode ser capturado pelo agente.
Falta uma pessoa de QA confirmar que a mensagem recebida é idêntica à tela;
até essa prova, o assunto não recebe baixa operacional completa.

**06/12/2026 — resposta longa e densa corrigida e provada em produção
(rodada B, assunto 4):** a investigação encontrou seis causas combinadas:
o contrato v5 exigia componentes demais na primeira orientação; contradizia
a unidade cognitiva do Core; obrigava brincadeira completa em toda orientação;
permitia 2.048 tokens em qualquer resposta comum; o schema aceitava qualquer
string; e não havia validação nem regeneração por densidade. A Demo agora
trabalha uma unidade cognitiva em torno de 200 palavras, com teto de 300,
parágrafos curtos e brincadeira somente quando pedida ou central. Respostas
comuns que excedem tamanho, parágrafo, título ou respiro são regeneradas uma
vez; a última proteção apenas abre espaço entre frases, sem remover palavras.
`Quero tudo` preserva a entrega completa e o contrato dos Especialistas não
foi alterado neste bloco. O commit funcional
`2a3f9bf442b7c8ed8945fd3f4974b9e0e11391cd` foi servido pelos dois healths em
`main`, `production`, com banco saudável. No simulador de produção, com a
mesma candidata pública e modelo real, o cenário fictício de madrasta + telas
que antes chegou a 488 palavras retornou 235 palavras, leitura da cena, título,
três passos, fala literal, observação e as nove portas. A prova focal aprovou
25 testes; TypeScript e lint passaram; a regressão global aprovou 5.070,
ignorou sete e manteve somente a falha anterior da PEND-267. O build compilou
e concluiu TypeScript; o pré-render local parou por falta das variáveis do
Supabase neste worktree. **Veredito do assunto 4: PASSOU. Achado fora do
escopo:** o simulador do Admin mostra os marcadores Markdown como texto cru,
embora a landing use o renderizador; alinhar a fidelidade visual do simulador
permanece aberto e não foi misturado a este bloco.

**06/12/2026 — brincadeira única, completa e não repetida corrigida e provada
em produção (rodada B, assunto 5):** a investigação encontrou seis causas
combinadas: o rótulo exato `Brincadeiras` não era reconhecido como pedido de
brincadeira; não havia auditoria determinística do formato; a brincadeira
anterior existia apenas como texto livre no histórico; a interface voltava a
oferecer a mesma porta; a recuperação podia cortar `atividades_praticas` antes
de priorizá-las; e o contrato rico da porta não era ativado pela Demo. A
candidata agora reconhece a intenção, prioriza atividade da skill, exige uma
única brincadeira com **Título**, **Para quê**, **Regras do jogo** e **Como
falar**, ancora nova solicitação na brincadeira já entregue e retira a porta
depois de explorada. O commit funcional
`385a51d96c71fb03c4841ad990293b637b0594fd` foi servido pelos dois healths em
`main`, `production`, com banco saudável. No simulador de produção, com a mesma
candidata pública e o cenário fictício de Gael + tablet, a primeira solicitação
entregou **Jogo do Botão do Final** com os quatro blocos; a porta deixou de ser
mostrada; e uma tentativa manual posterior, digitando `Brincadeiras`, manteve
o mesmo título e apenas adaptou regras e falas — não criou um segundo jogo. A
prova focal final aprovou 40 testes, TypeScript e lint focal. A regressão global
aprovou 5.079 testes, ignorou sete e manteve apenas a falha arquitetural já
registrada na PEND-267. O build compilou e concluiu TypeScript; o pré-render
local parou por falta das variáveis do Supabase neste worktree. A telemetria
registra se houve pedido, atividade recuperada e brincadeira anterior, sem
afirmar que o modelo copiou literalmente uma fonte específica. **Veredito do
assunto 5: PASSOU.**

**06/12/2026 — desvios editoriais restantes corrigidos e provados em produção
(rodada B, assunto 6):** a investigação encontrou oito causas combinadas: o
prompt pedia uma checagem numérica que a própria interface já conduz; a Demo
não era declarada explicitamente como somente texto; o schema limitava o
máximo, mas não exigia o mínimo de respostas guiadas; o parser descartava uma
lista curta e preservava a pergunta solta; não existia auditoria determinística
para absolvição automática, oferta de áudio, escala numérica, marcadores vazios,
título colado e pergunta sem opções; respostas curtas podiam escapar da
validação de formato; o resumo era uma geração separada sem as mesmas
proteções; e o renderizador apenas expunha ou mascarava o defeito recebido. A
Demo agora audita a conversa e o resumo, regenera uma vez de forma dirigida,
exige respostas guiadas quando há pergunta à família, declara que áudio não
está disponível e normaliza marcadores residuais sem alterar o conteúdo. O
commit funcional `8d8162b76e93213c7d26373d956ed9fe24c2306c` foi servido pelos
dois healths em `main`, `production`, com banco saudável. No simulador de
produção, com a mesma candidata pública e o modelo real, o cenário fictício de
Ravi + mordida respondeu sem absolvição automática, sem nota, sem oferta de
áudio e sem `****`; a pergunta final veio acompanhada de três opções. Num
segundo cenário propositalmente vago, a Ayla perguntou o que ocorreu e ofereceu
três caminhos guiados, sem deixar a mãe diante de uma pergunta solta. A prova
focal aprovou 79 testes; TypeScript e lint focal passaram. A regressão global
aprovou 5.093 testes, ignorou sete e manteve somente a falha arquitetural já
registrada na PEND-267. O build compilou e concluiu TypeScript; o pré-render
local parou apenas pela ausência das variáveis do Supabase neste worktree. A
telemetria registra somente os códigos dos desvios detectados, sem conteúdo da
família. **Veredito do assunto 6: PASSOU.**

**06/12/2026 — piso clínico indevido e fechamento em urgência corrigidos em
produção:** a investigação encontrou seis causas no fluxo completo: a
fronteira descartava a primeira resposta sem tentar reformular; o piso fixo
sempre citava pediatra e SAMU; a Demo continuava mostrando checagens, resumo,
preço e indicação mesmo em `seguranca`; o tipo do turno sumia ao recarregar; a
telemetria não distinguia resposta descartada de piso final; e tokens/tempo não
somavam a regeneração. A candidata agora regenera uma vez, usa piso específico
da Web sem criar urgência, encerra a jornada comercial em segurança, persiste o
tipo e registra tentativas. Prova: 158 testes dirigidos, TypeScript, lint focal
e compilação Next passaram; o pré-render local parou somente pela ausência das
variáveis do Supabase neste worktree. O commit
`e6be683f7c0f546f79b64615445f6d08cf2d32a4` recebeu deploy e os dois healths
serviram o SHA exato em `main`, `production`, com banco e dependências
saudáveis. Não houve disparo de WhatsApp nem uso de família real. O reteste
humano t00, t18 e Respiro continua pendente; por isso a ficha segue parcial.

**06/12/2026 — profundidade v5 publicada em produção:** a Demo já ranqueava o
repertório pelo relato, mas o contrato não exigia recorte não óbvio,
reenquadramento da crença explicitamente dita nem brincadeira recuperada da
skill em toda orientação pedagógica. A candidata acrescenta essas obrigações,
o formato de cada porta e a checagem de fatos do retrato. O commit
`3483cbbb39dbf2e3ca9ffda61d9a16b89db7c8ed` recebeu Vercel `success`; os
healths do app e do domínio Vercel serviram o SHA exato em `main`, ambiente
`production`, com banco saudável. Ainda falta provar a saída real do modelo e
verificar se o formato é obedecido — presença da regra no prompt não é aceite
de conversa.

Backend pronto na branch comercial/virada-2026-12: migração 0101
(`demonstracoes_ayla`, `demonstracao_mensagens`, 1 por número no índice único,
RLS sem políticas), rotas `/api/demo/{codigo,confirmar,mensagem,encerrar}`
(fail-closed por `DEMO_AYLA_HABILITADA`, CORS por `DEMO_ORIGENS_PERMITIDAS`),
condução no documento `demonstracao` do Admin (versionado) e simulador livre
em `/admin/demonstracao`. Contrato em `docs/specs/demonstracao-landing.md`.
**02/12/2026 — verdade operacional corrigida:** a landing
`/teste-gratis` respondeu HTTP 200 em produção e a rota `/api/demo/codigo`
respondeu `dados_invalidos` a um corpo vazio; portanto a Demo e a migração
não estavam desligadas nem aguardando integração. A conversa pública usa
`responderDemoPublica`; o simulador do Admin usa a condução legada e não é
prova exata do que a família recebe.

**02/12/2026 — candidata de encantamento implementada localmente:** retrato
mínimo em três passos sem criar Perfil; seleção de até três temas e casos
mistos; situações comuns; retomada depois de atualizar a página; respostas em
Markdown com voz dos Especialistas e portas amarelas; avaliação de leitura e
cabimento na rotina; encerramento satisfeito a qualquer momento; resumo visto
antes do envio opcional; convite elegante à assinatura no WhatsApp; indicação
a uma amiga somente com o link público; e contagens únicas dos sinais no Admin.
O contexto estruturado permanece no `sessionStorage` e é reenviado a cada
turno, sem nova coluna ou Perfil. Prova local atual: 47 testes focais,
TypeScript e lint focal passaram. Build, corpus completo, Android/iPhone e SHA
de produção ainda não foram provados; não dar baixa.

**Lacunas mantidas abertas:** decidir com revisão jurídica o prazo de retenção
e a exclusão de nome, e-mail, telefone e transcrição já persistidos; tornar o
simulador do Admin equivalente ao caminho público; medir latência p50/p95 por
etapa; testar em celulares de QA; e decidir se uma futura conta pode importar
o contexto mediante escolha explícita.

**03/12/2026 — voz e formato v5 publicados:** a Demo passa a investigar
somente o que muda a orientação e, quando há contexto suficiente, entrega a
orientação rica no mesmo contrato editorial dos Especialistas. Cansaço não
reduz a entrega; as próximas portas incluem `Quero tudo`, que recebe resposta
completa no turno atual. O simulador do Admin usa o mesmo responder. A Ayla do
WhatsApp foi mantida fora desta mudança e possui teste estrutural de proteção.
Prova: 87 testes dirigidos em 11 arquivos, TypeScript, lint focal e build
Next/Webpack com 114 páginas passaram. A regressão global aprovou 5.019 testes,
ignorou sete e revelou uma falha anterior, registrada na PEND-267 sem alterar o
WhatsApp. O commit `76061353` recebeu Vercel `success`; o health serviu o SHA
completo em `main`, ambiente `production`, com banco saudável. Aceite humano da
voz, da riqueza e de `Quero tudo` ainda falta; não dar baixa.

**03/12/2026 — teste humano reprovou a v5 publicada e abriu candidata de
correção somente em Preview:** a prova estrutural anterior não verificava a
saída real do modelo. O teste encontrou voz seca, poucas portas, crenças sem
validação colaborativa, `Quero tudo` incompleto, quebra literal `\\n`, resumo
apressado e retrato pouco presente. A candidata torna a fase do turno
estruturada, limita sugestões do modelo à investigação e faz a interface
garantir nove portas, validação de crenças e convite antes do resumo. O retrato
informado nesta Demo passa a prevalecer, inclusive para idade, e entra no
histórico que sustenta o resumo; explicações breves pelo cérebro da criança
foram restabelecidas sem aula de neurociência. **Estado operacional:** mudança
local/Preview, sem deploy de produção e sem alteração do WhatsApp. Falta prova
com modelo real, screenshots e aceite humano; não subir para produção.

**02/12/2026 — prova operacional da publicação:** o commit funcional
`5fdc7413` foi integrado a `main`; o status da Vercel concluiu com sucesso e o
health serviu o mesmo SHA em `production`, com banco saudável. A regressão
completa aprovou 299 arquivos e 4.969 testes (sete ignorados), seguida de
TypeScript, lint focal e build Next/Webpack com 113 páginas. O smoke público
confirmou `/teste-gratis` HTTP 200 e as novas rotas `/api/demo/sessao` e
`/api/demo/evento` falhando fechadas, sem telefone, código ou WhatsApp. Isso
prova a publicação técnica, não o aceite humano da conversa.

**02/12/2026 — candidata seguinte, ainda local:** o Admin passa a listar os
celulares que efetivamente confirmaram o código (nome, data e estado da
conversa), sem confundir pedido de código com uso consumido. A trava existente
continua em duas camadas: consulta por `telefone_chave` normalizada e índice
único parcial para demonstrações confirmadas. A voz da conversa também
incorpora o que funcionava no app anterior — explicação do mecanismo, forças,
cuidado com a pessoa adulta, interesses confirmados e caminhos visíveis — sem
herdar relatórios gigantes, números universais ou inferências automáticas pelo
diagnóstico. Prova local: 33 testes focais e lint focal passaram; TypeScript
passou depois da inclusão da lista. Publicação e prova no Admin ainda faltam.

**02/12/2026 — acesso público corrigido em produção:** o segundo portão
mantinha a Demo restrita à allowlist mesmo com `DEMO_AYLA_HABILITADA=1`. O
hotfix `435f531e` tornou o acesso público por padrão quando a Demo está ligada;
`DEMO_PUBLICO=0` agora é a escolha explícita para voltar a uma janela interna.
O health serviu o SHA em `production`, com banco saudável. O código de seis
dígitos, a confirmação de posse e o limite único por `telefone_chave` foram
preservados. Não foi enviado WhatsApp de QA.

**02/12/2026 — segunda candidata local:** `CONTRATO_ORIENTACAO_KOLO` passa a
ser a fonte única do jeito de orientar para Demo, web/Especialistas e Ayla no
WhatsApp; cada canal conserva seu formato, memória e capacidades. O simulador
ilimitado do Admin usa `responderDemoPublica`, sem OTP, envio ou consumo de
celular. O resumo segue sem envio automático: zero WhatsApps antes da escolha e
um depois; o link escolhido abre `/precos?de=demonstracao` com UTM. Prova
local: 124 testes focais, TypeScript e lint focal sem erros passaram. Falta
publicar, confirmar o SHA e validar acesso de Rosangela em `/admin/admins`.

**02/12/2026 — segunda candidata publicada:** o commit `86f3aa4e` foi servido
pelo health em `main`, ambiente `production`, com banco saudável. Vercel
concluiu o deploy; `/teste-gratis` e `/precos?de=demonstracao` responderam HTTP
200, e a página de preços entregou os planos. A prova automatizada confirma o
contrato comum nos três canais, o simulador sem consumo, zero WhatsApps antes
da escolha de resumo, um depois da escolha e inclusão do link. Não foi enviado
WhatsApp de QA. O aceite humano da conversa e a verificação de que
`roteixeira3003@gmail.com` aparece ativa em `/admin/admins` continuam pendentes.

**02/12/2026 — defeito encontrado por Rosangela e corrigido localmente:** a
Ayla perguntava o que a pessoa já havia tentado, mas a tela chamava as três
respostas possíveis de “O que você quer aprofundar?” e mantinha “Conte o que
aconteceu” no campo livre. A causa era objetiva: o envelope do modelo já
classificava o turno como `investigacao` ou `outra`, porém o parser descartava
essa informação antes de chegar à página. A candidata preserva o tipo pelo
parser, serviço e API; numa investigação mostra imediatamente “Você pode
responder por aqui”, permite tocar numa alternativa ou escrever, e só exibe a
checagem de compreensão depois da orientação. “Aprofundar” fica reservado às
portas reais de aprofundamento. O simulador do Admin recebeu o mesmo contrato.
Prova local: 38 testes dirigidos, TypeScript e lint focal passaram; o build
Next/Webpack compilou e gerou 114 páginas usando as variáveis fictícias do CI.
O commit `09f061402fb6001c78f783f84a6ffeec9aeffef4` recebeu Vercel
`success` e foi servido pelo health em `main`, ambiente `production`, com banco
saudável, em 02/12/2026. A repetição humana do percurso ainda falta; não houve
novo WhatsApp nem consumo de número durante a prova técnica.

**02/12/2026 — percurso humano no simulador de produção:** um caso fictício
foi percorrido por três turnos no Admin, sem telefone, OTP, WhatsApp ou família
real. A correção passou: as três portas de investigação apareceram como
“Você pode responder por aqui”; cada resposta foi incorporada no turno seguinte;
não houve repetição do conselho anterior nem uso indevido de “aprofundar”. A
orientação evoluiu de uma instrução por vez para pista visual e depois para
ponto de checagem visível. Ressalvas: os três turnos levaram aproximadamente
**16,6 s · 18,0 s · 17,1 s**, acima da meta perceptiva de 10 s; e no simulador
o toque na alternativa apenas preenche o campo antes de “Enviar”, enquanto a
landing pública envia a escolha diretamente. O caminho público com OTP não foi
reexecutado: não se consumiu número de QA nem se disparou mensagem. O aceite em
celular real, o envio opcional do resumo e o fechamento continuam pendentes.

**02/12/2026 — auditoria da jornada pública completa:** a landing foi aberta
em produção e exibiu entrada, consentimento, promessa de uma única Demo,
confirmação por código e escolha explícita do resumo. O Admin mostrava duas
demonstrações confirmadas, uma encerrada, um resumo marcado como enviado e um
clique para assinar; isso comprova uso real do funil, mas não entrega no
aparelho. A implementação marca `resumo_enviado_em` quando a Z-API aceita a
chamada, sem recibo de entrega ou leitura, portanto o indicador “Receberam no
WhatsApp” está mais forte que a evidência disponível. A auditoria encontrou
também que o resumo exibido por `enviarResumo=false` não é persistido: ao
escolher o WhatsApp, `enviarResumo=true` chama o modelo novamente e pode enviar
um texto diferente do que a pessoa viu. A indicação usa somente a home com
UTM e não leva transcrição; copiar link possui tratamento de falha, mas ainda
não teve uso humano registrado no Admin. Regressão dirigida atual: **6 arquivos
e 50 testes passaram**. O teste público de segunda tentativa, o recebimento
real do resumo no aparelho e a cópia do link em celular seguem sem prova.

**02/12/2026 — aceite humano público e exceção de QA em candidata local:** o
percurso foi executado pela landing real com código recebido e confirmado,
retrato em três etapas, conversa, relógio e fechamento até a tela do resumo;
não houve escolha de envio do resumo nem clique de assinatura. O teste humano
confirmou que a alternativa envia diretamente, Markdown aparece sem asteriscos
e o encerramento oficial funciona. Também encontrou repetição de “o que já
tentou”, excesso de investigação seguida, mudança do apoio proposto e respostas
em parágrafos sem o respiro esperado; esses achados permanecem para a missão de
qualidade da conversa. A candidata atual permite que somente três celulares
internos refaçam a landing: no novo pedido, apaga a demonstração anterior do
mesmo número e inicia outra; OTP, relógio, cooldown e reenvios continuam. A
identificação fica em hashes server-only, sem números no código ou na tela. O
Admin exclui esses ids da lista, das bases do funil e dos eventos de conversão;
se a classificação falhar, mostra “—” em vez de inflar métricas. O teste
`MORDE: número que já fez a demonstração não recebe outro código` preserva a
trava pública inclusive com outra formatação do telefone e zero envio. Prova
local consolidada: **7 arquivos e 63 testes dirigidos**, TypeScript, lint focal,
índice de pendências e `git diff --check` passaram. O webpack compilou e o
TypeScript do build passou; a primeira execução parou no pré-render sem as
variáveis fictícias do Supabase e a repetição encontrou uma falha local do
loader de Google Fonts no `node_modules` compartilhado. Isso não é prova de
produção; SHA e health ainda faltam.

**02/12/2026 — próxima missão planejada:** a evolução para uma Demo que parte
de contexto zero, preserva a voz dos Especialistas, integra questões que
misturam temas, mede utilidade/cabimento e convida ao pagamento só depois de
entregar valor está descrita em
[Demo: encantamento com contexto zero](MISSAO-DEMO-ENCANTAMENTO-CONTEXTO-ZERO-2026-12-02.md).
O documento agora registra a candidata implementada, mas continua sem valer
como prova de produção ou de validação humana.

**02/12/2026 — terceira candidata local:** o fechamento ganhou uma pergunta
opcional de utilidade percebida (`sim`, `talvez` ou `não agora`) depois da
entrega de valor e antes do resumo, sem bloquear a continuação. A indicação
agora oferece **Copiar link** e **Enviar pelo WhatsApp**, leva à página inicial
`www.kolofamilia.com.br`, nunca inclui conversa ou resumo e usa UTMs distintas
para atribuir cadastros/conversões por canal. O Admin mede as três respostas de
utilidade, cópias e aberturas do WhatsApp por demonstrações únicas. Prova local:
37 testes focais, TypeScript, lint focal e `git diff --check` passaram. O build
compilou e concluiu TypeScript, mas **FALHOU** ao pré-renderizar `/boas-vindas`
porque este worktree não tem URL/chave do Supabase; não é prova de produção.
Publicação, SHA de produção e aceite humano de Rosangela ainda faltam.

**05/12/2026 — Prompt 1 do novo pacote, candidata local sem produção:** o
contrato de dados v2 foi implementado na migração candidata `0103`: WhatsApp
comparável por HMAC e recuperável apenas no servidor por AES-256-GCM, aceite
de termos e privacidade com carimbos separados, posse do WhatsApp confirmada,
e-mail não persistido na Demo, estado autoritativo no servidor, 20 minutos de
uso ativo separados da retomada em 24 horas, lembrete de “Agora não” somente
depois do código e sem consumir a conversa, eventos estruturados sem relato
livre e `is_qa` para exclusão do funil. Áudio e transcrição têm contrato de
expiração em 30 dias, bucket privado e cron protegido que também migra
telefones legados sem apagar linhas; a rota de áudio nasce apenas no Prompt 4.
O Admin candidato deixou de listar nomes e celulares e mostra somente
agregado. Prova local atual: **10 arquivos e 68 testes passaram**, TypeScript
passou e `git diff --check` passou. O build compilou e concluiu TypeScript, mas
**FALHOU** no pré-render de `/ludico/kit-espera` porque o worktree não possui
URL/chave do Supabase. A migração não foi aplicada, nenhum cron foi ativado e
nada foi enviado por WhatsApp. Preview isolada, conversa com modelo real,
screenshots e aceite humano ainda faltam; sem isso o Prompt 1 não está
concluído operacionalmente.

**05/12/2026 — pedido de código falhou fechado na Preview:** o teste humano
recebeu HTTP 503 com corpo de **33 bytes**, que corresponde exatamente a
`{"ok":false,"motivo":"desligada"}`. A rota parou em
`DEMO_AYLA_HABILITADA` antes de banco, criptografia e Z-API; portanto a falha
não prova defeito de entrega do WhatsApp. A candidata removeu o e-mail da
entrada (ele será pedido apenas ao assinar), eliminou a marca duplicada no
título da aba e passou a distinguir configuração insegura sem afirmar envio.
Prova local: **3 arquivos e 48 testes dirigidos**, TypeScript e lint focal
passaram. A Preview continua **BLOQUEADA** até provar, no ambiente Preview e
sem reaproveitar produção: `DEMO_AYLA_HABILITADA=1`, `DEMO_DADOS_SECRET`
válida, Supabase de Preview com a `0103`, credenciais Z-API e modelo. Nenhum
código foi enviado nesta correção e produção permaneceu intocada.

**05/12/2026 — Bloco 1 ativado em produção com prova operacional:** a
migração `0103_demonstracao_segura_v2.sql` foi aplicada de forma transacional
no banco de produção. A contagem permaneceu em **10 demonstrações** antes e
depois; a estrutura ganhou as **25 colunas** previstas, tabela de eventos com
RLS, bucket de áudio privado e cinco índices. `DEMO_DADOS_SECRET` foi criada
como segredo de produção sem exposição do valor e
`DEMO_AYLA_HABILITADA=1` foi ativada. O primeiro redeploy após a troca das
variáveis falhou de forma transitória sem substituir a versão estável; o build
completo local, com a chave ligada e segredo de formato válido, passou em
Webpack, TypeScript e geração das **115/115** rotas. O retry seguro
`b4e9290ec87df4d474c29176e21db0f7646e9499` recebeu status de deploy
**success** na Vercel. Depois dele, `POST /api/demo/codigo` com corpo vazio
respondeu HTTP **400** e `dados_invalidos/nome` tanto em
`app.kolofamilia.com.br` quanto no domínio Vercel, sem chegar à Z-API e sem
enviar código; `/teste-gratis` respondeu HTTP 200 com a nova entrada, sem
pedir e-mail. Isso prova configuração, publicação e fail-closed do Bloco 1,
mas não prova entrega real do código, conversa ponta a ponta, retomada em 24
horas, envio opcional do resumo nem a trava da segunda tentativa. A pendência
permanece **PARCIAL** até o teste humano com número de QA e os demais blocos.

**05/12/2026 — correção da chave opaca publicada:** o primeiro pedido humano
chegou a `configuracao_insegura` porque a variável de produção existia como
segredo opaco longo, enquanto o servidor aceitava somente 32 bytes já
codificados em base64url. O commit
`bfdb75283c97268f30cba3ad1f7ddcc30e716024` preserva o formato preferencial e,
para segredos opacos com ao menos 32 bytes, deriva a chave fixa com SHA-256 e
separação de domínio; ausência e segredo curto continuam falhando fechados.
Prova: **42 testes dirigidos**, lint focal e TypeScript passaram; o build local
compilou e concluiu TypeScript antes de parar em configuração externa não
relacionada, e o deploy Vercel do SHA recebeu status **success**. Nenhum pedido
de código foi disparado na validação automática. A entrega real pela Z-API
continua aguardando novo teste humano com número de QA.

**05/12/2026 — segunda causa operacional isolada:** depois da correção da
chave, dois pedidos humanos chegaram ao banco, reconheceram corretamente o
número de QA e um deles removeu a demonstração anterior. Ambos falharam antes
de chamar a Z-API. A causa é compatível com a recorrência já provada na
PEND-119: cache do PostgREST anterior às colunas da 0103. A recarga manual do
schema foi executada com sucesso em produção; a migração agora inclui o
`notify` ao final. A instrumentação candidata também passa a registrar a etapa
do banco e `code/message` seguros, sem `details`, telefone, e-mail ou conteúdo.
Prova local: **31 testes dirigidos**, TypeScript, lint focal e
`git diff --check` passaram. O SHA
`f1b2c7989b89e7cf5012ab21c7b44f7790d56700` recebeu status Vercel
**success**; `/api/health` confirmou esse mesmo commit em `main/production`,
banco `ok` e Z-API configurada, e `/teste-gratis` respondeu HTTP 200. A entrega
do código ainda exige novo teste humano; portanto a frente permanece
**PARCIAL**.

**06/12/2026 — correção da causa real em produção:** a observabilidade nova
mostrou `PGRST204` na etapa `criar_pendente` e nomeou a coluna ausente
`aceite_privacidade_em`. A consulta direta ao banco principal provou que a
0103 não estava aplicada (zero linhas para a coluna), e não apenas com cache
antigo. A migração idempotente completa foi aplicada no branch
`main PRODUCTION`, incluindo o reload do PostgREST; uma consulta posterior
confirmou as **25 colunas v2** de `demonstracoes_ayla`. Nenhum WhatsApp foi
disparado nesta validação operacional. O envio real continua aguardando a
repetição humana e, por isso, o estado segue **PARCIAL**.

**06/12/2026 — revalidação após snapshot do VPS:** o banco principal foi
auditado diretamente, sem confiar no Studio de Preview. A estrutura da 0103
estava completa: 25/25 colunas em `demonstracoes_ayla`, constraints e índices
esperados, seis colunas de mídia em `demonstracao_mensagens`,
`demonstracao_eventos` com RLS e bucket `demonstracao-audios` privado com
limite de 10 MB. Por isso a DDL não foi reaplicada. O cache do PostgREST foi
recarregado e a coluna `aceite_privacidade_em` passou a responder pela REST de
produção com HTTP 200. O snapshot de segurança foi criado às 00:39 e expira
em 07/12. Nenhum código ou WhatsApp foi enviado; a prova humana ponta a ponta
continua sendo o próximo gate.

**06/12/2026 — Bloco 2 visual publicado para aceite humano:** o commit
`dd4e60ebd6e39e3058734ab9cdd475ed435fe3d7` substituiu o cartão antigo da
entrada pela linguagem visual do protótipo aprovado: fundo creme com halos
roxo e amarelo, personagem Ayla, Fraunces e Plus Jakarta Sans, decisões em
telas separadas, progresso, retorno, chips e destaque amarelo no retrato
mínimo. Nome e WhatsApp agora aparecem em telas distintas; código e os três
passos de contexto preservam as mesmas APIs e regras do Bloco 1. Prova
técnica: **14 testes focais**, TypeScript, lint focal e `git diff --check`
passaram; o Webpack compilou e concluiu TypeScript, mas o build local completo
parou depois em `/ludico/kit-espera` por ausência das variáveis Supabase neste
checkout. A Vercel marcou o SHA como **success** e a rota pública respondeu
HTTP 200 contendo o novo título e a nova Ayla. O aceite visual e a jornada
humana completa ainda faltam; a pendência permanece **PARCIAL**.

**06/12/2026 — entrada da conversa corrigida em produção:** a seleção
visível de até três temas era uma herança indevida do onboarding e
contradizia o pacote aprovado da Demo. O commit
`0c56b3f38492c0f1d00db83354b296adcf7578e5` removeu a escolha de temas e a
lista prévia de problemas. Depois do código, a pessoa conta livremente o que
está pesando; o roteador identifica por trás as skills pertinentes, inclusive
em questões mistas, e só depois pede o retrato curto da criança. Prova técnica:
15 testes dirigidos, TypeScript, lint focal e `git diff --check` passaram; a
Vercel marcou o SHA como **success** e `/teste-gratis` respondeu HTTP 200. A
responsável confirmou visualmente que a mudança chegou, mas o percurso completo
com modelo real ainda está em teste humano; a pendência permanece **PARCIAL**.

**06/12/2026 — vínculo e pronomes publicados:** o retrato
deixou de pressupor que a pessoa descrita é filho(a) ou criança. Agora pergunta
o vínculo, nome ou apelido, idade (até 120 anos) e se a Ayla deve usar
`ela/dela` ou `ele/dele`. A fronteira fixa da Demo manda usar esses dados e,
antes deles, dizer apenas "a pessoa". A frase de aceite também deixou de
afirmar responsabilidade por uma criança. Prova: 16 testes dirigidos,
TypeScript, lint focal e `git diff --check` passaram; a Vercel marcou o commit
`ccaf9371` como **success**. A aceitação humana do novo retrato e da escolha de
pronomes ainda precisa ser confirmada.

**Critério:** demonstração completa com número de QA, segunda tentativa
bloqueada, Admin livre, resumo recebido, e passagem para cadastro sem teste.

---

### PEND-261
**Duas migrações de branches diferentes disputam o número 0098**
Bloco: **H · Governança** · Prioridade: **P1**
STATUS: **BLOQUEADO** · Aberta em: 2026-11-30

- **Problema:** `0098_ayla_turnos_v2.sql` (blob `7983694d77d6312bfad804ca57e345007cd14a48`,
  branches `codex/ayla-latencia-v2` e `codex/ayla-v2-integracao`) e
  `0098_demonstracao_publica_identidade.sql` (blob `16d4462082c63e4ba5714dad3e0753ec3983f034`,
  branch `codex/repasse-main-wip-20261130`) não estão em `main` `5a9bc579` e
  usam o mesmo número. Nenhuma das duas tem down no arquivo, além do
  comentário parcial da demonstração.
- **Bloqueio:** PEND-092 (backup com restore provado) e a renumeração contra
  todos os branches vivos. Em 30/11/2026 não havia `0102` em nenhum remote.
  `main` já tem `0101_demonstracao_ayla.sql`, que cria outras tabelas
  (`demonstracoes_ayla`, `demonstracao_mensagens`) e não substitui
  `demonstracoes_publicas`.
- **Não aplicar** nenhuma das duas com o número 0098. A reversão escrita, não
  executada, está em `docs/runbooks/rollback-publicacao-20261201.md`.
- **Critério de conclusão:** um número livre por migração, down revisado, e
  aplicação só depois da prova da PEND-092. Esta ficha não autoriza aplicar.

### PEND-262
**A branch de Admin importa Atribuição em arquivos que não estão no destino certo**
Bloco: **H · Governança** · Prioridade: **P1**
STATUS: **ARQUIVOS NO DESTINO · PREVIEW AINDA SEM PROVA** · Aberta em: 2026-11-30

- **Problema:** `codex/admin-trafego-previa-20261130` em `5e7965b1` importa
  `@/components/dashboard/atribuicao` em `apps/web/src/app/admin/aquisicao/page.tsx`
  e aponta `/dashboards/atribuicao` em `apps/web/src/app/(app)/dashboards/page.tsx`.
  Os arquivos nesse destino não estavam na branch. O repasse deixou de fora
  `apps/web/apps/web/src/components/dashboard/atribuicao.tsx` e
  `apps/web/apps/web/src/app/(app)/dashboards/atribuicao/page.tsx`
  (`EXCLUSOES.json`: cópia de caminho duplicado). Esse conteúdo não está no git.
- **Onde o destino certo existe:** `codex/dashboard-demo-20261201` em
  `613a2bf80126a5ca4e7f6cedff58398093091fb3` tem
  `apps/web/src/components/dashboard/atribuicao.tsx` e
  `apps/web/src/app/(app)/dashboards/atribuicao/page.tsx`. Não foi comparado
  com a cópia excluída, porque a cópia excluída não está no repositório.
- **30/11/2026, esta frente:** os dois arquivos foram lidos nessa branch e
  copiados para o caminho que o import já usa, sem o `apps/web/` repetido.
  O teste `apps/web/src/lib/analytics/atribuicao-pend262.test.tsx` renderiza
  o componente. `npx tsc --noEmit` e `npx next build --webpack` com os
  placeholders do CI passaram nesta branch. Isso não é Preview nem produção.
- **Critério de conclusão:** a branch de Admin typechecka com a página e o
  componente no caminho que o import já usa, e o teste estrutural passa.
  Falta o Preview desta branch servir `/dashboards/atribuicao`. Não baixar
  por teste local.

---

### PEND-263
**Preview da Vercel falha em commits fora de main e o log não foi lido**
Bloco: **H · Governança** · Prioridade: **P1**
STATUS: **PREVIEW READY · VALIDAÇÃO AUTENTICADA QA PENDENTE** · Aberta em: 2026-11-30

- **Problema:** o status do GitHub para `887a0c228c44a2636a2e6d084571b46cfbffa5db`
  está `failure`, contexto Vercel, com o texto para rodar
  `npx vercel inspect dpl_5RnJFJizCbRFYdytzaPgX2RujX4K --logs`.
  O status de `9f293507f981d11172841c95501ee4dd42c3bbf4` também é `failure`,
  deployment `dpl_BQHhQC6kKgKo9rAxnQAtGSU8AbwG`. Esta sessão não tem token da
  Vercel; o log não foi lido.
- **O que o repositório mostra:** `git diff 5a9bc579..887a0c22` não altera
  `vercel.json`, `next.config.ts`, `package.json` nem o `next/font` de
  `apps/web/src/app/layout.tsx`. O build local desta branch, que contém o
  gate 0 e a Atribuição, passou com os placeholders do CI
  (`npx next build --webpack`, exit 0). A ausência dos arquivos de Atribuição
  quebraria o build da branch de Admin; não explica o failure de `887a0c22`,
  que não importa esses arquivos.
- **30/11/2026, esta branch:** o commit `0f01d258` também ficou `failure`.
  O status passou de "Vercel is deploying your app" (12:25:07Z) para
  failure às 12:25:41Z, deployment `dpl_EkCWmTEvpRWDUgyRRKkEkm5xxoSp`.
  Cerca de 34 segundos. O `next build --webpack` local, com os
  placeholders do CI, levou mais de um minuto e saiu 0. O intervalo curto
  não prova a causa; mostra que o painel encerrou antes de um build
  webpack completo como o daqui.
- **Causa, 30/11/2026:** não era configuração do painel. `conferirAcessoAoPlano`
  em `apps/web/src/lib/plano-v51/acesso.ts` lançava durante o prerender
  quando `VERCEL_ENV=preview`. O commit `3bae8abe` chama `connection()`
  antes desse `throw`, e `4b5aa4e5` está em `integration/publicacao-20261201`
  (PR #176). O log da Vercel desta sessão continua não lido.
- **Esta branch** foi rebaseada em `4b5aa4e5`. O Preview Ready dela é a
  prova que falta. Não promover a produção daqui.

**Conferência Codex 30/11/2026:** a branch remota Admin9ee2d0d4 já contém4b5aa4e5. PreviewBddYGAkWVw6qEGmAdKtu3YVRp62f ficouReady às09h50BRT; não repetirrebase. A configuraçãoQA estava vinculada só a codex/dashboard-demo-20261201; buildReady não comprovava isolamento do Admin. Karina autorizou vincular as três variáveisQA somente à branch cursor/admin-publicacao-20261201-e6dc no Preview. Aplicação e teste autenticado ainda pendentes neste registro.

**Atualização Codex 30/11/2026:** as três vinculações QA foram criadas só no Preview da branch Admin, preservando Production e os vínculos de outras branches. Deployment `KfLK85e1XJNMVQUd1ox2rxRkwqwi` (`9a146a77`) ficou Ready, com o projeto QA `bufljbmabfknzynvgoti` no bundle público. A autenticação revelou falha na transferência inicial das chaves; as duas chaves foram corrigidas na interface, sem valores em saídas ou arquivos. Redeploy e autenticação após essa correção ainda pendentes. Em paralelo, os PRs #173/#177 avançaram a integração para `b1007e57` e main para `3abbf5b9`, contendo o mesmo patch; nenhuma ação de produção foi executada por esta validação. Não fechar a ficha por build ou vínculo de variável.


### PEND-264

**Validar em uso real a Ayla por tema e o registro revisado no Perfil**

Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **EM PRODUÇÃO · VALIDAÇÃO HUMANA PENDENTE** · Aberta em: 2026-12-01

- **12/12/2026, correção do histórico indistinguível publicada:** a validação
  humana mostrou que as
  conversas anteriores de Comunicação exibiam apenas o título fixo `Ayla ·
  Comunicação` e a data. A candidata local usa a primeira fala da família
  como assunto curto, inclusive retroativamente, e mostra `Ainda sem assunto`
  quando a conversa não teve fala; faz isso sem modelo, escrita ou alteração
  do histórico. A mesma revisão remove `Isso fez sentido?` da conversa
  recém-aberta: a checagem agora exige ao menos uma mensagem da família.
  Prova local: 42 testes dirigidos, TypeScript, lint focal e build Next
  16.2.5/Webpack das 117 páginas passaram. O commit
  `5d5e30a5ec14abbbe9dd34b2f48718d4f24e192b` recebeu Vercel `success`; o
  health serviu o SHA completo em `main`, ambiente `production`, com banco
  saudável. Falta a nova validação visual da Karina; **veredito deste recorte:
  PASSOU COM RESSALVAS**.

- **12/12/2026, nova conversa em todos os temas publicada:** a
  tela `/ayla-por-tema` deixou de procurar uma conversa aberta para decidir o
  clique. Os 12 cards agora são um único botão e sempre chamam a action que
  insere uma conversa nova; nenhuma conversa ou memória anterior é apagada.
  Dentro da conversa temática, `Conversas anteriores` lista apenas registros
  da mesma `family_account_id`, `membro_atipico_id` e chave de tema, e `O que a
  Ayla sabe sobre [criança]` abre o Perfil/retrato já existente. O resumo da
  memória passou a bullets e suprime somente repetição visual idêntica; os
  dados originais e as actions de atualização foram preservados. O Perfil
  Essencial virou convite opcional e deixou de bloquear os cards. Prova local:
  38 testes dirigidos passaram, incluindo todos os 12 temas; TypeScript e lint
  focal passaram; build Next 16.2.5/Webpack gerou as 117 páginas. O commit
  `d86c5768d87a7d50f8f4720e3fdbacb964d24116` recebeu Vercel `success`; o
  health serviu o SHA completo em `main`, ambiente `production`, com banco
  saudável. Não houve escrita de conversa ou Perfil durante a validação.
  Ainda faltam o aceite humano da Karina e a conferência responsiva autenticada;
  **veredito deste recorte: PASSOU COM RESSALVAS**.

- **07/12/2026, apresentação compartilhada da Demo e dos Especialistas:** o
  portão v5, a normalização mecânica e `RespostaMarkdown` agora tratam fala em
  negrito partida entre parágrafos, marcador vazio ou órfão, `\\n` literal e
  marcações equivalentes. Como a conversa temática já usa o mesmo portão e o
  mesmo renderizador, a correção vale para Ayla por Tema sem copiar entrada,
  Perfil ou fechamento da Demo. A bancada Admin dos Especialistas também usa
  esse componente. O commit `d3faa7d51c0d0a4dcf5b771d06fa171cab130d39`
  está em produção; 988 testes do bloco passaram. Falta a leitura humana de uma
  resposta temática gerada pelo modelo em produção, sem contaminar Perfil
  real. **Veredito deste recorte: PASSOU COM RESSALVAS.**

- **07/12/2026, segurança compartilhada sem copiar a jornada da Demo:** o
  detector comum da Web passou a reconhecer engasgo e convulsão atuais, além
  dos sinais graves já cobertos, e preserva negações e relatos passados. Essa
  rede vale também para os Especialistas. O encerramento persistido, a recusa
  de resumo e o botão de reinício são particulares da Demo pública/Admin e não
  foram transplantados para Temas: a experiência autenticada mantém Perfil,
  skill fixa, interesses, memória, microfone e continuidade. Os commits
  `868fefd98fd34397d3d8cf5a7095fe1d03797796` e
  `ff0ed552a69f80ad4664198d8b07f51376d03937` estão em produção. A prova
  dirigida aprovou cenários atuais, passados e negados; ainda falta o aceite
  humano autenticado dos Especialistas, sem contaminar Perfil real. **Veredito
  deste recorte: PASSOU COM RESSALVAS.**

- **06/12/2026, robustez compartilhada com particularidades preservadas:** os
  Especialistas passaram a usar a mesma tentativa curta de provedor e o mesmo
  portão de recuperação editorial da Demo, sem copiar a jornada pública. Em
  Temas, pergunta sem respostas guiadas recebe portas temáticas reais; Perfil,
  skill fixa, interesses, memória, microfone e registro continuam exclusivos
  da experiência autenticada. Na Demo, que não cria Perfil, a última proteção
  apenas mantém a conversa aberta com escolhas guiadas. A bancada sintética de
  produção usou Paula/Lia fictícias em Comunicação: leu comunicação,
  compreensão e interesse do contexto sintético, recuperou a skill correta,
  entregou brincadeira completa e mostrou portas temáticas, sem escrita de
  conversa, Perfil ou aprendizado. O mesmo conjunto funcional foi publicado
  nos commits `eb6374900428ef5d4929091b640ccc62c6d90307` e
  `03e00d50196eda2b1730d243a4e7d69aa0920b8a`; o último SHA foi servido em
  produção. O WhatsApp não foi alcançado por esta mudança. **Veredito:
  PASSOU COM RESSALVAS** — a recuperação e uma conversa temática sintética
  passaram em produção; continuam pendentes o corpus comparativo de 40
  conversas e o aceite humano autenticado sem contaminar Perfil real.

- **06/12/2026, bancada sintética em produção:** o commit
  `9b117c6346438d7c4fa0cc24b81558a911623173` criou
  `/admin/especialistas-teste`, sem conta de família e sem escrita de conversa,
  Perfil, aprendizado ou integração externa. A rota da família e a bancada
  agora chamam o mesmo `gerarRespostaTematicaV5`: não há uma cópia do motor no
  Admin. A prova em produção usou Paula/Lia, ambas fictícias, no especialista
  de Comunicação. A resposta reenquadrou “ela consegue falar, então não
  responde porque não quer” antes da técnica, utilizou forma de comunicação,
  compreensão e interesse do contexto sintético, entregou brincadeira com
  título/objetivo/regras/falas e exibiu as nove portas v5 em botões. Os dois
  healths serviram o SHA exato com banco saudável. Prova local: 22/22 testes
  focais; regressão ampla com 5.107 aprovações, sete ignorados e somente a
  falha já registrada na PEND-267; TypeScript e lint passaram; build compilou
  e concluiu TypeScript, parando no pré-render somente porque o worktree não
  tem as variáveis do Supabase. Isto remove a ressalva técnica do bloco 1 e
  permite os próximos contrastes sintéticos, mas não substitui a validação
  humana da experiência pela Karina. **Veredito da bancada: PASSOU COM
  RESSALVAS.**

- **06/12/2026, unificação v5 iniciada — bloco 1:** a auditoria confirmou que
  Demo e Especialistas compartilhavam o contrato de voz, mas não o portão que
  rejeita e regenera desvios. O portão editorial agora mora em
  `lib/conducao/qualidade-v5.ts` e é consumido pelas duas superfícies. Nos
  Especialistas ele rejeita absolvição automática, escala numérica, marcação
  quebrada e pergunta sem pelo menos duas respostas guiadas; preserva o
  microfone real da Web e não alcança o WhatsApp. O commit funcional
  `d8bbd59160175fb324084023c74abf2a2ce49f85` foi servido pelos dois healths
  em `main`, `production`, com banco saudável. Prova local: 160 testes focais;
  regressão com 5.101 aprovações, sete ignorados e somente a falha anterior da
  PEND-267; TypeScript e lint passaram; o build compilou e concluiu TypeScript,
  parando no pré-render apenas pela ausência das variáveis do Supabase neste
  worktree. A prova humana da saída ainda não foi feita: a conta autenticada
  disponível contém o Perfil real de Manu, e o protocolo proíbe contaminá-lo
  com cenário fictício. A bancada Admin existente usa o caminho Oficial da
  Ayla e contexto real, não o caminho exato dos Especialistas. Antes dos
  próximos blocos, criar uma bancada sintética, somente leitura e sem extração
  de aprendizado para testar o motor temático real. **Veredito do bloco 1:
  PASSOU COM RESSALVAS — código em produção; saída real temática ainda sem
  prova segura.**

- **06/12/2026, profundidade publicada:** os Especialistas fixavam a
  skill correta, mas fora do piloto 4A escolhiam sempre as mesmas boas práticas
  de maior peso; o relato atual não participava do ranking. Além disso,
  `CRENÇA A DESFAZER` chegava ao modelo apenas como bastidor e o contrato não
  obrigava trabalhar primeiro uma crença que a mãe dissesse explicitamente.
  A candidata local passa o relato somente aos Especialistas para ordenar BPs
  **ativas**, sem ligar Perfil/Base 2/rascunhos e sem alcançar o WhatsApp; exige
  mecanismo específico, estratégia da skill, crença explícita antes da técnica,
  brincadeira recuperada e hierarquia visual. O export somente leitura de
  26/11, com 372 BPs ativas, comprovou atividades e crenças em todos os 12
  temas expostos. `meu_bem_estar` tinha zero BP vinculada e não foi exposto
  artificialmente como 13º tema; a lacuna virou PEND-268. Prova: 11 arquivos e
  158 testes dirigidos, TypeScript e lint focal sem erros passaram. A regressão
  completa teve 5.043 aprovações e duas falhas: o oráculo antigo de tokens foi
  atualizado para a soma correta das regenerações e passou no reteste; a única
  dívida restante é a divergência Oficial × Legacy já registrada na PEND-267
  e fora deste escopo. O build local encontrou `EPERM` no diretório gerado e
  DNS indisponível para Google Fonts; o build real da Vercel concluiu com
  `success`. O commit `3483cbbb39dbf2e3ca9ffda61d9a16b89db7c8ed` é servido
  pelos dois healths em `main`, `production`, com banco saudável. Saída real do
  modelo e reteste humano de Rotina, Emocional, Sensorial e Sono ainda faltam.

- **Publicado:** commit `98c4501a`, Vercel `success` em 01/12/2026; a rota
  `/ayla-por-tema` respondeu HTTP 200 em produção.
- **O que já foi provado:** build Next.js com `--webpack` passou; typecheck
  passou; 4 testes do catálogo, aliases, falha fechada e contrato de linguagem
  passaram. Cada conversa temática fixa a própria skill e o perfil ativo.
- **O que falta provar:** com uma família de teste, abrir os 12 temas, conferir
  o formato da referência em pelo menos uma conversa completa (incluindo
  crenças, o que evitar, brincadeira e escolhas progressivas), trocar de perfil
  e confirmar que a conversa não cruza entre crianças, e revisar/confirmar uma
  descoberta no fluxo existente de “Guardar no Kolo Vivo”. Não usar família
  real nem concluir só porque a resposta textual parece correta.
- **02/12/2026, ampliação publicada:** o commit `6b18e4a6` acrescentou
  situações comuns por tema e faixa etária com seleção múltipla e prioridade,
  duas checagens leves (“fez sentido?” e “cabe na rotina?”) e microfone com
  transcrição revisável antes do envio. O áudio não é persistido. O catálogo
  tem 8 testes passando; typecheck, lint dos arquivos alterados e build Next
  com os placeholders do CI passaram. A Vercel marcou o deploy como `success`
  em 02/12/2026 e os healths de `app.kolofamilia.com.br` e do domínio Vercel
  serviram esse SHA em `main`, com banco e OpenAI disponíveis. Ainda falta a
  prova humana autenticada da seleção, das checagens e da permissão/transcrição
  do microfone em navegador real; por isso o status continua pendente.
- **02/12/2026, próxima missão desenhada:** qualidade, avaliações estruturadas
  no Admin e latência Web foram consolidadas em
  [missão com 11 gates](MISSAO-ESPECIALISTAS-QUALIDADE-FEEDBACK-LATENCIA-2026-12-02.md).
  A Demo fica bloqueada até os Gates 0–9 passarem e Produto liberar o Gate 10.
  Em 02/12 Produto aprovou executar antes deles a frente prioritária P.
- **02/12/2026, frente P publicada:** a conversa de Aprendizado sobre
  Manu comprovou repetição depois das checagens positivas, desaparecimento
  temporário da resposta no handoff e pouco destaque das próximas portas. A
  candidata passa a registrar checagens em metadata sem chamar a IA quando a
  resposta é positiva, espera crescimento de mensagens `assistant` no handoff,
  destaca as próximas portas e remove dos Especialistas o botão manual de
  guardar. Fatos explicitamente afirmados pela família passam pelo extrator
  estrito e são incorporados fora do caminho crítico; hipótese, exemplo e
  leitura da Ayla ficam fora. Situações marcadas nos chips entram diretamente
  no domínio do tema, sem depender do modelo; a prioridade só orienta a
  conversa. Testes focais: 18 aprovados; typecheck, lint focal
  e build Webpack com os placeholders do CI passaram. O commit `2b112387`
  recebeu Vercel `success`; `app.kolofamilia.com.br/api/health` serviu o SHA
  completo em `main`, ambiente `production`, com banco saudável. Ainda falta
  a prova humana da sequência da Manu e da incorporação no Perfil; o status
  permanece pendente.
- **02/12/2026, frente P2 candidata:** a primeira entrada passa a coletar, uma
  vez por criança, comunicação, compreensão, entrada na interação e interesses;
  cada etapa confirmada grava imediatamente e a retomada abre na primeira
  lacuna. Nas visitas seguintes, cada card oferece `Retrato deste tema` para
  consultar e atualizar o Perfil. A interface inicial mostra seis situações e
  `Mostrar mais`; o aprofundamento, o progresso e as ações principais receberam
  o amarelo Kolo. Em performance, cliques estruturados deixam de chamar o
  classificador de intenção, catálogo e jornada começam juntos e cada resposta
  registra a decomposição de preparação, contexto, classificador, geração,
  persistência e tempo até exibir. Texto livre e inspeção de segurança foram
  preservados. Prova local: 28 testes focais e regressão completa com 4.914
  aprovações e sete testes ignorados; TypeScript, lint focal sem erros e build
  Webpack das 112 páginas passaram. O commit funcional `71cb1925` foi publicado
  em `main`; o health de produção serviu o SHA completo, ambiente `production`,
  com banco saudável. Smoke autenticado, teste mobile e medida real
  antes/depois ainda estão pendentes; não declarar ganho global de latência
  antes dessa amostra.
- **02/12/2026, hotfix de interesses publicado:** o Perfil Essencial exibia
  12 categorias de interesse, mas a action reutilizava o limite de oito das
  perguntas anteriores. Marcar mais de oito fazia a etapa final falhar e
  expunha o erro técnico do Zod. A validação de interesses agora aceita as 12
  opções exibidas e erros de entrada recebem mensagem humana. As etapas
  anteriores permanecem salvas porque cada uma grava ao ser confirmada. Prova
  local: 16 testes focais, TypeScript e lint focal passaram; o build Next
  16.2.5 com Webpack gerou as 112 páginas. O commit `21f76d50` foi publicado
  em `main`; o health serviu o SHA completo em `production`, com banco
  saudável. A repetição autenticada do caso da Manu ainda é necessária antes
  de considerar o defeito fechado.
- **03/12/2026, voz e formato v5 publicados:** os Especialistas deixam
  de reduzir a entrega apenas porque a pessoa está cansada e passam a expor
  nove portas na primeira orientação útil. Cada porta entrega um bloco rico;
  `Quero tudo` entrega no turno atual uma página completa, com limite de saída
  ampliado somente nesse pedido explícito. Parser e interface aceitam as nove
  portas. A mudança é deliberadamente restrita a Especialistas e Demo; um teste
  estrutural impede a importação na Ayla do WhatsApp antes do aceite humano.
  Prova: 87 testes dirigidos em 11 arquivos, TypeScript, lint focal e build
  Next/Webpack com 114 páginas passaram. A regressão global aprovou 5.019
  testes, ignorou sete e revelou uma falha anterior, registrada na PEND-267
  sem alterar o WhatsApp. O commit `76061353` recebeu Vercel `success`; o
  health serviu o SHA completo em `main`, ambiente `production`, com banco
  saudável. A conversa humana de aceite ainda falta; não dar baixa.
- **03/12/2026, teste humano reprovou a voz publicada e iniciou correção em
  Preview:** os testes anteriores comprovavam presença de instruções, mas não
  a experiência gerada. A candidata passa a garantir pela interface as nove
  portas da primeira orientação e as três respostas de validação de crenças,
  preservando pergunta factual sem menu. O handoff reconcilia a mensagem
  otimista também pelo crescimento das mensagens da família, evitando a bolha
  duplicada enquanto a resposta está sendo preparada. A explicação pelo
  cérebro da criança continua permitida de forma breve e sustentada pela
  skill. Sem deploy de produção e sem mudança no WhatsApp; falta conversa real
  em Preview, evidência visual e aceite humano.
- **Critério de conclusão:** evidência autenticada de skill e perfil corretos,
  resposta no formato aprovado, checagem sem repetição, handoff sem sumir e
  incorporação proativa de fato confirmado sem gravar hipótese da Ayla.

**02/12/2026 — protótipo interno iniciado:** a rota Admin
`/admin/jornada-temas` permite testar com duas famílias fictícias a passagem de
prioridades do onboarding para experimento, resultado, conquista confirmada e
memória entre temas. O estado existe somente na tela; não chama IA, banco,
Perfil, WhatsApp ou família real. O protótipo deixa explícito que a progressão
organiza apenas a Web e que a Ayla aprofunda qualquer tema imediatamente. Isso
não altera o comportamento em produção das famílias nem fecha esta ficha.
Prova local: 7 testes focais, TypeScript, lint focal, índice e `diff --check`
passaram. O commit `b81d2c5e17030f845d39eb10a71e124f17ba4ff1`
foi publicado em `main`: Vercel marcou `success` e o health de produção serviu
exatamente esse SHA, ambiente `production`, com banco saudável, em 02/12/2026.
O aceite humano de Karina ainda falta; por isso o protótipo não autoriza
persistência, liberação progressiva ou uso com família real.

---

### PEND-265

**Teste do menu familiar ainda exige cinco portas depois da inclusão da Ayla por tema**

- **Categoria:** Qualidade · **Prioridade:** P2 · **Estado:** CONCLUÍDA.
- **Origem:** regressão completa da candidata da Rotina Visual em 02/12/2026,
  já sobre `origin/main` em `eb41a147`.
- **Evidência:** `apps/web/src/app/(app)/sidebar.tsx` inclui a sexta entrada
  “Ayla por tema”, mas `apps/web/src/app/(app)/navegacao-familia.test.tsx`
  continua exigindo exatamente cinco links. A suíte teve 4.921 aprovações,
  sete testes ignorados e somente essas duas falhas, uma para cada valor de
  `temPlanos`.
- **Limite desta frente:** não foi corrigida porque pertence à entrega da Ayla
  por tema, não à Rotina Visual. A decisão posterior de ocultar o Plano levou o
  menu legitimamente a cinco entradas; o oráculo agora exige Home, Perfil,
  Ayla por tema, Evolução e Lúdico, e proíbe Plano. Os controles focados
  passaram e a regressão completa fechou com 4.930 aprovações, sete ignorados e
  nenhuma falha. O SHA `2c1e5c70` foi servido pelo health em produção e o
  smoke autenticado confirmou as cinco portas sem Plano.
- **Critério de conclusão:** decidir se “Ayla por tema” integra a navegação
  principal definitiva e atualizar implementação e oráculo em conjunto; a
  suíte completa deve terminar sem essas duas falhas.

---

### PEND-266

**Ampliar o monitor do WhatsApp em relatórios diário, semanal e mensal**

Bloco: **G · Operação e métricas** · Prioridade: **P1**
STATUS: **PARCIAL — R08/R10 PROVADOS EM PRODUÇÃO; SEMANAL E MENSAL PENDENTES** · Aberta em: 2026-12-02

- **O que já existe em produção:** `runHealthcheck()` em
  `app/api/ayla/cron/route.ts` roda no monitor das 8h e envia ao destinatário
  de `ADMIN_MONITOR_WHATSAPP` a conexão Z-API/Ayla, cadastros de
  ontem/semana/mês e preços vigentes. A usuária confirmou que recebe essa
  mensagem no WhatsApp.
- **O que não existe:** varredura qualitativa das conversas, distribuição e
  cobertura das avaliações, novos pagantes deduplicados, assinaturas ativas
  com 8+ dias, cancelamento/reembolso/chargeback, retenção e comparativos
  semanais/mensais no WhatsApp.
- **Decisão:** o relatório deve chegar ao mesmo destinatário operacional via
  `ADMIN_MONITOR_WHATSAPP`, nunca por telefone novo fixado no código. Diário,
  semanal e mensal devem compartilhar consultas e não gerar três mensagens
  repetidas no mesmo horário.
- **Proteções obrigatórias:** somente leitura; sem nomes, telefones, e-mails,
  falas identificáveis ou dados de crianças; erro é `ERRO` e ausência é
  `SEM RASTRO`; reserva/idempotência por período e destinatário; confirmação
  do provedor; retry seguro; custo próprio; Preview com dados fictícios; nenhum
  WhatsApp real em QA.
- **Estado das automações Codex:** as três automações inicialmente criadas para
  entregar no chat foram pausadas ao confirmar que o canal desejado é o
  WhatsApp. Elas não provam nem substituem a integração de produção.
- **Critério de conclusão:** exemplo aprovado no Preview, consultas e cobertura
  auditadas, disparos diário/semanal/mensal idempotentes, produção servindo o
  SHA, uma entrega real confirmada pelo provedor e aceite humano da destinatária.

**03/12/2026 — causa do terceiro dia sem R10 e candidata local:** o relatório
das 10h nunca havia sido implementado nem agendado. `apps/web/vercel.json`
possuía somente o healthcheck das 08h (`0 11 * * *`) e o dispatcher não tinha
tipo de relatório; portanto não houve chamada à Z-API nem erro de envio do R10
nos três dias. A candidata cria o cron diário `0 13 * * *`, coleta a janela de
24h, combina saúde, conversas, avaliações, pagamentos e operação, e envia ao
mesmo `ADMIN_MONITOR_WHATSAPP` apenas códigos e agregados. A reserva diária usa
UUID determinístico em `eventos_app`; corrida cai na chave primária, falha
ambígua não duplica e a resposta do provedor é registrada sem id em claro.
Contas internas/QA são excluídas; reembolso e chargeback ficam explicitamente
`PARCIAL`. Há uma tela Admin para o smoke real anonimizado. Contrato e portões:
[Relatório operacional R10](specs/relatorio-operacional-whatsapp.md). Diário
ainda precisa de publicação e teste no aparelho; semanal e mensal continuam
fora desta candidata e mantêm a pendência aberta.

**09/12/2026 — R08/R10 publicados e entrega confirmada no aparelho:** a
investigação encontrou quatro causas independentes. O destino
`ADMIN_MONITOR_WHATSAPP` não existia em Production; o valor aceito não era
normalizado para E.164; a instância da Z-API estava desconectada desde
08/12/2026 04:24; e o painel chamava HTTP 200 + `messageId` de sucesso mesmo
quando a própria consulta de saúde dizia `connected=false`. O SHA `210b6c2e`
publicou os dois crons com segunda tentativa idempotente e observabilidade. O
SHA `7c0adc2a` passou a normalizar o destino, expor um código operacional seguro
para a desconexão e impedir `send-text`/falso aceite quando a sessão não está
conectada. A instância foi reconectada em 09/12/2026 15:42 BRT; o painel da
aplicação passou a mostrar `Z-API: conectada`; Karina confirmou no aparelho o
recebimento dos testes de 8h e 10h. Testes focados: 16 aprovados; TypeScript,
lint focal e `git diff --check` aprovados. A pendência permanece PARCIAL porque
os disparos semanal e mensal ainda não existem.

**10/12/2026 — leitura humana preparada localmente:** Karina recebeu o R10 em
produção e não conseguiu interpretar os códigos (`S01`, `C01`, `P01`, `O02`).
A investigação confirmou que “Cadastros” do R08 era `family_accounts.created_at`:
contas criadas na Kolo Família, não Demo, WhatsApp ou assinatura. A candidata
local remove os códigos da mensagem, nomeia cada canal, escreve zeros como
“ninguém/nenhuma”, informa limites de cobertura, acrescenta demonstrações
iniciadas/concluídas, pessoas com pagamento confirmado e valor recebido
registrado, e termina com atenção + resumo do dia. Primeiro contato pelo
WhatsApp continua explicitamente “não separado pelo sistema”; conclusão só é
afirmada para a Demo. Horário, destino, Z-API, reserva e idempotência não foram
alterados. **16 testes focados e lint focal passaram; nenhum WhatsApp real foi
enviado.** Publicação e aceite no aparelho ainda pendentes; semanal e mensal
permanecem fora desta fatia.

**10/12/2026 — risco de Trial e estágio do pagamento preparados localmente:**
o R10 ganhou um bloco fixo que confirma a política definitiva sem Trial, exige
Black Friday encerrada, conta novos `trialing` em 24h e prazos futuros e marca
qualquer divergência como `🚨 RISCO`. O mesmo relatório separa login de
pagamento, mostra onde cada login parou e acusa onboarding, boas-vindas ou
resposta da Ayla antes do pagamento. A demonstração é descrita como jornada
pública de 20 minutos, nunca como Trial. Publicação, migração 0105 e aceite do
novo texto no aparelho ainda pendentes; semanal e mensal continuam fora desta
fatia. Validação local: build, TypeScript, lint focal e `git diff --check`
verdes; 5.159 testes globais aprovados, com somente a PEND-267 conhecida e duas
falhas de infraestrutura do worktree Windows fora desta frente.

**25/12/2026 — R10 denuncia travas e conta 17 alertas sem explicar:** o
health de produção mostrou Black Friday `pausada` no SHA `ff820188`. A
candidata local passa a nomear o estado lido, agrupar os `warn` por tipo e
deixar de contar pulso/inbound sem cadastro como alerta. Semanal e mensal
continuam fora. Ver PEND-269 e PEND-270.


---

### PEND-267

**Contrato comum de orientação existe no Legacy do WhatsApp, mas não no caminho Oficial**

Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PENDENTE — REGRESSÃO GLOBAL MORDE; CORREÇÃO BLOQUEADA PELO ESCOPO ATUAL** · Aberta em: 2026-12-03

- **Achado:** a regressão `oficial-x-legacy.test.ts` acusa
  `@/lib/conducao/contrato-orientacao` como módulo de decisão novo presente em
  `responder.ts` (Legacy) e ausente de `experimental.ts` (Oficial). Os três
  arquivos estão sem diff nesta missão; portanto o achado é anterior à v5.
- **Prova:** a regressão completa terminou com 5.019 testes aprovados, sete
  ignorados e uma falha, exatamente no oráculo que proíbe decisão nova somente
  no Legacy. Os 87 testes dirigidos da v5, TypeScript, lint focal e build
  Next/Webpack passaram.
- **Reprova atual em 09/12/2026:** no SHA de produção `0d486993`,
  `responder.ts` importa `@/lib/conducao/contrato-orientacao`, enquanto
  `experimental.ts` não importa esse contrato. A suíte desta frente repetiu a
  mesma falha, com 5.152 testes aprovados, sete ignorados e uma falha. O diff da
  frente altera em `experimental.ts` somente a função que desliga o pós-Trial;
  não toca imports nem o contrato. A divergência segue, portanto, confirmada e
  não foi causada pela blindagem de acesso.
- **Por que não foi corrigido agora:** Produto determinou que a Ayla do
  WhatsApp só muda depois do aceite da v5 em Temas e Demo. Ligar o contrato no
  caminho Oficial nesta missão ampliaria o alcance sem autorização; colocar o
  módulo na lista de dívida conhecida apenas esconderia a regressão.
- **Critério de conclusão:** na missão futura da Ayla, decidir uma fonte única
  de orientação para Oficial e Legacy, provar o comportamento no WhatsApp pelo
  protocolo de teste real e fazer a regressão completa passar sem ampliar a
  lista `SO_NO_LEGACY_CONHECIDO`.

### PEND-268

**Meu bem-estar existe como skill, mas não possui repertório curado para virar Especialista por tema**

Bloco: **B · Ayla** · Prioridade: **P1**
STATUS: **PENDENTE — NÃO EXPOR UM ESPECIALISTA GENÉRICO** · Aberta em: 2026-12-06

- **Achado:** o export somente leitura
  `boas-praticas-ayla-ativas-2026-11-26.json`, com 372 BPs ativas, tem zero
  registro cujo `skills_relacionadas` contenha `meu_bem_estar`. As outras 12
  skills expostas na Ayla por tema têm entre 27 e 76 BPs cada; todas possuem
  material de crenças e atividades. A ficha anterior do acervo já citava
  `meu_bem_estar` entre as lacunas; a nova contagem confirmou que o problema
  continua no último export disponível.
- **Por que importa:** o template curto da skill descreve objetivo, tom, escopo
  e limites, mas não substitui repertório. Criar o cartão agora produziria o
  mesmo conselho genérico que esta missão está removendo e não permitiria
  sustentar crenças, apoio concreto e atividades sem invenção.
- **Decisão conservadora:** a Ayla por tema continua com 12 temas. `Respiro da
  Mãe` permanece uma porta opcional da Demo/Temas e não finge ser a skill
  completa. O WhatsApp não foi alterado.
- **Critério de conclusão:** curar e aprovar repertório próprio de bem-estar do
  adulto (incluindo crenças, pedidos de ajuda, apoio concreto e atividades
  adequadas ao cuidador), publicar com rastreabilidade, provar recuperação por
  relato e faixa aplicável e validar uma conversa humana antes de expor o 13º
  cartão.

### PEND-269

**Migração 0105 não aplicada: health mostra Black Friday pausada e o R10 denuncia as travas**

Bloco: **G · Comercial** · Prioridade: **P0**
STATUS: **MEDIDA EM PRODUÇÃO — APLICAÇÃO DA 0105 PENDENTE** · Aberta em: 2026-12-25

- **O que o R10 confere:** `configuracao_geral.politica_trial = encerrado_definitivo_v1`
  e `configuracao_geral.black_friday_2026_estado = encerrada`. Qualquer outro
  valor vira `🚨 RISCO`.
- **Prova de 25/12/2026, somente leitura:** `GET /api/health` em produção
  serviu `ff820188` (`main`) e `black_friday_2026.estado = "pausada"`. A
  janela pública já está fechada (`janela_publica_aberta: false`). `pausada`
  é o estado gravado pela 0104 em 09/12/2026.
- **O que já está protegido no código da `main`:** `jornadaSemTrial()` sempre
  devolve verdadeiro; `assinaturaLiberada` recusa qualquer `trialing`; a
  demonstração de 20 minutos não cria login nem Trial; o PR #188 foi mergeado
  em 10/12/2026 com a migração 0105 no repositório.
- **O que falta:** aplicar `supabase/migrations/0105_sem_trial_definitivo.sql`
  no banco de produção, com backup, e recarregar o schema do PostgREST. Esta
  missão não aplicou a migração.
- **Prova depois de aplicar, somente leitura:**
  `select chave, valor from public.configuracao_geral where chave in ('politica_trial', 'black_friday_2026_estado');`
  deve devolver `encerrado_definitivo_v1` e `encerrada`. O health novo deve
  mostrar `travas_sem_trial.confirmadas = true`. O R10 seguinte deve dizer
  que as portas estão fechadas.
- **CRITÉRIO DE BAIXA:** SHA publicado, health com as duas chaves confirmadas
  e um R10 real sem o risco das travas. Não dar baixa só porque o SQL existe
  no repositório.

### PEND-270

**Relatório das 10h conta warns sem dizer o tipo e infla alertas com registros de rastro**

Bloco: **G · Operação e métricas** · Prioridade: **P1**
STATUS: **IMPLEMENTADA LOCALMENTE — PUBLICAÇÃO E PRÓXIMO R10 PENDENTES** · Aberta em: 2026-12-25

- **Como o número nasce:** `coletarOperacao` conta todo `eventos_app.severity = warn`
  das últimas 24 horas e o texto só dizia `"N alerta(s) operacionais"`.
- **Por que sobe com movimento zerado:** `warn` é o piso que `logEvent`
  persiste. Vários fluxos gravavam `warn` só para não perder o rastro:
  `reconciliacao_pulso` (1 por 20h, mesmo sem família ativa),
  `ayla_inbound_desconhecido` (cada mensagem de número sem cadastro) e
  `ayla_desconhecido_respondido` (trava do convite único). Crons, OTP,
  demonstração e reconciliação também geram `warn` sem novo login.
- **O que esta missão não conseguiu ler:** a lista exata dos 17 eventos de
  24–25/12. Não havia credencial de banco neste ambiente. A causa da
  contagem opaca e do ruído de persistência está no código.
- **Correção local:** o R10 agrupa alertas por tipo, sem payload; pulso e
  inbound sem cadastro passam a `info` + `persistir` e aparecem como
  registro, não como falha. Eventos antigos desses três tipos ainda `warn`
  também saem da contagem de alertas.
- **CRITÉRIO DE BAIXA:** SHA publicado e um R10 real com o detalhamento por
  tipo, sem dado pessoal. Sem isso a ficha permanece PARCIAL/IMPLEMENTADA.

**Proximo ID livre: PEND-271. *(PEND-260 está reivindicada em `codex/dashboard-demo-20261201` — criança acompanhada fora do onboarding; não reutilizar. PEND-254 e PEND-255 estão reivindicadas no PR #165, ainda não mergeado; PEND-232 a PEND-243 estão reivindicadas em outras frentes; PEND-244 registra a ausência de autorização por cargo no Admin; PEND-245 e PEND-246 pertencem à remediação Black Friday; PEND-225, PEND-226 e PEND-228 estão reivindicadas no worktree `ayla-conversa-valor`; PEND-227 foi incorporada nesta frente; PEND-209 a PEND-211 já estão reivindicadas por outra frente; 024 e 025 reservadas por frentes ainda nao publicadas; PEND-202 reivindicada em commit e ainda sem ficha; 0076 e numero de MIGRACAO reservado — ver PEND-121.)***

> Conferir contra `origin/main`, não contra o seu branch. Dois branches podem
> reivindicar o mesmo número — o conflito de merge nesta linha é o alarme.
> Se colidir, renumera a mais nova: o ID só vira referência estável depois do
> merge. (Este repositório já queimou números de migração assim.)
