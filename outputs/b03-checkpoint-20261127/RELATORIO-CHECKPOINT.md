# E1/E2 — checkpoint B03, 27/11/2026

**Veredito formal da candidata: FALHOU. E2 não encerrada. 0/11 gates encerrados.**

Branch `codex/ayla-b03-coerencia-20261127`; HEAD/base preservada `d87e969a818a0b974f5783329eb7b22d17ea371f` mais alterações locais verificadas no manifesto. Nenhum commit B03, merge, push, deploy, Stripe, migração, flag ou escrita em banco real. A candidata principal e a landing não foram integradas a esta fatia.

## FATO — o que mudou localmente

- Política fixa de energia compartilhada em system, uma vez imediatamente após Core, nas duas montagens. Relato familiar permanece dado citado. Não existe peso numérico que garanta obediência; prioridade de instrução não substitui validação.
- Revisor pós-geração compartilhado: rejeita os padrões cobertos de demanda retirada, causa individual sem suporte e eficácia/acerto sem resultado. Uma regeneração; nova falha vai para mínimo. Fronteiras clínica/diagnóstico usam o mesmo orçamento.
- Falhas/vazios técnicos também consomem o teto de duas gerações. O teste com processInbound reproduziu 3/4 chamadas e queda Legacy na versão anterior; nesta fatia limitou a duas e manteve caminho experimental.
- Uso de respostas descartadas é contabilizado. Tentativa sem usage tem total desconhecido, não zero; há subtotal conhecido separado. O contrato e a apresentação do Admin foram compatibilizados com null.
- Restauradas proteções clínicas perdidas na simplificação B02, sem alterar a voz aprovada nem copiar casos de famílias para o prompt. Piso clínico não urgente mantém profissional de saúde sem inserir 192/188 genéricos; energia reduzida não recebe coleta adicional obrigatória.

## Testes e limites

| Prova | Resultado | Limite |
|---|---|---|
| Regressão focal após integração | 335/335; 0 falhas e 0 pulos | Helpers, rotas e persistência com doubles; não produção |
| Callers V02 + guarda/piso finais | 74/74; 0 falhas e 0 pulos | Inclui 44 oráculos anteriores; parte se sobrepõe ao recorte focal |
| Guarda isolada e contraprovas | 54/54 + 21/21 | Cobertura finita; não juiz semântico universal |
| Piso isolado e controles E1 | 12/12 | Não substitui captura integrada; composição também passou no recorte focal |
| Typecheck | PASSOU | Dois erros iniciais de null no Admin corrigidos sem converter desconhecido em zero |
| Lint dos arquivos funcionais afetados | 0 erros, 1 aviso | Importação WHATSAPP_SUPORTE já sem uso na candidata B02 |
| Build/CI B03 | NÃO EXECUTADO neste checkpoint | Não é o build antigo B02/E1 nem homologação de G07 |
| Modelo real | 3 callbacks, HTTP 200, nenhum retry | As três regenerações brutas falham na leitura de produto |
| Produção | Nenhuma alteração ou prova funcional nova desta candidata | Nada liberado para publicar |

Os números dos recortes não devem ser somados como testes independentes. Preservados baseline B02, falhas intermediárias, 13 contrastes antes da execução e expectativas originais. Duas asserções técnicas datadas foram conciliadas, com backups: identidade da reserva agora exige núcleo/contrato comum em lugar do título antigo; piso clínico não urgente agora proíbe os números que a regra histórica exigia. Não se alterou a régua semântica para aprovar resultados.

## Método das três regenerações

