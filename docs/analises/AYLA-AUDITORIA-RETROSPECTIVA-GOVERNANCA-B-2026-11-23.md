# Auditoria retrospectiva Ayla — governança técnica B

23/11/2026. Escopo **INVESTIGAR/PROPOR**, anterior a qualquer acesso à amostra de 30–50 casos. **PASSOU COM RESSALVAS o inventário estático; BLOQUEADO o acesso a casos reais nesta frente.** A base legal e a avaliação de compatibilidade de finalidade pertencem à revisão jurídica/produto coordenada pelo integrador, não a este parecer técnico.

Não foram abertos outputs, tmp, exports, logs, QA, históricos, conversas, Perfis ou áudios de famílias. Não houve banco, API real, browser, leitura de credenciais/env, disparo, extração de PII, execução de expurgo ou modificação funcional. As referências a tabelas/campos abaixo são apenas nomes e corpos de código. A consulta documental de pendências não é prova atual de produção. Não foi usado material de famílias como exemplo.

## 1. Versão e limite da evidência

Checkout local: HEAD `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. Há trabalho local paralelo; esse SHA **não identifica sozinho o conteúdo dos arquivos nem a versão em produção**. Os hashes da fotografia consultada estão ao final. Nenhum remoto/runtime foi consultado.

Termos, Privacidade e Cookies exibem **23 de outubro de 2026**, respectivamente em `apps/web/src/app/(public)/termos/page.tsx:20`, `privacidade/page.tsx:20` e `cookies/page.tsx:21`. São textos existentes neste checkout; publicação, texto exibido a cada família, aceite efetivo e vigência no runtime continuam desconhecidos.

A ficha PEND-122 em `docs/PENDENCIAS.md:6774` registra “REDAÇÃO E FLUXOS PREPARADOS LOCALMENTE · VALIDAÇÃO JURÍDICA/PRODUÇÃO PENDENTE”. Seu adendo em :6796–6813 aponta dependência da migração 0097 e revisão de fornecedores/backup. Preservar essa distinção; não tomar o título/data da página como prova de deploy. Nenhuma PEND foi editada por B.

## 2. Finalidades declaradas e fronteira da auditoria

| Código/política, linhas | Declaração ou controle observado | Implicação técnica, sem decidir fundamento jurídico |
|---|---|---|
| `(public)/privacidade/page.tsx:37–68` | Necessidade/personalização; dados do responsável e da criança, podendo ser sensíveis. | A amostra pode conter dados sensíveis e de terceiros; não presumir que texto de conversa seja dado anônimo. |
| `privacidade/page.tsx:72–90` | Personalização com histórico/contexto; prestação do serviço; comunicação; **melhoria por análises agregadas ou anonimizadas** (:87–88). | A finalidade de melhoria está descrita com essa qualificação. Não comprova, por si, autorização para entregar conversas identificáveis a auditor/modelo. Jurídico deve definir o percurso permitido até eventual anonimização, antes do acesso. |
| `privacidade/page.tsx:94–108` | Fornecedores necessários à operação; dados não destinados a treinamento de modelos pela Kolo ou fornecedores; processamento de resposta é distinto. | Auditoria de qualidade, processamento para anonimizar, avaliação humana, envio a modelo externo e treinamento não podem ser tratados como operação única. Não executar novo envio com base apenas nesse texto. |
| `(public)/termos/page.tsx:33–35,112–118` | Declaração de maioridade/responsabilidade autorizada; tratamento dos dados da criança para **personalização**, considerando melhor interesse. | Declaração no texto não prova a legitimidade individual nem uma permissão específica de auditoria retrospectiva. Isso requer revisão jurídica, não inferência técnica. |
| `termos/page.tsx:90–104` | Reconhecimento do uso de IA e seus limites. | Reconhecer IA não equivale a aprovar treinamento ou toda reutilização posterior. |
| `privacidade/page.tsx:126–137` | Acesso, correção, exclusão, revogação e informações sobre compartilhamento. | O plano precisa prever como corrigir/retirar casos da amostra e derivados quando aplicável, sem manter cópias por conveniência. |
| `(public)/cookies/page.tsx:35–61` | Essenciais; análise de cadastro opcional; escolha por até 12 meses. | Consentimento de cookies/cadastro não demonstra consentimento para analisar conteúdo de conversas. Implementação do banner não foi auditada neste escopo. |

Os excertos descrevem **propósitos da política**, não mensagens reais. Não há neste inventário determinação de consentimento obrigatório, interesse legítimo, outra base legal, dispensa de consentimento ou validade jurídica dos termos.

## 3. Aceites e permissões: o que um registro pode provar

- **Migração 0009**, `supabase/migrations/0009_termos_aceite.sql:8–12`: dois carimbos na conta (`termos_aceitos_em`, `privacidade_aceita_em`). Sozinhos não identificam texto/versão/escopo.
- **Migração 0097**, `0097_aceites_e_marketing.sql:4–23`: versões na conta e histórico `aceites_documentos` com documento, versão, aceito, origem e data; FK/cascata para família e usuário. :25–45 limita leitura/inserção por usuário/família. A tabela não guarda snapshot/hash do texto efetivamente apresentado. Documento permitido é termos, privacidade ou marketing; não há tipo específico de autorização desta auditoria no enum lido.
- **RPC de aceite**, `0097...:77–133`: exige `auth.uid()`, resolve a conta do próprio usuário, fixa versão `2026-10-23`, preserva os carimbos iniciais com coalesce e acrescenta histórico. Não é uma trilha imutável de cada versão exibida; o carimbo inicial preservado e a versão atualizada devem ser interpretados com o histórico.
- **Rota**, `apps/web/src/app/api/me/aceitar-termos/route.ts:17–47`: autentica e checa erro/retorno da RPC. Contudo, corpo inválido vira `{}` (:26–32); ainda assim a RPC registra termos/privacidade como aceitos. Recebe data opcional do cliente, sem versão do documento no payload. **O registro isolado não demonstra apresentação do texto e ato humano.** Não foi reproduzida chamada; é limite observado do corpo do código, não achado sobre aceites de famílias.
- **Marketing**, `0097...:135–174`: RPC própria, escolha datada/revogável e atualização de categorias optout. Não reaproveitar esse opt-in para conteúdo de auditoria.
- **WhatsApp**, `apps/web/src/lib/whatsapp/porta.ts:103–170`: confirmação grava número e preferência, confere erros, preserva consentimento inicial e marca ativação. Não contém versão/propósito de autorização para auditoria retrospectiva. Em `lib/onboarding/salvar-conversacional.ts:261–287`, a caixinha não data esse consentimento e recusa mantém Ayla desativada; o ramo best-effort não é recibo jurídico. Não foram auditados UI nem comprovantes de confirmação.

**Conclusão:** existem estruturas reaproveitáveis de identificação, versão, origem e data. Não criar consentimento novo automaticamente, nem inventar que registros existentes cobrem o objetivo. Primeiro definir juridicamente o objetivo/escopo e o que precisa ser demonstrado; só depois planejar eventual verificação autorizada dos registros necessários.

## 4. Controles de acesso existentes e limites

| Fonte de código | Controle existente | Limite para a auditoria |
|---|---|---|
| `lib/auth/require-user.ts:8–39` | Usuário autenticado; contexto pela função de RLS. | Login não é permissão de auditoria transversal. |
| `supabase/migrations/0002_rls.sql:83–103` | `conversas`/mensagens Web escopadas à família; `ayla_messages` com leitura familiar e política admin. | RLS de canais difere; não presumir acesso global pelos mesmos caminhos. Verificar políticas efetivamente instaladas antes de qualquer leitura futura. |
| `0001_init.sql:68–90` e `lib/auth/require-admin.ts:9–26,34–45` | `is_admin()` considera registro ativo; guarda aceita os três papéis declarados. | Não há aqui decisão granular “auditor desta finalidade” ou autorização temporária. Um papel técnico amplo não resolve necessidade/finalidade. |
| `0045_co_acesso.sql:10–49` | Vínculo ativo; RLS resolve família vinculada antes da própria; contas mantêm escrita de dono. | Cofamiliar não é auditor de outras famílias. Revogação/cadastro e família efetiva precisam ser respeitados. |
| `lib/auth/require-dashboard.ts:21–42` | Guarda própria permite admin ou coacesso ativo, com falha fechada das consultas. | Acesso ao dashboard não demonstra que cada conteúdo é permitido a cada papel. Não se auditou tela com dados; não usá-la como atalho para extrair casos. |
| `lib/auth/current-family.ts:14–21` | Documento diferencia ações de conteúdo e fluxos somente de dono (exportar, aceitar termos etc.). | Conservar a distinção entre dono, cofamiliar e equipe. Não derivar alvo de auditoria do contexto de uma sessão familiar. |
| `0005_storage_imagens.sql` → `0043_imagens_bucket_privado.sql:18–61` | Migração posterior fecha bucket e escopa leitura/inserção por família. | A 0005 histórica não prova bucket público atual; a 0043 também não prova aplicação. Não abrir URLs assinadas/públicas nem mídia nesta etapa. |
| Crons `retencao-contas:15–27`, `exclusao-pagamento:26–37`; `lib/auth/segredo.ts:25–30` | Segredo ausente impede acesso; flags separam dry-run e exclusão. | Não foram lidos valores, invocados endpoints ou verificados agendamentos. Service-role pode ultrapassar RLS; capacidade do cliente não autoriza consulta. |

Não foi auditado todo consumidor, política posterior ou privilégio instalado. Não há alegação de isolamento validado em banco, trilha completa de acessos, MFA, criptografia, contrato de operadores ou revisão de identidades da equipe em produção.

## 5. Retenção declarada × implementação encontrada × prova ausente

| Categoria | Declarado | Implementação estática observada | Não comprovado / condição |
|---|---|---|---|
| Teste Black Friday sem assinatura | Privacidade :147–150: 30 dias após prazo individual da oferta. | `api/cron/retencao-contas/route.ts:59–95`: seleciona prazo vencido há 30 dias e não convertidos; checa acesso; depende de `BF2026_RETENTION_DELETE_ENABLED`. | Migrações, flag, frequência do cron, falhas e exclusão real desconhecidos. Não estender esse prazo a todo trial. |
| Exclusão solicitada com acesso pago | Privacidade :149–150; Termos :147–155: depois do período pago, sem 30 dias adicionais. | `configuracoes/conta/actions.ts:166–236`: autentica, cancela renovação e agenda; cron :29–56 confere prazo/acesso e depende de `ACCOUNT_DELETE_ENABLED`. | Agendamento/cron podem estar inativos; chamadas leem campos sem conferir todos os erros. Não garantir data efetiva de expurgo. |
| Exclusão solicitada sem período pago | Privacidade :143–145 oferece pedido na plataforma. | `conta/actions.ts:239–304`: cancela assinatura remanescente, registra ledger mínimo e apaga auth.user; confere erro do delete. | Ação não executada nesta auditoria. Remoção completa de derivados não provada. |
| Falha de pagamento | Prazos específicos não aparecem expressos nos trechos atuais de Termos/Privacidade auditados. | `lib/auth/assinatura.ts:21`: 7 dias; `api/cron/exclusao-pagamento/route.ts:36–108`: condição temporal/status e `DUNNING_DELETE_ENABLED`; cancela cobrança antes de excluir usuário. | Divergência documental a conciliar na PEND-122; flag/execução/erros atuais desconhecidos. |
| Conteúdo no banco | Privacidade :153–157: banco/arquivos ativos; exceções mínimas. | `0001_init.sql:27,365–412`: FKs cascata de usuário→família e conversas/mensagens. | Não auditados todos os FKs/tabelas posteriores, dados órfãos ou runtime; cascata SQL não equivale a apagar objetos de Storage/provedor. |
| Imagens/PDFs, mídia e fornecedores | Privacidade inclui arquivos ativos, fotos/áudios e fornecedores. | Controladores de exclusão lidos chamam `auth.admin.deleteUser`; não contêm enumeração/remoção de objetos Storage ou requisição de deleção em fornecedor. | Não prova ausência de outro mecanismo; **cobertura não demonstrada** nesses caminhos. Nenhuma URL/mídia acessada. |
| Backups | Privacidade :153–155: ciclo técnico de expiração, sem prazo numérico. | Nenhum mecanismo/contrato de ciclo foi verificado nesta frente restrita. | Expiração, retenção, restauração/reexpurgo e contratos pendentes de evidência autorizada. |
| Registro mínimo antifraude | Privacidade :154–157 admite finalidade restrita. | `0065_testes_usados.sql:25–54,104–107` e `0069_ledger_trial_telefone.sql:31–68,107–110`: hash de identificadores, RLS/uso service-role, vínculo pode virar nulo na exclusão. | SHA-256 determinístico de email/telefone **não comprova anonimização irreversível**; prazo/necessidade/acesso precisam de revisão própria. Não é corpus de avaliação. |
| Logs e derivados da auditoria futura | Política não especifica prazo desta futura amostra. | `lib/log.ts:41–68` escreve stdout e persiste conforme severidade/flag; payload livre, sem redator automático ou TTL no corpo. | Não foram lidos logs. Comentário para não logar PII não garante ausência; preview curto e IDs podem identificar. Prazo do novo lote/derivados ainda precisa ser definido antes da coleta. |

Não suspender expurgo ou reter dados que deveriam ser eliminados para facilitar a auditoria. A existência de dados hoje não demonstra que ainda podem ser selecionados amanhã.

## 6. Recursos que não devem virar uma exportação de auditoria automática

`apps/web/src/app/api/me/exportar/route.ts:12–25,28–94` é um direito de exportação do próprio usuário autenticado, com tabelas lidas por RLS. Não é extrator minimizado/anonimizado nem permissão de auditor transversal. O loop usa `select("*")` e não confere erros por tabela (:69–71), portanto vazio não prova ausência e a resposta não prova completude. Envolve tabelas que não são necessárias à avaliação de conversa. **Rota não invocada; nenhum export aberto.** Reutilizar no máximo o padrão de identidade/escopo após decisão, não seu dump.

`lib/log.ts:8–9` contém diretriz de não registrar PII; o corpo :43–68 aceita mensagem/payload como recebidos. Não transformar logs em amostra “já anônima”, nem pedir exports amplos para procurar casos. Nenhuma sanitização de conteúdo conversacional foi provada por esse helper.

Este levantamento não encontrou, **nos caminhos restritos efetivamente lidos**, controle específico que emita um pacote de casos minimizado, com revisão de reidentificação, permissão temporária, TTL/eliminação verificável e recibo da finalidade. Não é afirmação de inexistência em todo o repositório ou produção; a busca não se estendeu a conteúdo real ou outras frentes.

## 7. Condições propostas antes de liberar qualquer caso real

1. **Decisão de propósito e dono jurídico/produto.** Definir que se avalia qualidade do serviço, escopo temporal/canais, destinatários humanos/modelos e operações permitidas. Separar auditoria de treinamento. Determinar a base legal/necessidade e se algum aceite ou comunicação adicional é requerido. B não decide essa base.
2. **Comprovação documental mínima, autorizada.** Confirmar texto/versão realmente publicado, trilha de apresentação/aceite quando pertinente e revogações/restrições. Evidência inicialmente estrutural, sem conteúdo conversacional; autorizar separadamente qualquer acesso necessário.
3. **Plano de minimização antes de coletar.** Priorizar casos sintéticos. Se casos reais forem necessários e autorizados, selecionar 30–50 com critérios prévios, sem busca aberta para “achar bons exemplos”. Definir quais turnos mínimos e metadados são indispensáveis; excluir áudios/fotos, identificadores e tabelas clínicas/financeiras por padrão técnico proposto, sujeito à decisão do dono.
4. **Percurso de desidentificação aprovado.** Remover identificadores diretos e revisar identificação por combinação/contexto/terceiros; hashes de IDs apenas pseudonimizam vínculo, não garantem anonimato do texto. Quem processaria o original, onde, com qual permissão e por quanto tempo são decisões anteriores à extração. Não enviar bruto ao modelo para “anonimizar” sem decisão específica.
5. **Permissão operacional e isolamento.** Responsáveis nomeados por papel, privilégio mínimo, acesso temporário, canal de armazenamento aprovado e registro do ato de acesso sem copiar conteúdo sensível ao rastro. Sem sessão de família, conta real para teste, browser cliente ou service-role genérico como substituto de autorização.
6. **Retenção e eliminação verificáveis.** Prazo da amostra, derivados, chaves de vínculo, cache e eventual operador; bloqueio de exportação indevida; retirada/correção quando cabível e protocolo de incidente. Não criar segunda biblioteca com conversas ou fixture permanente de conteúdo identificável.
7. **Liberação em etapas.** Revisão jurídica/produto → prova de minimização com conteúdo sintético → checagem dos controles/execução permitida → acesso mínimo explicitamente autorizado → avaliação e relatório agregados → expurgo/recibo. Se uma condição faltar, manter **BLOQUEADO** o acesso real, avançando somente nos critérios e sintéticos independentes.

Essas condições são proposta para decisão, não um checklist já executado ou autorização tácita para coletar. A expressão “análise anonimizada” não dispensa provar o percurso e os riscos da preparação do conjunto.

## 8. Veredito e próximos donos

**PASSOU COM RESSALVAS:** inventário de políticas, aceites, guardas e retenção em código concluído no escopo restrito. **BLOQUEADO:** acesso à amostra real de 30–50 casos nesta frente, até decisão e evidências das condições aplicáveis. Não foi atribuída base legal final.

- **Confirmado em produção:** nenhum item nesta auditoria.
- **Confirmado em código:** textos datados; estruturas/RPC de aceites; autenticação/RLS/coacesso/admin; exportação do titular; caminhos de exclusão condicionados a flags; FKs selecionadas; registro mínimo/logging.
- **Ainda sem comprovação:** texto servido/vigente, aceites efetivos e legitimidade por caso, flags/cron/migrações instaladas, expurgo de todos os ativos/backup/operadores, anonimização, permissão de auditoria e condições contratuais de processamento.
- **Revisão jurídica/produto:** integrador, usando o fluxo jurídico indicado; não delegada ao inventário técnico B.
- **Achados para conciliação pelo integrador:** fragilidade de prova de aceite; finalidade/anonimização; limites de exportação/logger; cobertura/prazos de retenção e diferença dunning/documento. PEND-122 permanece a ficha relevante; PEND-092/118 são dependências já citadas, sem nova baixa ou status presumido por B.
- **Arquivos alterados:** somente este documento. Nenhum código, PEND, configuração, teste, migration, candidato ou relatório central modificado. Nenhuma publicação.

## Fotografia SHA-256 dos controles consultados

Hashes de código/política, sem registros ou conteúdo de famílias. Alguns arquivos foram lidos apenas em trechos de controle indicados; o hash cobre o arquivo para identificar a fotografia, não significa auditoria integral de cada módulo.

| Arquivo | SHA-256 |
|---|---|
| `apps/web/src/app/(public)/privacidade/page.tsx` | `4a61c524d5f8b7efe1440fac427f35045c9522f9e71fe9d3d92053221be13d46` |
| `apps/web/src/app/(public)/termos/page.tsx` | `8cb321a880aa655bab9add0b35f911c3c4e6cb342087a3af74db8934d17ce0e8` |
| `apps/web/src/app/(public)/cookies/page.tsx` | `de96d81ea3191f4eed395be9a6bed48b0bae955aa7c3b3de7a04054f1fd133fc` |
| `apps/web/src/app/api/me/aceitar-termos/route.ts` | `3d51fc4f7a0bba79f82c5e360b92315a51a475366601556e58e0f6de861adbfa` |
| `apps/web/src/app/api/me/exportar/route.ts` | `672c50682a6f7a93ea33abd1d6c5fd4c884a90db5c9880b79844fd95528275e9` |
| `apps/web/src/app/(app)/configuracoes/conta/actions.ts` | `c70ba3a8c9862186f61c210f64c74e49f52767ab798c19cc3be635af970fa0c7` |
| `apps/web/src/app/api/cron/retencao-contas/route.ts` | `d5839bdf80a05a85e9b1644170a4e34923a99ae777b78a422664d526df4b8f91` |
| `apps/web/src/app/api/cron/exclusao-pagamento/route.ts` | `540381c236084800757410a5eb58e596220360a8eec526ae043af6a61590270f` |
| `apps/web/src/lib/auth/assinatura.ts` | `141752a9e95e5f8d67fd7c133cf1a13838a352a36af9f106af9837a71b697401` |
| `apps/web/src/lib/auth/require-user.ts` | `ac80d5a9abea9e54e3bbdecabb1d68d7aaabd1163ddbd048cd5d67da5cab8267` |
| `apps/web/src/lib/auth/require-admin.ts` | `a7561625aede4524803684f7d2c94d89a4b148d3cb5268d46d2372175b720632` |
| `apps/web/src/lib/auth/require-dashboard.ts` | `8c337fe248102541ade5dd383596d821e5c24a6ba4e6c15ccff30118ba3b1c94` |
| `apps/web/src/lib/auth/current-family.ts` | `0c88fb7c836ea667ec86bfe9a8d50fa4fca0d25ea01222d96d1295b0f3b51aa7` |
| `apps/web/src/lib/auth/segredo.ts` | `ff233c8e1d703e89e1fa3f606ecb805caefbb523c36223c58da19c3c916f6c03` |
| `apps/web/src/lib/whatsapp/porta.ts` | `510eb913398501c5ecf340e83f3007e1c3f2e812e34fc32ec68ee8714494fe3a` |
| `apps/web/src/lib/onboarding/salvar-conversacional.ts` | `0b2a71292a7c5bdab55cc665fc025ae3012d2643015fbee140987815a5694a56` |
| `apps/web/src/lib/log.ts` | `a6b9618fee12ea2f4dbb3550f4a4336a7cd9614046af9c19a7333dc341978424` |
| `supabase/migrations/0001_init.sql` | `ff99999673316fcd83606a8e4968827f72ed357199a76b8454e3ff3e9383ea87` |
| `supabase/migrations/0002_rls.sql` | `c1db7885d0be270cf8b1d9008950f65d056a65404a01a1b3ea0bcd3cb65a2494` |
| `supabase/migrations/0009_termos_aceite.sql` | `61f7a38cb6e6d9460b62379e7b7397ff579cd58d8dfaf5132a1c4a63c78b7015` |
| `supabase/migrations/0043_imagens_bucket_privado.sql` | `b92b8cf12fd3f04a794f84b1358677110ade760114890941e6426a5d8fe4effa` |
| `supabase/migrations/0045_co_acesso.sql` | `1c267d58332a0e47037ddbac4a800f021fe90502fa52173a1e542d8179ab1178` |
| `supabase/migrations/0065_testes_usados.sql` | `2f7fd7f317a1d3c397fdcd02071d64579ba586230eee89de962e76007ad137e0` |
| `supabase/migrations/0069_ledger_trial_telefone.sql` | `440a76e5ff88cbc3ff1d3d66c09bb816516d797f096b1b770b719cf3167e5d65` |
| `supabase/migrations/0097_aceites_e_marketing.sql` | `67ade3e52c051216abe4cb43b2bc26f943f68ce195b05dba83dced3ee89298dd` |

## Adendo de acesso — carregamento de dashboard pode gerar processamento externo

Achado comunicado pelo integrador e conferido **somente nos três arquivos de código** indicados:

- `apps/web/src/lib/analytics/plano-analise.ts:37–44` busca até 300 planos recentes e filtra famílias internas. :50–58 também busca nomes para a apresentação; os nomes desse mapa não estão no `userMsg` mostrado.
- :61–71 monta `userMsg` a partir do **tema cru**, truncando cada tema em 200 caracteres. Truncamento não é redação/anonimização; o próprio texto livre pode conter identificadores. A instrução de mostrar somente padrões agregados (:66–70) atua sobre a **saída**, não prova desidentificação da entrada.
- :77–89 chama `getAnthropicClient().messages.create` com esse conteúdo. A função tem tentativa por modelos em sequência. Nenhuma dessas chamadas foi executada nesta auditoria.
- `apps/web/src/app/(app)/dashboards/comportamento/analise-planos.tsx:11–12` chama a análise durante o carregamento do componente com service-role, antes da apresentação. O parâmetro `isAdmin` não impede essa chamada naquele ponto.
- `apps/web/src/app/(app)/dashboards/comportamento/page.tsx:19,52–60` possui `requireDashboard` e carrega o componente em Suspense. **A guarda existe**; isso não torna o ato de abrir a tela uma consulta sem processamento externo, nem atribui autorização desta missão ao papel logado.

**Salvaguarda aplicável:** não abrir essa tela/rota, inclusive para uma inspeção chamada “somente leitura”, nesta fase. Pode haver leitura transversal e envio de texto livre a fornecedor durante renderização. Não declarar que isso ocorreu em produção, que o texto contém efetivamente PII ou que o fornecedor treinou com os dados; nenhum runtime/conteúdo foi consultado. O integrador é responsável pela ficha do achado e revisão de finalidade/contratos. B não alterou código/PEND.

Este adendo reforça a condição prévia de inventariar efeitos de páginas e controles antes de conceder acesso. Agregação do relatório final não equivale à anonimização do conjunto enviado ao processamento.

| Controle adicional conferido | SHA-256 |
|---|---|
| `apps/web/src/lib/analytics/plano-analise.ts` | `e56b74ea2b9261d9f47bb6d3ffeb4f290c8d80913b40fa679a40a4a29b0e2801` |
| `apps/web/src/app/(app)/dashboards/comportamento/analise-planos.tsx` | `4c8e6e1c942b8388f4d0a63cd833c46be2d98194af766e23fac67d1f59e676fc` |
| `apps/web/src/app/(app)/dashboards/comportamento/page.tsx` | `c7d0712e4c36061c6a159e84e84cfbd6f27e5659264e7d2bef833ba53a5a1ffe` |
