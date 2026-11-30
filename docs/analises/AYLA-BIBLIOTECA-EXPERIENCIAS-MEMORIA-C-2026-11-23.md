# Biblioteca de Experiências — integração com memória e continuidade

23/11/2026. Revisão C exclusivamente documental de contratos locais. Não implementa Caminhos Vivos, não altera aplicação, contrato público, migração ou PEND. A revisão semântica das novas simulações continua prioritária quando as saídas estáveis forem entregues.

**Veredito: PASSOU COM RESSALVAS para o mapeamento e a proposta; integração da Biblioteca NÃO PROVADA.** A fundação C2 local preserva origem e estados do conhecimento do Perfil. A conversa já tem mecanismos de objetivo e continuidade. Isso permite propor reaproveitamento, mas não comprova seleções múltiplas duráveis, foco persistido da Biblioteca, combinados reencontráveis ou memória de toda estratégia. Os stubs longitudinais não podem ser apresentados como funcionalidades prontas.

O documento responde ao recorte memória/continuidade. O conceito do produto, as perguntas de descoberta e os contratos externos da Biblioteca ficam nas frentes do integrador e B. “Contexto suficiente” significa informação que permite ajudar naquele caso, não preenchimento obrigatório de campos ou de um número de perguntas.

## 1. Quais contratos existem e até onde chegam

