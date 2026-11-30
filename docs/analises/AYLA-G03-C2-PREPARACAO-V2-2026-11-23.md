# G03 — preparação offline no freeze C2 V2

23/11/2026. **PREPARADO, NÃO LIBERADO. Zero chamadas de modelo.** Nenhum
env-file foi carregado. App, testes, configurações, migração, Core, fixtures
e runner de execução permanecem intocados por esta preparação.

Manifesto: `outputs/ayla-g03-c2-20261123/preparacao-v2.json`.
Provas offline das fixtures: `fixtures-verificadas-v2.json`, na mesma pasta.
`preparacao.json` e `fixtures-verificadas.json` anteriores foram preservados e
conferidos por hash. Dois scripts novos evitam sobrescrever a evidência V1:
`g03-c2-preparar-v2.mjs` e `g03-c2-validar-fixtures-v2.mjs`.

## Freeze e condições

| Item | SHA256 |
|---|---|
| Código app/shared, 668 fontes | `0cc9ab89dc867141fe5e26b404ec8a6500fe0fc17450f0724efe01a3daa85a08` |
| Recuperador | `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b` |
| Core v1 | `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea` |
| Core v2-r2 | `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228` |
| Corpus, mesmos oito turnos | `1f79eb35fed5f4d9b84d5253a44d6599542d0730ff74e37b3775a6e5e01f2e5e` |
| Verdades fictícias declaradas | `ec0c3555d793ec9bc3ecc681c9eaf1ac5b1fd33799f537d59a7ad566fe4bcf26` |
| Script de fixtures | `f64446f9de12fb0ca20293aca94b691a7804200ef6f4ab90024084fc79e7675b` |
| Runner de execução | `2479efc0571d301b242c7b63723068a2e956992517de69e4ef029354a64ffacd` |

Os dois dry-runs coincidiram em código, recuperador, corpus, verdades e
dependências. A preparação também conferiu os 273 arquivos do manifesto
central de testes/configurações/migração: hash
`3d25a58e075b62daec579cd6f7614fa8b1c6403530121d5374719981bfcc2d7e`.
Isso é prova de integridade local, não de aprovação dos checks.

As fixtures continuam com idade de quatro anos explicitamente declarada e
interesses canônicos: mercado = animais/encaixes; comunicação = animais/bola.
São famílias fictícias independentes, sem inferência ou promoção de legado.
Os scripts originais, o corpus e os candidatos Core não foram reescritos.

## Ressalva que impede executar

O lint V2 retornou **1 erro e 13 avisos** no relatório central
`outputs/ayla-g07-c2-v2-20261123/lint-execucao.json`. O erro é o uso de `<a>`
para `/configuracoes/avatar` em `criar-rotina-visual.tsx:306`, já identificado
pelo integrador como anterior ao novo import. Esta frente não o corrigiu.

Portanto, V2 não é apresentada como aprovada. Ampla, tipos, lint, build e as
portas legadas continuam sujeitos à conclusão/revisão central. Se houver
correção e freeze V3, estes comandos V2 deixam de ser os comandos de execução
válidos. Será necessária nova conferência e liberação explícita.

## Comandos previstos, não executados

Somente após release central, os braços serão sequenciais, v1 → v2-r2, máximo
16 chamadas por braço/32 no total. Fonte autorizada da credencial, sem exibir
valores: `C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local`.

```powershell
node --use-system-ca --experimental-transform-types "--env-file=C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-c2-simular.mjs --braco=v1 --executar --codigo-validado=0cc9ab89dc867141fe5e26b404ec8a6500fe0fc17450f0724efe01a3daa85a08 --recuperador-validado=4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b
node --use-system-ca --experimental-transform-types "--env-file=C:\Códigos SAAS\KOLO Família\Kolo Família\apps\web\.env.local" scripts/bancada/ayla-referencias/g03-c2-simular.mjs --braco=v2-r2 --executar --codigo-validado=0cc9ab89dc867141fe5e26b404ec8a6500fe0fc17450f0724efe01a3daa85a08 --recuperador-validado=4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b
```

Na execução futura, o runner remove credenciais de outras integrações antes
dos imports e permite apenas POST ao endpoint OpenAI de chat completions.
Nenhum executor de WhatsApp, e-mail, cobrança ou banco real será utilizado.
Pedidos, payloads HTTP, respostas integrais e fontes serão arquivados em saída
nova; o runner rejeita sobrescrita de tentativa anterior. O system representado
continua sendo experimental WhatsApp/simulador, sem homologar o system Web.

Nenhuma preparação offline fecha G03/G08 ou comprova produção. Publicação não
liberada. Consulta aos originais da pós não é presumida por IDs ou bibliografia.
