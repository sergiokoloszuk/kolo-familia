# Lúdico — publicação separada e plano de volta

29/11/2026. Preparação apenas; produção não autorizada nem alterada.

**Preview:** commit `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`, deployment
`ku7PeoDPoEeSC1nbZuy3t8M4pPaU`, concluído com sucesso. Main remota preservada
em `37d61eabceb63b1abddf834792aa7c7818f3e88f`.

O commit novo contém oito arquivos do Lúdico (seis funcionais e dois testes).
Voz, segurança e memória desta rodada ficaram fora. Os sete templates
provisórios estão só no banco de Preview e não são transportados pelo pacote.
42/42 integração, 94/94 regressão relacionada, typecheck e build passaram
antes da fatia de voz; os seis funcionais conservaram os hashes congelados.
Lint mantém um erro e um aviso herdados no formulário, sem supressão de regra.

Leitura HTTP/RSC no novo deployment confirmou página e rotina 200, os onze
cartões fictícios anteriores e estado pronto. O handler de colagem foi visto
no bundle. Busca literal do texto da barreira não a localizou nos scripts
examinados: isso não comprova nem reprova o comportamento visual. Flash,
hidratação e nova aparência aguardam Grok. Nenhuma geração ou edição foi
disparada pelo smoke de leitura.

## Pacote completo contra main

Não fazer merge da branch de Preview nem copiar o working tree; eles contêm
outras frentes. O último commit também não contém sozinho as mudanças
anteriores da Rotina. `PACOTE-LUDICO-SOMENTE.json`, `ARQUIVOS.md` e
`LUDICO-SOMENTE.patch` delimitam a proposta completa: 12 funcionais e oito
testes, extraídos de blobs commitados. Vinte fontes externas ao Lúdico foram
excluídas. Grafo estático: 41 dependências locais, sem alteração externa
exigida encontrada. O patch ainda não foi aplicado numa branch de produção.

Ficam fora: voz/Core, skills/BPs/seed, banco, Stripe, preços, pagamentos,
webhooks, migrações, flags e configuração de deploy. Rotas preservadas:
`/historias`, `/ludico/rotinas`, `/ludico/desenhos`, `/configuracoes/avatar`.

## Ordem antes de produção

1. Grok repete no Preview: personagem genérico sem aparência presumida;
   tema/avatar explícitos; colagem das onze etapas; gerar, reabrir/recarregar;
   editar título com imagem preservada; trocar Teo/Lia por página e sidebar,
   inclusive com rede lenta. Registrar o commit e as evidências.
2. Resolver os impedimentos técnicos conhecidos abaixo. Caminho feliz não
   apaga negativo conhecido.
3. Conciliar a main vigente e preparar branch/PR somente com o pacote
   aprovado. Repetir build/typecheck/testes nesse conteúdo exato; conferir
   compatibilidade de acesso sem alterar billing nem usar família real.
4. Apresentar SHA final, diff e reversão para o sim final de Karina. Só então
   eventual publicação em produção.

## Impedimentos conhecidos

- Concorrência: callback antigo pode gravar cartão entre conferência do pai
  e PATCH da tarefa. Reprodução anterior: 25/26, em
  `outputs/ludico-concorrencia-20261128/RELATORIO-CONCORRENCIA.md`. Dois cliques
  na mesma revisão estão protegidos; mudança posterior da revisão no intervalo
  não. Nenhuma RPC/migração foi implementada. A solução transacional exige
  decisão separada; não será aplicada silenciosamente. Não declarar pronto
  para produção com esse risco crítico sem resolução/decisão comprovada.
- Retry individual tem controles locais; falha controlada de um cartão no
  Preview ainda não foi exercitada.
- Incidente de produção com onze etapas/avatar não foi diagnosticado; sucesso
  no Preview não prova igualdade de Storage/provedores entre ambientes.
- Imagens e títulos antigos não são reparados automaticamente. Não apagar
  os cartões aprovados nem gerar novamente para disfarçar esse limite.

## Volta

Registrar deployment anterior e commit final imediatamente antes de publicar.
Preferir reversão seletiva do commit do Lúdico sobre a main vigente, preservando
mudanças comerciais posteriores. Conferir diff e testes; sem reset/force push
ou reversão em bloco do Preview. Não voltar o aplicativo inteiro pela Vercel
sem conferir o efeito em Stripe, landing, preços e direitos existentes.

Este pacote não muda esquema nem exige exclusão de dados. Conservar rotinas,
imagens e referências já salvas. Nenhuma limpeza de dados familiares faz parte
da volta. PEND-004 permanece aberta. As demais ferramentas entram uma por vez
no Preview; o HTML demonstrativo não comprova implementação.
