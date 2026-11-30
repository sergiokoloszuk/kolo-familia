# Google na prévia — preparação de 28/11/2026

**Veredito: BLOQUEADO para login real. Preparação local testada; nada ativado.**

## FATO

- Branch: `codex/dashboard-demo-20261201`; HEAD inicial e final desta fatia:
  `488d52f5bad3cff6861ce68370f44e6316c2218f`. Alterações desta fatia não commitadas.
- `main` remota consultada somente por SHA:
  `37d61eabceb63b1abddf834792aa7c7818f3e88f`. `origin/main` local está atrasada.
- A tela real de provedores do projeto `bufljbmabfknzynvgoti`,
  `kolo-familia-preview`, mostrou **Google DISABLED**. Painel Google mostra
  campos Client IDs, Client Secret e Callback URL; valores não copiados.
- O botão já existia, sem importação nas telas. O callback e os clientes
  Supabase já existem. Nenhum segundo sistema de autenticação foi criado.
- Login por senha foi preservado no componente `login-form.tsx`. A página
  virou invólucro servidor para passar somente um booleano ao cliente.
- O Google só é exibido quando coincidem ambiente Preview, branch aprovada e
  URL pública do banco exclusivo. Isso é uma trava de exibição, **não é prova
  de que o provedor está configurado nem de segurança do vínculo de contas**.
- O botão reaproveitado pede escolha de conta ao Google, usa PKCE/callback
  existentes e mostra erro tratado em falha. Nenhum e-mail pessoal está fixado
  em código, fixture, relatório ou configuração criada nesta fatia.
- Nenhum usuário, papel, identidade, configuração de Auth, variável, banco,
  migração ou assinatura foi alterado. Não houve merge, push ou deployment.
- A prévia anterior continua servindo o código anterior. Os trabalhos locais
  de Lúdico e comunicação permanecem separados e intactos.

## Testes e limites

- Baseline: formulário sem botão; snapshots dos dois arquivos preservados.
  Primeira execução da suíte nova falhou na importação do helper inexistente;
  isso não é uma execução individual dos casos antes da implementação.
- `DEPOIS.json`: **17/17**, zero pulados, fixtures e SDK simulados. Inclui
  produção, outra branch, outro banco, Lab, hostname falso, ausência de dados,
  escolha delegada ao Google, callback, falha do provedor e falha de rede.
- `REGRESSAO-AUTH.json`: **112/112**, zero pulados; testes de auth e portão de
  e-mail existentes. Nenhuma chamada real ao Google ou Supabase nesses testes.
- Typecheck do app: executado, exit 0. Lint dos cinco arquivos de código/teste
  desta fatia: executado, exit 0. `git diff --check`: exit 0.
- Build após esta fatia, interação mobile e OAuth real: **não executados**.
- Não se provou vínculo de identidades, acesso administrativo, isolamento
  entre famílias, ida/volta OAuth ou retomada de rotina. Testes locais não
  permitem fechar esses portões.

## INFERÊNCIA

O provedor desligado impede o login Google no banco de testes hoje. A PEND-160
documenta um risco histórico de vínculo por e-mail; sua descrição não prova
que a versão hospedada atual tem o mesmo comportamento. Tampouco a
documentação pública prova a configuração aplicada ao projeto.

## PROPOSTA / dependência concreta

1. Responsável configura OAuth Web no Google Cloud e no Supabase exclusivo,
   mantendo segredos nas respectivas interfaces. Callback público do projeto:
   `https://bufljbmabfknzynvgoti.supabase.co/auth/v1/callback`. Cadastrar somente
   as URLs de retorno da prévia autorizada; nenhum wildcard de produção.
2. Antes da ativação, conferir confirmação de e-mail e executar o negativo da
   PEND-160 com identidades fictícias. Não presumir que ocultar o botão mitiga
   vinculação de contas no backend. Não conectar a conta Google ao QA antigo.
3. Fazer build da fatia e preparar Preview sem carregar junto mudanças não
   homologadas do Lúdico. Revisar inventário antes de qualquer publicação de
   Preview. Não conceder papel pelo e-mail no código.
4. Karina entra diretamente no Google. Depois, conferir UID retornado, vínculo
   de família e permissão de suporte no banco de teste, mediante o procedimento
   de autorização de acesso. Nenhum acesso é concedido por esta preparação.

Dependências externas: credenciais OAuth/consentimento/URLs — Karina ou Lauro;
teste e integração isolada — Codex. Configuração de segurança e autenticação
pela interface exigem participação humana segundo a skill de Computer Use.

## Arquivos / origem / reversão

Todos abaixo têm origem nesta branch; nada foi importado de branch comercial:

| Arquivo | Mudança |
|---|---|
| `apps/web/src/app/(auth)/login/page.tsx` | Invólucro servidor, passa booleano |
| `apps/web/src/app/(auth)/login/login-form.tsx` | Formulário antigo preservado + botão condicional |
| `apps/web/src/components/auth/google-button.tsx` | Botão existente, escolha de conta, erros sem detalhes internos |
| `apps/web/src/lib/auth/google-preview.ts` | Trava de exibição por ambiente/branch/banco |
| `apps/web/src/lib/auth/google-preview.test.ts` | Casos negativos e positivo da trava |
| `docs/PENDENCIAS.md` | Adendo na ficha PEND-160, sem baixa |
| `outputs/google-preview-20261128/` | Snapshots, testes locais e evidências |

Rollback local: retirar só esta fatia pelos arquivos e hunks inventariados,
restaurando `page.tsx` e botão dos snapshots. Não usar reset global nem apagar
as alterações de outras frentes. Nenhuma migração, flag ou rollback de banco.

**PEND-160 atualizada, nenhuma pendência concluída, 0/11 gates Ayla fechados.**
G00 bloqueado; G01 parcial; G02 validação local pendente; G03 baseline
reprovada/candidata pendente; G04 consulta real pendente; G05/G06 preparação;
G07 regressão integrada/Preview pendentes; G08 avaliação pendente; G09 nova
inteligência não liberada; G10 validação integral de produção pendente.

Fontes técnicas consultadas: documentação oficial Supabase sobre
[Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) e
[vinculação de identidades](https://supabase.com/docs/guides/auth/auth-identity-linking),
mais documentação local Next.js de variáveis e redirects. Nenhuma fonte externa
foi usada como evidência de configuração efetivamente aplicada.
