# SPEC CRÍTICA — nova home e demonstração pública da Ayla

Estado: **IDENTIDADE IMPLEMENTADA LOCALMENTE · FLAG DESLIGADA · NÃO PUBLICAR**  
Data: **20/11/2026 (BRT)**  
Baseline: [nova-home-demonstracao-baseline-2026-11-20.md](../analises/nova-home-demonstracao-baseline-2026-11-20.md)  
Integração futura: [mapa-integracao-nova-home-ayla-2026-11-20.md](../analises/mapa-integracao-nova-home-ayla-2026-11-20.md)

## Nível

**CRÍTICA.** A entrega futura combina dado comportamental de criança, IA
decidindo o que dizer, canal público novo, WhatsApp, e-mail, identidade,
conversão comercial e persistência de resumo.

Karina autorizou em 20/11/2026 a implementação local da identidade da
degustação conforme a regra de consumo aprovada. Isso cobre código e migração
revisável atrás de flag desligada; não autoriza aplicar migração, configurar
segredo/provedor, enviar mensagem real, ativar flag, fazer deploy, trocar
domínio ou publicar. A demonstração continua sem criar conta.

## P1 · Problema e dono

**Pessoa principal:** mãe, pai ou responsável que enfrenta uma situação
concreta e ainda não conhece a Kolo.

**Problema:** a home atual descreve o produto, mas exige que a pessoa confie
antes de experimentar a forma de pensar da Ayla.

**Frase que deve desaparecer:** “Ainda não entendi como a Kolo me ajudaria no
meu problema de hoje.”

**Promessa:** uma conversa gratuita de até 20 minutos sobre um desafio, com
perguntas pertinentes, uma compreensão apresentada como hipótese, uma ação
possível e um resumo.

## P2 · Descoberta

- CTA principal visível no primeiro viewport;
- linguagem principal: “conversar com a Ayla”, nunca “especialista humano”;
- escolha de um assunto principal antes do relato livre, para ajudar a pessoa a
  organizar o foco da conversa;
- a pessoa não precisa classificar se quer orientação, brincadeira, história ou
  compreensão: a Ayla identifica o que pode ajudar a partir da conversa;
- o assunto orienta a abertura, mas não impede a Ayla de reconhecer temas
  combinados durante a conversa;
- a home apresenta a proposta com pouco texto; a demonstração revela a
  experiência pelo uso, sem explicar previamente o passo a passo;
- profissionais não passam pelo funil familiar; terão landing e oferta próprias.

**Prova pendente:** corpus de entradas diretas, indiretas, combinadas, crise,
diagnóstico e pedidos fora de escopo.

## P3 · Conversa mínima e dados

Antes da conversa real, pedir apenas:

- assunto principal;
- desafio inicial;
- nome informado pela pessoa responsável, sem verificação de identidade;
- e-mail informado para o resumo, com validação de formato, mas sem código ou
  confirmação de posse;
- WhatsApp para confirmar identidade e uso único.

Na conversa, não pedir nome da criança por padrão. Buscar somente o que falta:
idade/faixa etária, forma de comunicação, situação concreta, contexto,
gatilhos possíveis, reação, tentativas e o que ajuda ou piora.

Contrato inicial:

- no máximo duas perguntas curtas por resposta;
- primeiro valor em até três turnos;
- uma hipótese nunca vira fato;
- uma orientação por vez, com título, respiro e bullets quando ajudarem;
- sempre confirmar viabilidade antes do fechamento;
- não perguntar novamente o que a pessoa já respondeu.

## P4 · Jornada e canais

Estados previstos:

1. `iniciada` — desafio informado;
2. `dados_informados` — nome e e-mail declarados; WhatsApp ainda não provado;
3. `codigo_solicitado`;
4. `verificada` — posse do WhatsApp confirmada por código;
5. `preparada` — viu o aviso de tempo, ainda não consumiu a conversa;
6. `em_conversa` — relógio iniciado;
7. `fechando` — resumo e viabilidade;
8. `concluida`;
9. `falhou_tecnicamente` — não consome o uso quando não houve valor mínimo;
10. `abandonada` — pode retomar a mesma sessão somente pelo tempo restante;
11. `consumida` — número já concluiu uma demonstração.

