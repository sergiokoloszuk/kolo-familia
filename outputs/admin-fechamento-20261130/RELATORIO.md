# Admin e tráfego — entrega isolada — 30/11/2026

FATO: base publicada 5a9bc579ef273a6e8e70d9863023e05ee688c7da. Fonte local 240ac2ecc33bc313b6e22fb4d2c241e600a82f29, com correções ainda no disco. Os 11 arquivos originais conferem SHA256 e bytes do MANIFESTO-FINAL.json.

## Escopo conciliado

20 arquivos de código/testes. Onze do manifesto; CRM e Público; quatro dependências de Analytics; teste do helper de coortes; dois testes focais novos. tabs.tsx já era idêntico. jornada.ts preserva os três ajustes de Analytics da fonte: export de rótulos, clique em assinar não é uso, texto livre oculto em rótulos agregados. Não trouxe telas extras para satisfazer testes de outra entrega.

A cópia revelou dois erros de tipo não cobertos pelos 43 testes antigos: inferência never[] nos resultados agregados e argumento default de página incompatível com PageProps do Next 16. Ajustes mínimos locais aplicados, com nova rodada. Não mudou a lógica de filtros para fazer teste passar.

## Evidências locais

- Baseline: 6 arquivos de teste falharam, 2 passaram; 6 asserts falharam, 17 passaram, além de módulos ainda ausentes. BASELINE-TESTES.log.
- Depois: 12 arquivos, 73 testes aprovados, nenhum pulado. TESTES-FINAL.log.
- Build webpack completo: exit 0, inclusive verificação de tipos e geração das rotas. BUILD.log. A primeira tentativa teve EPERM do sandbox; a repetição autorizada usou CA do sistema e variáveis públicas fictícias do CI.
- Typecheck independente exit 0. TYPECHECK.log.
- Lint focal dos 20 arquivos exit 0. LINT.log.
- CRM: guarda antes de crm_leads, apenas HEAD/count, três coortes, três situações, erro/null não viram zero, link individual só para Admin.
- Público: paginação dos planos V5.1, família distinta, exclusão/inclusão explícita de QA, erro de planos como indisponível. Rótulos livres de tracking não vazam para tráfego.

## O que o pacote entrega

Comportamento inclui QA somente quando solicitado no Preview; os dois leitores usam o mesmo recorte. Timer, Avatar, Plano V5.1, planos antigos e retorno são separados. Uso de API exibe atividades e canais fixos, tokens, estimativa diária/mensal, origem sem confirmação e alerta a 80% de orçamento existente. Ausência de orçamento ou leitura do provedor é explícita. CRM do tráfego tem só totais; Público inclui planos V5.1 e mantém diário como histórico.

## Limites e riscos conhecidos

FATO: algumas consultas herdadas de dashboard/Público ainda não têm paginação; familiasInternas pode engolir erro; salvarBudget já ignorava o erro do upsert. Não corrigi essas escritas ou ampliei a missão. PEND-127/PEND-259 e relatório original continuam como referências. PEND-244 segue aberta, autorização por cargo não foi redefinida aqui.

FATO: não houve escrita de QA nem consulta a banco real neste ciclo, nem envio de WhatsApp, leitura de .env ou /api/health. Valores de chaves não foram lidos nem copiados.

INFERÊNCIA: a exclusão padrão de QA explica os números zerados observados, mas só o reteste autenticado no Preview comprovará o comportamento com os dados daquele ambiente.

## Preview e reversão

PENDENTE: deployment deste commit, acesso de QA, teste autenticado e medição real de latência do Admin. Não usar a duração dos testes locais como latência da página. Não publicar link antigo como entrega nova.

A Vercel mostra as três variáveis exclusivas do banco de testes somente na branch codex/dashboard-demo-20261201. Um Preview de outra branch não deve ser aberto antes de comprovar o mesmo isolamento. Nenhuma variável foi modificada.

Rollback: retornar ao deployment anterior do Preview. Não existe migração, escrita de banco ou mudança de estado financeiro para reverter. Produção não faz parte desta entrega.

## Fila após a entrega

Após link testável do Admin: Rotina Visual, Primeiro e depois, Kit de espera no visual ludico5; depois painel de Qualidade aprovado e demais autorizações, cada frente com entrega verificável antes de abrir outra.

Veredito local: PASSOU COM RESSALVAS. Preview ainda não entregue; produção não alterada; nenhum gate G00–G10 encerrado por estes testes. Nenhuma pendência baixada.
