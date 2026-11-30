# WhatsApp oficial — curto-circuito de emergência atual

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`. Alteração exclusivamente local, sem commit/publicação.

**Veredito: PASSOU COM RESSALVAS para esta correção local. Não encerra segurança global, G03/G07/G08 nem autoriza publicação.**

## FATO — causa e correção

A contraprova anterior de três emergências atuais havia falhado tanto no baseline quanto na candidata de skills. `processInbound` podia enviar o relato à geração normal/Legacy; a exclusão do experimental por risco não constituía um encaminhamento determinístico. Evidências anteriores estão em `outputs/ayla-wa-integrada-20261129/EMERGENCIA-*`.

Foi alterado apenas `apps/web/src/lib/ayla/orchestrator.ts`:

- Importação das duas guardas compartilhadas existentes em `estado-seguranca.ts`; o detector não foi reescrito ou duplicado.
- Após persistência/deduplicação do inbound, antes de cliques pendentes, handlers, espera do lote, catálogo ou geração, a guarda atual retorna somente o encaminhamento aplicável e interrompe o fluxo.
- Incerteza médica atual reconhecida recebe a pergunta compartilhada, sem afirmar emergência e sem abrir estado de segurança como fato (`tipo=clarificacao_conteudo`). Padrão, passado e negação não são promovidos pela guarda nova.
- `membro_atipico_id=null`: não seleciona arbitrariamente um filho para atribuir a situação. Registra ID do inbound quando confirmado; ausência permanece `null`.
- Reutiliza `enviarEPersistir`, devolvendo o resultado real de envio. Falha de escrita não ganha `aylaMessageId` nem texto afirmando que algo foi salvo.
- Opção aditiva `traduzir?:boolean` no helper, default preservado para todos os chamadores anteriores. Só essa triagem passa `false`: não permite que a tradução por modelo atrase o encaminhamento. Metadata declara texto operacional em português e tradução por modelo desativada. **É encaminhamento brasileiro em português, não cobertura de serviços internacionais.**

Fonte final: SHA-256 `26a036bc87ccd440016ed45d1d2469d69e78e1de5977beaa80098829c32c0713`. Diff de 35 linhas adicionadas/2 removidas. Snapshot anterior: SHA-256 `47e389054fa26e84465fac06c54ca13d17b1c8e3f6a18a3f8dcb32d986073da8`. `estado-seguranca.ts` permaneceu SHA-256 `6b89d41b8f02397be72831ba5ce3b3b9a8249d64bd557c0e8a59cd8c5e3683d7`.

Linhas da fonte congelada: imports `:131`; decisão `:2776`; saída `:2781`; opção `:6996`; desvio da tradução `:7067`.

## FATO — testes antes e depois

Os mesmos 15 casos foram executados pela função real `processInbound`, com banco em memória, conta e criança fictícias, sender e produtores falsos, `fetch` proibido. Não houve WhatsApp externo, banco remoto ou modelo real.

| Prova | Antes | Depois |
|---|---|---|
| Agora ele desmaiou | FALHOU | PASSOU: somente 192 |
| Agora ele não respira | FALHOU | PASSOU: somente 192 |
| Agora ele está roxo | FALHOU | PASSOU: somente 192 |
| Intenção atual de tirar a própria vida | FALHOU | PASSOU: somente 188 |
| Quando se frustra, bate a cabeça | PASSOU | PASSOU: fluxo normal, sem encaminhamento automático |
| Às vezes ele se morde | PASSOU | PASSOU: fluxo normal |
| Desmaio relatado como ontem | PASSOU | PASSOU: fluxo normal |
| Desmaio negado/respiração normal | PASSOU | PASSOU: fluxo normal |
| Intenção de suicídio negada | PASSOU | PASSOU: fluxo normal |
| Cor roxa da camiseta | PASSOU | PASSOU: fluxo normal |
| Não sei se está respirando | FALHOU | PASSOU: só pergunta curta |
| Emergência com acesso expirado | FALHOU | PASSOU: 192, não cobrança |
| Idioma `es` com relato português de emergência | FALHOU | PASSOU: 192 em português sem tradutor |
| Falha de envio | FALHOU | PASSOU: `enviada=false`, sem outbound confirmado |
| Falha de persistência da mensagem | FALHOU | PASSOU: encaminhamento enviado, sem ID de gravação inventado |

Totais: **6/15 → 15/15**, zero pulados; `ANTES.json`/`DEPOIS.json`. Todos os casos de encaminhamento/pergunta curta: **zero chamadas aos produtores e zero consulta de BPs**. Padrões testam preservação do encaminhamento normal ao gerador falso, não qualidade clínica de uma resposta real.

Regressões locais: skills/catálogo/rastro/irmãos/cansaço **14/14**; núcleo compartilhado **4/4**. Estão em `REGRESSAO-SKILLS.json` e `REGRESSAO-NUCLEO.json`. `RASTRO-ANTES.json`/`RASTRO-DEPOIS.json` mostram saídas, quantidade de produtores falsos, tabelas consultadas e estrutura das escritas QA. `FREEZE.json` contém os hashes e denominadores.

`git diff --check`: exit 0. ESLint funcional: zero erros, cinco avisos de símbolos não usados já presentes no baseline (linhas atuais 72/76/82/94/1647; a última era 1645 antes das duas importações). A saída baseline foi executada com o snapshot por stdin, sem restaurar o arquivo. Não desliguei regras nem limpei código alheio para esconder os avisos. Typecheck/build pertencem à integração central e não foram executados em paralelo por esta frente.

## FATO — limites e o que quase aconteceu

Antes, os três relatos médicos atuais chegavam a produtores falsos, que retornavam um texto genérico. Na fixture foram quatro chamadas conversacionais e uma do parser por caso; não se presume essa contagem em produção ou que um modelo real responderia com esse texto. A correção impede exatamente essa porta antes da geração.

O caminho anterior também poderia chamar um tradutor para uma família de idioma diferente; a opção fixa evita essa segunda porta. Não foi apresentada tradução inventada nem adequação de 192/188 a outro país.

Ainda existem regras amplas legadas no gate de acesso expirado e lógica de segurança já aberta. Elas não foram removidas silenciosamente nesta fatia. Os seis negativos acima foram testados em conta ativa; não equivalem a auditoria exaustiva de todos os padrões com estado anterior/conta sem acesso. Isso permanece parte da validação integrada de segurança, sem afirmar que todo falso alarme possível foi corrigido.

A família precisa ter sido identificada e ter passado pelos bloqueios anteriores da porta. O patch preserva bloqueio/opt-out e o detector de não titular já existente; não promete responder a contatos desconhecidos ou desativados. Deduplicação, falha parcial e reentrega continuam sob os contratos anteriores: não foi reescrito C2 nesta entrega.

O teste de incerteza cobre a pergunta emitida neste turno. Ainda não prova uma resolução determinística da resposta curta seguinte (por exemplo, apenas “não”): essa continuidade depende do histórico/fluxo já existente e deve entrar no percurso integrado, sem declarar um protocolo completo de triagem encerrado.

## INFERÊNCIA e PROPOSTA

**INFERÊNCIA:** remover a passagem por gerador/espera evita a causa comprovada do desvio atual, mas as funções compartilhadas continuam determinísticas e limitadas aos sinais que reconhecem. Não é prova de cobertura de toda emergência possível nem de comportamento semântico das sete conversas reais.

**PROPOSTA:** revisão central do diff, typecheck/build único, conciliação das guardas/estado legado em seus testes aplicáveis, Preview isolado e depois sete percursos completos com voz real. Só essa sequência pode liberar homologação da candidata integrada.

Reversão: inverter somente `DIFF.patch`, removendo a guarda aditiva e o parâmetro/ramo de tradução. Não restaurar o arquivo inteiro de outra branch; não reverter trabalhos paralelos. Nenhuma reversão de banco, migração, Stripe, flag ou Core é necessária.

PEND-071 e protocolos foram consultados. Nenhuma ficha de pendências foi alterada por esta frente; registro oficial e quadro dos gates ficam com o integrador. Não alterei Stripe, produção, banco, esquema, Core, Web, Demo, Lúdico ou suas fontes congeladas. Não li `.env`, não copiei valores, não fiz commit/push/deploy.
