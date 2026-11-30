# Hub Lúdico — seis rotas existentes

29/11/2026 · `codex/dashboard-demo-20261201`.

**PASSOU COM RESSALVAS localmente.** Único funcional: `apps/web/src/app/(app)/ludico/page.tsx`. Acrescentados Timer e Meditação às quatro entradas existentes. Nenhuma ferramenta nova foi criada nem houve geração ao abrir o hub.

| Entrada | Rota | Estado honesto |
|---|---|---|
| Rotina Visual | `/ludico/rotinas` | Implementação existente, com validação própria do pacote de rotina. |
| Histórias | `/historias` | Rota/implementação existente; não revalidada operacionalmente por esta mudança. |
| Avatar | `/configuracoes/avatar` | Rota/implementação existente; não revalidada aqui. |
| Desenhos | `/ludico/desenhos` | Rota/implementação existente; não revalidada aqui. Aviso de não diagnóstico preservado. |
| Timer | `/ludico/timer` | PARCIAL: temporizador local; interface avisa que a contagem não fica salva. Badge “Versão simples”. Não promete vídeos temáticos ausentes ou retomada entre canais. |
| Meditação | `/ludico/meditacao` | PARCIAL: roteiro em texto para ler/salvar. Badge “Versão simples”. Interface explica escolher para quem é o roteiro dentro da ferramenta; não promete áudio/respiração animada. |

Meditação não recebe a criança ativa do hub e sua lista é familiar; o formulário existente tem seleção própria. A nova descrição esclarece isso, mas não corrige o fluxo nem comprova isolamento ponta a ponta. A geração tem custo/caminho próprios, não executados nesta rodada. Antes de publicação ampla, essa limitação exige revisão do percurso.

Sons, respirar interativo, colorir, memórias, kit de espera e cartões autônomos não foram anunciados com links falsos. O inventário de referência está em `outputs/ludico-ferramentas-inventario-20261129/INVENTARIO.md`; não localizado não equivale a inexistente em todos os projetos.

Baseline congelada **2/5**; depois **5/5**, cobrindo seis links e páginas realmente presentes, limites declarados, quatro entradas preservadas, ausência de links inventados e abertura sem gravação. É renderização local, não teste humano dos destinos. Sem modelo, banco real, rede, push ou deploy. Nenhum arquivo de voz, dados, Core, Stripe ou API foi alterado por esta expansão. Integração/build/Preview centralizados pelo root.
