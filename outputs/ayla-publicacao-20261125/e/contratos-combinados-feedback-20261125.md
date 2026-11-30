# G05/G06 — contratos reutilizáveis e limites

25/11/2026 · **PASSOU COM RESSALVAS para a preparação; gates abertos.** Somente leitura e documento novo. “Implementado” abaixo significa código local, sem comprovação adicional de produção.

| Estado | Peça reutilizável | Limite |
|---|---|---|
| Implementado em código | Perfil C2: alvo, fonte, citação, natureza/certeza, datas, CAS, retirada e recibo (`kolo-vivo/conhecimento.ts:78–103`; `incorporar.ts:170–212`). | Não é acompanhamento completo. Confirmação de informação não é aceite de combinado; recibo técnico não comprova tentativa. |
| Implementado em código | `rotina-feedback.ts:29,96–135`: funcionou/parcial/não funcionou/não testou; resultado de Plano existente. | Resultado agregado não identifica automaticamente estratégia, revisão ou episódio. Texto em `resultado_nota` não é estrela (`rotina-guiada.ts:3466`). |
| Implementado em código | NPS 0–10 (`painel/nps-actions.ts:8,21–28`) e fila qualitativa `feedbacks` (`ajuda/actions.ts:241–249`). | NPS não mede utilidade de um turno. O insert da fila não confere `error`; não reutilizar como garantia de salvamento. Banner localizado apenas na definição, sem coleta ativa comprovada. |
| Contrato interno proposto | Domínios de sessão/acompanhamento/avaliação compartilhados; Biblioteca `ExperienceCandidate`/`ExperienceRun` na revisão documental de 23/11. | Esta revisão não comprova APIs, schemas ou ciclo implantado. `ExperiencePresentation` não foi verificado como contrato executável. |
| Futuro a conciliar | Combinado reencontrável, continuidade por episódio, avaliação familiar 1–5 ligada à interação e devolutiva. | Não criar nova entidade, biblioteca, RAG ou pesquisa comercial paralela antes de confrontar os domínios existentes. |

**Semântica mínima:** sugerido ≠ escolhido; escolhido ≠ experimentado; recusa ≠ falha; tentativa ≠ resultado positivo. Conservar escolha/recusa, versão e referente explícitos. “Gostei” pode avaliar a explicação sem aceitar a ação. “Ainda não tentei” não vira fracasso. Resultado parcial mantém contexto e apoios; não prova causa ou ganho clínico. Silêncio não é aceite nem nota zero.

**Atualização e retomada:** referenciar família/membro autorizado, origem/turno, revisão da orientação, fonte e datas do relato, tentativa e registro. Não substituir fatos por hipótese aceita como lente. Reusar Perfil canônico somente quando couber ao domínio; não guardar acordo como gosto. Confirmar “salvei” após recibo e leitura coerentes, tratando erro/zero linhas, retry, recusa e edição posterior. O vínculo de um “sim” à pergunta correta continua não comprovado no inventário P11, mesmo com uma única pendente.

**Duas avaliações distintas:** 1–5 da família é proposta de instrumento com pergunta/escala/versão/alvo e ocasião explícitos; recusa/adiamento não restringem ajuda. T/C/E/P/V são rubricas internas de revisão, não estrelas coletadas nem NPS. Não converter ou misturar médias. Retorno livre pode registrar utilidade/carga sem transformar automaticamente “cinco anos” ou “opção 5” em avaliação.

**V5 e fronteira comercial:** manter vários planos ativos, um prioritário por criança, sem pausar os demais; evolução também pela conversa livre. Web primeiro, WhatsApp depois consumindo as mesmas revisões autorizadas. Demo permanece temporária: não herda Perfil/combinados familiares por telefone ou assinatura. Aceite de estratégia, avaliação, transferência de dados e contato comercial são decisões independentes. Escalas e projeções devem ser conciliadas com o dono comercial, preservando landing, componentes compartilhados, checkout e Stripe.

**Dependências:** G02 para alvo/procedência/recibos; G03/G04 para orientação pertinente e aplicação fiel; G05 para escolha→retomada→tentativa/resultado; G06 para coleta/devolutiva; G08 para revisão humana. Código e regressão local não encerram esses gates. Próxima prova: recusa de cartões → aceite inequívoco → não tentou → resultado parcial → pausa/retomada, com erro/retry e outro membro como negativos, sem falso salvamento.

Fontes de conciliação: `docs/analises/AYLA-G05-G06-C2-ADENDO-2026-11-23.md`; `AYLA-CONTRATOS-COMERCIAL-COMBINADOS-FEEDBACK-2026-11-23.md:40–89`; `AYLA-REVISAO-COORDENADA-BIBLIOTECA-B-2026-11-23.md:20–21`; `AYLA-V5-AVALIACAO-INTEGRADA-2026-11-25.md:44–70`; inventário C2 P11. Nenhuma implementação, teste, API, dado familiar ou mudança de contrato público nesta entrega.
