# Execução paralela e integração da missão Ayla

## Consolidação C2 V3 — estado mais recente

Quatro vagas reais foram mantidas, com propriedade de arquivos e revisões
antes de integrar. Não foram criados worktrees/branches por agente. O
isolamento continuou por arquivos no checkout autorizado; nenhuma edição de
landing/demo/checkout/Stripe ou migração em produção.

| Frente | Responsável | Entrega e evidência mais recente | Dependência restante |
|---|---|---|---|
| A / integração e G07 | Principal | Três versões preservadas; V3 com 4.648 testes passados, zero falhas, sete pulados, TSC/lint/build e hashes aprovados. 17 Web/8 confirmações/2 adaptador WA repetidos | G00, latência real, portas legadas e avaliação semântica não encerrados |
| B / G01/G04 | `b_curadoria` | Inventário final, inspeção SQL/APIs comercial, diagnóstico dos dois contextos; depois revisão das fontes nas 16 respostas | Originais/aprovação editorial e falha nova em mercado-3 |
| C / G02 | `c_memoria` | Correções limitadas de contrato/fixture e compacto; 45 e depois 60 específicos, rodadas sobrepostas; diffs/baselines preservados. Depois revisão semântica das 16 respostas | Não prova todos os writers ou produção |
| D / G03/G08 | `d_conversa`, com execução final R2 assumida pelo principal | Preparação offline, primeiro braço 16HTTP200 e comparador estrutural de 32HTTP200. Solicitação de rede R2 sem retorno foi cancelada; ausência de processo/artefato conferida antes de o principal executar as 16 restantes | Parecer humano/semântico; não gerar aprovação automática |
| E / G05/G06 | Vaga B reaproveitada após revisão de sua entrega | Adendo documental C2 entregue, sem novo store/contrato comercial/implementação | Área reencontrável, escala e ciclo de feedback ainda pendentes |

Durante a API, app/testes/configuração ficaram congelados. C e B fizeram
revisões distintas em JSONs/documentos exclusivos; o principal é único dono
de fichas, quadro central e parecer final. Não houve cinco agentes simultâneos.
Baseline, falha DNS sem HTTP e solicitação de rede sem execução foram
preservados; não são respostas do modelo ou falhas da candidata mascaradas.
As seções seguintes registram a distribuição e os ciclos anteriores.

Próxima distribuição prevista, sem nova execução iniciada por esta lista:
principal A mantém provas somente leitura de G00 e integração; B conduz
revisão editorial/contextual de SEN-06/TRA-05 no mecanismo existente; C
prioriza as portas legadas ativas do inventário finito G02; D trabalha a
carga de mercado-2/4 e prepara nova comparação somente após correções,
novo freeze e checks. E conserva os contratos já entregues e volta à
primeira vaga liberada quando houver implementação autorizada dessa fase.
A prévia atual já pode ser examinada no G08; revisão da Karina, gates e
publicação continuam decisões separadas.

23/11/2026. Aprovação de Karina: quatro vagas, frentes A–D em execução e E
na primeira vaga liberada. Proibido publicar a conversa antes de sua aprovação;
preservadas as demais restrições de leitura e gates.

Antes desta distribuição, o agente principal alternava frentes e fazia algumas
leituras concorrentes; não havia subagentes. A sessão dispõe de quatro vagas
concorrentes contando o principal. Foram iniciados três subagentes reais com
`collaboration.spawn_agent`, sem criar chats ou automações.

| Frente | Agente | Propriedade exclusiva de escrita | Dependências e entrega |
|---|---|---|---|
| A, G00 e preparação G07 | `/root` | Evidências G00, bancada/relatório G04 de canais e documentos centrais | Leituras autorizadas de runtime e telemetria; separar prova de código, bancada e produção |
| B, G01 e preparação G04 editorial | `/root/b_curadoria` | `docs/analises/AYLA-G01-CONTRIBUICOES-2026-11-23.md`, `docs/documentos-ayla/catalogo-curadoria-2026-11-23.json`, novos scripts/outputs com prefixo g01-curadoria | Comparar livros/pós por tema/skill, com fontes, conflitos, leitura e limites |
| C, G02 | `/root/c_memoria` | `docs/analises/AYLA-G02-ESTADOS-E-PERDAS-2026-11-23.md`, novos scripts/outputs com prefixo g02-estados | Diagnóstico sintético sem rede; estados, etapas de perda e corpus de aceitação |
| D, preparação G03/G08 | `/root/d_conversa` | `docs/analises/AYLA-G03-SIMULACOES-COMPLETAS-2026-11-23.md`, novos scripts `g03-simulacoes*.mjs`, `outputs/ayla-g03-multiturn-20261123/` | Duas conversas de quatro turnos, fontes/pedidos/respostas e rubrica; não são aprovação |
| E, preparação G05/G06 | Próxima vaga após revisão de uma entrega | Caminhos exclusivos serão definidos no repasse | Combinado sugerido/aceito/recusado, tentativa/resultado e feedback distintos |

O worktree atual contém a candidata não commitada e é o ponto de integração.
Não foram criados branches/worktrees extras nesta distribuição: as entregas
são investigações, testes e artefatos em arquivos distintos; ninguém edita
código funcional em paralelo. Copiar a candidata para outros checkouts sem
versão congelada introduziria divergência. Se uma próxima fase autorizar
edições funcionais concorrentes, reavaliar isolamento de checkout antes delas.

PENDENCIAS, referência principal, SPEC, Core, JSON de unidades e skill instalada
nunca são propriedade de escrita de um subagente. Todos foram instruídos a
não publicar, não gravar acervo/Perfis reais e não enviar WhatsApp. C só usa
dados fictícios; D só pode chamar o provider para a bancada autorizada e deve
bloquear destinos externos de produção. A não depende de D para investigar,
e a curadoria B não espera G00. Os gates integrados mantêm suas dependências.

