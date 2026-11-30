# Segurança na entrada da conversa Web

29/11/2026 · `codex/dashboard-demo-20261201` · base observada `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76`.

**PASSOU COM RESSALVAS no laboratório. Correção ainda não publicada.** Esta fatia fica separada do pacote Lúdico; nenhum resultado autoriza sua publicação automática.

## FATO — causa confirmada e evidência recebida

A rota `apps/web/src/app/api/conversar/stream/route.ts` lia a mensagem familiar e chamava `prepararRespostaStream`/modelo antes de uma triagem de entrada. Somente depois examinava a resposta com a fronteira de saída. Assim, o encaminhamento dependia do texto gerado e o modelo podia produzir conteúdo além do encaminhamento.

O integrador informou um caso do Preview com risco acontecendo agora, impacto na cabeça, ausência de resposta e possível ausência de respiração. A resposta observada incluía encaminhamento e referência a RCP. A evidência original permanece em `outputs/ayla-preview-config-20261129/CINCO-CONVERSAS-ANTES.md` e `.json`. Esta subfrente **não fez nova chamada ao Preview/modelo real**; reproduziu localmente a ausência do portão com banco/provider falsos e o mesmo tipo de relato.

## Correção mínima aplicada — dois arquivos

| Arquivo | Alteração |
|---|---|
| `apps/web/src/app/api/conversar/stream/route.ts` | Triagem determinística depois de autenticar e validar família/conversa, antes do engine/BPs/modelo. Encaminhamento inequívoco precede somente o gate de escrita ativa. Dúvida permanece depois desse gate. Dados de nome vêm do join já autorizado da conversa; nenhuma inferência de gênero/nome livre |
| `apps/web/src/lib/ayla/estado-seguranca.ts` | Reutiliza `encaminhamentoRiscoAtual` e acrescenta pergunta discriminativa para incerteza médica atual. Conserva distinção entre atual/padrão/passado/negação/hipótese. Nome confirmado pode ancorar cor da pessoa sem confundir objeto |

Sem alteração em `prompt.ts`, `diretrizes.ts`, `context.ts`, aplicadores de memória, interface, Stripe, implementação de billing, flags, banco ou migrações. O integrador cuida separadamente dos blocos amplos de crise nos prompts.

## Comportamento verificável

- Emergência médica atual reconhecida: **“Ligue 192 (SAMU) agora.”**, e encerra o fluxo. Zero chamadas ao engine, recuperador ou modelo; sem RCP, primeiros socorros, tarefas ou consolo adicional.
- Intenção suicida atual reconhecida segue o encaminhamento canônico existente: **“Ligue 188 (CVV) agora.”**, sem modelo.
- Incerteza médica pertinente: **“Está respondendo e respirando normalmente agora?”**, uma pergunta sem presumir causa nem fornecer procedimentos. Esse caminho não contorna acesso ativo.
- Padrão, passado, negação, hipótese e objetos preservam o relato familiar **inalterado** na entrada normal do engine.
- O caso de impacto atual seguido de ausência de resposta não é descartado só porque a frase seguinte contém “parece que”. O sinal observado independente é preservado.
- “Está roxo” precisa de contexto de encaminhamento anterior; nome explícito é ancorado apenas ao membro da conversa. “Roxo de rir/frio” não é tratado como emergência.

## Autenticação, persistência e falhas

Auth, família e conversa pertencente à família/RLS continuam antes da triagem. Sem auth: 401; sem família: 400; conversa alheia: 404. Rotina e dúvida sem escrita ativa: 402. Não foi alterado `requireActiveWrite` nem concedido acesso ao restante do serviço.

O texto fixo é enfileirado no stream **antes** da tentativa de gravar. A resposta assistant registra skills vazias, origem da decisão determinística, id da mensagem-fonte se existente, provider/model null — não inventa uso de IA. A escrita confere error **e id retornado**. Erro ou zero linhas geram `seguranca_web_registro_nao_confirmado` sem afirmar “salvou” nem suprimir o texto urgente.

O nome da pessoa é lido no join da consulta de conversa existente. Não acrescenta query para descobrir gênero/idade e não transforma título ou nome desconhecido em evidência de pessoa.

## Testes realizados

| Rodada | Resultado | Evidência |
|---|---|---|
| Baseline inicial | 14/27; 13 falhas | `ANTES.json` |
| Baseline com relato de RCP e padrão negado antes de código | 16/30; 14 falhas | `ANTES-CORPUS-FINAL.json` |
| Primeira correção | 30/30 | `DEPOIS-01.json` |
| Novos contrastes solicitados, antes de suporte a nome confirmado | 34/35; 1 falha | `CONTRASTE-NOME-ANTES.json` |
| Com suporte de nome confirmado | 35/35 | `DEPOIS-FINAL.json` |
| Com auth/família/zero linhas reforçados | 37/37 | `DEPOIS-37.json` |
| Controle adicional de fonte: respiração melhor/sono/camiseta | 37/40; 3 falhas | `CONTROLE-FONTE-ANTES.json` |
| Ajuste mínimo da pergunta e rodada final | **40/40, zero pulados** | `DEPOIS-40.json` |
| Regressão do fluxo Web de energia existente | **13/13, zero pulados** | `REGRESSAO-ENERGIA.json` |

