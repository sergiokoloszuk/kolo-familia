# LEVANTAMENTO LOCAL — COMPLEMENTO DA AUDITORIA DE INFRA
## Kolo Família — repositório local

**Data do levantamento:** 12/09/2026
**Raiz analisada:** `D:\Projetos\Kolo Família`
**Natureza:** somente leitura. Nenhuma migration foi executada, nenhum arquivo do projeto foi alterado, nada foi instalado, nenhum deploy foi feito.
**Segredos:** este documento contém apenas **nomes** de variáveis e **hosts** de URL. Nenhum valor de chave, token, senha ou connection string foi copiado.

> **Limitação técnica desta coleta.** O shell local da sessão não conseguiu montar a pasta conectada, então os arquivos foram copiados para análise em vez de lidos no disco. A ferramenta de cópia recusa arquivos a mais de 7 pastas abaixo da raiz conectada; por isso **28 arquivos** de `apps/web/src` (rotas dinâmicas `[id]`/`[familyId]`) ficaram de fora das buscas das seções 2 a 5. A lista completa está na seção 8.2. As migrations (85/85), todos os scripts, todos os `.md` e todos os arquivos de configuração foram lidos integralmente.

---

## 1. MIGRATIONS

**Diretório:** `supabase\migrations` — **85 arquivos**, 312.356 bytes no total.
Não existe `supabase\seed.sql`, `supabase\config.toml`, `supabase\.temp` nem `supabase\schema.sql` (ver 1.6). O diretório `supabase\` contém **apenas** `migrations\`.

### 1.1 / 1.2 — Arquivos e objetos criados/alterados

Ordem alfabética (= ordem de aplicação). Data = última modificação no disco (America/São_Paulo).

| Arquivo | Bytes | Modificado | Objetos criados/alterados |
|---|---:|---|---|
| `0001_init.sql` | 33609 | 2026-05-06 17:35 | **CREATE TABLE:** `family_accounts`, `family_profiles`, `membros_atipicos`, `controle_acessos`, `perfil_vivo_familia`, `perfil_vivo_membro`, `sugestao_perfil_vivos`, `diarios`, `check_ins_diarios`, `check_ins_semanais`, `reflexoes_semanais`, `dass21_aplicacoes`, `specialist_prompt_templates`, `output_types`, `videos_fundadora`, `trilhas`, `aulas`, `boas_praticas`, `conversas`, `mensagens_skill`, `ayla_messages`, `ayla_daily_checkins`, `ayla_preferences`, `ayla_insights`, `ayla_send_log`, `subscription_accesses`, `assinaturas`, `avatares_membros_atipicos`, `galeria_imagens`, `relatorios_gerados`, `links_vivos`, `campanhas`, `campanhas_destinatarios`, `categorias_optout`, `afiliados`, `parceiros`, `cupons`, `depoimentos`, `contato_inclusao`, `sobre_plataforma`, `configuracao_precos`, `configuracao_vozes`, `avaliacao_maes`, `historias` · **CREATE FUNCTION:** `set_updated_at`, `current_family_account_id`, `is_admin` · **CREATE TRIGGER:** `family_accounts_set_updated_at`, `family_profiles_set_updated_at`, `membros_atipicos_set_updated_at`, `controle_acessos_set_updated_at`, `perfil_vivo_familia_set_updated_at`, `perfil_vivo_membro_set_updated_at`, `diarios_set_updated_at`, `specialist_prompt_templates_set_updated_at`, `output_types_set_updated_at`, `videos_fundadora_set_updated_at`, `trilhas_set_updated_at`, `aulas_set_updated_at`, `boas_praticas_set_updated_at`, `conversas_set_updated_at`, `ayla_preferences_set_updated_at`, `subscription_accesses_set_updated_at`, `avatares_set_updated_at`, `campanhas_set_updated_at` · **CREATE EXTENSION:** `uuid-ossp`, `pgcrypto` · **índices:** 29 |
| `0002_rls.sql` | 14149 | 2026-05-06 17:36 | **ALTER TABLE:** `family_accounts`, `family_profiles`, `membros_atipicos`, `perfil_vivo_familia`, `perfil_vivo_membro`, `sugestao_perfil_vivos`, `diarios`, `check_ins_diarios`, `check_ins_semanais`, `reflexoes_semanais`, `dass21_aplicacoes`, `conversas`, `mensagens_skill`, `ayla_messages`, `ayla_daily_checkins`, `ayla_preferences`, `ayla_insights`, `ayla_send_log`, `subscription_accesses`, `assinaturas`, `avatares_membros_atipicos`, `galeria_imagens`, `relatorios_gerados`, `links_vivos`, `categorias_optout`, `avaliacao_maes`, `historias`, `specialist_prompt_templates`, `output_types`, `boas_praticas`, `aulas`, `trilhas`, `videos_fundadora`, `depoimentos`, `sobre_plataforma`, `configuracao_precos`, `configuracao_vozes`, `afiliados`, `parceiros`, `cupons`, `contato_inclusao`, `controle_acessos`, `campanhas`, `campanhas_destinatarios` · **CREATE POLICY:** `family_accounts_self → family_accounts`, `family_profiles_self → family_profiles`, `membros_atipicos_self → membros_atipicos`, `perfil_vivo_familia_self → perfil_vivo_familia`, `perfil_vivo_membro_self → perfil_vivo_membro`, `sugestao_perfil_vivos_self → sugestao_perfil_vivos`, `diarios_self → diarios`, `check_ins_diarios_self → check_ins_diarios`, `check_ins_semanais_self → check_ins_semanais`, `reflexoes_semanais_self → reflexoes_semanais`, `dass21_self → dass21_aplicacoes`, `conversas_self → conversas`, `mensagens_skill_self → mensagens_skill`, `ayla_messages_self → ayla_messages`, `ayla_messages_admin_all → ayla_messages`, `ayla_daily_checkins_self → ayla_daily_checkins`, `ayla_daily_checkins_admin_all → ayla_daily_checkins`, `ayla_preferences_self → ayla_preferences`, `ayla_insights_self → ayla_insights`, `ayla_insights_admin_all → ayla_insights`, `ayla_send_log_admin_only → ayla_send_log`, `subscription_accesses_self → subscription_accesses`, `subscription_accesses_admin_write → subscription_accesses`, `assinaturas_self_read → assinaturas`, `assinaturas_admin_write → assinaturas`, `avatares_self → avatares_membros_atipicos`, `galeria_self → galeria_imagens`, `relatorios_self → relatorios_gerados`, `links_vivos_self → links_vivos`, `categorias_optout_self → categorias_optout`, `avaliacao_maes_self → avaliacao_maes`, `historias_self → historias`, `specialist_prompt_templates_read → specialist_prompt_templates`, `specialist_prompt_templates_admin → specialist_prompt_templates`, `output_types_read → output_types`, `output_types_admin → output_types`, `boas_praticas_read → boas_praticas`, `boas_praticas_admin → boas_praticas`, `aulas_read → aulas`, `aulas_admin → aulas`, `trilhas_read → trilhas`, `trilhas_admin → trilhas`, `videos_read → videos_fundadora`, `videos_admin → videos_fundadora`, `depoimentos_read → depoimentos`, `depoimentos_admin → depoimentos`, `sobre_plataforma_read → sobre_plataforma`, `sobre_plataforma_admin → sobre_plataforma`, `configuracao_precos_read → configuracao_precos`, `configuracao_precos_admin → configuracao_precos`, `configuracao_vozes_admin → configuracao_vozes`, `afiliados_admin → afiliados`, `parceiros_admin → parceiros`, `cupons_read → cupons`, `cupons_admin → cupons`, `contato_inclusao_admin → contato_inclusao`, `controle_acessos_admin → controle_acessos`, `campanhas_admin → campanhas`, `campanhas_destinatarios_admin → campanhas_destinatarios`, `campanhas_destinatarios_self_read → campanhas_destinatarios` |
| `0003_seed.sql` | 14789 | 2026-05-23 21:26 | _sem DDL (só comentários/DML)_ |
| `0004_auth_trigger_and_onboarding.sql` | 2545 | 2026-05-06 21:49 | **ALTER TABLE:** `family_accounts` · **CREATE FUNCTION:** `handle_new_user` · **CREATE TRIGGER:** `on_auth_user_created` · **DROP TRIGGER:** `on_auth_user_created on auth.users` |
| `0005_storage_imagens.sql` | 2244 | 2026-05-08 10:49 | **CREATE POLICY:** `imagens_public_read → storage.objects`, `imagens_authenticated_insert → storage.objects`, `imagens_owner_delete → storage.objects` · **DROP POLICY:** `imagens_public_read → storage.objects`, `imagens_authenticated_insert → storage.objects`, `imagens_owner_delete → storage.objects` |
| `0006_eventos_app.sql` | 3083 | 2026-05-08 12:08 | **CREATE TABLE:** `eventos_app` · **ALTER TABLE:** `eventos_app` · **CREATE POLICY:** `eventos_app_admin → eventos_app`, `eventos_app_self_insert → eventos_app` · **índices:** 4 |
| `0007_rules_engine.sql` | 11700 | 2026-05-08 12:20 | **CREATE TABLE:** `regras_definicoes`, `alertas`, `regras_overrides`, `adaptacoes_sugeridas`, `regras_eventos_log` · **ALTER TABLE:** `regras_definicoes`, `alertas`, `regras_overrides`, `adaptacoes_sugeridas`, `regras_eventos_log` · **CREATE TRIGGER:** `regras_definicoes_set_updated_at` · **CREATE POLICY:** `regras_definicoes_read → regras_definicoes`, `regras_definicoes_admin → regras_definicoes`, `alertas_self → alertas`, `alertas_admin → alertas`, `regras_overrides_self → regras_overrides`, `regras_overrides_admin → regras_overrides`, `adaptacoes_self → adaptacoes_sugeridas`, `adaptacoes_admin → adaptacoes_sugeridas`, `regras_eventos_log_self_read → regras_eventos_log`, `regras_eventos_log_admin → regras_eventos_log` · **índices:** 5 |
| `0008_beta.sql` | 5647 | 2026-05-08 13:35 | **CREATE TABLE:** `beta_invites`, `beta_invite_uses`, `feedback_beta` · **ALTER TABLE:** `beta_invites`, `beta_invite_uses`, `feedback_beta` · **CREATE FUNCTION:** `increment_invite_uses` · **CREATE POLICY:** `beta_invites_admin → beta_invites`, `beta_invite_uses_admin → beta_invite_uses`, `beta_invite_uses_self_read → beta_invite_uses`, `feedback_beta_self_insert → feedback_beta`, `feedback_beta_self_read → feedback_beta`, `feedback_beta_admin → feedback_beta` · **índices:** 4 |
| `0009_termos_aceite.sql` | 629 | 2026-05-08 14:38 | **ALTER TABLE:** `family_accounts` |
| `0010_ayla_message_templates.sql` | 7463 | 2026-05-13 21:29 | **CREATE TABLE:** `ayla_message_templates` · **ALTER TABLE:** `ayla_message_templates` · **CREATE TRIGGER:** `ayla_message_templates_set_updated_at` · **CREATE POLICY:** `ayla_message_templates_admin_all → ayla_message_templates` |
| `0011_fix_ayla_message_templates_schema.sql` | 8007 | 2026-05-16 09:41 | **CREATE TABLE:** `ayla_message_templates` · **ALTER TABLE:** `ayla_message_templates` · **CREATE TRIGGER:** `ayla_message_templates_set_updated_at` · **CREATE POLICY:** `ayla_message_templates_admin_all → ayla_message_templates` · **DROP TABLE:** `ayla_message_templates` |
| `0012_ai_prompts.sql` | 1378 | 2026-05-16 14:41 | **CREATE TABLE:** `ai_prompts` · **ALTER TABLE:** `ai_prompts` · **CREATE TRIGGER:** `ai_prompts_set_updated_at` · **CREATE POLICY:** `ai_prompts_admin_all → ai_prompts` |
| `0013_ai_prompts_validador.sql` | 567 | 2026-05-16 17:01 | **ALTER TABLE:** `ai_prompts` |
| `0014_kolo_vivo_categorias_extras.sql` | 1347 | 2026-05-16 21:25 | **ALTER TABLE:** `perfil_vivo_membro`, `perfil_vivo_familia` |
| `0015_ai_validator_vetos.sql` | 1612 | 2026-05-16 21:45 | **CREATE TABLE:** `ai_validator_vetos` · **ALTER TABLE:** `ai_validator_vetos` · **CREATE TRIGGER:** `ai_validator_vetos_set_updated_at` · **CREATE POLICY:** `ai_validator_vetos_admin_all → ai_validator_vetos` · **índices:** 2 |
| `0016_mapa_familiar.sql` | 3887 | 2026-05-16 22:07 | **CREATE TABLE:** `pessoas_familia`, `papeis_cuidado` · **ALTER TABLE:** `pessoas_familia`, `papeis_cuidado` · **CREATE TRIGGER:** `pessoas_familia_set_updated_at`, `papeis_cuidado_set_updated_at` · **CREATE POLICY:** `pessoas_familia_self → pessoas_familia`, `pessoas_familia_admin → pessoas_familia`, `papeis_cuidado_self → papeis_cuidado`, `papeis_cuidado_admin → papeis_cuidado` · **índices:** 2 |
| `0017_boas_praticas_devolutiva.sql` | 1611 | 2026-05-17 09:12 | **ALTER TABLE:** `boas_praticas` |
| `0018_boas_praticas_referencias.sql` | 1246 | 2026-05-17 09:27 | **ALTER TABLE:** `boas_praticas` · **índices:** 1 |
| `0019_ayla_manual_v2_foundation.sql` | 9008 | 2026-05-21 09:48 | **CREATE TABLE:** `ayla_eventos_longitudinais`, `ayla_padroes`, `ayla_silencio_estado`, `ayla_proativo_log` · **ALTER TABLE:** `ayla_eventos_longitudinais`, `ayla_padroes`, `ayla_silencio_estado`, `ayla_proativo_log` · **CREATE POLICY:** `ayla_eventos_owner_read → ayla_eventos_longitudinais`, `ayla_eventos_service_write → ayla_eventos_longitudinais`, `ayla_padroes_owner_read → ayla_padroes`, `ayla_padroes_service_write → ayla_padroes`, `ayla_silencio_owner_read → ayla_silencio_estado`, `ayla_silencio_service_write → ayla_silencio_estado`, `ayla_proativo_owner_read → ayla_proativo_log`, `ayla_proativo_service_write → ayla_proativo_log` · **DROP POLICY:** `ayla_eventos_owner_read → ayla_eventos_longitudinais`, `ayla_eventos_service_write → ayla_eventos_longitudinais`, `ayla_padroes_owner_read → ayla_padroes`, `ayla_padroes_service_write → ayla_padroes`, `ayla_silencio_owner_read → ayla_silencio_estado`, `ayla_silencio_service_write → ayla_silencio_estado`, `ayla_proativo_owner_read → ayla_proativo_log`, `ayla_proativo_service_write → ayla_proativo_log` · **índices:** 7 |
| `0020_ayla_eventos_etl.sql` | 10960 | 2026-05-21 09:48 | **ALTER TABLE:** `ayla_eventos_longitudinais` · **CREATE FUNCTION:** `fn_ayla_evento_from_message`, `fn_ayla_evento_from_diario`, `fn_ayla_evento_from_check_in_diario` · **CREATE TRIGGER:** `trg_ayla_evento_from_message`, `trg_ayla_evento_from_diario`, `trg_ayla_evento_from_check_in_diario` · **DROP TRIGGER:** `trg_ayla_evento_from_message on ayla_messages`, `trg_ayla_evento_from_diario on diarios`, `trg_ayla_evento_from_check_in_diario on check_ins_diarios` · **índices:** 1 |
| `0021_ayla_tipos_eventos_extra.sql` | 2250 | 2026-05-18 17:38 | **ALTER TABLE:** `ayla_eventos_longitudinais` |
| `0022_ayla_padroes_rastreabilidade.sql` | 2574 | 2026-05-18 18:00 | **ALTER TABLE:** `ayla_padroes` · **CREATE POLICY:** `ayla_padroes_admin_read → ayla_padroes`, `ayla_padroes_admin_update → ayla_padroes` · **DROP POLICY:** `ayla_padroes_admin_read → ayla_padroes`, `ayla_padroes_admin_update → ayla_padroes` · **índices:** 2 |
| `0023_data_nascimento.sql` | 1428 | 2026-05-23 15:58 | **ALTER TABLE:** `family_profiles`, `membros_atipicos` |
| `0023_responsavel_parentesco_genero.sql` | 1126 | 2026-06-07 18:02 | **ALTER TABLE:** `family_profiles` |
| `0024_papel_responsavel.sql` | 782 | 2026-05-23 19:13 | **ALTER TABLE:** `family_profiles` |
| `0025_avatar_estilos.sql` | 981 | 2026-05-23 22:15 | **ALTER TABLE:** `avatares_membros_atipicos` |
| `0026_storage_grants.sql` | 1330 | 2026-05-24 11:15 | _sem DDL (só comentários/DML)_ |
| `0027_afiliados_fase1.sql` | 2844 | 2026-05-24 17:47 | **CREATE TABLE:** `afiliado_cliques` · **ALTER TABLE:** `afiliados`, `family_accounts`, `afiliado_cliques` · **CREATE POLICY:** `afiliado_cliques_admin → afiliado_cliques` · **índices:** 2 |
| `0028_historias_paginas.sql` | 2028 | 2026-05-24 18:33 | **CREATE TABLE:** `historia_paginas` · **ALTER TABLE:** `historias`, `historia_paginas` · **CREATE POLICY:** `historia_paginas_self → historia_paginas` · **índices:** 1 |
| `0029_historia_paginas_cena.sql` | 635 | 2026-05-27 10:25 | **ALTER TABLE:** `historia_paginas` |
| `0030_boas_vindas.sql` | 756 | 2026-05-27 11:54 | **ALTER TABLE:** `family_accounts` |
| `0031_painel_balao_primeiros_passos.sql` | 626 | 2026-05-27 16:58 | **ALTER TABLE:** `family_accounts` |
| `0032_membro_genero.sql` | 1316 | 2026-05-27 17:37 | **ALTER TABLE:** `membros_atipicos` |
| `0033_ayla_templates_neutros.sql` | 3719 | 2026-05-29 21:39 | _sem DDL (só comentários/DML)_ |
| `0034_ayla_templates_neutros_pt2.sql` | 2697 | 2026-05-29 21:42 | _sem DDL (só comentários/DML)_ |
| `0035_api_usage.sql` | 3563 | 2026-05-31 16:38 | **CREATE TABLE:** `api_calls`, `api_provider_snapshots`, `api_budgets` · **ALTER TABLE:** `api_calls`, `api_provider_snapshots`, `api_budgets` · **CREATE TRIGGER:** `api_budgets_set_updated_at` · **CREATE POLICY:** `api_calls_admin_read → api_calls`, `api_provider_snapshots_admin_all → api_provider_snapshots`, `api_budgets_admin_all → api_budgets` · **índices:** 4 |
| `0036_planos.sql` | 2488 | 2026-06-08 13:30 | **CREATE TABLE:** `planos` · **ALTER TABLE:** `planos` · **CREATE TRIGGER:** `planos_set_updated_at` · **DROP TRIGGER:** `planos_set_updated_at on planos` · **CREATE POLICY:** `planos_select → planos`, `planos_insert → planos`, `planos_update → planos`, `planos_delete → planos` · **DROP POLICY:** `planos_select → planos`, `planos_insert → planos`, `planos_update → planos`, `planos_delete → planos` · **índices:** 1 |
| `0037_plano_feedback.sql` | 797 | 2026-06-08 15:04 | **ALTER TABLE:** `planos` · **índices:** 1 |
| `0038_whatsapp_unico.sql` | 868 | 2026-06-08 15:49 | **índices:** 1 |
| `0039_rotinas.sql` | 5300 | 2026-06-11 07:56 | **CREATE TABLE:** `rotinas`, `rotina_tarefas` · **ALTER TABLE:** `rotinas`, `rotina_tarefas` · **CREATE TRIGGER:** `rotinas_set_updated_at` · **DROP TRIGGER:** `rotinas_set_updated_at on rotinas` · **CREATE POLICY:** `rotinas_select → rotinas`, `rotinas_insert → rotinas`, `rotinas_update → rotinas`, `rotinas_delete → rotinas`, `rotina_tarefas_select → rotina_tarefas`, `rotina_tarefas_insert → rotina_tarefas`, `rotina_tarefas_update → rotina_tarefas`, `rotina_tarefas_delete → rotina_tarefas` · **DROP POLICY:** `rotinas_select → rotinas`, `rotinas_insert → rotinas`, `rotinas_update → rotinas`, `rotinas_delete → rotinas`, `rotina_tarefas_select → rotina_tarefas`, `rotina_tarefas_insert → rotina_tarefas`, `rotina_tarefas_update → rotina_tarefas`, `rotina_tarefas_delete → rotina_tarefas` · **índices:** 3 |
| `0040_desenhos.sql` | 2282 | 2026-06-11 08:16 | **CREATE TABLE:** `desenhos` · **ALTER TABLE:** `desenhos` · **CREATE POLICY:** `desenhos_select → desenhos`, `desenhos_insert → desenhos`, `desenhos_update → desenhos`, `desenhos_delete → desenhos` · **DROP POLICY:** `desenhos_select → desenhos`, `desenhos_insert → desenhos`, `desenhos_update → desenhos`, `desenhos_delete → desenhos` · **índices:** 2 |
| `0041_meditacoes.sql` | 2290 | 2026-06-11 08:25 | **CREATE TABLE:** `meditacoes` · **ALTER TABLE:** `meditacoes` · **CREATE POLICY:** `meditacoes_select → meditacoes`, `meditacoes_insert → meditacoes`, `meditacoes_update → meditacoes`, `meditacoes_delete → meditacoes` · **DROP POLICY:** `meditacoes_select → meditacoes`, `meditacoes_insert → meditacoes`, `meditacoes_update → meditacoes`, `meditacoes_delete → meditacoes` · **índices:** 2 |
| `0042_avatares_multiplos.sql` | 1835 | 2026-06-11 14:47 | **ALTER TABLE:** `avatares_membros_atipicos` · **índices:** 2 |
| `0043_avatar_estilos_3d.sql` | 975 | 2026-06-20 15:00 | **ALTER TABLE:** `avatares_membros_atipicos` |
| `0043_imagens_bucket_privado.sql` | 2773 | 2026-06-12 14:12 | **CREATE POLICY:** `imagens_owner_read → storage.objects`, `imagens_owner_insert → storage.objects` · **DROP POLICY:** `imagens_public_read → storage.objects`, `imagens_owner_read → storage.objects`, `imagens_authenticated_insert → storage.objects` |
| `0044_cortesia.sql` | 832 | 2026-06-20 15:53 | **ALTER TABLE:** `subscription_accesses` |
| `0045_co_acesso.sql` | 3600 | 2026-06-20 16:17 | **CREATE TABLE:** `family_acessos` · **ALTER TABLE:** `family_acessos` · **CREATE FUNCTION:** `current_family_account_id`, `handle_new_user` · **CREATE POLICY:** `family_accounts_select → family_accounts`, `family_accounts_modify → family_accounts` · **DROP POLICY:** `family_accounts_self → family_accounts` · **índices:** 2 |
| `0046_diario_area.sql` | 722 | 2026-06-22 07:03 | **ALTER TABLE:** `diarios` |
| `0047_trial_7_dias.sql` | 1407 | 2026-06-22 08:34 | **CREATE FUNCTION:** `handle_new_user` |
| `0048_rotina_modo_exibicao.sql` | 697 | 2026-06-22 08:56 | **ALTER TABLE:** `rotinas` |
| `0049_evolucao_snapshots.sql` | 2186 | 2026-06-22 13:25 | **CREATE TABLE:** `evolucao_snapshots` · **ALTER TABLE:** `evolucao_snapshots` · **CREATE POLICY:** `evolucao_snapshots_select → evolucao_snapshots` · **DROP POLICY:** `evolucao_snapshots_select → evolucao_snapshots` · **índices:** 1 |
| `0050_user_events.sql` | 2316 | 2026-06-23 09:58 | **CREATE TABLE:** `user_events` · **ALTER TABLE:** `user_events` · **CREATE POLICY:** `user_events_admin_select → user_events` · **DROP POLICY:** `user_events_admin_select → user_events` · **índices:** 4 |
| `0051_trial_7_dias.sql` | 1487 | 2026-06-23 11:40 | **CREATE FUNCTION:** `handle_new_user` |
| `0052_utm_attribution.sql` | 1086 | 2026-07-01 08:10 | **ALTER TABLE:** `family_accounts` · **índices:** 1 |
| `0053_ayla_idempotencia.sql` | 947 | 2026-07-01 18:31 | **ALTER TABLE:** `ayla_messages` · **índices:** 1 |
| `0054_idioma.sql` | 1022 | 2026-07-03 19:56 | **ALTER TABLE:** `family_accounts` |
| `0055_crm.sql` | 2414 | 2026-07-05 01:54 | **CREATE TABLE:** `crm_leads`, `crm_mensagens` · **ALTER TABLE:** `crm_leads`, `crm_mensagens` · **CREATE POLICY:** `crm_leads_admin_select → crm_leads`, `crm_mensagens_admin_select → crm_mensagens` · **DROP POLICY:** `crm_leads_admin_select → crm_leads`, `crm_mensagens_admin_select → crm_mensagens` · **índices:** 1 |
| `0056_feedbacks.sql` | 1823 | 2026-07-05 02:12 | **CREATE TABLE:** `feedbacks` · **ALTER TABLE:** `feedbacks` · **CREATE POLICY:** `feedbacks_admin_select → feedbacks` · **DROP POLICY:** `feedbacks_admin_select → feedbacks` · **índices:** 2 |
| `0057_crm_fase_c.sql` | 3417 | 2026-07-05 03:05 | **CREATE TABLE:** `crm_fase_scripts` · **ALTER TABLE:** `crm_leads`, `crm_fase_scripts` · **CREATE POLICY:** `crm_fase_scripts_admin_select → crm_fase_scripts` · **DROP POLICY:** `crm_fase_scripts_admin_select → crm_fase_scripts` |
| `0058_ayla_cadencia.sql` | 2434 | 2026-07-06 08:42 | **CREATE TABLE:** `crm_ayla_cadencia` · **ALTER TABLE:** `crm_ayla_cadencia` · **CREATE POLICY:** `crm_ayla_cadencia_admin_select → crm_ayla_cadencia` · **DROP POLICY:** `crm_ayla_cadencia_admin_select → crm_ayla_cadencia` |
| `0059_onboarding_copy.sql` | 647 | 2026-07-06 15:06 | **CREATE TABLE:** `onboarding_copy` · **ALTER TABLE:** `onboarding_copy` |
| `0060_onboarding_modo.sql` | 368 | 2026-07-06 15:20 | **ALTER TABLE:** `onboarding_copy` |
| `0061_pagamento_falhou.sql` | 349 | 2026-07-07 10:40 | **ALTER TABLE:** `subscription_accesses` |
| `0062_rotina_semana.sql` | 601 | 2026-07-12 22:32 | **ALTER TABLE:** `rotinas`, `rotina_tarefas` · **índices:** 1 |
| `0063_eventos_membro.sql` | 2400 | 2026-07-22 19:36 | **CREATE TABLE:** `eventos_membro` · **ALTER TABLE:** `eventos_membro` · **CREATE POLICY:** `eventos_membro_familia → eventos_membro` · **DROP POLICY:** `eventos_membro_familia → eventos_membro` · **índices:** 1 |
| `0064_acessos_app.sql` | 2506 | 2026-07-26 19:15 | **CREATE TABLE:** `acessos_app` · **ALTER TABLE:** `acessos_app` · **índices:** 2 |
| `0065_testes_usados.sql` | 7167 | 2026-07-26 19:57 | **CREATE TABLE:** `testes_usados` · **ALTER TABLE:** `testes_usados` · **CREATE FUNCTION:** `hash_identificador`, `registrar_teste_usado`, `teste_ja_usado`, `handle_new_user`, `checar_teste_pelo_whatsapp` · **CREATE TRIGGER:** `family_accounts_checar_teste` · **DROP TRIGGER:** `family_accounts_checar_teste on family_accounts` · **índices:** 2 |
| `0066_hash_sem_pgcrypto.sql` | 4130 | 2026-07-26 20:18 | **CREATE FUNCTION:** `hash_identificador`, `handle_new_user`, `checar_teste_pelo_whatsapp` |
| `0067_onboarding_rascunho.sql` | 1338 | 2026-08-07 17:47 | **ALTER TABLE:** `family_accounts` |
| `0068_configuracao_geral.sql` | 1752 | 2026-07-29 14:50 | **CREATE TABLE:** `configuracao_geral` · **ALTER TABLE:** `configuracao_geral` · **CREATE POLICY:** `configuracao_geral_read → configuracao_geral`, `configuracao_geral_admin → configuracao_geral` · **DROP POLICY:** `configuracao_geral_read → configuracao_geral`, `configuracao_geral_admin → configuracao_geral` |
| `0069_ledger_trial_telefone.sql` | 8209 | 2026-08-07 17:47 | **ALTER TABLE:** `testes_usados` · **CREATE FUNCTION:** `registrar_teste_usado`, `teste_ja_usado_por_outro`, `checar_teste_pelo_whatsapp` · **DROP FUNCTION:** `registrar_teste_usado` · **CREATE TRIGGER:** `family_accounts_checar_teste` · **DROP TRIGGER:** `family_accounts_checar_teste on family_accounts` · **índices:** 1 |
| `0070_inbound_processada.sql` | 2566 | 2026-08-07 17:47 | **ALTER TABLE:** `ayla_messages` · **índices:** 1 |
| `0071_bia.sql` | 9668 | 2026-08-18 10:39 | **CREATE TABLE:** `bia_chunks` · **ALTER TABLE:** `bia_chunks` · **CREATE TRIGGER:** `bia_chunks_set_updated_at` · **DROP TRIGGER:** `bia_chunks_set_updated_at on bia_chunks` · **CREATE POLICY:** `bia_chunks_read → bia_chunks`, `bia_chunks_admin → bia_chunks` · **DROP POLICY:** `bia_chunks_read → bia_chunks`, `bia_chunks_admin → bia_chunks` · **índices:** 6 |
| `0071_rollback.sql` | 1618 | 2026-08-18 10:39 | **DROP TABLE:** `bia_chunks` |
| `0075_rotina_resultado.sql` | 2934 | 2026-08-07 17:47 | **ALTER TABLE:** `rotinas` · **índices:** 1 |
| `0077_ayla_documentos.sql` | 4144 | 2026-08-15 11:11 | **CREATE TABLE:** `ayla_documentos` · **ALTER TABLE:** `ayla_documentos` · **CREATE TRIGGER:** `ayla_documentos_set_updated_at` · **DROP TRIGGER:** `ayla_documentos_set_updated_at on ayla_documentos` · **CREATE POLICY:** `ayla_documentos_admin_all → ayla_documentos` · **DROP POLICY:** `ayla_documentos_admin_all → ayla_documentos` · **índices:** 4 |
| `0078_checkins_upsert.sql` | 1957 | 2026-08-15 21:56 | **índices:** 1 |
| `0079_planos_espelho_stripe.sql` | 3477 | 2026-08-20 12:21 | **ALTER TABLE:** `configuracao_precos` |
| `0080_verificacoes_whatsapp.sql` | 3999 | 2026-08-21 19:48 | **CREATE TABLE:** `verificacoes_whatsapp` · **ALTER TABLE:** `verificacoes_whatsapp` · **CREATE TRIGGER:** `verificacoes_whatsapp_set_updated_at` · **DROP TRIGGER:** `verificacoes_whatsapp_set_updated_at on verificacoes_whatsapp` · **índices:** 2 |
| `0081_iniciar_trial_se_apto.sql` | 6214 | 2026-08-21 19:48 | **CREATE FUNCTION:** `iniciar_trial_se_apto` |
| `0082_trial_sai_do_cadastro.sql` | 3373 | 2026-08-27 16:11 | **CREATE FUNCTION:** `handle_new_user` |
| `0083_rollback_0082.sql` | 3280 | 2026-08-27 16:11 | **CREATE FUNCTION:** `handle_new_user` |
| `0084_trial_legado_elegivel.sql` | 16583 | 2026-08-27 17:02 | **CREATE TABLE:** `trial_legado_elegivel` · **ALTER TABLE:** `trial_legado_elegivel` · **CREATE FUNCTION:** `iniciar_trial_se_apto` · **índices:** 1 |
| `0086_bia_pressupoe_ausencia.sql` | 4019 | 2026-09-10 12:19 | **ALTER TABLE:** `bia_chunks` · **índices:** 1 |
| `APLICAR_LUDICO_0039_0040_0041.sql` | 8923 | 2026-06-11 08:44 | **CREATE TABLE:** `rotinas`, `rotina_tarefas`, `desenhos`, `meditacoes` · **ALTER TABLE:** `rotinas`, `rotina_tarefas`, `desenhos`, `meditacoes` · **CREATE TRIGGER:** `rotinas_set_updated_at` · **DROP TRIGGER:** `rotinas_set_updated_at on rotinas` · **CREATE POLICY:** `rotinas_select → rotinas`, `rotinas_insert → rotinas`, `rotinas_update → rotinas`, `rotinas_delete → rotinas`, `rotina_tarefas_select → rotina_tarefas`, `rotina_tarefas_insert → rotina_tarefas`, `rotina_tarefas_update → rotina_tarefas`, `rotina_tarefas_delete → rotina_tarefas`, `desenhos_select → desenhos`, `desenhos_insert → desenhos`, `desenhos_update → desenhos`, `desenhos_delete → desenhos`, `meditacoes_select → meditacoes`, `meditacoes_insert → meditacoes`, `meditacoes_update → meditacoes`, `meditacoes_delete → meditacoes` · **DROP POLICY:** `rotinas_select → rotinas`, `rotinas_insert → rotinas`, `rotinas_update → rotinas`, `rotinas_delete → rotinas`, `rotina_tarefas_select → rotina_tarefas`, `rotina_tarefas_insert → rotina_tarefas`, `rotina_tarefas_update → rotina_tarefas`, `rotina_tarefas_delete → rotina_tarefas`, `desenhos_select → desenhos`, `desenhos_insert → desenhos`, `desenhos_update → desenhos`, `desenhos_delete → desenhos`, `meditacoes_select → meditacoes`, `meditacoes_insert → meditacoes`, `meditacoes_update → meditacoes`, `meditacoes_delete → meditacoes` · **índices:** 7 |
### 1.3 — Anomalias na sequência de migrations

**Prefixos numéricos duplicados (3 casos):**

| Prefixo | Arquivos | Observação |
|---|---|---|
| `0023` | `0023_data_nascimento.sql` · `0023_responsavel_parentesco_genero.sql` | Conteúdos distintos e complementares; o segundo é ~13 meses posterior (11/05 vs 03/06). Numeração colidida, não duplicação de conteúdo. |
| `0043` | `0043_avatar_estilos_3d.sql` · `0043_imagens_bucket_privado.sql` | Idem — `0043_imagens_bucket_privado` é anterior em data (08/06) ao `0043_avatar_estilos_3d` (16/06), ou seja, **a ordem alfabética aplica os dois na ordem inversa da cronológica**. |
| `0071` | `0071_bia.sql` · `0071_rollback.sql` | O segundo é o rollback do primeiro (ver abaixo), não uma migration da sequência. |

**Arquivos de rollback / "down" (3):**

- `0071_rollback.sql` — reversão da 0071 (BIA). O próprio cabeçalho avisa: *"NÃO é uma migração da sequência. Não rode isto em ordem; é o botão de desfazer da 0071"*. Faz `drop table if exists public.bia_chunks cascade`.
- `0083_rollback_0082.sql` — reversão da 0082. Cabeçalho: *"ESTE ARQUIVO NÃO É PARA SER APLICADO NO CAMINHO FELIZ"*. Restaura o corpo de `handle_new_user()` capturado do Postgres de produção em 27/08/2026.
- ⚠️ **Risco operacional:** ambos moram na mesma pasta e com o mesmo padrão de nome das migrations normais. Qualquer ferramenta que aplique `supabase/migrations/*.sql` em ordem alfabética (incluindo `supabase db push`) aplicaria `0071_rollback.sql` logo depois de `0071_bia.sql`, **derrubando `bia_chunks`**, e `0083` depois de `0082`, desfazendo a correção da PEND-155. A proteção hoje é apenas o comentário no topo do arquivo.

**Arquivo fora do padrão de nomenclatura (1):**

- `APLICAR_LUDICO_0039_0040_0041.sql` — não tem prefixo numérico. É a **consolidação manual** das migrations 0039, 0040 e 0041 (rotinas, desenhos, meditações), feita para ser colada à mão no SQL Editor / psql. Recria os mesmos 4 objetos (`rotinas`, `rotina_tarefas`, `desenhos`, `meditacoes`) e as mesmas 16 policies. É idempotente (`if not exists` / `drop policy if exists`), mas é **conteúdo duplicado** das 0039–0041.

**Lacunas na numeração (5):** não existem `0072`, `0073`, `0074`, `0076` e `0085`. Não há nenhum vestígio desses números em nenhum arquivo do repositório — são simplesmente números pulados, não migrations perdidas.

**Arquivos sem DDL (só comentários e/ou DML):**

| Arquivo | Natureza |
|---|---|
| `0003_seed.sql` | Somente `insert` de conteúdo (trilhas, output_types, prompts, vozes, preços). Nenhum DDL. |
| `0026_storage_grants.sql` | Uma única linha executável: `grant anon, authenticated, service_role to supabase_storage_admin;`. Corrige o 403 fantasma do Storage (SET ROLE negado ao `supabase_storage_admin`). |
| `0033_ayla_templates_neutros.sql` | Somente `insert`/`update` em `ayla_message_templates`. |
| `0034_ayla_templates_neutros_pt2.sql` | Idem. |

**Arquivo vazio:** nenhum. Todos os 85 têm conteúdo.

### 1.4 — Tabelas em `public` que o conjunto de migrations criaria

**89 tabelas** (ordem alfabética). Todas nascem com `enable row level security`.

- `acessos_app`
- `adaptacoes_sugeridas`
- `afiliado_cliques`
- `afiliados`
- `ai_prompts`
- `ai_validator_vetos`
- `alertas`
- `api_budgets`
- `api_calls`
- `api_provider_snapshots`
- `assinaturas`
- `aulas`
- `avaliacao_maes`
- `avatares_membros_atipicos`
- `ayla_daily_checkins`
- `ayla_documentos`
- `ayla_eventos_longitudinais`
- `ayla_insights`
- `ayla_message_templates`
- `ayla_messages`
- `ayla_padroes`
- `ayla_preferences`
- `ayla_proativo_log`
- `ayla_send_log`
- `ayla_silencio_estado`
- `beta_invite_uses`
- `beta_invites`
- `bia_chunks`
- `boas_praticas`
- `campanhas`
- `campanhas_destinatarios`
- `categorias_optout`
- `check_ins_diarios`
- `check_ins_semanais`
- `configuracao_geral`
- `configuracao_precos`
- `configuracao_vozes`
- `contato_inclusao`
- `controle_acessos`
- `conversas`
- `crm_ayla_cadencia`
- `crm_fase_scripts`
- `crm_leads`
- `crm_mensagens`
- `cupons`
- `dass21_aplicacoes`
- `depoimentos`
- `desenhos`
- `diarios`
- `eventos_app`
- `eventos_membro`
- `evolucao_snapshots`
- `family_accounts`
- `family_acessos`
- `family_profiles`
- `feedback_beta`
- `feedbacks`
- `galeria_imagens`
- `historia_paginas`
- `historias`
- `links_vivos`
- `meditacoes`
- `membros_atipicos`
- `mensagens_skill`
- `onboarding_copy`
- `output_types`
- `papeis_cuidado`
- `parceiros`
- `perfil_vivo_familia`
- `perfil_vivo_membro`
- `pessoas_familia`
- `planos`
- `reflexoes_semanais`
- `regras_definicoes`
- `regras_eventos_log`
- `regras_overrides`
- `relatorios_gerados`
- `rotina_tarefas`
- `rotinas`
- `sobre_plataforma`
- `specialist_prompt_templates`
- `subscription_accesses`
- `sugestao_perfil_vivos`
- `testes_usados`
- `trial_legado_elegivel`
- `trilhas`
- `user_events`
- `verificacoes_whatsapp`
- `videos_fundadora`

### 1.5 — Funções, triggers, policies e extensões definidas nas migrations

**FUNÇÕES (14)** — todas em `public`:

| Função | Definida/redefinida em |
|---|---|
| `checar_teste_pelo_whatsapp()` | 0065, 0066, 0069 |
| `current_family_account_id()` | 0001, 0045 |
| `fn_ayla_evento_from_check_in_diario()` | 0020 |
| `fn_ayla_evento_from_diario()` | 0020 |
| `fn_ayla_evento_from_message()` | 0020 |
| `handle_new_user()` | 0004, 0045, 0047, 0051, 0065, 0066, 0082, 0083 |
| `hash_identificador()` | 0065, 0066 |
| `increment_invite_uses()` | 0008 |
| `iniciar_trial_se_apto()` | 0081, 0084 |
| `is_admin()` | 0001 |
| `registrar_teste_usado()` | 0065, 0069 (a 0069 faz `drop function` e recria com outra assinatura) |
| `set_updated_at()` | 0001 |
| `teste_ja_usado()` | 0065 |
| `teste_ja_usado_por_outro()` | 0069 |

> `handle_new_user()` foi reescrita **8 vezes** em 8 migrations diferentes. É o ponto mais retrabalhado do schema e o único cuja versão de produção foi capturada por `pg_get_functiondef` (0083) em vez de reconstruída a partir das migrations — sinal de que o corpo em produção já havia divergido do que as migrations descreviam.

**TRIGGERS (35):**

- `on_auth_user_created` em `auth.users` → `handle_new_user()` (0004)
- `family_accounts_checar_teste` em `family_accounts` → `checar_teste_pelo_whatsapp()` (0065, 0069)
- 3 triggers de ETL da Ayla (0020): `trg_ayla_evento_from_message`, `trg_ayla_evento_from_diario`, `trg_ayla_evento_from_check_in_diario`
- 30 triggers `*_set_updated_at` → `set_updated_at()`, um por tabela com `updated_at`: `ai_prompts`, `ai_validator_vetos`, `api_budgets`, `aulas`, `avatares`, `ayla_documentos`, `ayla_message_templates`, `ayla_preferences`, `bia_chunks`, `boas_praticas`, `campanhas`, `controle_acessos`, `conversas`, `diarios`, `family_accounts`, `family_profiles`, `membros_atipicos`, `output_types`, `papeis_cuidado`, `perfil_vivo_familia`, `perfil_vivo_membro`, `pessoas_familia`, `planos`, `regras_definicoes`, `rotinas`, `specialist_prompt_templates`, `subscription_accesses`, `trilhas`, `verificacoes_whatsapp`, `videos_fundadora`

**POLICIES (140 `create policy`)** — 83 tabelas de `public` + `storage.objects`.

Policies em `storage.objects` (5, todas sobre o bucket `imagens`):

| Policy | Operação | Migration |
|---|---|---|
| `imagens_public_read` | SELECT | 0005 |
| `imagens_authenticated_insert` | INSERT | 0005 |
| `imagens_owner_delete` | DELETE | 0005 |
| `imagens_owner_read` | SELECT | 0043_imagens_bucket_privado |
| `imagens_owner_insert` | INSERT | 0043_imagens_bucket_privado |

> ⚠️ **Confirmado no git o que a auditoria externa viu no banco: não existe policy de UPDATE em `storage.objects`.** Só SELECT, INSERT e DELETE. Ver também 4.4 — o código também nunca usa `.update()` no storage, então hoje isso não quebra nada.

**Tabelas com RLS ligado e NENHUMA policy (6)** — ficam totalmente fechadas para `anon` e `authenticated`, acessíveis só via `service_role`:

`acessos_app` · `family_acessos` · `onboarding_copy` · `testes_usados` · `trial_legado_elegivel` · `verificacoes_whatsapp`

(Para `testes_usados` e `verificacoes_whatsapp` isso é claramente intencional — são tabelas antifraude. Para `family_acessos` e `onboarding_copy` vale confirmar se é intenção ou esquecimento.)

**EXTENSÕES declaradas nas migrations (2),** ambas na `0001_init.sql`:

- `uuid-ossp`
- `pgcrypto`

> Observação: `uuid_generate_v4()` **nunca é usado** no repositório — todas as PKs usam `gen_random_uuid()`. A extensão `uuid-ossp` está declarada mas é inerte.

### 1.6 — `seed.sql`, `config.toml`, `.temp`, `schema.sql`

**Nenhum dos quatro existe.** O diretório `supabase\` do repositório contém exclusivamente `supabase\migrations\`.

O `.gitignore` (linhas 73–76) ignora explicitamente `supabase/.branches`, `supabase/.temp` e `supabase/.env` — ou seja, o projeto **não usa a CLI local do Supabase** nem um stack local; o banco é o self-hosted remoto. O papel que um `seed.sql` teria é cumprido pela migration `0003_seed.sql` e por scripts `seed-*.mjs` em `apps/web/scripts\`.

### 1.7 — TABELAS: git × banco de produção (87 tabelas reais)

| TABELA | NO GIT? | NO BANCO? |
|---|---|---|
| `acessos_app` | SIM (0064) | SIM |
| `adaptacoes_sugeridas` | SIM (0007) | SIM |
| `afiliado_cliques` | SIM (0027) | SIM |
| `afiliados` | SIM (0001) | SIM |
| `ai_prompts` | SIM (0012) | SIM |
| `ai_validator_vetos` | SIM (0015) | SIM |
| `alertas` | SIM (0007) | SIM |
| `api_budgets` | SIM (0035) | SIM |
| `api_calls` | SIM (0035) | SIM |
| `api_provider_snapshots` | SIM (0035) | SIM |
| `assinaturas` | SIM (0001) | SIM |
| `aulas` | SIM (0001) | SIM |
| `avaliacao_maes` | SIM (0001) | SIM |
| `avatares_membros_atipicos` | SIM (0001) | SIM |
| `ayla_daily_checkins` | SIM (0001) | SIM |
| `ayla_documentos` | SIM (0077) | SIM |
| `ayla_eventos_longitudinais` | SIM (0019) | SIM |
| `ayla_insights` | SIM (0001) | SIM |
| `ayla_message_templates` | SIM (0010, 0011) | SIM |
| `ayla_messages` | SIM (0001) | SIM |
| `ayla_padroes` | SIM (0019) | SIM |
| `ayla_preferences` | SIM (0001) | SIM |
| `ayla_proativo_log` | SIM (0019) | SIM |
| `ayla_send_log` | SIM (0001) | SIM |
| `ayla_silencio_estado` | SIM (0019) | SIM |
| `beta_invite_uses` | SIM (0008) | SIM |
| `beta_invites` | SIM (0008) | SIM |
| `bia_chunks` | SIM (0071) | SIM |
| `boas_praticas` | SIM (0001) | SIM |
| `campanhas` | SIM (0001) | SIM |
| `campanhas_destinatarios` | SIM (0001) | SIM |
| `categorias_optout` | SIM (0001) | SIM |
| `check_ins_diarios` | SIM (0001) | SIM |
| `check_ins_semanais` | SIM (0001) | SIM |
| `configuracao_geral` | SIM (0068) | **NÃO** |
| `configuracao_precos` | SIM (0001) | SIM |
| `configuracao_vozes` | SIM (0001) | SIM |
| `contato_inclusao` | SIM (0001) | SIM |
| `controle_acessos` | SIM (0001) | SIM |
| `conversas` | SIM (0001) | SIM |
| `crm_ayla_cadencia` | SIM (0058) | SIM |
| `crm_fase_scripts` | SIM (0057) | SIM |
| `crm_leads` | SIM (0055) | SIM |
| `crm_mensagens` | SIM (0055) | SIM |
| `cupons` | SIM (0001) | SIM |
| `dass21_aplicacoes` | SIM (0001) | SIM |
| `depoimentos` | SIM (0001) | SIM |
| `desenhos` | SIM (0040, APLI) | SIM |
| `diarios` | SIM (0001) | SIM |
| `eventos_app` | SIM (0006) | SIM |
| `eventos_membro` | SIM (0063) | SIM |
| `evolucao_snapshots` | SIM (0049) | SIM |
| `family_accounts` | SIM (0001) | SIM |
| `family_acessos` | SIM (0045) | SIM |
| `family_profiles` | SIM (0001) | SIM |
| `feedback_beta` | SIM (0008) | SIM |
| `feedbacks` | SIM (0056) | SIM |
| `galeria_imagens` | SIM (0001) | SIM |
| `historia_paginas` | SIM (0028) | SIM |
| `historias` | SIM (0001) | SIM |
| `links_vivos` | SIM (0001) | SIM |
| `meditacoes` | SIM (0041, APLI) | SIM |
| `membros_atipicos` | SIM (0001) | SIM |
| `mensagens_skill` | SIM (0001) | SIM |
| `onboarding_copy` | SIM (0059) | SIM |
| `output_types` | SIM (0001) | SIM |
| `papeis_cuidado` | SIM (0016) | SIM |
| `parceiros` | SIM (0001) | SIM |
| `perfil_vivo_familia` | SIM (0001) | SIM |
| `perfil_vivo_membro` | SIM (0001) | SIM |
| `pessoas_familia` | SIM (0016) | SIM |
| `planos` | SIM (0036) | SIM |
| `reflexoes_semanais` | SIM (0001) | SIM |
| `regras_definicoes` | SIM (0007) | SIM |
| `regras_eventos_log` | SIM (0007) | SIM |
| `regras_overrides` | SIM (0007) | SIM |
| `relatorios_gerados` | SIM (0001) | SIM |
| `rotina_tarefas` | SIM (0039, APLI) | SIM |
| `rotinas` | SIM (0039, APLI) | SIM |
| `sobre_plataforma` | SIM (0001) | SIM |
| `specialist_prompt_templates` | SIM (0001) | SIM |
| `subscription_accesses` | SIM (0001) | SIM |
| `sugestao_perfil_vivos` | SIM (0001) | SIM |
| `testes_usados` | SIM (0065) | SIM |
| `trial_legado_elegivel` | SIM (0084) | **NÃO** |
| `trilhas` | SIM (0001) | SIM |
| `user_events` | SIM (0050) | SIM |
| `verificacoes_whatsapp` | SIM (0080) | SIM |
| `videos_fundadora` | SIM (0001) | SIM |
**Leitura do resultado:**

- **87 de 87** tabelas de produção estão cobertas pelas migrations do git. **Nenhuma tabela existe no banco sem origem no git** — não há schema criado "na mão" pelo SQL Editor que tenha sobrevivido sem ser versionado.
- **2 tabelas estão no git e NÃO no banco** — ou seja, **duas migrations nunca foram aplicadas em produção**:
  - `configuracao_geral` (`0068_configuracao_geral.sql`, 27/07/2026) — tabela chave/valor com o número de WhatsApp da Ayla (`ayla_whatsapp`), lida pelo app para montar o link "falar com a Ayla" no fim do onboarding. Se o app já lê essa tabela, a leitura falha em produção.
  - `trial_legado_elegivel` (`0084_trial_legado_elegivel.sql`, 25/08/2026) — registro do direito ao primeiro teste das 96 contas que perderam o trial sem usar. A migration 0084 também redefine `iniciar_trial_se_apto()` para consultar essa tabela; como a função **existe** em produção, é preciso conferir **qual versão** está lá (a da 0081 ou a da 0084 — se for a da 0084 sem a tabela, a RPC quebra).

> **Pendência #1 para a auditoria:** confirmar no banco se `0068` e `0084` estão pendentes de aplicação e o que isso quebra hoje. Isso não pode ser respondido pelo repositório.

### 1.8 — FUNÇÕES: git × banco de produção (14 funções reais)

| FUNÇÃO | NO GIT? | NO BANCO? |
|---|---|---|
| `checar_teste_pelo_whatsapp()` | SIM (0065, 0066, 0069) | SIM |
| `current_family_account_id()` | SIM (0001, 0045) | SIM |
| `fn_ayla_evento_from_check_in_diario()` | SIM (0020) | SIM |
| `fn_ayla_evento_from_diario()` | SIM (0020) | SIM |
| `fn_ayla_evento_from_message()` | SIM (0020) | SIM |
| `handle_new_user()` | SIM (0004, 0045, 0047, 0051, 0065, 0066, 0082, 0083) | SIM |
| `hash_identificador()` | SIM (0065, 0066) | SIM |
| `increment_invite_uses()` | SIM (0008) | SIM |
| `iniciar_trial_se_apto()` | SIM (0081, 0084) | SIM |
| `is_admin()` | SIM (0001) | SIM |
| `registrar_teste_usado()` | SIM (0065, 0069) | SIM |
| `set_updated_at()` | SIM (0001) | SIM |
| `teste_ja_usado()` | SIM (0065) | SIM |
| `teste_ja_usado_por_outro()` | SIM (0069) | SIM |
**Correspondência perfeita: 14 de 14.** Nenhuma função existe no banco sem estar no git, e nenhuma função do git falta no banco.

Ressalva: a igualdade é de **nomes**, não de corpo. O cabeçalho da `0083` documenta explicitamente que o corpo de `handle_new_user()` em produção precisou ser capturado do Postgres porque reconstruí-lo a partir das migrations produziria a versão errada. Ou seja, para as funções muito reescritas (`handle_new_user`, `iniciar_trial_se_apto`, `checar_teste_pelo_whatsapp`) o git diz *que* a função existe, não garante que o corpo em produção seja o da última migration.

### 1.9 — Extensões: dependências do código

Extensões reais do banco: `pgcrypto`, `pgjwt`, `plpgsql`, `uuid-ossp`.

| Extensão procurada | Alguma migration ou código depende? |
|---|---|
| `pg_net` | **Não.** Nenhuma ocorrência em todo o repositório. |
| `pg_cron` | **Não.** Todo agendamento é externo (Vercel Cron via `apps/web/vercel.json`, 13 jobs — ver 6.1). Nenhum `cron.schedule` no SQL. |
| `vault` | **Não.** Nenhuma ocorrência. Segredos vêm de variáveis de ambiente. |
| `pg_graphql` | **Não.** Nenhuma ocorrência; todo acesso é via PostgREST/`supabase-js`. |
| `pg_stat_statements` | **Não.** Nenhuma ocorrência. |
| `realtime` | **Não.** Nenhum `.channel(`, `postgres_changes` ou `removeChannel` em `apps/web/src`. O app usa polling (ex.: `desenho-poller.tsx`), não Realtime. |

**Sobre `pgcrypto`:** o código *deixou* de depender dela. A `0065` usava `digest(...,'sha256')` no caminho do cadastro, e como `pgcrypto` vive no schema `extensions` (fora do `search_path` fixado em `public`), o trigger `handle_new_user` quebrou e o signup passou a responder HTTP 500. A `0066_hash_sem_pgcrypto.sql` reescreveu `hash_identificador()` usando `sha256()` + `convert_to()`, que são built-ins do `pg_catalog`. **Hoje nenhuma função de migration depende de `pgcrypto`** — ela pode ser considerada legado da `0001`.

**Sobre `pgjwt` e `plpgsql`:** nenhuma migration as declara. `plpgsql` é padrão do Postgres e `pgjwt` faz parte do stack padrão do Supabase (GoTrue) — ambas existem no banco por vir do stack, não do repositório. Isso é esperado, não divergência.

---

## 2. BACKBLAZE B2

### 2.1 / 2.2 — Ocorrências

Busca (case-insensitive) por `backblaze`, `backblazeb2`, `f004`, `B2_`, `s3.us-west`, `S3Client`, `@aws-sdk/client-s3`, `minio` em todo o projeto (excluindo `node_modules` e `.next`), incluindo `.ts`, `.tsx`, `.mjs`, `.mts`, `.json`, `.sql`, `.md`, `.yml`:

> **Nenhuma ocorrência.**

(Na primeira passada, `minio` trouxe falsos positivos apenas por ser substring da palavra portuguesa "domínio"; refeita a busca com fronteira de palavra, o resultado é vazio.)

Confirmações cruzadas:

- `apps/web/package.json` — não há `@aws-sdk/client-s3`, `backblaze-b2` nem `minio` entre as dependências. As únicas bibliotecas de armazenamento são `@supabase/supabase-js` e `@supabase/ssr`.
- `.env.example` e `apps/web/.env.local` — nenhuma variável com prefixo `B2_`, `S3_`, `AWS_` ou `MINIO_`.

### 2.3 — Variáveis de ambiente relacionadas

**Nenhuma.** Não existe nenhuma variável de ambiente de Backblaze/S3/MinIO no repositório.

**Conclusão da seção 2:** o repositório local **não tem nenhum vínculo com Backblaze B2**. Todo armazenamento de arquivo do app passa pelo Supabase Storage, bucket `imagens` (seção 4). Se o Backblaze aparece na auditoria externa (Hostinger/EasyPanel), ele está configurado **fora deste repositório** — muito provavelmente como backend S3 do próprio serviço de Storage do Supabase self-hosted, definido no `docker-compose`/EasyPanel, que não é versionado aqui (ver 6.3).

---

## 3. SUPABASE — URLS E AMBIENTES

### 3.1 — Variáveis com SUPABASE no nome, por arquivo

Arquivos de ambiente/config existentes no repositório:

| Arquivo | Existe? |
|---|---|
| `.env.example` (raiz) | **Sim** |
| `apps/web/.env.local` | **Sim** |
| `.env`, `.env.production`, `.env.preview`, `.env.development` | **Não existem** (e o `.gitignore` linhas 32–35 os ignora por padrão) |
| `apps/web/vercel.json` | **Sim** (só `crons`, sem bloco `env`) |
| `apps/web/next.config.ts` | **Sim** (só `turbopack.root` e `experimental.serverActions.bodySizeLimit`; nenhuma env) |

| Arquivo | Variáveis com SUPABASE (nomes) | Host (quando URL) |
|---|---|---|
| `.env.example` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | vazio (template) |
| `apps/web/.env.local` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | **`api-supabase.4oydba.easypanel.host`** |
| `apps/web/vercel.json` | nenhuma | — |
| `apps/web/next.config.ts` | nenhuma | — |
| `apps/web/package.json` | nenhuma | — |

Outros hosts em `apps/web/.env.local`: `NEXT_PUBLIC_APP_URL` → `localhost:3000` (arquivo de desenvolvimento local, como esperado).

Nomes completos de variáveis presentes em `apps/web/.env.local` (só nomes): `ANTHROPIC_ADMIN_API_KEY`, `ANTHROPIC_API_KEY`, `API_KEY_STRIPE`, `BETA_GATE_ENABLED`, `CRON_SECRET`, `KOLO_GERACAO_SECRET`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_BETA_GATE_ENABLED`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `OPENAI_ADMIN_API_KEY`, `OPENAI_API_KEY`, `POSTGRES_PASSWORD`, `STRIPE_PRICE_ID_ANUAL`, `STRIPE_PRICE_ID_MENSAL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `ZAPI_CLIENT_TOKEN`, `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`.

Nomes em `.env.example` (só nomes): `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL_LEVE`, `ANTHROPIC_MODEL_PRINCIPAL`, `AYLA_WEBHOOK_SECRET`, `CRON_SECRET`, `ELEVENLABS_API_KEY`, `KOLO_GERACAO_SECRET`, `N8N_WEBHOOK_BASE_URL`, `N8N_WEBHOOK_SECRET`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_POSTHOG_HOST`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `OPENAI_API_KEY`, `REPLICATE_API_TOKEN`, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SMTP_FROM`, `SMTP_HOST`, `SMTP_PASS`, `SMTP_PORT`, `SMTP_USER`, `STRIPE_PRICE_ID_ANUAL`, `STRIPE_PRICE_ID_MENSAL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_PROVIDER`, `ZAPI_CLIENT_TOKEN`, `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`.

**Divergências entre `.env.example` e `.env.local` que valem conferência:**

- `.env.local` tem, e o `.env.example` **não documenta**: `ANTHROPIC_ADMIN_API_KEY`, `OPENAI_ADMIN_API_KEY`, `API_KEY_STRIPE`, `BETA_GATE_ENABLED`, `NEXT_PUBLIC_BETA_GATE_ENABLED`, `POSTGRES_PASSWORD`.
- `.env.example` tem, e o `.env.local` **não define**: `AYLA_WEBHOOK_SECRET`, `N8N_WEBHOOK_BASE_URL`, `N8N_WEBHOOK_SECRET`, `ELEVENLABS_API_KEY`, `REPLICATE_API_TOKEN`, `NEXT_PUBLIC_POSTHOG_*`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_*`, `SMTP_*`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `WHATSAPP_PROVIDER`, `ANTHROPIC_MODEL_*`.
- ⚠️ `API_KEY_STRIPE` (em `.env.local`) e `STRIPE_SECRET_KEY` (no exemplo e também no `.env.local`) coexistem — nome duplicado/legado que vale limpar.
- ⚠️ `POSTGRES_PASSWORD` está no `.env.local`: é a senha direta do Postgres, usada por `apps/web/scripts/ayla-apply-migrations.mjs` para aplicar migrations por conexão direta. Só o **nome** é reportado aqui.

### 3.2 — Hosts diferentes entre arquivos?

**Não.** Existe um único host de Supabase em todo o repositório: `api-supabase.4oydba.easypanel.host` — instância **self-hosted no EasyPanel**, não `*.supabase.co`. Nenhum outro host aparece em `.env.example` (vazio), `vercel.json`, `next.config.ts` ou em qualquer `.md`/`.ts`/`.mjs`.

A única outra menção ao host está em `apps/web/scripts/ayla-apply-migrations.mjs:15`, dentro de um comentário, como exemplo do formato de `PGHOST`.

> Consequência para a auditoria: **os hosts de Production e Preview da Vercel não podem ser descobertos localmente** — o repositório só conhece o host do `.env.local` (desenvolvimento). Só o painel da Vercel responde 3.2 para os ambientes remotos.

### 3.3 — `createClient(` / service_role: server-side vs client-side

**Helpers centrais que constroem os clientes:**

| Arquivo | O que faz |
|---|---|
| `apps/web/src/lib/supabase/client.ts` | `createBrowserClient` — cliente **anon** para Client Components. Usa só `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`. |
| `apps/web/src/lib/supabase/server.ts:12` | `createClient()` — `createServerClient` com a **anon key** + cookies de sessão. Para Server Components, Route Handlers e Server Actions. |
| `apps/web/src/lib/supabase/server.ts:45` | `createServiceRoleClient()` — `createServerClient` com `SUPABASE_SERVICE_ROLE_KEY` (linha 51). Tem guarda em runtime: `if (typeof window !== "undefined") throw` (linhas 46–48). |
| `apps/web/src/lib/supabase/proxy.ts` | `updateSession()`, chamado por `apps/web/src/proxy.ts` (middleware). `createServerClient` com **anon key**, só para refrescar cookies. |

**Onde `SUPABASE_SERVICE_ROLE_KEY` é lido diretamente:**

- `apps/web/src/lib/supabase/server.ts:51` — o único ponto de uso real no app.
- `apps/web/src/app/api/health/route.ts:87` — apenas checagem booleana de presença (não expõe valor).
- ~30 scripts `.mjs` em `apps/web/scripts/` e `apps/web/coleta-2220.mjs:4` — scripts Node executados à mão, fora do runtime do Next.

**Server-side vs client-side:**

- `createServiceRoleClient()` é importado por **83 arquivos** de `apps/web/src`, todos Server Components, `route.ts` ou `actions.ts` com `'use server'`.
- **Nenhum arquivo com `'use client'` referencia `createServiceRoleClient` nem `SUPABASE_SERVICE_ROLE_KEY`** (verificado por varredura automática em todos os arquivos que citam qualquer um dos dois). Não foi encontrado nenhum caminho pelo qual a service_role chegue ao navegador.
- Client Components que usam Supabase usam exclusivamente o cliente anon de `lib/supabase/client.ts`: `src/components/auth/google-button.tsx`, `src/components/providers/auth-provider.tsx`, `src/hooks/use-subscription-gate.ts`, e as quatro páginas de `src/app/(auth)/` (`login`, `signup`, `recuperar-senha`, `redefinir-senha`).

**Observação de higiene (não é vazamento):** `apps/web/coleta-2220.mjs` é um script utilitário com acesso a `SUPABASE_SERVICE_ROLE_KEY` que mora na **raiz de `apps/web`**, fora de `scripts/`, e não está no `.gitignore`. Vale mover para `apps/web/scripts/`.

---

## 4. STORAGE

### 4.1 — Buckets referenciados no código

**Um único bucket: `imagens`.** São 7 chamadas `.storage.from("imagens")` no código, mais a constante central `BUCKET = "imagens"` em `apps/web/src/lib/storage/imagens.ts:18`. Nenhum outro nome de bucket aparece em nenhum arquivo.

### 4.2 — Uploads: cliente autenticado ou service_role?

Todos os uploads acontecem em código server-side (`actions.ts` com `'use server'` ou `lib/*` chamado por server actions/rotas). **Nenhum upload parte de um Client Component.** O cliente usado varia:

| Arquivo:linha | Cliente |
|---|---|
| `apps/web/src/lib/imagem/generate.ts:228` | `SupabaseClient` recebido por parâmetro — o chamador decide. Em `src/app/(app)/galeria/actions.ts:103` é chamado com o **service_role** (`gerarImagem(admin, …)`); em `src/lib/historias/gerar.ts:170` e `src/lib/ludico/gerar.ts:163` e `:217` é chamado com o **cliente de sessão**. |
| `apps/web/src/lib/ayla/rotina-guiada.ts:1079` | cliente por parâmetro — contexto do orquestrador da Ayla (webhook/cron, sem sessão de usuário): **service_role**. |
| `apps/web/src/lib/ayla/ponte.ts:84` | idem — **service_role**. |
| `apps/web/src/app/(app)/ludico/desenhos/actions.ts:88` | **cliente de sessão do usuário** (`createClient()` dentro de `requireFamily()`); só depois, na linha 114, usa `createServiceRoleClient()` para outra operação. |

Ou seja: **os dois modos convivem**. Upload feito pelo usuário (desenho da criança) usa a sessão e depende das policies; upload feito pela Ayla/geração automática usa service_role e bypassa RLS.

### 4.3 — Downloads: `createSignedUrl`, `getPublicUrl` ou `download`?

| Padrão | Onde |
|---|---|
| `createSignedUrl` | `apps/web/src/lib/storage/imagens.ts:48` (helper `assinarImagem`), `…/imagens.ts:67` (`createSignedUrls`, plural, em `assinarImagens`), `apps/web/src/lib/ayla/rotina-guiada.ts:1084`, `apps/web/src/lib/ayla/ponte.ts:91` |
| `getPublicUrl` | `apps/web/src/lib/imagem/generate.ts:234`, `apps/web/src/app/(app)/ludico/desenhos/actions.ts:93` |
| `.download(` | `apps/web/src/lib/ludico/gerar.ts:242`, `apps/web/src/app/(app)/historias/actions.ts:28` (sobre `createServiceRoleClient().storage.from("imagens")`, linha 23) |

O comentário de cabeçalho de `apps/web/src/lib/storage/imagens.ts:6-10` deixa a intenção explícita: o bucket `imagens` é **privado** por design (contém desenhos e fotos de crianças) e o padrão adotado é URL assinada de curta duração (`TTL_PADRAO`, linha 20, = 2h) gerada a partir do cliente de sessão, apoiada na policy de SELECT.

> ⚠️ **Inconsistência a revisar:** `getPublicUrl` ainda é usado em dois pontos logo após o upload (`generate.ts:234` e `ludico/desenhos/actions.ts:93`). Num bucket privado, `getPublicUrl` devolve uma URL que **não funciona** para terceiros — na prática é usada só como forma de montar o caminho. Vale confirmar se algum desses valores é persistido e depois servido diretamente.

### 4.4 — Há uso de `.update(` no storage?

> **Não. Nenhuma ocorrência de `.storage.from(...).update(` no código.**

As únicas operações usadas sobre o bucket são `upload`, `download`, `remove`, `createSignedUrl(s)` e `getPublicUrl`. **A ausência da policy de UPDATE em `storage.objects` (ver 1.5) não quebra nada hoje** — mas também significa que qualquer futura tentativa de sobrescrever objeto com `update()` falhará silenciosamente com 403 para clientes com sessão (o caminho service_role continuaria funcionando por bypass).

---

## 5. AUTH

### 5.1 — Provedores e fluxos realmente usados no front

| Fluxo | Onde | Status |
|---|---|---|
| **Google OAuth** | `apps/web/src/components/auth/google-button.tsx:18` — `signInWithOAuth({ provider: "google", … })` | **Em uso** |
| **E-mail + senha** | `apps/web/src/app/(auth)/login/page.tsx:52` — `signInWithPassword` | **Em uso** |
| **Cadastro** | `apps/web/src/app/(auth)/signup/page.tsx:87` — `signUp(…)`; linha 167 `signInWithPassword`; linha 223 `verifyOtp` | **Em uso** |
| **Confirmação de e-mail (token_hash)** | `apps/web/src/app/auth/confirm/route.ts:28` — `verifyOtp({ type, token_hash })` | **Em uso** |
| **Magic link entregue por WhatsApp** | `apps/web/src/app/auth/wa/route.ts:107` gera com `admin.auth.admin.generateLink`; linhas 114 e 130 consomem com `verifyOtp({ type: "magiclink", token_hash })` | **Em uso** |
| `signInWithOtp` | — | **Não usado** (nenhuma ocorrência) |
| Login por telefone (`phone:` no Supabase Auth) | — | **Não usado.** Todas as ocorrências de `phone` no código são do domínio WhatsApp/Ayla (`whatsapp_e164`, orquestrador), não do módulo de auth. O WhatsApp é canal de **entrega** do magic link, não fator OTP do Supabase. |

> Para a auditoria externa: isso confirma que o stack precisa de **Google como provedor externo habilitado no GoTrue** (`GOTRUE_EXTERNAL_GOOGLE_*`) e de **e-mail/SMTP funcionando** (confirmação e recuperação). Não precisa de provedor de SMS/telefone.

### 5.2 — URLs de redirect usadas no código

| Arquivo:linha | Valor |
|---|---|
| `apps/web/src/components/auth/google-button.tsx:21` | `` redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` `` |
| `apps/web/src/app/(auth)/signup/page.tsx:91` | `` emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` `` |
| `apps/web/src/app/(auth)/recuperar-senha/page.tsx:43` | `` redirectTo: `${window.location.origin}/redefinir-senha` `` |
| `apps/web/src/app/auth/wa/route.ts:110` | `` redirectTo: `${origin}/auth/wa` `` (server-side, `origin` derivado do request) |

Nenhum domínio está hardcoded — todos derivam de `window.location.origin` ou do `origin` do request. **Consequência prática para o GoTrue:** a allowlist de Redirect URLs do Supabase precisa cobrir todos os origins de onde o app é servido (produção, previews da Vercel, `localhost:3000`), com os caminhos `/auth/callback`, `/redefinir-senha` e `/auth/wa`. Previews da Vercel têm origin diferente a cada deploy — se a allowlist não usa wildcard, OAuth e confirmação de e-mail quebram em Preview.

Observação adicional: o destino final após `/auth/callback` vem do query param `next` (`apps/web/src/app/auth/callback/route.ts:17` → redirect na linha 57). Vale confirmar se há validação de allowlist nesse `next` (risco de open-redirect); não foi possível concluir a leitura completa dessa rota nesta coleta.

### 5.3 — `public\email-templates`

**Existe.** `apps/web/public/email-templates/`:

| Arquivo | Bytes | Modificado |
|---|---:|---|
| `confirmation.html` | 5.799 | 20/05/2026 |
| `recovery.html` | 5.198 | 20/05/2026 |

São os dois templates customizados (confirmação de cadastro e recuperação de senha). Estão em `public/`, ou seja, **servidos estaticamente pelo Next** — o GoTrue precisa ser apontado para eles (ou ter o HTML colado na config do Auth); não há nada no repositório que faça esse apontamento, porque a config do GoTrue não é versionada aqui (ver 6.3).

---

## 6. BACKUP / SCRIPTS / N8N

### 6.1 — Scripts de backup ou restauração

> **Não existe nenhum script de backup ou restore de banco no repositório.**

Busca por `pg_dump`, `pg_restore`, `rclone`, `supabase db`, `backup`, `restore`, `psql`, `cron`, `schedule` em todos os `.mjs`/`.mts`/`.ts`/`.yml` de `scripts/` (inclusive todos os subdiretórios de `scripts/bancada/`), de `apps/web/scripts/` e em `.github/workflows/`:

- `pg_dump`, `pg_restore`, `rclone`, `supabase db` — **nenhuma ocorrência**.
- `psql` — só em comentários de migration, como instrução manual: `supabase/migrations/0011_fix_ayla_message_templates_schema.sql:187` e `supabase/migrations/APLICAR_LUDICO_0039_0040_0041.sql:6`.
- `backup` — uma única ocorrência, em `scripts/protecao-verificar.mjs:221`, numa mensagem de log: *"Stash NÃO é backup. Conteúdo que importa vira commit em branch."* Esse script **não faz backup de banco**: é um verificador de git somente-leitura (`git status/log/rev-list/for-each-ref/stash list/ls-remote`) que avisa sobre trabalho local não versionado.
- `cron` — muitas ocorrências, **todas de cron de aplicação**, nenhuma de backup:
  - `apps/web/src/app/api/ayla/cron/route.ts` — endpoint chamado por scheduler externo, protegido por `CRON_SECRET`.
  - `apps/web/src/app/api/cron/exclusao-pagamento/route.ts` — cron diário de exclusão de dados por falha de pagamento.
  - `apps/web/vercel.json` — **13 jobs de Vercel Cron** (10 tipos de `/api/ayla/cron`, `/api/admin/uso/snapshot` às 09:00, `/api/cron/exclusao-pagamento` às 10:00, `snapshots` nos dias 1–3 de cada mês). Nenhum deles é backup.

**`.github/workflows/ci.yml`** — único workflow do repositório. Roda em push/PR para `main`, `ubuntu-latest`, timeout 15 min: checkout → Node 20 com cache npm → `npm ci` → `npx next typegen` → `npx tsc --noEmit` → `npm test` → `npx next build --webpack`. Todas as variáveis do job são **valores falsos** (`https://example.supabase.co`, `fake-service-role-for-ci`, linhas 14–29). **Não faz deploy, não toca banco real, não faz backup.**

**Como os scripts se conectam ao banco:** o padrão dominante (~90 scripts) é `createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)` — só nomes de variáveis, nenhum valor no código (ex.: `apps/web/scripts/diag-ayla.mjs:13`). A exceção é `apps/web/scripts/ayla-apply-migrations.mjs`, que aplica SQL por **conexão Postgres direta**: tenta `DATABASE_URL` e, se ausente, monta a conexão com `PGHOST` (derivado de `NEXT_PUBLIC_SUPABASE_URL`), `PGPORT`, `PGUSER`, `PGPASSWORD`/`POSTGRES_PASSWORD`, `PGDATABASE` (linhas 12–24).

> **Pendência #2 para a auditoria:** a rotina de backup do banco, se existe, vive inteiramente fora do git — no EasyPanel/Hostinger ou em n8n. Nada no repositório a documenta ou a testa. **Nenhum arquivo do repositório prova que existe backup.**

### 6.2 — Exports de workflow do n8n

> **Nenhum export de workflow n8n no repositório.** Nenhum `.json` com estrutura de `nodes` do n8n foi encontrado; os `.json` existentes são artefatos de bancada de prompts (`estado-manu.json`, `snapshot-*.json`, `scripts/bancada/**/resultados*.json`, `data/bia/corpus-pos-v1.json`).

O `.gitignore` confirma que isso é deliberado:

```
.gitignore:78-79
# n8n local data
n8n/.n8n/
```

**Menções a n8n no código (a integração existe, mas por URL configurável):**

| Arquivo:linha | Contexto |
|---|---|
| `.env.example:35-36` | `N8N_WEBHOOK_BASE_URL=` e `N8N_WEBHOOK_SECRET=` — vazios no template |
| `.env.example:30` | comentário "Fase 7 — Ayla (Z-API + n8n)" |
| `apps/web/src/app/api/ayla/cron/route.ts:35,48` | cron da Ayla "chamado por scheduler externo (n8n, Vercel Cron, etc.)" |
| `apps/web/src/app/api/ayla/webhook/route.ts:14,17` | webhook que "recebe mensagens do Z-API (direto ou via n8n)"; valida o header `AYLA_WEBHOOK_SECRET` "que o n8n manda" |
| `README.md:131-134` | "Scheduler (n8n / Vercel Cron / GitHub Actions) chama POST em `/api/ayla/cron?tipo=…` com `Authorization: Bearer $CRON_SECRET`" |

**Nenhum host de instância n8n aparece no repositório** — `N8N_WEBHOOK_BASE_URL` está vazio no exemplo e não é definido no `.env.local`. Como o `vercel.json` já agenda os 13 crons, é provável que o n8n seja hoje redundante para o agendamento, mas isso só o painel confirma.

### 6.3 — `docker-compose.yml`, `kong.yml`, `.env` do Supabase versionados?

> **Nenhum dos três existe no repositório.** Não há `docker-compose.yml`/`.yaml`, `kong.yml`/`.yaml`, `supabase/docker/` nem `.env` de stack Supabase em nenhum lugar da árvore (raiz, `apps/`, `packages/`, `scripts/`, `data/`, `supabase/`).

Consequência direta da pergunta feita: **não existem linhas `GOTRUE_EXTERNAL_GOOGLE_*` nem `GOTRUE_SITE_URL` em nenhum arquivo deste repositório.** Não há como conferi-las localmente.

O código confirma que a configuração do GoTrue é operada pelo painel do EasyPanel, não pelo git — comentário em `apps/web/src/app/(auth)/signup/actions.ts:19-22`:

> *"O lugar certo de desligar isso é `GOTRUE_MAILER_AUTOCONFIRM=true` no serviço Supabase Auth (Easypanel) — conferido em 31/08/2026 via `/auth/v1/settings`: está `false`. Mexer lá exige redeploy do stack do Supabase…"*

> **Pendência #3 para a auditoria:** toda a configuração de infraestrutura do Supabase self-hosted (compose, kong, GoTrue, backend de storage) vive só no EasyPanel. Não há infraestrutura como código. Uma reconstrução do stack do zero, hoje, depende inteiramente do painel e da memória — o git não ajuda.

---

## 7. DOCUMENTOS ANTERIORES

### 7.1 — Diagnóstico local e relatório da auditoria Vercel

Documentos cujo **nome** indica auditoria técnica/de produto:

| Caminho | Modificado |
|---|---|
| `docs/AUDITORIA-EXPERIENCIA-AGENCIA-2026-09-06.md` | 06/09/2026 16:31 |
| `docs/AYLA_AUDITORIA_PROMPT_MESTRE_2026-09.md` | 05/09/2026 15:29 |
| `docs/auditoria-plano-2026-08-10.md` | 15/08/2026 11:11 |
| `docs/auditoria-experiencia-rotina-2026-08-03.md` | 03/08/2026 10:10 |
| `docs/auditoria-ayla-prompt.md` | 23/07/2026 09:56 |

Documentos que mencionam **"vercel"** no conteúdo:

| Caminho | Modificado |
|---|---|
| `docs/PENDENCIAS.md` (592 KB) | 11/09/2026 19:53 |
| `docs/PENDENCIAS-ARQUIVO.md` | 20/08/2026 15:50 |
| `docs/bancada/prompt-vercel-rollout-geral.md` | 17/08/2026 10:02 |
| `docs/ativacao-gpt-controlada.md` | 06/08/2026 17:32 |
| `docs/cowork-frente-1-skills.md` | 17/05/2026 08:43 |
| `docs/cowork-karina-sprint.md` | 16/05/2026 22:33 |
| `docs/migracoes-chrome-prompt.md` | 08/05/2026 13:34 |

> ⚠️ Ressalva importante: a maioria das ~45 ocorrências de "diagnóstico" nos `.md` do projeto é **clínica** (TEA/neurodesenvolvimento), não de sistema. Não foram incluídas aqui como documento de auditoria técnica.

**Não existe, no repositório, nenhum "diagnóstico do código local" nem "relatório da auditoria Vercel" como documento autônomo.** Os dois artefatos citados no enunciado ou não foram salvos no repo, ou vivem fora dele.

### 7.2 — Hosts de `NEXT_PUBLIC_SUPABASE_URL` em Production e Preview, e variáveis divergentes

> **Não foi possível responder localmente.** Nenhum documento do repositório traz essa auditoria comparativa.

O mais próximo que existe:

- `docs/PENDENCIAS-ARQUIVO.md` — **PEND-003** ("Preview da Vercel vermelho há vários PRs", concluída em 08/08/2026): registra que `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` existiam **só em Production** e foram acrescentadas também ao ambiente **Preview** para destravar o build. Não traz o host nem um diff completo de nomes.
- `docs/PENDENCIAS.md:6323-6325` — **PEND-129**: pede conferir no painel da Vercel "só os NOMES, sem revelar valor" se `AYLA_WEBHOOK_SECRET`/`NEXTAUTH_SECRET` existem em produção. Também não é comparação Production × Preview.

Nenhum `.md` do repositório contém o host efetivo de `NEXT_PUBLIC_SUPABASE_URL` em Production ou em Preview. O único host conhecido localmente é o do `.env.local` de desenvolvimento (`api-supabase.4oydba.easypanel.host`, seção 3.1) — que **não** prova ser o mesmo usado em Production ou Preview.

---

## 8. RESUMO

### 8.1 — Pendências da auditoria × respostas encontradas

| PENDÊNCIA DA AUDITORIA | RESPOSTA ENCONTRADA | ARQUIVO-FONTE |
|---|---|---|
| O schema do banco está versionado? | **Sim, e integralmente.** As 85 migrations cobrem 87/87 tabelas e 14/14 funções de produção. Nada no banco foi criado fora do git. | `supabase/migrations/*.sql` |
| Há migrations no git ainda não aplicadas? | **Sim, 2.** `0068_configuracao_geral.sql` (tabela `configuracao_geral`) e `0084_trial_legado_elegivel.sql` (tabela `trial_legado_elegivel`) criam tabelas que não existem no banco. | `0068…sql`, `0084…sql` |
| Há risco na aplicação automática das migrations? | **Sim.** `0071_rollback.sql` e `0083_rollback_0082.sql` são reversões que moram na pasta de migrations; aplicação em ordem alfabética derrubaria `bia_chunks` e desfaria a 0082. Há ainda 3 prefixos duplicados (0023, 0043, 0071) e um arquivo sem prefixo (`APLICAR_LUDICO_…`). | `supabase/migrations/` |
| A policy de UPDATE do storage está faltando — isso quebra algo? | **Não hoje.** Confirmado no git que só existem policies de SELECT/INSERT/DELETE em `storage.objects`, e o código **nunca** chama `.storage.from(...).update(`. | `0005…sql`, `0043_imagens_bucket_privado.sql`, varredura de `apps/web/src` |
| O projeto usa Backblaze B2? | **Não, em nada do repositório.** Zero ocorrências de `backblaze`/`B2_`/`S3Client`/`@aws-sdk/client-s3`/`minio`/`f004`. Se o B2 existe, está configurado no EasyPanel como backend do Storage, fora do git. | varredura completa do repo; `apps/web/package.json` |
| Quantos buckets de storage existem? | **Um: `imagens`**, privado por design, servido por URL assinada (TTL 2h). | `apps/web/src/lib/storage/imagens.ts:18,20` |
| A service_role vaza para o cliente? | **Não.** Único ponto de leitura da chave é `lib/supabase/server.ts:51`, com guarda `typeof window !== "undefined"`. Nenhum arquivo `'use client'` referencia a chave ou o helper. | `apps/web/src/lib/supabase/server.ts:45-51` |
| Quais fluxos de auth precisam estar habilitados no GoTrue? | **Google OAuth + e-mail/senha + confirmação por e-mail + magic link.** Não há login por telefone/SMS. | `google-button.tsx:18`, `login/page.tsx:52`, `signup/page.tsx:87`, `auth/wa/route.ts:107` |
| Quais Redirect URLs precisam estar na allowlist? | `/auth/callback`, `/redefinir-senha`, `/auth/wa` — sempre sobre `window.location.origin`/`origin` do request, ou seja, precisam cobrir produção **e** cada origin de Preview da Vercel. | tabela 5.2 |
| Existem templates de e-mail customizados? | **Sim, 2:** `confirmation.html` e `recovery.html`. | `apps/web/public/email-templates/` |
| Existe rotina de backup versionada? | **Não existe nenhuma.** Nem script, nem workflow, nem menção operacional. | varredura de `scripts/`, `apps/web/scripts/`, `.github/workflows/` |
| Existe export de workflow n8n no repo? | **Não.** O n8n é referenciado só como scheduler/relay opcional, por `N8N_WEBHOOK_BASE_URL` (vazia). Os 13 crons reais são da Vercel. | `.env.example:35-36`, `apps/web/vercel.json` |
| O `docker-compose`/`kong.yml` do Supabase está versionado? | **Não.** Logo, `GOTRUE_EXTERNAL_GOOGLE_*` e `GOTRUE_SITE_URL` **não existem** em nenhum arquivo do repo. | varredura completa; `signup/actions.ts:19-22` |
| Quantos hosts de Supabase o código conhece? | **Um só:** `api-supabase.4oydba.easypanel.host` (self-hosted EasyPanel). Nenhum `*.supabase.co` em lugar nenhum. | `apps/web/.env.local`, `scripts/ayla-apply-migrations.mjs:15` |
| O código depende de `pg_net`, `pg_cron`, `vault`, `pg_graphql`, `pg_stat_statements` ou `realtime`? | **De nenhuma delas.** E `pgcrypto` deixou de ser dependência na `0066`. | seção 1.9 |

### 8.2 — O que NÃO foi possível responder localmente

1. **Hosts de `NEXT_PUBLIC_SUPABASE_URL` em Production e Preview da Vercel** e a lista de variáveis que diferem entre os dois ambientes (item 7.2). O repositório só conhece o host de desenvolvimento. **Só o painel da Vercel responde.**
2. **Se as migrations `0068` e `0084` estão de fato pendentes** e o que isso quebra em produção hoje — exige consulta ao banco.
3. **Qual é o corpo real das funções em produção**, em especial `handle_new_user()` (8 reescritas) e `iniciar_trial_se_apto()` (0081 vs 0084). O git prova o nome, não o corpo. Exige `pg_get_functiondef` no banco.
4. **Se existe backup do banco, com que frequência e onde é guardado** — nada no repositório documenta ou testa backup. Exige EasyPanel/Hostinger.
5. **Configuração do GoTrue** (`GOTRUE_EXTERNAL_GOOGLE_*`, `GOTRUE_SITE_URL`, `GOTRUE_MAILER_AUTOCONFIRM`, Redirect URLs allowlist, SMTP) — não versionada. Exige painel do EasyPanel / `/auth/v1/settings`.
6. **Backend de armazenamento do Supabase Storage** (se é disco local do EasyPanel ou um bucket S3/Backblaze) — invisível ao repositório. Exige o `docker-compose` do stack.
7. **Se os templates de e-mail de `public/email-templates/` estão de fato aplicados no GoTrue** — o apontamento não existe no git.
8. **Se o n8n ainda está em uso** e o que seus workflows fazem — nenhum export versionado.
9. **28 arquivos de `apps/web/src` não puderam ser lidos** nesta coleta (limite de profundidade da ferramenta de cópia: 8 pastas abaixo da raiz conectada, máximo 7). Nenhum é helper central de Supabase/Storage/Auth, mas dois merecem revisão manual: `app/api/admin/uso/snapshot/route.ts` (rota agendada por `vercel.json`) e `app/(app)/configuracoes/avatar/[id]/actions.ts` (possível chamada de storage). Lista completa:

```
app/(app)/configuracoes/avatar/[id]/actions.ts
app/(app)/configuracoes/avatar/[id]/avatar-form.tsx
app/(app)/configuracoes/avatar/[id]/avatares-galeria.tsx
app/(app)/configuracoes/avatar/[id]/page.tsx
app/(app)/dashboards/abordagem/[familyId]/actions.ts
app/(app)/dashboards/abordagem/[familyId]/copiloto.tsx
app/(app)/dashboards/abordagem/[familyId]/estado.tsx
app/(app)/dashboards/abordagem/[familyId]/page.tsx
app/(app)/dashboards/crm/ayla/page.tsx
app/(app)/dashboards/crm/config/cadencia-form.tsx
app/(app)/dashboards/crm/config/config-form.tsx
app/(app)/dashboards/crm/config/page.tsx
app/(app)/ludico/desenhos/[id]/desenho-poller.tsx
app/(app)/ludico/desenhos/[id]/page.tsx
app/(app)/ludico/desenhos/[id]/resposta-crianca.tsx
app/(app)/ludico/meditacao/[id]/ajustar-meditacao.tsx
app/(app)/ludico/meditacao/[id]/excluir-meditacao.tsx
app/(app)/ludico/meditacao/[id]/page.tsx
app/(app)/ludico/meditacao/[id]/print-button.tsx
app/(app)/ludico/rotinas/[id]/page.tsx
app/(app)/ludico/rotinas/[id]/rotina-editor.tsx
app/(app)/ludico/rotinas/assistente/actions.ts
app/(app)/ludico/rotinas/assistente/assistente-chat.tsx
app/(app)/ludico/rotinas/assistente/page.tsx
app/(app)/ludico/rotinas/semana/auto-refresh-semana.tsx
app/(app)/ludico/rotinas/semana/imprimir-semana.tsx
app/(app)/ludico/rotinas/semana/page.tsx
app/api/admin/uso/snapshot/route.ts
```

---

*Gerado em 12/09/2026 por leitura somente-leitura do repositório local. Nenhum valor de segredo foi copiado para este documento.*
