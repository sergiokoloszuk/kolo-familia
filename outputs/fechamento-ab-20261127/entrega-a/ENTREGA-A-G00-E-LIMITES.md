# Entrega A — G00 e fronteiras das pendências

27/11/2026. **Veredito formal do G00: BLOQUEADO.** Falta comprovar o runtime e seu vínculo com banco/configuração/rota por canal, além do baseline operacional exigido. Isso é um bloqueio de evidência e acesso às fontes de ambiente; não demonstra que precisamos trocar a arquitetura.

**G00 não exige consertar previamente toda falha de memória, tradução ou concorrência.** Persistência/replay pertencem a G02; concorrência e desempenho após mudança, a G07; fidelidade do texto, a G03. Essas pendências podem impedir a aprovação/publicação da E1, mas não devem ampliar indefinidamente o critério de inventário do ambiente.

## Base desta entrega

- Branch `codex/ayla-e1-seguranca-local-20261126`.
- HEAD e referência local origin/main: `8a18707de242ca877842bf102b7dba08e47d1eaa`. Referência local não é uma nova leitura remota.
- Candidata: essa base **mais o patch E1 local não commitado**, restrito a estado-seguranca.ts e orchestrator.ts. Os hashes atuais e os hashes da base estão no contexto de MATRIZ-IMPEDIMENTOS.json.
- O patch não está comprovado em produção. Não é o PR168 e não incorpora por suposição melhorias de outras candidatas.
- Somente leitura e artefatos nesta pasta. Nenhum código funcional, PENDENCIAS ou flag foi alterado; banco, famílias e Stripe não foram consultados nesta entrega. Não foi chamado health. Não houve nova regressão ampla nem novos testes: foram reaproveitadas as saídas específicas já existentes.

## Fontes de runtime disponíveis sem novo login

Existe um registro institucional GitHub coletado anteriormente: main8a, status Vercel success e deployment Production 8074782492 de 26/11/2026. Ele demonstra registro de deployment, **não o alias atualmente servido, as variáveis resolvidas ou o destino efetivo da Z-API**.

Uma atualização opcional somente GET dos metadados GitHub foi tentada nesta entrega. Não houve resposta útil por rede/timeout. O resultado foi registrado sem erro bruto, valores de credenciais ou dados pessoais em FONTES-RUNTIME-LEITURA.json. A credencial existente, quando disponível, foi utilizada exclusivamente em memória; não foi copiada para o relatório. O registro anterior foi preservado e continua histórico. Atualizar esse mesmo registro não bastaria para encerrar G00.

No código, o endpoint que expõe commit/ref/ambiente é `/api/health`, em route.ts:199–203. Seu mesmo GET consulta Stripe em37–51,70 e204; **não foi usado**. HEAD não é uma alternativa garantida de leitura pura. O provider-check também não substitui inventário: ele pode chamar modelo e não prova o SHA servido. Não foi obtida evidência nova de painel de hospedagem ou provedor; esta entrega não afirma que uma sessão atual inexiste nem pede outro login como condição para continuar as frentes independentes.

O menor próximo passo é obter do operador já autorizado **metadados redigidos de ambiente e roteamento**, por leitura do controle existente. Não é necessário criar outro recuperador, biblioteca, banco ou endpoint para concluir esse diagnóstico.

## Matriz Web × WhatsApp

Legenda: **código** = comportamento visto na base/patch local; **institucional** = conteúdo de conexão já consultada; **não comprovado** = runtime publicado sem evidência suficiente.

