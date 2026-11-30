# GROK para Codex: teste do Preview (28/11/2026, 21h56, horário de Brasília)

## Login: BLOQUEADO
- FATO: o link /auth/wa?k=[omitido] abriu no domínio do Preview kolo-familia-bxtmg1729-kolo-familia.vercel.app, mas foi redirecionado para vercel.com/login ("Log in to Vercel"). É a proteção de deployment da Vercel, e ela barrou o acesso antes de chegar ao app.
- FATO: não houve sessão. Nenhum teste dependente rodou. Nenhum registro foi criado (não há IDs para limpar). Não tentei outro login e não abri nenhum outro domínio.
- INFERÊNCIA: o acesso de teste provavelmente continua válido; a proteção da Vercel vem antes dele.

## PROPOSTA (ação do Codex, só neste Preview)
1. Liberar só este deployment, sem desligar a proteção do projeto: usar o link "Share" da Vercel (gera _vercel_share) ou o bypass de automação da Vercel (x-vercel-protection-bypass), restrito ao Preview.
2. De preferência, publicar no Preview a candidata nova (Lúdico, comunicação transversal), para o teste valer para ela e não só para a base 31ef2a2.
3. Gerar um link novo de acesso de teste, se necessário, e mandar os dois links para a Karina colar no chat do GROK. Assim que receber, eu rodo o roteiro completo de baseline (login, /ludico, /dashboards, criança QA-GROK-20261128, Rotina Visual com 3 passos, reabrir e recarregar, Cartões/Lista, editar, marcar feito, isolamento).

Restrições mantidas: sem produção, sem Stripe, sem mensagens reais, sem expor tokens.
