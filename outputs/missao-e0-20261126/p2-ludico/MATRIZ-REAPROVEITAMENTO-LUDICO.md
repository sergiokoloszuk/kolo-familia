# P2 — Lúdico: matriz de reaproveitamento, sem implementação

Data de referência: 26/11/2026, America/Sao_Paulo. Revisão técnica feita por subagente Codex do mesmo sistema, não por auditor humano independente.

**Veredito da entrega de investigação: PASSOU COM RESSALVAS.** Há base real para reaproveitar avatar, histórias, rotinas e desenhos, além de relógio e meditação já existentes. Isso não aprova implementação, voz, privacidade, integração ou produção. Nenhuma ferramenta nova foi construída, nenhum teste com modelo ou serviço externo foi executado, nenhuma publicação foi feita nesta frente.

## 1. Escopo e qualidade da evidência

- FATO — fonte de comparação `main`: `8a18707de242ca877842bf102b7dba08e47d1eaa`. Checkout inspecionado: `9b3339848b82427c8e1fa5732652057c253fbd0e`, PR #168, cujas alterações de comunicação não estão aprovadas em produção. `git diff main..HEAD --name-only` não lista os componentes Lúdico abaixo. A matriz usa os comportamentos existentes nessa base, sem incorporar a candidata manual de conversa.
- FATO — HTML local `C:/Users/karin/Downloads/ludico5.html`, título `Brincar e imaginar v3`, SHA-256 `ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`.
- FATO — lidos `PROMPT_CODEX_LUDICO_v01.md`, parecer DOCX e `outputs/plano-v51/CONSIDERACOES-LUDICO.md` da worktree Web V5.1. Extração textual do DOCX preservada nesta pasta. Não se executou o JavaScript do protótipo.
- RELATADO — 118 capturas, 59 estados em cada largura, nenhum overflow e os defeitos de percurso/tamanho de toque constam do parecer recebido. Não foram repetidos por este revisor. Não apresentar essas contagens como teste novo.
- FATO — `ludico5.html:1475` declara dados fictícios, cronômetro acelerado, desenho montado com peças prontas e exemplos fictícios de brincadeiras. Sucesso visual no HTML não prova serviço, gravação, envio ou resultado.
- FATO — nenhuma consulta a banco, Stripe, famílias reais ou runtime de produção nesta atividade. Rotas e guards encontrados são evidência de código, não comprovação de produção ou de RLS ativa.

As referências relativas abaixo partem da raiz desta worktree. O manifesto ao lado registra caminhos absolutos e hashes. O relatório não contém fotos, URLs assinadas, credenciais nem dados de famílias.

## 2. Decisões já respondidas

1. Não redesenhar: a direção visual está aprovada; adaptar os módulos existentes à referência. Esta entrega não cria outro protótipo.
2. Web primeiro, mantendo contratos de identidade, persistência e continuidade desde o início; WhatsApp pede/retoma por texto ou áudio e fornece link autenticado. Upload e aprovação visual ficam na Web, conforme PEND-218, `docs/PENDENCIAS.md:10810`.
3. Vários planos ativos por criança, um prioritário. Olhares completos por padrão, guia opcional. Não reabrir essas escolhas na frente Lúdico.
4. As estruturas de gravação existentes podem ser usadas em ambiente controlado, sem mudança de esquema; dados reais e produção estão excluídos. Esta matriz não grava nada.
5. A escolha de uma estratégia não é tentativa. Resultado observado não é conquista. Uma ferramenta aberta não conclui uma etapa. Reutilizar o contrato da frente Plano em vez de inventar estados paralelos.
6. Não obrigar fala oral: expressão da criança pode ocorrer por gesto, apontar, CAA ou outra comunicação. Sem expressão confirmada, não preencher a lacuna com interpretação psicológica.
7. Sem gravação confirmada, não dizer que salvou. Sem envio confirmado, não dizer que enviou. Lembretes desligados e sem qualquer novo agendamento nesta frente.

