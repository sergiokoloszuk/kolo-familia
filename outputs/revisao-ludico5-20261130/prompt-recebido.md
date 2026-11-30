PROMPT PARA O CODEX — Lúdico Kolo Família (a partir do protótipo ludico5)

CONTEXTO
A Karina aprovou a direção de experiência do protótipo Lúdico (arquivo ludico5.html, título interno «Brincar e imaginar v3»). A família entra pelo momento que está vivendo, não por uma vitrine de ferramentas. O ChatGPT aprovou essa direção, com quatro ajustes. Uma auditoria independente (AVALIACAO_LUDICO5_v01, 26/11/2026) confirmou o valor visual e encontrou falhas de percurso, linguagem e integração. Use o ludico5 como REFERÊNCIA VISUAL das jornadas que já estão em tela cheia roxa. Não copie lógica fictícia. Não inicie outra rodada de redesenho no Claude. Não misture esta frente com o Plano Web V5.1, com a Home Web, com o Recuperador, com Stripe nem com produção.

FONTE DE REFERÊNCIA (não alterar estes arquivos)
- Protótipo: ludico5.html (anexado)
  SHA-256 ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6
  Título da página: «Brincar e imaginar v3»
- Prints da auditoria: anexados quando necessário
  
- Parecer: AVALIACAO_LUDICO5_v01 (anexado)
- Documento «Lúdico Kolo Família — passagem para o Codex» (Claude), se a Karina fornecer: as 15 perguntas, os checklists e as 18 telas. Se o documento não estiver no repositório, pedir o arquivo; não inventar as 15 perguntas.

NÃO TOCAR
- Banco de dados, migrações ou modelo de dados, salvo se faltar estrutura: nesse caso, apresentar UMA PROPOSTA DE MIGRAÇÃO SEPARADA, e esperar autorização, sem aplicar
- Stripe, billing, planos pagos
- Produção, flags de produção, deploy automático
- Home Web já autorizada (permanece independente)
- Recuperador, KBC documental, conciliação MAF, pacote de conhecimentos da Ayla (outra frente)
- Dados reais de famílias, fotos reais, nomes reais além dos exemplos do protótipo; não inventar relatos, desenhos, conquistas ou episódios

ORDEM DE TRABALHO (obrigatória)
1) MATRIZ DE REAPROVEITAMENTO do Lúdico que já existe no repositório, recurso por recurso, cruzada com o protótipo. Documento curto, no PR ou em um md da frente, com três colunas:
   - Manter como está (arquivo / componente / fluxo)
   - Adaptar (o que muda e por quê, apontando a tela do ludico5)
   - Não tocar
   Responder também às 15 perguntas técnicas do documento do Claude (de onde vêm Perfil e personagem, o que a IA usa e devolve, o que é salvo, o que não pode ser salvo — em especial a foto —, o que acontece sem internet) e às questões extras desta auditoria (lista abaixo). Só então propor o plano de implementação.
2) Implementar por MÓDULOS INDEPENDENTES, cada um em BRANCH SEPARADA, com base, responsáveis pelos arquivos e critérios de aceite próprios. Não misturar Lúdico, Plano V5.1, Home, Recuperador ou conhecimentos da Ayla na mesma branch.
3) Integração Ayla ↔ ferramenta ↔ Plano, na Web e no WhatsApp, como critério central — não como enfeite posterior.

MÓDULOS SUGERIDOS (ajustar na matriz, se o repositório já agrupar diferente)
A. Entrada e grupos («Do que vocês precisam agora?»)
B. Cronômetro (e uso dentro do Kit de espera)
C. Primeiro e depois
D. Kit de espera (orquestração: abre as ferramentas certas e volta)
E. Respirar juntas
F. Como ela está? (atualizar o visual, preservar a lógica cautelosa)
G. Rotina em cartões (o fluxo oficial novo; não reintroduzir o assistente legado r1/r2 como caminho da família, salvo reaproveitamento justificado)
H. Quantos sonos faltam (evento e datas reais)
I. Cartões para pedir e escolher (sem substituir CAA indicada por profissionais; aviso visível para a família)
J. Personagem
K. Colorir
L. Histórias
M. Brincadeiras
N. Pausas de movimento
O. Livro de memórias
P. Entender um desenho («O que o desenho conta»), sem interpretação psicológica automática
Q. Integração Ayla ↔ ferramenta ↔ Plano (Web e WhatsApp) — pode ser um módulo transversal com aceite próprio, obrigatório antes de declarar o Lúdico pronto

