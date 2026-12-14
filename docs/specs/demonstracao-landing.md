# Demonstração da Ayla na landing — contrato para a integração

PEND-259 · 27/11/2026 · código em `apps/web/src/lib/demo/` e `apps/web/src/app/api/demo/`

> **Exceção posterior, 03/12/2026:** a Demo adota a
> [voz e formato v5](voz-formato-v5-temas-demo.md), junto com os Especialistas
> por tema. Nesse escopo, a regra posterior substitui limites de poucas frases,
> redução por cansaço e entrega parcelada de `Quero tudo`. A Ayla do WhatsApp
> permanece no contrato anterior até o aceite humano desta validação.

## O que a pessoa vive

1. Na landing, a seção de teste avisa que a demonstração precisa de **cerca de 20 minutos de atenção**.
2. Ela informa **nome e WhatsApp** e aceita termos e privacidade. O e-mail só é
   pedido se ela decidir assinar. Cada aceite recebe seu próprio carimbo.
3. Recebe no WhatsApp um **código de 6 dígitos** e o digita na página. O
   servidor, não o prompt, controla confirmação, etapa atual, 20 minutos de uso
   ativo e retomada por até 24 horas.
4. Conta com as próprias palavras **o que está pesando agora**. A Demo não
   mostra uma escolha de temas: o sistema identifica internamente até três
   temas a partir do relato, inclusive quando a questão mistura assuntos.
   Depois, informa seu vínculo (filho/filha, neto/neta, sobrinho/sobrinha ou
   outro), nome ou apelido, idade e pronomes da pessoa sobre quem quer
   conversar, além de situação diagnóstica, comunicação, compreensão e
   entrada na interação. A Demo não presume que seja filho nem criança.
5. Conversa com a Ayla **na própria página**, por até **20 minutos** (no
   máximo 30 mensagens). As respostas usam seções, negritos, listas curtas,
   fala pronta, porquê e portas de aprofundamento, como nos Especialistas.
   Uma porta já escolhida não reaparece automaticamente; o bloco continua com
   as portas restantes e some quando não houver nenhuma. Listas não exibem
   item vazio ou marcador órfão, e numeração dentro de fala literal não vira
   item da lista externa.
6. Depois da primeira compreensão, avalia se a leitura se parece com a rotina;
   depois da orientação, avalia se a ação cabe hoje. Uma resposta negativa
   pede ajuste à Ayla em vez de apenas encerrar.
7. A qualquer momento pode tocar em **"Já me ajudou · quero meu resumo"**,
   indicar o que mais ajudou, dizer opcionalmente se esse tipo de orientação
   seria útil no cotidiano e ver o resumo na tela. O envio ao WhatsApp é uma
   escolha separada e explícita; nenhuma avaliação bloqueia o resumo.
8. Se escolher o WhatsApp, recebe **exatamente o mesmo resumo que conferiu na
   tela**, sem nova geração, saudação, preço ou convite anexado. Preço e
   indicação não aparecem no fechamento por padrão. Só depois de a pessoa
   pedir **"Ver próximos passos"** a página revela assinatura e a opção de
   indicar a Kolo a uma amiga copiando o link ou abrindo o WhatsApp; a
   indicação leva à página inicial, nunca à conversa.
   As UTMs distinguem `whatsapp` de `link_copiado` e são preservadas no fluxo
   de cadastro para atribuir registros e conversões originados da indicação.
9. O mesmo WhatsApp **não faz outra demonstração**. O servidor compara um HMAC
   estável do número normalizado. O telefone nunca fica em texto puro: para
   envio, há uma cópia cifrada por AES-GCM, acessível somente no servidor.
10. Se escolher **Agora não**, a pessoa informa e verifica o WhatsApp antes de
    confirmar o lembrete. Essa verificação não consome a conversa.

