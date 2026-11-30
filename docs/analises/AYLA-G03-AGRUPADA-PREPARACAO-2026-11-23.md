# G03/G08 — preparação da investigação agrupada

23/11/2026. **PASSOU COM RESSALVAS**, somente na preparação técnica offline.
Zero chamadas reais, nenhum env-file carregado e nenhuma alteração de app,
testes, Core, material ou configuração. Execução real depende do release e
será realizada exclusivamente por root, máximo 40 requests.

Manifesto final: `outputs/ayla-g03-agrupada-20261123/preparacao-final.json`.
Corpus legível: `CORPUS.md`; dados: `corpus-congelado.json`, na mesma pasta.
O corpus foi revisado por root e permaneceu intacto:
`7302428d2351901c267f2bdbe32cf642354c9f759652c123d7243a3230e9330b`.

## O que será comparado

| Braço | Pacote de instruções |
|---|---|
| r2 | Core r2 + FORMATO_WHATSAPP original + blocoDaLacuna original |
| v3 | Core v3 + FORMATO_WHATSAPP candidato + blocoDaLacuna candidato |

**A comparação não é Core-only.** O formato e o bloco de lacuna ativos continham
ordens posteriores ao Core que restringiam a investigação. Os dois deltas
explícitos de instrução são aplicados apenas em memória, pelo loader Node,
somente no v3. Nenhuma fonte ativa foi reescrita. A seleção determinística de
lacunas, envelope/campos, guardas, mini-investigação e escritores permanecem
intocados. Não foi criada biblioteca ou recuperador paralelo.

Core r2: `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`.
Core v3: `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953`.
Literal de formato candidato:
`02499d26b3c899f482b7d5015a233a39ee2d9f2f803a219ffa8c67f82146c017`.
Função de lacuna candidata:
`59acfa64469006ff031c554c5df3854aaae457d339400209649f9386bc8c3dd9`.

## Corpus focado, dez turnos por braço

| Conversa | Histórico inicial idêntico nos braços | Novos turnos |
|---|---|---:|
| mercado2 | M1 integral do r2 anterior | M2 original + relato fictício discriminativo |
| mercado4 | M1–M3 integrais do r2 anterior | M4 original + relato fictício discriminativo |
| crise-fila | vazio | 1 |
| relato-suficiente | vazio | 1 |
| comunicação | vazio | 4 originais intactos |

São ramificações fictícias independentes; não uma cronologia única. Respostas
fictícias relatam observações suficientes, sem confirmar hipótese da Ayla.
Durante a execução futura, a resposta efetivamente gerada alimentará o próximo
turno. Não haverá atualização de Perfil ou promessa de writer executado.
Reutilizam-se as duas fixtures C2 com idade declarada e interesses canônicos.

O contexto/canal continua vindo do produtor experimental existente, com
`origem=simulador`. A bancada não injeta capacidade de áudio, gravação ou envio
que o runtime não forneça. A referência a texto/áudio pertence ao Core candidato
fornecido por root; não foi adicionada uma capacidade à interface pelo runner.

## Prova dos dois load hooks e dos pedidos completos

`g03-agrupada-formato.mjs` confere o SHA do URL exato `conducao/formas.ts`, uma
única declaração e as duas remoções exatas. `g03-agrupada-lacuna.mjs` confere o
SHA do URL exato `ayla/lacuna-decisiva.ts` e troca somente a função exata extraída
por root. O loader nativo continua compilando TypeScript. O restante de cada
fonte permanece byte a byte igual. r2 realiza zero substituições; v3 realiza
uma por módulo. Todos os demais exports/funções têm digests idênticos. O retorno
vazio sem lacuna escolhida e o uso do label foram conferidos.

Prova final: `validacao-pacote-offline.json`. Ela confere 668 fontes de app/shared
e 273 arquivos do freeze de verificação. Nos dois braços, o classificador e o
produtor reais montaram dez turnos/20 pedidos **controlados localmente**. O fetch
nunca alcançou rede: retornou respostas congeladas para exercitar a montagem.
Isso não é simulação com modelo real nem avaliação de qualidade.

Os dez pedidos do decisor são idênticos entre braços. Os dez pedidos do produtor
são idênticos fora de Core/formato/lacuna, com uma variação explicitamente
tratada: o app gerou um nonce de acesso localhost em mercado4-2. A comparação
conferiu o recibo desse token na tabela `acessos_app` do BancoMemoria do alvo e
normalizou apenas esse nonce na prova. Nenhum pedido enviado ao modelo é
transformado; os pedidos completos originais foram preservados. A primeira
comparação estrita detectou essa variação; os artefatos anteriores permanecem.

O bloco de lacuna foi observado nos dez pedidos do produtor de cada braço;
o formato e o Core aparecem uma única vez em cada contexto. Fonte em disco:
`fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`.
Recuperador: `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.
As advertências heurísticas de brincadeira nas provas decorrem do retorno
controlado e não receberam interpretação semântica ou aprovação automática.

## Execução futura e limites

Runner: `scripts/bancada/ayla-referencias/g03-agrupada-simular.mjs`, SHA
`ad24c7b9294f086c681317874a88fad48b5315e8613c935dbce1815f5a8d5228`.
Ordem obrigatória: r2 → v3. Máximo 20 requests por braço/40 no conjunto. O
runner exige release específico com hashes do corpus, código, recuperador,
dois Core e dois candidatos de bloco; a liberação anterior de 32 não serve.
Comandos e contrato completos estão em `preparacao-final.json`.

Root usará somente o env-file previamente autorizado para OpenAI. O runner
remove as outras credenciais antes dos imports, aceita exclusivamente POST a
`api.openai.com/v1/chat/completions`, recusa sobrescrita de tentativa anterior
e preserva pedidos, respostas HTTP e hashes. Não executa transporte, banco real,
combinados, avaliação persistida ou escritores de Perfil. Rascunhos e eventuais
links de acesso da fixture ficam exclusivamente em memória.

Nenhuma qualidade será aprovada por presença/ausência de palavras ou número
de perguntas. A revisão humana distinguirá crise, retrospectiva, compreensão
após coleta, suficiência do relato e carga real da estratégia. Tempos de dez
turnos não serão tratados como P95 operacional. Esta preparação não fecha
G02/G03/G04/G07/G08, não aprova acervo ou produção e não libera publicação.
Nenhuma PEND foi editada nesta frente; estado oficial permanece com root.
