# Demo, crenças e contexto transversal — 28/11/2026

Veredito da integração local da demo: **PASSOU COM RESSALVAS**.
Veredito da nova auditoria transversal: **FALHOU** na garantia Web.
Conversa com modelo real no novo Preview: **BLOQUEADO** nesta execução.

Branch: `codex/dashboard-demo-20261201`.
Base: `31ef2a2b15f5a23aab97839988639c6891f428bd`.
Commit local funcional: `488d52f5bad3cff6861ce68370f44e6316c2218f`.
Após o commit, apenas documentação da nova direção de Perfil foi acrescentada à PEND-018; não houve outra alteração funcional.

## FATO — arquivos e integridade

- `ARQUIVOS-POR-BRANCH.md` lista 14 arquivos de código/teste e `docs/PENDENCIAS.md`, com origem e forma de integração.
- Dez arquivos receberam mudanças selecionadas da frente `codex/ayla-b03-coerencia-20261127`; quatro são integração/testes da demo nesta branch. A frente de voz tinha mudanças locais: não afirmar que todo o conteúdo veio do commit d87e969a. Hashes fixam o que efetivamente foi integrado.
- `ORIGENS-E-INTEGRIDADE.json` registra hashes antes/depois. 186 arquivos existentes de Stripe, billing, checkout, pagamentos, assinatura, webhooks, onboarding e migrações conferidos: nenhum alterado em relação à base.
- `apps/web/vercel.json` permanece idêntico à base; deploy automático Git desta branch continua bloqueado. Nenhum merge, novo push, deploy ou promoção foi realizado nesta rodada.
- Nenhuma leitura de `.env`, cópia de chaves, consulta a `/api/health`, gravação de teste em banco real, mensagem WhatsApp ou e-mail foi feita.

## FATO — testes e limites

| Verificação | Resultado | Limite |
|---|---|---|
| Regressão integrada focal | 197/197, zero falhas e pulados | 11 arquivos de teste, banco em memória, modelo/rede falsos |
| Novo teste de regra de segurança, antes da correção | 17/18 | Reproduziu a regra ampla no contexto da demo |
| Typecheck | Passou após corrigir tipos do teste e gerar tipos Next | Não prova runtime |
| Lint dos arquivos afetados | Zero erros, um aviso herdado `_nomeMae` | Sem correção cosmética fora de escopo |
| Build sem configuração | Falhou no prerender por parâmetros Supabase ausentes | Falha de ambiente local registrada |
| Build com configuração sintética | Passou | URL de loopback sem banco e marcador sem credencial; não prova Preview |
| Índice de pendências | 196 fichas, IDs únicos e índice sincronizado | Nenhuma baixa |
| Auditoria transversal adicional | 8/12 passaram; quatro falharam | Separada da regressão acima, sem correção funcional e sem modelo |

Preservados: baseline da regra de crenças, ensaios anteriores, falhas de idade V01 e regressão V01 cuja leitura de arquivo dependia do diretório de execução. V02/V03 foram executadas no diretório correto. Os resultados antigos não foram sobrescritos.

Os testes da demo comprovam crença e brincadeira no system real montado, pelo simulador Admin e pelo serviço da rota pública; seleção transversal usa apenas os quatro temas ativos quando a skill não está clara. Risco atual interrompe antes de catálogo/BPs/modelo; relato de padrão mantém conversa normal. São provas de montagem e caminho, não aprovação semântica de respostas reais.

## FATO — Perfil e irmãos

- `lib/kolo-vivo/subcampos.ts` contém os campos dos cards; Autonomia inclui padrão, o que faz sozinha, com apoio, precisa de ajuda, está aprendendo e observações.
- `SkillRow.kolo_vivo_fields` vincula skills aos campos do Perfil. A relação não precisa ser um card por skill: temas podem compartilhar campos.
- Web lê o Perfil e filtra as seções pelos campos das skills. O extrator já conhece os subcampos. Há caminhos de proposta/confirmar atualização e escritores do Kolo Vivo.
- O aplicador existente salva texto e `atualizado_em` por domínio. Algumas mudanças de seletores geram marcos, limitados a 40; isso não é histórico integral de todos os fatos.
- Editores manuais ainda têm operações que não checam o erro devolvido pelo Supabase; não prometer confirmação efetiva de todas as portas. Não foram alterados nesta integração.
- O onboarding já salva irmãos na composição familiar; a Web resume essa composição e o WhatsApp oficial a lê. Nascimento exato é exigido no formulário atual, portanto idade apenas aproximada continua pendente.
- O WhatsApp limita seções familiares a 300 caracteres. A existência do dado não prova que todos os detalhes chegam.
- Preservar o acompanhamento já existente das duas crianças da Karina. Irmão como contexto não cria outro plano, membro acompanhado ou direito comercial automaticamente.

## FATO — nova auditoria de comunicação transversal

Oráculos fixados no arquivo `comunicacao-transversal.auditoria.test.ts` antes da execução; configuração isolada em `vitest-auditoria.config.mts`. Dados, skills e IDs são fictícios.

