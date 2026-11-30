# Lúdico — resultado local da UI, 28/11/2026

Branch `codex/dashboard-demo-20261201`; base `488d52f5bad3cff6861ce68370f44e6316c2218f`; mudanças locais, sem commit, push ou deploy. Risco CRÍTICO pelos dados de criança e artefato persistente. Veredito desta fatia: **PASSOU COM RESSALVAS**. A prova no Preview continua bloqueada pelo preflight/atores QA sob o responsável central, e nenhum gate foi encerrado.

Após o diagnóstico e registro desse bloqueio, o responsável central liberou implementação LOCAL independente. Foram alterados somente:

1. `apps/web/src/app/(app)/ludico/page.tsx`: entrada “Do que vocês precisam agora?” e quatro destinos reais. Preserva seletor e URLs existentes. Timer, Kit e ferramentas ainda não validadas não foram anunciados. A direção visual é a documentada no plano/parecer; o HTML original está ausente, portanto não há alegação de fidelidade visual conferida.
2. `apps/web/src/app/(app)/ludico/rotinas/[id]/rotina-editor.tsx`: renderização de cartões salvos em `erro`/`gerando`; estado individual de imagem faltante e retry por `tarefaId`; falha de acesso oferece renovar acesso à imagem, sem gerar outra. Mídia de polling é derivada dos novos props, preservando texto, ordem e marcações locais. Novos passos confirmados pelo servidor entram; exclusão local não é restaurada por polling atrasado. Alvos de toque dos botões ≥44px por regra local do contêiner; medição visual em browser continua pendente. Removida ampulheta dessa espera em favor de indicador existente de ícone.
3. `apps/web/src/app/(app)/ludico/rotinas/[id]/page.tsx`: key estável por rotina; falha de leitura de tarefas não é confundida com cartões ausentes e não aciona reconciliação; CAS inclui `updated_at` para não marcar erro sobre progresso concorrente; lookup de avatar filtra também família.

Nenhuma edição em actions, geração, API, Storage, Core, Plano, Perfil, Stripe, migração, flags, Home ou produção por esta frente. O root mantém a integração das actions/backend. Todos os caminhos de teste são fictícios e as actions/rede estão substituídas nos ensaios UI.

## Provas executadas

| Teste | Antes | Depois | Limitação |
|---|---|---|---|
| Cinco SSR fixos do editor | 2/5 | 5/5, zero pulados | Render HTML, sem navegador ou callbacks reais |
| Sincronização de mídia e edição local | — | 7/7 | Função pura, não é prova de interação/hidratação completa |
| Leitura com erro e CAS concorrente da página | — | 2/2 | Supabase fictício; nenhuma escrita em banco real |

O arquivo dos cinco oráculos permanece intacto: SHA-256 `60be0cd23052453b6b24e561ad743ba1ce4df3fd192a90d1fdbb26706974fba0`. O baseline `EDITOR-ANTES.json` foi preservado; novos resultados estão em `EDITOR-DEPOIS-V02.json`, `EDITOR-SINCRONIZACAO-V02.json` e `PAGE-LEITURA.json`. Hashes dos três arquivos antes/depois estão em `MANIFESTO-UI.json`. Nenhuma dependência nova foi instalada.

## Lint e integrações pendentes

Lint dos três arquivos encontrou **um erro herdado**, em `AddTarefa`: `react-hooks/set-state-in-effect`, devido ao `setVarios(s)` síncrono no efeito de leitura de localStorage. O mesmo erro foi reproduzido no arquivo da base por `git show HEAD:... | eslint --stdin`; base e versão atual estão em `LINT-UI-BASE.txt` e `LINT-UI-V02.txt`. O warning antigo de `Sparkles` sem uso deixa de ocorrer porque o ícone agora é usado no indicador de geração. Não corrigimos o efeito herdado, conforme orientação explícita do responsável central. Não declarar lint integral aprovado.

Typecheck e build integrados ficam com o root, após conciliar os chamadores modificados em paralelo. O contrato confirmado é `gerarCardsVisuais({rotinaId,tarefaId})`, reaproveitando a geração anterior no servidor; não escolhemos o avatar atual nem inventamos contexto para retry. A action usa `z.input` para preservar os defaults de entrada.

Ainda faltam a execução do fluxo no Preview, geração com provedores reais, reabertura em outra sessão, browser em desktop/celular, interação real durante polling, falha de imagem/assinatura, RLS e link WhatsApp para o mesmo artefato. As aprovações SSR não comprovam essas capacidades.

## Reversão e origem

Reversão somente dos três diffs de UI, preservando todas as alterações das outras frentes e os registros/objetos existentes. Nenhuma migração ou exclusão está incluída. Matriz e fontes anteriores estão em `MATRIZ-FASE-ROTINA-E-HUB.md`, que preserva o histórico 36 itens/17 módulos. PENDs devem ser atualizadas pelo responsável central; esta frente não editou `docs/PENDENCIAS.md`.
