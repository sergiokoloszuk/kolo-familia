# Missão Ayla — ciclo local de 28/11/2026

**Veredito geral de homologação: BLOQUEADO. Nenhum gate encerrado.**
Foi possível corrigir a fatia local do rascunho de rotina, retirar o login
Google não escolhido e concluir quatro auditorias independentes. Os testes
negativos continuaram reprovando os contratos de energia/saída e concorrência;
não foram convertidos em aprovação pelo build verde.

Branch: `codex/dashboard-demo-20261201`. HEAD permanece
`488d52f5bad3cff6861ce68370f44e6316c2218f`, com alterações locais. Main remota
conferida somente pelo identificador:
`37d61eabceb63b1abddf834792aa7c7818f3e88f`. Isso não comprova runtime publicado.
O Preview referenciado continua na base anterior `31ef2a2b`, não nesta candidata.

## Execução e isolamento

Quatro vagas no máximo: integrador root e três agentes. Os escopos de escrita
foram separados. Quando a entrega de concorrência terminou, sua vaga passou
para Combinados/feedback. Quando a UI terminou, sua vaga passou para Conhecimento.

| Responsável | Entrega | Arquivos autorizados neste ciclo | Resultado |
|---|---|---|---|
| ludico_prototipo, primeira entrega | Rascunho/SSR/lint | Só `rotina-editor.tsx` e pasta `ludico-preferencia` | Patch local revisado, testes e build passaram; navegador pendente |
| ludico_diagnostico, primeira entrega | Corrida entre tabelas | Só pasta `ludico-concorrencia` | Mesma falha reproduzida; proposta transacional não implementada |
| ayla_contexto_auditoria | Web/oficial/demo e cansaço | Só pasta `ayla-contexto-consolidado` | Contratos locais reprovam; nenhuma voz real gerada |
| ludico_prototipo, segunda entrega | G01/G04, material recebido | Só pasta `conhecimento-prontidao` | Inventário/contrastes estáticos; ativação bloqueada |
| ludico_diagnostico, segunda entrega | G05/G06, contratos reutilizáveis | Só pasta `combinados-feedback` | Inventário e 18 oráculos propostos, não executados |
| root | Integração e preservação | Hunks próprios de auth restaurados, scripts/relatórios e PEND | Revisão dos diffs, testes repetidos, build e inventário de origem |

Antes de integrar o patch do editor, o integrador leu seu diff, baseline,
manifesto e testes. O arquivo estava reservado ao agente da UI. Não houve
escrita concorrente nos mesmos arquivos funcionais. Não foi copiado arquivo
inteiro da candidata de voz para cima das mudanças comerciais.

## FATO — o que mudou funcionalmente neste ciclo

O editor mantém o rascunho de passos em `localStorage`, no mesmo formato e
chave por rotina. Os efeitos de leitura/escrita foram substituídos por leitura
externa com snapshot SSR vazio e persistência na edição do usuário. A edição
local vence snapshot atrasado da mesma rotina; a chave impede transportar o
texto para outra. Falha de storage não impede digitar, mas não promete
recuperação após desmontagem se o navegador não conseguiu persistir.

Baseline do arquivo: `8d02a1915c75043111ae4b499d17cc04d5fe4c6b69cf583ecb5c08d9288e9b5a`.
Depois: `a6afbe36618a982df1cbccc9a826d0272927fe3c737105cb0dbdf2792d4436b7`.
Os dez casos que inicialmente dependiam de helpers inexistentes não foram
apresentados como dez defeitos antigos. O erro de lint foi reproduzido de fato;
a escrita inicial vazia foi identificada no código. Hidratação/interação real
permanecem sem prova.

O rascunho de Google foi preservado em cinco snapshots com hashes, fora da
fonte ativa. Os dois arquivos preexistentes foram restaurados byte a byte;
os três novos dessa preparação foram retirados. Não haverá botão Google
quebrado entrando por acidente na próxima integração. Nenhuma configuração
Google/Supabase foi alterada. Manifesto em
`outputs/google-preview-20261128/rascunho-suspenso/MANIFESTO.json`.

