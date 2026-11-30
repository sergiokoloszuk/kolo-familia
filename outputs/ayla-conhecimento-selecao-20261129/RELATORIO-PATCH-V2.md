# Patch mínimo V2 — não preencher vagas com complementos sem aderência

Alterado somente `apps/web/src/lib/conhecimento/recuperar.ts`. Autorização: candidata integrada, sem banco/produção, em 29/11/2026. Não foram alterados os chamadores, prompts, `aderencia.ts`, corpora ou oráculos originais.

**PASSOU COM RESSALVAS para esta correção delimitada; G04 permanece aberto.**

A causa reproduzida no P01 era: uma BP fortemente pertinente com score88 subia corretamente, mas o corte em2/3 completava o contexto com limite/aviso de scorezero. O patch reutiliza o mapa de aderências e o piso já existentes; não cria um novo limiar ou recuperador.

Quando há evidência forte na skill principal, candidatos de scorezero deixam de completar vagas. Quando a evidência forte vem somente da complementar, preservam-se as candidatas da principal mesmo de scorezero: no G05, a fonte de aviso/transição é pertinente e tem scorezero, enquanto a complementar de limite tem16/22. Sem evidência forte, o fallback anterior permanece. Sem relato, o comportamento anterior permanece. Essa prioridade da principal é uma heurística já usada pelo contrato de roteamento; não comprova pertinência de toda candidata da principal.

Quatro contrastes foram congelados antes do patch: **3/4 →4/4** (`FALLBACK-ANTES.json`, `FALLBACK-DEPOIS.json`). Incluem fonte positiva de scorezero, fallback e ausência de relato. Duas consultas por execução preservadas; nenhuma escrita.

Os132 cenários foram repetidos com os mesmos corpora/oráculos. O arquivo de teste original e sua execução foram preservados. A cópia de teste V2 muda apenas o manifesto de código e o nome do arquivo de saída; nenhum critério foi alterado. O manifesto V2 conserva os hashes dos corpora/oráculos e registra a mudança do código.

- Runner V2: **138 testes,62 passaram,76 falharam** (132cenários+2checks+4contrastes).
- Seleção: **48/132 →66/132**, ou24/66→33/66 em cada corpus. **Nenhum positivo esperado foi perdido**.
- P01: preserva C e remove os preenchimentos L/V sem aderência. A fonte certa não é apagada para obter abstenção artificial.
- G05: preserva V pertinente de scorezero e L forte; complemento C indevido deixa de ocupar a terceira vaga.
- O negativo de som explicitamente negado continua falhando: com todos os scoreszero o fallback permanece. Não é declarado resolvido por esta correção.
- Cansaço não elimina automaticamente todo conhecimento explicativo. Segurança/escopo continuam pertencendo ao fluxo integrado; as guardas não foram executadas neste ensaio.
- Projeção continua com a lacuna da idade aproximada e com o ganho específico do aviso já tentado no corpusB. Não houve prova de melhoria de voz, eficácia ou latência do modelo.

Resultados V2 completos em `RESULTADOS-V2-CODIGO.json`, `EXECUCAO-V2-CODIGO.json`, `RESUMO-V2-CODIGO.json`, com rastros, scores, exclusões, textos e durações locais. Os resultados originais44/134 e90falhas continuam intactos. Não sumarizar a rodada nova como62testes aprovados omitindo76falhas.

Rollback: reverter apenas o import do piso e o bloco de filtragem acrescentado antes do corte, usando `recuperar-ANTES-PATCH.snapshot`; preservar outros trabalhos no arquivo. A função não adiciona query, chamada ao modelo, tabela, coluna, memória, skill ou alteração de status. A implantação e a validação integrada são responsabilidade do integrador, sem publicação em produção por esta tarefa.
