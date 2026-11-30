# Contratos compartilhados — sessão, estratégia, combinados e avaliação

23/11/2026. Escopo: INVESTIGAR e PROPOR, sem implementação, rede, env, acesso a
produção ou mensagens entre chats. Este documento propõe um contrato comum a
ser conciliado pelo coordenador com os donos dos domínios. Não cria tabela,
API, biblioteca, migração, cron ou aprovação de produto.

**Preparação: PASSOU COM RESSALVAS. G05/G06 e integração comercial permanecem
sem aprovação operacional.** A interface comercial consome os mesmos contratos
de sessão e avaliação, com escopo temporário na demonstração. Não cria memória,
combinados ou pesquisa paralelos. Publicação continua impedida pelos gates e
pela revisão humana; o Plano WhatsApp permanece suspenso.

## 1. Fontes examinadas e fronteira de responsabilidade

Lida a entrega [G05/G06](AYLA-G05-G06-COMBINADOS-FEEDBACK-2026-11-23.md), SHA256
`6a0a7fb8f817096f5f54c7bfe438bfe4e0c365d9f042d84114f02b0a46b909f5`.
Foram lidos, sem alteração, os documentos do checkout original:

| Documento | Hash SHA256 do conteúdo lido |
|---|---|
| `C:\Códigos SAAS\KOLO Família\Kolo Família\docs\specs\nova-home-demonstracao-ayla-SPEC.md` | `30cfe0b873b77196f15d189b52f0714bbb78f902812ffda807ebdf066b8273cf` |
| `C:\Códigos SAAS\KOLO Família\Kolo Família\docs\analises\mapa-integracao-nova-home-ayla-2026-11-20.md` | `7fdb287c4e9ab36594bf4cbac86b702d210f4c3ee5d9a5e13936bcfd65d13312` |

O coordenador informou SHA `76dbad…` e alterações compartilhadas nesse checkout.
Esta frente não reconferiu esse SHA: o comando Git no diretório foi recusado
pelo ambiente. Os hashes acima identificam os documentos efetivamente lidos;
não são prova do código publicado. Nada foi editado, importado ou copiado como
implementação do checkout original.

Dono de UI/demo: chat **Planejar nova landing page**, ID
`01a1f974-f90b-7460-bd83-4f3082aa7f86`. O coordenador faz a conciliação entre
frentes. Não foi enviada mensagem a esse chat por esta entrega. Divergências
de escala e jornada permanecem decisões explícitas de produto.

## 2. Um contrato, domínios com um dono

Um contrato compartilhado não significa uma tabela ou coluna de status que
misture tudo. Cada decisão tem uma fonte canônica e projeções para os
consumidores. O Core interpreta o contexto permitido; não concede acesso,
inicia relógio, persiste fatos, consome cota ou confirma operação por conta própria.

Depois da conciliação, a versão aprovada deste contrato deve ser referenciada
pela SPEC comercial e pela implementação de G05/G06; divergências posteriores
geram uma revisão explícita, sem manter cópias independentes das mesmas regras.

| Domínio dono | Decide e conserva | Consumidores |
|---|---|---|
| Controle de sessão | Modo, escopo autorizado, fase, limite, consumo/retomada e encerramento | Demo, conversa assinada, QA, resumo e funil comercial |
| Perfil/memória | Natureza, origem, data/atualidade e correção de informação sobre o alvo | Conversa assinada e ferramentas autorizadas; demo não lê/escreve Perfil |
| Acompanhamento | Recomendação, decisão, combinado escolhido, tentativa e resultado por versão/episódio | Conversa, área de combinados, materiais e resumo permitido |
| Avaliação | Instrumento, pergunta/escala versionadas, resposta, alvo, recusa e devolutiva | Demo, app, WhatsApp, Admin e indicadores segregados |
| Conhecimento | Fonte/unidade/versão elegíveis e rastro técnico da recuperação | Mesma Ayla nos canais; nenhum acervo da landing |
| Agenda/contato | Autorização, horário, fuso, frequência, pausa e cancelamento | Fluxo futuro próprio; combinado não agenda nada |
| Comercial/conta | Oferta, checkout, assinatura e ligação autenticada da conta | Consome projeções permitidas; não promove contexto temporário automaticamente |