## FATO — testes do integrador e build

| Prova | Resultado | O que demonstra / limite |
|---|---|---|
| Editor: rascunho + SSR + sincronização | 23/23, zero pulados | Contrato em memória e SSR, não navegador |
| Auth existente, após suspender Google | 101/101, zero pulados | Regressão local; não login real |
| Fatos comerciais e crenças no prompt | 2/2 | Protege o quarto argumento comercial contra uma futura cópia incompatível |
| Negativos Ayla | 13: seis passam, sete falham | Seis ausências de energia em Web/oficial + saída causal forçada não contida na demo |
| Concorrência entre tabelas | 26: 25 passam, um falha | Interleaving antigo persiste, oráculo e hash preservados |
| Conhecimento: preflight contrastivo | Antigo FALHOU; overlay PASSOU para retenções | Identidades e exclusões; não é execução do modelo/recuperador |
| Lint dos 25 fontes/testes alterados | Exit 0; zero erros, quatro avisos herdados | Editor sem seu erro anterior; avisos antigos registrados |
| Build Next/TypeScript sintético | Exit 0 | Compila/prerenderiza; não confirma banco, provedores ou CI remoto |
| Arquivos protegidos | 186/186 idênticos à main referenciada | Preservação por conteúdo, não teste de checkout/pagamento |

Não some esses grupos como um índice geral de qualidade: há contratos
diferentes, negativos esperados e controles em comum. A rodada antiga de
295 testes integrada foi preservada, sem apresentá-la como execução nova.
Não se repetiram os 4.376 testes antigos para substituir provas específicas.

A primeira tentativa de build neste ciclo falhou por DNS de
`fonts.googleapis.com` e EPERM em `.next`. Foi preservada; a repetição fora
do sandbox usou os certificados do sistema e passou. Apenas marcadores
sintéticos e URL de loopback sem banco foram fornecidos ao processo. Nenhum
arquivo de ambiente foi aberto e nenhum valor real foi copiado. Isso não
resolve nem comprova o CI do PR remoto.

Evidências: `EDITOR-INTEGRADOR.json`, `AUTH-INTEGRADOR.json`,
`CONTRATOS-COMERCIAIS-PROMPT.json`, `AYLA-NEGATIVOS-INTEGRADOR.json`,
`CONCORRENCIA-INTEGRADOR.json`, `CONHECIMENTO-REPLAY.json`,
`LINT-ALTERADOS.txt`, `BUILD-SINTETICO.txt`, `BUILD-SINTETICO-V02.txt`.

## FATO — impedimentos consolidados e menor próxima correção

### Rotina e concorrência

A reserva da rotina e o CAS da tarefa já impedem vários replays, correções e
exclusões. Ainda há um intervalo entre conferir a versão da rotina e atualizar
uma tarefa vazia: outra geração pode substituir a versão nesse intervalo e a
imagem antiga é gravada antes da detecção posterior. Não há uma operação
transacional reutilizável de rotinas/tarefas nas migrações examinadas.

A proposta mínima exige conferir/travar a rotina e persistir a tarefa na
mesma transação; também precisa testar a finalização global e revisões
distintas. Contrato proposto e 12 interleavings estão no relatório de
concorrência. **Não foi implementada/aplicada RPC nem migração.** Não prometer
resolver a corrida com lock em memória ou outra leitura posterior.

### Ayla e energia

Comunicação não oral da criança escolhida chega aos dois montadores
exercitados, sem usar o perfil da irmã. Porém, o helper de energia está ligado
à demo e não ao system Web/oficial desta branch: seis falhas reproduzidas nos
três turnos. O negativo adicional força um stub a afirmar uma causa como fato;
a demo entrega essa saída sem o revisor. Não é uma resposta de IA real nem
reprovação nova das sete conversas.

