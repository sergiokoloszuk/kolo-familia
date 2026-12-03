# Demonstração da Ayla na landing — contrato para a integração

PEND-259 · 27/11/2026 · código em `apps/web/src/lib/demo/` e `apps/web/src/app/api/demo/`

> **Exceção posterior, 03/12/2026:** a Demo adota a
> [voz e formato v5](voz-formato-v5-temas-demo.md), junto com os Especialistas
> por tema. Nesse escopo, a regra posterior substitui limites de poucas frases,
> redução por cansaço e entrega parcelada de `Quero tudo`. A Ayla do WhatsApp
> permanece no contrato anterior até o aceite humano desta validação.

## O que a pessoa vive

1. Na landing, a seção de teste avisa que a demonstração precisa de **cerca de 20 minutos de atenção**.
2. Ela informa **nome, e-mail e WhatsApp** e aceita os termos.
3. Recebe no WhatsApp um **código de 6 dígitos** e o digita na página.
4. Preenche um retrato mínimo em três passos: temas; nome/idade, situação
   diagnóstica, comunicação, compreensão e entrada na interação; situações
   comuns e prioridade. Pode combinar até três temas ou escolher que não sabe.
5. Conversa com a Ayla **na própria página**, por até **20 minutos** (no
   máximo 30 mensagens). As respostas usam seções, negritos, listas curtas,
   fala pronta, porquê e portas de aprofundamento, como nos Especialistas.
6. Depois da primeira compreensão, avalia se a leitura se parece com a rotina;
   depois da orientação, avalia se a ação cabe hoje. Uma resposta negativa
   pede ajuste à Ayla em vez de apenas encerrar.
7. A qualquer momento pode tocar em **"Já me ajudou · quero meu resumo"**,
   indicar o que mais ajudou, dizer opcionalmente se esse tipo de orientação
   seria útil no cotidiano e ver o resumo na tela. O envio ao WhatsApp é uma
   escolha separada e explícita; nenhuma avaliação bloqueia o resumo.
8. Se escolher o WhatsApp, recebe o resumo com um convite sem urgência para
   conhecer a Kolo. Pode também indicar a Kolo a uma amiga copiando o link ou
   abrindo o WhatsApp; a indicação leva à página inicial, nunca à conversa.
   As UTMs distinguem `whatsapp` de `link_copiado` e são preservadas no fluxo
   de cadastro para atribuir registros e conversões originados da indicação.
9. O mesmo WhatsApp **não faz outra demonstração**. O número é comparado
   sem o país e sem o 9º dígito, então `+55 11 98888-7777` e
   `11 8888-7777` são o mesmo número.

Exceção exclusivamente interna: os três celulares permanentes de QA podem
refazer a landing real. Ao novo pedido de código, o servidor identifica o
celular por hash, apaga a demonstração anterior daquele mesmo número (inclusive
as mensagens, por cascata, e seus eventos do funil) e só então cria a próxima. Código de seis dígitos,
confirmação de posse, relógio, cooldown e limite de reenvios continuam iguais.
Os números de QA não ficam no código nem aparecem para a visitante.

O retrato mínimo não cria Perfil. Ele fica no `sessionStorage` do navegador e
é reenviado como contexto a cada turno; a tabela de mensagens recebe apenas a
mensagem inicial escolhida e os turnos da conversa. O servidor trata esse
retrato como dado da família, nunca como instrução para o modelo.

## Ligar e desligar

| Variável na Vercel | Efeito |
|---|---|
| `DEMO_AYLA_HABILITADA=1` | Liga as rotas. Sem ela, todas respondem `503 {"motivo":"desligada"}` |
| `DEMO_ORIGENS_PERMITIDAS` | Domínios da landing, separados por vírgula (ex.: `https://www.kolofamilia.com.br`). O app já é aceito por padrão |

Pré-requisitos:
- migração `0101_demonstracao_ayla.sql` aplicada;
- documento **"Demonstração (landing)"** ativo em `/admin/documentos`. Sem ele, a conversa responde `indisponivel`.

## Rotas

Todas são `POST` com JSON e respondem JSON com `ok`. Quando `ok` é `false`, vem um `motivo`.

### 1. `POST /api/demo/codigo`

```json
{ "nome": "Marina Souza", "email": "marina@exemplo.com", "whatsapp": "(11) 98888-7777", "aceite": true }
```

| Resposta | HTTP | O que a landing mostra |
|---|---|---|
| `{ "ok": true, "demoId": "uuid" }` | 200 | Campo para digitar o código |
| `motivo: "dados_invalidos", campo: "nome" \| "email" \| "whatsapp" \| "aceite"` | 400 | Erro no campo indicado (o WhatsApp precisa ser celular) |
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
{ "token": "...", "enviarResumo": true }
```

`{ "ok": true, "resumoEnviado": false, "resumo": "...", "linkCadastro": "..." }`
ou `{ "ok": true, "resumoEnviado": true, "linkCadastro": "..." }`.

Pode ser chamada mais de uma vez: o WhatsApp sai **uma** vez. O link de planos
e pagamento abre `/precos?de=demonstracao` com UTM própria da Demo. A indicação
a uma amiga abre `https://www.kolofamilia.com.br/`, com UTMs próprias para
copiar ou WhatsApp, e não inclui o resumo nem a transcrição.

Se vier `motivo: "envio_falhou"` (503), a landing pode chamar de novo depois de alguns segundos.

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

## Dados pessoais

Nome, e-mail, telefone e conversa ficam em `demonstracoes_ayla` e
`demonstracao_mensagens`. Só o servidor acessa essas tabelas (RLS sem
políticas). O código e o token ficam guardados apenas como hash. O retrato
estruturado da criança não é persistido nessas tabelas nesta versão. O prazo
de retenção e a exclusão de identidade e transcrição ainda precisam ser
decididos e revisados juridicamente (PEND-259); a existência da Demo em
produção não resolve essa lacuna.