DIREÇÃO DE PRODUTO (obrigatória)
1. A família escolhe primeiro o que precisa (esperar, acalmar, organizar o dia, brincar, comunicar). A Ayla, numa conversa, identifica a necessidade, oferece o recurso certo, abre a ROTA REAL e devolve a família ao ponto de origem (conversa ou Plano), sem exigir que ela conte tudo de novo.
2. Critério central de pronto da integração: uma família consegue pedir uma ferramenta à Ayla no WhatsApp, abri-la, usá-la, salvar o que importa e voltar ao Plano. O mesmo combinado precisa estar disponível na Web e no WhatsApp. Uma tentativa relatada num canal aparece no diário do outro, sem duplicação.
3. Cronômetro: ao terminar, perguntar «Como foi a espera?» (Esperou bem / Esperou com ajuda / Foi difícil hoje). Três «Esperou bem» no mesmo tempo são RESULTADO OBSERVADO, não conquista e não declaração de que a criança «está pronta». A sugestão de subir o tempo (ex.: 5→10) é um EXPERIMENTO OPCIONAL e reversível: a família pode recusar e, depois de aceitar, voltar ao tempo anterior num toque. A Ayla pode propor; não afirma prontidão. Não pré-carregar histórico de esperas. Não copiar o modo de demonstração (1 minuto = 2,5 s) para o uso real; o tempo real é o padrão.
4. Cinco estados do Plano, quando a ferramenta estiver ligada a um Plano: proposto → escolhido → tentado → resultado observado → conquista confirmada. Escolha ≠ tentativa. «Ajudou» (ou «Esperou bem») não vira conquista sozinho. Só há conquista confirmada quando a família diz o que melhorou e confirma.
5. Fotos e privacidade, com regras SEPARADAS:
   - Foto para criar o personagem: uso temporário para gerar, não fica guardada (como o protótipo já afirma).
   - Foto de um desenho para «O que o desenho conta»: armazenamento temporário, exclusão depois da leitura ou no prazo combinado, consentimento explícito; a imagem permanece visível enquanto a família conversa e lê as pistas.
   - Foto do Livro de memórias: consentimento, persistência consciente, exclusão, e distinção entre a foto e o conteúdo derivado (texto, páginas).
   - Cada item sabe a qual criança e, quando couber, a qual Plano pertence. Isolamento entre irmãos.
6. Sem diagnóstico e sem interpretação psicológica automática. Em «O que o desenho conta»: primeiro a criança fala; pistas observáveis; nenhuma inferência sobre identidade, segurança interna ou emoção; nenhum texto pronto se ela não contou. O aviso «não é diagnóstico e não substitui profissionais de saúde» precisa estar visível, não atrás do rodapé.
7. «Como ela está?»: a criança pode apontar; o adulto pode marcar o que está vendo. Ideias são sugestões, não rótulos. Atualizar o visual para o padrão do Lúdico novo, sem impor um estado emocional e sem perder a cautela do texto atual («parece estar»).
8. Cartões para pedir e escolher não substituem recurso de CAA indicado por profissional. Deixar isso visível para a família, não só numa nota interna de protótipo.
9. Quantos sonos faltam: evento e datas reais, não só uma lista fictícia e um contador.
10. Kit de espera: cada atalho abre a ferramenta anunciada (bichinho, tempo, história, cartões, brincadeira) e devolve ao kit ou ao Plano. Não usar títulos que afirmem uma habilidade («A Manu sabe esperar»).
11. Lembretes, se existirem nesta frente, nascem desligados até a família autorizar canal, frequência e horário. Pausar ou encerrar cortam envios reais na hora.
12. Acessibilidade: alvos de toque das ações e do chrome (logo, Ayla, Plano, Lúdico, Perfil, migalhas, chips, abas, «Pular», tirar passo, trocar foto) com mínimo 44×44 px. Sem overflow horizontal. Sem texto essencial atrás de rodapé fixo. Sem ampulheta.
13. Ayla, Plano e Perfil, na barra, precisam ser rotas reais (ou ser omitidos até existirem), nunca botões mortos.
14. Demonstração e controles de protótipo, se existirem, só em painel interno, nunca na tela da família.
15. Tom: português do Brasil, linguagem simples e acolhedora. Nunca chamar a Karina ou a usuária de psicóloga ou neuropsicóloga. Não publicar, agendar, aprovar nem enviar mensagem a ninguém sem pedido explícito. Não misturar Nathuris e Kolo.