| Caso | Web | Montador WhatsApp oficial |
|---|---|---|
| Autonomia, skill solicita apenas Autonomia | FALHOU: comunicação omitida | PASSOU: comunicação presente |
| Sono, skill solicita apenas Sono | FALHOU | PASSOU |
| Alimentação, skill solicita apenas Alimentação | FALHOU | PASSOU |
| Rotina, skill solicita apenas Rotina | FALHOU | PASSOU |

Outros quatro controles passaram: Web com Comunicação explicitamente solicitada; ausência não inventa informação; Web não mistura comunicação de outra criança; montador oficial marca lacuna quando não há comunicação.

Isso prova uma condição permitida pelo código. Não foi consultado o catálogo real para concluir quais skills ativas têm essa configuração. O teste WhatsApp exercita o montador com Perfil já resolvido; não comprova toda a identidade, leitura e resposta do canal publicado.

## INFERÊNCIA

Quando Comunicação não chega ao gerador, ele pode repetir perguntas ou sugerir uma forma de ajuda incompatível com a criança. A qualidade da resposta não foi medida nesta bateria. Presença no contexto também não comprova aplicação.

## PROPOSTA — menor ajuste e teste completo

Garantir um resumo transversal de comunicação no contexto de qualquer tema, com dados de como entende, se expressa, mostra o pedido e apoios usados/recusados. Reutilizar a mesma leitura de Perfil; não acrescentar consulta ou classificador. A seleção de conhecimentos continua guiada pelo desafio; o perfil de comunicação adapta sua aplicação.

Antes de alterar o pacote funcional congelado, registrar a nova versão e acrescentar os contrastes abaixo. Nenhuma correção transversal foi aplicada nesta auditoria.

1. Mesmo desafio de autonomia, sono, alimentação ou rotina; variar só o Perfil: fala oral, gestos/imagens, fala com compreensão que exige instruções curtas, ou informação ausente. Não presumir compreensão nem inteligência a partir de oralidade.
2. Sem modelo: conferir dado lido, selecionado e projetado no prompt final; dados conhecidos não viram lacuna, ausência não vira certeza, identidade preservada, recusa de cartões não elimina toda ajuda de comunicação.
3. Com modelo real no Preview: avaliar adaptação concreta, respeito à recusa, perguntas úteis, viabilidade sob cansaço e continuidade. Texto diferente sozinho não é melhoria.
4. Retomada: relato de palavras soltas passa a frases; distinguir atualização confirmada de hipótese, contexto e data do relato, conferir escrita e leitura seguinte. Não mudar todos os fatos antigos para a data de hoje.
5. Dois membros: mesma situação com perfis comunicativos distintos; jamais transferir idade, comunicação, tentativa ou resultado. Manter os dois membros já acompanhados da Karina.

No uso natural, os campos de cada skill orientam perguntas, sem copiar a ficha inteira. Card vazio não comprova tema novo; consultar histórico. Áudio só quando o canal realmente oferece. Ajuda não depende de concluir coleta, e cansaço reduz exigências. Escrita confirmada precede “atualizei”.

## Preview e conversa completa

O Preview anterior continua sendo o da base 31ef2a2b. O commit funcional novo está local; não chamar o Preview antigo de demo integrada. A automação Windows recusou ações por detectar interação simultânea; nenhuma ação recusada é tratada como concluída. Falta preparar/conferir atores QA, permissões e conteúdo revisado no banco exclusivo e executar a conversa com o modelo no Preview. Nenhuma resposta de modelo falso é colada como conversa real.

## Quadro G00–G10

| Gate | Situação | Prova pendente |
|---|---|---|
| G00 — Ambiente | BLOQUEADO para fechamento; Preview parcialmente preparado | Runtime, persistência, canais e latência real |
| G01 — Fontes | Parcial | Conciliação editorial e acervo pertinente no percurso real |
| G02 — Memória | Validação local; não encerrado | Todas as portas, origem, data por fato, isolamento e leitura posterior |
| G03 — Conversa | Baseline reprovada; candidata pendente | Sete conversas reais e aplicação da voz |
| G04 — Referências | Integração local e lacunas abertas | Acervo real, pertinência, projeção e aplicação nos canais |
| G05 — Combinados | Preparação | Persistência e continuidade |
| G06 — Feedback | Preparação | Coleta e uso verificados |
| G07 — Qualidade | Verificações focais locais passaram; integração pendente | Corrigir a lacuna transversal, repetir testes afetados e validar Preview |
| G08 — Avaliação da Karina | Pendente | Conversas completas para revisão |
| G09 — Publicação | Nova inteligência não liberada | Aprovação e gates aplicáveis |
| G10 — Produção | Validação integral pendente | Prova operacional depois de publicação autorizada |

**0/11 gates encerrados.** PEND-259 atualizada com evidência local; PEND-018 atualizada com a direção de coleta por skill e a lacuna transversal. Nenhuma PEND criada ou concluída.

Reversão proposta: restaurar somente os hunks desta integração com base nos snapshots anteriores, preservando o WIP das outras frentes. Sem migração ou operação de reversão em banco. A nova auditoria transversal e seus resultados permanecem fora do código funcional da candidata.
