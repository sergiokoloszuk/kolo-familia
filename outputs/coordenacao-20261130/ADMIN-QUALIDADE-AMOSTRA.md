# Admin — amostra recente da Qualidade (30/11/2026)

## FATO — baseline congelada antes da correção

Base `59c8c509`, branch `codex/plano-v51-isolado-20261130`. Missão limitada ao leitor Web da Qualidade. Nenhum acesso ao banco, modelo, env ou produção nesta subfrente.

O leitor consulta 80 mensagens em ordem decrescente, inverte a lista, agrupa por primeira aparição e corta as primeiras oito conversas. Isso seleciona grupos antigos, mesmo quando há conversas mais recentes no recorte.

Teste da página real com banco simulado: nove conversas fictícias, datas intercaladas, uma conversa antiga reaberta e uma linha de sistema que deve ser ignorada. Resultado antes da alteração funcional: **1 falha / 6 passes** em `qualidade-pagina.test.tsx`, Vitest 4.1.5, 30/11 às 14h13 BRT.

Esperado, por última atividade: c1 reaberta, c9, c8, c7, c6, c5, c4, c3. Obtido: c1, c2, c3, c4, c5, c6, c7, c8; c9 ficou invisível. O controle de conversa única preservou a sequência e a última avaliação negativa da mãe.

## Correção proposta

Iterar as linhas já decrescentes e inserir cada turno no início de seu grupo. A primeira aparição passa a representar a atividade mais recente; as falas do grupo continuam cronológicas. Preservar consulta, limite, autenticação, IDs e critérios de avaliação. Não cria pontuação nem transforma ausência de veto em prova de segurança.

## Limites e achados fora do escopo

- A amostra de 80 mensagens pode conter somente parte de uma conversa, como a tela já informa. A correção não oferece paginação nem cobertura completa.
- Empates de `created_at` não têm desempate adicional na consulta existente; esta fatia não altera o contrato de ordenação do banco.
- O leitor da Demonstração contém a mesma inversão seguida de `slice(0, 8)`. O leitor WhatsApp corta os últimos oito grupos, porém grupo antigo reaberto também pode não refletir a última atividade. Só registrados para conciliação; não foram alterados.
- PEND-269 reservada pelo coordenador para o defeito. Esta subfrente não edita `docs/PENDENCIAS.md`.

Volta: reverter somente as duas linhas de seleção do leitor Web e os testes relacionados. Sem SQL ou alteração dos registros de conversa.

## FATO — depois

Aplicadas somente as duas linhas propostas em `app/admin/qualidade/page.tsx`, no leitor Web. Os dois testes novos e os cinco anteriores passaram; regressão dos três arquivos de Qualidade: **16/16** (Vitest 4.1.5). Os mesmos oráculos congelados foram mantidos. O teste chama a página real com banco simulado e captura as conversas entregues ao avaliador real; não testa uma cópia da seleção nem busca texto-fonte com regex.

ESLint dos dois arquivos alterados: sem erro ou aviso. `tsc --noEmit`: aprovado. `git diff --check`: aprovado. Nenhum build, Preview, commit, push ou deploy nesta subfrente. A confirmação visual das novas conversas no próximo Preview permanece com o coordenador.

**Veredito: PASSOU COM RESSALVAS localmente; publicação e prova no Preview pendentes.** Não homologa a voz, as fontes, a segurança ou as cinco provas das conversas.
