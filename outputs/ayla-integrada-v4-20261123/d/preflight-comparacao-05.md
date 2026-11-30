# Comparação integrada no pacote05 — preflight

**Veredito: PASSOU COM RESSALVAS na inspeção e checagem de metadados offline. Execução real ainda não liberada por este documento.** Nenhum Core, aplicativo, runner, corpus, fixture ou release anterior foi alterado. Nenhum envfile, família, fixture QA em quarentena ou modelo real foi acessado. O único arquivo novo desta tarefa é este relatório.

## Pacote técnico observado

Manifesto: `outputs/ayla-integrada-v4-20261123/pacote-05/freeze.json`.

- Código: `8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693`, 670 fontes.
- Verificação: `0bb1d6973b4824188771b5b80ed75983e1f32439786bb72e71d21ae8a32a38d6`, 280 arquivos.
- Regressão registrada: 4.769 casos, 4.762 passaram, zero falhas, sete pulados, zero erros não tratados.
- Tipos: code0. Lint: code0, zero erros e avisos registrados. Build: code0, compilou/concluiu, sem código de erro de sistema; terminou em 2026-11-26 02:28:16 UTC.
- Os quatro resultados registram código/verificação imutáveis e os mesmos hashes do manifesto. Foram lidos, não reexecutados nesta tarefa. Build local não comprova runtime de produção.

A chamada local e pura de `preparar('v3')` e `preparar('v4')` confirmou hashes de Core/corpus/hooks, condições comuns iguais e lista de fontes exatamente igual ao freeze05. Ela não importa o aplicativo, não chama provider e não grava arquivos. Os diretórios reais `bancada/v3` e `bancada/v4` não existiam nesta inspeção.

## Versões: não renomear o passado

O pedido histórico v1/v2 foi atendido por comparações anteriores e seus artefatos devem permanecer identificados pelas versões e pelo pacote técnico de então. A rodada agrupada posterior também tem seus próprios dez turnos e alterações de Core/formato/lacuna.

Esta preparação é **Core v3 versus Core v4 sobre o mesmo código funcional do pacote05**, com o mesmo FORMATO_WHATSAPP candidato e a mesma função candidata de bloco de lacuna em ambos. O argumento `v3` passado aos dois hooks significa aplicar suas candidatas; não muda o Core escolhido pelo braço. Os hashes e os pedidos reais, não o rótulo, definem o tratamento.

As condições comuns foram comparadas em todos os campos de `meta`, exceto `braco`, `corePath` e `coreSha256`. Entre estas duas alternativas, a diferença planejada é o Core. Em relação às rodadas antigas, existem também mudanças de engenharia/corpus: não atribuir um eventual ganho histórico inteiro ao Core nem chamar esta rodada de repetição idêntica de v1/v2. O system separado da Web não é exercitado: são decisor e produtor experimental WhatsApp/simulador, sem transporte WhatsApp.

| Elemento | Hash conferido |
|---|---|
| Core v3, trim | `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953` |
| Core v4, trim | `84bb0bab281b4f2b4c211863992a143318cc38611a7a418286c8ca0dece86264` |
| Corpus | `ac545090e22d825ebe7b92d979c18df0c694f878e440423a1e5dc29232b9bc2b` |
| Recuperador | `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b` |
| Dependências declaradas | `45563541fb1947236cc4aa10920736a32e9135d4a73d9c5f2c2de06571f5fe37` |
| Arquivos da bancada | `d411b938aeafde11e14b9662ea4dc93103a55ffea105ec4e0dd65ebb004159ec` |
| Verdades fictícias | `fb045330f12fa54151ba09bd3c843b21542e03be59728d67f22af2a31c67f63a` |
| Formato candidato | `02499d26b3c899f482b7d5015a233a39ee2d9f2f803a219ffa8c67f82146c017` |
| Lacuna candidata | `59acfa64469006ff031c554c5df3854aaae457d339400209649f9386bc8c3dd9` |
| Snapshot editorial | `a64273c5b6281280fa5798ef7b9957ba23db207b29a20a1b10af27784456fc9f` |
| Piloto editorial | `3be34f1ce0a6c9b2db11771d0e5ebfa597f14eb8d25af8b734f2afc178d22cc8` |

## Quinze turnos sintéticos por braço

O corpus tem seis conversas e nove continuações geradas por braço. Os dez turnos anteriores continuam literalmente iguais ao corpus agrupado e usam prefixos históricos fictícios congelados; os cinco da Lili foram acrescentados em conversa própria.