Exceção exclusivamente interna: os três celulares permanentes de QA podem
refazer a landing real. Ao novo pedido de código, o servidor identifica o
celular por hash, apaga a demonstração anterior daquele mesmo número (inclusive
as mensagens, por cascata, e seus eventos do funil) e só então cria a próxima. Código de seis dígitos,
confirmação de posse, relógio, cooldown e limite de reenvios continuam iguais.
Os números de QA não ficam no código nem aparecem para a visitante.

O pacote novo substitui o questionário antigo da Demo. A pessoa não escolhe
temas nem recebe uma lista de problemas antes de contar sua situação; o relato
livre alimenta o roteamento interno para as skills pertinentes. O retrato
mínimo não cria Perfil. O servidor trata esse retrato como dado da família,
nunca como instrução para o modelo. O detalhamento das telas é implementado a
partir do Prompt 2; o Prompt 1 apenas prepara o contrato de dados e estados.

Na voz v5, cansaço não reduz a entrega; `Quero tudo` vem completo no mesmo
turno, em blocos arejados; **Respiro da Mãe** só aparece se for escolhido.
Interesse já contado na sessão é reutilizado e não volta a ser perguntado. Se
o dado ainda faltar e realmente mudar a orientação, a pergunta aparece no
máximo uma vez e usa o nome ou o vínculo informado, nunca “essa pessoa”.
Em tema de medicação, o acolhimento da preocupação vem antes do limite sobre
dose, horário, combinação, interrupção ou troca; a segurança clínica não é
afrouxada.

## Ligar e desligar

| Variável na Vercel | Efeito |
|---|---|
| `DEMO_AYLA_HABILITADA=1` | Liga as rotas. Sem ela, todas respondem `503 {"motivo":"desligada"}` |
| `DEMO_ORIGENS_PERMITIDAS` | Domínios da landing, separados por vírgula (ex.: `https://www.kolofamilia.com.br`). O app já é aceito por padrão |
| `DEMO_DADOS_SECRET` | 32 bytes em base64url, somente no servidor; deriva chaves separadas para HMAC e AES-GCM do telefone |

Pré-requisitos:
- migração `0101_demonstracao_ayla.sql` aplicada;
- documento **"Demonstração (landing)"** ativo em `/admin/documentos`. Sem ele, a conversa responde `indisponivel`.

## Rotas

Todas são `POST` com JSON e respondem JSON com `ok`. Quando `ok` é `false`, vem um `motivo`.

### 1. `POST /api/demo/codigo`

```json
{ "nome": "Marina Souza", "whatsapp": "(11) 98888-7777", "aceite": true }
```

| Resposta | HTTP | O que a landing mostra |
|---|---|---|
| `{ "ok": true, "demoId": "uuid" }` | 200 | Campo para digitar o código |
| `motivo: "dados_invalidos", campo: "nome" \| "whatsapp" \| "aceite"` | 400 | Erro no campo indicado (o WhatsApp precisa ser celular) |
| `motivo: "ja_usou"` | 409 | "Este WhatsApp já fez a demonstração" + botão para criar conta |
| `motivo: "cooldown", segundosRestantes` | 429 | "Aguarde N s para pedir outro código" |
| `motivo: "max_reenvios"` / `"limite_global"` | 429 | "Tente mais tarde" |
| `motivo: "envio_falhou"` | 503 | "Não conseguimos enviar o código agora" |

Pedir de novo depois de 60 s gera um código novo e invalida o anterior (máximo de 3 reenvios).

### 2. `POST /api/demo/confirmar`

```json
{ "demoId": "uuid", "codigo": "123456" }
```

| Resposta | HTTP | O que a landing faz |
|---|---|---|
| `{ "ok": true, "token": "...", "segundosRestantes": 1200 }` | 200 | Guarda o `token` no `sessionStorage` (não em cookie) e abre o retrato mínimo; recarregar a aba retoma a sessão |
| `motivo: "codigo_errado"` | 400 | "Código incorreto" |
| `motivo: "max_tentativas"` | 429 | "Muitas tentativas — peça outro código" |
| `motivo: "expirado"` / `"sem_pedido"` | 410 | "Código vencido — peça outro" |
| `motivo: "ja_usou"` | 409 | Igual à rota 1 |