WhatsApp envia o código e, ao final, o resumo da conversa. O e-mail recebe uma
cópia. Contato comercial exige consentimento separado, opcional, desmarcado e
revogável; recusá-lo não impede a demonstração.

## P5 · Identidade, alvo e permissão

- uso único conferido somente após provar a posse do número;
- nome e e-mail não concedem acesso, não substituem o OTP e não são tratados
  como identidade confirmada;
- depois de uma demonstração concluída, o mesmo número verificado não recebe
  outra demonstração pública, mesmo que troque e-mail, nome, navegador ou
  dispositivo;
- simulações administrativas autenticadas não consomem nem consultam a cota
  pública: Karina pode repetir casos quantas vezes precisar no Laboratório da
  Ayla, com identidade de QA e auditoria separadas;
- a resposta pública não pode revelar que um telefone pertence a uma conta;
- a demonstração não cria `family_account`, trial, membro ou perfil;
- informações da conversa não entram no Kolo Vivo;
- se a pessoa se tornar assinante, qualquer transferência de resumo ou contexto
  exige confirmação explícita;
- a demonstração fala de uma pessoa acompanhada por vez; ambiguidade é
  perguntada, nunca inferida.

## P6 · Continuidade

Na demonstração:

- o resumo aparece na própria tela;
- WhatsApp e e-mail são entregas adicionais, não a única cópia;
- falha de e-mail mantém o resumo disponível;
- a regra de retomada precisa preservar tempo restante sem permitir uso
  ilimitado: código, confirmação e preparação não consomem; a primeira resposta
  útil entregue consome; falha anterior não consome; depois disso somente a
  mesma sessão retoma o relógio já iniciado;
- nenhum lembrete nasce da sessão;
- “assinar” inicia outro fluxo, sem criar trial automático.

Na experiência assinada, resumo, combinados, histórico, recursos e retorno
pertencem ao mapa de integração futuro — não a uma tabela paralela inventada
para a landing.

## P7 · Quando dá errado e como sabemos

Casos mínimos:

- WhatsApp inválido, duplicado, código expirado, tentativas e reenvios;
- provedor recusou o código;
- duplo clique e concorrência;
- pessoa já usou a demonstração;
- modelo ou streaming falhou antes/depois do valor mínimo;
- recarga, fechar aba e voltar;
- e-mail recusado ou aceito sem prova de entrega;
- risco, crise, violência ou pedido de diagnóstico;
- pessoa pede para apagar, parar ou não receber mensagens;
- CTA de assinatura falha.

Funil mínimo:

`landing_view → demo_cta → desafio_informado → dados_informados →
otp_solicitado → otp_verificado → demo_iniciada → primeiro_valor →
demo_concluida → resumo_exibido → resumo_email_aceito → avaliacao →
checkout_visto → checkout_iniciado → assinatura_ativa`

Cada evento precisa de definição. SMTP aceito não significa e-mail entregue.

## P8 · Prova e entrega

Ordem obrigatória:

1. protótipo visual local e inerte;
2. aprovação de copy, hierarquia e jornada por Karina;
3. corpus e contrato da conversa;
4. arquitetura de identidade, retenção, uso único e falhas;
5. implementação atrás de flag e rota `noindex`;
6. testes unitários, integração, concorrência, segurança e regressão;
7. QA mobile e acessibilidade;
8. QA interno com provedores permitidos e dados fictícios;
9. aprovação expressa de Karina;
10. somente então plano de domínio, analytics, SEO, redirects e rollback.

Base44 continua sendo a home enquanto não houver autorização explícita para a
troca. Build, preview ou deploy de branch não autorizam DNS nem produção.

## Copy aprovada para o hero do protótipo

**Selo:** Para famílias atípicas.

**Título:** Menos dúvidas. Mais direção.

**Complemento:** Diga qual é o desafio que você gostaria de trabalhar hoje. A
Kolo transforma o que você compartilha sobre o seu filho em orientações
personalizadas para o seu dia a dia.

**CTA:** Testar grátis por até 20 min.

**Microcopy:** Sem cartão · uma conversa por WhatsApp confirmado · resumo no
WhatsApp e por e-mail.

## Direção visual e de leitura

- fotografia original de mãe, menino e globo ocupando o hero;
- referência visual da home anterior: roxo profundo, lilás claro, amarelo,
  cartões organizados, imagens de cotidiano e títulos editoriais;
