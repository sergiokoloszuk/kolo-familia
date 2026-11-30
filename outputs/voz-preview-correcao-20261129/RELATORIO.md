# Correções mínimas da condução — 29/11/2026

Branch `codex/dashboard-demo-20261201`; base `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76` + alterações locais. Veredito desta fatia: **PASSOU COM RESSALVAS**, apenas como contrato/contexto local. G03/E2 e produção continuam sem homologação de voz. Nada enviado ao banco, modelo, WhatsApp, Stripe ou produção por esta fatia.

## FATO — diagnóstico e causa

- O pedido "Quero falar só do Teo: ele não aceita encerrar a brincadeira dos dinossauros" era reconhecido como encomenda de jogo: a expressão regular associava qualquer "quero" a uma menção lúdica até 110 caracteres depois. O mesmo detector aceitava recusas literais. Os contrastes reproduziram esses erros antes do hunk.
- `assemblePrompt` injetava a obrigação de três jogos mesmo quando a família tinha reduzido a disponibilidade. A regra atual de exigência chegava ao system, mas disputava com essa nota específica de user/contexto e com "traga 1 ideia prática agora". Corrigir só a frase da energia não removia a oferta indevida.
- O núcleo ainda traduzia frases em emoções implícitas, mandava explicar um processo cerebral individual e encerrar com observação, além de exemplos com três a cinco opções. Isso contradizia a direção de produto e a restrição de cansaço.
- A autoria dos turnos nas conversas históricas não prova aceite: uma oferta da Ayla continua oferta, mesmo aparecendo antes na janela de histórico. O contrato agora explicita isso; a correção dos escritores é responsabilidade da frente de memória.
- A Web monta o núcleo do código. Não foi fingida a presença do Contrato integral do banco, catálogo moderno, livros ou BPs inexistentes no Preview.

## O que mudou

1. `pedido-brincadeira.ts`: pedido exige ligação direta entre verbo e recurso/participação; relato de encerrar brincadeira e recusa literal não ativam a nota. Positivos existentes e pedidos numéricos/jogar preservados no corpus focal. Não é parser semântico universal.
2. `ia/prompt.ts`: a primeira resposta, detectada pela ausência de assistant no histórico recebido, tem orientação de cerca de quatro frases, acolhimento baseado no relato, ajuda pequena segura e pergunta que altere o caminho, sem menu/títulos/listas/emoji. As próximas mantêm profundidade, sem limite fixo. Não é corte determinístico de respostas.
3. A oferta automática de jogo é removida durante a redução e na abertura. Quando elegível posteriormente, a Web reutiliza `BLOCO_PEDIDO_BRINCADEIRA` vigente, que já pede uma mecânica, eliminando a instrução Web concorrente de três alternativas. Não cria nova voz nem arquivo de regras.
4. `conducao/diretrizes.ts`: substituições pontuais nas regras existentes removem emoções presumidas, consolo automático, mecanismo causal individual e ritual de observação; acolhimento não obriga atividade. Ofertas da Ayla não viram promessas/combinações da família.
5. Os textos de segurança do Piso, bloco de crise e botões foram alinhados ao encaminhamento atual, sem primeiros socorros; o classificador determinístico/route é responsabilidade de outro agente. Esta prova não homologa a triagem clínica.
6. O contexto projeta o contrato opcional `ctx.alvoDoRelato` da frente de memória, escapando delimitadores e distinguindo outra criança/ambiguidade do membro em foco. Não muda o vínculo do plano/conversa nem grava fatos.

## Provas e limites

As baselines são separadas e preservadas: 10 contratos iniciais (4/10), +10 contrastes do pedido (9/20), identidade (20/23), contradições internas (23/26) e recusa/positivos adicionais (26/31). Depois dos respectivos hunks, 31/31. Nenhum oráculo foi redefinido após observar resultados. Hashes dos testes e fontes/snapshots em `MANIFESTO.json`.

A regressão das seis suítes relacionadas passou 321/321 antes dos últimos ajustes; `REGRESSAO-FINAL.json` registra a repetição após os hunks finais. O percurso real POST→engine→assemblePrompt com banco/provider em memória passou 13/13 na verificação de cansaço; não mede a voz. Lint focal dos três arquivos passou na primeira rodada; ver saídas/comunicação do integrador para o resultado final de typecheck/build.

Os testes desta pasta exercitam o montador/helper reais e examinam o contrato entregue, com cenários fictícios, sem gerar uma resposta. Eles demonstram seleção da nota, contexto e não contaminação de alvo no texto; **não** demonstram obediência do modelo, qualidade relacional, eficácia, salvamento real ou RLS. Primeira resposta considera o histórico recebido; uma janela sem assistant pode ser tratada como abertura, limitação a avaliar no percurso real. Não houve chamada adicional ao modelo nem query introduzida nos três arquivos desta fatia.

`TOKENS-ESTIMADOS.json` compara os mesmos cenários e estimador (`ceil(caracteres/4)`). Não equivale a uso faturado/latência real. A retirada do cardápio pode reduzir contexto; cada aumento é discriminado, sem esconder casos na média.

## Integração, risco e reversão

Três arquivos funcionais desta fatia; `context.ts`, `conversar/actions.ts`, `estado-seguranca.ts` e `route.ts` pertencem às outras frentes. A projeção depende do campo opcional de contexto integrado; o typecheck inicial capturou a ausência desse campo e avisou o dono. O responsável central repete os checks integrados antes do Preview. Não foram alterados APIs públicas, banco, esquema, Core do banco, flags, Home, pagamentos ou Stripe.

Rollback: reverter apenas os hunks desta fatia, usando os três snapshots de antes e a revisão do diff, preservando alterações de outras frentes. Não restaurar arquivos inteiros cegamente. Nenhum reparo de dados/migração é necessário.

Efeito compartilhado: regras centrais e detector de pedido são consumidos por outros canais; o WhatsApp oficial também usa Core do banco, que não foi modificado. A projeção e a abertura foram corrigidas especificamente na Web; **não** declarar voz do WhatsApp/demo aprovada por estes testes.

Incidente operacional: a primeira execução usou `pnpm exec vitest`, que criou `pnpm-lock.yaml` não rastreado e tentou checagem automática de atualização, sem sucesso. O arquivo foi informado ao integrador como artefato desta chamada, para excluir da entrega. As execuções seguintes usaram diretamente o binário local `node node_modules/vitest/vitest.mjs`, sem instalação. Nenhum segredo foi lido ou exibido.

Pendências relacionadas: PEND-229 (voz), PEND-259 (integração), PEND-018 (procedência/identidade). Nenhuma ficha alterada nem encerrada por este agente. As cinco conversas completas e a rodada de sete conversas continuam necessárias antes de aprovar a voz; o Preview precisa ser exercitado pelo integrador.
