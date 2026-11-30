# Ayla V5 — avaliação integrada e sequência de entrega

25/11/2026. Responsável pela integração: agente principal; decisão de produto: Karina. Risco da futura funcionalidade: **CRÍTICO**, por dados comportamentais, IA, múltiplos membros e artefatos persistentes. Esta rodada é **INVESTIGAR/PROPOR**, não implementação funcional.

**Veredito da direção de produto: PASSOU COM RESSALVAS. Veredito da transposição literal dos anexos: FALHOU.** A proposta visual é aproveitável; o roteiro, o conteúdo fixo e o schema não devem ser copiados como implementação. Nenhum G00–G10 integral foi encerrado. Publicação permanece bloqueada até revisão G08 e demais requisitos.

## 1. Conclusão para decidir o próximo passo

**Web primeiro faz sentido.** A Web oferece espaço para compreender, ler a devolutiva, escolher, corrigir e reencontrar. WhatsApp deve depois consumir a mesma experiência autorizada e suas versões, com conversa natural; não reproduzir uma sequência de telas nem construir um plano independente.

O maior risco não é converter HTML em componentes. É fazer seleção, fonte, hipótese, escolha, tentativa e resultado conservarem seus significados depois de salvar, corrigir, voltar e trocar de canal. O protótipo demonstra a experiência desejada; não demonstra essa inteligência ou persistência.

Ordem recomendada: **integridade das portas usadas → contrato reconciliado → um percurso Web completo → avaliação do conteúdo e continuidade → expansão → WhatsApp.** Não executar os 12 prompts como receita automática. Manter as correções C2 e demais gates dentro da missão existente.

## 2. Evidências e limites da avaliação

Entradas lidas nas revisões: especificação V5, sequência de prompts e HTML em `C:/Users/karin/Downloads/`. Hashes completos e comparação dos arquivos estão em [integridade.json](../../outputs/ayla-v5-avaliacao-20261125/integridade.json).

| Entrada | SHA-256 |
|---|---|
| Especificação V5 | `67b4adda61c4244ee458d1a4a3b27fc40e2920c95676049dd7e43df5dcf446a5` |
| Prompts em sequência | `93fb1d8911b013008f9bc92452f9b2e9265a68b1af9b069db8f8f62469f50a6d` |
| HTML V5 | `3e2af978765b109870ea3c1008ff5bb9b382dcdec6de9c04033ae3e24c5da2db` |

Três frentes produziram entregas isoladas, revisadas pela coordenação:

| Responsável | Escopo e resultado | Alteração desta rodada |
|---|---|---|
| B — conhecimento | Fontes, fidelidade, skills, geração, custo, limites editoriais. Rejeita implementação literal e recuperador paralelo | [Parecer B](AYLA-V5-AVALIACAO-CONHECIMENTO-B-2026-11-25.md), somente documento |
| C — memória | Banco, escritores/leitores, identidade, recibos, versões, continuidade. Detecta dependências estruturais antes de ligar V5 | [Parecer C](AYLA-V5-AVALIACAO-MEMORIA-C-2026-11-25.md), somente documento |
| D — experiência | Jornada e textos fixos A/B/C, carga de telas, consentimentos, incoerências, rubrica de cinco capacidades | [Parecer D](AYLA-V5-AVALIACAO-EXPERIENCIA-D-2026-11-25.md), somente documento |
| Principal — integração | Conferência de trechos de código, decisões vigentes, navegação desktop parcial, prioridades e passagem de fase | Este relatório, adendo da referência, ficha PEND-254 e scripts locais de inspeção |

Os agentes não editaram componentes comuns. A conferência encontrou **670 fontes + 278 arquivos de verificação idênticos ao freeze03**, zero divergências. Isso não certifica arquivos fora do manifesto nem reexecuta testes. Working tree contém trabalho anterior; não atribuir o diff inteiro à V5.

**Inspeção visual efetiva, parcial:** HTML servido em loopback, sem backend, com `connect-src 'none'`; navegador IAB. Foram observados entrada, resposta ao texto, perguntas subsequentes, seletor técnico de telas e um Olhar em leitura guiada. A entrada usa espaço amplo, hierarquia legível e menu curto. No Olhar, há um botão Continuar dentro da leitura e outro no rodapé: podem disputar a compreensão da próxima ação. Não é auditoria completa de acessibilidade.

