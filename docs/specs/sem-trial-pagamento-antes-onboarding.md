# Sem Trial e pagamento antes do onboarding

PEND-112 · 10/12/2026 · nível **CRÍTICA** (pagamento, acesso e Ayla)

## Decisão de produto

- Não existe Trial de 7 ou 15 dias para contas novas ou antigas.
- A demonstração pública gratuita dura até 20 minutos, é separada da conta e
  não libera onboarding, app ou atendimento continuado da Ayla.
- Criar login significa apenas iniciar a contratação. Não significa pagar.
- A ordem obrigatória é: **login → escolha do plano → pagamento confirmado →
  onboarding → boas-vindas → app/Ayla**.
- Cortesia e acesso de staff são permissões próprias, não Trials.
- Um registro histórico `trialing`, mesmo com data futura, não libera acesso.

## Corpus de portas

| Entrada/estado | Resultado obrigatório |
|---|---|
| Cadastro por senha, OTP ou OAuth | vai para `/assinatura`, nunca direto ao onboarding |
| URL direta de onboarding sem pagamento | volta para `/assinatura` |
| Server Action do onboarding sem pagamento | falha antes de qualquer escrita |
| URL/action de boas-vindas sem pagamento | bloqueada |
| Qualquer página do app sem pagamento | mostra o gate de assinatura |
| Inbound WhatsApp sem pagamento | não chama o modelo; só segurança/assinatura |
| `status='trialing'` com prazo futuro | bloqueado |
| Tentativa Black Friday de 15 dias | ação e RPC fechadas |
| Admin tentando cancelar a política sem Trial | ação recusada |
| Assinatura ativa | onboarding e produto liberados |
| Cortesia válida | onboarding e produto liberados |
| Primeira cobrança falhou (`past_due`) | onboarding bloqueado; a graça só preserva quem já era cliente |
| Staff ativo | acesso operacional liberado sem criar Trial |
| Demonstração pública | continua isolada, sem conta e sem acesso ao app |

## Defesa em profundidade

1. O cadastro aponta para a assinatura.
2. O layout confere pagamento antes de qualquer redirect de onboarding.
3. Páginas e ações de onboarding/boas-vindas possuem guarda no servidor.
4. A regra central de acesso recusa todo `trialing`.
5. Checkouts não enviam `trial_end` ao Stripe.
6. Ações antigas da Black Friday e da virada não gravam nem concedem acesso.
7. A migração 0105 encerra a campanha, revoga RPCs e bloqueia inserção,
   transição ou extensão de `trialing`.
8. O relatório diário das 10h audita o estado e denuncia qualquer divergência.

## Relatório das 10h

O bloco **Risco de Trial de 7 ou 15 dias** mostra, sem códigos:

- se a política definitiva está confirmada no banco;
- se a Black Friday permanece encerrada;
- quantos novos registros `trialing` surgiram nas últimas 24 horas;
- quantos registros têm prazo futuro;
- que a demonstração de 20 minutos não é Trial.

Qualquer leitura incompleta ou número acima de zero vira `🚨 RISCO` e também
entra na linha final de atenção. O mesmo relatório acusa onboarding,
boas-vindas ou resposta da Ayla antes do pagamento.

## Portões

| Portão | Estado local | Evidência |
|---|---|---|
| P1 problema e dono | PASS | A família deixa de dizer “entrei sem pagar e tive uma experiência ruim”; dona operacional é alertada diariamente. |
| P2 descoberta | PASS | Cadastro leva à assinatura sem palavra-chave; demonstração aparece como jornada separada. Corpus cobre rotas diretas e estados legados. |
| P3 dados mínimos | PASS | O fluxo só pergunta dados fiscais necessários ao checkout; onboarding ocorre depois. |
| P4 jornada e canais | PASS local | Web, Admin, Stripe e WhatsApp usam a mesma fronteira paga; retomada volta à assinatura. |
| P5 identidade e permissão | PASS | Autorização é por família autenticada; staff/cortesia são verificações explícitas. Não escolhe criança antes do onboarding. |
| P6 continuidade | PASS | Estado pago/cortesia persiste; login sem pagamento continua na assinatura ao voltar. |
| P7 erro e observabilidade | PASS local | Falha de leitura fecha acesso; relatório diário denuncia política, BF, novos Trials e atendimento sem pagamento. |
| P8 prova e entrega | BLOQUEADO | Código e testes locais não provam migração/deploy/health nem o próximo R10 no aparelho. `/ajuda` foi atualizado. |

## Relatório de uma página

| # | Pergunta | Resultado | Como sabemos |
|---|---|---|---|
| 1 | A mãe descobre isto sozinha? | PASS | Todo cadastro termina na assinatura; demonstração é explicitamente separada. |
| 2 | Funciona sem palavra certa? | PASS | São guardas de rota/estado, não detecção por texto. |
| 3 | Quantas perguntas antes de valor? | 0 no gate | Os preços aparecem antes do onboarding; dados fiscais só ao abrir checkout. |
| 4 | Funciona nos canais prometidos? | PASS local | Web e WhatsApp compartilham o bloqueio; produção ainda não validada. |
| 5 | Se parar no meio, volta? | PASS | Login permanece criado e retorna à assinatura. |
| 6 | Vai para a criança certa? | NÃO SE APLICA | Nenhuma criança é criada ou escolhida antes do pagamento/onboarding. |
| 7 | Amanhã reencontra? | PASS | Continua autenticada e no mesmo estágio comercial. |
| 8 | A Ayla lembra? | PASS | Sem pagamento, a Ayla não conversa; após pagamento usa o contexto criado no onboarding. |
| 9 | Se quebrar, descobrimos? | PASS local | O R10 transforma qualquer porta/Trial/atendimento indevido em alerta explícito. |
| 10 | Sabemos se é usada? | PASS | Relatório mostra login, checkout, pagamento e estágio do onboarding. |
| 11 | Está no ar? | BLOQUEADO | Exige publicação, migração e health do novo SHA. |
| 12 | Dá para desfazer? | NÃO SE APLICA | Decisão de produto é definitiva; rollback técnico não pode reabrir Trial. |
| 13 | `/ajuda` foi atualizado? | PASS | Mapa diz que Trial não existe e diferencia a demonstração. |

**Veredito local:** BLOQUEADO até publicação e prova em produção.
