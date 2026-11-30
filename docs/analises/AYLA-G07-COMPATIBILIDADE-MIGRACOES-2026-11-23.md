# G07 — compatibilidade estática das migrações e APIs de identidade

23/11/2026. Frente B, somente leitura dos fontes; nenhum SQL executado, importação do app original, merge ou publicação. **PASSOU COM RESSALVAS para ausência de colisão direta nos objetos examinados; compatibilidade operacional ainda não comprovada.**

## Autoridade e fotografia

Original lido: `C:/Códigos SAAS/KOLO Família/Kolo Família`. O inventário de worktrees observado no checkout da missão associa esse checkout a `76dbad99286be6d20a9628c82ba0be2c8f909932`, branch `main`. Isso não equivale a `origin/main`, SHA remoto ou produção. A consulta Git dentro do original foi negada; a repetição com escalada foi interrompida e não retornou resultado. Não presumo que os arquivos estejam commitados nesse SHA: a autoridade desta comparação são os conteúdos lidos e seus hashes.

Local: HEAD `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b` mais WIP da missão. Comparação por parser TypeScript, sem executar código dos seis arquivos originais. Artefato: [compat-original-estatica.json](../../outputs/ayla-g07-sql-20261123/compat-original-estatica.json); reprodução: `node scripts/bancada/ayla-referencias/g07-compat-original-20261123.mjs`. A fotografia local de APIs é anterior ao refreeze V2; uma mudança posterior exige nova conferência por hash.

## Objetos SQL: comparação direta

| Fonte original | Objeto/efeito efetivo | Relação com a migração C2 local |
|---|---|---|
| `0087_boas_praticas_guia_de_teste.sql` | Coluna opcional `boas_praticas.guia_de_teste jsonb`; CHECK `boas_praticas_guia_de_teste_objeto` nulo/objeto, `NOT VALID`. Não popula nem publica conteúdo. | Não altera tabelas, colunas, índice ou função da identidade C2. A restrição não valida retroativamente todas as linhas existentes. |
| `0088_fiscal_alertas.sql` | Tabela `fiscal_alertas`, referências Stripe/tokens/estado; FK `family_account_id → family_accounts(id) ON DELETE SET NULL`; índice `(status, created_at)`; RLS sem policy familiar. | FK usa a família, mas não altera sua identidade, Perfil ou proveniência. O arquivo local de mesmo nome tem hash diferente: somente comentários iniciais diferem; SQL sem comentários é igual nesta comparação. |
| `0098_demonstracao_publica_identidade.sql` | Tabela própria `demonstracoes_publicas`; índices únicos telefone/token e índice de expiração; trigger próprio chama `public.set_updated_at()` existente. Quatro RPCs SECURITY DEFINER de OTP/primeiro valor, com search_path public e execução restrita a service_role. | A palavra identidade no nome não é a identidade das crianças. Os corpos escrevem exclusivamente em `demonstracoes_publicas`, sem FK/escrita em membros, Perfil ou proveniência. Não redefine `set_updated_at`. Depende da função e roles já existentes. |
| Local `20261123170000_identidade_proveniencia.sql` | Duas colunas `identidade_proveniencia jsonb NOT NULL DEFAULT '{}'`: `membros_atipicos`, `family_profiles`. Índice único parcial `membros_identidade_criacao_conversacional_uidx` em família + chave de criação conversacional. | Nenhum dos nomes/tabelas/índices novos coincide com os três arquivos originais examinados. Não redefine RPC, trigger ou policy comercial. `{}` é desconhecido, sem backfill de autoria/DOB. |

RPCs 0098 conferidas: `preparar_demonstracao_otp`, `finalizar_envio_demonstracao_otp`, `confirmar_demonstracao_otp`, `consumir_demonstracao_primeiro_valor`. Não é auditoria completa de segurança/comercial nem autorização para integrar a demo.

Hashes SHA-256 dos conteúdos:

| Fonte | SHA-256 |
|---|---|
| Original 0087 | `5e8cd042f32a2d16c1fa194caa5d58aaa13f7ed36cd1347a50d07fee4d353183` |
| Original 0088 | `d17843fbd1e0bae5ac0a9e43ea10c70def478f708a3409560bdeb8c48ccde632` |
| Local 0088 | `1ad92905aada48229867d2db8bd7917939b3ca41fd0ec79d15d6a4afe069860a` |
| Original 0098 e snapshot exato | `f41b3deae1a4bfeb7a034784952738652b9455c858691ca6cf300be40b0e1111` |
| Local C2 | `2cb7425cd1307bf2b2e47a707be9c4529ca4299ee38655ffea7548d021a98527` |