Texto fictício usado: “Ontem minha filha chorou quando precisei encerrar a brincadeira para sair. Quero pensar em um apoio para a próxima vez.” A demonstração acolheu, repetiu o texto e ofereceu três perguntas; depois levou a opções de sentar/começar tarefa e ao título fixo “Hora da lição”. **Divergência observada na demonstração**, não em modelo real. Um Olhar aceito abriu “1 de 4”, confirmando a leitura guiada atual; essa organização ainda não incorpora a decisão de conteúdo completo por padrão.

O servidor local foi encerrado após a inspeção. Não houve captura de áudio, transcrição, IA externa, banco, persistência de família, agendamento, envio ou criação de Lúdico. Fontes Google de estilo eram permitidas; não afirmar ausência total de rede. Mobile, teclado, leitor de tela, fluxo semanal e percurso integral não foram exercitados visualmente. A tentativa visual anterior falhou; o resultado parcial acima veio da tentativa posterior bem-sucedida, sem transformar o bloqueio anterior em prova.

Nesta rodada, `HEAD`, `origin/main` local e SHA remoto de `main` foram conferidos: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. Isso é prova Git, **não nova consulta ao runtime de produção**. Últimas evidências públicas registradas continuam no relatório G00/V4, de 23/11; não foram renovadas aqui.

## 3. Decisões incorporadas, sem perguntar novamente

- Vários planos ativos por criança, **um prioritário**, sem pausar automaticamente os outros.
- Olhares completos por padrão; guia opcional apresenta a mesma revisão do conteúdo.
- Perfil reaproveitado; correções pontuais. Sem Certo/Mudou em cada informação. Conferência específica quando identidade/dado crítico ambíguo realmente exigir.
- Número variável de Olhares, caminhos e falas. Conteúdo pertinente pode ser extenso; execução precisa ser viável e prioritária.
- Conversa livre pode gerar aprendizagem, evolução e reconhecimento de conquistas sem exigir Plano.
- Investigar lacunas agrupadas quando úteis; ajudar imediatamente quando necessário; sem três perguntas por texto ou roteiro compulsório.
- Biblioteca fornece repertório fundamentado; Ayla conduz, traduz, conecta, encanta, provoca reflexão e valoriza observações reais.
- Reusar contexto, memória, recuperador, skills e contratos existentes. Caminhos Vivos permanecem sem implementação.
- Web primeiro; WhatsApp posterior. Landing, demonstração pública, checkout, Stripe, direitos e APIs públicas de onboarding preservados.

## 4. O que existe e o que precisa de extensão

O checkout é **Next.js 16/Supabase**, não Base44. A frase do anexo sobre Base44 não descreve este código. O vínculo exato do runtime por canal continua em G00; não é pergunta de produto que Karina deva resolver no lugar da engenharia.

