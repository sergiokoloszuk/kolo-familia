# Candidata publicada no Preview — 29/11/2026

**PASSOU COM RESSALVAS para disponibilização do Preview interno. Não homologada para produção.**

Branch `codex/dashboard-demo-20261201`; commit
`36a4ba969b06df0954cc657c50e3ea7cbf0a4d76`.
Deployment `9vWJw8UCHzJ1uYar4Dx833GKk2L7`: integração Vercel confirmou success
para esse SHA. Branch remota conferida; main permanece
`37d61eabceb63b1abddf834792aa7c7818f3e88f`.
Não houve merge, mudança de preço, banco/esquema, Stripe, webhook ou flag de produção.

## Entregas e provas

| Etapa | Resultado |
|---|---|
| 1. Diagnóstico | Perda parcial, retry e assinatura auditados; baseline real de três cartões passou. Produção/11 etapas foi adiada pela usuária; causa específica não comprovada |
| 2. Lúdico | Entrada por necessidade, cartões persistidos visíveis durante falhas, retry por cartão, rascunho preservado, título após edição e sugestão editável “dia a dia” na candidata |
| 3. Cansaço oficial | Fonte inbound fora da janela e atribuição individual; 35/35 locais, sem envio WhatsApp. Canal real e memória integral pendentes |
| 4. Comunicação | 12/12 reexecutados, depois da integração; não é prova de uso semântico pelo modelo em todos os recursos |
| 5. Preview | Publicado e acesso confirmado; nova entrada e edição/preservação de cartões exercitadas por HTTP/RSC na conta fictícia |

Na rotina QA exclusiva do integrador, `72eccde1-9cf9-4fde-95bb-0016cd5bdbef`:
três imagens antes/depois, estado pronto antes/depois, título antigo retirado,
texto novo relido, mesma referência de imagem e ausência da rotina na seleção
da Lia. O acesso e o Share existentes funcionaram no novo deployment. Isso
não substitui teste humano, hidratação, onze cartões/avatar ou falha forçada.
O experimento não alterou a rotina usada pelo Grok na primeira avaliação.

Acesso QA prolongado após confirmação explícita de Karina: somente um registro
existente de `acessos_app`, no projeto `bufljbmabfknzynvgoti`, sem mudança de
papéis, permissões ou esquema. A transação exige exatamente uma linha; a leitura
posterior confirmou validade até **02/12/2026 23:59:59, America/Sao_Paulo**.
Prova sem token em `ACESSO-VALIDADE-CONFIRMADA.json`. O mesmo link de Share e
acesso foi revalidado por HTTP após a alteração: sessão confirmada e painel 200.
Primeiras tentativas ENOTFOUND/TLS local foram resolvidas com execução autorizada
e certificados do sistema, mantendo a validação TLS. Nenhum valor de chave de
infraestrutura foi lido. O prazo do Share não foi alterado; seu funcionamento
atual foi confirmado, mas revogação futura pela Vercel não pode ser garantida.

## Testes e ressalvas preservadas

- Título/tema: 4/9 antes → 9/9; contraste adicional de polling 1/3 → 3/3.
- Revisão independente de título/tema: 9/9; permanentes 12/12.
- Cansaço oficial: baseline original 3/4 → bancada ampliada 35/35.
- Comunicação transversal final 12/12; controle comercial 2/2.
- Regressão relacionada 244: 243 passaram, um teste estrutural antigo falhou.
  Ele rejeita qualquer import de `conducao/diretrizes`; o import permitido
  `comRegraCrencas` já existia no HEAD anterior `488d52f5`. Não foi alterado o
  oráculo para fabricar aprovação. Não declarar CI/rodada inteira verde.
- Editor histórico: expectativa de copiar título com texto diferente conflita
  com a mudança solicitada. O original fica preservado; 22/23 no conjunto
  histórico, 6/7 no recorte de sincronização. O novo contraste passa sem
  restaurar título obsoleto. Comparações antigas não foram apagadas.
- Typecheck passou; lint dos 33 fontes/testes inventariados: zero erros,
  14 avisos herdados. Build Webpack sintético passou; primeira tentativa EPERM
  preservada, repetição autorizada fora do sandbox concluída.
- Concorrência entre rotina/tarefa continua com negativo reprovado. Sem RPC ou
  migração aplicada; não homologar geração concorrente integral.
- Paginação do cansaço por OFFSET sob exclusões concorrentes, lotes de workers
  cancelados e webhook inteiro ficam em G02. Leitor próximo adiciona duas
  consultas; atribuição ordinária outras duas. Não prometer P50/P95 real.
- Sete conversas longas, dez casos novos do Grok e notas da voz continuam
  pendentes. Nenhum resultado hipotético foi apresentado como ocorrido.

## Origem, isolamento e reversão

`outputs/ciclo-local-20261128/ARQUIVOS-POR-FRENTE.md` lista os caminhos e hashes
dos 34 arquivos de fonte/documentação conciliados; `apps/web/vercel.json` é
conferido separadamente. O commit desta fatia contém 23 arquivos e preserva
a integração de crenças anterior, publicada junto nesta branch.
186 arquivos protegidos permanecem idênticos à main referenciada.

Apenas a regra Git desta branch isolada passou de false para true, para usar
a integração Git–Vercel já existente. Nenhuma alteração em variáveis ou seus
valores; sem `.env`, health, credenciais de infraestrutura ou dados familiares
reais. O banco exclusivo do Preview é `bufljbmabfknzynvgoti`.

Reversão de Preview: voltar esta branch ao conteúdo anterior por commit de
reversão revisado, ou selecionar o deployment anterior somente no Preview.
Não usar reset/force push ou promover produção. As snapshots locais ficam
guardadas e não foram enviadas; não reverter em bloco os arquivos de outra frente.

PEND-004/018/229 atualizadas nesta rodada, sem baixa; PEND-260 já registra a
entrada de cadastro ausente fora do onboarding. A nota de publicação na ficha
local é posterior ao commit, sem novo deploy só para publicar documentação.

## G00–G10

| Gate | Estado |
|---|---|
| G00 — Ambiente | Preview acessível e isolado; rastreabilidade/latência de produção e canais continuam bloqueadas |
| G01 — Fontes | Parcial, conciliação editorial e importação pendentes |
| G02 — Memória | Cansaço local corrigido; memória integral/webhook/concorrência pendentes |
| G03 — Conversa | Baseline reprovada; candidata pendente de conversas reais |
| G04 — Referências | Consulta/aplicação reais ainda pendentes |
| G05 — Combinados | Preparação |
| G06 — Feedback | Preparação |
| G07 — Qualidade | Build passou; testes focais passaram; falhas/limites descritos impedem fechamento |
| G08 — Avaliação | Nova candidata disponível para o roteiro humano |
| G09 — Publicação | Preview publicado; produção não autorizada |
| G10 — Produção | Validação integral pendente |

**0/11 encerrados. A disponibilização da prévia não é aprovação da voz nem autorização de produção.**