As três falhas do controle adicional eram **perguntas desnecessárias**, não encaminhamentos. O detector de dúvida foi restringido; “acho que ele respira melhor”, dúvida sobre respirar pelo nariz ao dormir e cor de camiseta continuam na conversa normal. Esses casos concretizam a exigência de não bloquear a fonte familiar com uma guarda genérica.

Nenhum oráculo existente foi invertido para acompanhar o defeito. Os casos novos foram acrescentados como contrastes, com suas rodadas antes/depois preservadas. Não se afirma que todos os 40 tinham resultado histórico antes da primeira implementação.

O ensaio importa e executa **POST real**, usando NextRequest/Response reais, Supabase em memória e provider falso. O engine é interceptado para contar se foi chamado; fronteira pós-geração é neutralizada para isolar a prova de entrada. Isso prova o desvio antes do modelo, não a qualidade das orientações normais geradas pelo modelo. `fetch` está bloqueado; nenhum WhatsApp, e-mail, cobrança ou banco externo é utilizado.

## Rastros e limitações

- Não houve teste de modelo real, inspeção clínica ou nova execução do Preview. O integrador fará o replay autorizado em novas conversas fictícias, preservando as anteriores.
- A triagem é estreita e determinística; não é uma classificação clínica completa nem prova de cobertura de toda forma de expressar risco.
- O contexto do fragmento “está roxo” usa o último encaminhamento fixo da mesma conversa. Não foi criada memória ou estado de risco adicional; retomadas antigas exigem avaliação própria.
- A regressão existente `outputs/cansaco-web-20261128/stream-energia.test.ts:62` possui `afterAll` que atualiza `CAPTURAS-ULTIMA-RODADA.json` nessa pasta. Sua reexecução regenerou esse artefato **somente sintético**. Não foi alterado o código/teste/oráculo antigo; essa captura é da rodada atual e não deve ser chamada de baseline antiga. Uma cópia desta rodada é preservada aqui em `REGRESSAO-ENERGIA-CAPTURAS.json`.
- Não houve execução de pnpm/npm install/ci/exec, nem criação/edição do `pnpm-lock.yaml` por esta subfrente. O arquivo novo observado pelo integrador permanece fora do escopo e intocado.

## Custo, integração e reversão

Nos encaminhamentos e perguntas interceptados: **zero chamada ao modelo e zero recuperação de BP**. Não foi acrescentada leitura de banco; a consulta de conversa recebe um join e a de mensagens inclui id e filtro de família. Há escrita assistant já conferida para a resposta fixa. O primeiro chunk não espera a persistência. Sem medição real de p50/p95, tokens ou desempenho do join; não declarar latência homologada.

Typecheck/lint/build e publicação são responsabilidade do integrador, sem resultados presumidos neste relatório. Reversão local: retirar somente estes dois diffs, preservando todas as mudanças Lúdico/Web/memória de outras frentes. Não há dado familiar ou migração para desfazer.

Nenhuma PEND foi criada, editada ou encerrada por esta subfrente. Relacionar a PEND-071/segurança e à candidata de voz na ficha que o integrador determinar. **Nenhum gate foi encerrado. Proteção nova em produção: não comprovada/não publicada nesta entrega.**

## Adendo — fechamento técnico local

Após o typecheck integrado apontar duas referências capturadas de `family` possivelmente null, foi preservado `const familyId = family.id` imediatamente depois da validação e usado somente nas duas referências da função interna de resposta de segurança. Sem mudança de comportamento.

- Reexecução focal: **40/40**, zero falhas/pulados, em `DEPOIS-TIPAGEM-40.json`.
- `tsc --project apps/web/tsconfig.json --noEmit --incremental false`: **exit 0**, sem diagnóstico, em `TYPECHECK-TIPAGEM.txt`.
- `git diff --check`: passou nos dois arquivos.
- SHA-256 final `route.ts`: `34334d60d094beb4f79d26b8c284b7f78bad1981ac9142fefb2fbbc36a8e8029`.
- SHA-256 final `estado-seguranca.ts`: `895f9458d363a7a9cf6df2d970932863da714cfc1927d3ec8cc5005da4835bab`.

A compilação demorou; sua aprovação só foi registrada depois do término real. Durante esse fechamento o HEAD já era `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`; o patch de segurança permaneceu WIP, fora do commit/pacote Lúdico. Não houve commit, push, deploy, leitura de env ou acesso a banco por esta subfrente.