| Área | Existência verificada em código/schema local | Lacuna para V5 |
|---|---|---|
| Conversa | `conversas`/`mensagens_skill`; actions Web, stream e contexto. WhatsApp usa `ayla_messages`/orquestrador | Não duplicar Conversa em JSON. Referenciar fontes, revisão e plano/ciclo em cada retomada |
| Perfil/identidade | `membros_atipicos`, Perfil canônico e aplicadores C2 locais de origem/natureza/data/recibo | Cobertura integral de escritores e produção ainda não concluída; entrada Web inicializa primeiro membro |
| Planos | `0036_planos.sql`: documento de seções vinculado à família/membro/conversa; criação e ajuste existentes | Não equivale ao ciclo ativo/pausado, prioridade, revisão do combinado e tentativas. Definir extensão compatível, não outro Plano |
| Resultado | `0037_plano_feedback.sql` e resultado agregado por plano | Utilidade da orientação, satisfação e resultado da tentativa são medidas diferentes; não converter automaticamente nota textual em estrelas |
| Evolução | Diário, relatos, Perfil e telas/arquivo de registros já separados | Vínculo ao plano deve ser opcional; não duplicar episódio nem restringir reconhecimento à ficha semanal |
| Conhecimento/IA | Contexto, recuperador, guardas e gerador de plano multicall existentes | Consulta, aprovação editorial e aplicação pertinente ainda exigem prova; não criar quatro serviços de IA porque o anexo nomeia quatro funções |
| Biblioteca KBC | Tipos puros e propostas encontrados em checkout separado | Consumidor integrado/contratos finais não comprovados. Reconciliar versão/dono antes de editar tipos comuns |
| Áudio | Caminho WhatsApp de transcrição da URL entregue pelo provedor | Captura/upload/transcrição Web não comprovados no recorte; botão de demo não é capacidade real |
| Acompanhamento | Follow-up legado e mecanismos de retorno | Não equivalem à agenda V5. Plano no WhatsApp tem suspensão operacional a preservar |
| Lúdico | Áreas/geradores existentes | Falta contrato do contexto escolhido ao artefato real. Usar preparação conferível antes de prometer recurso criado |

Pontos de entrada relevantes: `apps/web/src/app/(app)/conversar/`, `estrategias/`, `planos/`, `kolo-vivo/`, `evolucao/` e `registrar/`. Mapear rotas consumidoras e links antigos antes de trocar menu ou retirar tela. Planos legados permanecem documentos anteriores; não inventar escolhas, tentativas ou consentimentos em uma conversão.

## 5. Bloqueios concretos antes da primeira entrega

| Prioridade | Evidência | Consequência e correção proposta |
|---|---|---|
| P1 — alvo | `conversar-form.tsx` usa `initialMembroId ?? membros[0]?.id` | Com vários membros, seleção visual inicial não prova escolha humana. Resolver alvo explícito/contexto confiável; ambiguidade pede escolha, sem primeiro filho automático |
| P1 — primeira fala | `conversar/actions.ts:82–100` confere conversa, mas ignora retorno do insert da primeira mensagem | Conversa pode existir sem a fonte. Reproduzir falha/zero linhas; confirmação e recuperação somente com recibo real, operação idempotente e estado parcial tratado |
| P1 — fechamento assíncrono | Geração/ajuste em `after` grava seções sem conferir todos os erros/linhas/revisão esperada | Resultado atrasado pode sobrescrever versão recente; proposta de revisão/CAS e preservação da última versão válida. Reproduzir antes de corrigir |
| P1 — resultado | `registrarResultadoPlano` confere erro, não linha afetada | Zero linhas pode produzir `ok`. Revalidar família/alvo/revisão e exigir retorno correspondente |
| P1 — retomada plural | `estado-do-turno.ts:220–257` usa último plano; cron legado seleciona um por família | Último/mais antigo não identifica plano escolhido. Transportar `planoId`/ciclo/revisão, autorizar/reler no servidor e resolver ambiguidade |
| P1 — fonte e hipótese | Substring/“faz sentido” tratados como suporte suficiente no desenho | Preservar contexto da cláusula, negação, autor, membro, data e natureza. Aceitar uma lente não comprova intenção/sentimento da criança |
| P1 — geração contextual | Textos A/B/C e indicadores fixos, correções não recompõem todos os dependentes | Conteúdo precisa refletir fonte/revisão atual. Rejeição/adaptação devem alterar a proposta e seu acompanhamento |
| P1 — sucesso fictício | HTML muda booleanos para criado/guardado/ativo, semana tem conquistas prontas | Interface real distingue intenção, pendência, erro e confirmação. Recalcular devolutiva semanal pelos relatos/correções; desconhecido não vira dia/resultado inventado |
| P1 — segurança | Regra anexa encaminha qualquer crise ao mesmo serviço; algumas falas exigem olhar/toque/retirada de ajuda | Preservar guardas contextuais e contrastes de risco; práticas condicionadas ao caso e fontes, sem impor contato visual ou retirar apoio sem base |

Achados de código são **riscos identificados por inspeção**, não novos bugs reproduzidos nesta rodada ou prova de incidência em produção. Integram o inventário C2/contratos da PEND-254; não abrir expansão indefinida antes de reproduzir e consolidar as portas usadas.

