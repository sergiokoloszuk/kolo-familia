# Pacote de publicação Lúdico e Plano V5.1

Base preservada: 5e160b82a26f47dc3ab74228fd682358a89038cf

- apps/web/src/app/(app)/configuracoes/avatar/[id]/page.tsx
- apps/web/src/app/(app)/configuracoes/avatar/page.tsx
- apps/web/src/app/(app)/estrategias/page.tsx
- apps/web/src/app/(app)/evolucao/registros/page.tsx
- apps/web/src/app/(app)/ludico/meditacao/[id]/page.tsx
- apps/web/src/app/(app)/ludico/page.tsx
- apps/web/src/app/(app)/ludico/rotinas/[id]/page.tsx
- apps/web/src/app/(app)/ludico/rotinas/[id]/rotina-editor.tsx
- apps/web/src/app/(app)/ludico/rotinas/actions.ts
- apps/web/src/app/(app)/ludico/rotinas/criar-rotina-visual.tsx
- apps/web/src/app/(app)/ludico/rotinas/page.tsx
- apps/web/src/app/(app)/ludico/timer/timer-client.tsx
- apps/web/src/app/(app)/painel/atalhos-kolo.tsx
- apps/web/src/app/(app)/painel/page.tsx
- apps/web/src/app/(app)/planos/[id]/page.tsx
- apps/web/src/app/(app)/planos/page.tsx
- apps/web/src/app/(app)/registrar/diario/page.tsx
- apps/web/src/app/(app)/seletor-crianca.tsx
- apps/web/src/app/(app)/sidebar.tsx
- apps/web/src/app/(app)/tour-guiado.tsx
- apps/web/src/app/api/ludico/gerar-rotina/route.ts
- apps/web/src/lib/conducao/continuidade.ts
- apps/web/src/lib/ia/router.ts
- apps/web/src/lib/ludico/gerar.ts
- apps/web/src/lib/ludico/meditacao.ts
- apps/web/src/lib/ludico/rotina-cards.test.ts
- apps/web/src/lib/ludico/rotina-cards.ts
- apps/web/src/lib/ludico/rotina-visual.test.ts
- docs/PENDENCIAS.md
- apps/web/src/app/(app)/crianca-em-troca.ts
- apps/web/src/app/(app)/historicos-plano.test.tsx
- apps/web/src/app/(app)/ludico/rotinas/[id]/layout.tsx
- apps/web/src/app/(app)/ludico/rotinas/conteudo-crianca.tsx
- apps/web/src/app/(app)/navegacao-familia.test.tsx
- apps/web/src/app/(app)/painel/entrada-plano.test.tsx
- apps/web/src/app/(app)/painel/entrada-plano.tsx
- apps/web/src/app/(app)/planos/desenvolvimento/actions.test.ts
- apps/web/src/app/(app)/planos/desenvolvimento/actions.ts
- apps/web/src/app/(app)/planos/desenvolvimento/page.tsx
- apps/web/src/app/(app)/planos/desenvolvimento/plano-conectado.tsx
- apps/web/src/components/plano-v51/plano-v51.css
- apps/web/src/components/plano-v51/plano-v51.tsx
- apps/web/src/lib/conducao/risco-atual.ts
- apps/web/src/lib/ludico/gerar-persistencia.test.ts
- apps/web/src/lib/ludico/rotina-colagem-troca.test.tsx
- apps/web/src/lib/ludico/rotina-edicao.test.tsx
- apps/web/src/lib/ludico/rotina-identidade.test.ts
- apps/web/src/lib/ludico/rotina-tema-ui.test.tsx
- apps/web/src/lib/ludico/rotina-titulo-polling.test.tsx
- apps/web/src/lib/plano-v51/acesso.test.ts
- apps/web/src/lib/plano-v51/acesso.ts
- apps/web/src/lib/plano-v51/contrato.ts
- apps/web/src/lib/plano-v51/conversa.test.ts
- apps/web/src/lib/plano-v51/conversa.ts
- apps/web/src/lib/plano-v51/demonstracao.ts
- apps/web/src/lib/plano-v51/dominio.test.ts
- apps/web/src/lib/plano-v51/dominio.ts
- apps/web/src/lib/plano-v51/entrada.test.ts
- apps/web/src/lib/plano-v51/entrada.ts
- apps/web/src/lib/plano-v51/gerador-integracao.test.ts
- apps/web/src/lib/plano-v51/gerador.test.ts
- apps/web/src/lib/plano-v51/gerador.ts
- apps/web/src/lib/plano-v51/repositorio.test.ts
- apps/web/src/lib/plano-v51/repositorio.ts
- apps/web/src/lib/plano-v51/seguranca-contraste.test.ts
- apps/web/src/lib/plano-v51/servico.ts
- apps/web/src/lib/plano-v51/transporte-conversa.test.ts
- apps/web/src/lib/plano-v51/transporte-conversa.ts

Protegidos e sem diferenças contra a main: Stripe, billing, ficha comercial, orchestrator WhatsApp, demo e Core.

Rollback do aplicativo: deployment Vercel 2uq7qGMzmAV8xUSsrQJpXW6vPNiJ, base 5e160b82. Rollback SQL na mesma pasta, coordenado com reversão do aplicativo. O SQL de produção já foi aplicado e conferido.

Testes locais desta rodada: 273 + 15 testes distintos passando. Build Webpack e TypeScript passaram com os valores fictícios do CI. Cinco erros e um aviso de lint em trechos preexistentes permanecem registrados no relatório.

Pendentes de prova humana: runtime da IA do Plano, geração real e reabertura de rotinas, troca de criança e conteúdo devolvido à família. O WhatsApp não grava resultados no V5.1. Evolução integrada e atualização de Perfil continuam pendências próprias.
