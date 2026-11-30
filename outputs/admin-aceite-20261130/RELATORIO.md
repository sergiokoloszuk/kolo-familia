# Aceite do pacote Admin —30/11/2026

## FATO

- Base de produção consultada no GitHub: `5a9bc579ef273a6e8e70d9863023e05ee688c7da`.
- Integração: `4b5aa4e583b5f1fc27e6c0113729bb91777af5fc` (portão0+#176).
- Admin recebido: `9ee2d0d4394a7a755ef03d472d9699e18fd69bb0`, já descendente da integração. Não havia rebase local pendente e nenhum rebase foi repetido.
- Preview recebido: `BddYGAkWVw6qEGmAdKtu3YVRp62f`, Ready às09h50BRT, URL `https://kolo-familia-4a009y497-kolo-familia.vercel.app`.
- As três variáveis QA inicialmente estavam vinculadas apenas à branch antiga do dashboard. Karina autorizou vinculá-las também a `cursor/admin-publicacao-20261201-e6dc`, exclusivamente em Preview. As três novas vinculações foram salvas e relidas por nome, branch e ambiente; Production e os vínculos anteriores ficaram intactos. Identificador do banco: `bufljbmabfknzynvgoti`. Nenhuma chave foi impressa, persistida em arquivo ou trazida ao contexto do modelo. A transferência ocorreu diretamente pelos controles de cópia e colagem dos painéis. Área de transferência substituída por URL pública do projeto depois da operação.
- Não houve SQL, migração, escrita em Stripe, mensagem WhatsApp ou chamada a `/api/health` nesta etapa.

## Causa e correção mínima

Qualidade v1 usava ausência de palavra vetada como aprovação de Voz e Segurança. Também tratava IDs de skills como aplicação pertinente e perguntas/incertezas da mãe como satisfação.

Seis controles negativos foram fixados antes do patch: cinco falharam e um passou. Após a correção, Voz/Segurança sem avaliação ficam SEM RASTRO, IDs de skills provam somente o registro e perguntas/incertezas não viram satisfação. Vetos detectados continuam sinalizando falha. Notas válidas e relatos explícitos de utilidade continuam sendo evidência.

A amostra do WhatsApp foi separada por criança, os turnos foram ordenados cronologicamente e falas de sistema não são atribuídas à mãe. O Core mostrado no Admin passou a ser descrito como cadastrado/resolvido, sem afirmar que foi efetivamente enviado em cada canal. Ausência de versão retornada não é apresentada como prova de ausência no banco.

Arquivos funcionais do patch: `lib/admin/qualidade-conversa.ts`, `app/admin/qualidade/page.tsx`, `app/admin/prompts/nucleo.tsx`. Testes: `qualidade-conversa.test.ts`, `qualidade-limites.test.ts`, `qualidade-pagina.test.tsx`.

## Testes executados

- Focais:219aprovados, incluindo Perfil, guarda de Testes, orçamento, origem, Jornada, CRM, permissões de páginas e Qualidade.
- Regressão integrada com a exclusão já existente da CI:4.738aprovados,7falhas,7pendentes/ignorados. As sete falhas coincidem exatamente com as reproduzidas na cópia local do commit de produção (83aprovados e7falhas no subconjunto). Nenhuma falha nova.
- Build com `VERCEL_ENV=preview`, typecheck e lint focal: exit0. Usados placeholders; sem banco ou modelo reais. Não houve regressão do prerender corrigido pelo#176.
- Índice de pendências:199fichas, IDs únicos, sincronizado.

As sete falhas antigas estão em `entrada-conversa.test.tsx` (5), `components/video-guia.test.ts` (1) e `rotina-manu-escopo.test.ts` (1). Não foram corrigidas ou removidas desta missão. A comparação sanitizada está em `TESTES-COMPARATIVO.json`. Saídas brutas e a cópia da baseline ficam locais e ignoradas.

## PROPOSTA / próximos portões

1. Push do patch no#173 e novo Preview com as variáveis QA já vinculadas.
2. Provar o projeto QA e exercitar o Admin com conta/dados fictícios, sem acionar reset, seed, cobrança ou envio.
3. Só então integrar#173 na branch de publicação e verificar o diff final contra main: portão0+#176+Admin, sem migrações, Lúdico novo ou voz nova.

Rollback do código: deployment de produção anterior `5a9bc579`, conforme `docs/runbooks/rollback-publicacao-20261201.md`. Nenhum SQL novo acompanha o Admin. PEND-092, PEND-244 e PEND-261 continuam abertas; este relatório não prova restauração de backup nem autorização por cargo no Admin inteiro.

## Situação deste registro

Correção local/testes: PASSOU COM RESSALVAS pelas sete falhas antigas. Teste autenticado no novo Preview e publicação: ainda pendentes. Nenhum gate da inteligência da Ayla foi encerrado. Respiro,13skills,voz e Lúdico permanecem nas frentes próprias.
