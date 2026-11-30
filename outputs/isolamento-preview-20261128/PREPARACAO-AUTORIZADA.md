# Preparação autorizada do Supabase de testes

> **Atualização posterior em 28/11/2026:** o esquema foi aplicado no projeto exclusivo e a consulta final confirmou 99 tabelas com RLS, 142 políticas públicas, Storage privado e zero dados familiares/Auth/objetos. Abaixo permanece o registro histórico do preflight. Evidência atual em `lotes/EXECUCOES-OBSERVADAS.json`. Nenhuma variável Vercel salva: a branch ainda não existe no remoto e a Karina determinou preservar o Preview geral. Plano seguro e bloqueio em `BRANCH-PREVIEW-PROXIMO-PASSO.md`. Testes da aplicação ainda pendentes; G00 não encerrado.

28/11/2026. Autorização da Karina: projeto exclusivo da Família, esquema por migrações, somente dados fictícios, variáveis apenas no Preview, custo sujeito a aprovação prévia. Produção, Lab, dados reais e Stripe permanecem fora da execução.

## FATO

- Formulário de novo projeto aberto na sessão Supabase já autenticada do Chrome, em organização Free diferente da organização do Kolo Lab.
- Nome preenchido: `kolo-familia-preview`. Região selecionada: South America (São Paulo), `sa-east-1`.
- GitHub não conectado ao formulário. Nenhuma automação de publicação foi criada.
- A definição da credencial foi entregue à Karina diretamente na interface, sem solicitar o valor no chat. **Criação confirmada depois na interface: ID `bufljbmabfknzynvgoti`, endpoint `bufljbmabfknzynvgoti.supabase.co`.** Nenhum valor de senha foi lido ou registrado.
- A página oficial de preços informa Free a US$ 0/mês, até dois projetos ativos e pausa após uma semana de inatividade. A elegibilidade efetiva depende da resposta da conta na criação; nenhum upgrade está autorizado. Fonte: https://supabase.com/pricing
- Inventário estático: 96 arquivos SQL com hashes individuais em `INVENTARIO-MIGRACOES.json`. O preflight somente de leitura foi executado no projeto novo: zero tabelas públicas, zero usuários Auth e zero objetos Storage. Extensões `uuid-ossp`/`pgcrypto` em `extensions`. Resultado em `PREFLIGHT-OBSERVADO.json`; nenhuma migração executada até este checkpoint.
- Prefixos repetidos: `0023`, `0043`, `0071`. Dois arquivos são reversões explícitas fora do caminho normal: `0071_rollback.sql` e `0083_rollback_0082.sql`. `APLICAR_LUDICO_0039_0040_0041.sql` é um pacote agregado que não deve ser aplicado novamente junto das originais.
- `0026_storage_grants.sql` é correção de papéis internos do Storage self-hosted. Sua aplicação no serviço gerenciado exige revisão específica; não será executada automaticamente.
- `0003_seed.sql` carrega catálogo, BPs e configuração comercial antigos. Não equivale a esquema vazio nem comprova o conteúdo aprovado atual. Não será carregada de forma automática.
- Ferramentas `supabase`, `docker` e `psql` não foram encontradas no PATH nesta inspeção. Não foi instalado software adicional.

## INFERÊNCIA

A pasta histórica não é uma sequência pronta para `supabase db push` sem preparação. A ordenação de nomes não distingue reversões dos avanços e os prefixos repetidos exigem conciliação do histórico de migrações. Isso não autoriza renomear os arquivos originais nem alterar o esquema de produção.

## Execução pendente

1. **Confirmado:** criação Free, sem upgrade realizado nesta etapa. Qualquer futura cobrança exige aprovação prévia.
2. **Confirmado:** ID de teste `bufljbmabfknzynvgoti` diferente do identificador público de produção `api-supabase.4oydba.easypanel.host` e do Lab `jnnzyhznzvkqbfmqtpno`. O projeto `kolo-lab-pilot` não é destino de nenhuma operação.
3. **Confirmado:** consulta agregada de preflight no projeto novo. O arquivo de verificação mais amplo continua preparado, não executado integralmente; não confundir com a consulta agregada efetivamente observada.
4. Preparar sequência explícita de migrações, preservando originais e hashes, excluindo reversões e agregados duplicados. Revisar separadamente seeds, backfills e correções de infraestrutura self-hosted. Executar por etapas com verificação de erro e resultado; não considerar erro de objeto duplicado como sucesso automaticamente.
5. Configurar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` somente no Preview da branch de testes, conforme autorização renovada da Karina. Não ler/exibir valores de chaves em outputs ou arquivos. Se a transferência protegida não for possível pela UI, pedir somente a intervenção humana necessária; não extrair credenciais nem alterar Production.
6. Verificar que cliente e servidor do Preview usam o destino de testes. Só então liberar testes com famílias e crianças fictícias; sem envio de WhatsApp, e-mail ou chamadas ao Stripe.

## Critério de encerramento

ID de teste real conhecido e diferente de produção e Lab; esquema aplicado com evidência por lote; Auth e Storage separados; variáveis Preview conferidas sem valores; testes de isolamento por família e criança; nenhum envio/cobrança; nenhum dado real copiado.

**Estado: PARCIAL. Projeto exclusivo e preflight vazio confirmados; esquema, variáveis Preview e testes de persistência/isolamento da aplicação pendentes.** Não constitui conclusão do G00. Nenhuma PEND criada, alterada ou concluída nesta etapa.
