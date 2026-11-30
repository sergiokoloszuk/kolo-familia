# Lúdico — reaproveitamento da fase Hub e Rotina Visual

**Atualização posterior:** após registrar o bloqueio do Preview, o responsável central liberou implementação LOCAL nos três arquivos de UI. Estado atual e testes depois da correção em `RESULTADO-UI-LOCAL.md`. As tabelas abaixo preservam o diagnóstico e o baseline anteriores; não representam publicação.

Data: 28/11/2026, America/Sao_Paulo. Branch inspecionada: `codex/dashboard-demo-20261201`; HEAD `488d52f5bad3cff6861ce68370f44e6316c2218f`. O diff local de Comunicação e as fichas de pendências pertencem ao responsável central e não foram alterados nesta frente.

Veredito do inventário: **PASSOU COM RESSALVAS**. Baseline da UI parcial: **FALHOU** em três dos cinco testes SSR. Reprodução no Preview: **NÃO EXECUTADA por esta frente**. Nenhuma alteração funcional, banco, chamada a modelo, envio, commit, push, merge ou deploy nesta entrega.

## Fontes e limite visual

O plano completo anterior foi localizado e lido:

- `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/p2-auditoria-cruzada-20261127/PLANO-COMPLETO-36-17.md` — 36 itens X01–X36 e 17 módulos A–Q.
- `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/p2-ludico/MATRIZ-REAPROVEITAMENTO-LUDICO.md` — matriz de origem e dependências.
- `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/p2-ludico/AVALIACAO-EXTRAIDA.txt` — parecer histórico do Grok, lido como evidência documental, não como novo teste.

Esses documentos registram `C:/Users/karin/Downloads/ludico5.html`, SHA-256 `ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`. **O HTML não está presente nesse caminho nesta sessão** (`Test-Path` false), nem foi encontrada cópia pelo nome nos worktrees ou HTML em attachments. A afirmação histórica de que estava disponível não comprova disponibilidade hoje. Não foi produzido render novo do protótipo nem alegada fidelidade visual. A direção de entrada por necessidade, uma etapa por tela e visual roxo vem do parecer/plano já recebido.

A ordem atual da Karina prevalece sobre a fila antiga: Hub + Rotina primeiro, Histórias e Desenho depois, outras ferramentas uma por vez. Não exigir construção de 17 módulos para validar uma rotina.

## Matriz mínima

| Área | Decisão | FATO no código atual | Adaptação proposta e aceite |
|---|---|---|---|
| Entrada Lúdico | ADAPTAR interface; MANTER identidade e rotas | `apps/web/src/app/(app)/ludico/page.tsx:41` tem quatro cards de ferramentas; `:100–113` consulta membros e resolve criança ativa | Porta “Do que vocês precisam agora?”, com destinos que funcionam. Não transpor ferramentas fictícias do HTML nem exibir botões mortos. Navegação acessível, toque 44×44, sem overflow |
| Rotina Visual / criação | MANTER serviço e dados; adaptar visual em etapa posterior ao diagnóstico | `rotinas/page.tsx:55–79` filtra lista pela criança ativa e lê interesses/avatar; `criar-rotina-visual.tsx:121–136` chama criação real; `:283–301` oferece avatar/tema | Preservar seleção explícita, opção de tema e ausência de avatar; CTA de geração explícita, não gerar pela seleção do personagem. Nenhum exemplo fictício preenche o caminho real |
| Cartões já salvos | ADAPTAR editor e persistência com o responsável backend | `rotinas/[id]/rotina-editor.tsx:419–444` só renderiza cartões em status pronto; erro ou gerando oculta os já salvos | Mostrar cada cartão salvo imediatamente, inclusive falha parcial e geração em curso. Reabrir não chama gerador; não perder os cartões prontos |
| Retentativa parcial | ADAPTAR editor; action compartilhada fica com root | `rotina-editor.tsx:405–409` mostra erro global; `GerarCards:1258` só oferece geração do conjunto | Erro claro no slot sem imagem e “Tentar de novo este cartão”; enviar `tarefaId` opcional no objeto existente de `gerarCardsVisuais`. Uma tentativa não regenera os demais nem remove URLs prontos |
| Polling / estado local | ADAPTAR três pontos juntos | `rotina-editor.tsx:186–191` refresh a cada 4s; `:193` inicializa tarefas só uma vez; `rotinas/[id]/page.tsx:124` usa key do status, remontando o editor | Atualizar mídia chegada do servidor preservando texto, ordem e edição locais. Não trocar a key por status. Testar chegada de imagem durante edição, inclusão de vários passos e navegação entre rotinas |
| URLs privadas | MANTER helper e reuso; correções backend separadas | `rotinas/[id]/page.tsx:96–101` assina imagens lidas; `:149` envia URL assinada ao editor; `lib/storage/imagens.ts:41` assina caminhos existentes | Voltar em outra sessão gera nova URL assinada do mesmo objeto, sem nova ilustração. Não persistir URL assinada como identidade do arquivo. Falha de leitura de imagem não deve parecer geração inexistente |
| Cartões/Lista, editar, marcar feito, imprimir | MANTER; adaptar alvos de toque | `rotina-editor.tsx:320–342`, `:243–258`, `:218–223`, `:415–425`, `:861–955` | Mesmas ações e dados. Marcar feito é ação da família; não é prova automática de conquista. Testar rollback visual de falha de escrita, sem falso sucesso |
| Suas rotinas, semana antiga e seletor | MANTER | `rotinas/page.tsx:105–112`, `:129–164` e atalho de semana ao fim | Irmã sem rotina não vê a rotina da outra; seleção não transfere mídia/interesses; rotinas antigas reencontráveis |
| Rotas WhatsApp | NÃO MUDAR URLs nem contratos | `lib/ayla/rotina-guiada.ts:1997,2674–2677,2978,3214,3348,3543`; `lib/ayla/orchestrator.ts:604,753` geram links para rotinas existentes | Mesmo link abre mesmo artefato e membro após autenticação. Não pedir WhatsApp real para validar; usar fixture e prova de autorização no Preview |
| Home/Core/Plano/Perfil/Stripe | NÃO TOCAR nesta fatia | Frentes compartilhadas com responsáveis próprios | Não criar segunda memória, recuperador, rotina ou status de conquista. Não modificar limite/direito das duas crianças já acompanhadas da Karina |