A forma física de persistência dos contratos deve ser definida após confrontar
schemas, RLS e todos os consumidores. Não há proposta de tabelas específicas
`demo_combinados`, `demo_memoria` ou `demo_avaliacoes`. A insuficiência atual
do ciclo de Plano para um ajuste pequeno, demonstrada em G05/G06, não autoriza
reabrir o Plano no WhatsApp nem criar outro dono para o mesmo estado.

## 3. Sessão: escopo e capacidades são conferidos no servidor

Contrato lógico proposto `SessionContext`, ainda não implementado:

| Campo lógico | Significado |
|---|---|
| `session_id`, `contract_version`, origem/canal | Referência estável da sessão e versão da interface de domínio |
| `mode` | Demonstração pública, experiência assinada ou QA administrativo; nenhum consumidor deduz o modo pelo texto do prompt |
| `scope` | Temporário da sessão, ou família autenticada e alvo autorizado; identificador temporário não é `membro_id` falso |
| `identity` | Dados declarados, posse do canal provada ou conta autenticada, com fontes/datas distintas |
| `phase`, versão do estado | Etapa da conversa, relógio e desfecho segundo o dono da sessão |
| `capabilities` | O que pode consultar, propor, persistir, entregar e importar neste escopo; derivado de autorização, nunca aceito cegamente do cliente |
| `runtime_provenance` | Core, skills, recuperador e unidades realmente observados; campos não comprovados ficam explicitamente desconhecidos, sem completar com configuração local |

| Modo | Perfil e conta | Estado de conversa/acompanhamento | Limite e continuidade |
|---|---|---|---|
| Demo pública | Não cria conta, trial, membro ou Perfil. Nome/e-mail são declarados; OTP comprova posse do WhatsApp, não identidade civil, e-mail ou conta | Contexto e decisões podem compor a sessão/resumo temporários, com seus estados. Não viram combinados permanentes da família | Até 20 minutos conforme SPEC; consumo e retomada pertencem à identidade/sessão existente, com relógio e primeira resposta útil entregues comprovados |
| Assinante autenticado | Usa apenas a família/alvo autorizados e o Perfil pertinente | Pode guardar acordo aceito, atualizar dados confirmados e registrar tentativa/resultado pelo domínio responsável, com escrita conferida | Retomada por IDs/versões/estado, nas condições de acesso do produto; não herda o limite comercial da demo |
| QA administrativo | Identidade de teste isolada; não usa conta de família real | Contexto fictício e auditoria de teste separados | Não consome nem consulta a cota pública como se fosse uma demonstração de visitante |

Na demo, nome da criança não é uma coleta obrigatória. A pessoa acompanhada
recebe referência temporária e só os detalhes necessários; ambiguidade do alvo
é resolvida antes de uma atribuição. A sessão não consulta um Perfil familiar
por coincidência de telefone ou e-mail. A resposta pública não revela existência
de conta. Um assinante que chega pela home exige decisão própria de jornada,
listada abaixo; não se improvisa associação automática.

### Fase, consumo e entrega não são o mesmo estado

Preservar as etapas da SPEC — dados, código, verificação, preparação, conversa,
fechamento, conclusão/falha/abandono — sem usar tudo como sinônimo de cota.
Solicitar código e preparar a sessão não consomem a conversa. A primeira
resposta útil entregue é o marco aprovado para iniciar consumo/relógio;
falha anterior não consome. Após esse marco, retoma-se a mesma sessão apenas
pelo tempo restante, sem abrir conversa ilimitada. Conclusão esgota o direito
segundo a regra de uso único.

