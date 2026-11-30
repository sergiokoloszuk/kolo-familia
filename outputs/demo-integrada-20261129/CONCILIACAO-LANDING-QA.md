# Demo na landing — conciliação e transporte QA

**Veredito local: PASSOU COM RESSALVAS. Caminho hospedado: BLOQUEADO. Nenhum deploy executado.**

Branch destino: `codex/landing-previa-otp-20261127`, base inspecionada `bc8dae0987a8dd4443f84580bccad4dcabde343b`. A aplicação fora da raiz inicial foi feita somente com escalonamento de filesystem e comparação prévia de hashes/blobs. **21 paths conciliados**, com origem, antes/depois e verificação final em `LANDING-APLICADA.json`. Home e assets existentes foram preservados. Os WIPs de Web/C2/context/actions da conversa **não** foram copiados para esta branch por esta frente.

## FATO — o que ficou aplicado

1. `/nova-home/demonstracao`: entrada, código, conversa, cronômetro e resumo; dados fictícios fixos da bancada, modo QA explícito, sem anunciar áudio ou salvamento de Perfil/Plano. O botão Assinar permite conferir a etapa sem navegar para cadastro/pagamento de produção.
2. A demo usa `nucleoConducao`, abertura canônica apenas no primeiro turno, identidades das skills realmente roteadas e o recuperador existente. As cinco dependências compartilhadas foram conciliadas sem sobrescrever alteração local desconhecida. Rascunho/documento antigo não é outra voz.
3. Preview é reconhecido pela branch exata e pelos metadados da Vercel. Só atende no host do próprio deployment ou localhost autorizado. Host Vercel sem identidade e rota de prévia sem isolamento são bloqueados **antes de `updateSession`**, evitando cliente do produto por fallback. Produção e demais frentes permanecem fora desse reconhecimento restrito.
4. URL do banco QA é validada por protocolo/hostname do projeto aprovado **antes de criar cliente**. Somente ser diferente do produto deixou de ser aceito como prova. Não houve consulta a banco real ou Preview por este agente.
5. O transporte físico permanece bloqueado na prévia. O transporte de simulação só é preparado após: branch/host corretos, configuração QA válida, cookie de sessão QA, usuário confirmado validado por Supabase no projeto de teste, conta sintética autorizada e papel administrativo ativo já existente em `controle_acessos`. Não há concessão de papel, conta ou permissão.
6. A entrada aceita apenas identidade/telefone sintéticos da bancada. As demais APIs restringem `demoId`/token à mesma identidade antes de executar o fluxo. Visitante, sessão inválida, outra conta, ausência de papel, erro na consulta e identidade divergente não recebem código nem provocam escrita do fluxo.
7. OTP é o código aleatório normal de cada pedido, com hash no banco, validade de dez minutos, três tentativas, três reenvios e CAS contra operações atrasadas. Só a resposta autenticada de QA pode trazer `codigoSimulado`; ele aparece como simulação na tela, sem log, URL ou localStorage. Não foi criado código universal, endpoint público de bypass ou nova memória.
8. Resumo QA aparece somente na tela: `resumoEnviado: false`, `resumoSimulado: true`; não grava `resumo_enviado_em` nem emite eventos de envio físico. O sender físico não é chamado. Produção mantém os resultados normais e o aceite do provedor existente.
9. O simulador Admin retirou a seleção de rascunho e informa origem integrada. O argumento legado `usarRascunho` tornou-se opcional, preservando chamadores antigos; o serviço integrado não usa esse campo para escolher uma condução antiga.

## FATO — provas executadas

| Prova | Antes | Depois/evidência |
|---|---:|---|
| Autorização QA em oito casos negativos/positivos | **0/8** | 8/8, `QA-AUTORIZACAO-DEPOIS.json` |
| Serviço: código/resumo explicitamente simulados | 2 falhas novas | aprovados, `QA-TRANSPORTE-DEPOIS.json` |
| Regressão aplicada na worktree landing | — | **81/81**, 0 falha, 0 pulado, `LANDING-QA-FINAL.json` |
| Typecheck aplicado, sem incremental | erro de argumento legado antes | **exit 0**, `LANDING-QA-TYPECHECK.log` |
| Guardas HTTP em VM com módulos/env fictícios | 3 falhas iniciais; CTA falhou separadamente | **9/9**, `BLOQUEIO-PREVIEW-QA-FINAL.json` |
| Proxy em VM: metadados ausentes, host, server action e produção | **4/7** | **7/7**, `PROXY-PREVIEW-DEPOIS.json` |
| Quatro APIs reais com DI fictícia | — | **5/5**, `ROTAS-FICTICIAS-FINAL.json` |

