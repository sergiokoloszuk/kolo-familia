# Ayla — validação consolidada C2 e liberação da prévia

23/11/2026. Coordenador principal. Somente desenvolvimento e bancada
sintética. **Nenhuma publicação, configuração de produção ou migração aplicada.**

## Versões e integridade

HEAD, origin/main e SHA remoto conferidos às 18:52 UTC:
`5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. Alterações locais não estão
nesse commit. O SHA remoto não comprova o runtime de uma requisição.

| Pacote | Fontes funcionais congeladas | Resultado |
|---|---|---|
| C2 V1 | 667; `0103e064b426b3e441bcf990d0c60ff5912981e3dada572d5bbd685365460ab7` | **FALHOU**: ampla com 11 falhas; build com dependência Node no cliente |
| C2 V2 | 668; `0cc9ab89dc867141fe5e26b404ec8a6500fe0fc17450f0724efe01a3daa85a08` | **FALHOU**: 4.642 passaram, seis falhas, sete pulados; TSC/build passaram, lint com um erro/13 avisos |
| C2 V3 | 668; `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7` | **PASSOU COM RESSALVAS para a bancada**: 4.648 passaram, zero falhas, sete pulados; TSC/build passaram, lint zero erros/13 avisos |

Diretórios separados `outputs/ayla-g07-c2-20261123` e
`outputs/ayla-g07-c2-v2-20261123`: conteúdos e hashes por arquivo,
execução/saída de cada ferramenta, sem substituir V1 por V2. V2 inclui também
manifesto de testes, configurações, dependências e migração, hash
`3d25a58e075b62daec579cd6f7614fa8b1c6403530121d5374719981bfcc2d7e`.

V3 está em `outputs/ayla-g07-c2-v3-20261123`; seu manifesto de 273
arquivos de verificação tem hash
`fd169258b972a09c6a3902b79b5aeb9b29a9cf95598bbd9db92e2f73f8b6a412`.
Os quatro checks finalizaram com aplicação/testes/configuração imutáveis.
`integracao-revisada.json` confere deltas V1→V2 e V2→V3: na última,
somente o componente de rotina visual mudou funcionalmente (`Link`,
mesmo destino/aparência, sem prefetch). Cinco testes tiveram ajustes de
asserção de formato e fronteira do banco simulado, com corpos V2/diffs
preservados no manifesto C V3. Nenhum writer foi ampliado nesta rodada.

O runner confere integridade antes/depois de cada etapa. Usa credenciais
fictícias e bloqueia rede externa; o build permite somente GET das fontes
Google. Resultados de ferramentas não são provas de produção ou do modelo.

## Falhas reproduzidas e correções limitadas

V1: **4.648 casos; 4.630 passaram, 11 falharam, sete pulados**. O arquivo de
provider externo permanece excluído pela PEND-214; não foi alterado. Tipos
passaram; lint V1 teve zero erros/12 avisos nos arquivos então modificados.
Primeiro build no sandbox falhou com DNS/EPERM; repetição autorizada fora
dele revelou falha real de compilação. Esse resultado está preservado em
`build-v1-elevado-node-crypto.json`.

| Grupo | Causa e solução | Evidência local independente da ampla seguinte |
|---|---|---|
| Três timeouts | Fábricas service-role e SDK auxiliar saíam da fixture, consumindo retries. Controladas somente essas fronteiras nos três testes; mesmos casos/tetos e guarda de zero fetch. Parser e persistência principais continuam reais. | D: mesmos 20 casos passaram; limites em [revisão](AYLA-G07-STACK-VALIDACAO-2026-11-23.md) |
| Seis falhas de contrato/fixture | Extrator antigo descartava `.fato`; fixture sem `updated_at`; esperava duas leituras/upsert em vez de uma leitura/CAS. DOB legado era tratado como exato e AST procurava insert depois da delegação. Fixtures agora usam fontes/atos reais controlados; negativos preservados e ampliados. | C: 45/45, TSC/lint específicos zero; [comparação dos diffs](AYLA-G02-C2-REGRESSAO-C-V2-2026-11-23.md) |
| Placeholder familiar | Projeção qualificada contornava `achatar` pelo curto-circuito de `??`. Filtrar o legado original antes do rótulo; envelope canônico nunca cai no flatten de fallback. | Root: teste do pedido real ao provider controlado; [diagnóstico independente](AYLA-G07-CONTEXTO-DIAGNOSTICO-2026-11-23.md) |
| Domínio ESCOLA omitido | Identidade qualificada repetia texto e consumia o teto. Opção compacta reutiliza o qualificador, conserva origem/precisão e não aumenta 1.200 caracteres. | Root: mesmos 12 domínios curtos e poda progressiva; 102/102 nos quatro arquivos relacionados, sem alterar suas assertions de conteúdo |
| `node:crypto` no cliente | Formulário importava função textual do módulo que passou a depender do leitor servidor. Helpers textuais movidos sem alteração de corpo para `ludico/texto-rotina.ts`; módulo antigo reexporta para compatibilidade. | Testes de parser preservados; a prova final exige build no novo pacote |
| Lint V2 | Componente agora revisado contém link interno `<a>`. Mesmo erro reproduzido no conteúdo original de HEAD via stdin. | `lint-baseline-head.json`; não ignorado nem suprimido. Eventual correção exige outra versão |

Na V2, cinco falhas cobravam o texto completo do formatador no leitor que
agora usa compacto. V3 mantém DOB e qualificação de origem/precisão na mesma
linha e os negativos de idade exata/irmã; não voltou ao cálculo sobre legado.
A sexta falha foi reproduzida com credenciais fictícias: a fábrica de banco
interna escapava da fixture. O teste agora redireciona somente essa fronteira
ao mesmo BancoMemoria e exige zero fetch; escritor/loaders e debounce de
dois turnos reais de dez segundos permanecem. **60/60** específicos passaram
com o mesmo ambiente, sem aumentar 30 segundos. [Revisão C V3](AYLA-G02-C2-TESTES-C-V3-2026-11-23.md).

Repetidos no pacote V3: **17/17 Web**, **8/8 confirmadores Web/WA** e
**2/2 adaptador escritor WA**, saídas próprias na pasta V3. A ampla de
**4.655 casos** passou com **4.648 aprovados, zero falhas e sete pulados**,
mesmo conjunto de pulados da V2; provider externo segue excluído pela PEND-214.
TSC/lint/build: saída zero. Lint examina TS/TSX modificados/novos, com 13
avisos; não representa lint de todo o legado do repositório.

Não somar 20/45/102 aos resultados amplos: são subconjuntos e rodadas
distintas. O primeiro reteste compacto ainda falhou em ESCOLA e foi
preservado; só o segundo reteste direto passou. Não são estatísticas de
famílias, latência ou qualidade semântica do modelo.

## Portas cobertas e legados fora da prévia

[Inventário unificado](AYLA-G02-INVENTARIO-UNIFICADO-FINAL-2026-11-23.md)
é a relação por porta, fonte, recibo e leitor. Conversa/propostas Web,
editor, diário RAW novo, preferências, cadastro/identidade e adaptador
unificado WA têm provas locais específicas. São testes em banco controlado,
não instalação Postgres/RLS/runtime dos dois canais.

Permanecem fora da cobertura integral: experimentos WA e seu resultado
padrão; transições de rotina que herdam resultado antigo; conflitos
automáticos; diário/check-in WA legado; extração de eventos e dedup; ETL
INSERT-only/atribuição tardia/correção/retirada; backfill; padrões manuais;
histórico/outbound e continuidade de artefatos/avatares. O “sim” legado
ganhou writer/recibo C2, mas o vínculo com a pergunta certa continua aberto.

Essas portas **impedem encerrar G02**. A prévia de conversa usa Perfil
fictício explícito e histórico encadeado, não executa esses escritores nem
promete aprendizado/combinado/feedback persistidos. Portanto suas falhas
não são corrigidas nem validadas pela simulação. Podem afetar a experiência
real e precisam de seus próprios percursos antes de publicação.

## Migração e integração comercial

`20261123170000_identidade_proveniencia.sql` permanece local: duas colunas
JSONB nas linhas canônicas e índice parcial de idempotência conversacional;
nenhum backfill de autoria ou nascimento. Oito ensaios de identidade em
PostgreSQL WASM isolado passaram. Dois ensaios DDL com snapshot comercial
0098 passaram nas duas ordens; RPCs/OTP não foram executados.

[Compatibilidade](AYLA-G07-COMPATIBILIDADE-MIGRACOES-2026-11-23.md) registra
hashes de 0087/0088/0098 e seis APIs. Wrapper/helper de onboarding devem ser
integrados juntos: ator opcional no tipo é exigido em runtime. Não houve
merge do checkout comercial ou alteração de landing/demo/checkout/Stripe.
Schema parcial, roles/FK simplificados, sem PostgREST/auth/RLS real ou corrida
multiconexão: não é aprovação técnica para migrar produção.

Rollback deve preservar colunas e histórico, reverter escritores/leitores
coerentemente e avaliar índice em separado. Não restaurar reversor legado de
adaptação que sobrescreve o domínio inteiro. Migração só após revisão do
schema instalado, integração comercial, plano revisado e autorização aplicável.

## Produção e gates

Última prova pública preservada: dois healths às **19:07 UTC** com SHA `5003f3c`,
em `outputs/ayla-g07-c2-v3-20261123/health-publico.json`. A tentativa no
sandbox falhou em DNS e foi preservada separadamente como falha, sem SHA;
o reteste autorizado exigiu retorno válido antes de registrar confirmação.
É baseline da
produção, não esta candidata. Health/flags e callback Z-API não comprovam
banco/instruções efetivos por invocação ou leitura de livros/pós no turno.

[G00](AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md) permanece
**BLOQUEADO**. Métricas históricas de geração não medem primeira resposta
útil/resposta completa; não há garantia de latência da candidata em produção.

| Gate | Estado / falta | Pode encerrar? |
|---|---|---|
| G00 | BLOQUEADO: runtime/banco/instruções e útil/completa por canal | Não |
| G01 | PARCIAL: originais/revisão editorial e expansão Admin E2E | Não |
| G02 | PARCIAL: portas legadas, integração e prova operacional | Não |
| G03 | PARCIAL: A/B executado; candidata FALHOU em mercado-2/4 | Não |
| G04 | PARCIAL: novo erro editorial/contextual em r2 mercado-3; primárias/runtime pendentes | Não |
| G05 | ABERTO: contratos/auditoria preparados, área não implementada | Não |
| G06 | ABERTO: contratos/auditoria preparados, ciclo de feedback não implementado | Não |
| G07 | PARCIAL: V1/V2 falharam; V3 passou nos checks locais. Latência/operação pendentes | Não |
| G08 | ABERTO: conversas completas entregues; revisão da Karina pendente | Não |
| G09 | ABERTO: publicação retida | Não |
| G10 | ABERTO: operação pós-publicação não exercitada | Não |

Veredito técnico da V3: **PASSOU COM RESSALVAS**, apenas para a comparação
sintética. [Liberação conferida automaticamente às 19:05 UTC](../../outputs/ayla-g07-c2-v3-20261123/liberacao-previa.json)
exige quatro saídas zero, hashes antes/depois, mesmos pulados e retestes dos
caminhos afetados. Os limites das portas legadas foram apresentados antes de
liberar o modelo. Máximo 32 chamadas, sem produção, mensagens reais ou banco
remoto. A prévia não fecha G02/G07 nem autoriza publicação; aprovação humana
G08 e provas dos demais gates permanecem obrigatórias.

## Resultado integrado de conversa e fontes

O A/B terminou com **32 HTTP200, oito respostas por braço e seis transições
integrais por braço**. Modelo confirmado nos pedidos e retornos:
`gpt-5.6-luna`. Código, Core de cada braço, corpus, fixtures, recuperador e
dependências foram conferidos; o Core é a alteração planejada entre braços.
O histórico gerado passa a diferir naturalmente. Zero chamadas adicionais
foram feitas pelos revisores.

**Veredito da candidata: FALHOU para aprovação integral.** Os checks técnicos
não detectam sozinhos essas falhas semânticas:

1. Mercado-2 continua dividindo a execução entre previsão, pausas e
   participação, embora a mãe peça escolher uma mudança viável. A explicação
   de hipóteses é útil; precisa preservar profundidade e reduzir a carga de
   execução. Contingência de segurança não foi contada como tarefa rotineira.
2. Mercado-4 anuncia “uma mudança só”, mas inclui outra narração/ação e
   brinquedos a levar depois da recusa de preparação. A sacola com três
   animais não foi informada. O contraste fila/corredores precisa orientar a
   escolha entre hipóteses antes de mais uma tentativa genérica.
3. Mercado-3 enviou BP-SEN-06 (metadados 4–6, versão de conversa sobre bebês)
   e BP-TRA-05 (objetivo pós-crise/trauma diverso da decisão de viabilidade).
   O texto final não repetiu esses elementos, mas seleção/contexto falharam.
   Duas leituras de versão/status coerentes não equivalem à revisão editorial.

Há ganhos locais: comunicação-1 r2 esclarece que não é necessário falar para
continuar; comunicação-2 desenvolve brincadeira inteira; recusas e ausência
de tentativa são preservadas. As ressalvas incluem opções numerosas para
entrar na brincadeira e a frase causal “o que ajudou” quando só houve relato
de participação/satisfação. Não foram inventadas estrelas ou gravações.

Fontes efetivamente incluídas: recortes L02 de *Me Ajuda a Falar* e L03 de
*Cérebro Singular*. O *Manual neurodivergência* não apareceu nesse corpus.
Bibliografia de outras BPs e associação à matriz não comprovam leitura dos
originais da pós. Aprovação dos recortes apenas para teste não ativa o acervo.
Nenhuma quarentena, retirada de unidades ou mudança do recuperador foi feita
para melhorar artificialmente os resultados.

### Entregas concretas para G08

- [16 respostas integrais, critérios e pareceres](../../outputs/ayla-g03-c2-20261123/SIMULACOES.md).
- [Comparação por turno e limites](../../outputs/ayla-g03-c2-20261123/COMPARATIVO.md).
- [Parecer independente de conversa](AYLA-G03-C2-REVISAO-C-2026-11-23.md) e
  [de referências](AYLA-G04-C2-REVISAO-B-2026-11-23.md).
- [Prova estrutural e operação](AYLA-G03-C2-AB-PROVA-ESTRUTURAL-2026-11-23.md):
  DNS sem HTTP foi separado; uma solicitação de rede sem retorno foi
  cancelada, ausência de processo conferida e somente então as 16 chamadas
  restantes foram executadas uma vez pelo principal. Não foi observada
  rejeição automática ou erro HTTP dessa solicitação não iniciada.

O documento foi conferido contra cada texto original: 16/16 presentes sem
corte, hashes em `verificacao-documento-completo.json`. Respostas anteriores
continuam preservadas em suas pastas, sem reescrever comparações históricas.

**Próxima prioridade:** corrigir carga de execução e seleção editorial por
objetivo, com os novos casos negativos/contrastes legítimos, sem alterar o
pacote congelado nem aplicar quarentena sem a revisão exigida. G02 conserva
seu inventário finito de legados; G05/G06 podem seguir preparação, sem serem
precondição inventada para mostrar esta prévia. A avaliação de Karina continua
pendente. Não publicar.

**Pendências reconciliadas nesta consolidação:** PEND-100, PEND-106,
PEND-185 e PEND-254 atualizadas, sem novo ID e sem baixa. Fichas/index
preservados e verificados; alterações de ciclos anteriores continuam no WIP.
HEAD local/origin/remoto `5003f3c`, checkout separado da frente comercial;
nenhum commit/push/deploy/migração em produção.