O contrato precisa distinguir geração, inspeção, aceitação técnica, entrega e
valor útil. Um 200, callback aceito ou texto gerado não prova utilidade/visibilidade.
Definir e versionar o critério de primeira resposta útil e o marco de entrega,
incluindo recarga, falta de confirmação do cliente e concorrência. A menção
`consumida` como etapa final e o consumo iniciado no primeiro valor devem ser
projeções coerentes desse mesmo controle; não dois contadores independentes.
Esta entrega não altera a RPC/flag de identidade nem decide silenciosamente
um novo marco de consumo.

Resumo Web é a cópia principal reencontrável enquanto a sessão o permitir.
Entregas WhatsApp/e-mail têm estados próprios; falha de uma cópia não apaga o
resumo nem transforma aceitação SMTP em entrega. Duração e local de retenção
do contexto temporário, telefone, e-mail e resumo ainda dependem de decisão.
Não persistir dado sensível no navegador por conveniência nem presumir que um
`Map` de processo serverless sustenta a retomada.

## 4. Natureza e atualidade dos dados atravessam a sessão

Cada informação usada conserva alvo, origem, natureza, data da fala/observação
e atualidade. Relato confirmado pela família não equivale a prova clínica;
hipótese da família, inferência da Ayla e opinião de terceiro não se promovem
automaticamente a fatos. Uma menção recente com “talvez” não confirma interesse.
Data de importação ou de última conversa também não renova a preferência.

O resumo temporário pode apresentar essas diferenças. Importá-lo depois não
transforma dinossauros hipotéticos em gosto atual nem uma estratégia citada pela
Ayla em experiência da criança. Memória editorial e biblioteca de referências
são domínios diferentes: acrescentar um livro não cria informação de Perfil.

## 5. Estratégia, decisão, combinado, tentativa e resultado

Contrato lógico de acompanhamento, o mesmo nos consumidores:

| Objeto/dimensão | Estados ou dados | Transição autorizada |
|---|---|---|
| Recomendação | Conteúdo/versão, alvo, contexto, apoios e carga proposta | Pode existir sem resposta e sem acordo |
| Decisão | Sem resposta, aceito, recusado, adiado ou ajustado; referente/versão e fala/ação de origem | “Sim” só resolve uma proposta inequívoca. Recusa ou silêncio não são aceite |
| Combinado | Versão aceita, ação escolhida, apoio/limite, sinal observável; ativo/pausado/encerrado | Só nasce de aceite suficiente e operação conferida. Ajuste aceito gera nova versão; resposta atrasada não reativa a antiga |
| Execução | Ainda não experimentada, planejada, tentativa relatada ou interrompida; período/contexto | Aceitar tentar amanhã não prova execução hoje. Pode haver tentativa espontânea sem acordo anterior |
| Resultado | Desconhecido/não observado, ajudou, parcial ou não ajudou; relato e referência à tentativa/versão | Não deriva de elogio, estrelas, intenção ou artefato gerado. Ausência de retorno continua desconhecida |

Na demo, um aceite pode ficar registrado no **escopo temporário** e aparecer
no resumo como escolha da pessoa. Isso não cria uma tarefa no app nem garante
continuidade permanente. Na experiência assinada, o mesmo domínio pode
persistir o combinado e oferecê-lo na área por família/membro, após conferir
autorização e escrita. Nenhum objeto desse contrato é um Plano vazio disfarçado.

“Não quero cartões” é uma decisão sobre esse recurso; não recusa toda forma
de ajuda. “Gostei da ideia” mede percepção, não experimentação. “Ainda não
tentei” não apaga necessariamente o aceite de tentar depois. “Ajudou só na
entrada” é resultado parcial desse episódio, não habilidade consolidada nem
eficácia de toda a recomendação. Pausar um acordo também não é cancelar uma
agenda: se existir agenda autorizada, seu dono precisa tratar a própria ação.

