# Ayla — continuidade do cansaço na Web e diagnóstico oficial

Ciclo iniciado em 28/11/2026 e consolidado em 29/11/2026.
Branch `codex/dashboard-demo-20261201`; HEAD
`488d52f5bad3cff6861ce68370f44e6316c2218f` + alterações locais inventariadas.
Main remota conferida pelo SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`.
Nenhum commit, merge, push ou deploy nesta fatia.

**Veredito da fatia local: PASSOU COM RESSALVAS. Homologação integral: BLOQUEADO.**
G03 permanece **baseline reprovada; candidata pendente**. Não houve conversa
nova com modelo real nem alteração no WhatsApp oficial.

## FATO — causa, correção e escopo

A restrição canônica já existia em `lib/conducao/continuidade.ts`, porém o
montador Web não a recebia. O histórico reduzido do contexto também não
garantia conservar uma declaração antiga de cansaço.

A rota de streaming já carregava a conversa completa, após conferir família
e conversa. Agora deriva desse mesmo conjunto o estado, considerando somente
falas `user`, antes dos cortes. Engine transporta um campo opcional; o
montador injeta a política fixa existente em bloco system e mantém a frase
familiar como dado escapado no contexto. Mensagem neutra não reabre energia;
fala da própria Ayla e estado forjado no body não podem alterar a declaração.

Quatro arquivos funcionais desta fatia:

| Arquivo | Mudança |
|---|---|
| `apps/web/src/app/api/conversar/stream/route.ts` | Deriva estado das falas familiares já carregadas |
| `apps/web/src/lib/ia/engine.ts` | Transporte opcional até o contexto existente |
| `apps/web/src/lib/ia/context.ts` | Tipo opcional; preserva correção anterior de Comunicação transversal |
| `apps/web/src/lib/ia/prompt.ts` | Reutiliza helper/regra existentes, sem mudar assinatura comercial |

Não foi criado writer, tabela, Biblioteca, memória, recuperador, chamada ao
modelo ou consulta adicional. A derivação acompanha edições/exclusões que
estejam refletidas na conversa lida; não substitui a auditoria de todos os
writers, replay ou concorrência G02. Não transporta automaticamente estado
para outra conversa, criança ou canal. A alternativa para chamadores diretos
continua limitada ao histórico que receberem; a prova completa é da rota de
streaming exercitada, não de toda porta Web existente.

## FATO — provas executadas

| Prova | Antes | Depois | Limite |
|---|---|---|---|
| Rota real → engine → contexto → prompt | 8/13 | 13/13 | Banco, fronteiras e geração simulados; sem RLS/modelo real |
| Revisão independente, mesmos testes | Baseline preservado | 13/13 | Teste SHA inalterado; não substitui revisão da voz |
| Negativos anteriores Web/oficial/demo | 6/13 | 9/13 | Quatro falhas permanecem: oficial três; demo uma saída causal forçada |
| Helper, conhecimento demo e crenças/memória | Não reexecutado para novo baseline | 45/45 | Regressão local das áreas relacionadas |
| Assinatura comercial e crenças | 2/2 no ciclo anterior | 2/2 | Quarto argumento comercial continua texto |
| Typecheck | Ciclo anterior passou | Exit 0 | `TYPECHECK.txt` |
| Lint dos fontes/testes inventariados | 25 arquivos, 4 avisos | 27 arquivos, exit 0; 9 avisos | Sem erros; cinco avisos adicionais são imports preexistentes do engine agora incluído |
| Build Webpack sintético | Ciclo anterior passou | Exit 0, compilação/TypeScript/prerender concluídos | Primeiro ensaio desta fatia falhou por EPERM; repetição controlada passou |
| Auditoria oficial focal, independente | Não existia este ensaio | 3/4 | Perda da fonte após 12 mensagens da irmã; runtime intacto |

Não somar grupos como índice único de qualidade; alguns controles se sobrepõem.
Os negativos antigos e seus oráculos foram preservados. O teste Web tem SHA
`83778c2cd71b9d26dd4d7eb81c59a2679f15ba2befa297881569da758260ce6b`.

### Custo e latência

12 requisições pareadas: **13 SELECTs antes e depois por requisição**, com as
mesmas assinaturas, e uma chamada ao gerador falso em cada braço. O ensaio
de três turnos antes parava na primeira falha; depois completa as três
requisições, por isso existem duas capturas adicionais sem par anterior.

Estimador uniforme: `ceil((system.length + JSON.stringify(messages).length)/4)`.
Acréscimo nos casos reduzidos: 229–234 tokens estimados, máximo **1,3088%**;
nenhum cenário excedeu a referência de 10%. Controles sem redução: crescimento
zero. `METRICAS-ANTES-DEPOIS.json` registra cada cenário. Isso é proxy por
caracteres, não faturamento/tokenizador do provedor.

O prefixo estável do system foi preservado; isso **não comprova cache hit**.
Classificador e roteamento são simulados. Latência real útil/completa: n=0;
P50/P95 não calculáveis. Dobrar o histórico já lido adiciona trabalho linear
local, sem medição que autorize prometer ausência de impacto na latência real.

## FATO — WhatsApp: o que ainda falha

No ensaio oficial, a declaração continua no banco fictício, mas mensagens da
irmã ocupam as últimas 12 da família e retiram a fonte do payload. Filtrar o
membro depois do corte não a recupera. Carry na resposta recente também pode
ser expulso. O inbound observado é inserido sem membro; o update encontrado
fica no Legacy, depois do retorno oficial. Mover esse update sem identificar
mensagens individuais do lote poderia atribuir à criança errada.

Evidências e 12 cenários de aceite de concorrência/replay:
`outputs/cansaco-oficial-diagnostico-20261128/RELATORIO.md`.

**PROPOSTA mínima seguinte:** conciliar G02 para atribuir e confirmar os
inbounds individuais; depois consultar o último sinal familiar válido do
alvo fora da janela, com paginação e o helper existente. Medir leituras e
desempenho; não criar outra memória nem usar metadata da Ayla como autoridade.
Não implementado neste ciclo. A energia é condição do adulto na situação,
não característica da criança no Perfil.

## Preservação, riscos e reversão

Inventário atualizado em `outputs/ciclo-local-20261128/ARQUIVOS-POR-FRENTE.md`
e `INVENTARIO-E-PROTEGIDOS.json`: 28 arquivos de fonte/documento da integração
local; **186 arquivos protegidos idênticos** à main referenciada. Crons iguais,
guard de deploy Git da branch preservado. Stripe, billing, checkout, webhooks,
assinaturas, onboarding e migrações não receberam diferenças desta fatia.
As mudanças anteriores de Lúdico e crenças foram preservadas, não sobrescritas.

Nenhum banco, flag, Core, dado familiar real ou produção alterado; sem ler
`.env`, enviar WhatsApp/e-mail ou expor chaves. Build usa marcadores fictícios
e endereço de loopback. O bloqueio de compartilhamento do Preview foi mantido
como pendência, sem contorno nem insistência na interface Windows.

Reversão: conferir os hashes e restaurar **somente os hunks desta fatia** dos
quatro `*-ANTES.snapshot` desta pasta. Não resetar arquivos inteiros para HEAD:
isso perderia a Comunicação transversal e as crenças anteriores. Não há dado
persistido ou migração a desfazer. Auditorias/testes anteriores ficam guardados.

**Riscos abertos:** ausência de revisão pós-geração integrada, demais portas
Web, identidade oficial, continuidade entre canais, fonte corrigida/excluída
durante resposta concorrente e obediência do modelo. Emergência e regras de
escopo não foram homologadas por este teste: a fronteira foi simulada.
O SELECT existente não pagina nem confere erro explicitamente. A prova usa
todas as linhas devolvidas pelo duplo; não garante completude acima dos limites
de resposta do servidor, nem ordem humana de falas com timestamps empatados.
Esses limites da leitura preexistente ficam em PEND-018; não houve expansão
silenciosa desta fatia para corrigir todas as portas e históricos extensos.

PEND atualizadas nesta fatia: **018, 229 e 259**, sem criação nem baixa. Índice
regenerado e conferido. Nenhum gate encerrado com base apenas nestes testes.

## G00–G10

| Gate | Estado | Próxima prova |
|---|---|---|
| G00 — Ambiente | BLOQUEADO | Runtime, configuração/canais, acesso e latência reais |
| G01 — Fontes | Parcial | Retenções, UUIDs, pesos/faixas e conciliação editorial |
| G02 — Memória | Validação local; não encerrado | Inbounds por alvo/lote, writers, confirmação, procedência e leitura posterior |
| G03 — Conversa | Baseline reprovada; candidata pendente | Completar integração e repetir sete conversas reais com segurança e voz |
| G04 — Referências | Provas locais; consulta real pendente | Fonte → seleção → projeção → aplicação na resposta |
| G05 — Combinados | Preparação | Identidade do artefato e distinção tentativa/resultado/conquista |
| G06 — Feedback | Preparação | Escrita confirmada; nota da orientação separada do resultado |
| G07 — Qualidade | Transporte Web passou localmente; negativos restantes | Oficial, revisor, concorrência e validação integrada |
| G08 — Avaliação da Karina | Pendente | Conversas completas e nova prévia acessível |
| G09 — Publicação | BLOQUEADO para nova candidata | Revisão e aprovação do pacote; nenhum deploy neste ciclo |
| G10 — Produção | Validação integral pendente | Prova operacional após publicação autorizada |

**0/11 encerrados. Nada novo confirmado em produção nesta entrega.**
Traduzir, Conectar, Encantar, Provocar, Valorizar e as cinco provas não receberam
notas novas: não houve novas conversas com modelo real a avaliar.