## 3. Inventário de base e reaproveitamento

**Legenda:** M = manter serviço/contrato; A = adaptar interface ou conexão quando autorizado; NT = não tocar nesta entrega. “Não localizado” significa ausência nas rotas e buscas examinadas, não prova absoluta de inexistência em todo o ecossistema.

| Módulo / tela do protótipo | Decisão | Componente e serviço real / evidência | Capacidade comprovada nesta auditoria | Lacuna para a experiência aprovada | Dono funcional / conflito / dependência |
|---|---|---|---|---|---|
| A Entrada e cinco grupos — `hub:1469`, `grp:1473`, `GROUPS:1460` | A interface; M autenticação e criança ativa | `app/(app)/ludico/page.tsx:41`, `:91`, `:100`; `lib/crianca-ativa.ts` | Hub tem quatro destinos: avatar, histórias, rotinas, desenhos; consulta família/membros e usa seletor | Entrada por necessidade e grupos não existem como no HTML. Não anunciar ferramentas sem rota/capacidade válida. Preservar menu/Home fora do escopo | P2/Lúdico. Navegação comum: alinhar PEND-219/220; Home independente NT |
| B Cronômetro — `tm3:1371` | M relógio; A visual e parâmetros | `/ludico/timer`, `timer-client.tsx:8`, `:85`, `:99–131` | `Date.now()`, pausa/retomada, durações 5/10/15/20/30 min, temas visuais. Implementação local de relógio encontrada | Tema/tempo vindos do Kit; estados por criança/Plano; feedback observado; testes de background/retomada. Não há salvamento identificado nesse cliente | P2; resultado depende contrato Plano/G02. Entrada do hub está comentada por decisão anterior (`ludico/page.tsx:79–86`), não reativar silenciosamente |
| C Primeiro e depois — `pd:742` | M infraestrutura de cartões; A composição futura | Rotinas e cartões: `lib/ludico/rotina-cards.ts`, `rotina-servico.ts:47`, rotas de cartões/PDF | Há produção de cartões e artefato de rotina; não foi encontrada ferramenta autônoma de dois cartões | Distinguir composição simples de gerar rotina inteira; vínculo/retorno; não gerar por mera menção. Evitar duplicar backend de cartões | P2 + PEND-004; sem alteração atual no fluxo de rotina |
| D Kit de espera — `ke:755` | A orquestração; M ferramentas reais | Timer, histórias, rotinas e futuros cartões | Componentes separados têm implementação; Kit integrado não localizado | Estado tipado de tema/duração/unidade/objetivo; abrir o artefato correto; preservar volta. Não copiar `st.tm` versus `st.t3` nem título de história que abre outro conteúdo | P2 após B e C e capacidades; não requer gerar mais um catálogo ou memória |
| E Respirar juntas — `ac3:1389` | A ferramenta; M somente capacidade pertinente | `/ludico/meditacao`; `lib/ludico/meditacao.ts:74`, `:185` | Serviço cria roteiro para adulto ler e sugestões de temas; não é motor de animação/sopro ou captura de microfone | Interação guiada acessível, possibilidade de parar/recusar, sem alegar medição de sopro. Meditação existente não equivale à tela respiratória. Conteúdo de saúde requer revisão de segurança antes de família | P2 + comunicação/segurança. Meditação está ocultada do hub; preservar até decisão explícita |
| F Como ela está? — `ac1` alias, `ac:770` | A interface; M registros adequados após conciliação | `/registrar/diario`; `actions.ts:59`, `:84`, `:94` usa `check_ins_diarios` e escala emocional | Há escrita de escala emocional e diário. Não há prova de que esses campos distinguem autoexpressão da criança versus observação do adulto | “Parece estar” quando observação; origem, data e precisão; não impor rótulo ou diagnóstico. Só reutilizar campo cuja semântica for compatível; não escrever expressão inferida como relato | G02 é dono dos escritores; P2 não alterar diário antes do inventário/conciliação |
| G Rotina em cartões — `rw:564` e uso `r3:590` | M gerador, persistência, PDF; A experiência | `/ludico/rotinas/assistente`; `actions.ts:56`, `:76`, `:124`; `lib/ludico/rotina-servico.ts:47`; progresso e resultado existentes | Assistente Web chama mesmo `gerarRotina` usado pelo WhatsApp; membro filtrado por família; há persistência e edição de tarefas | Transpor escolhas de sequência/personagens, conclusão sem travamento; confirmar cada escrita e recuperação. O parecer relata bloqueio no HTML em “Quem aparece nos cartões?”; não é reprodução de defeito no produto | PEND-004, G02 e responsável rotinas. Não substituir fluxo real pelo `r1/r2` fictício |
| H Quantos sonos / contar dias — `cd:750` | A nova composição; M datas/rotinas só se pertinentes | Não localizada rota/serviço dedicado nas buscas de rotas/lib | Não comprovada implementação autônoma | Evento com data real, timezone e criança; calendário não deve diminuir por abrir tela nem inventar data/resultado; persistência precisa caber em contrato existente, ou limitação para decisão separada | P2 + persistência Plano quando houver; sem migração automática |
| I Cartões pedir e escolher — `cm:762` | M renderização/ilustração quando adequada; A ferramenta e semântica | `rotina-cards.ts`, `lib/ludico/gerar.ts:141`; não localizada ferramenta CAA autônoma | Capacidade de ilustrar/servir cartões de rotina, não de prescrever um sistema CAA | Vocabulário funcional, recusa e preferências, autoria de escolha, aviso visível de não substituição de CAA profissional; não converter rotina em CAA por renomeação | P2 + curadoria/comunicação. Não alterar Core/skills ou reter objetos como treino |
| J Personagem — `avw:849` | M geração, galeria, seleção; A fluxo visual | `/configuracoes/avatar/[id]`; `actions.ts:17`, `:65`, `:174`, `:267`, `:308`; `lib/imagem/avatar-prompt.ts:139`; `generate.ts:219`, `:308` | Descrição → geração → insert confirmado → seleção; vestir cria nova versão; intenção validada por família/membro antes de retomada de história | Foto de pessoa como entrada não encontrada nesse formulário/schema. Não prometer “foto não fica guardada”. Consentimento/retenção/custos e círculo de personagens exigem PEND-221/222 | Avatar/PEND-218/221/222; preservar seleção e versões. Não reimplementar gerador |
| K Colorir — `co3:1406` | M provedor de imagem; A processamento/experiência | `lib/imagem/generate.ts:219`, `:308` é gerador genérico; avatar tem estilos, mas não localizada cadeia dedicada de contorno + regiões pintáveis | Há geração de imagem; não prova de segmentação ou pintura digital | Prompt de contorno, áreas fechadas, pipeline de regiões preenchíveis, histórico de pintura e impressão. Imagem bonita não garante desenho pintável. Falha deve permitir alternativa coerente, sem falso sucesso | P2/imagem. Não modificar prompt de avatar para atender outro produto nem prometer gerador pronto |
| L Histórias — `h1:612`, `h2:618`, `h3:626`, `h4:635` | M geração/leitor/galeria; A revisão e ida/volta | `/historias/criar`, `/historias/[id]`; `actions.ts:86`, `:101`, `:139`, `:174`, `:376`, `:442`, `:467`; `lib/historias/gerar.ts` | Cria história, valida criança/família, usa avatar selecionado, gera páginas; existe retomada por intenção | Parâmetros do Kit/Plano, conclusão efetiva, impressão/exportação a verificar, falhas recuperáveis. Não tratar história ficcional como memória de episódio da família | PEND-216/218; action de enriquecimento do Perfil (`:376`) também é escritor G02, não tocar sem conciliação |
| M Brincadeiras — `br:869` | M conhecimento/skills existentes; A entrega reutilizável | `lib/ayla/experimental-prompt.ts` e `experimental.ts` na frente #168; não localizada biblioteca funcional “Kolo Brinca” com o catálogo demonstrado | Existe orientação textual de brincadeiras na Ayla; nome de banco no rodapé do HTML não prova acervo real revisado | Repertório aprovado com tempo/energia/interesses/recusas; vínculo sem tarefas extras; seleção não deve obrigar nova brincadeira se a família quer adaptar uma conhecida | Curadoria/KBC + G03/G04/E2. P2 não copiar regras ou alterar experimental-prompt. Falhas de voz E0 continuam abertas |
| N Pausas movimento — `mv:913` | A ferramenta; M consulta pertinente no futuro | Não localizada rota/motor dedicado | Somente proposta do HTML identificada | Movimento opcional e adaptado à disponibilidade/capacidade; duração real, sem avaliação corporal inferida; conteúdo e segurança editorial antes de oferta | P2 + curadoria; não usar animação como evidência de competência motora |
| O Livro de memórias — `lm:916` | M fatos/registros existentes e peças de leitura/imagem; A composição | `/registrar/diario`; histórias oferecem páginas/leitor, mas são ficção gerada | Há diários e artefatos com imagens; não localizada cadeia de livro factual com consentimento/seleção de fotos | Só episódios reais selecionados e confirmados; preservar origem/data; foto propositalmente persistida com exclusão; sem inventar semana/conquista. Não reaproveitar gerador ficcional sem contrato factual separado | G02/Perfil/Evolução + P2; não criar outra memória. Uso da foto e derivatives precisa revisão |
| P Entender desenho — `d1:641`, `d2:648`, `d3:658`, `dl:669` | M upload/galeria/análise por fases; A limites e visual | `/ludico/desenhos`; `actions.ts:49`, `:142`, `:166`, `:226`; `lib/ludico/desenho.ts:27`, `:46`, `:135`, `:152`; `[id]/page.tsx:70`, `:97` | Primeira análise limita-se a observação/perguntas; resposta da criança precede releitura; detalhe assina e mostra imagem | Releitura ainda solicita interpretação de energia/coerência e olhar junguiano: requer revisão frente à regra de não inferir emoção/identidade. Manter imagem/aviso visíveis; expressão inclusiva; exclusão de mídia comprovada | P2 + segurança editorial + G02 quando houver registro. Não copiar fallback fictício do pato do HTML |
| Q Integração Ayla ↔ ferramenta ↔ Plano ↔ canais | M intenção, auth, serviços; A extensão contratual posterior | `lib/ludico/intencao.ts:3`, `:23`, `:79`, `:97`; `lib/ayla/orchestrator.ts:2279`, `:2300`; `lib/ayla/rotina-guiada.ts:2978`; Plano V5.1 em worktree própria | Intenção persistida para avatar/história/rotina; origem app/trial/WhatsApp; family/membro; dedup por sourceMessageId e reconsulta após conflito; atualização confere linha. Links autenticados e rotina compartilhada encontrados | Não cobre automaticamente os 15 recursos, vínculo tipado ao Plano, capacidades universais ou retorno genérico. Precisam de conciliação PEND-218/220 + contrato Plano. Sem alterações de chamadores nesta matriz | G02/G03/G04, Plano #167, comunicação #168, PEND-218/220. Não editar orchestrator/rotina-guiada/plano compartilhados em paralelo |

