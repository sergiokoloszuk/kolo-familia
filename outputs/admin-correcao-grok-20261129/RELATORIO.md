# Admin e tráfego — correção local do feedback

Data: 29/11/2026. Branch: `codex/dashboard-demo-20261201`. Base observada: `b4fea6a309e514c966df97dc47aa6ab0f92a67dc`.

Veredito: **PASSOU COM RESSALVAS, somente local**. 43 testes focais passaram; lint terminou sem erros e sem avisos; diff-check passou. Não houve consulta nem escrita em banco, modelo, Preview, produção, Stripe, checkout, envio de mensagem ou deploy nesta entrega. Build/typecheck integrado ficam com o integrador.

## FATO — diagnóstico e mudanças

| Achado confirmado em código | Correção local | Prova |
|---|---|---|
| `carregarComportamento` excluía famílias admin, analista e explicitamente de teste, inclusive no banco isolado. O bloco `comportamentoAtual` as incluía, gerando recortes diferentes na mesma página. | Filtro explícito “Incluir contas de teste”, oferecido exclusivamente no Preview. Default continua excluindo. Mesmo parâmetro nos dois leitores, tanto em `/dashboards/comportamento` quanto em `/admin/comportamento`. Produção ignora `?testes=1`. | Casos de loader, tela real renderizada, exclusão/inclusão e guarda antes das consultas. |
| A tela de tráfego chamava o loader completo, que buscava nomes, afiliados, convites e e-mails de auth sem exibi-los. | Modo agregado evita quatro consultas de dados individuais/origem e as duas operações usadas por `emailsPorFamilia`. Não retorna listas de famílias nem leads individuais. | Duplo acusa consultas a `family_profiles`/`afiliados`; spy garante ausência da busca de e-mails; listas vazias. |
| Erros nas consultas principais eram descartados; arrays nulos viravam zero. | Erro explícito no loader, sem confirmar total zero. | Teste negativo com falha fictícia de `rotinas`. |
| O contador de avatar selecionava `id`, mas `0001_init.sql:507–515` declara `membro_atipico_id` como chave e não declara `id`. | Usa a chave real existente. Nenhuma migração. | Duplo rejeita coluna incompatível e verifica contagem e exclusão de QA. Não é prova do esquema publicado. |
| `/dashboards/comportamento` não mostrava o bloco de timer/avatares/retorno/planos V5.1 presente no Admin. | Reutiliza o mesmo helper no tráfego; apresenta somente contagens agregadas, com definições. | Renderização da página de tráfego e contrato de consultas. |
| `classificarUso` inferia “Teste” por estar vendo a tela no Preview, inclusive para registros marcados explicitamente como produção. | Classificação usa metadados da própria chamada. Sem metadados permanece “Origem sem confirmação”. | Contrastes produção explícita/Preview explícito/origem desconhecida. |
| Categorias sem chamadas desapareciam do painel. | Linhas mensais explícitas para Web, WhatsApp, demo, simulador, Plano, rotina, meditação, histórias, desenhos e avatar. Zero é rotulado “Sem chamadas registradas”. Não cria chamadas ou custos. | Controle vazio e preservação exata de grupos, chamadas e custos existentes. |
| Orçamento restante ignorava gasto conhecido em `api_calls` quando não havia snapshot. | Referência conservadora: maior gasto registrado entre as duas fontes, com rótulo de estimativa, sem chamar de saldo do provedor. Orçamento ausente e erro de leitura são diferentes. | Revisão de código; não exercitado contra provedor/banco. |
| Snapshot zero produzia delta 0%, potencialmente mostrado como confirmação. | Delta percentual indisponível se denominador zero. Explica escopos, UTC da comparação e limites da validação cruzada. | Testes zero/zero, gasto/zero e denominador positivo. |
| Ausência de snapshots mandava configurar chaves indistintamente. | Preview explica que o banco não tem leitura dos provedores e que isso impede validação cruzada; custo local registrado continua separado. Não acessa configuração nem valores de variáveis. | Revisão de código; caminho visual precisa conferir no Preview. |

As categorias de custo correspondem a call sites existentes: `lib/ludico/meditacao.ts`, `lib/historias/gerar.ts`, `lib/ludico/desenho.ts`, ações de avatar, `lib/demo/uso-api.ts`, `lib/ayla/experimental.ts`. Consulta de custo não prova geração concluída ou recurso salvo.