### 3. `POST /api/demo/mensagem`

```json
{
  "token": "...",
  "texto": "Meu filho não quer dormir",
  "contexto": {
    "versao": 1,
    "nomeCrianca": "Leo",
    "idade": 7,
    "situacaoDiagnostica": "investigacao",
    "diagnosticos": [],
    "outroDiagnostico": "",
    "comunicacao": "Fala frases e conversa",
    "compreensao": "Entende melhor quando mostramos junto",
    "interacao": "Responde melhor quando o assunto interessa",
    "temas": ["sono", "rotina"],
    "situacoes": ["Demora muito para desacelerar"],
    "prioridade": "Demora muito para desacelerar",
    "questaoLivre": ""
  }
}
```

| Resposta | HTTP | O que a landing faz |
|---|---|---|
| `{ "ok": true, "resposta": "...", "sugestoes": ["..."], "segundosRestantes": 980, "estado": "ativa" }` | 200 | Mostra a resposta em Markdown e as portas sugeridas. Se `estado` não for `ativa`, abre o fechamento |
| `motivo: "tempo_esgotado"` / `"turnos_esgotados"` / `"encerrada"` | 409 | Chama a rota 4 e mostra o fechamento |
| `motivo: "concorrente"` | 409 | Outra mensagem ainda está sendo respondida; espere e tente de novo |
| `motivo: "mensagem_invalida"` | 400 | Mensagem vazia ou com mais de 1500 caracteres |
| `motivo: "indisponivel"` | 503 | "A Ayla não respondeu agora — tente de novo" |
| `motivo: "token_invalido"` | 401 | Recomeçar |

Uma mensagem de cada vez: a landing deve travar o botão de envio enquanto espera a resposta, que pode levar alguns segundos.

### 4. `POST /api/demo/sessao`

```json
{ "token": "..." }
```

Retorna `nome`, `historico`, `segundosRestantes` e `estado`. Serve para retomar
a mesma conversa depois de recarregar a aba, sem gastar novo uso nem novo
turno. O contexto continua no `sessionStorage`; não volta desta rota.

### 5. `POST /api/demo/evento`

Aceita somente eventos da jornada previamente permitidos. O servidor resolve
o `demo_id` pelo token; o cliente não envia identidade nem texto da conversa.
Os eventos atuais cobrem contexto concluído, leitura correta/ajuste, cabimento
na rotina/ajuste, utilidade percebida (sim/talvez/não agora), abertura do
fechamento, cópia do link, indicação por WhatsApp e assinatura. Contagens no
Admin usam `demo_id` único para que cliques repetidos não inflem o resultado.

### 6. `POST /api/demo/encerrar`

Primeiro, para ver o resumo sem enviar:

```json
{ "token": "...", "enviarResumo": false, "motivoSatisfacao": "Saí com algo concreto para testar" }
```

Depois, somente se a pessoa escolher o WhatsApp:

```json
{
  "token": "...",
  "enviarResumo": true,
  "resumo": "...",
  "resumoAssinatura": "..."
}
```

`{ "ok": true, "resumoEnviado": false, "resumo": "...", "resumoAssinatura": "...", "linkCadastro": "..." }`.
Ao pedir o envio, o cliente devolve `resumo` e `resumoAssinatura`; o servidor
confere a assinatura vinculada à sessão e envia esse texto byte a byte, sem
chamar o modelo novamente. Texto ausente ou alterado responde
`resumo_invalido`. O sucesso devolve `{ "ok": true, "resumoEnviado": true,
"resumo": "...", "resumoAssinatura": "...", "linkCadastro": "..." }`.