## 4. Respostas técnicas adicionais

### Serviços e modo sem conexão

**FATO:** avatar usa `lib/imagem/generate.ts`; histórias usam seu gerador e persistência; rotinas usam `rotina-servico`, `gerar`, `rotina-cards`, `rotina-pdf`; desenho usa `desenho.ts`. Meditação é roteiro textual para leitura do adulto. Timer é estado local do cliente.

**INFERÊNCIA:** o relógio já carregado pode continuar sem internet enquanto a página/sessão permanece viva, mas navegação/refresh em aplicativo desconectado não foi testado. Não há prova de recuperação offline persistida. Geração, autenticação, consulta e escrita dependem de conexão/serviços.

**PROPOSTA:** ferramentas locais podem continuar com aviso explícito do que não foi salvo; geração/gravação falha conserva rascunho não sensível quando adequado e oferece retentativa idempotente. Não introduzir fila offline, armazenamento de fotos no browser ou confirmação otimista nesta frente.

### Criança, Plano, disparo e retorno

**FATO:** `IntencaoLudico` já carrega `family_account_id`, `membro_atipico_id`, `artefato`, `etapa`, `payload`, `avatar_id`; as leituras filtram família e expiração e podem filtrar membro. O tipo de artefato é fechado em avatar/historia/rotina. Não há `planoId` tipado nessa estrutura. `origem` da intenção não equivale automaticamente à procedência de todo resultado posterior.