## Revisão obrigatória antes de integrar

Cada agente entrega lista exata de arquivos, comandos/resultados, dependências
e limites. O principal confere:

1. `git status`, caminhos alterados e comparação com o inventário inicial;
   nenhuma alteração em arquivo de outro responsável.
2. Conteúdo, hashes, origem dos dados e ausência de segredos. Modelo controlado,
   modelo real e produção identificados separadamente.
3. Dependências entre contratos e instruções; proposta não vira implementação
   ou aprovação humana. Nenhum gate fecha só por arquivos/testes locais.
4. Testes afetados, reprodução das provas e diferenças entre candidata local
   e SHA publicado. A evidência não pode depender de prompt paralelo ou
   recuperador inventado pela bancada.
5. Atualização central das fichas e gates somente depois dessa revisão. Sem
   merge/deploy automático. Liberar a vaga para E após revisão da primeira
   entrega; isso não significa fechar o gate correspondente.

Fechamento de ciclo informa resultados por agente, falhas e correções
necessárias, gates formalmente encerráveis, prova de produção e próxima
distribuição. O quadro G00–G10 acompanha cada atualização. Novos achados
fora do escopo são registrados, sem correção silenciosa.

## Segundo ciclo — correções locais autorizadas

A distribuição acima é o histórico da investigação inicial. Após autorização
expressa de corrigir falhas reproduzidas, houve edição funcional concorrente
em arquivos exclusivos no mesmo worktree, com responsável central pela
integração. O isolamento é por propriedade de arquivo, não por branches ou
worktrees de cada agente. Não se afirma isolamento Git que não foi criado.

| Frente | Agente e entrega | Estado / dependência |
|---|---|---|
| A / integração | Principal: consumidores, rastro, DNA, regressão, build e fichas | G00 continua bloqueado; revisar entregas locais e congelar pacote antes de modelo |
| B / G04 | `b_curadoria`: ranking/recuperador e testes diretos; revisão editorial em documento exclusivo | Entrega congelada: 182 testes de conhecimento, 66 diretos contidos; revisão de respostas D na próxima vaga |
| C / G02 e E | `c_memoria`: C1, 15 casos/580 testes pertinentes; depois proposta C2 | C1 congelada; E já entregue e revista com seis provas. C2 não edita módulos durante A/B |
| D / G03 e contratos | `d_conversa`: Core v2 e bancada A/B; contrato demo/conta/combinados/feedback | Executar braços sequenciais com fontes e pacote iguais; não aprova G03/G08 |

E ocupou a vaga de C depois da primeira entrega, como combinado; não é uma
quinta execução simultânea. O contrato comercial foi conciliado por D depois
de concluir sua preparação. B fez revisão independente das fontes corrigidas.
Cada agente informou arquivos, hashes, testes e limites antes da aceitação
local. Propriedade funcional detalhada e conflito do checkout original em
[integração](AYLA-INTEGRACAO-CORRECOES-2026-11-23.md).

O ensaio de modelo foi pausado com **zero chamadas iniciadas** quando a
regressão central detectou o teto do DNA excedido. O texto foi compactado
para 2190 caracteres, preservando o teto de 2200 e os critérios de conteúdo;
45 testes dirigidos passaram. Só então a execução foi novamente liberada.
O pacote fica congelado durante os dois braços. Nenhum código de produção,
landing/demo pública, banco real ou configuração foi alterado.

## Ciclo de investigação agrupada e integração conceitual da Biblioteca

Distribuição efetivamente usada em 23/11, quatro vagas incluindo o principal:

| Frente | Responsável e arquivos exclusivos | Trabalho e dependência |
|---|---|---|
| A / integração central | Root: referência/SPEC/PEND, mapa central da Biblioteca e candidatos documentais Core/formato/lacuna | Confere integridade e entregas; executa modelo real em sequência; não edita produção nem contratos comerciais |
| B / fontes e Biblioteca | `b_curadoria`: mapas B, auditoria de capacidades/canais e revisão G04 agrupada | Leitura dos contratos KBC em outro checkout; revisão de fontes efetivamente enviadas, sem aplicar quarentena |
| C / memória e experiência | `c_memoria`: mapa C, critérios AG e revisão semântica agrupada | Distingue escolha/aceite/tentativa/resultado; revisão de diálogos reais, sem editar escritores congelados |
| D / bancada | `d_conversa`: novos scripts e relatório de preparação/prova/exportação agrupada | Provas offline e rastreio; neste ciclo apenas root faz chamadas ao modelo. Não aprova semântica automaticamente |

Não há worktree novo ou isolamento Git inventado: o isolamento é por arquivos
exclusivos neste checkout, com fontes funcionais congeladas. As 668 fontes e
273 arquivos de verificação permanecem iguais aos manifestos C2 V3. A frente
E já tem os contratos/adendo G05/G06 entregues; não foi criada quinta vaga.

A leitura da frente Biblioteca não transfere a implementação de seu catálogo
para esta missão. O mapa R27 prepara fronteiras; repertório, UI, armazenamento
e contratos futuros aguardam a proposta atualizada. Não há implementação de
Caminhos Vivos, novo recuperador, memória ou skill.

Antes da candidata agrupada, a rodada r2 preservou nove respostas completas e
20 HTTP200; uma regeneração nativa no relato suficiente consumiu a chamada
reservada ao último produtor. Isso é falha do limite da bancada, não prova de
resposta completa ou defeito da API. D prepara versão nova, sem sobrescrever
runner/release/resultados originais; nenhuma resposta anterior será refeita
silenciosamente. Qualquer complemento deve conservar histórico, decisão,
pedidos e hashes, com revisão central antes de execução.