Snapshot autorizado entregue para ensaio isolado pelo integrador: [comercial-0098-snapshot.sql](../../outputs/ayla-g07-sql-20261123/comercial-0098-snapshot.sql). Hash idêntico ao original; não altera nem publica a biblioteca, demo ou migração.

Adendo posterior conferido: o integrador executou o ensaio DDL [compatibilidade-0098-c2.json](../../outputs/ayla-g07-sql-20261123/compatibilidade-0098-c2.json), criado às 18:44 UTC, **2/2 ordens passaram**: C2 antes de 0098 e 0098 antes de C2. Script `scripts/bancada/ayla-referencias/g07-compat-comercial-sql.mjs`. O ensaio é PGlite isolado com schema parcial, FK parental simplificada e roles vazios. Os checks do integrador incluem preservação dos triggers esperados, quatro RPCs criadas e flag RLS; RPCs/OTP **não foram executados**. Não é schema instalado, RLS/auth real, PostgREST, contrato comercial ou corrida multiconexão. B leu o resultado, não executou SQL. O ensaio não autoriza migração/publicação.

## Seis arquivos de API: preservação e acoplamento

| Arquivo sob `apps/web/src/` | Exports original → local | Constatação estática |
|---|---:|---|
| `app/onboarding/actions.ts` | 15 → 15 | Mesmos nomes, parâmetros e anotações públicas examinadas. |
| `app/onboarding/actions-conversacional.ts` | 5 → 5 | Mesmas assinaturas públicas; wrapper local resolve usuário e passa ator aos helpers. |
| `lib/onboarding/salvar-conversacional.ts` | 9 → 11 | `cpMembro` e `cpConcluir` acrescentam `usuarioId?: string`; retorno `Promise<SalvarResultado>` preservado. Dois helpers novos exportados de Perfil/contexto familiar. Tipos de entrada existentes preservados. |
| `app/(app)/configuracoes/membros/actions.ts` | 2 → 2 | Mesmas assinaturas públicas examinadas. |
| `app/(app)/painel/genero-actions.ts` | 2 → 2 | Mesmas assinaturas públicas examinadas. |
| `app/(app)/configuracoes/conta/actions.ts` | 6 → 6 | Mesmas assinaturas públicas examinadas. |

**Ressalva concreta de integração:** o parâmetro de ator é opcional no TypeScript, mas o helper local recusa a operação quando ele não vem. Os wrappers originais chamavam com quatro argumentos; os locais passam o quinto. Misturar wrapper original com helper C2 novo mantém compatibilidade sintática e falha fechado em runtime com sessão de identidade não comprovada. Integrar o conjunto coerente de chamador/helper, sem copiar código comercial para esta missão. Isso é mudança intencional de autorização, não prova de equivalência comportamental.

Igualdade de export/anotação `z.infer` não comprova igualdade de schemas/retornos inferidos, de todos os efeitos internos, do frontend original, build combinado ou smoke. Os hashes por arquivo original/local e diferenças completas estão no JSON; não substituem testes de contrato/runtime. Nenhum módulo original foi executado/importado.

## Limites, reversão e veredito

- Não há colisão direta identificada entre os objetos explicitamente lidos. `IF NOT EXISTS` não demonstra que uma instalação preexistente tenha definição compatível; a ordem com outras migrações, roles, grants, RLS, PostgREST e versões de schema exige ensaio/inspeção próprios.
- Não foram consultados banco, secrets, rede, produção ou histórico remoto. Não se afirma que 0087/0088/0098 ou C2 estejam instaladas. O ensaio isolado anterior de identidade (8/8) não cobre sozinho 0098 ou todas as ordens.
- Rollback C2 não deve dropar colunas com histórico novo. Remover índice não remove dados; escritores/leitores precisam de plano coerente. Reverter wrapper sem helper ou vice-versa pode bloquear onboarding.
- Nenhum `PEND-XXX` foi criado, atualizado ou concluído por B; integrador reconcilia esta evidência nas fichas existentes. Não há liberação de deploy nem fechamento G02/G07.

**Veredito: PASSOU COM RESSALVAS — inspeção estática entregue; execução combinada/instalação/compatibilidade operacional não comprovadas nesta entrega.**
