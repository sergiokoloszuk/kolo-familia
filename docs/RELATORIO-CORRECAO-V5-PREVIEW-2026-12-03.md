# Correção v5 — candidata de Preview

Data: 2026-12-03

Risco: **CRÍTICO**

Escopo: Especialistas por tema e Demo. Ayla do WhatsApp fora do escopo.

## Baseline humano

A versão publicada foi reprovada no teste humano apesar de 87 testes
automatizados passarem. A causa foi uma lacuna de prova: os testes confirmavam
strings no prompt, limites e parsers sintéticos, mas não avaliavam a conversa
produzida pelo modelo e a jornada renderizada.

Falhas observadas: tom seco; títulos genéricos; poucas portas; crenças sem
validação; investigação e utilidade duplicadas; `Quero tudo` incompleto;
quebras `\\n` visíveis; retrato da Demo pouco presente; encerramento apressado;
e bolha da pessoa duplicada durante o handoff.

## Causa raiz e correção

O modelo controlava decisões de produto que precisam ser determinísticas. A
candidata separa responsabilidades:

- o modelo escreve a orientação, sustentado pela skill e pelo retrato;
- o envelope informa a fase real do turno;
- a interface garante as nove portas, a validação de crenças e o convite antes
  do resumo;
- sugestões do modelo ficam restritas à investigação, com duas ou três opções;
- o retrato recém-informado prevalece na Demo e segue no histórico do resumo;
- sequências literais `\\n` são normalizadas antes da renderização;
- a bolha otimista é reconciliada pela mensagem da família persistida, não
  apenas pela chegada posterior da resposta da Ayla.

## Gates antes de produção

1. Testes focais, TypeScript, lint, build e regressão concluídos.
2. Preview isolado disponível sem tocar WhatsApp, cobrança ou família real.
3. Conversas com modelo real nos cinco temas definidos e na Demo.
4. Transcrições e screenshots revisados contra o checklist de 64 itens.
5. Produto aprova explicitamente a experiência.
6. Só então pode haver autorização separada para produção.

Até os gates 2–5 passarem, o veredito de entrega é **NÃO CONCLUÍDO. NÃO SUBA**.

## Prova local desta candidata

- 75 testes focais em oito arquivos: **PASSOU**.
- TypeScript: **PASSOU**.
- lint dos arquivos alterados: **PASSOU**.
- índice de pendências e `git diff --check`: **PASSOU**.
- build local: **FALHOU por ambiente** antes da prova do aplicativo. O
  `next/font` foi resolvido a partir do `node_modules` compartilhado de outro
  worktree e não conseguiu interpretar a resposta das fontes externas. Uma
  tentativa anterior compilou o código e só falhou na geração estática por
  ausência das variáveis fictícias; a repetição com as variáveis do CI bateu
  no carregador compartilhado de fontes. O build precisa ser repetido numa
  instalação isolada do Preview.
- regressão global local: **FALHOU/INTERROMPIDA**. Houve timeouts de workers em
  testes de cobrança/Stripe e a divergência preexistente do WhatsApp Oficial x
  Legacy (PEND-267); a execução deixou de progredir e foi interrompida. Os
  testes focais desta mudança permaneceram verdes.
- Preview Vercel do commit `82fbe7ca`: **PASSOU**. Deployment
  `8JTCxutFeDsgusw2Tgm49ris1K2i`, ambiente `Preview`, disponível em
  `https://kolo-familia-5oeawfl6z-kolo-familia.vercel.app`.
- prova com modelo real: **BLOQUEADA** pela proteção de login da Vercel. A rota
  pública do deployment devolve a tela `Login – Vercel`; é necessário abrir o
  Preview numa sessão autorizada antes de executar os cinco temas, a Demo e o
  checklist humano. Nenhum OTP, WhatsApp ou dado real foi usado para contornar
  a proteção.