| Peça local e prova por leitura | O que já representa | Limite para a Biblioteca |
|---|---|---|
| `lib/conhecimento/fato.ts:143–204`, `FatoAceito:231` | Fonte resolvida no servidor com ID, família/membro, papel e data; natureza `relato/hipotese/leitura/sugestao/tentativa/resultado/desconhecida`, certeza e temporalidade separadas. Citação é conferida dentro da cláusula da fonte. | Âncora literal não prova certeza. Origem Ayla não é familiar. Seleção de um tema não pode produzir diagnóstico ou experiência da criança por inferência. As classificações determinísticas não demonstram compreensão universal de linguagem. |
| `lib/kolo-vivo/conhecimento.ts:9–136` | Envelope v1 nos próprios JSONs de domínio do Perfil: contribuições com IDs, origem, datas, estado, relações de substituição, retirada integral/parcial e recibos de operação. Versão inválida/futura falha sem virar legado vazio. | É autoridade para fatos/relatos do Perfil, não uma fila genérica de experiências. Não criar campos de domínio falsos para acomodar jornada. Legado sem fonte continua desconhecido. |
| `lib/kolo-vivo/incorporar.ts:170–291` | Aplicadores comuns de membro/família; planner puro no snapshot lido, fonte autorizada, validação antes de replay, CAS por `updated_at` e conferência de erro/linha escrita. | Escopo é o Perfil daquela entidade; não há transação global com fila, material ou feedback. Não é garantia automática para todas as portas legadas ou produção. |
| `lib/kolo-vivo/propostas-web.ts:9–17, 51–100`; `confirmar-web.ts:10–99` | Vários IDs selecionados podem ser confirmados dentro de um grupo existente e de uma origem/conversa/alvo; conteúdo e fontes são relidos no servidor. Destinos atuais: Perfil ou diário. | Essa seleção é **revisão de propostas factuais**, não escolha de experiências nem aceite de estratégia. Não usar a fila para um novo propósito sem demonstrar contrato compatível. |
| `lib/kolo-vivo/recibo-conhecimento.ts:5–26`; `contexto-conhecimento.ts:27–72` | Replay confere contribuição vigente, fonte e projeção; contexto distingue sugestão, hipótese, tentativa, resultado, retirada e legado. Metadados não viram texto solto de memória. | Guardas por escritor/leitor precisam continuar ligadas. Um status da fila aprovado não substitui o recibo do Perfil nem autoriza ressuscitar retirados. A projeção contextual é limitada, não todo o histórico. |
| `lib/kolo-vivo/interesses.ts:62, 141, 182, 222` | Leitura por item/coleção e planejadores de edição/enriquecimento; separa interesses atuais, históricos, incertos e candidatos legados, além de evitar operacional. Pedido de tema de história é distinto de informar preferência atual. | Escolher um tema da Biblioteca não comprova gosto da criança ou preferência estável da mãe. Não reutilizar listas de temas como se fossem seleção de percurso. |
| `lib/conducao/continuidade.ts:38–61, 69–149` | Extrai pergunta/opções da última fala; interpreta respostas curtas e múltiplos números como “1 e 3” com relação à oferta recente. Número sem lista não deve ser ligado a uma lista antiga. | Derivação textual, sem IDs de experiências, versão da seleção, fila durável ou resultado por opção. `ultimaPergunta` preserva a última interrogativa, não um contrato estruturado de todas as lacunas agrupadas. |
| `lib/conducao/objetivo.ts:188–205, 243–306` | Objetivo-raiz, barreiras e contexto; `FocoAtual` tipa origem familiar especificada ou proposta confirmada. `objetivoDaConversa` retorna `focoAtual:null` nesta fatia. | Há desenho para foco confirmado, mas não um foco persistido de Biblioteca. Recência de uma descrição ou tema sugerido pelo modelo não prova decisão da família. |
| `lib/conducao/estado-do-turno.ts:45–59, 83–155, 214–260` | Sujeito, pergunta, artefato pendente, perguntas recentes e acompanhamento de plano. Distingue conhecido, nenhum e não rastreado. | Não contém lista de seleções de experiências. Oferta e correções aparecem como não rastreadas neste contrato. Correções já existem no C2 local, mas este campo do estado não as resume automaticamente. Resultado lido é de plano, não de qualquer estratégia mencionada. |
| `lib/ayla/manual/memory.ts:83–170, 255 em diante` | Tipos de eventos, padrões e resumos; `registrarEvento` e `avaliarPadroes` lançam `NOT_IMPLEMENTED`. | Não é gravador funcional de experiências. Um enum, comentário ou interface não comprova que eventos sejam emitidos, lidos ou revisados pela família. |
| `lib/ayla/manual/strategies.ts:39–79, 121 em diante` | Tipos de estratégia testada, resposta percebida e resumo derivado; `registrarEstrategiaTestada` e `resumirEstrategiasDoMembro` são stubs. | `origem:ayla_inferiu` no tipo não pode autorizar resultado confirmado. IDs/nomes e resposta percebida previstos não substituem fonte literal, aceite, execução e contexto separados. |
| Migrações `0019_ayla_manual_v2_foundation.sql:28, 88`; `0020_ayla_eventos_etl.sql:134, 245, 320` | Definem tabelas de eventos/padrões e ETL por `AFTER INSERT` de mensagens, diários e check-ins; `source_key` é deduplicável. | SQL no repositório e afirmação histórica no README não comprovam instalação/runtime atual. INSERT não reconcilia automaticamente edição, correção ou exclusão da fonte. Não transformar ETL em segunda autoridade factual. |

Os caminhos da tabela são relativos a `apps/web/src/`, exceto migrações em `supabase/migrations/`. Foram conferidos corpos e retornos relevantes; comentários antigos não prevaleceram sobre implementação. O inventário das portas e as provas anteriores estão no [inventário unificado C2](AYLA-G02-INVENTARIO-UNIFICADO-FINAL-2026-11-23.md) e na [consolidação G07](AYLA-G07-C2-CONSOLIDACAO-2026-11-23.md). Seus testes não foram reexecutados nesta entrega.

## 2. Estados que a integração não pode confundir

As linhas abaixo são distinções de produto e de interpretação, não um novo schema persistido. Algumas possuem suporte parcial no código atual; as lacunas aparecem na última coluna.