## Baseline e regressões

- `ANTES.log`: os nove testes de contrato novos tiveram **1 aprovação e 8 falhas** antes da correção. Cinco desses casos introduzem contratos propostos (linhas completas e delta explícito), não incidentes de produção reproduzidos.
- `DEPOIS-FINAL.log`: **43/43**, sete arquivos de teste, sem falha/pulo. Casos adicionais verificam páginas reais renderizadas, guarda de autorização e schema/recorte dos contadores com duplos.
- O teste antigo de classificação de Preview foi ajustado explicitamente: antes, o ambiente da tela era considerado prova de origem; agora a fixture precisa declarar `ambiente: "preview"`. Os novos contrastes preservam o caso sem metadados como desconhecido. Nenhum oráculo foi mudado para ocultar falha observada.
- `LINT.log`: lint focal sem saída de erro/aviso. `git diff --check` focal saiu 0.

## Lentidão — FATO e limites

- `app/admin/page.tsx` já faz cinco contagens em `Promise.all`, depois de `requireAdmin`. O layout Admin não busca métricas adicionais. Não foi alterado.
- A guarda requer autenticação e consulta de permissão; não foi removida nem posta depois das consultas.
- O modo agregado elimina a busca serial de e-mails e quatro consultas de detalhes. O novo bloco de uso acrescenta suas contagens. **Não foi demonstrada redução no total de latência**, e nenhum P50/P95 de rede foi medido.
- Fora do filtro QA, ambos os helpers ainda consultam `familiasInternas` separadamente. Oportunidade de compartilhar leitura no request, em etapa focal posterior se a medição mostrar necessidade.
- Portanto o relato de 5–8 segundos continua pendente de medição autenticada no Preview, separando TTFB, autorização, queries e render. Tempo do Vitest não é latência do produto.

## Pendências para o integrador

1. Validar typecheck/build conjunto e revisar o diff antes de commit. Esta frente não fez commit nem publicou.
2. No Preview isolado, abrir `/dashboards/comportamento`, comparar filtro desligado/ligado usando somente QA e conferir timer, avatar, rotinas, Web, planos e telas; conferir `/admin/uso-api` com dados já autorizados. Não existem resultados hospedados produzidos nesta frente.
3. `trackEventServer` (`lib/analytics/track.ts`) aguarda `insert` mas não confere `error`; a API pode deixar uma lacuna silenciosa no tracking. Achado por leitura, não incidente reproduzido. Corrigir requer escopo separado do relatório agregado.
4. O escritor existente `salvarBudget` ainda não confere resultado do `upsert`; não alterado nesta entrega, nem executado. Deve receber prova própria antes de considerar confirmação de salvamento validada.
5. Loader histórico de comportamento segue sem paginação. As somas podem depender do limite de retorno do servidor em bases grandes. Testes atuais não demonstram cobertura de acervo acima desse limite.
6. `familiasInternas` descarta erros de suas três consultas; falha de classificação ainda precisa de contrato explícito. Não foi alterado nesta frente compartilhada.
7. As demos não têm FK de família no contrato atual. A contagem de demos é explicitamente separada do filtro de famílias, sem inferir vínculo por telefone. A conciliação/vínculo pertence ao integrador (`demo-conversao.ts`).

Nenhuma PEND foi editada pelo subagente. Integrador pode relacionar a **PEND-127** (atribuição/recortes) e **PEND-259** (demonstração) sem encerrá-las por estes testes locais. `PEND-206` fala de custo do extrator; não teve seu objetivo concluído por esta mudança de apresentação.

## Reversão e arquivos

Reverter apenas os onze caminhos do manifesto ao estado anterior, preservando WIPs alheios. Não há alteração de esquema, flag ou dado para desfazer. Os testes são estritamente fictícios. Sem mudança em Público, tabs, CRM, landing, Plano, Lúdico, checkout, Stripe ou infraestrutura.

**INFERÊNCIA:** a exclusão das contas de QA explica o padrão relatado de números zerados; confirmação sobre os dados concretos do Preview exige a conferência hospedada.

**PROPOSTA:** validar esta fatia no Preview, medir o carregamento autenticado e tratar separadamente as lacunas de tracking/escrita/paginação, sem inventar contagens retroativas nem ampliar a coleta por inferência.