| Item | Web | WhatsApp oficial / Legacy | O que falta para G00 |
|---|---|---|---|
| Versão servida | Registro histórico de deployment main8a; SHA do alias não comprovado | Mesmo limite; não comprovado que a Z-API chega nesse deployment | Alias → deployment imutável → SHA, por canal |
| Banco | createClient e service-role leem NEXT_PUBLIC_SUPABASE_URL no código | Webhook cria service-role pela mesma função; valor publicado não comprovado | Identidade não secreta do backend por deployment e vínculo com o snapshot institucional |
| Core/instruções | Núcleo de código via ia/prompt.ts:211 | Oficial resolve documento Core; Legacy usa núcleo de código | Confirmar caminho escolhido e versão/hash correspondente; Core de banco não prova instrução Web |
| Skills/referências | Router/contexto/recuperador rastreados em código | Decisor/catálogo e mesmo recuperador; oficial projeta DNA próprio | Catálogo/versão/IDs que o runtime carregou, sem pressupor uso semântico |
| Configuração | Provider/modelo dependem de ambiente | Seleção oficial/Legacy e pós-trial dependem de flags e contexto | Valores efetivos não secretos e alcance redigido, não conteúdo de listas de famílias |
| Rota | POST conversar/stream → prepararRespostaStream → provider | POST webhook → after → processInbound → ramo escolhido | Destino cadastrado na Z-API e vínculo com o runtime. Teste do processador não é prova do webhook HTTP |
| Latência | N=6 local; completa P50≈10.585ms, P95≈12.331ms, 0 falhas; primeira útil não medida | N=69 turnos de 7 conversas; decisor+gerador locais P50=5.611ms, P95=8.264ms, 0 falhas; primeira útil não medida | Medição operacional por canal, com fronteiras, amostra, exclusões e falhas |

O snapshot institucional anterior confirmou Core v12, SHA256 `d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`,372 BPs e13 skills. Isso confirma a conexão consultada; **não a identidade da conexão do runtime publicado**. CI/build com backend fictício também não prova esse vínculo.

## Registro objetivo de impedimentos

A matriz JSON contém os sete campos requeridos para cada item: branch/SHA; gate e impedimento; evidência com arquivo/linha/reprodução; menor correção/ação; teste de aceite; resultado; dependência/responsável. Abaixo está o resumo para decisão.

| ID | Item / gate correto | Evidência e estado | Menor ação necessária / aceite | Responsável |
|---|---|---|---|---|
| A01 | Runtime Web — G00 | **BLOQUEADO**: deployment histórico não prova alias servido | Leitura alias→deployment→SHA com instante; sem executar conversa | TI/hospedagem; Codex concilia |
| A02 | Runtime WhatsApp/Legacy — G00 | **BLOQUEADO**: alvo efetivo e ramo não comprovados | Relacionar configuração do provedor ao deployment. Oficial/Legacy são ramos; não presumir serviços separados | TI/Z-API/hospedagem |
| A03 | Banco por canal — G00 | **BLOQUEADO**: host institucional conhecido, vínculo publicado ausente | Ler apenas host/projeto/ambiente não secretos e comparar. Não precisa de família ou SQL de produção | TI/hospedagem; Codex |
| A04 | Configuração/instruções — G00 | **BLOQUEADO**: mecanismos vistos no código; valores resolvidos ausentes | Registrar provider/modelo/flags/alcances redigidos e origem/hash das instruções por canal | Operador do ambiente; Codex |
| A05 | Rota — G00 | Diagnóstico estático **encerrado**; vínculo operacional **BLOQUEADO** | Provar destino cadastrado→POST→after→processador no ambiente. Teste de logs mocka after e não prova execução inteira | Codex/TI |
| A06 | Baseline de latência — G00 | **BLOQUEADO** operacionalmente; métricas locais preservadas | Agregados sem conteúdo: canal, deployment, início, primeiro texto/aceite e fim, N/P50/P95/falhas. Primeiro aceite não certifica utilidade semântica | TI/observabilidade; Codex calcula |
| A07 | Persistência pós-envio — G02/G07 | Diagnóstico encerrado; falha reproduzida; correção **NÃO TESTADA** | Separar transporte aceito de estado salvo; propor reparo idempotente do registro faltante sem reenviar. Aceite: leitura posterior correta e falha explícita se reparo não ocorrer | G02/envio compartilhado/integrador |
| A08 | Replay depois de claim/falha — G02/G07 | Diagnóstico encerrado; mesmoID fica consumido; correção **NÃO TESTADA** | Retry restrito ao envio não aceito, reaproveitando registros existentes. Aceite: mesmoID falho recupera; mesmoID aceito não reenvia; aplicador não repete alterações | G02/integrador/transporte |
| A09 | Tradução nãoPT — G07/G03 | Comportamento caracterizado; eliminação da chamada **NÃO TESTADA** | Proposta mínima: texto de emergência por idioma previamente revisado no mecanismo existente, só nesse ramo. Alternativa é aceitar/documentar custo e risco. Aceite: número/prioridade preservados sem atraso por tradução | E1 + revisão de idioma/segurança |
| A10 | Concorrência completa — G07/G02 | Portão final/lote testados; duas execuções completas **NÃO TESTADAS** | Primeiro teste focal com barreiras e mecanismo real; não criar lock antes de reproduzir falha. Cobrir ordens, IDs, timestamps e falha de confirmação | G07/integrador, apoio G02 |