- pouco texto, uma ideia por bloco, títulos curtos e cartões com no máximo uma
  linha de explicação sempre que possível;
- o exemplo de conversa é a principal exceção, porque precisa demonstrar como
  a Ayla investiga e orienta.

A landing não explica o passo a passo da conversa. A demonstração é a prova da
experiência: a pessoa escolhe o foco, entra na simulação e entende usando.

Próximo ao fim da página, um bloco breve apresenta o ecossistema Kolo Inclusão:
Kolo Família, Kolo Escola e Kolo Terapeuta. A Kolo Terapeuta aparece somente
como `Em breve`, sem CTA ativo ou promessa de disponibilidade.

O programa `Autismo em Sintonia` aparece perto do fim como parte compacta de
`Conteúdos da Kolo`, junto aos acessos para Instagram, YouTube e podcast. Ele
reforça autoridade e continuidade, mas não compete com a degustação nem com a
assinatura. Instagram e YouTube usam o identificador oficial
`@kolo.inclusao`; o podcast permanece sem link enquanto o destino oficial não
for fornecido. Sugestão de tema e atualização semanal automática pertencem à
PEND-245 e não aparecem como controles inertes na primeira publicação.

O bloco lúdico não apresenta leitura genérica de livro. Ele demonstra três
entregas reais da Kolo: histórias personalizadas criadas e ilustradas pela
Ayla, brincadeiras com objetivo (inclusive ensaiar socialização, comunicação e
situações como ir ao mercado) e cards de rotina visual gerados a partir do
avatar da criança.

## Canal Kolo Família em Pílulas — adiado

**Decisão em 20/11/2026:** Karina adiou o canal até ter um chip dedicado da
Kolo. A landing de lançamento não apresenta convite, CTA flutuante, placeholder
ou promessa de grupo/canal. A ideia permanece na
[PEND-246](../PENDENCIAS.md#pend-246) e só volta ao escopo após Karina fornecer
o número dedicado e autorizar uma nova rodada de desenho e privacidade.

## Personagens e imagens

O hero usa a imagem original da home, fornecida novamente pela Karina em alta
resolução: mãe e menino explorando um globo. A composição aprovada para esta
rodada mantém a fotografia centralizada e como protagonista; a modernização
vem do respiro, da hierarquia, dos cards e do movimento sutil. Variações
geradas com outras pessoas não são a direção escolhida.

Manu e Mario são personagens fictícios fornecidos pela Karina. Podem ilustrar
rotina, brincadeira e interação, mas não podem ser apresentados como família
real, paciente, caso clínico ou depoimento. Os arquivos oficiais ainda não
foram localizados neste checkout e precisam ser entregues antes da substituição
dos encaixes visuais do protótipo.

## Implementação local da identidade

- `0098_demonstracao_publica_identidade.sql` mantém uma linha por telefone
  normalizado e um índice único durável, sem `family_account`;
- token de navegador é opaco e fica em cookie `httpOnly`; o banco guarda só o
  hash do token;
- telefone e código usam HMAC no servidor; o segredo tem no mínimo 32
  caracteres e exige plano de backfill se algum dia for rotacionado;
- pedido e confirmação são fail-closed por flag, validam origem, não são
  cacheados e combinam limite por IP com cooldown/tentativas no banco;
- número já consumido só é informado depois do código correto; se ainda houver
  tempo, a posse confirmada recupera a sessão existente em vez de abrir outra;
- a RPC de consumo existe, mas só poderá ser chamada depois que a conversa real
  comprovar a entrega da primeira resposta útil;
- nenhuma migração foi aplicada nem mensagem real enviada nesta fase.

## Decisões ainda bloqueadas

- quanto tempo e onde guardar conversa, telefone e e-mail;
- origem e versão do modelo/conhecimento usados;
- conteúdo completo do e-mail;
- consentimento e cadência comercial;
- tratamento de pessoa já assinante;
- mecanismo de transferência opcional para uma conta criada depois;
- atribuição de campanha e conciliação com PEND-127;
- prova de entrega de e-mail e conciliação com PEND-125;
- corpus de segurança e qualidade;
- domínio, SEO, cookies, analytics e rollback.