QUESTÕES TÉCNICAS EXTRAS QUE A AUDITORIA PEDE PARA RESPONDER (além das 15 do Claude)
- Onde está, no repositório, o Lúdico já existente, e o que pode ser reusado em cada módulo?
- Qual serviço real gera personagem, história, rotina, colorir e cartões? O que fazer quando estiver offline?
- Como a Ayla dispara uma ferramenta (Web e WhatsApp), com que parâmetros, e como a família volta ao ponto de origem?
- Como cronômetro, kit, memórias e desenho ficam ligados à criança certa e ao Plano certo?
- Política completa das três fotos (personagem, desenho, memórias): armazenamento, prazo, exclusão, consentimento, conteúdo derivado.
- O assistente de rotina oficial: como se conclui a criação depois de «Quem aparece nos cartões?», inclusive quando o personagem da criança já existe e o passo do tema não se aplica?
- Como evitar o bug do Kit (estado antigo em segundos vs estado novo em minutos/tema)?
- O que é legado (r1/r2, hubOld) e não deve ir para a família?

CORREÇÕES OBRIGATÓRIAS EM RELAÇÃO AO PROTÓTIPO
- Não usar o título «A Manu está pronta para mais tempo» nem «Quando já espera bem» como critério.
- Não pré-carregar histórico de esperas.
- Corrigir o Kit (tema, tempo, história).
- Destravar a nova rotina com botão de concluir/criar.
- Manter a foto do desenho visível nas etapas de ouvir e de ler; não esconder o aviso de não diagnóstico atrás do rodapé.
- Reescrever a leitura do desenho para não inferir identidade, segurança ou emoção, e para não inventar o que a criança não disse.
- Levar «Como ela está?», cartões, brincadeiras e demais telas ainda no creme ao visual aprovado, módulo a módulo, sem uma nova rodada de redesign geral.
- Subir os alvos de toque listados na auditoria para no mínimo 44×44 px.
- Tirar da tela da família os interruptores «Protótipo:».
- Colocar o aviso de CAA na tela dos cartões.

ENTREGA ESPERADA
- Matriz de reaproveitamento (manter / adaptar / não tocar) e respostas às perguntas técnicas, ANTES do código de implementação
- Módulos em branches separadas, com aceite próprio
- Integração demonstrável: pedir no WhatsApp, abrir, usar, salvar o que importa, voltar ao Plano
- Prints ou checklist de verificação em desktop e celular das telas do módulo
- O que não couber neste ciclo, listar no PR, sem improvisar no banco ou em produção

CRITÉRIO DE PRONTO (do conjunto, depois dos módulos)
Uma família consegue pedir uma ferramenta à Ayla no WhatsApp, abri-la, usá-la, salvar o que importa e voltar ao Plano, com a mesma informação visível na Web, sem declaração de que a criança «está pronta», sem interpretação psicológica automática, com as regras de foto cumpridas, e sem botão que finja funcionar.

---