| Acontecimento ou fala | O que autoriza concluir | O que não autoriza | Reaproveitamento e lacuna |
|---|---|---|---|
| Seleciona “mercado” e “comunicação” | Quer explorar esses assuntos, se o ato e o membro estiverem claros | Aceitou estratégias dos dois temas, tem dois diagnósticos ou deve executar duas tarefas | Continuidade reconhece múltiplas opções textuais. Seleção de conteúdo com IDs/versão e retomada durável ainda não está demonstrada. |
| “Quero começar pela fila” | Escolha atual explicitamente relatada | Abandonou os outros temas ou autorizou qualquer material | Reusar distinção objetivo/foco. Preenchimento/persistência desse foco e do restante selecionado continuam futuros nesta integração. |
| Ayla sugere “vamos começar pela fila?” | Há uma proposta de foco | A família confirmou foco ou aceitou estratégia | Contexto pode preservar sugestão; não elevar a escolha do modelo a decisão da mãe. |
| “Não quero cartões” | Recusa desse recurso no contexto | Recusa ajuda, incapacidade da família ou resultado negativo de uma tentativa | C2 e leitores podem preservar conteúdo qualificado; adaptação local já tem guardas de recusa/replay. Não há um contrato universal de recusa por experiência da Biblioteca. |
| “Gostei da ideia” / “quero saber mais” | Receptividade ou pedido de aprofundamento | Tentativa, aceite inequívoco de um combinado ou eficácia | Manter como fala da mãe e orientação da conversa; não lançar evento `estrategia_testada`. |
| “Vou tentar amanhã” | Intenção/planejamento e possível aceite específico, conforme o referente | Execução hoje, resultado, lembrete criado ou tarefa salva | Aceite específico precisa ser ligado à proposta; área universal de combinados ainda é proposta G05/G06. |
| “Tentei ontem” | Tentativa relatada naquele contexto | Ajudou ou não ajudou, duração/frequência não contadas | Natureza `tentativa` no C2 dá suporte local; estratégia aplicada e episódio precisam de vínculo real para agregar resultados. |
| “Ficou comigo, não repetiu e eu gostei” | Participação, ausência de repetição e satisfação da mãe | Ganho de linguagem, eficácia da estratégia ou nota por estrelas | Preservar dimensões separadas. Refletir sobre o observado não permite completar um resultado ausente. |
| “Nomear produtos não aliviou naquele caixa” | Resultado percebido da tentativa naquele episódio | Estratégia universalmente ineficaz ou criança incapaz de participar | Natureza `resultado` e contexto ajudam. Não reutilizar a mesma proposta como novidade sem considerar o retorno. |
| “Prefiro exemplos completos” | Preferência da responsável sobre o modo de ajuda, se esse for o sentido | Interesse da criança em certo brinquedo ou aceite de uma intervenção | Alvo e domínio precisam ser próprios da informação. Não guardar preferência de interface como habilidade infantil. |
| “Agora escolhe trens; animais eram antes; talvez dinossauros” | Relato atual, histórico e hipótese distintos | Todas as opções atuais e confirmadas | Leitor de interesses C2 suporta essa distinção localmente, com origem/datas por contribuição, sem renovação pela data geral do Perfil. |

Uma seleção pode mudar sem que isso apague fatos da criança; a criança pode experimentar algo sem selecionar nenhum cartão da Biblioteca. Excluir um combinado não prova que a estratégia falhou. Desmarcar um assunto não revoga automaticamente um relato verdadeiro que a mãe registrou. Os objetos têm significados diferentes, ainda que a interface os apresente juntos.

## 3. Planos, rotinas, combinados e avaliações