Não somar as rodadas como testes distintos: algumas provas se repetem na regressão aplicada. Os testes das APIs executam os handlers reais com banco, autenticação, provider e sender falsos. O caso positivo exige OTP daquela sessão e percorre confirmação, conversa e encerramento; os spies comprovam zero chamada aos clientes/sender de produção. Isso não valida JWT real, papel real, acervo real ou a voz de um modelo real.

A baseline de HTTP já divergia dos testes antigos antes desta integração: os testes enviavam origem nula esperando 400/409, enquanto o WIP da landing já bloqueava origem com 403. Preservou-se `baseline/HTTP-LANDING-ANTES.json`; os controles de corpo/status passaram a usar origem permitida, e origem ausente ganhou teste negativo próprio. Nenhum oráculo foi redefinido para encobrir seleção de fonte ou resposta ruim.

O primeiro typecheck também encontrou bloqueio de escrita de `tsconfig.tsbuildinfo` fora da raiz. A repetição com `--incremental false` eliminou a escrita e passou após o ajuste de tipo, sem alteração de configuração/ambiente. Nenhum `.env` foi aberto; foi conferida apenas a existência por nome de `.env.example`.

## BLOQUEIO exato do Preview conjunto

- **Não se comprovou a configuração dessa branch na Vercel.** São necessários, somente no escopo Preview da branch landing: `DEMO_PREVIEW_SUPABASE_URL` e `DEMO_PREVIEW_SERVICE_ROLE_KEY`. O código rejeita projetos incompatíveis antes do cliente. Não foram lidos, copiados, definidos ou exibidos valores de variáveis.
- **A semântica de `DEMO_AYLA_HABILITADA` foi preservada.** Se desligada, retorna 503; não foi contornada nem alterada. `DEMO_PREVIA_ISOLADA` mantém sua semântica anterior, acrescida do reconhecimento restrito da branch Preview. Os nomes de sistema `VERCEL_ENV`, `VERCEL_GIT_COMMIT_REF` e `VERCEL_URL` precisam estar disponíveis e coerentes.
- **Sessão QA no host da landing ainda não comprovada.** Login no Supabase Studio ou sessão em outro hostname não basta. O acesso existente em `controle_acessos` precisa ser validado no projeto de teste; erro/ausência bloqueiam. Não foi concedida autorização ou ampliado acesso.
- **`/login` permanece bloqueado na allowlist da prévia.** Não foi criado fluxo paralelo de login nem liberada essa rota sem prova de isolamento. Se não houver sessão QA no host, será necessário conciliar o login existente apontando exclusivamente ao projeto de teste, com os nomes públicos de configuração correspondentes e sem expor valores, antes do uso humano.
- A proteção de acesso da Vercel precisa ser comprovada; `noindex` não é proteção de acesso. Nesta frente não houve publicação nem teste hospedado.
- A liberação será **conjunta com a Web da mesma candidata**, para as mesmas cinco conversas. Copiar o núcleo para a landing não prova que a rota/memória Web antiga dessa branch recebeu os patches C2/segurança. Integração e revisão semântica continuam sob coordenação do root/Karina.

## Limites preservados

Uma demonstração por número continua valendo; não foi burlado o índice único para QA. As fixtures de teste reinicializam o banco em memória; executar várias conversas no banco de teste exige limpeza controlada dos registros sintéticos ou decisão de bancada, sem tocar registros familiares reais. O texto do resumo não ganhou nova coluna; repetição/reload não gera outra chamada para reconstruí-lo. O modo simulado não afirma envio físico nem conclusão de um pedido concorrente. O custo extra de autorização QA é leitura de sessão, papel e escopo da demonstração; não há chamada adicional ao modelo, e o custo de produção não muda.

## INFERÊNCIA e recomendação

O caminho está implementado e compilável localmente, com proteções negativas executadas. **Não está comprovadamente disponível para Karina testar hospedado.** Primeiro confirmar configuração/flag já existente, sessão QA e proteção do deployment, depois integrar a Web correspondente e rodar as cinco conversas completas. Não publicar uma demo que só exibe a entrada e falha no código, nem tratar a fixture como homologação de voz.

Reversão: usar o manifesto por path para desfazer somente estes hunks/arquivos, preservando outros WIPs e as dependências compartilhadas que tenham recebido novas melhorias. Nenhum merge, push, deploy, Stripe, webhook, migração, flag, permissão ou dado familiar real foi alterado por este agente. PEND relacionada: **PEND-259**, sem edição/baixa por esta frente; atualização oficial fica com o integrador.