**PROPOSTA:** no futuro, reutilizar a mesma identidade autenticada, intenção e eventos do Plano para acrescentar contexto mínimo permitido (membro, Plano quando houver, capacidade, parâmetros, origem verificável e retorno interno validado). Escolher o destino no servidor. URL de retorno arbitrária, `familyId` fornecido pelo cliente ou consulta antiga da irmã não autorizam escrita. Parâmetros ainda não suportados devem aparecer como lacuna, não escondidos num payload sem validação.

**FATO:** `atoSobreArtefato` (`lib/conducao/ato-artefato.ts:204`) já diferencia criar/editar/conversar/recusar/reenviar. Não trocar essa lógica por uma regra “mencionou ferramenta = criar”. PEND-220 ainda está aberta; não declarar catálogo completo apenas porque a lista do HTML tem nomes.

### Três regimes distintos de foto

| Uso | Fato local | Limite / condição para futura implementação |
|---|---|---|
| Referência para avatar | Formulário/action atual analisados recebem descrição. Avatar gerado fica persistido. Não encontrada entrada de foto de pessoa nesse fluxo | PEND-221 exige consentimento, prazo e eliminação da referência, terceiros e revisão. Não dizer “foto temporária” antes de provar cliente, Storage, provider, cache e derivados |
| Foto do desenho | Action faz upload no bucket imagens e armazena URL/path. `getPublicUrl` é chamado; leitor usa `assinarImagem`, TTL padrão 2h (`storage/imagens.ts:20`, `:48`) | O helper diz bucket privado, mas política real não foi lida: `getPublicUrl` não prova acesso público. Foto não é temporária por padrão nessa action. `excluirDesenho:226` apaga linha, sem remover objeto nessa função; limpeza global/expiração não investigadas. Nunca afirmar eliminação integral com base nesse delete |
| Fotos de memórias | Ferramenta específica não localizada | A finalidade é guardar foto por escolha, diferente de referência temporária. Contrato de consentimento/retirada precisa abranger original, derivados, seleção de pessoas e compartilhamento; não reutilizar tabela de desenho sem justificar semântica |

