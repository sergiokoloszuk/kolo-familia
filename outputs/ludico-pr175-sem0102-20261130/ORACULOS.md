# PR 175 sem a migração 0102 — oráculos congelados

Data: 30/11/2026. Base recebida `a704dd87`; integração conferida `b1007e57`;
merge local antes das correções `be6101b8`. Não executar SQL nem usar banco real.

1. Sem `ludico_apoios` ou `ludico_esperas` (42P01/PGRST205), Primeiro e depois
   e Kit abrem com opções padrão e aviso explícito de que não guardam entre visitas.
2. Sem persistência, escolher outra figura ou outro lugar continua funcionando
   nesta visita, sem chamar uma gravação sabidamente indisponível e sem falso salvo.
3. Com persistência disponível, as mesmas escolhas continuam chamando as ações
   existentes para a criança correta; erro de gravação continua visível.
4. As leituras ficam restritas ao membro; os apoios de outra criança não entram.
5. A Rotina Visual usa as tabelas já existentes, não depende da 0102, preserva
   criar, colar onze etapas, salvar, usar e reabrir. A mudança visual não pode
   reintroduzir mistura entre crianças nem perda de edição.
6. Referência visual: ludico5.html SHA256
   `EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.
   Teste unitário não prova igualdade visual: desktop e celular exigem Preview.
7. Comparação de regressão com `5a9bc579`: nenhuma falha nova; falhas antigas
   devem aparecer separadas, sem exclusões acrescentadas para esconder resultados.

A ausência de persistência é uma limitação de produto explícita, não prova de
continuidade. Não chamar Kit e Primeiro e depois de salvos/retomáveis sem a 0102.
