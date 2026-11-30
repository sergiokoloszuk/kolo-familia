# Integração local das correções reproduzidas

23/11/2026. Autorização vigente: corrigir localmente, testar e preparar a
conversa, sem publicação funcional. Não alterar produção, flags, banco real,
landing ou demonstração pública. Gates continuam sujeitos às provas próprias.

## Donos, sobreposição e contenção

A frente de interface/comercial foi identificada no chat **Planejar nova
landing page**, ID `01a1f974-f90b-7460-bd83-4f3082aa7f86`. Seu checkout é
`C:\Códigos SAAS\KOLO Família\Kolo Família`, SHA lido `76dbad99286be6d20a9628c82ba0be2c8f909932`.
Há modificações em `orchestrator`, `aderencia`, `recuperar`, `extrair` e
`incorporar` nesse checkout. A autoria de cada alteração não foi deduzida
apenas pelo diretório: várias frentes usam esse local. A sobreposição foi
sinalizada à Karina antes de liberar as edições locais.

Este worktree parte do SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b` e mantém
os arquivos da outra frente intactos. Nenhuma cópia, merge, rebase ou overwrite
do checkout original foi feito. A demo visual atual é estática; a integração
futura com o motor ainda depende do contrato compartilhado. Alterações
de núcleo aqui não comprovam integração com aquela prévia.

| Dono neste worktree | Arquivos funcionais exclusivos | Escopo |
|---|---|---|
| B / G04 | `conhecimento/aderencia.ts`, `recuperar.ts` e testes específicos | Sinais de pertinência, abstenção e consistência de revisão nas duas consultas existentes |
| C / G02 C1 | `ayla/memoria-temporal.ts`, `rotina-feedback.ts`, `rotina-guiada.ts` e testes específicos | Evidência por cláusula/membro, não tentativa e resultado conhecido/desconhecido |
| Principal | `ia/context.ts`, `ayla/orchestrator.ts`, `experimental.ts`, `conhecimento/rastro.ts`, `conducao/dna-especialistas.ts` e testes de integração | Entrada do relato, status editorial, motivo/versão/hash e consistência das instruções |
| D / G03 | Novo Core candidato v2 e scripts/artefatos `g03-carga*` | Compreensão, possibilidades e prioridade viável; teste somente após congelar o recuperador |
| Interface/comercial | Arquivos do checkout da landing, identidade e UI pública | Fora da edição desta missão; contrato conciliado em documento, sem nova estrutura de dados |

PENDENCIAS, referência, SPEC e integração são editadas somente pelo principal.
Antes de integrar cada entrega, conferir caminhos/diffs, hashes, dependências,
testes e efeitos nos consumidores. O diff anterior da candidata foi preservado
na linha de base; o hash muda legitimamente neste ciclo autorizado de correção.
Não sobrescrever os JSONs anteriores para aparentar correção retroativa.

## Decisões locais de integração

- Pertinência usa o relato em Web e fallback WhatsApp também fora do piloto.
  Perfil consultável, BASE2 e limite de unidades do piloto mantêm suas guardas.
- Rollout não aprova conhecimento. Consumidores de família solicitam apenas
  status ativo; rascunhos permanecem em bancada isolada. Aprovação humana
  vinculada à revisão continua uma entrega editorial distinta da PEND-100.
- O retorno do recuperador permanece um array. `aoAbster` distingue
  `sem_pertinencia` de `revisao_indisponivel`; `aoFalhar` continua separado.
  Não se inventa acervo vazio quando a decisão explícita dispensou conhecimento.
- O experimental só respeita dispensa de conhecimento quando ela vem de uma
  decisão `gpt`, com catálogo disponível. Campo ausente/fallback não vira
  avaliação concluída. Não há uma nova chamada ao classificador.
- Revisão/hash retornados descrevem o conteúdo selecionado, não a aprovação
  humana nem o hash do PDF original. O rastro não recebe o texto da família.
- No experimental, metadados das referências entram na métrica que acompanha
  a escrita de envio já existente; não se acrescenta consulta de log ao turno.
  No rastro compartilhado Web/fallback, versões e motivos acompanham os IDs.
- O DNA passa a orientar prioridade viável, distinguindo explicação de tarefa.
  Não impõe sempre uma ação nem reduz a profundidade. A/B do Core deve manter
  o mesmo DNA e recuperador, explicitando a diferença em relação à rodada antiga.

## Limites que não desaparecem com as correções locais

G00 ainda não liga uma invocação real a banco/configuração/hash de instruções
e não mede resposta útil/completa nos dois canais. C2 da memória (procedência
na persistência/leitura e datas por item), aprovação por revisão, área de
combinados, feedback de conversa e integração da demo continuam pendentes.
Não há migração, envio externo ou publicação nesta integração local.

## Resultados executados — pacote C1/G04 da comparação v1/v2

Evidência central: `outputs/ayla-g04-canais-corrigidos-20261123/integracao-verificada.json`.
Verificador executado: `node scripts/bancada/ayla-referencias/g07-integracao-verificar.mjs`.
Diff funcional congelado: `2f1354bf8bf26e14608e098ff6a21ec947e0f39e76a025c37c68f1e0f3228b9c`.
Não inclui futuras correções C2, que exigirão outro ciclo de testes e casos
integrados afetados; esta evidência não será sobrescrita para aparentar isso.

| Execução | Resultado | Alcance |
|---|---|---|
| Regressão ampla final | 4413 casos: 4406 passaram, zero falhas, sete ignorados | Configuração da aplicação; `provider.test.ts` excluído por dependência externa já registrada em PEND-214; provider não alterado |
| Canal Web e produtor experimental WhatsApp | 23/23 | Rota Web real; produtor WhatsApp real; autenticação/banco/modelo controlados, sem webhook/transporte real |
| Consumidores/piloto/rastro | 49/49 | Relato/status fora do piloto, isolamento de prévia e revisão/motivo no rastro |
| Guardas de integração | 45/45 | Tratamento de falha e DNA sob o teto; subconjunto da regressão ampla |
| B, recuperação/conhecimento | 182/182 | 66 diretos são subconjunto; congelamento conferido pelo principal |
| C1, memória/resultado | 15/15 antes/depois; 580/580 pertinentes | 102 específicos são subconjunto; não somar essas contagens à suíte ampla |
| Typecheck sem incremental | Saída zero | Executado separadamente, sem mascarar erro com comando seguinte |
| Lint dos 26 arquivos TS modificados | Zero erros, 11 avisos | Avisos preservados e registrados em `lint-final.json`; não anunciado como zero avisos |
| Build final Next/webpack | Saída zero, 108 páginas | Env fictício, certificados do Windows; hash do diff igual antes/depois |

Falhas anteriores preservadas: a primeira regressão ampla teve três falhas
(4403 passaram, três falharam, sete ignorados). Duas guardas esperavam o catch
literal antigo; passaram a exigir também a marca de erro antes de devolver
array vazio. O DNA tinha 2448 caracteres; foi compactado para 2190, sem aumentar
o teto de 2200 nem retirar a distinção entre explicação, possibilidades,
estratégia escolhida, apoios/etapas e alternativas. A primeira repetição dirigida
ainda registrou um excesso intermediário de tamanho e foi preservada; a final
passou 45/45. As simulações foram pausadas com zero chamadas enquanto se ajustava
o pacote, e liberadas depois da verificação dirigida.

O primeiro build falhou ao baixar fontes Google por certificado. Retry com
certificados do sistema passou; o build final foi repetido com fonte funcional
congelada e também passou. Logs anteriores permanecem, sem chamar falha de
certificado de defeito da conversa. Nenhum build é deploy.

Na Web foi removida uma consulta inicial de BPs cujo resultado era atribuído
a `boasPraticasResult` e nunca consumido; a consulta efetiva continua no
recuperador compartilhado. Isso reduz uma consulta redundante nessa montagem,
sem alegação de ganho medido de latência. Não foi acrescentada chamada de IA,
consulta serial de classificação ou novo gravador de log ao turno.

## Parecer e próxima fase

**PASSOU COM RESSALVAS — integração técnica local do pacote C1/G04 congelado.**
Não é fechamento de G07: faltam C2, demais gates de produto e latência no
percurso real. Testes por canal não demonstram RLS/Postgres, transporte,
salvamento efetivo no runtime publicado nem uso semântico de fontes.

Liberada a comparação v1/v2 em bancada com o mesmo pacote, perfis fictícios e
pedidos/respostas preservados. Resultados editoriais e revisão da Karina são
provas próprias; não derivam do número de testes. A nova prioridade C2 cobre
todas as portas de escrita Web/WhatsApp, depois de reproduzir antes de corrigir.
Landing/demo, checkout e Stripe permanecem isolados; mudanças de contrato
compartilhado exigem reconciliação com a frente responsável, sem implantação
silenciosa. Nenhum gate foi formalmente encerrado nem produção alterada.
