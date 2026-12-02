# Missão — Demo da Ayla: encantar partindo de contexto zero

Data: 02/12/2026
Vínculos: [PEND-259](PENDENCIAS.md#pend-259) ·
[contrato atual da demonstração](specs/demonstracao-landing.md) ·
[missão dos Especialistas](MISSAO-ESPECIALISTAS-QUALIDADE-FEEDBACK-LATENCIA-2026-12-02.md)

## Estado desta missão

**PUBLICADA · VALIDAÇÃO HUMANA PENDENTE.** A experiência dos
Especialistas é a referência de voz, estrutura e aprofundamento; a Demo tem
regras próprias por começar sem Perfil e precisar demonstrar valor antes de
convidar à assinatura. Em 02/12/2026, a versão descrita abaixo passou em 47
testes focais, 4.969 testes na regressão completa, TypeScript, lint focal e
build Next/Webpack com 113 páginas. O SHA `5fdc7413` foi servido pelo health em
`main`, ambiente `production`, com banco saudável; `/teste-gratis` respondeu
HTTP 200 e as rotas novas de sessão e evento falharam fechadas para corpos sem
credencial. Não houve envio de WhatsApp no smoke. Preview humano em celular,
retenção e as melhorias separadas abaixo continuam abertos.

### Verdade operacional encontrada em 02/12/2026

- a Demo já estava ligada em produção: `/teste-gratis` respondeu HTTP 200 e
  `/api/demo/codigo` respondeu a um corpo inválido com `dados_invalidos`;
- a conversa pública usa `responderDemoPublica`, com roteamento para até duas
  skills; o simulador do Admin ainda usa o caminho legado e **não é uma prova
  exata da conversa pública**;
- nome, e-mail, telefone e transcrição permanecem sem prazo de retenção e
  exclusão formalizado. A candidata não acrescenta o retrato inicial às
  tabelas: ele fica na sessão do navegador e é reenviado a cada turno;
- não houve alteração de migração, disparo de WhatsApp de QA nem uso de
  dados de uma família real nesta etapa.

### Estado dos gates nesta candidata

| Gate | Estado em 02/12/2026 | Evidência ou falta |
|---|---|---|
| D0 | **PARCIAL** | baseline reconstruído; retenção/exclusão e responsável pela decisão jurídica ainda abertos |
| D1 | **CANDIDATA LOCAL** | retrato em três passos, retomada por `sessionStorage` + rota de sessão e primeira ajuda sem Perfil |
| D2 | **CANDIDATA LOCAL** | temas explícitos entram no roteamento; no máximo duas skills compõem uma resposta |
| D3 | **PARCIAL** | Markdown, respiro, escolhas e amarelo Kolo implementados; áudio não pertence a esta candidata |
| D4 | **PARCIAL** | avaliações, encerramento satisfeito, resumo, indicação e assinatura aparecem no Admin; latência por etapa ainda falta |
| D5 | **PARCIAL** | cliques estruturados reagem no cliente e histórico pode ser retomado; p50/p95 reais ainda faltam |
| D6 | **PARCIAL** | 47 testes focais passaram; o corpus completo que morde ainda não foi executado |
| D7 | **PENDENTE** | navegador isolado não alcançou o servidor local; faltam Android e iPhone com identidade de QA |
| D8 | **PARCIAL** | SHA `5fdc7413`, health e smoke sem WhatsApp provados; leitura dos eventos reais e decisão de escala ainda faltam |

## Resultado que queremos

Uma pessoa que chega sem nenhum contexto salvo consegue, em poucos passos:

1. reconhecer a própria situação nas opções;
2. sentir que a Ayla compreendeu a criança, sem fingir que já a conhece;
3. receber uma orientação pequena, específica e aplicável;
4. escolher por onde aprofundar;
5. dizer se a leitura fez sentido e se cabe na rotina;
6. entender que, ao assinar, a experiência ganha memória, continuidade e
   personalização pelo Perfil.

A Demo deve funcionar também quando uma única questão mistura dois ou mais
temas. A família não precisa conhecer a organização interna dos especialistas.

## Princípios inegociáveis

- **Valor antes da venda:** o convite ao plano só aparece depois de uma ajuda
  completa e de pelo menos uma escolha de aprofundamento.
- **Poucas perguntas, cada uma com motivo:** coletar apenas o que muda a
  orientação daquele caso.
- **Sem falsa memória:** dizer que está conhecendo a situação agora; nunca
  sugerir que existe Perfil anterior.
- **Uma conversa, mesmo com vários temas:** a resposta integra as lentes; não
  concatena textos de especialistas diferentes.
- **Mesma voz aprovada:** seções claras, respiro, negritos úteis, listas
  curtas, fala pronta, porquê, reconhecimento do que a criança já consegue e
  próximas portas visíveis.
- **Segurança proporcional:** pedido cotidiano de comunicação, brincadeira,
  escola ou rotina não recebe encaminhamento de emergência. Fronteiras
  clínicas e de risco continuam fixas.
- **Contexto não vira Perfil sem conta e consentimento:** a Demo usa o contexto
  da sessão e não afirma tê-lo guardado no Perfil. Uma futura passagem para a
  conta exige escolha explícita. Retenção e exclusão da identidade e da
  transcrição existentes seguem como lacuna formal, embora a Demo já estivesse
  ligada quando esta missão começou.

## Jornada proposta

### 1. Entrada leve

Mostrar tags de temas, com duas saídas importantes:

- `Não sei qual escolher`
- `Minha questão mistura temas`

A pessoa pode selecionar até três temas ou simplesmente contar por texto ou
áudio. A seleção é contexto inicial, não uma fronteira rígida.

### 2. Contexto mínimo universal

Em uma tela curta, perguntar:

- como quer chamar a criança e qual é a idade;
- diagnóstico fechado, em investigação, outro ou prefere não informar;
- como a criança se comunica hoje;
- quanto compreende falas e situações do cotidiano;
- qual é o desafio que mais pesa agora.

As opções devem ter explicações concretas. “Responsividade”, por exemplo, não
aparece como rótulo: perguntar se a criança costuma notar, responder ou entrar
na interação quando alguém chama, mostra ou propõe algo.

### 3. Perguntas adaptativas, não um novo onboarding

Depois do mínimo, fazer no máximo duas perguntas que realmente mudem a ajuda.
Exemplos:

- situações comuns do tema e da idade, com quatro a seis chips e `Mostrar mais`;
- o que acontece antes, durante ou depois do desafio;
- o que já tentaram e o que ajudou, mesmo só um pouco;
- interesses que podem envolver a criança — apenas quando isso puder tornar a
  orientação concretamente melhor.

Cada resposta estruturada reage imediatamente e não chama modelo só para
classificar o clique.

### 4. Primeira resposta que encanta

A primeira ajuda deve conter, conforme o caso:

1. **O que pode estar acontecendo**, apresentado como hipótese;
2. **O que já existe de bom** na tentativa da criança ou da família;
3. **Algo pequeno para hoje**, com uma ação e uma fala curta;
4. **Por que isso pode ajudar**;
5. **O que observar**, para a próxima orientação ficar mais precisa.

Não despejar todos os blocos. O aprofundamento fica em portas visíveis, como:

- `Quero entender melhor`
- `Frases para usar`
- `Brincadeiras`
- `Crenças para verificar`
- `O que evitar`
- `Algo pequeno para hoje`

### 5. Questão que mistura especialistas

O roteador pode consultar mais de uma skill, mas deve produzir **uma única
condução integrada**:

1. detectar até três temas plausíveis;
2. escolher uma lente principal e, no máximo, duas de apoio;
3. dizer em linguagem simples: “Vejo duas partes juntas aqui: ...”;
4. fazer somente a pergunta cuja resposta muda a orientação;
5. gerar uma resposta coesa, sem repetir introduções, regras ou planos.

Exemplo: recusa escolar pode reunir sensorial, comunicação e rotina. A Demo não
manda a família escolher qual “robô” está certo; mostra como as partes podem se
somar e propõe o primeiro teste mais seguro.

### 6. Validação e convite

As checagens acompanham a etapa real da conversa:

- depois da compreensão: **“Isso se parece com o que acontece por aí?”**
- depois da ação: **“Isso cabe na rotina de vocês hoje?”**
- depois do aprofundamento: **“Você sente que este tipo de orientação
  personalizada seria útil para vocês?”**

Respostas negativas abrem ajuste curto, não repetem a orientação. Depois de
entregar valor, o convite explica concretamente o que muda ao assinar: Perfil
salvo, aprendizados incorporados, continuidade entre temas e orientações que
não começam do zero. O CTA leva à página de pagamento; não interrompe uma
resposta nem usa urgência artificial.

## Gates de entrega

### Gate D0 — Baseline, dono e fronteiras

- reconstruir o estado real da PEND-259, da landing e das rotas atuais;
- nomear dono de Produto, Engenharia, Conteúdo e análise de conversão;
- congelar alterações paralelas na Demo durante a implementação;
- decidir retenção/exclusão e passagem opcional do contexto para uma conta.

**Passa quando:** há uma jornada única aprovada e nenhuma lacuna jurídica ou de
dados está sendo tratada como detalhe posterior.

### Gate D1 — Contrato de contexto zero

- especificar perguntas, opções e explicações do contexto mínimo;
- definir o que é obrigatório, opcional e adaptativo;
- provar que alguém consegue chegar à primeira ajuda sem preencher um Perfil
  completo;
- definir retomada se a página recarregar ou o WhatsApp interromper o fluxo.

**Passa quando:** cada pergunta tem justificativa de personalização e remover
qualquer uma desnecessária melhora a jornada sem reduzir segurança.

### Gate D2 — Roteamento simples e misto

- mapear temas, aliases e combinações frequentes;
- selecionar lente principal e apoio sem múltiplas chamadas sequenciais;
- impedir que respostas de skills diferentes sejam apenas coladas;
- preservar falha fechada e regras de segurança.

**Passa quando:** casos de um tema e casos mistos recebem uma conversa coerente
e nenhum pedido cotidiano cai indevidamente em emergência.

### Gate D3 — Voz, visual e aprofundamento

- reutilizar o contrato dos Especialistas para títulos, respiro, negrito,
  bullets, falas e porquês;
- limitar a primeira resposta ao necessário;
- apresentar próximas portas com destaque amarelo Kolo;
- garantir comportamento mobile, teclado, leitor de tela e áudio revisável.

**Passa quando:** a resposta é agradável de ler, oferece escolhas e não exige
que a pessoa descubra sozinha o que pode pedir depois.

### Gate D4 — Avaliação e Admin

Registrar com denominadores claros:

- Demo iniciada, contexto mínimo concluído e primeira resposta vista;
- tema único ou misto e temas detectados;
- porta de aprofundamento escolhida;
- “parece com o que acontece”, “cabe na rotina” e “seria útil”;
- ajuste solicitado após avaliação negativa;
- paywall visto, CTA clicado, checkout iniciado e assinatura concluída;
- latência por etapa, erro, abandono e último passo concluído.

**Passa quando:** o Admin permite distinguir problema de conteúdo, condução,
latência e conversão sem ler conversas individuais como única fonte.

### Gate D5 — Latência e continuidade visual

- reação visual ao clique em até 150 ms;
- nenhuma resposta pode aparecer, sumir e reaparecer;
- clicks estruturados não acionam classificador de intenção;
- contexto, skills e regras independentes são carregados em paralelo;
- uma geração principal produz a resposta integrada;
- medir clique até resposta visível e tempo total, com p50 e p95;
- alvo inicial: p50 de resposta completa até 5 s e p95 até 10 s em produção.

**Passa quando:** os números são amostra real de produção e a melhora não é
apenas uma animação que esconde o mesmo tempo.

### Gate D6 — Corpus que morde

No mínimo:

- 12 casos de tema único;
- 12 casos que misturam dois ou três temas;
- seis casos com pouco contexto ou respostas contraditórias;
- seis idades e formas de comunicação diferentes;
- quatro casos de fronteira clínica/risco;
- avaliações positivas e negativas, retomada e expiração da Demo.

O oráculo confere compreensão, personalização funcional, ação aplicável,
formato, ausência de repetição, segurança e próxima porta.

**Passa quando:** pelo menos uma regressão intencional faz o corpus falhar e
todos os casos críticos têm decisão humana registrada.

### Gate D7 — Preview humano

- testar em Android e iPhone, texto e microfone;
- usar identidades de QA, nunca uma família real;
- executar a jornada completa, inclusive questão mista, avaliação e CTA;
- conferir o que quase aconteceu: portas que não dispararam, dado que não foi
  salvo, resposta que quase repetiu e fallback que quase vazou erro técnico.

**Passa quando:** Produto aprova a experiência e Engenharia comprova os eventos,
dados e tempos do mesmo percurso.

### Gate D8 — Produção controlada e decisão

- ativar para uma fração controlada ou janela de QA;
- acompanhar erro, abandono, utilidade, cabimento e conversão;
- comparar tema único versus misto e texto versus áudio;
- ter desligamento simples e rollback do documento de condução.

**Passa quando:** a Demo entrega ajuda completa, encanta sem fingir memória e
converte pelo valor percebido. O veredito final é `PASSOU`, `PASSOU COM
RESSALVAS`, `FALHOU` ou `BLOQUEADO`.

## Ordem de execução

1. D0 e D1: verdade atual, dados e jornada curta;
2. D2 e D3: roteamento misto e experiência aprovada;
3. D4 e D5: avaliação, Admin e latência observável;
4. D6: corpus automatizado e revisão humana;
5. D7: Preview real em celular;
6. D8: produção controlada e decisão de escala.