## Evidências específicas já executadas, sem repetir a regressão

1. Baseline de porta:13 testes, 5 passaram/8 falharam antes. Após o patch, a suíte focal consolidada registra os 13 aprovados. Os casos de acesso, CRM, dois filhos e membro null exercitam processInbound real com dependências simuladas.
2. Continuidade:6/6 aprovados na saída após ajuste de tipagem, sem mudar os oráculos. Provaram supressão pelo **portão final real** após inbound urgente, urgência fora do próximo lote e isolamento de duas famílias no mesmo BancoMemoria.
3. O teste de escrita posterior aceita transporte, provoca falha apenas em seguida e comprova: enviada=true; aylaMessageId ausente; outbound não salvo; estado de segurança não aberto. Esse teste verde **caracteriza a falha**, não a corrige.
4. O teste de transporte falho explicita o limite do replay: mesmo messageId já claimado não tenta novamente. Não afirmar recuperação idempotente que não existe.
5. es/en chamaram uma vez o cliente auxiliar falso por meio do tradutor real; nenhuma chamada conversacional. Não é zero modelo global nem prova da qualidade da tradução.

A regressão ampla anterior é apenas referenciada em E1-RESUMO.json; **não foi repetida nesta entrega**. Nenhum novo teste técnico, typecheck, lint ou build foi necessário para relatar esses fatos já preservados.

## O que pode ser encerrado e o que continua aberto

**Encerrados como diagnóstico local:** localização do ponto de interceptação; distinção entre envio e gravação; reprodução do replay consumido; contabilização da tradução; leitura estática das rotas; prova do portão final e do próximo lote no duplo.

**G00 continua BLOQUEADO:** identidade operacional de runtime/banco/configuração/rota e baseline por canal. Nenhum desses fatos é resolvido por4.383 testes locais ou pelo sucesso do build sintético. Não há prova atual nova de produção nesta entrega.

**G02/G07 continuam pendentes nos respectivos critérios:** integridade de escrita e retomada após falha; retry sem duplicação; concorrência de execuções completas/ambiente descartável quando necessário. O teste do BancoMemoria não comprova RLS, transação ou índice do Postgres, e nenhuma mudança pode cancelar retroativamente um envio já aceito pelo provedor.

Não há autorização nova de publicação. Para G00, o bloqueio principal é **acesso/vínculo da evidência**, e não uma correção arquitetural já demonstrada necessária. Para persistência/replay há comportamento incorreto ou incompleto reproduzido que pede correção localizada em outra frente. Para concorrência completa há, por enquanto, limite de cobertura; não um defeito universal comprovado.

Pendências a relacionar pelo integrador, sem edição nesta entrega: PEND-071, PEND-058, PEND-072, PEND-106/PEND-185, PEND-194 e PEND-215. Nenhuma ficha criada, modificada ou baixada por este agente. Nenhum gate completo encerrado. Reversão: apenas artefatos novos desta pasta; nenhum efeito operacional a desfazer.
