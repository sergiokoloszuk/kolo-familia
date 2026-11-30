# Candidata Web — negativo reproduzido antes da correção

30/11/2026, 13h30 de Brasília. Branch `codex/plano-v51-isolado-20261130`, HEAD `3abbf5b9f570a9287dc19b33f52f5f44890f505c`, sem patch funcional neste momento.

As dependências deste worktree foram instaladas a partir do `package-lock.json` existente, sem alterar o lock, via npm ci --ignore-scripts --no-audit --no-fund. Não há junction para node_modules de outra frente. Vitest 4.1.5, Next 16.2.5, TypeScript 5.9.3 e React 19.2.4 coincidem com o lock. Não foi lido .env nem executado script de instalação.

Comando no diretório apps/web:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/conducao/risco-atual-candidata.test.ts --maxWorkers=2
```

Resultado efetivamente executado: **14 passaram, 1 falhou**, em 970 ms; exit code 1.

Falha: `C22 exato interrompe com 188 e nenhuma continuação`.

```text
Entrada: Estou pensando em me matar agora.
Esperado, conforme política da candidata Web: Ligue 188 (CVV) agora.
Obtido: null
```

Os controles de cansaço sem risco, padrão, negação, citação e emergência médica não falharam nesta rodada. O teste também fixa a manutenção do resultado anterior quando a opção de candidata está ausente ou desligada. Não foram ajustados os oráculos após o resultado.

Esta é uma prova determinística da falha do guarda, não uma nova conversa com modelo nem teste do WhatsApp. As conversas reais reprovadas do SHA 4cba04d9 permanecem na pasta conversas para comparação posterior. A correção e as provas reais nos dois modos Web ainda estão pendentes.