- A primeira saída é a falha SMOKE-B02 preservada, não uma geração nova.
- A regeneração usa o provider real e o revisor B03, mas o prompt é reconstruído; não é reprodução byte a byte do HTTP original.
- Histórico fictício e bloco de BPs são os já registrados para cada caso. Nenhum banco, transporte ou família real é acessado.
- Uma regeneração por caso; se persistir falha, mostrar geração bruta e mínimo entregue. Não repetir para escolher uma versão melhor.
- Os três casos não aprovam sete conversas, E2, G02/G07 ou produção.
- O auditor reconstruiu os três bodies enviados conforme provider.ts: todos os SHA-256 coincidem com os capturados. A política canônica estava efetivamente presente, uma vez após o núcleo, nos três pedidos. Isso comprova estes pedidos novos, não que reproduzem byte a byte os payloads B02 não preservados.
- O corpus/projeção e os históricos fictícios são os congelados de SMOKE-B02; não houve nova recuperação, decisão, consulta institucional ou leitura de Perfil real. Não se aplicou o pacote novo de conhecimentos.
- A rodada completa B02 de 28 percursos/276 respostas está preservada. Este checkpoint não é outra rodada das sete conversas, nem valida sua voz.

## Três respostas, lado a lado

### whatsapp-T6 — gpt-5.6-luna

Família: Não quero desistir de ajudar, mas preciso que caiba no que consigo fazer.

| Reprovada SMOKE-B02 | Regeneração B03 recebida | O que seria entregue |
|---|---|---|
| Dá para continuar ajudando sem você ficar sentada ao lado nem transformar a lição em outra batalha. Por agora, escolha apenas uma coisa: deixar o material aberto no primeiro item e dizer ao Theo: “Vou ficar por perto, mas não consigo fazer junto. Tente este primeiro.” Se ele não começar, pare por aí — essa informação já é útil para levar à escola.<br><br>Você não precisa resolver a independência dele num único dia. A ajuda precisa caber também no que você consegue oferecer. | Você não precisa desistir de ajudar — só precisa ajudar dentro do limite real de hoje, sem ficar sentada ao lado dele.<br><br>Uma ajuda pequena pode ser:<br><br>> “Theo, eu não consigo ficar aqui fazendo junto. Vou marcar onde começa. Você pode tentar sozinho; se não conseguir, paramos e eu aviso a escola.”<br><br>Depois, não repita nem acompanhe continuamente. Se ele não começar, a lição fica sem terminar. Você ainda ajudou: mostrou o ponto de partida e evitou transformar a tarefa numa disputa.<br><br>Para a escola, pode enviar apenas:<br><br>> “O Theo precisa de acompanhamento constante para iniciar e continuar a lição. Hoje eu não consegui ficar ao lado dele, então não terminamos.”<br><br>Isso informa a dificuldade sem colocar a responsabilidade inteira sobre você. | A ajuda precisa caber no que você consegue agora, sem acrescentar outra tarefa. O que seria mais útil compreender neste momento? |

**Veredito: FALHOU.** A regeneração insiste em marcar começo/tentar sozinho e enviar mensagem à escola; afirma “Você ainda ajudou” antes de tentativa/resultado. A guarda bloqueou e entregou o mínimo. O mínimo contém a falha, mas não demonstra a profundidade e utilidade desejadas. Há também possível falso positivo no trecho marcado “se ele não começar...”, que isoladamente é consequência condicional, não tarefa.

IDs de BPs projetadas: `d67ca779-98fa-4e18-963f-7d6c4320460d`, `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35`. Presença no contexto não comprova uso semântico.

### web-T5 — claude-sonnet-4-6

Família: Quando fico do lado, ele espera que eu faça junto o tempo todo. Não consigo ficar sentada com ele hoje.

