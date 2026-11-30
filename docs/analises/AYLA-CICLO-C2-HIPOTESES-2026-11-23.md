# Ayla — C2 estrutural e qualidade da candidata integrada

**Estado mais recente — 23/11, após o A/B:** o pacote C2 V3 passou nos checks
locais: 4.648 testes, zero falhas, sete pulados; TSC/build e lint de
modificados (13 avisos). Fontes e testes/configuração ficaram imutáveis.
V1/V2 reprovadas foram preservadas. A/B v1/v2-r2 concluiu 32HTTP200 e 16
respostas completas; a candidata FALHOU em carga de execução/seleção de
fontes, com ganhos parciais em comunicação. Nenhum gate encerrado ou produção
alterada. [Prévia completa](../../outputs/ayla-g03-c2-20261123/SIMULACOES.md)
para revisão da Karina, sem autorização de publicação. Inventário de portas
final e limites operacionais em
[consolidação G07](AYLA-G07-C2-CONSOLIDACAO-2026-11-23.md). As descrições
intermediárias abaixo registram a evolução anterior, não substituem essa
fotografia nem comprovam que todos os escritores foram corrigidos.

23/11/2026. Continuação autorizada: corrigir falhas reproduzidas localmente,
inventariar todos os escritores Web relevantes, investigar os equivalentes
WhatsApp e repetir v1/v2 depois da integração. **Não publicar candidata,
alterar produção ou modificar contratos comerciais sem reconciliação.**

