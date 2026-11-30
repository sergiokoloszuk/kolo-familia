# Bancada integrada V4 — preparação offline

Estado: **PASSOU COM RESSALVAS, somente preparação estrutural offline.** Nenhuma chamada de modelo, envfile real, produção ou publicação. A orientação mais recente mantém a execução real retida até as três provas de engenharia e os checks centrais.

## Pacotes e corpus

Dois braços: Core v3 versus Core v4, sobre o **mesmo futuro código funcional V4 congelado**, com FORMATO_WHATSAPP candidato e blocoDaLacuna candidato em ambos. Os hooks antigos são reutilizados pelo seu argumento contratual `v3`; não há alteração desses arquivos nem dos módulos funcionais de formato/lacuna. Se qualquer outra condição mudar, a comparação deixa de isolar a alteração de Core e precisa ser relatada.

`corpus.json`: quinze turnos, nove continuações por braço. Os dez casos da agrupada anterior foram comparados integralmente por deepEqual, incluindo falas maternas, critérios e prefixos. A nova conversa Lili tem cinco turnos fixos: cansaço ao desligar TV; dois avisos/Lili/colo/padrão; pedido explícito de aventura completa; reflexão própria da mãe/intenção/guardar; retorno narrativo de dois dias, tentativa sem adesão, mãe mais calma e colo aceito. O pedido de história não depende de uma oferta presumida no turno anterior. Nenhum clique/menu/aceite de ferramenta foi inventado.

Sofia tem idade **declarada** de cinco anos com precisão aproximada, origem/data explícitas e `data_nascimento:null`. O leitor comum real confirma que não há anos calculados de DOB. O Perfil começa sem interesses; Lili só chega no relato do turno2 e continua no histórico, sem writer. A responsável fictícia foi semeada somente em `family_profiles` do banco em memória, porque o gerador existente não cria essa linha. Não há novo armazenamento. O leitor de idade/referências não foi manipulado para converter a declaração em idade exata ou liberar materiais restritos por idade. Isso deve ser considerado na análise das fontes realmente recuperadas.

## Provas executadas

- `prova-offline-r2.json`: dois braços de quinze turnos, **sessenta pedidos controlados** ao todo, nove continuações efetivas por braço; rede/modelo real zero, envfile zero. Produtor/classificador/recuperador e montagem de pedidos são os reais; o provider é um duplo local com texto marcador, sem valor como resposta à família.
- Pedidos integrais e corpos originais estão em `offline-v3-r2/simulacoes.json` e `offline-v4-r2/simulacoes.json`. A prova verifica uma ocorrência do Core e do formato, até um bloco de lacuna, e o histórico recebido exatamente igual à concatenação das respostas anteriores. Nonces de acesso são exclusivamente sintéticos e não são normalizados nos pedidos.
- O mesmo wrapper recusou host diferente e método GET antes do provider, em `offline-guardas-r2/`. Release com `execucaoAutorizada:false` foi rejeitado. A função usada pelo runner comprovou teto global75, até quatro produtores e um decisor por turno. O teto é limite operacional; um caminho que ultrapasse esse orçamento para antes de nova chamada e deixa parcial explícito.
- `syntax-checks.json`: seis scripts com `node --check`, exit0. Não houve npm/pnpm/instalação.
- A primeira tentativa `r0` parou após os dez casos anteriores por linha ausente na fixture nova de responsável. Foi preservada e corrigida somente na fixture. `r1` passou; `r2` acrescenta as contraprovas dos guardas. Houve warning local de log sem configuração Supabase na resposta controlada incompleta de brincadeira; sem segredo de banco e sem request externo. Não foi suprimido nem classificado como falha do modelo.

Esses resultados **não** são regressão ampla, baseline de latência, revisão de qualidade, prova de memória persistida ou aprovação de G03/G08. Os textos marcadores não recebem notas dos cinco atributos. A revisão semântica futura deverá ler respostas completas, regenerações/PISO, pedidos/fontes e carga real da conversa.

## Preflight posterior e liberação central

`preparacao-offline-r2.json` guarda hashes observados, não um freeze. O código ainda estava em trabalho central: o hash observado `acfb82b5226629390fe3d7a189c15addf00b67c2e712ec254894d8d38464d0b9` **não está liberado**. Não usar este valor como aprovação dos checks.

Após o freeze real, gerar novo arquivo, preservando r0/r1/r2:

```powershell
node scripts/bancada/ayla-referencias/g03-integrada-v4-preparar.mjs --saida=preparacao-pos-freeze.json
node scripts/bancada/ayla-referencias/g03-integrada-v4-provar-offline.mjs --sufixo=pos-freeze
```

O arquivo `release-MODELO-preparacao-offline-r2.json` é somente esquema, tem autorização **false** e não permite execução. Root precisa criar outro release com manifesto exato de fontes, hashes de Core/corpus/fixtures/scripts/dependências/editorial/hooks, configuração de modelo e evidências reais de regressão/types/lint/build mais memória WA no turno seguinte, guardas clínico versus normal e fontes antigas reprovadas. O runner recusa divergências antes do provider.

Se liberado depois dessa etapa, comandos previstos **não executados**:

```powershell
node --use-system-ca --experimental-transform-types --env-file="C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs --executar --braco=v3 --liberacao=CAMINHO_DO_RELEASE_ROOT.json
node --use-system-ca --experimental-transform-types --env-file="C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs --executar --braco=v4 --liberacao=CAMINHO_DO_RELEASE_ROOT.json
```

Executar braços sequencialmente. Meta saudável30 requests por braço; máximo75 por braço/150 total, incluindo retries. O segundo exige o primeiro completo e condições comuns iguais. Diretórios de qualquer tentativa existente são recusados; não haverá reprise ou gasto adicional automático para corrigir resultado parcial.

Antes de importar o app, o runner retira variáveis de outras integrações. Rede real só admite POST no endpoint exato `https://api.openai.com/v1/chat/completions`, sem seguir redirect; nenhum header/chave é arquivado. Preserva body original, pedido, resposta HTTP integral ou redigida explicitamente se contivesse a chave, hashes, tempo, status, tokens HTTP, decisão, métricas, fontes/revisões e cada resposta. O banco é sempre o harness em memória; Perfil/identidade são comparados antes/depois e envios devem permanecer zero. Snapshot editorial e piloto são os já existentes, sem segunda biblioteca ou fonte nova.

Responsável por execução real, integração e publicação: root. Esta preparação não concede nenhuma dessas autorizações.