| Contrato existente | Estado conferido nesta leitura | Uso responsável na integração |
|---|---|---|
| `planos/actions.ts:25–57`, migração 0037 | App aceita `funcionou/parcial/nao_funcionou/nao_testou`, comentário textual e data; ação confere erro, mas não retorna/confere linha alterada | Reaproveitar a distinção semântica, sem tratar como recibo forte universal. Não registrar seleção como plano vazio nem transformar comentário em estrelas. |
| `ayla/plano-disponibilidade.ts:10–30` | Código de suspensão do artefato Plano no WhatsApp e orientação para continuar ajudando | Preservar a suspensão determinada. O presente mapeamento não lê configuração ativa e não religa Plano. App e WhatsApp não são indistintos por haver um contrato comum. |
| `ayla/rotina-feedback.ts:29–44, 96–135` | Resultado e ação sobre o quadro são distintos; `nao_testou` pede não editar/gerar/comemorar | Reusar a separação tentativa/resultado/edição. A regra legada de aposentar ainda retorna `funcionou`; não generalizar “não usamos mais” como sucesso de estratégia da Biblioteca. |
| `ayla/rotina-guiada.ts:3454–3487` | Retorno da rotina confere alvo/erro/linha; “não tentei” não apaga resultado anterior conhecido; escrita ocorre no próprio artefato | Demonstra peça local de feedback, não histórico universal por tentativa. Resultado da rotina não comprova efeito de toda orientação associada. |
| `ayla/rotina-guiada.ts:917` e inventário L04 | Transições do Perfil ainda têm diagnóstico de herdar estratégia/resultado e data da entrada inteira | Porta legada ainda sem correção neste ciclo. Não usá-la como implementação pronta do acompanhamento da Biblioteca. |
| `ayla/orchestrator.ts:6196, 6413`, inventário L03 | `registrarExperimento` legado usa array em preferências e pode receber resultado ausente como neutro | Não promover esse array a autoridade nova para experiências. Reconciliar a porta em missão própria antes de alegar estados completos ou eficácia. |
| G05/G06, [proposta existente](AYLA-G05-G06-COMBINADOS-FEEDBACK-2026-11-23.md) | Combinados reencontráveis por membro e avaliação 1–5 ligada à interação permanecem propostas | Reaproveitar o planejamento, não declarar implementado. Aceite, ajuste, recusa, pausa, encerramento, tentativa e resultado precisam continuar distintos. |
| `painel/nps-actions.ts:7–29` | NPS 0–10 e comentário, com erro conferido | Não é satisfação 1–5 da resposta ou eficácia da estratégia. |
| `ajuda/actions.ts`, migração 0056 e `analytics/feedback.ts` | Fluxo/fila qualitativa de elogio, sugestão, reclamação ou dúvida | Pode subsidiar revisão de produto; não é prova de avaliação por turno, membro, conteúdo e versão da Biblioteca. Não enviar nova notificação nesta revisão. |

Os caminhos dessa tabela são relativos a `apps/web/src/app/(app)/` para actions de telas, a `apps/web/src/lib/` para módulos, e a `supabase/migrations/` para SQL. Não houve execução de envios, ações de conta ou produção.

## 4. Menor integração coerente a investigar, sem segundo store

Há três responsabilidades que precisam cooperar: conteúdo de referência, estado de exploração da família e conhecimento factual sobre aquela pessoa. Integrar não significa copiar os três para o Perfil ou fazer com que todos sejam eventos longitudinais novos.

```mermaid
flowchart LR
    A[Conteúdo curado e versionado] --> B[Ayla: compreender e adaptar]
    C[Seleções e foco explicitados pela família] --> B
    D[Perfil C2: origem, natureza, datas e retiradas] --> B
    B --> E[Orientação ou experiência possível]
    E --> F[Relato livre: recusa, decisão, tentativa ou resultado]
    F --> B
    F --> G[Escritor existente adequado ao significado]
    G --> D
```

O diagrama é uma proposta de responsabilidades, não demonstração de uma ligação implantada. O escritor de fato sobre a pessoa pode ser C2; resultado de um recurso continua no recurso; comentário de produto continua no fluxo de feedback. Uma referência ao conteúdo deve usar identidade/versão reais, sem duplicar o conteúdo editorial como fato infantil.