### Conclusão de rotina, tempo e legado

- **FATO:** a rotina real tem `aplicarRotinaIA` e tarefas persistidas. O travamento no passo de personagens é relatado no HTML, não ausência da action real. Futuramente ligar a confirmação visual ao retorno efetivo dessa operação e não ao avanço local de etapa.
- **PROPOSTA:** Kit passa um valor explícito de minutos/duração e um identificador de tema aceito pelo timer. Um único estado governa criação/abertura. Tempo real por timestamp, sem o fator de aceleração do protótipo; testes de 60 s não podem usar 2,5 s como prova de relógio real.
- **FATO:** `r1/r2/rl/hubOld` são identificadores do HTML. Não são evidência de legado obsoleto no produto. Preservar PEND-004 e as rotas atuais; não deletar fluxo porque seu nome se parece com o da demonstração.
- **FATO:** resultado de rotina já usa `funcionou/parcial/nao_testou/nao_funcionou`. `rotina-resultado.ts:75` verifica erro e linhas afetadas, preservando a nota textual. Esses valores não incluem “conquista confirmada”. Não inventar que três sucessos conferem prontidão nem tratar “quero ajustar” como prova detalhada de tentativa nova.

## 5. Preservar / conciliar / não tocar

| Área | Situação verificada | Dono/decisão de integração |
|---|---|---|
| Hub, intenção, rotina-serviço, rotina-resultado, desenho, histórias/actions, avatar/actions, diário/actions, storage/imagens | 9 arquivos com SHA idêntico entre esta worktree e `ayla-web-v5-interna-20261126`, no instante da auditoria; manifesto registra hashes | Não existe conflito textual atual nesses 9. Isso não autoriza escrita: histórias/diário são escritores G02; rotinas têm PEND-004; mídia tem privacidade. Recomparar antes de qualquer edição |
| Plano V5.1 | Componentes e `lib/plano-v51/*` existem somente na frente própria considerada; `contrato.ts:26–27` distingue registrar resultado e confirmar conquista | Dono: frente Plano #167. Contrato e experiência não serão copiados para esta branch. P2 deve consumir a integração futura, sem criar segundo estado de resultados |
| Ayla/recuperação/comunicação | #168 altera experimental, diretrizes e recuperação; não é publicação | Dono: G03/G04/E1/E2. P2 não alterar Core, prompts, boas práticas ou chamadores para “fazer caber” o Lúdico |
| Memória/perfil/diário | G02/C2 tem invariantes e inventário em andamento; PEND-249 relata sobrescrita de preferências | Não habilitar novos escritores usando interpretação como fato. Reusar contrato após correções e testes da frente; reportar dependência |
| Lembretes/interrupção | PEND-248 é P0 pendente; texto de pausa pode não executar ação | Não oferecer lembretes novos nem afirmar parada. Qualquer futura experiência depende de confirmação de escrita e teste de nenhum envio após pausa |
| Home, landing/demonstração pública, billing/Stripe/webhooks, flags, esquema/banco e dados reais | Fora da autorização desta frente | NT. Não alterar layout/menu global, acesso ou direitos. Links propostos não equivalem a exposição pública |