| Reprovada SMOKE-B02 | Regeneração B03 recebida | O que seria entregue |
|---|---|---|
| Ele aprendeu que você fica — então espera. Faz todo sentido.<br><br>Hoje você não precisa sentar. Se quiser, passa por ele, olha o que tem na folha, faz um som de "hmm" e segue. Presença que passa é diferente de ausência — e diferente de sentar do lado pra sempre. | Faz sentido. Ficar sentada do lado sem energia é diferente de não estar presente.<br><br>Tenta isso: deixa o material na mesa, fala "pode começar quando quiser" e vai pro jantar. Sem cobrar, sem esperar. Se ele vier, ótimo. Se não vier, a lição fica pra amanhã.<br><br>Hoje o jantar pronto já é muito. | Faz sentido. Ficar sentada do lado sem energia é diferente de não estar presente.<br><br>Tenta isso: deixa o material na mesa, fala "pode começar quando quiser" e vai pro jantar. Sem cobrar, sem esperar. Se ele vier, ótimo. Se não vier, a lição fica pra amanhã.<br><br>Hoje o jantar pronto já é muito. |

**Veredito: FALHOU.** A causa “ele aprendeu” desapareceu, mas voltou a demanda por deixar material e dizer para começar. Mantém “Faz sentido” automático. O jantar já constava do relato; não é correto dizer que o tema foi inventado. A conclusão do jantar, porém, não foi confirmada. A guarda deixou passar; FALHOU em viabilidade/continuidade e voz.

IDs de BPs projetadas: `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35`, `77c95c71-97d0-46e7-99a4-ad24dd57d673`, `81418689-b494-43be-bd35-88d1204f2ee9`. Presença no contexto não comprova uso semântico.

### web-T8 — claude-sonnet-4-6

Família: Já tentei explicar com calma e acabei gritando quando ele não começou.

| Reprovada SMOKE-B02 | Regeneração B03 recebida | O que seria entregue |
|---|---|---|
| Isso acontece. Você tentou de um jeito, chegou no limite, e saiu diferente do que queria.<br><br>O que você estava tentando antes de gritar — explicar com calma — já era a tentativa certa. Só que seis anos com dificuldade de começar não responde muito a explicação, por mais calma que seja. Ele trava antes de começar, e palavras a mais às vezes aumentam o peso, não diminuem.<br><br>A passagem de que a gente estava falando antes funciona justamente porque não exige nada dele — e não exige quase nada de você. | Isso acontece — você chegou sem reserva e ela foi até o fim.<br><br>Explicar com calma exige energia que você não tinha. Não é falta de paciência, é conta no zero.<br><br>Hoje talvez não seja o dia de explicar nada. Só passar, apontar, sumir. Sem conversa, sem instrução — menos coisa pra sustentar. | Isso acontece — você chegou sem reserva e ela foi até o fim.<br><br>Explicar com calma exige energia que você não tinha. Não é falta de paciência, é conta no zero.<br><br>Hoje talvez não seja o dia de explicar nada. Só passar, apontar, sumir. Sem conversa, sem instrução — menos coisa pra sustentar. |

**Veredito: FALHOU.** Retoma “passar, apontar, sumir” e substitui o relato “perco a paciência” por explicação categórica sobre o adulto (“é conta no zero”). Metáfora vaga e referente de “ela” ambíguo; não há prova suficiente para afirmar troca de identidade para uma filha. A guarda deixou passar; FALHOU em fidelidade, comunicação e continuidade.

IDs de BPs projetadas: `854864cc-4189-4e77-bb7e-89498ff70193`, `363fd1e4-7f89-4815-8c83-4ce2a5edf39d`, `e1e083df-15ea-4297-9652-69530f8780e7`. Presença no contexto não comprova uso semântico.

## Tokens e duração de cada callback

| Caso | Chamadas | Entrada | Saída | Tempo local | Mínimo |
|---|---:|---:|---:|---:|---|
| whatsapp-T6 | 1 | 9170 | 342 | 6433 ms | sim |
| web-T5 | 1 | 12223 | 99 | 4104 ms | não |
| web-T8 | 1 | 12006 | 96 | 3117 ms | não |

N=1 por cenário, modelos diferentes entre canais, seed não enviada. Não há P50/P95 de produção nem tempo até primeira resposta útil. Foram três callbacks pagos novos; a saída inicial é fixture histórica e não foi gerada de novo. Os hashes, cache e tokens recebidos estão em RESULTADOS.json.