Para selecionar várias experiências, primeiro inventariar o contrato existente no produto de origem e seus IDs/alvos, como a frente B faz. Depois reconciliar com a conversa: conjunto escolhido e foco atual têm sentidos diferentes; o foco pode mudar ou não existir. Preservar o que a pessoa quer retomar não obriga a criar uma fila de tarefas. O código local examinado não prova um contêiner durável adequado para essas seleções; também não prova que seria necessário criar outro banco ou mecanismo. A decisão de persistência depende desse inventário e de um teste de retomada, sem esconder seleção em `como_e.interesses`, `preferencias.experimentos` ou proposta factual.

Fatos legitimamente relatados aproveitam a autoridade C2 existente: fonte servidora do ato/mensagem, família/membro, natureza, certeza e datas próprias; guardas, planner/CAS, recibo e projeção já compartilhados. Não há razão demonstrada para copiar esses fatos para uma segunda memória da Biblioteca. Um clique pode provar uma escolha, mas não provar a verdade de uma interpretação descrita no cartão. Clique de aceitar uma hipótese também não transforma autoria Ayla em relato familiar.

Eventos longitudinais existentes podem servir a histórico/auditoria derivados, se a ligação for implementada e verificada. Antes disso, é necessário definir como correção/exclusão da fonte afeta a leitura derivada, sem ressuscitar o que foi retirado. A disponibilidade de `ayla_eventos_longitudinais` em SQL não exige nem autoriza outro store, mas seus stubs e ETL atuais também não garantem a jornada pretendida. Não implementar esse motor nesta etapa.

Reflexão e coconstrução devem atravessar a experiência: podem ocorrer numa conversa livre, num retorno sobre uma tentativa ou antes de qualquer escolha visual. Não dependem de clique, de uma etapa concluída ou de uma ordem fixa. A mãe pode só pensar junto, corrigir a Ayla, propor sua própria estratégia, recusar ou mudar de foco. Nenhum desses gestos equivale automaticamente a aceitar uma tarefa, confirmar a hipótese ou encerrar o tema. Os modos declarativos de `manual/modes.ts` e os stubs de classifier/composer não comprovam que essa flexibilidade já esteja implementada por esse subsistema.

## 5. Correção, exclusão, concorrência e replay

| Invariante de integração | Reaproveitamento local e o que permanece pendente |
|---|---|
| Pessoa e família corretas | C2 valida alvo e fonte; fonte sobre criança da mesma família pode sustentar destino familiar compatível, não outro irmão. Novo seletor de experiências precisa validar seu próprio alvo, sem escolher primeiro filho por conveniência. |
| Correção explícita prevalece sem apagar história | Contribuições podem ser substituídas/retiradas; reescrita automática menos confiável ou antiga não deve superar relato atual. Projeções/leitores precisam respeitar a marcação, não só o texto legado. |
| Exclusão não ressurge por retry | Recibo confere estado vigente e retirada; validação pré-replay já sustenta recusa nas adaptações locais. Aplicar de novo não pode reabrir uma recusa por um status secundário atrasado. |
| Retirada parcial não rejuvenesce o saldo | Projeção compartilhada preserva valor/fonte/datas originais dos itens restantes. Remover um tema de exploração não deve renovar preferências da criança ou confirmar novos gostos. |
| Erro e ausência de linha não viram sucesso | Aplicador C2 tem recibo; fila/Perfil e outros recursos não são uma transação única. Dizer o que foi aplicado e o que ficou parcial permite retry honesto. APIs legadas de plano não têm a mesma prova de linha. |
| Registro legado não ganha origem inventada | Sem procedência, continua desconhecido; importar ou selecionar não prova “família disse”, data de ocorrência, precisão ou confirmação. |
| Derivados seguem a fonte vigente | ETL INSERT e summaries antigos não reconciliam por si só correção/exclusão. A jornada deve exercitar releitura após esses atos antes de prometer memória longitudinal correta. |
| Reflexão não exige escrita | Pode haver ajuda útil sem fato novo. Não criar contribuição factual, evento de tentativa ou dado sensível apenas porque a pessoa conversou ou abriu uma experiência. |