Lembretes continuam outro domínio. Aceitar ajuste, importar resumo, assinar ou
dar estrelas não autoriza horário, canal, cadência, cron ou contato comercial.

## 6. Avaliação: instrumento, pergunta e escala explícitos

Há uma divergência a resolver com Karina e o dono da demo. A escala **0–5 foi
relatada no fluxo da demo** pelo coordenador; os dois documentos do checkout
original lidos nesta entrega não fixam escala numérica. A frente E propõe
**1–5** para utilidade/satisfação da conversa; o NPS existente usa **0–10** e
mede outra finalidade. Não foi escolhida uma escala definitiva por esta frente.

Contrato lógico `FeedbackAnswer`, sem assumir nova tabela:

- Referência da sessão/escopo e alvo avaliativo: conversa, resposta, material
  ou proposta, cada um com ID/versão quando disponíveis.
- `instrument_id` e versão: finalidade explícita, como utilidade da conversa,
  viabilidade da proposta, satisfação ou recomendação/NPS.
- Pergunta imutável por versão: texto ou referência/hash, idioma e ocasião.
- Escala explícita: mínimo, máximo, passo, rótulos e direção do instrumento.
- Resposta original: número/texto/recusa/adiamento, origem, data e referência
  ao convite ou identificação de retorno espontâneo.
- Metadados técnicos observados da resposta avaliada e referências usadas,
  com desconhecidos explícitos; a interface não inventa versões do runtime.

| Instrumento/ocasião | Tratamento do valor |
|---|---|
| Demo 0–5, se confirmada como decisão de produto | Preservar 0 e 5 como valores legítimos desse instrumento; não somar 1 nem rebatizar 5 como equivalente ao NPS |
| Conversa 1–5, proposta desta missão | Preservar o intervalo 1–5; validação rejeita 0 para esse instrumento. Ativação depende da decisão de produto |
| NPS 0–10 existente | Continua NPS, com a pergunta original e sem equivalência a estrelas |
| Texto espontâneo, sem escala/alvo inequívocos | Pode orientar a conversa; não fabricar número, instrumento ou escala para a agregação |
| Recusou, adiou ou não respondeu | Estado próprio; nunca nota zero ou resultado negativo da estratégia |

Uma pergunta alterada ou escala nova exige nova versão; não reescreve avaliações
antigas. Indicadores permanecem segmentados por instrumento, versão, população
e ocasião. Qualquer transformação analítica futura deve ser explicitada e
justificada; não se misturam médias de demo 0–5, conversa 1–5 e NPS 0–10.
Mesmo duas escalas numericamente iguais podem medir coisas distintas.

“Isso fez sentido?” e “Cabe na sua rotina?” podem gerar retorno qualitativo
útil sem pesquisa formal. Não precisam virar nota. Uma intenção explícita de
dar estrelas, quando houver instrumento/escala e alvo definidos, pode ser
capturada pela interface comum; a política para nota espontânea sem pergunta
ativa precisa de conciliação, não um intervalo implícito escolhido pelo parser.
“5 a 1”, idade, quantidade e número de opção não são avaliação.

Na demo, a SPEC exige conferir viabilidade antes de fechar. Na conversa assinada,
a candidata busca checagem contextual sem perguntar em toda resposta. O controle
de sessão conhece a ocasião; o Core recebe esse contexto sem ganhar um roteiro
universal. Frequência, recusa e adiamento são respeitados. Não há obrigação de
estrelas para continuar, pressão por nota alta ou autoalteração do Core por nota.

Satisfação, utilidade, viabilidade e resultado da estratégia continuam medidas
separadas. Nota alta não comprova tentativa ou eficácia; nota baixa não prova
falha clínica. Feedback negativo deve chegar à continuação do caso e à revisão
da equipe, em vez de ficar apenas numa fila que a conversa nunca consulta.

## 7. Importação opcional da demo após conversão

