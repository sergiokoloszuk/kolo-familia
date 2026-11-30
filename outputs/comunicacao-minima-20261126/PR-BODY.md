As BPs de comunicação chegavam com uma proibição de discutir crenças, tags editoriais válidas eram descartadas como slugs e o gerador oficial do WhatsApp não registrava o repertório enviado. Esta candidata faz as diferenças mínimas pedidas, reutilizando os módulos existentes; o Core do Admin recebe somente uma proposta de seis linhas, sem publicação.

- Ajusta o tratamento de crenças como hipótese apoiada no relato; compartilha segurança entre botões, Plano e fallback; inclui apoio à capacidade real do adulto.
- Corrige validação de tags literais e sinalização de erros; acrescenta rastro com IDs recuperados/enviados e correlação por turno.
- Inclui duas propostas **locais** de curadoria, sem gravação. Faixa 3–12 é recorte editorial experimental pendente de revisão, não evidência da fonte.
- Preserva a candidata principal, o pacote de 78 unidades, Home, Plano V5.1, banco, migrações, Stripe e flags. Impede preview automático exclusivamente desta branch.

Validação local: 4.363 testes aprovados, zero falhos, sete pulados; fixture `experimental-contexto` excluída conforme PEND-257. Typegen, typecheck, lint dos arquivos afetados e build (108 páginas) passaram. A falha antiga de fonte no CI não se reproduziu; a URL exata permanece não comprovada, sem correção de CI.

**Não aprovada para publicação.** As 24 respostas completas antes/depois estão em `outputs/comunicacao-minima-20261126/RESPOSTAS-COMPLETAS.md`. Persistem inferências indevidas, voz inadequada e expectativas não sustentadas sobre fala. Três cenários WhatsApp aumentam o contexto estimado acima de 10% (16,18%, 13,23%, 23,79%); classificação não foi congelada entre braços. Web usa seed de sete skills como fixture; WhatsApp usa fallback do código. Esta comparação não reproduz a configuração atual de produção.

Relatório FATO/INFERÊNCIA/PROPOSTA e G00–G10: `outputs/comunicacao-minima-20261126/RELATORIO.md`. Nenhum gate encerrado. PEND-100/106/185/253 atualizadas sem baixa. Sem merge/deploy ou dados de famílias. Próxima entrega: auditoria somente leitura com Core ativo do banco e conversas longas; não implementar correções a partir dela.