## 6. Quadro de maturidade desta fotografia

| Estado | Itens |
|---|---|
| Implementado e verificado **somente localmente** em C2; contratos relidos nesta entrega | Contrato fonte/natureza/datas, envelope por domínio, CAS/recibo, retiradas integrais/parciais, replay/recusa nas portas cobertas e leitura qualificada de interesses. A cobertura e os testes anteriores são os do inventário C2, não foram reexecutados ou ampliados aqui. |
| Código existente, sem nova prova operacional nesta entrega | Continuidade de respostas curtas/múltiplos números, objetivo-raiz, estado do turno, resultados de planos/rotinas, NPS e feedback qualitativo. Existência não prova adequação à nova Biblioteca. |
| Diagnóstico/correção ou reconciliação ainda abertos | Experimentos legados, transições, ligação universal de aceite com proposta/membro, portas C2 remanescentes e derivados após correção/exclusão. A nova candidata de conversa está em validação, sem aceite presumido. |
| Contrato/stub ou futuro | `manual/memory` e `manual/strategies` nas funções identificadas; seleção durável da Biblioteca, foco persistido ligado a essas seleções, combinados reencontráveis e avaliação 1–5 por interação/experiência. |
| Não comprovado por este documento | Runtime Web/WhatsApp, persistência das seleções, migrações instaladas, RLS efetivo, dia seguinte integrado, latência, entrega de recursos e qualquer novidade em produção. |

## 7. Provas mínimas antes de declarar a integração pronta

Os casos a seguir são critérios propostos, não testes executados nesta missão:

1. Selecionar duas experiências por canais compatíveis e retomar no dia seguinte: manter alvos e escolhas, distinguir foco escolhido do que ficou para depois; não criar aceites, tentativas, diagnósticos ou tarefas por essa seleção.
2. Dizer por texto “quero começar por outra coisa” ou recusar um recurso: ajustar a conversa sem exigir clique e sem apagar relatos válidos da criança. Uma resposta ambígua a uma oferta composta não executa várias ações.
3. Aceitar tentar e depois dizer “ainda não tentei”: preservar planejamento e ausência de execução/resultado; não editar cartões nem celebrar eficácia. Uma tentativa relatada sem proposta anterior também deve poder ser compreendida.
4. Relatar uma tentativa e resultado contextual, depois corrigir esse relato: origem e datas corretas devem chegar à resposta seguinte. Satisfação com a orientação não vira eficácia.
5. Retirar um dado/experiência, receber retry atrasado e reler noutro canal: não ressuscitar a versão retirada nem renovar fatos não modificados. Diferenciar retirada de seleção, retirada de combinado e correção de informação factual.
6. Forçar falha de leitura, CAS, zero linha e status secundário: fala de sucesso somente para escrita/recibo realmente confirmados; parcial/retry sem duplicata e sem reabrir recusa.
7. Conversar livremente e coconstruir uma adaptação sem selecionar experiência: receber ajuda, exemplos e reflexão sem pedir conclusão de etapa. Com contexto suficiente, orientar; em crise, ajudar imediatamente.
8. Exercitar artefato, avaliação e retorno: recurso gerado não é uso, uso não é resultado, resultado não é estrelas. Reencontro/edição/recusa e leitura posterior precisam funcionar por membro, com impacto de latência medido nos dois canais.

Não é necessário completar G05/G06 para mostrar uma prévia de conversa G08 com limites claros; eles continuam necessários para afirmar que combinados e feedback estão implementados. Nenhum gate foi encerrado e nenhuma ficha PEND foi criada, alterada ou baixada por esta entrega. O próximo passo é a consolidação do inventário pelo integrador; não uma implementação automática de Caminhos Vivos ou de nova store.
