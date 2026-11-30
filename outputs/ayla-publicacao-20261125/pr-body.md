A entrada da conversa Web deixa de escolher o primeiro filho quando há ambiguidade e só confirma a criação depois de conferir a primeira mensagem persistida. A mesma tentativa pode recuperar uma criação parcial, validando família, membro, ator e conteúdo; a API de sucesso permanece compatível.

O formulário e o chamador Estratégias distinguem seleção explícita de fallback. Os testes preservam os cenários de dois turnos e suas asserções; clientes auxiliares de banco/modelo passaram a ser controlados. O CI mantém fora apenas a fixture com procedência em quarentena (PEND-257); os 19 contratos do provider continuam executados, com transporte HTTP simulado.

Validação local do recorte:

- 61/61 testes afetados; typecheck, lint e build com exit 0; lint com um aviso, sem erros.
- Ampla anterior: 4.324 testes, 4.315 aprovados, dois timeouts e sete pulados. Os dois timeouts foram reproduzidos e corrigidos no isolamento dos testes, preservando todos os 15 casos e asserções; a execução combinada de 61 confirma a correção. O CI fará a nova ampla.
- Nenhum acesso a banco ou provider externo durante esses checks; dados de teste fictícios. Os writers/transportes externos são controlados nas provas.

Escopo de publicação: três arquivos funcionais da entrada Web, testes e CI. Core, referências, migração de procedência, WhatsApp, landing, demonstração e cobrança permanecem em suas frentes. A autorização de publicação incremental foi dada por Karina em 25/11; os gates integrais da missão continuam abertos.

Limites: duas escritas sem transação podem deixar uma conversa pendente; recuperação depende da chave mantida no formulário e não oferece ledger durável após exclusão. Clientes antigos sem chave preservam o contrato anterior. A prova local não substitui RLS, concorrência real, smoke autenticado e acompanhamento em produção. Rollback: reverter este commit, mantendo os metadados JSON inertes, sem apagar dados ou aplicar migração.