Assinar inicia o fluxo comercial explícito, sem trial criado pela demonstração.
A criação/ligação da conta não importa o contexto automaticamente. Posse do
mesmo telefone/e-mail não basta para escolher família ou criança de destino.

Percurso lógico proposto, ainda não implementado:

1. Autenticar a conta e resolver família/alvo permitidos. Não revelar conta
   existente na resposta pública da demo.
2. Apresentar prévia do que pode ser levado: fatos com suas datas/natureza,
   resumo e escolhas, com recusa e hipóteses separadas. Não selecionar todo o
   diálogo bruto por padrão.
3. Pedir aceite **específico de transferência**, identificando destino e itens.
   Aceite da estratégia, entrega do resumo, consentimento comercial e assinatura
   não substituem essa autorização.
4. Validar propriedade da sessão e do alvo; conservar origem/versão e deduplicar
   por referência de importação. Guardar em cada domínio pelo contrato canônico,
   sem fabricar membro, novo interesse ou tentativa no processo.
5. Conferir escrita e leitura do resultado por item. Só então confirmar o que
   foi importado. Falha parcial precisa ficar visível e repetível sem duplicar
   o já confirmado; não apagar a origem antes da conferência.

O que permanece temporário e por quanto tempo após a conversão depende da
política de retenção. Uma migração não renova a data do fato nem torna hipótese
confirmada. A transferência de avaliações históricas também precisa de regra:
preservar instrumento e escopo de origem, sem contar a mesma nota duas vezes
ou reapresentá-la como avaliação da experiência assinada.

## 8. Operações, interfaces e prova de escrita

O contrato pode ser consumido por comandos/projeções com nomes a definir na
implementação. Não são endpoints criados nesta entrega:

| Operação de domínio | Pré-condição | Resultado verificável |
|---|---|---|
| Preparar/retomar sessão | Identidade e capacidade conferidas, regra de uso único | Mesmo ID/tempo restante, ou recusa sem vazar existência de conta |
| Registrar entrega útil | Resposta/critério/entrega vinculados à sessão; concorrência controlada | Consumo/relógio do mesmo dono, sem cobrança/trial |
| Propor estratégia / registrar decisão | Alvo e referente/versão claros | Proposta e aceite/recusa separados, sem execução presumida |
| Guardar/alterar combinado | Aceite e escopo autorizado, versão esperada | ID/versão/estado retornados e lidos; zero linhas afetadas não é sucesso |
| Registrar tentativa/resultado | Episódio e versão corretos, relato datado | Observação separada de hipótese e satisfação |
| Solicitar/registrar feedback | Instrumento/pergunta/escala/alvo conhecidos, ocasião permitida | Valor bruto ou recusa/adiamento, vinculados e sem conversão silenciosa |
| Preparar/confirmar transferência | Conta autenticada, prévia e aceite específicos | Itens importados por domínio com origem e resultado conferidos |

Toda escrita crítica precisa conferir erro, registro afetado, alvo e leitura
posterior. Timeout/retry usa identidade da intenção e não duplica acordo,
avaliação ou importação. Versão esperada impede que evento atrasado sobrescreva
recusa, pausa ou edição mais nova. Uma falha de consulta continua diferente de
ausência de dados. A Ayla recebe o resultado real da ferramenta antes de dizer
“salvei”, “importei” ou “registrei”.

A UI comercial coleta/mostra a projeção autorizada e envia a decisão inequívoca;
não mantém cópia editável independente do Perfil, da biblioteca ou da avaliação.
O Admin revisa agregados e motivos pela mesma fonte do domínio, com acesso
apropriado. Indicadores de conversão não alteram consentimento nem substituem
o instrumento de satisfação.

## 9. Arquivos responsáveis, consumidores e dependências

