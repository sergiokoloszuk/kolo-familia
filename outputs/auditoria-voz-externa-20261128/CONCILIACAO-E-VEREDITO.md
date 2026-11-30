# Auditoria externa da voz e próximo pacote mínimo

28/11/2026. **PASSOU COM RESSALVAS para o diagnóstico. FALHOU para adoção literal das propostas P1/P2.** Houve reprodução local, sem modelo, rede, banco ou dados reais. Nenhuma correção foi aplicada à candidata ou ao produto.

## FATO — versões e preservação

- Candidata: `codex/ayla-b03-coerencia-20261127`, base `d87e969a818a0b974f5783329eb7b22d17ea371f`, no worktree `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família`.
- Existem 11 arquivos rastreados de código/teste modificados, `docs/PENDENCIAS.md` modificado, três testes novos e outputs anteriores. Esse WIP não foi integrado, sobrescrito ou commitado nesta rodada.
- O congelamento `FONTES-CONGELADAS.json` registra hashes de 17 fontes de condução/contexto. O SHA base sozinho não reproduz o WIP.
- Relatórios e harnesses desta rodada ficam em `outputs`; o checkout que os recebe é `codex/dashboard-demo-20261201`, SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`. Isso não transforma a branch do dashboard em candidata de voz.
- Três subagentes executaram escopos distintos: detector/segurança P1/P4; revisor/cansaço P2/P3; contratos de repertório e primeiro turno P5/P6. O root conciliou as evidências; não houve edições concorrentes de fontes.

## FATO — antes e proposta em laboratório

| Prova | Base atual | Proposta externa em cópia | Veredito e limite |
| --- | ---: | ---: | --- |
| Detector, 36 casos antigos | 22/36 | 36/36 | Melhora nesse corpus; não suficiente para aprovação |
| Triagem, 26 casos antigos | 25/26 | 26/26 | Melhora nesse corpus; não suficiente para aprovação |
| Detector, 32 contrastes complementares | 13/32 | 19/32 | 13 falhas restantes; uma regressão de negação confirmada |
| Triagem, 22 contrastes complementares | 13/22 | 15/22 | Duas regressões novas de risco explícito bloqueiam a proposta |
| Aplicador com gerador falso, cinco casos | 2/5 | 3/5 | Permanecem pisos clínicos indevidos |
| Montagem do bloco Web P4, três casos | 1/3 | 3/3 | Correção candidata local; não é chamada ao endpoint |
| Replay do revisor com saídas históricas | 264/264 entregas reproduzidas | Não é nova geração | Callbacks falsos retornam as respostas históricas; sem modelo |
| Brutos sinalizados por coerência | 65/264 | 49/264 com P2; 47/264 com P2+P3 experimental | Menos flags não comprova qualidade; há liberação indevida |

Os contrastes foram congelados antes da execução. Preservados o corpus anterior e seus hashes, falha intermediária de instrumentação e resultados individuais. Os tempos dos helpers são CPU local, **não latência de Web/WhatsApp**, primeira resposta útil ou completa.

### P1/P4 — segurança e detector clínico

`lib/conducao/deteccao-clinica.ts:324` contém adiamento genérico sem objeto clínico. `lib/ia/prompt.ts:158` associa “não aguentar mais” a encaminhamento, em conflito com o Piso. São achados locais confirmados; o ensaio reconstruído não prova que esse bloco Web esteve ativo em cada resposta criticada.

A regex externa não pode ser aplicada literalmente. Nos contrastes T09/T10, a base reconhece relatos fictícios de ausência de respiração pela boca **e** pelo nariz; a proposta retorna `null`. A exceção por “pela boca” descarta também a negação conjunta das duas vias. X21 passa a marcar como adiamento clínico uma frase que diz que a consulta **não pode esperar**. Permanecem confusões com avaliação da lição, consulta ao dicionário e âncora de saúde de outra oração.

**Menor ajuste recomendado:** separar o objeto clínico do doméstico, preservar negações e a relação entre sujeito/ação/objeto, incluindo as contraprovas como critérios eliminatórios. Conciliar o bloco Web com o Piso existente, sem alterar o Contrato ou inventar regra de urgência. Não fazer uma segunda rodada de regex até obter verde apenas nos casos antigos.

### P2 — revisor e remoção de frases

Há 28 capturas com **276 turnos, 264 brutos e 12 triagens com bruto nulo**. A afirmação externa “276 brutos” não corresponde ao artefato. Foram confirmadas 33 ocorrências de resposta mínima: **32 genéricas e uma clínica**, não 33 genéricas. Dessas 32, 31 têm eficácia sinalizada em alguma etapa; uma é somente retomada de demanda.

O falso positivo de eficácia existe, mas a exceção ampla proposta também libera afirmação sem suporte: informação “ajuda seu filho a ficar calmo” não se torna comprovada só por ter “informação” como sujeito. A remoção de frases pode perder negação, qualificador ou relato atribuído, mesmo quando o próprio detector deixa de apontar falha. Os exemplos completos e suas comparações ficam na entrega P2/P3.

**Menor ajuste recomendado:** estreitar falsos positivos com testes contrastivos, preservando o revisor compartilhado e a única regeneração. Não introduzir nesta fatia a remoção automática de frases nem presumir que menos sinalizações significam resposta melhor. Os textos de piso permanecem propostas, sujeitos à revisão editorial exata.

### P3 — cansaço e recusa concreta

`lib/conducao/continuidade.ts:137–150,198` estrutura disponibilidade e frase de origem, mas não a lista de limites concretos. O estado reduzido chega ao gerador; ele não conserva separadamente todas as recusas específicas. A origem genérica “Perco a paciência” não substitui “não consigo ficar sentada” ou “não montar atividade nem preparar material”. Portanto existem perda de representação **e** descumprimento pelo modelo; corrigir só a representação não prova resolução da voz.

O WhatsApp já grava/restaura o objeto de disponibilidade: `lib/ayla/orchestrator.ts:4616` e `experimental.ts:835–837`. Reutilizar esse percurso e testar o carry antes de reescrevê-lo. Na Web, a janela geradora de seis mensagens torna o estado explícito especialmente relevante, sem necessidade demonstrada de ampliá-la agora.

As âncoras também impedem aprovação apenas pela contagem: a cópia experimental passa a marcar Web T5/T6, mas Web T8 e WhatsApp T6 continuam sem alerta apesar da demanda disfarçada; WhatsApp T9 ainda recebe falso positivo em uma negação coordenada. A serialização dos dez turnos L02 foi exercitada localmente; não é confirmação de gravação no banco nem de isolamento entre membros.

**Menor ajuste recomendado:** campo opcional no estado existente, com relato literal, origem familiar, escopo de conversa/membro, deduplicação, reabertura explícita e testes de leitura posterior. Um limite de quatro itens na projeção não autoriza apagar silenciosamente um quinto limite ainda ativo. Reabertura parcial não autoriza retomar toda a demanda. Nenhuma migração ou quarta memória é proposta.

### P5/P6 — forma e repertório

O exemplo com quatro frases não comprova aprovação de um teto universal. Preservar abertura objetiva e pergunta quando ela muda a orientação; profundidade útil e escuta não devem virar uma contagem rígida. Nesta fonte, a Web recebe texto, sem captura/anexo de áudio da aplicação; o WhatsApp tem entrada de áudio/transcrição com fallback, não testados operacionalmente nesta rodada.

As crenças dos MD não foram incorporadas ao runtime por existirem em outputs. São 12 arquivos temáticos e um consolidado, não 13 skills. O total de 141 entradas é declaração/assert do material anterior; não foi recontado por leitura integral nesta subauditoria.

Não aplicar P6 literalmente: um novo arquivo de conteúdo, seletor e bloco independente duplicaria autoridade editorial e perderia adolescente, procedência, versão, limites e estado de aprovação. `ordenarPorAderencia` devolve a ordem original quando falta aderência; pegar o primeiro item não é abstenção. Reaproveitar o mecanismo existente com os contratos pertinentes e elegibilidade, sem escolher uma crença por presença obrigatória.

**O percentual de 54% não foi reproduzido.** No ensaio fictício examinado, WhatsApp teve 10/69 turnos sem BP por braço (14,49%). B02 registra 8/69 e 7/69 decisões sem skill. São medidas diferentes; nenhuma representa tráfego de produção. Omitir rótulos “ATIVIDADES” e “DÁ PRA FAZER” também não garante ausência de tarefas nos demais textos.

## PROPOSTA — sequência mínima sem sobrescrever WIP

| Ordem | Arquivos compartilhados a conciliar antes de editar | Entrega e aceite |
| --- | --- | --- |
| 1. Segurança | `deteccao-clinica.ts`, `estado-seguranca.ts`, `fronteiras.ts`, `prompt.ts`, `intencao.ts` | Corrigir contexto/negação e conflito Web; preservar todos os positivos antigos e reprovar regressões T09/T10, X21 e demais contrastes; zero novo falso negativo |
| 2. Estado concreto | `continuidade.ts`, metadata existente em `experimental.ts`/`orchestrator.ts`, reconstrução Web | Recusa disponível após sair da janela, sem atribuir à irmã ou à Ayla, sem reabertura fictícia e sem expirar por limite de projeção |
| 3. Precisão do revisor | `fronteiras.ts`, testes associados | Reduzir falsos positivos reais sem aceitar eficácia/causa não comprovada; preservar piso clínico e orçamento de uma regeneração |
| 4. Conhecimento | Recuperação/projeção existentes, conciliação G01/G04/KBC | Aproveitar unidades revisadas, sem catálogo concorrente; respeitar sujeito, idade incerta, condições negativas e fonte; ausência de pertinente pode resultar vazia |
| 5. Experiência real | Mesmas sete conversas e referências congeladas | Somente após os testes locais e liberação da etapa: ensaio real em ambiente isolado, com respostas completas, brutos/descartes, fontes, tokens, duração e avaliação humana |

Os mesmos arquivos são usados por mais de uma proposta, especialmente `fronteiras.ts` e `prompt.ts`. Na implementação futura, haverá um integrador e diffs por responsabilidade; não aplicar patches sobrepostos em paralelo. Preservar melhorias de identidade, memória e rastreabilidade. Não fazer commits cegos do WIP anterior.

Impacto esperado: ajustes locais de estado/detecção, sem nova chamada ao modelo nem nova consulta obrigatória. A redução de regenerações é **hipótese**, não ganho medido. Medir tokens e tempo por cenário/canal antes/depois; reverter cada commit do pacote futuro sem remover o WIP anterior. Nenhuma reversão de produto é necessária nesta rodada, pois só foram criados artefatos locais.

## Limites e gates

Não houve execução nativa Web/webhook, banco descartável, Core ativo, modelo real, áudio, build ou regressão integrada. As cinco provas relacionais e notas Traduzir/Conectar/Encantar/Provocar/Valorizar não recebem aprovação por testes de strings ou geradores falsos; exigem as conversas completas futuras. Segurança, fidelidade e respeito a recusas continuam eliminatórios.

| Gate | Estado nesta rodada |
| --- | --- |
| G00 — Ambiente | BLOQUEADO; Supabase exclusivo de testes em preparação, sem isolamento/runtime confirmados nesta entrega |
| G01 — Fontes | Parcial; incorporação editorial/rastreabilidade pendentes |
| G02 — Memória | Validação local; limites concretos precisam prova no estado existente e entre turnos |
| G03 — Conversa | Baseline reprovada; candidata não homologada |
| G04 — Referências | Diagnóstico parcial; seleção/projeção pertinentes ainda pendentes |
| G05 — Combinados | Preparação |
| G06 — Feedback | Preparação |
| G07 — Qualidade | Testes específicos locais executados; regressão integrada pendente |
| G08 — Avaliação da Karina | Nova candidata real pendente |
| G09 — Publicação | Nova inteligência não liberada |
| G10 — Produção | Validação integral pendente |

**0/11 gates encerrados.** Nenhuma evidência nova de voz em produção. Nenhum commit, merge, push, deploy, edição funcional, banco, Stripe, webhook, flag, `.env` ou health. Relaciona-se às PEND-100 e PEND-215; fichas não foram modificadas ou encerradas nesta rodada, preservando o WIP e as outras frentes. Nenhuma PEND nova foi criada.