## 6. Como tornar a devolutiva o momento de valor

Uma página com seções faz sentido, desde que a organização não obrigue todas as famílias a percorrer tudo. A devolutiva pode reunir:

1. **O que agora conseguimos compreender:** síntese curta que acrescenta entendimento; separar observação de hipótese e apontar o que ainda não sabemos.
2. **O que já existe de potente nessa criança e nessa família:** conquistas atuais e anteriores pertinentes, com apoio preservado e origem; sem elogio genérico ou minimizar o desafio.
3. **Olhares que abrem possibilidades:** crenças relatadas ou interpretações qualificadas, com metáforas e exemplos úteis; conteúdo completo, guia opcional. Sem atribuir pensamento privado por suposição.
4. **Possibilidades concretas:** brincadeiras, recursos, adaptações e formas de conversar selecionados pelo mecanismo do desafio, interesses atuais e condições reais. Uma brincadeira bonita sem pertinência não serve.
5. **Por onde começar:** estratégia prioritária escolhida, falas possíveis, versão viável e o que evitar quando relevante. Alternativas ficam disponíveis, sem virar obrigação simultânea.
6. **Como perceber e celebrar:** observáveis proporcionais à tentativa, participação/comunicação/conforto e viabilidade, sem medir apenas obediência ou independência.
7. **Continuar de onde estamos:** conversar livremente, corrigir algo, voltar a outra experiência ou construir um combinado opcional. A família pode encerrar sem escolher caminho.

Não é template obrigatório de sete blocos. A apresentação deve selecionar e aprofundar o que agrega. Se ainda falta informação que muda a ajuda, investigar brevemente antes da devolutiva; se o apoio é urgente, não esperar o plano. Bateria disponível adapta carga/preparo, sem responsabilizar a mãe pelo comportamento.

O menu curto e a composição visual merecem preservação. Recomendo evitar títulos sempre negativos como única entrada (“pesando hoje”): permitir também descoberta, conquista e curiosidade. Não alterar navegação compartilhada antes de conferir seu dono e compatibilidade comercial. Pausa/retomada precisam continuar acessíveis no mobile; CSS atual esconde Pausar abaixo de 860px. Renderização mobile continua pendente.

## 7. Contratos necessários — lógicos, ainda sem SQL ou tipos comuns

| Autoridade existente | Responsabilidade proposta | Não confundir |
|---|---|---|
| Conversa | Fala original, autor/papel, canal, alvo e versão de transcrição revisada | Texto gerado pela Ayla com relato da família |
| Perfil C2 | Informações qualificadas por pessoa, fonte, natureza, precisão, datas, correções e retirada | Snapshot do plano com segunda memória factual |
| Biblioteca/recuperador | Unidade/fonte/revisão editorial, indicação, limites e seleção rastreável | Material recebido/ativo com aprovação humana ou recurso implementado |
| Plano existente, estendido | Identidade, versões de conteúdo, foco, escolhas e referências ao ciclo/combinado | Documento gerado com plano aceito/ativo |
| Combinados | Decisão efetiva, ator, revisão e estado; referência à estratégia escolhida | Sugestão pré-preenchida com aceite; aceite com tentativa |
| Episódios/retorno | O que foi experimentado, apoio, adaptação e resultado relatado, incluindo desconhecido | Sem oportunidade com fracasso; ajuda parcial com habilidade independente |
| Recursos/agenda | Artefato/job real, estado e recibos próprios | Link sugerido com recurso criado; preferência com entrega |
| Feedback | Referente, instrumento/versão, utilidade percebida e comentário opcionais | Satisfação com eficácia clínica/resultado da criança |

Cada escrita crítica precisa de família/membro/ator autorizado, origem, natureza, data/precisão pertinente, revisão esperada, chave de operação e confirmação/releitura. Dado legado sem origem comprovada continua desconhecido. Correção/exclusão deve invalidar derivados afetados e impedir replay antigo de restaurá-los. O esquema exato só será proposto após consumidores e contrato KBC reconciliados.