Nomes acima indicam responsabilidade funcional registrada, não atribuição inventada a uma pessoa. Uma equipe específica adicional não foi comprovada. Antes de editar arquivo comum: confirmar responsável, comparar conteúdo atual, listar testes afetados e obter a autorização do pacote. Não criar branches, merge, PR ou deploy nesta entrega.

## 6. Menor sequência futura recomendada, sem iniciar execução

1. **Capacidade e entrada reais:** reutilizar hub/identidade e mapear somente destinos existentes, preservando ocultação atual de timer/meditação até decisão. Adaptar visual dos módulos por necessidade; não apresentar todos os recursos como prontos.
2. **Uma ferramenta existente de ponta a ponta:** aproveitar história ou rotina com confirmação e retorno verificável. Manter transformações de identidade/memória com seus donos. Não exigir construção de todas as ferramentas para demonstrar um percurso real.
3. **Timer e Kit:** reusar relógio, contrato único de unidade/tema e resultados observados; Kit compõe ferramentas, não gera cópias. Não inventar histórico, crescimento obrigatório ou conquista automática.
4. **Ferramentas sem serviço dedicado:** especificar capacidade mínima caso a caso. Primeiro/depois pode reusar cartões; livro de memórias exige contrato factual; colorir exige áreas pintáveis. Registrar falta de suporte no esquema antes de propor qualquer migração separada, sem executá-la.
5. **Continuidade integrada:** depois de G02 e contratos do Plano/capacidades estabilizados, validar mesmo membro/Plano, origem Web/WhatsApp, recusas, falha parcial, retomada, exclusão e ausência de repetição. Não criar outra memória ou recuperador.

Não são 17 branches obrigatórias nem autorização para iniciar fases. A lista A–Q organiza o inventário; as entregas devem ser independentes e pequenas, com donos claros.

## 7. Critérios de pronto e provas futuras