| Área / arquivos existentes ou citados | Dono/consumidor | Dependência ou limite |
|---|---|---|
| SPEC demo, mapa de integração e `app/(preview)/nova-home/demonstracao/` do checkout original | Chat Planejar nova landing page: UI, copy e jornada comercial/demo | Não editar/importar nesta frente. Contrato de sessão e escala precisam ser conciliados antes de ligar UI |
| `lib/demonstracao/identidade.ts`, rotas de código e migração 0098 citadas na SPEC original | Dono de identidade/controle de sessão | Implementação descrita como local/flag desligada; não provar consumo ou produção pela existência dos arquivos |
| `lib/ayla/experimental.ts`, `lib/ia/engine.ts`, rotas dos canais e Core candidato | Integração Ayla e controle de sessão | G00 comprova runtime; G03 conduz e G04 recupera. O Core consome estado/capacidades, não executa persistência |
| `lib/conhecimento/fato.ts`, `extrair.ts`, `lib/kolo-vivo/incorporar.ts` e memória/contexto | Domínio Perfil/memória, frente G02 | Natureza/recência/procedência não podem sumir na leitura ou transferência; demo não usa esse caminho para gravar Perfil |
| `planos/actions.ts`, `lib/ia/plano.ts`, `conducao/estado-do-turno.ts`, rotinas | Domínio de acompanhamento, G05 | Reaproveitar padrões; resultado de Plano não é nota, plano vazio não é acordo, Plano WhatsApp continua suspenso |
| `painel/nps-actions.ts`, `feedback_beta`, `feedbacks`, `/ajuda` e dashboard de feedback | Domínio avaliação/suporte, G06 | NPS e fila qualitativa existentes não comprovam instrumento de estrelas por turno. Adaptadores não fabricam família para demo |
| Rotina, história, avatar e recursos existentes | Ferramentas/entregas, G05 | Recebem alvo e versão autorizados; geração, entrega, uso e resultado são estados diferentes |
| Comercial/checkout/conta e futura agenda | Donos comercial e agenda | Não criar trial ou importar contexto ao assinar; lembrete exige outro contrato/autorização. Nenhum cron nesta entrega |

G02 fornece a semântica de dados, G03 a condução, G04 as referências, G05 o
acompanhamento e G06 os instrumentos. G07 precisa integrar permissões,
concorrência, falhas e latência; G08 exige revisão da Karina; G09/G10 comprovam
ativação e uso. A definição da persistência compartilhada ou eventual
migração pertence ao dono do domínio após esse mapa, não à landing isolada.

## 10. Corpus proposto — ainda não implementado/executado

| Caso | Resultado exigido |
|---|---|
| Demo inicia/verifica OTP e ainda não recebeu resposta útil | Nenhum trial/conta/Perfil; preparação não consome conversa |
| Primeira resposta falha antes/depois do marco de entrega | Consumo/retomada coerentes, marcos distintos, sem uso ilimitado ou perda indevida |
| Recarga, segundo navegador e dupla requisição | Mesma sessão/tempo conforme posse verificada, sem dois consumidores ou duplicatas |
| Mesmo telefone já tem conta | Resposta pública não revela a conta e não consulta Perfil sem autenticação |
| Demo: “talvez goste de dinossauros” | Hipótese temporária, sem interesse confirmado em Perfil |
| Demo: aceita uma sugestão e recusa cartões | Escolha temporária e recusa separadas; não cria tarefa familiar ou lembrete |
| Assinante aceita tentar amanhã | Combinado ativo/planejado após escrita conferida; sem tentativa ou resultado inventado |
| “Você disse que ajudou, mas eu ainda não tentei” | Não experimentada; sem sucesso automático por palavra lexical |
| “Usei ontem, ajudou na entrada; fila ficou igual” | Tentativa e resultado parcial por episódio, sem apagar apoio/resultado anterior |
| “Gostei da ideia” / “cinco estrelas” | Percepção não vira execução; número só entra em instrumento/escala/alvo inequívocos |
| Demo 0, conversa 0, NPS 5 | Demo 0 só se instrumento 0–5 definido; conversa 1–5 rejeita 0; NPS 5 permanece em 0–10 |
| Pergunta muda de escala/texto/idioma | Versão nova e indicadores segregados; dados anteriores preservados |
| “5 a 1”, cinco anos, cinco cartões e opção 5 | Nenhuma nota fabricada; assunto original preservado |
| Recusa, adiamento e silêncio | Estados distintos, sem zero implícito ou insistência no mesmo episódio |
| Falha/zero linhas/timeout ao guardar nota ou combinado | Sem confirmação falsa; retry idempotente e mesmo alvo/versão |
| Conversão sem aceite de transferência | Conta separada; contexto da demo não entra no Perfil ou na área de combinados |
| Aceite parcial de transferência com dois filhos | Só itens escolhidos para o alvo autorizado, com natureza/data/origem preservadas |
| Importação parcial e retry | Resultado por item, sem duplicar, atualizar recência ficticiamente ou perder a origem |
| Recusar contato comercial ou pausar combinado | Não reduz acesso à demo, não cria/cancela agenda por inferência e não reativa autorização antiga |
| Mudança de canal no dia seguinte | Mesmo estado canônico autorizado; não pergunta tudo de novo nem mistura irmãos |
| Recurso falha após acordo salvo | Acordo permanece e recurso tem falha recuperável, sem afirmar entrega/uso inexistentes |