Copiar a candidata de voz inteira perderia um contrato atual: o quarto
argumento do montador Web aqui é `fatosComerciais:string`; lá é um booleano
de energia. A futura integração deve preservar os argumentos atuais e
transportar o estado separadamente. Web já tem leitura da conversa inteira
no caminho stream; oficial tem carry na candidata, mas só nas últimas 12
mensagens da família. É preciso provar que a irmã não expulsa o último
estado do alvo. Não foi aplicada apenas uma frase que desapareceria com a
janela. Também não se apagou conhecimento pertinente para reduzir tarefas.

Fonte detalhada: `outputs/ayla-contexto-consolidado-20261128/RELATORIO.md`.

### Conhecimento recebido

São 78 K-IDs: 23 enriquecem **12 BPs existentes**, 36 compõem **18 propostas
novas**, 16 foram classificados como cobertos e três como não incorporar no
mapa antigo. Os 30 patches continuam rascunho. O overlay atual retém os sete
K-SEG e K-EVO-03 misto; N17/N18 não podem entrar no teste.

O harness antigo incluiria esses dois grupos retidos. O preflight
contrastivo, por parse/AST/IDs e sem executar o harness que usa modelo, mostrou
390 linhas na montagem antiga versus 388 com overlay, preservando os 372
IDs-base e 28 patches permitidos **somente pelo critério de retenção**.
O harness histórico não foi alterado: a pré-checagem não equivale a uma
proteção já instalada na execução dele.

Outros impedimentos: 18 novos `peso_relevancia=100` contrariam o CHECK 0–1
do esquema versionado; 35 de 39 rótulos editoriais v04 ainda não têm UUID
comprovado; K-CONV-10, K-CONV-11, K-EST-26 e K-EST-28 não foram localizados
entre os 78 IDs recebidos. Não foram declarados inexistentes em todo o acervo.
27 fontes foram reconferidas por hash. A integridade do anexo bruto foi
conciliada separadamente dos bytes do JSON convertido.

Menor próxima etapa: reutilizar overlay/de-para e minutas existentes,
conciliar os pesos e faixas com fonte, testar os mesmos casos. Não criar
novo corpus persistente, Biblioteca, skill, recuperador ou aprovação fictícia.
Fonte: `outputs/conhecimento-prontidao-20261128/PRONTIDAO-CONHECIMENTO.md`.

### Combinados e feedback

O inventário achou contratos reutilizáveis para planos, rotinas, diário,
Evolução, Ajuda e NPS. Pela leitura, “quero ajustar” vira resultado negativo;
há writers que não conferem a escrita e o WhatsApp escolhe a última rotina
do membro, insuficiente para múltiplos alvos. Não foram corrigidos fora do
escopo de preparação. Foram propostos **18 casos de aceite, não executados**.
Seleção, tentativa, resultado, conquista e nota de orientação permanecem
conceitos diferentes. Não duplicar a experiência V5.1 de outra frente.
G05/G06 não precisam bloquear uma prévia G08 explicitamente não homologada.

Fonte: `outputs/combinados-feedback-20261128/AUDITORIA-E-COMBINADOS-FEEDBACK.md`.

## G00 — veredito formal e acesso

**BLOQUEADO.** O link fictício foi gravado na etapa anterior, mas isso não
provou sessão. O roteiro e o acesso foram enviados ao Grok principal, com
mensagem observada na conversa. Ele testou e relatou bloqueio da Vercel antes
do app. O integrador confirmou HTTP **302 para `vercel.com/sso-api`**, sem
cookie de sessão. Não foi tentado contorno. O compartilhamento restrito do
Preview continua pendente; a automação Windows interrompeu a seleção da aba
por não conseguir confirmar sua URL. Não se solicitou mais ação à Karina
enquanto indisponível e os trabalhos locais continuaram.

| Item | Web | WhatsApp oficial / Legacy |
|---|---|---|
| Runtime efetivo, versão, Core, banco e configuração atuais de produção | Não comprovados neste ciclo | Não comprovados neste ciclo |
| Código local dos caminhos | Inspecionado, com hashes | Inspecionado, com hashes; não distribuição de tráfego |
| Perfil/comunicação no prompt | Prova sintética do alvo | Prova sintética no oficial, não webhook integral |
| Energia no system desta branch | Falha em três turnos | Falha em três turnos no oficial; Legacy não testado aqui |
| Referências do pacote usadas em resposta real | Não comprovado | Não comprovado |
| Primeira resposta útil / completa: n, P50, P95 | n=0; percentis não calculáveis | n=0; percentis não calculáveis |
| Login do Preview | Bloqueado antes do app | Não é teste do canal WhatsApp |