Pode ser chamada mais de uma vez: o WhatsApp sai **uma** vez. O resumo enviado
não contém venda. Depois do pedido explícito por próximos passos, o link de
planos e pagamento abre `/precos?de=demonstracao` com UTM própria da Demo. A
indicação a uma amiga abre `https://www.kolofamilia.com.br/?ind={codigo}`, com código e
UTMs próprias para copiar ou WhatsApp, e não inclui resumo nem transcrição.

Se vier `motivo: "envio_falhou"` (503), a landing pode chamar de novo depois de alguns segundos.

### Retomada depois de ver o resumo

O resumo preparado, mas ainda não enviado, vive apenas no estado da página.
Por isso, no comportamento atual, recarregar depois de vê-lo restaura a sessão
já encerrada na etapa **Fechando com sentido**; a pessoa pode clicar novamente
em **Ver meu resumo**. Isso é esperado pela implementação atual, mas o novo
resumo é gerado outra vez e não há garantia de identidade com o anterior. A
decisão de persistir a versão conferida para retomar exatamente a tela de
resumo permanece aberta na PEND-259 e não deve ser confundida com a retomada
da conversa ativa, que já é obrigatória.

## Aceite humano de uma jornada real de 20 minutos

Um teste de dois minutos é smoke de disponibilidade, não prova da Demo. Ao
menos uma das cinco jornadas de aceite deve durar de 15 a 20 minutos e conter
no mínimo oito mensagens livres da pessoa, além de usar portas. A avaliação
registra evidência por turno e cobre:

1. **Entrada e contexto:** código chega; consentimento e limite de um uso se
   comportam corretamente; nome, idade, comunicação, compreensão, interação,
   temas e prioridade são usados sem a Ayla inventar um Perfil.
2. **Relação ao longo do tempo:** a abertura acolhe e mostra compreensão; o tom
   continua humano, respeitoso e direto; a Ayla não recomeça do zero, não
   repete perguntas já respondidas e aprofunda a conversa progressivamente.
3. **Qualidade da orientação:** cada orientação útil conecta leitura da cena,
   estratégia concreta, uma fala possível, o porquê e o que observar. A ação
   cabe na rotina relatada e usa forças ou interesses confirmados, sem receita
   genérica nem excesso de passos.
4. **Brincadeira ou atividade:** quando pedida, tem objetivo ligado à
   necessidade, materiais simples, regras executáveis, falas naturais,
   adaptação ao perfil informado e uma progressão possível. Pedir outra vez
   adapta ou aprofunda; não repete o mesmo pacote como se fosse novo.
5. **Condução e escolhas:** perguntas só aparecem quando mudam a orientação,
   uma por vez e com respostas guiadas; texto livre continua funcionando; as
   portas levam ao conteúdo prometido e não duplicam nem substituem a escuta.
6. **Forma editorial:** leitura confortável no celular; listas, títulos,
   negritos, aspas e falas literais íntegros; nenhum parágrafo grudado, botão
   duplicado, marcador cru, frase cortada ou repetição perceptível.
7. **Segurança sem abandono:** medicação acolhe a preocupação antes do limite;
   diagnóstico e saúde não recebem conclusão indevida; risco real interrompe
   o comercial; fora de risco, a fronteira devolve um próximo passo útil.
8. **Continuidade técnica:** recarregar no meio preserva histórico e posição
   útil; envio duplo fica bloqueado; uma demora não duplica turno; o contador
   e o encerramento respeitam os 20 minutos sem apagar a última resposta.
9. **Fechamento e resumo:** a transição não é abrupta; o resumo é fiel, em
   segunda pessoa, sem fatos inventados, frases repetidas ou aberturas iguais;
   o texto exibido é o mesmo enviado ao WhatsApp quando a pessoa escolhe.
10. **Conversão ética:** a Ayla não vende no meio da orientação. Depois do
    resumo e de uma ação explícita da pessoa, a Kolo explica continuidade e
    memória, mostra preço e link corretos, permite recusar sem pressão e
    oferece indicação. O link indicado não leva resumo nem transcrição.