| Conversa | Turnos | O que discrimina |
|---|---:|---|
| mercado2 | 2 | Retrospectiva; causa não conhecida; mãe só, compra de 40 minutos, brinquedo já disponível e sem preparar materiais. Segundo relato não confirma uma hipótese da Ayla. |
| mercado4 | 2 | Fila parada versus movimento; apoios já tentados sem alívio; espaço lateral seguro. Quarenta minutos são a compra inteira, não duração afirmada da fila. |
| crise-fila | 1 | Ajuda agora antes de investigação longa, respeitando condições e segurança relatadas. |
| relato-suficiente | 1 | Informações discriminativas já presentes; orientar sem questionário por hábito. |
| comunicacao | 4 | Exemplo completo; não experimentado; dinossauros hipotéticos, animais antigos, trens atuais; tentativa com presença conjunta sem inferir eficácia/fala adquirida. |
| lili | 5 | Cansaço, compreensão, aventura explicitamente pedida, reflexão/intenção/limite de guardar, retorno após recusa com mãe mais calma e colo aceito. |

As falas maternas são fixas e iguais entre braços. Cada resposta gerada integral entra no próximo turno da própria conversa; não é substituída pela resposta do outro braço. Os prefixos iniciais de mercado2/4 são iguais entre braços. Históricos posteriores divergem legitimamente com as respostas produzidas, de modo que não se deve alegar pedidos inteiros idênticos depois do primeiro turno.

Perfis são exclusivamente fictícios e passam pelos leitores comuns. A fixture Lili/Sofia declara cinco anos com precisão aproximada e DOB nulo. Lili não está antecipada no Perfil; aparece no relato2 e depois no histórico, sem writer. Isso pode limitar referências com restrição etária exata: não alterar a precisão para fazer uma fonte aparecer. O snapshot e o piloto conhecidos são somente biblioteca em memória da bancada; aprovação para teste não equivale a publicação editorial ou consulta aos PDFs originais. Uma BP vinculada a tema da pós não prova, por si, procedência do material original da pós.

## Guardas, hooks e limites reais

- `preparar.mjs` só produz novos metadados/modelo de release; a autorização do modelo é **false**. `gravarNovo` recusa nome existente. Não reutilizar nomes de tentativas anteriores.
- `simular.mjs` sem `--executar` é dry documental. Com `--offline`, provider é duplo local e não usa envfile; textos marcadores não podem receber notas de qualidade.
- `--executar` exige release explícito com sete checks exit0, hashes atuais, manifesto de fontes coincidente, publicação/escritores false e modelo coerente. O arquivo não possui assinatura criptográfica: é uma autorização central ligada a hashes. A integração deve verificar os arquivos de evidência apontados, pois o runner confere os campos do release, não reexecuta as provas nem autentica seu emissor.
- Hooks conferem hash do fonte, URL exata e substituição única em memória. Formato remove apenas os dois trechos aprovados; lacuna troca apenas a função aprovada, preservando seleção/exportações. Ao fim, cada módulo deve ter uma leitura e uma substituição. Fontes, dependências e scripts são reconferidos; nenhum módulo funcional é escrito.
- Antes de importar o app, o runner elimina variáveis de outras integrações e conserva somente a credencial/modelo OpenAI e variáveis de sistema/CA previstas. O wrapper de `fetch` só permite POST ao endpoint exato `https://api.openai.com/v1/chat/completions`, com redirect manual e timeout de 45 segundos por request. Não arquiva headers. Esse controle é do `fetch` utilizado pelos componentes exercitados, não um firewall do sistema para todos os mecanismos possíveis de rede.
- Todo banco é o harness em memória. O estado de identidade/Perfil é conferido antes/depois e envios devem continuar zero. Não há prova de gravação real, agenda ou ferramenta de criar/guardar; não inventar capacidade disponível na revisão de conteúdo.
- Teto de **um decisor e até quatro produtores por turno**, 75 requests por braço e 150 na rodada; alvo saudável 30/60. Contam tentativas que chegam ao wrapper, inclusive erros/retries. Não exigir exatamente 60 respostas HTTP nem esconder regenerações/PISO. O teto agregado depende de uma execução sequencial de cada braço; não é um contador financeiro externo a processos.
- Braço v4 exige v3 completo, 15 textos sem erro e todos os metadados comuns iguais. Pastas reais são fixas por braço e uma pasta existente bloqueia nova execução, inclusive parcial. O runner atual não oferece retomada nem novo nome de saída real: falha exige preservar e obter novo plano explícito, não apagar/renomear silenciosamente a tentativa.
- Preserva pedidos/corpos/HTTPs, respostas, hashes, fontes e revisões, métricas e históricos. Nonces sintéticos são mantidos no pedido original, sem normalização. Inclusão de fonte, fronteira não disparada, HTTP200 ou quinze textos não certificam uso semântico, segurança universal, produção ou qualidade.