Um JSON de apresentação é adequado para conteúdo; um único JSON substituído por todas as telas/canais não é autoridade segura para fatos, exclusões, tentativas e agenda. Não duplicar `Conversa`; não pressupor que `RegistroSemanal` precise de uma tabela nova. Relações/cardinalidade e consultas decidirão a extensão mínima.

## 8. Consulta, coerência das skills e latência

Conhecimento deve ser preparado/curado fora do turno e recuperado conforme o desafio atual, evitando reler livros inteiros ou copiar seu conteúdo em cada skill. A cadeia a demonstrar é **fonte aprovada → unidade/revisão → consulta → candidatas/selecionadas → contexto efetivamente enviado → aplicação na resposta**. Zero resultado pertinente é válido; não substituir automaticamente por unidade fraca.

Reusar o contexto e o recuperador existentes. Reconciliar pós/livros e catálogo KBC; esta avaliação não aprovou fontes, não releu os PDFs nem comprovou consumo integral. Uma metáfora criada pela Ayla não deve ser atribuída ao livro. Bibliografia pode ser discreta na interface; procedência interna não pode desaparecer.

As quatro funções sugeridas são necessidades lógicas, não quatro novas APIs/chamadas obrigatórias. A aritmética do anexo poderia resultar em quatro gerações iniciais e mais uma semanal, antes de conversa/STT/retries. É hipótese de desenho, **não medição**. O gerador atual já executa seções, concorrência e retries; não invocá-lo inteiro por cartão.

Proposta: envelope de conteúdo versionado por contexto/fonte relevante, geração delimitada para aprofundamento escolhido e reaproveitamento da mesma revisão ao alternar completo/guiado ou voltar. Mudança factual invalida dependentes; não servir conteúdo velho silenciosamente. Evitar chamada por clique, cache factual sem escopo e um novo modelo auditor a cada etapa.

Medir por canal e etapa: número de amostras, primeira ajuda útil, conteúdo completo, confirmação de salvamento, retomada, P50/P95, falhas, tokens conhecidos/desconhecidos, tentativas/regenerações e custo. “Escrevendo” não é resposta útil. **Não há baseline V5 ou garantia de latência neutra nesta rodada.**

## 9. Primeiro PR e sequência recomendada

**Primeiro PR técnico recomendado:** integridade da entrada Web usada pela nova experiência — resolução do membro, primeira mensagem persistida, retorno verificável e recuperação da criação parcial. Arquivos candidatos: `conversar/actions.ts`, `conversar-form.tsx` e testes correspondentes; aproveitar helpers de identidade/autorização já existentes. Sem menu global, novas tabelas ou migração. Reproduzir antes de editar; confirmar RLS/constraints e consumidores. Não reescrever autenticação, assinatura ou onboarding.

Correções de resultado/conclusão assíncrona do plano são uma segunda unidade técnica, ou pré-requisito incluído apenas se o percurso usar esse gerador imediatamente. Não misturar todos os escritores no mesmo PR por conveniência. Revisão central confere diff, dependências, conflitos e testes antes de integrar.

| Fase na missão atual | Entrega revisável e critério de saída | Dependências/restrições |
|---|---|---|
| W0 — contrato/base | Inventário das portas usadas, reproduções e correções com recibo; mapa de autoridades e proposta de extensão compatível | C2 permanece prioridade; não exige esperar G00 para análise/correção local |
| W1 — percurso Web de texto | Um relato → contexto pertinente → lacunas úteis → devolutiva fundamentada → apoio escolhido → gravação confirmada → reload/retomada | Um caso fictício completo, não todas as telas. Conteúdo real da candidata e fonte rastreada; nenhum envio |
| W2 — múltiplos planos e correções | Vários ativos, um prioritário, troca explícita; retornar/corrigir/adaptar/recusar; duas crianças/duas abas | Histórico e contratos aprovados; migração, se necessária, aditiva/revisada e apenas local |
| W3 — evolução/retorno manual | Relato livre e ciclo revisável, tentativa/apoio/resultado distintos, conquistas sustentadas | Sem necessidade de agenda; útil mesmo com proatividade desligada |
| W4 — áudio/Lúdico | Capacidades reais verificadas; transcrição corrigível; preparação/recurso com recibo | Botões disponíveis somente quando implementados/provados; contexto sensível não vai a serviço novo por inferência |
| W5 — WhatsApp | Mesmo plano/ciclo e identidade, resumo escolhido, retomada livre e testes próprios de latência | Não copiar o formulário. Suspensões vigentes preservadas; lembretes/envios só em etapa específica autorizada |