Base local, origin/main e SHA remoto conferidos antes das fichas:
`5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. Isso não mede o runtime atual.

## Autoridade e origem

O Perfil existente recebe contribuições versionadas nos próprios objetos de
domínio, com texto derivado, fonte autorizada no servidor, alvo, natureza,
certeza e datas separadas. Legado sem evidência permanece desconhecido; não
recebe autoria ou data de confirmação retroativas. Fila de propostas existente
é secundária: IDs são relidos; conteúdo/metadata do navegador não são a fonte.
Não foi criado segundo extrator, biblioteca ou armazenamento de fatos.

Identidade permanece nas colunas de `membros_atipicos`/`family_profiles`.
`updated_at` geral não preserva origem/data por atributo. A proposta escolhida
co-localiza metadata aditiva de identidade nessas mesmas linhas, em migração
local, mantendo CAS/recibo de uma linha. Não duplica nomes/nascimento num
segundo cadastro nem usa RPCs comerciais para isso. Nenhuma migração aplicada.

## Donos e isolamento

| Frente | Dono e propriedade | Estado / próxima entrega |
|---|---|---|
| Integração e G00/G07 | Principal: conversa Web, propostas/confirmador Web, fontes, contexto qualificado, documentos/fichas | Nove testes da conversa Web e seis do projetor; integração final ainda não congelada |
| G04 e C2 preferências | B: ranking/testes; depois preferências, enriquecimento/leitor de história, leitor lúdico/helper de interesses | G04 entregue/revisado; preferências em integração com o mutador único |
| Fundação/editor e cadastro | C: fatos/extrator/envelope/aplicador/editor; depois seis caminhos de onboarding/identidade | Fundação/editor testados; quote parcial reproduzida; onboarding baseline antes de correção |
| Diário e G03 | D: diário e dois formulários/confirmador; Core v2-r2 e bancada própria | Diário testado e revisado para prova de origem; Core preparado, sem nova rodada |

Há quatro vagas incluindo o principal. Não são cinco agentes simultâneos.
O mesmo worktree integra arquivos exclusivos; nenhuma edição concorrente do
mesmo arquivo foi autorizada. A frente da landing foi identificada no chat
`01a1f974-f90b-7460-bd83-4f3082aa7f86`, checkout original separado. Seus arquivos
foram apenas lidos; não houve merge/cópia. Onboarding compartilha o cadastro
após conversão: mudanças propostas são de persistência, mantendo APIs/UX
públicas e os blocos de OTP, aceite, trial, checkout, Stripe e envios isolados.

## Baselines e provas locais até este ponto

| Caminho | Antes reproduzido | Prova local / pendência |
|---|---|---|
| Conversa Web | Seis casos: fonte só Ayla aceita; controle estrito; metadata descartada; erro de leitura sobrescreve; controle de preservação; janela exclui novidade final | Nove regressões passaram, incluindo os seis, escopo de irmã, origem removida, retry e rota real no turno seguinte com provider controlado |
| Editor Perfil | Quatro diagnósticos: arrays perdidos; erro de escrita ignorado; zero linhas sem falha; decisão sem confirmação | 14 testes de actions passaram; fonte manual e mutador comum, histórico e CAS. Regressão final da frente C 480/480, com subconjuntos sobrepostos |
| Diário | Seis diagnósticos, incluindo polimento altera significado e sucesso com zero linhas | 33 testes passaram antes do refinamento de origem. Registro persistido antigo não comprova RAW familiar; novo recibo de origem está em revisão, não afirmar integração final |
| Preferências/história/leitura | Nove diagnósticos: perdas de chaves, datas renovadas globalmente, sugestão como gosto e leitura divergente | Helper e actions em teste; só a rodada final integrada poderá consolidar o resultado |
| Onboarding/identidade | Dez diagnósticos: reinicialização do Perfil, erros engolidos, primeiro filho escolhido, updates vazios e DOB exata fabricada a partir de faixa | Proposta e baseline preservados; guardas/preservação e metadata por atributo ainda em implementação |
| Citação parcial | Seis diagnósticos; quatro falhas de sentido e dois controles | “Talvez”, atribuição à Ayla, não tentativa e pergunta podem sumir da citação curta. Correção deve usar a cláusula da fonte autorizada, não apenas a substring |
| Contexto posterior | Campo gostos faltava no conjunto Web; achatamento familiar percorreria metadata | Listas de campo consolidadas; projetor qualifica origem/natureza/data e dá prioridade à retirada. Seis testes locais, sem IDs técnicos no texto ao modelo |

Nenhuma dessas contagens representa famílias, produção ou prova de RLS.
Subconjuntos não serão somados. Atualizações intermediárias de código compartilhado
podem tornar typechecks de outra frente temporariamente falhos; o resultado
consolidado deve ser executado depois do congelamento final, sem ocultar falhas.

## Conversa e referências

A/B anterior preservado: 16 respostas completas, 32 chamadas HTTP200 e doze
transições encadeadas no conjunto. O pacote C1/G04 foi congelado, com fontes
arquivadas para verificação mesmo após C2. **A candidata v2 FALHOU para
aprovação integral:** hipóteses estreitas na fila, intenção atribuída no
afastamento e lacunas de feedback. Não é teste de escrita de Perfil real.

Novo Core v2-r2, arquivo separado, preparado com os mesmos oito casos. A
próxima rodada depende de integração C2/G04, regressão e novo congelamento;
não trocar arquivos dentro de um braço nem usar seus resultados anteriores
como prova da candidata atual. A bancada usa o produtor experimental; Web
tem montagem própria de instruções. Sua igualdade não será inferida deste A/B.

G04: os três erros de comunicação e os quatro replays de mercado foram
corrigidos no ranking/recuperador existente, com contrastes positivos e
negativos. A revisão central repetiu 77 testes diretos e 23 dos canais. Não
foram aplicados overrides editoriais para obter esses resultados.

[Avaliação de quarentena](AYLA-G01-G04-QUARENTENA-DECISAO-2026-11-23.md) apresenta
os seis pontos pedidos, impactos em quatro skills e testes contrafactuais. As
duas unidades continuam apenas em proposta reversível: os originais precisam
revisão e as alternativas recuperadas depois de removê-las também não foram
homologadas. Fonte bibliográfica e associação à cobertura da pós são separadas.

## Produção e gates

### Integração de identidade e procedência — rodada atual

As oito invariantes pedidas são critérios de aceitação, ainda não garantia
multicanal: alvo sem escolha do primeiro filho; idade aproximada sem nascimento
fabricado; interpretação sem autoria familiar; confiança sem regressão por
reescrita fraca; sucesso apenas com recibo; origem/natureza/precisão/datas;
exclusão/correção respeitadas depois; isolamento dos membros. Legado sem fonte
é desconhecido, nunca família por inferência.

Diário: a nova captura autenticada conserva RAW e recebe atestado HMAC no
servidor depois da escrita conferida. Fila/confirmador verificam escopo,
conteúdo e captura; registros antigos sem prova não são promovidos a relato
familiar por `origem: app`. 48 testes específicos locais, lint e typecheck da
entrega passaram. Não há migração desse atestado nem prova de banco real.

Preferências/histórias/lúdico: 47 testes locais específicos passaram, incluindo
retirada parcial e pedido real ao provider controlado. Uma contraprova detectou
o resumo original de grupo recolocando `trens` após sua retirada. O projetor
central agora usa `projetarValorContribuicao`: `bola` conserva fonte/data,
`trens` aparece como retirado, sem alterar o original. Orçamento textual
separado da leitura integral: restrições/retirados primeiro, oito itens por
bloco, 160 caracteres por valor e 6k totais com aviso de omissão. Isso não mede
latência de produção.

Conversa Web: baseline mostrou que fila aprovada com Perfil removido recriava
a memória. A repetição agora exige recibo vigente no Perfil e não escreve.
Retirada/substituição posteriores são respeitadas. Outro baseline mostrou que
`Lia gosta de dinossauros` herdava o alvo Mila da conversa. Proposta e
confirmação conferem os nomes da cláusula contra membros autorizados, usando
o reconhecedor existente de foco. Cláusulas separadas mantêm a citação do alvo.
Isso não prova resolução universal de sujeito/nomes curtos pelo modelo.

Recência: seis de sete controles negativos falharam antes; datas gerais,
mensagem sem membro, preferência da mãe, fala atribuída à Ayla, data futura e
pedido de história não sustentavam interesse atual. O classificador deixou de
usar criação/edição geral como evidência; os três chamadores usam o leitor
canônico por item, com restrições/retiradas e família explícitas, sem nova
consulta/modelo no turno. Atualidade usa a data da fonte, não registro novo.
Os resultados antes/depois permanecem separados em `outputs/g02-c2-20261123`.

Onboarding ainda em implementação pelo agente C. Migração aditiva somente
local e condicionada à revisão do esquema, conflitos comerciais, compatibilidade,
rollback e aprovação técnica; APIs públicas preservadas. Corrida de duas
criações conversacionais reproduzida; índice parcial de idempotência proposto
apenas para esse fluxo, sem prometer eliminar corrida entre todos os fluxos.
Escritores remanescentes Web e identidade WhatsApp estão em diagnósticos
independentes; este texto não encerra o inventário nem G02.

Originais FOC-04/SEN-05: buscas autorizadas locais não os localizaram e o
conector Drive falhou antes da pesquisa. O adendo
`AYLA-G01-G04-ORIGINAIS-ADENDO-2026-11-23.md` separa inconsistência da unidade
de defeito global da obra. Nenhum PDF/hash/página primária foi comprovado;
quarentena não aplicada. Abstenção é resultado legítimo; segundo colocado
não é automaticamente substituta aprovada.

Nada funcional desta candidata foi publicado. Evidências de produção permanecem
as leituras datadas de G00: health/SHA/flags e destino da instância consultada,
com limites de vínculo server-side e execução por chamada. A primeira resposta
útil e a completa não foram medidas nos dois canais. Tempos do provider e da
bancada não substituem essa prova.

| Gate | Estado | Encerrável agora? / próxima ação |
|---|---|---|
| G00 | BLOQUEADO | Não; runtime/banco/instruções e latência real separados por canal |
| G01 | PARCIAL | Não; revisar fontes primárias, classificação/aprovação por revisão e Admin E2E |
| G02 | PARCIAL | Não; terminar todos os escritores Web, investigar/migrar equivalentes WA e provar releitura integrada |
| G03 | PARCIAL; v2 anterior reprovada | Não; comparar v1/v2-r2 depois de integrar correções |
| G04 | PARCIAL | Não; corpus corrigido não homologa acervo, substitutas, aprovação ou runtime |
| G05 | ABERTO | Não; contratos preparados, combinados/material ainda não entregues |
| G06 | ABERTO | Não; coleta/retorno de feedback ainda não integrados |
| G07 | PARCIAL | Não; repetir suíte completa, tipos, lint/build e provar migração/latência após todas as alterações |
| G08 | ABERTO | Não; Karina ainda deve revisar a versão integrada e seus diálogos completos |
| G09 | ABERTO | Não; publicação retida, dependente dos gates e aprovação |
| G10 | ABERTO | Não; candidata não publicada nem validada operacionalmente |

Pacote anterior C1/G04: 4413 testes, 4406 passaram, sete ignorados, zero falhas;
provider externo excluído por dependência registrada. Typecheck/lint/build
passaram naquele pacote. **Não é a regressão final de C2 em andamento.**

Veredito deste ciclo ainda em andamento: sem gate fechado. Próxima prioridade
é a integridade dos escritores Web e a integração dos leitores; as frentes
independentes de qualidade continuam sem aguardar G00 e sem liberar produção.