Nenhuma latência de parse/hash/teste local foi apresentada como latência da
Ayla. Não houve execução das sete conversas reais com Core do banco.
Traduzir, Conectar, Encantar, Provocar, Valorizar e as cinco provas de qualidade
continuam **não avaliadas em novas conversas reais**, sem notas inventadas.

## G00–G10

| Gate | Estado | Próxima prova necessária |
|---|---|---|
| G00 — Ambiente | BLOQUEADO | Runtime/configuração/canais, acesso controlado e latência útil/completa |
| G01 — Fontes | Parcial; importação integrada bloqueada | Retenções, UUIDs, pesos/faixas e conciliação do material recebido |
| G02 — Memória | Validação local; não encerrado | Todos os writers, procedência, identidade, datas e carry durável |
| G03 — Conversa | Baseline reprovada; candidata pendente | Integrar sem perder comercial, revisar saída e repetir sete conversas reais |
| G04 — Referências | Provas locais; consulta real pendente | Origem até BP selecionada/projetada e aplicação pertinente |
| G05 — Combinados | Preparação | Estado e artefato-alvo, tentativa/resultado/conquista e retomada |
| G06 — Feedback | Preparação | Coleta existente, escrita confirmada e nota separada do resultado |
| G07 — Qualidade | Build/lint locais passaram; negativos abertos | Resolver energia/saída/concorrência, regressões afetadas e Preview |
| G08 — Avaliação da Karina | Pendente | Nova prévia e conversas completas, com ressalvas explícitas |
| G09 — Publicação | BLOQUEADO para nova candidata | Revisão e autorização do pacote aplicável; nenhum deploy deste ciclo |
| G10 — Produção | Validação integral pendente | Evidência operacional após publicação autorizada |

**0/11 encerrados.** Não há nova confirmação de produção nesta rodada. Os
resultados locais não substituem revisão humana da voz, RLS Postgres, Storage
real, isolamento ponta a ponta ou comportamento dos dois canais.

## Preservação, riscos e reversão

`ARQUIVOS-POR-FRENTE.md` e `INVENTARIO-E-PROTEGIDOS.json` registram a origem e
hashes dos 26 arquivos de fonte/documento inventariados, além da conferência
separada do guard Vercel. Os **186 protegidos** de Stripe, billing, checkout,
pagamento, assinatura, webhooks, onboarding e migrações estão byte-idênticos à
main referenciada. Crons idênticos; deploy Git automático desta branch segue
bloqueado. Nenhum valor de variável, segredo ou credencial de acesso aparece
neste relatório/inventário.

Não houve merge, push, deploy, nova flag, modificação de banco, envio de
WhatsApp/e-mail/cobrança ou ativação editorial neste ciclo. A comunicação com
Grok havia sido autorizada pela Karina; recebeu somente roteiro/credencial
fictícia, sem chave de infraestrutura ou dados familiares reais.

Reversão local do patch do rascunho: restaurar apenas seus hunks a partir de
`outputs/ludico-preferencia-20261128/rotina-editor-ANTES.tsx.snapshot`, conferindo
hashes e preservando a UI anterior de cartões parciais. Não usar reset global.
Google pode ser recuperado dos snapshots se houver decisão futura própria;
não foi apagado o trabalho e não há mudança de Auth a reverter.

PEND atualizadas: **004, 018, 023, 100, 160 e 259**. Nenhuma criada ou
concluída. Índice regenerado e conferido pelo integrador. Próximos trabalhos
devem usar esses diagnósticos e oráculos, sem recomeçar a investigação nem
alterar resultados antigos para aumentar contagens de aprovação.
