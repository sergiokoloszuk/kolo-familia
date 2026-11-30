# Baseline — nova home e demonstração pública da Ayla

Data da fotografia: **20/11/2026 (BRT)**  
Modo: **INVESTIGAR / PROPOR** — nenhuma alteração de produção.

## Estado publicado observado

A home pública continua em `https://kolofamilia.com.br`, servida pela Base44.
A raiz do app Next redireciona pessoas autenticadas para `/painel` e as demais
para `/login`; ela não contém uma landing de marketing.

### O que a home atual faz bem

- identidade acolhedora e reconhecível;
- fotografia de mãe e criança no hero;
- narrativa de apoio sem substituir profissionais;
- preço e condição comercial visíveis;
- paleta próxima da marca: roxo profundo, lilás e amarelo/laranja;
- títulos em Fraunces e texto em Plus Jakarta Sans.

### O que limita a proposta nova

- a oferta inteira está construída em torno de **15 dias gratuitos**;
- a expressão visual do lúdico depende quase só de cards e ícones;
- foi localizada uma única fotografia real na página publicada;
- a copy explica “brincadeiras com intenção”, mas não mostra uma sequência,
  uma fala, um material ou uma interação;
- CTAs alternam amarelo e verde, embora a paleta oficial do app já tenha um
  sistema consistente;
- a promessa permanece abstrata até a pessoa se cadastrar.

## Protótipo apresentado pela Karina

O protótipo mostrou uma jornada de cadastro, escolha de papel, escolha de tema,
preparação, conversa cronometrada e chat.

### Acertos

- prepara a pessoa para reservar 15–20 minutos;
- mantém a conversa no navegador;
- oferece categorias compreensíveis;
- mostra limite de um uso por número;
- cria sensação de sessão com começo e fim.

### Lacunas observadas

- a tela inicial pede nome e WhatsApp, mas não e-mail;
- “especialista de verdade” e “Especialista em Socialização” podem ser
  entendidos como atendimento humano;
- a seleção familiar/terapeuta/professor dilui uma landing destinada a famílias;
- tema fechado antes do relato pode reduzir um caso que combina áreas;
- o diálogo de exemplo faz afirmações causais sem confirmação (“é porque…”,
  “o cérebro dela…”);
- diagnóstico/suspeita aparece cedo e ganha peso maior do que o necessário;
- respostas longas não usam o contrato pedido de título, respiro e bullets;
- não há fechamento, resumo, avaliação ou ponte comercial no fluxo mostrado;
- não há tratamento visível de falha técnica, abandono ou retomada.

## Baseline técnico reaproveitável

- `src/components/resposta-markdown.tsx`: renderização segura de títulos,
  negrito, listas e parágrafos;
- `src/app/(app)/conversar/[id]/resposta-streamer.tsx`: padrão de streaming e
  retomada visual;
- `src/lib/whatsapp/verificacao.ts`: código de seis dígitos, validade, limite de
  tentativas, reenvios e cooldown;
- `src/lib/email/mailer.ts`: envio transacional por SMTP;
- `src/app/admin/inteligencia/simulador.tsx`: conversa multiturno temporária e
  separação entre conteúdo cru, Web e WhatsApp;
- tokens oficiais da marca em `src/app/globals.css`.

O verificador atual é amarrado a uma `family_account`; não serve diretamente
para uma pessoa ainda sem conta. A conversa Web autenticada também exige
assinatura e escreve em tabelas da família. Reutilizar os componentes e os
contratos não autoriza reutilizar essas semânticas no caminho público.

## Estado desta frente

Baseline congelada antes da implementação do protótipo. A próxima etapa é uma
prévia local `noindex`, sem rede, banco, WhatsApp, e-mail ou modelo.