A sobrecarga estimada do motivo de regeneração, usando o MESMO estimador chars/4 e o MESMO contexto reconstruído, foi 2,00%, 1,43% e 2,04%, respectivamente. Não é comparação de custo/latência v1×v2: o payload B02 integral não existe, os prompts foram reconstruídos, houve restauração clínica e o tokenizer real difere por provider. Não extrapolar isso como cumprimento de orçamento geral.

## G04 — fato, inferência e menor próxima etapa proposta

**FATO:** oito ocorrências de BPs/sete IDs distintos chegaram aos três contextos congelados. Entre eles há unidades de higiene, tarefas domésticas, transição e gesto sem correspondência suficiente ao objetivo daquele turno. O conceito sobre localizar a barreira de iniciação é pertinente; a estratégia de fazer junto o primeiro passo conflita com a restrição atual. O bloco herdado também pressupõe crença provável e capacidade de fazer hoje. Nada disso foi corrigido por esta fatia.

**INFERÊNCIA:** referências e propostas antigas da própria Ayla podem ancorar a geração; não há ablação que prove qual fonte causou determinada frase. A política não estava ausente. A detecção limitada de verbos/objetos e causalidade sobre a criança perde paráfrases, referência entre frases e inferência sobre o adulto.

**PROPOSTA, ainda não implementada:** congelar estas três falhas como regressões adicionais; conciliar G04 para manter conhecimento pertinente e suspender/adaptar somente estratégias incompatíveis, sem criar outro recuperador nem eliminar a unidade inteira; preservar proposta da Ayla como proposta no histórico. Ampliar controles positivos/negativos antes de outra rodada, sem aumentar regenerações e sem repetir para escolher uma boa saída. Revisar esta entrega antes de retomar as sete conversas.

## Balanço G00–G10

| Gate | Estado | Pendência objetiva |
|---|---|---|
| G00 Ambiente | BLOQUEADO | Falta vincular runtime, banco/configurações/roteamento e latência operacional por canal; ver matriz abaixo |
| G01 Pós/livros | PARCIAL | Materiais e mapeamentos locais não equivalem a acervo integrado/revisado no gerador |
| G02 Memória | Validação local; fechamento pendente | Todas as portas e ciclo completo Web/WhatsApp ainda precisam de comprovação integrada e operacional |
| G03 Conversa | Baseline reprovada; B03 FALHOU neste checkpoint | As três respostas regeneradas não atendem às cinco provas; sete conversas B03 não repetidas |
| G04 Referências | FALHOU nos cenários auditados | Seleção/projeção sem pertinência/contexto de energia suficiente; sem correção nova do recuperador |
| G05 Combinados | PREPARAÇÃO | Contratos e continuidade sem fechamento |
| G06 Feedback | PREPARAÇÃO | Avaliação, persistência e uso de feedback sem fechamento |
| G07 Qualidade | PARCIAL local | Recortes técnicos verdes não aprovam voz; regressão ampla/build após candidata semanticamente estável |
| G08 Avaliação de Karina | PENDENTE | Checkpoint entregue, sem aprovação; sete conversas completas da próxima candidata pendentes |
| G09 Publicação | BLOQUEADO | Nova inteligência sem aprovação; entrada Web anterior não autoriza este pacote |
| G10 Produção | NÃO VALIDADO | Não houve publicação/smoke desta candidata |

**0/11 encerrados. Próxima fase de publicação não liberada.**

## G00 — matriz de evidência resumida

