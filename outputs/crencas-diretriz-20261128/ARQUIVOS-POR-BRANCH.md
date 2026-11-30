# Arquivos por branch — integração local da demo

Branch de destino: `codex/dashboard-demo-20261201`. Base: `31ef2a2b15f5a23aab97839988639c6891f428bd`. Candidata: `488d52f5bad3cff6861ce68370f44e6316c2218f`.
Não houve merge. A origem da voz inclui mudanças locais testadas, não todas commitadas no SHA de origem; os hashes abaixo fixam o conteúdo efetivamente integrado.

| Arquivo | Origem | Integração |
|---|---|---|
| apps/web/src/app/admin/demonstracao/simulador-demo.tsx | codex/dashboard-demo-20261201 | Detalhes internos de IDs recuperados/enviados; sem exposição à família. |
| apps/web/src/lib/ayla/estado-seguranca.ts | codex/ayla-b03-coerencia-20261127 @ d87e969a818a0b974f5783329eb7b22d17ea371f | Reuso do encaminhamento E1 commitado; não equivale à homologação integral de segurança. |
| apps/web/src/lib/ayla/experimental.ts | codex/ayla-b03-coerencia-20261127 | Somente import e complemento do Core usado pelo gerador oficial. |
| apps/web/src/lib/conducao/continuidade.ts | codex/ayla-b03-coerencia-20261127 | Somente disponibilidade do adulto, reconstruída sem armazenamento novo. |
| apps/web/src/lib/conducao/diretrizes.ts | codex/ayla-b03-coerencia-20261127 | Somente regra compartilhada de crenças e complemento do Core; outras diferenças da voz não copiadas. |
| apps/web/src/lib/conhecimento/crencas-memoria.test.ts | codex/ayla-b03-coerencia-20261127 | 18 testes fictícios Web/WhatsApp, sem modelo. |
| apps/web/src/lib/conhecimento/extrair.ts | codex/ayla-b03-coerencia-20261127 | Natureza opcional no extrator existente. |
| apps/web/src/lib/conhecimento/fato.ts | codex/ayla-b03-coerencia-20261127 | Natureza, procedência e proteção contra hipótese como fato. |
| apps/web/src/lib/conhecimento/recuperar.test.ts | codex/ayla-b03-coerencia-20261127 | Oráculo alinhado à diretriz aprovada; versão anterior preservada. |
| apps/web/src/lib/conhecimento/recuperar.ts | codex/ayla-b03-coerencia-20261127 | Mudanças de crenças e aplicabilidade etária; base anterior idêntica. |
| apps/web/src/lib/demo/conhecimento.test.ts | codex/dashboard-demo-20261201 | Fixtures sintéticas e gerador falso; não demonstram acervo real nem qualidade de voz. |
| apps/web/src/lib/demo/regras.ts | codex/dashboard-demo-20261201 | Integração local da regra compartilhada, repertório e energia no system existente. |
| apps/web/src/lib/demo/servico.ts | codex/dashboard-demo-20261201 | Adaptador para recuperador existente, temas transversais ativos e rastro interno. |
| apps/web/src/lib/ia/context.ts | codex/dashboard-demo-20261201 | Correção transversal autorizada após conferência dos 16: incluir Comunicação no contexto de qualquer skill, sem leitura adicional. |
| apps/web/src/lib/ia/prompt.ts | codex/ayla-b03-coerencia-20261127 | Somente mesma regra no prompt existente da Web. |
| docs/PENDENCIAS.md | codex/dashboard-demo-20261201 | Somente evidência local acrescentada à PEND-259 e achado de irmãos relacionado à PEND-018; sem baixa. |

Conferência de 186 arquivos existentes de Stripe, pagamentos, checkout, webhooks, assinatura, onboarding e migrações: 0 alterados em relação à base.
Os hashes completos por arquivo estão em ORIGENS-E-INTEGRIDADE.json. Isso prova a preservação de código local; não substitui regressão funcional nem inspeção do deployment.
apps/web/vercel.json já pertence à base: apenas bloqueio prévio do deploy Git automático desta branch, autorizado separadamente; não modificado nesta integração.

## Próxima prova
Preview com banco exclusivo e acervo revisado; conversa completa com modelo real e IDs por turno. Pendente. Nenhuma conversa sintética de teste é apresentada como resposta real da Ayla.