## Reprodução local já executada

Arquivos exclusivamente de teste em `outputs/ludico-ui-baseline-20261128/`:

- `editor-baseline.test.tsx` — cinco oráculos, fixtures fictícias; actions, navegação e rede substituídas. Não usa foto, família ou serviço real.
- `vitest.config.mts` — configuração separada do teste normal da aplicação.
- `EDITOR-ANTES.json` — resultado preservado.

| Teste SSR | Resultado observado |
|---|---|
| Controle: status pronto mostra URL salva | PASSOU |
| Status erro preserva cartão já salvo | FALHOU: URL não aparece no HTML |
| Status gerando preserva cartão já salvo | FALHOU: URL não aparece no HTML |
| Falha parcial oferece retry no cartão faltante | FALHOU: ação individual ausente |
| Controle: Lista preserva passos com falha de imagem | PASSOU |

São provas do comportamento do editor a partir de props. **Não provam por que a geração falhou em produção, nem salvamento/Storage/concorrência/RLS ou interatividade do browser**. O diagnóstico de backend e a reprodução no Preview continuam sob o responsável central.

Comando reproduzível (na raiz do checkout): `node node_modules/vitest/vitest.mjs run --config outputs/ludico-ui-baseline-20261128/vitest.config.mts --reporter=json --outputFile=outputs/ludico-ui-baseline-20261128/EDITOR-ANTES.json`. Não sobrescrever o baseline ao testar a correção: usar um arquivo DEPOIS separado.

## Cuidado: a rota de leitura também escreve

`apps/web/src/app/(app)/ludico/rotinas/[id]/page.tsx:82–93` faz `UPDATE rotinas.cards_status` ao reconciliar um status obsoleto. Portanto abrir essa página de uma rotina real não é uma auditoria estritamente de leitura. Não abrir uma rotina de produção para reproduzir o erro. No Preview com fixture, registrar a reconciliação se ocorrer em vez de descrevê-la como consulta pura.

## Contrato de integração entre responsáveis

- Root/backend: `rotinas/actions.ts`, `lib/ludico/gerar.ts`, `rotina-cards.ts`, Storage/API e prova do ambiente. Confirmado contrato compatível de `gerarCardsVisuais({rotinaId,tema,usarAvatar,avatarId,tarefaId?})`, com alvo validado no servidor.
- UI, quando liberada após baseline Preview ou bloqueio registrado: somente `ludico/page.tsx`, `rotinas/[id]/rotina-editor.tsx` e `rotinas/[id]/page.tsx`. Não há proposta de arquivo funcional novo nesta fatia.
- Comunicação, Core, Plano, acesso e ficha de pendências: dono central. Não sobrescrever o diff de `lib/ia/context.ts` ou alterações de outras frentes.

## Próximas etapas e aceite

1. **Diagnóstico e ambiente:** provar que Preview usa `kolo-familia-preview`, observar geração/leitura com fixture e registrar a causa sem expor chaves ou dados pessoais. Não confundir o relato de produção com reprodução técnica.
2. **Rotina:** corrigir persistência/retentativa com serviços existentes; mostrar sucessos parciais; testar criar, sair, voltar e reaproveitar imagens, falha de um slot, imagem expirada, escrita negada, duas requisições, edição e irmãos. Só depois nova interface validada em celular/desktop.
3. **Hub:** entrada por necessidade com capacidades reais, mantendo destinos legados e acessibilidade. Não anunciar como disponível timer/respiração/kit que ainda não foi validado.
4. **Histórias:** reutilizar `/historias`, leitor e geração; tema/personagem corretos, reabertura e falha parcial. Ficção não vira memória familiar. Não altera Core ou extrator nesta etapa.
5. **Desenho:** manter foto em todas as etapas; só desenvolver significado a partir de comunicação real da criança, incluindo gesto/apontar. Sem expressão, não produzir interpretação psicológica automática. Aviso visível de não diagnóstico; consentimento, retenção e exclusão reais antes de uso.
6. **Timer e Kit, depois Respirar e demais:** uma ferramenta por vez. Timer existente usa Date.now/pausa, mas não tem histórico observado comprovado. Kit deverá abrir tema, tempo e história anunciados. Três resultados não provam prontidão; aumento é experimento reversível. Respirar é opcional, sem medição ou terapia prometida. Cartões para pedir/escolher terão aviso visível de não substituição de CAA indicada por profissional, sem exigir oralidade, olhar ou reter pedidos.

Os três regimes de foto ficam distintos: referência de personagem não retida (ainda não comprovado); desenho temporário com consentimento/exclusão; memória conscientemente guardada e excluível. Não copiar casos ou histórias do protótipo para registros de famílias.

Risco: tamanho de mídia, duplicação de geração e perda de edição são funcionais, não acabamento. Rollback futuro deve atingir somente os três arquivos da UI e o pacote backend correspondente, sem apagar rotinas, objetos ou registros. Sem migração nesta proposta.

Nenhum gate G00–G10 é encerrado por esta auditoria. **0 módulos novos comprovados em produção**. A implementação funcional permanece aguardando liberação do responsável central após a etapa de diagnóstico pedida pela Karina.