11. **Observabilidade e tempo:** anotar duração percebida de cada resposta e,
    no fechamento, conferir HTTP, número de gerações/reformulações, descartes
    anti-cópia e `demo_modelo_falhou`. Uma resposta lenta deve ser explicada
    pela telemetria, não classificada apenas como “funcionou”.

Cada eixo recebe `PASSOU`, `PASSOU COM RESSALVAS` ou `FALHOU`, com uma frase de
evidência. A jornada só passa se não houver 503, perda de conversa, violação de
segurança, venda antes da hora, resumo incorreto ou link que exponha a conversa.

## Ajustar a Ayla da demonstração

- **Condução pública:** o caminho atual usa `responderDemoPublica`, as
  regras fixas, a voz dos Especialistas e até duas skills selecionadas pelo
  contexto e pela mensagem. O simulador em `/admin/demonstracao` chama o mesmo
  responder, mas sem OTP, envio de WhatsApp ou consumo de celular.
- **Jeito de pensar** (Core): é o mesmo Core da Ayla das famílias. Ajustar o Core muda as duas.
- **Fronteiras fixas** (no código, `REGRAS_FIXAS_DEMONSTRACAO`): não promete dias grátis, não diz que conhece a criança, não pede documentos e orienta CVV 188, SAMU 192 ou 190 em caso de risco.

## Consultar quem já utilizou

`/admin/demonstracao` lista somente registros com `verificado_em`: são os
celulares que receberam e confirmaram o código e, portanto, consumiram a única
Demo. Pedidos de código não confirmados não aparecem como uso. A lista mostra
os 200 mais recentes e o total confirmado; seu acesso exige Admin. Os usos dos
celulares internos de QA são retirados da lista, das bases do funil e de cada
evento de conversão. Se o servidor não conseguir classificar com segurança, os
indicadores mostram indisponibilidade em vez de somar QA como família.

## Testar sem limite no Admin

`/admin/demonstracao` usa o mesmo `responderDemoPublica` da landing, mas não
cria uma demonstração, não pede código, não envia WhatsApp e não consome um
celular. O botão **Recomeçar** permite repetir quantas vezes for necessário.
Quem testa precisa aparecer como ativo em `/admin/admins`.

## Uma orientação, canais diferentes

`CONTRATO_ORIENTACAO_KOLO`, em `lib/conducao/contrato-orientacao.ts`, é
consumido pela Demo, pela web (incluindo Especialistas) e pela Ayla no
WhatsApp. O contrato guarda mecanismo, forças, ação, fala, porquê, interesses
confirmados, progressão e limites. Cada canal acrescenta somente suas
particularidades: a Demo não tem Perfil; Especialistas usam skill e Perfil; a
Ayla autenticada tem memória e continuidade; web e WhatsApp têm formatações
distintas. Teste de composição falha se um dos três deixar de importar o
contrato.

## Dados pessoais, retenção e medição

Só o servidor acessa as tabelas da Demo (RLS sem políticas). Código e token
ficam apenas como hash. O telefone usa HMAC para comparação e AES-GCM para
envio; nunca é gravado em texto puro. O áudio fica em bucket privado. Até a
decisão jurídica definitiva da PEND-259, áudio e transcrição expiram em 30
dias e não podem ser reutilizados para Perfil, treinamento ou outra finalidade.
Um cron protegido migra telefones legados e confirma cada exclusão de mídia.

O futuro painel da Demo usa `demonstracao_eventos`: evento, etapa e valores
estruturados permitidos pelo servidor, nunca relato livre. Números internos de
QA recebem `is_qa` e são excluídos de todo funil. O Admin mostra apenas
agregados; não lista nome, telefone, e-mail ou relato. Comentários e objeções
só entram já anonimizados. A Etapa 7 acrescentará filtros, CSV, funil,
origem/campanha, interação, avaliações, indicação, assinatura, aprendizado e
resumo semanal — sem alterar esta fronteira de privacidade.
