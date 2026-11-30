# Web V5 — preparação independente do protótipo atualizado

26/11/2026 · base 8a18707 · branch codex/ayla-web-v5-interna-20261126

Nível CRÍTICA: preparação envolve restrição de exposição e leitura de planos de membros. Não há UI nova publicada, escrita em banco ou mudança de autenticação/pagamentos.

A usuária informou que um protótipo atualizado mais amigável está sendo preparado. A composição visual anterior não será consolidada enquanto essa referência não chegar. Esta fatia prepara leitura e restrição de acesso sem impor layout de tablet.

Implementado nesta fatia: função de exposição interna que reutiliza conducao/rollout; leitor de Perfil, membros e planos existentes com escopo familiar; falha fechada para staff/consulta inválidos; teste R1 de pagamento confirmado repetido sem linha de acesso. Não há rota experimental ou novo menu ainda: teste HTTP de acesso direto e smoke visual continuam pendentes, não são substituídos por testes da função.

Donos funcionais: Lauro/Comercial para Stripe e webhooks; missão Ayla para G02/G03/G04; KBC para fontes. Web V5 só acrescenta seus módulos e um teste de reprodução na suíte existente de webhook. Não altera rota, schema, flag efetiva ou candidata. Antes de integrar, revisar o teste compartilhado com a frente de pagamentos.

KOLO_WEB_V5 e KOLO_WEB_V5_FAMILIAS são nomes propostos para ligação futura; nenhum valor foi configurado. A função é pura: ausente/desconhecido/on/todas/true negam; admin exige staff ativo, teste exige staff ativo e família na lista. A página futura deverá verificar a restrição no servidor antes de ler dados e antes de renderizar. Não se deve confiar apenas em ocultar um menu ou no layout de pai.

Dados não inventam status ativo, prioridade, próxima conversa ou progresso. A conversa futura reutilizará a entrada existente; áudio só será oferecido quando houver capacidade real. Mais de um plano pode existir; prioridade persistente exige desenho de dados próprio. Nenhuma outra memória/biblioteca será criada.

Portões: P1 problema/dono definidos; P2 descoberta depende do novo protótipo; P3 não há perguntas/modelo adicionais nesta fatia; P4 só Web interna, WhatsApp sem mudança; P5 testes de staff/famílias/membros nesta fatia, rota real pendente; P6 planos existentes preservados e em leitura, sem nova continuidade; P7 estados oculto/falha/disponível distintos, provas locais; P8 teste HTTP, acessibilidade, /ajuda e visual dependem da casca. Não declarar pronta.

Data-alvo comercial: 01/12/2026. Status de Stripe aguardado de Lauro. Direitos Black Friday continuam de coortes existentes; não adiar a nova jornada por inferência do prazo individual de uma oferta. R1, segurança, backup e permissões são provas separadas antes de publicar a etapa correspondente.