O corpus acima é requisito de implementação, não evidência de teste passado.
WhatsApp real exige canal/destinatário internos autorizados e o protocolo de
teste real; este documento não autoriza envio. Nenhuma família real foi usada.

## 11. Decisões ainda abertas e passagem de fase

Precisam de decisão/conciliação explícita, sem escolha silenciosa do agente:

- Escala e pergunta da demo: 0–5 relatado versus proposta 1–5 desta missão;
  NPS permanece outro instrumento. Definir também captura espontânea sem convite.
- Ocasião/frequência da pesquisa e checagem de viabilidade obrigatória no
  fechamento da demo versus contextual na experiência contínua.
- Retenção/local de contexto temporário, contatos, resumo e avaliações; quem
  pode reencontrar, corrigir ou retirar e o que ocorre após conversão.
- Critério de primeiro valor/entrega e projeção de consumo/retomada sobre o
  controle já implementado localmente; falha ou ausência de confirmação do cliente.
- Jornada do assinante que chega pela home; ligação de conta/alvo autenticados
  e transferência opcional por itens, incluindo avaliação histórica.
- Extensão física mínima dos domínios para sessão temporária e combinado aceito,
  após mapear schemas/RLS/consumidores; sem tabela exclusiva da landing e sem
  reaproveitar coluna NPS ou comentário de Plano como estrelas.
- Conteúdo e prova das entregas adicionais do resumo, consentimento comercial
  separado, atribuição de campanha e políticas comerciais mencionadas na SPEC.

| Fechamento desta entrega | Estado |
|---|---|
| Confirmado em produção | Nada novo; nenhum acesso a produção nesta frente |
| Somente preparação | Leitura de E e dois documentos originais, hashes, proposta de contrato e corpus |
| Ainda pendente | Decisões acima, implementação dos domínios/adaptadores, provas integradas, runtime e revisão da Karina |
| Próxima fase liberada | Conciliação do contrato pelos donos e preparação técnica. Não libera publicação, transferência automática, coleta ativa ou migração |
| G03 v2 | Continua retida, aguardando integração G04; esta entrega não executou modelo ou alterou a candidata |

Nenhum documento central, pendência, implementação da demo ou arquivo funcional
foi editado. O coordenador recebe os conflitos para reconciliar PEND-023,
PEND-110, PEND-125/PEND-127 quando aplicáveis, PEND-217/PEND-218 e PEND-254.
As provas e limites de G05/G06 permanecem na entrega E; este contrato não lhes
atribui aceite operacional.
