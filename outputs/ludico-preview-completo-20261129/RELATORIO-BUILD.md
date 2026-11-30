# Build local isolado do Lúdico — 29/11/2026

**Veredito: PASSOU para compilação/regressão local da fatia Lúdico. Não é prova de Preview, produção ou homologação da Ayla.**

## FATO

Fonte construída a partir dos blobs Git do SHA **`5bafbefe8f2e840caee1110b54f6dc8bb78e5080`**, sem carregar o diff do checkout. `git ls-tree` forneceu os nomes/IDs; arquivos cujo nome começa com `.env` foram excluídos **antes** de solicitar qualquer blob. Foram montados 1.408 arquivos rastreados; um nome `.env*` foi excluído sem ler seu conteúdo.

Sobre essa base foram aplicados somente os quatro arquivos congelados em `outputs/ludico-rpc-preview-20261129/FREEZE-QUATRO-PATHS.json`:

| Arquivo | SHA-256 aplicado |
|---|---|
| `apps/web/src/lib/ludico/rotina-cards.ts` | `8ed211fead74f5e231d1f8a3e8976d3dfe7137679c24bac70753c2f21d498d77` |
| `apps/web/src/lib/ludico/rotina-cards.test.ts` | `a7a766bcaf06089ca70f5ae08c4d63097d0139820302187bca3a1f3f1f27c9ba` |
| `apps/web/src/app/(app)/ludico/page.tsx` | `60dc4cf5ec2e9c3e0c94853af8a8b96ed8adeda1ba9b59e790417c3688b0a77d` |
| `apps/web/src/app/(app)/seletor-crianca.tsx` | `5fc3f208d110b77f863133264effb6bd1427c10b89fe14bb4f872e9194e1f5d2` |

O manifesto conferiu **921 arquivos protegidos de `apps/web/src` iguais à base**, zero divergência fora dos quatro paths. Os arquivos de `packages/shared` usados pelas dependências correspondem byte a byte à mesma base. Nenhum WIP de voz, segurança, memória, demo, Core ou dashboard foi incorporado.

| Validação | Resultado | Evidência |
|---|---|---|
| Typecheck isolado | exit **0** | `TYPECHECK.log`, `TYPECHECK-EXIT.txt` |
| Testes de `src/lib/ludico` na fonte montada | **168/168**, 0 falha, 0 pulado | `TESTES-LUDICO.json` |
| Next 16.2.5 `build --webpack` completo | exit **0** | `BUILD-SYSTEM-CA.log`, `BUILD-SYSTEM-CA-EXIT.txt` |
| Comparação de fontes | 4 WIP conferidos, 921 fontes Web base intactas | `MANIFESTO-ISOLAMENTO.json` |

A compilação bem-sucedida incluiu TypeScript, coleta de dados de páginas, geração das 107 páginas estáticas e traces finais. Não se alterou o gerador de fontes ou qualquer fonte funcional para o build passar.

## Impedimentos de ambiente preservados

1. A tentativa de criar junction local de `node_modules` foi negada no sandbox. O escalonamento dessa operação ficou pendente e foi abortado; a junction **não existe**. Em vez de criar links ou instalar pacotes, o Node resolveu as dependências já instaladas na raiz pela sua busca normal em diretórios ancestrais. `require.resolve` foi conferido e `@kolo/shared` comparado com a base.
2. Primeira execução de build: falhou com DNS de Google Fonts e `EPERM` ao criar diretório em `.next`. Saída preservada em `BUILD.log` / `BUILD-EXIT.txt`.
3. Repetição fora do sandbox: ultrapassou a restrição de pasta/rede, mas falhou por cadeia de certificados em Google Fonts. Saída preservada em `BUILD-ESCALADO.log` / `BUILD-ESCALADO-EXIT.txt`.
4. Repetição com **`NODE_OPTIONS=--use-system-ca`** e confiança normal nos certificados do Windows: **PASSOU**. Não houve `NODE_TLS_REJECT_UNAUTHORIZED=0`, TLS desativado, mock de fontes ou alteração de código. As três execuções usaram a mesma fonte congelada.

Build usou somente URL Supabase fictícia em loopback/porta fechada e placeholders de chave sem validade, definidos na execução. Nenhum `.env` foi lido; nenhum banco ou dado de família foi usado como fonte de teste. O agente não executou migração, RPC real, WhatsApp, modelo pago, Stripe, push ou deploy nesta entrega. As provas do RPC em Postgres Preview são de outra frente e não são atribuídas a este build.

## INFERÊNCIA e limites

O pacote é compilável e as regressões locais pertinentes passaram. Isso não comprova continuidade Web–WhatsApp, acesso/isolamento no Postgres, persistência de imagens no Preview ou funcionamento de todos os módulos anunciados no hub. Rotas listadas no build não são prova de uso funcional.

## PROPOSTA

O integrador pode usar os quatro paths/hash congelados para a próxima etapa de Preview autorizada, após sua conciliação e provas SQL. Não incluir os WIPs da Ayla/demo nem o conteúdo de `build-source` no commit. O diretório é fonte local de build, **não pacote compartilhável**; possui proteção `.gitignore` e deve permanecer fora de push/sincronização. Não apagar nem mover junction: nenhuma foi criada.

Nenhuma PEND foi editada ou encerrada por este agente; nenhuma produção foi publicada ou validada por esta entrega.