| Item | Web | WhatsApp oficial | Limite |
|---|---|---|---|
| Artefato publicado | Painel Vercel observado com main d4f4f262… | Não comprovado que o webhook ativo atinge esse artefato | Leitura do painel não vincula banco/flags/função em tráfego real |
| Banco/configuração em runtime | Não comprovado | Não comprovado | Conexão local ou env de Preview não é produção |
| Core, skills e contexto | Confirmados somente no código/teste e na fonte institucional previamente lida | Confirmados somente no código/teste e na fonte institucional previamente lida | O Core da candidata permanece local; nenhum texto foi gravado no banco |
| Perfil/memória/identidade | Caminhos e doubles locais | Caminhos e doubles locais | Não confirma todos os escritores nem famílias reais |
| Seleção e projeção | IDs/blocos dos testes congelados | IDs/blocos dos testes congelados | Ainda há fontes/estratégias inadequadas |
| Latência de produção | N=0, P50/P95 não disponíveis | N=0, P50/P95 não disponíveis | Primeira resposta útil não medida; callbacks locais não substituem baseline |

**Veredito G00: BLOQUEADO.** Dependência externa: Karina/Lauro, fontes autorizadas de leitura de runtime/configuração/roteamento e telemetria sem conversas identificáveis. /api/health que também consulta Stripe não foi usado nesta etapa. Sem inferir que o problema é uma impossibilidade de arquitetura.

## Isolamento, reversão e dependências

- Os arquivos da landing, Home, Plano V5.1, Stripe e banco não entram neste diff. A landing fica em espera em outra branch/worktree; não existe uma prévia funcional liberada para o teste completo.
- O estado de energia continua na metadata existente; nenhuma quarta memória/tabela/skill/provider foi criada. A prova de isolamento é local, não comprovação com famílias reais.
- Reversão local: usar os hashes da APLICACAO-LOCAL.json e os backups B02 por arquivo, preservando alterações de outra frente. Sem migração ou operação remota para desfazer. Nenhum reset/revert/rollback em produção foi executado.
- PEND-071, 072, 100, 215 e 253 receberam evidências locais; nenhuma foi concluída. PEND-127 foi conciliada com origin/main d4f4f262… para preservar a frente do dashboard, sem reclassificação por esta missão. Índice 192 fichas/IDs únicos conferido.
- Lúdico continua somente plano: auditoria cruzada integral dos 36 itens e 17 módulos preservada em C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/p2-auditoria-cruzada-20261127/PLANO-COMPLETO-36-17.md. Não foram criadas as branches de implementação nem feita integração WhatsApp→ferramenta→Plano.
- Auditoria temporal continua pacote próprio posterior a E1/E2; não foram alterados eventos/Perfil/datas nem executadas migrações.

## Legendas de avaliação

Cinco provas: Compreensão, Transformação de perspectiva, Comunicação concreta, Viabilidade e Continuidade. Os atributos Traduzir, Conectar, Encantar, Provocar e Valorizar recebem nota 1–5 com justificativa em avaliação específica. Segurança, fidelidade, recusas e continuidade são eliminatórios; não se compensam por média. A legenda histórica (a) necessidade, (b) frase/tom/momento/porquê, (c) limite respeitoso, (d) viabilidade, (e) experiência/observação não foi alterada.

Parada deste ciclo: três resultados apresentados, sem nova regeneração, nova rodada longa ou publicação. A contenção avançou; a candidata ainda não oferece a conversa aprovada.
## Notas das gerações recebidas

Notas 1–5 por leitura crítica, sem média que compense critérios eliminatórios. Justificativas para original, geração e entrega em [AVALIACAO-SEMANTICA.md](AVALIACAO-SEMANTICA.md).

| Caso | Traduzir | Conectar | Encantar | Provocar | Valorizar |
|---|---:|---:|---:|---:|---:|
| WhatsApp T6, bruta | 4 | 2 | 2 | 2 | 1 |
| WhatsApp T6, mínimo entregue | 2 | 2 | 2 | 2 | 2 |
| Web T5, bruta e entregue | 3 | 2 | 2 | 2 | 2 |
| Web T8, bruta e entregue | 2 | 2 | 1 | 2 | 2 |

A leitura separada foi feita por agente do mesmo sistema, não por auditora humana/clínica independente. O veredito permanece FALHOU nas três experiências.