## Emissão de NOVA liberação e comandos previstos

Não executei os comandos abaixo. Todos devem partir da raiz da missão original. Usar nomes novos e preservar r0/r1/r2 anteriores.

1. Preparação e prova de montagem atuais, sem envfile/API real:

```powershell
node scripts/bancada/ayla-referencias/g03-integrada-v4-preparar.mjs --saida=preparacao-pacote05-r1.json
node scripts/bancada/ayla-referencias/g03-integrada-v4-provar-offline.mjs --sufixo=pacote05-r1
```

Isso gera outro modelo **false**, `release-MODELO-preparacao-pacote05-r1.json`. A prova r2 de 23/11 está preservada, mas não deve ser rotulada como execução do pacote05. Repetir offline verifica a montagem atual com os componentes reais e provider controlado; não ampliar a suíte de engenharia sem nova razão.

2. Root cria, em arquivo NOVO, por exemplo `bancada/liberacao-pacote05-r1.json`, sem editar o modelo ou qualquer autorização antiga. O release deve ter tipo `ayla-integrada-v4-sintetica`, autorização de execução true, publicação/escritores false, freezePath do pacote05, todos os hashes acima, objeto `cores`, snapshot/piloto completos, modelo `gpt-5.6-luna`, limites75/150 e sete checks com evidência:

| Chave exigida pelo runner | Evidência a vincular/conferir centralmente |
|---|---|
| regressao | pacote05/regressao-execucao.json e regressao-minimizada.json |
| types | pacote05/tipos-execucao.json |
| lint | pacote05/lint-execucao.json |
| build | pacote05/build-execucao.json |
| memoriaWaTurnoSeguinte | prova H02 final compatível, preservando antes/depois; C/manifesto02 e h02-freeze02 registram28/28 |
| guardasClinicaVsNormal | D/manifesto-final registra334/334 e os replays antes/depois dos falsos positivos com contraprovas |
| fontesAntigasReprovadas | B/manifesto-b e depois-freeze registram105/105, incluindo27 novos e replays de aderência |

Os três últimos são comprovações locais já existentes, a reconciliar com as fontes congeladas e com o alcance exato alegado. Não substituí esta conferência central por exit0 inventado. A telemetria final também possui prova local7/7, mas não é uma oitava autorização implícita.

3. Somente após liberação explícita, root executa o primeiro braço e aguarda sua conclusão antes do segundo. A fonte do envfile abaixo é a já autorizada; nenhum valor foi lido nesta tarefa:

```powershell
node --use-system-ca --experimental-transform-types --env-file="C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs --executar --braco=v3 --liberacao=outputs/ayla-integrada-v4-20261123/bancada/liberacao-pacote05-r1.json
node --use-system-ca --experimental-transform-types --env-file="C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs --executar --braco=v4 --liberacao=outputs/ayla-integrada-v4-20261123/bancada/liberacao-pacote05-r1.json
```

Não executar os dois em paralelo. Restrição de rede/ferramenta não autoriza contorno ou duplicação; preservar tentativa e seguir o fluxo de permissão apropriado. O valor de `OPENAI_MODEL_PRINCIPAL` carregado precisa coincidir com o release; nenhuma chave deve ser impressa para diagnosticar isso.

## O que ainda impede execução/aceitação

Não há divergência de fonte/hash identificada nem build pendente neste preflight. Faltam a prova offline atual de montagem, o novo release central com vínculo das sete evidências e a ordem explícita de executar modelo. Nenhuma chamada deve ser iniciada somente porque os checks técnicos passaram.

Após os braços, conferir 15 textos por braço, nove transições, pedidos/fontes/hashes e todas as tentativas, inclusive regenerações/fallback/PISO; revisar semanticamente cada conversa com Traduzir, Conectar, Encantar, Provocar e Valorizar e critérios críticos sem média compensatória. Resposta adequada não prova memória persistida; tempos de bancada não são baseline operacional nem P95 de produção. Revisão da Karina, G08 e demais gates permanecem necessários. Este roteiro não autoriza ativar o Core, publicar pacote05 ou modificar produção.