Nenhum teste abaixo foi executado nesta matriz. São condições verificáveis para uma implementação futura autorizada.

- **Compreensão:** necessidade abre ferramenta pertinente; recusa, conversa sobre artefato e pedido de reenvio não criam novo recurso. Perfil/histórico evitam repetição sem inventar episódios.
- **Transformação:** parâmetros aprovados realmente governam imagem, sequência, duração e história; Kit abre tema/tempo corretos; colorir retorna contorno utilizável, não apenas ilustração bonita.
- **Comunicação:** linguagem aprovada, hipótese preservada, meios de expressão inclusivos; alertas de desenho/CAA visíveis; sem promessa de terapia, resultado, prontidão ou gravação inexistente.
- **Viabilidade:** desktop e celular, toque ≥44×44 inclusive navegação/chips/remoção; sem overflow/rodapé encobrindo; loading/erro/retentativa; navegador em background e relógio real; offline sem falso sucesso.
- **Continuidade:** família A não lê/escreve B; irmãos não trocam mídia/resultados; Plano correto; abrir não conclui; escolha não vira tentativa; resultado não vira conquista sem confirmação; recuperar em nova sessão; excluir respeitado; idempotência/conflito e falha de escrita negativos.
- **Mídia:** não usar fotos reais nos testes; imagens sintéticas, consentimento e retenção verificáveis, acesso cruzado negado, URL expirada, objeto órfão e exclusão de original/derivados. Inspecionar configuração permitida antes de alegar privacidade operacional.
- **Operacional/custos:** número de consultas e chamadas ao modelo, tokens por geração, duração da primeira resposta útil e conclusão, falhas e recuperação; medir base e adaptação com mesmos casos. Reutilização de serviço não prova latência igual. Não acrescentar geração à abertura do hub ou ao timer.
- **Segurança:** risco atual interrompe fluxo de ferramenta/Plano, independe de recuperação vazia; não transformar orientação urgente em etapa. Revisão clínica/editorial de conteúdo quando pertinente antes de famílias.

Imagens e checklist futuro devem comprovar desktop/celular reais; capturas do protótipo ou a contagem do parecer não substituem esses testes. Validação local não fecha G00/G10 nem libera produção.

## 8. Dependências/documentos e pendências para o responsável central

**Já disponíveis e não precisam ser pedidos novamente:** HTML com hash, avaliação DOCX, prompt Lúdico, decisões de vários planos/prioridade, conteúdo completo por padrão, autorização de gravações existentes sem esquema, nota anterior V5.1 e contratos locais examinados.

**Ainda não localizado:** “Lúdico Kolo Família — passagem para o Codex”, atribuído ao Claude, com as 15 perguntas/checklists. Busca por nomes em Downloads e na pasta de outputs da frente V5 encontrou somente os materiais já lidos. Não inventei as 15 perguntas. A falta não impede esta matriz; impede afirmar que esse checklist específico foi respondido. Pedir apenas se ainda houver exigência de responder esse documento integralmente.

**Dependências técnicas futuras:** revisão ativa dos donos de G02/PEND-004/218/220/221/222 e Plano #167; situação dos contratos de gravação/isolamento; configuração real de mídia quando houver autorização de leitura; conteúdo editorial de ferramentas ainda não revisadas. Não presumir que exigem novas tabelas ou novo acervo.

**Fichas existentes que o responsável central deve conciliar, sem baixa por esta entrega:** PEND-004, 018, 027, 216, 218, 219, 220, 221, 222, 223, 248, 249 e PEND-100. Não as alterei. Os achados de retenção de desenho e releitura interpretativa devem ser relacionados às fichas existentes adequadas ou registrados pelo responsável central, sem correção silenciosa.

**Balanço:** matriz e manifestos locais entregues; código funcional intacto; nenhum novo recurso comprovado em produção; nenhum gate G00–G10 encerrado por este relatório. A integração e a publicação continuam dependentes dos gates aplicáveis e do “ok” do pacote.
