# G02 — identidade WhatsApp: correção local e API congelada

23/11/2026. Correção autorizada depois do baseline preservado de 15 diagnósticos.
**31/31 regressões próprias passaram após a guarda central do sujeito adulto.**
Produção, SQL, env real, modelo externo e envios não foram usados. A entrega é
local; G02 e a missão integrada continuam abertos.

## API e divisão de responsabilidade

`criancaPendente` é a única consulta dessa porta e retorna:

- `{estado:"unica",membroId,nomeCru,motivo}`;
- `{estado:"ambigua",membros:[{membroId,nomeCru,motivo}]}`;
- `{estado:"falhou"}` ou null.

Dois nomes pendentes não escolhem o primeiro. Erro de leitura não é ausência de
pendência. Um nome utilizável continua remetendo ao restante do roteamento,
sem essa porta inventar alvo. NomeCru impróprio não é nome de pessoa a ser
ecoado; o caller deve esclarecer com dados autorizados e continuar o pedido.

`resolverCriancaPendente(supabase,{familyId,pendente,texto,inboundId})` recebe
somente o braço única. inboundId é string ou lista readonly de até 12 IDs
reais. Retorna string/null como antes: dado não informado/recusa reconhecida
não grava; erro devolve mensagem de conferência sem “Anotado”.

O integrador é dono do orchestrator e rules. Informou ter adaptado os três
consumidores: proativa só no estado única; ambiguidade/falha não selecionam
membro; inbound envia família/IDs reais. Leitores Web/WhatsApp também são do
integrador. Nenhum desses arquivos foi editado por esta subfrente. As APIs
externas de onboarding não foram alteradas aqui.

## Origem, extração e precisão

Antes do modelo, o adaptador confere em paralelo membro ativo da família e
inbounds persistidos por ID/família/direção. Lote faltante, IDs inválidos,
outbound, outra família ou texto combinado sem correspondência aos rows
reais não fornecem fonte. Cada mensagem textual conserva ID e recebida_em;
created_at válida é o fallback. Sem data válida, não há fonte comprovada.

As fontes são ordenadas por data real e ordem do lote. O texto enviado precisa
corresponder ao conteúdo persistido, tolerando apenas normalização de espaços.
Uma única linha não atesta duas mensagens combinadas. Não há fonte construída
de turno técnico, nome do LLM, dono da conta ou relógio da extração.

O extrator continua **uma chamada, max_tokens 120**. Devolve candidatos
`{nome,nome_citacao,idade_citacao}`. Citação não existe ou não identifica uma
mensagem única: não há gravação. A idade sai como trecho literal, não número
arredondado. O parser conserva a descrição e usa valor/unidade só quando
sustentados: 18 meses permanece meses; 1 ano e meio pode receber valor 1.5;
“vai fazer”, faixa, incerteza e modalidades ficam descrição, sem idade atual
exata. Nenhum caso produz nascimento.

Data de nascimento literal não é convertida em idade declarada nem inferida
a partir de idade. Essa porta não atualiza DOB; não deve ser apresentada como
ingestão completa de qualquer informação de cadastro. O original da mensagem
permanece preservado no armazenamento existente.

## Autoridade compartilhada C e recibo

Cada atributo usa atoIdentidadeDeMensagem de C com sua fonte/citação própria.
Nome e idade podem vir em duas mensagens, sem atribuir a um row o conteúdo
do outro. O ato familiar verificado não inventa sessão autenticada nem ownerUID.
Fontes guardam papel/origem, referência, cláusula, data e alvo; o instante da
gravação continua distinto do instante da mensagem.

`atualizarIdentidadeMembro` faz a escrita canônica com família/membro ativo,
CAS, histórico, metadados por atributo e recibo. idade_declarada é virtual na
mesma metadata: `{descricaoOriginal,valor?,unidade?,referencia_em}`. Não se
escreve idade legada, não se muda DOB nem se inventa aniversário. O helper
exige descrição/citação e data de referência correspondentes à fonte real.

Pergunta, sugestão da Ayla ou hipótese não renomeiam identidade física.
Referência explícita a um caso fictício permanece conversa, sem renomear o
cadastro. A cláusula é conferida: “por exemplo” em outra frase não apaga a
apresentação legítima. Nome curto pode usar citação da apresentação completa.

A reprodução própria também encontrou adulto→criança em nome/idade. Os dois
resultados falhos foram preservados; C reproduziu independentemente e corrigiu
o sujeito na guarda central, sem uma segunda regra paralela no adaptador. O
controle “Ela se chama Ana / Ela tem 35 meses” continua válido.

Somente o recibo canônico e os valores retornados autorizam “Anotado”. Error,
zero linhas, CAS ou inconsistência da fonte falham sem confirmação. Replay
sem alteração informa que já estava registrado; não anuncia nova gravação.
Se o cadastro foi corrigido depois, repetir o inbound não restaura o nome
anterior nem apresenta o candidato do modelo como salvo.

## Validação executada e limites

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-identidade-wa-depois.config.mts --reporter=json --outputFile=outputs/ayla-g02-identidade-wa-depois-20261123/apos-guarda-adulto-central.json
```

**31/31, zero falhas.** Resolver, extrator e helper C reais; SDK/banco
controlados, fetch bloqueado. Inclui fonte por atributo em lote, ausência de
IDs/família/direção/data, ambiguidade, meses/faixa/futuro/fração, literal de DOB,
citação ausente, pergunta/Ayla/hipótese, caso fictício, nome curto, legado,
error/zero/CAS, replay/correção e sujeito adulto versus infantil.

Saídas anteriores permanecem: baseline em
`outputs/ayla-g02-identidade-wa-baseline-20261123/`; rodada própria 29/31 antes
da guarda central em `antes-guarda-adulto-central.json` e sua evidência. O
resultado final é **apos-guarda-adulto-central.json**, sem apagar os dois
contraexemplos. A configuração baseline descreve comportamento anterior e
não deve ser usada para fingir regressão verde na candidata corrigida.

A leitura compartilhada real lerIdadeIdentidade/formatarIdentidadeParaContexto
foi exercitada: legado DOB continua origem/precisão desconhecidas; a declaração
18 meses aparece com sua natureza/data sem virar idade exata. A integração
dos leitores por canal e os 87 casos informados pelo integrador têm evidência
própria; não foram reexecutados ou somados aos 31 desta subfrente.

Banco em memória não prova RLS/Postgres/concorrência real. O modelo controlado
prova o contrato do pedido e a rejeição do candidato, não qualidade semântica
de modelo externo. O risco previamente registrado da posição da identificação
antes da segurança permanece para triagem do integrador; nenhum fluxo de
segurança foi alterado ou declarado validado aqui. Não se abre frente nova
nem se encerra a lista global de escritores por causa destes 31 casos.

## Passagem

**PASSOU COM RESSALVAS para esta correção local.** API própria congelada; a
regressão central de C2 e a nova A/B seguem o congelamento do integrador.
Nenhuma chamada real nova ou publicação foi liberada por este documento.

Artefatos novos: scripts `g02-identidade-wa-depois.config.mts/.test.mts`,
este relatório e pasta `outputs/ayla-g02-identidade-wa-depois-20261123/`.
Hashes, typecheck/lint/diff-check ficam em validacao.json. Nenhuma ficha PEND
foi alterada/baixada por esta subfrente; o integrador reconcilia G02/PEND-254.