Caso inicial recomendado: transição da brincadeira para saída, com uma família fictícia e contexto que contrasta com início de tarefa. Manter mercado/fila/comunicação no corpus de regressão e comparação. Não exigir G05/G06 integrais para mostrar prévia G08 limitada; tampouco usar prévia para encerrar G02/G07 ou liberar publicação.

Áudio Web fica fora da primeira prova de texto porque sua implementação não foi comprovada. Prévia/cópia manual de resumo antecede envio. Lúdico começa pela preparação contextual revisável, sem mensagem fictícia de criação. Qualquer detalhe que altere essas capacidades volta com impacto concreto, não como pergunta abstrata antes de investigar.

## 10. Provas de aprovação e avaliação

Testes futuros necessários, **não executados nesta avaliação**:

- Alvo ausente/ambíguo, irmãos, outro membro/família e inativo; nenhum primeiro filho presumido.
- Falha/zero linhas na mensagem inicial, criação parcial, retry e concorrência; nenhum falso Guardado.
- Conclusão de geração atrasada, ajuste concorrente, correção/exclusão e replay invertido; versão antiga não restaura dado nem apaga nova revisão.
- Relato com negação/hipótese/sugestão da Ayla, citação igual entre membros e origem legada desconhecida; nenhuma promoção a fato.
- Fonte pertinente positiva e palavra semelhante com fonte inadequada; consulta vazia e indisponibilidade sem bibliografia fabricada.
- Informação já conhecida não perguntada; contexto suficiente orienta sem três perguntas; urgência recebe apoio sem funil.
- Escolha/adaptação/recusa reais mudam combinado e observáveis; ausência de tentativa/resultado permanece desconhecida.
- Dois planos/duas crianças/duas abas, prioridade única sem pausa automática e retomada do plano certo.
- Semana corrigida muda devolutiva; episódio com ajuda permanece com ajuda; evolução livre não duplica registro.
- Desktop/mobile/teclado/pausa/foco, erro de IA/escrita/sessão e reload; capacidades indisponíveis não simulam sucesso.
- Regressão de mercado/fila/comunicação, guardas positivas/negativas, custo e latência útil/completa.

As notas abaixo são do **texto fixo dos exemplos do HTML**, dadas pela revisão D. Não são simulações novas da candidata nem satisfação real:

| Exemplo | Traduzir | Conectar | Encantar | Provocar | Valorizar |
|---|---:|---:|---:|---:|---:|
| Transição | 3 | 3 | 4 | 3 | 3 |
| Início de tarefa | 3 | 3 | 3 | 3 | 3 |
| Energia disponível | 4 | 3 | 4 | 2 | 4 |

Principais limites: atribuir compreensão/intenções sem base, exigir olhar e retirar apoio; atribuição de tensão materna como causa; dados e conquistas sem fonte. Fidelidade aos livros/aplicação real/geração/persistência continuam não verificadas. Nota de encanto não neutraliza erro crítico. Novas simulações devem trazer texto completo, contexto fictício, versões, fontes, cinco notas justificadas e critérios adicionais de fidelidade, viabilidade, segurança e continuidade.

Feedback: preservar instrumento distinto para utilidade percebida e resultado da tentativa. “Ainda não sei” não é nota ruim. Escala final de estrelas versus rótulos pode ser decidida ao revisar a tela G06; não bloqueia a correção de base e não será convertida silenciosamente. Reflexões pessoais ficam fora do resumo WhatsApp por padrão; inclusão requer seleção explícita e prévia. Retenção/permissões dessas reflexões precisam de decisão antes da expansão de acesso, sem presumir consentimento pelo uso do Plano.

## 11. Gates e produção

| Gate | Estado atual | Evidência local / próxima prova | Produção nesta rodada |
|---|---|---|---|
| G00 Ambiente/latência | **BLOQUEADO** | Runtime/banco/configurações/instruções por canal e por chamada; primeira útil/completa, N/P50/P95/falhas ainda incompletos | Não renovada; SHA remoto Git não comprova execução |
| G01 Pós/livros | **PARCIAL, aberto** | Catálogo/curadoria e revisão V5; originais/unidades/aprovação e conciliação KBC pendentes | Novo consumo não comprovado |
| G02 Identidade/memória | **PARCIAL, aberto** | C2/H02 locais; inventário V5 acrescenta portas da entrada/planos com recibos incompletos. Priorizar reprodução e correção delimitada | Não validada operacionalmente |
| G03 Conversa | **FALHOU na candidata anteriormente avaliada; nova revisão pendente** | Guardas locais corrigidas; V5 exige geração contextual, hipóteses qualificadas e profundidade sem carga | Nova condução não publicada |
| G04 Referências | **PARCIAL, aberto** | Ranking local corrigido; fonte→contexto→resposta integrada/editorial/recall por provar | Aplicação real não comprovada |
| G05 Combinados | **Preparação, aberto** | Contratos a conciliar com Plano/KBC; aceite, adaptação, recusa e prioridade distintos | Não entregue pela V5 |
| G06 Feedback | **Preparação, aberto** | Instrumento/referente/versão e utilidade versus resultado; sem duplicar produto comercial | Não entregue pela V5 |
| G07 Qualidade | **PASSOU COM RESSALVAS no pacote03 local; gate integral aberto** | Última ampla 4.722: 4.715 pass, 0 fail, 7 skip; tipo/lint/build exit0. Nova conferência de hashes, sem repetir suíte | Não prova os canais reais |
| G08 Avaliação Karina | **Pendente** | Nova candidata integrada e diálogos completos/notas; protótipo e texto fixo não a substituem | Sem aprovação da candidata |
| G09 Publicação | **BLOQUEADO** | Gates aplicáveis, revisão humana, conflitos/migração/rollback e autorização próprios | Nenhuma publicação |
| G10 Monitoramento/produção | **Não iniciado para a nova versão** | Validação permitida por canal, continuidade, métricas e regressões operacionais | Nenhuma mudança nova comprovada |

**0 de 11 gates integralmente encerrados.** Próxima fase liberada: continuidade da investigação/correções locais já autorizadas de C2 e preparação do contrato/da comparação. Não estão liberadas ativação V5, aplicação de migração, envio ou publicação. A avaliação do protótipo está concluída neste escopo; os bloqueios visuais e operacionais estão explicitados, sem transformar cada novo documento em gate aprovado.

Nesta rodada só foram feitas análise, navegação fictícia, documentos e verificação de integridade. A ampla e build não foram repetidos porque o pacote funcional não mudou; seus números são históricos, não execução de 25/11. Sem nova comparação externa v1/v2/v4, sem prova de satisfação de famílias, sem auditoria retrospectiva real.

Migração de identidade anterior continua local. A V5 ainda não propõe SQL: revisar schema/consumidores, conflitos da frente comercial, compatibilidade antiga/nova, rollback por versão e aprovação técnica antes de qualquer aplicação. Reverter código não desfaz migração ou envio.

**PEND-254 atualizada**, sem baixa; nenhuma nova ficha criada. PEND-018/100/104/106/185/194/215/217/218/257 permanecem com seus critérios próprios. A integração deste ciclo é documental; landing, demonstração pública, checkout, Stripe, contratos comuns, skills, corpus, app e testes funcionais ficaram intocados.

Conferência final: índice oficial regenerado e `--check` aprovado (196 fichas,
IDs únicos); `git diff --check` exit0; quatro links locais do relatório
resolvidos e nenhum espaço final detectado. Parecer B fez revisão independente
do relatório integrado e não identificou problemas materiais de evidência,
curadoria, contratos ou latência. Isso valida o escopo documental, sem
substituir os testes funcionais propostos acima.
