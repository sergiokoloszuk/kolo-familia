# Auditoria de crenças — frente C

**PASSOU COM RESSALVAS como insumo editorial. Não está aprovado para incorporação.** Nenhum código funcional, banco, modelo, rede, dados familiares ou pendência foi alterado. A execução da skill `ayla-curar-referencias` foi de leitura e comparação local, sem testar consulta ou resposta da Ayla.

## Cobertura efetiva

| Fonte RAW integral | Linhas | Seção no consolidado | Criança | Adolescente | Adulto |
|---|---|---|---:|---:|---:|
| CRENCAS_AUTONOMIA_v01.md |1–137|938–1060|5|4|3|
| CRENCAS_APRENDIZADO_v01.md |1–125|1061–1171|5|3|3|
| CRENCAS_FOCO_v01.md |1–125|581–691|5|3|3|
| CRENCAS_ROTINA_v01.md |1–125|827–937|5|3|3|
| Total auditado | | |20|13|12|

Foram lidas integralmente as quatro RAW, incluindo exemplos, versões curtas, gatilhos, faixas, referências e as 12 linhas de adulto. Também foram lidas as regras, contagem e casas do consolidado, linhas1–89. O texto das quatro seções duplicadas confere integralmente com os RAW, removendo apenas CRLF/whitespace final e o separador editorial terminal `---`; os hashes normalizados estão no manifesto. Portanto são **45 entradas, não 90**.

Essa cobertura é do pacote recebido. Não comprova leitura do CAD original, Base44 v02 citado, fontes científicas primárias ou revisão de faixa. Os rótulos criança/adolescente são os do arquivo: alguns itens CR declaram também13–18; as contagens não são uma classificação etária mutuamente exclusiva.

## Conciliação por entrada

`MATRIZ-FRENTE-C.json` e sua versão MD classificam todas as45 entradas, sem lacunas: **7 EQUIVALENTES, 26 PARCIAIS, 1 NOVA no recorte examinado e11 CONFLITOS**. Cada linha tem localizador RAW/consolidado, relação com UUID/K-ID local comprovado, casa recomendada, contribuição e riscos.

EQUIVALENTE significa que a ideia já está representada; não é aprovação do texto inteiro, da faixa ou de seu uso em produção. CONFLITO pode ser na nova fala, no lastro citado **ou na BP antiga relacionada**. NOVA significa equivalência explícita não localizada neste recorte, não ausência comprovada no acervo remoto.

O corpus disponível tem372 BPs com UUID no snapshot,30 candidatas locais e78 K-IDs com mapeamento local. **Não localizei de-para dos aliases BP-AUT-13, BP-FOC-29 etc.** Os UUIDs relacionados foram conferidos por conteúdo, mas não foram apresentados como identidade desses aliases. `status=ativo` no arquivo não comprova runtime nem publicação atual.

## Achados que impedem importação direta

1. **K-ID inexistente:** ROT-AD-03 cita `K-EST-28`, ausente nas78 unidades; o conjunto K-EST vai até24. Não inventar esse ID nem tratá-lo como conhecimento publicado.
2. **K-IDs com conteúdo diferente do citado:** AUT-AD-02 e ROT-AD-01 atribuem “porto seguro” a `K-EST-18`, que é escolhas com imagens/objetos para criança. AUT-AD-03 cita `K-EST-02` para teoria de busca de novidade/risco, mas ele trata de interesses como ponto de partida infantil. K-REG-05 não é tese sobre consequências negociadas; proíbe linguagem de obediência/manipulação. As relações parciais são úteis, mas não sustentam a citação literal.
3. **Adolescente não é necessariamente novo:** já há BPs13–18 sobre rotina cocriada (`21f6c74b…`, `76070b55…`), interesses como ponte (`2fda93df…`, `886ea8aa…`), ajuda disponível (`121184de…`) e privacidade (`185d7d10…`). Priorizar enriquecimento/curadoria e referências compartilhadas.
4. **Alegação de novidade refutada:** adulto ROT-A06 diz que as BPs não trazem avisos repetidos. A BP `80d01480-4baf-4add-b316-b91cdb75b0ad` já contém avisos10,5 e1 minuto. A curadoria deve preservar pertinência e adaptar, não torná-los calendário universal.
5. **Foco/interesse e capacidade:** a proposta de não retirar apoio porque há interesse é pertinente, mas conflita com `401a4f40…`, que afirma “o problema não é capacidade, é significado”. Não resolver a generalização da família substituindo-a por uma explicação certa do sistema.
6. **BPs relacionadas precisam curadoria própria:** `9fc168d2…` promete30min de foco e inclui peso nas costas; `e373728b…` tem faixa/título de adolescente e corpo sobre rolar/gatinhar; `121184de…`, `953022cd…` e `09d5ff28…` usam explicações neurológicas/causais generalizadas. Encontrar uma BP semelhante não permite reaproveitá-la inteira nem comprova segurança. Não recomendei suas ações como orientação.
7. **Hipóteses viram certezas nos exemplos:** AUT-AD-01 explica a recusa como desejo de ser dono das coisas; AUT-AD-04 afirma que retirar tudo faz esconder; FOC-AD-03 presume metacognição pela idade; ROT-AD-02 diz que adolescente faz de conta que não liga. Manter explicações alternativas e respeitar o que foi realmente relatado.
8. **Os exemplos não são histórico:** “tentou dois jeitos”, “agora lê a placa”, “explicou o jogo ao primo”, lanche/banho de espuma ou consequência de duas semanas precisam ser claramente exemplos condicionais. Não podem entrar no Perfil, resumo ou evolução como episódios reais.
9. **Oscilação versus perda:** APR-CR-02 normaliza esquecer algo já sabido. Reusar a distinção de `K-EVO-03`; não banalizar perda persistente/súbita. Isso não autoriza ativar qualquer unidade K-SEG retida nem aprovar o texto de encaminhamento do cabeçalho.
10. **Cansaço:** toda versão curta inicia “Se der”, mas algumas recolocam primeiro passo junto, preparar material ou adaptar atividade. Depois de uma recusa/redução explícita, o sistema deve preservar o estado; reduzir a tarefa por frase não prova viabilidade. Conversar/compreender e nenhum passo continuam possíveis.

## Casas e duplicação

As casas infantis do consolidado são uma boa organização editorial: pedir ajuda em AUT-CR-02; métodos próprios em AUT-CR-03; erro/perfeição em APR-CR-01; fazer tudo/nada em FOC-CR-05; descanso no dia em ROT-CR-05; pedir pausa comunicativamente em COM-CR-04. São lentes de consulta, não13skills novas nem cópias de conteúdo por pasta.

Proponho uma representação compartilhada para **capacidade de quem cuida**, enriquecendo o repertório existente K-CONV-05/K-EVO-06 e ligando Foco, Rotina e Aprendizado; `meu_bem_estar` pode ser a casa editorial se a usuária confirmar, sem criar outra skill. Preservar público/contexto: uma unidade compartilhada não autoriza aplicar a mesma estratégia infantil a adolescente ou cuidador.

AUT-AD-02 e ROT-AD-01 podem compartilhar participação em regras/rotina, mas limite de segurança não é o mesmo objetivo que agenda semanal. FOC-AD-03 e AUT-CR-03 compartilham respeito a métodos, mantendo adaptações por público. APR-AD-03/FOC-CR-04 e adulto APR-A05 compartilham interesse como ponte **sem apagar barreiras**. A matriz registra essas relações para evitar duplicação desnecessária.

## Menor próximo passo recomendado

Conservar os RAW e o estado de rascunho. Obter de-para alias→UUID e os trechos/localizadores originais CAD/Base44 antes de alegar lastro verificado; corrigir as citações inconsistentes; revisar as11 linhas em conflito e as BPs antigas que as contradizem. Enriquecer primeiro as unidades equivalentes/parciais, preservando público, hipótese versus fato, condições de aplicação e recusa/disponibilidade. Só depois avaliar a única contribuição nova proposta (retomar rotina sem compensar todos os passos) e preparar testes contrastivos em frente própria.

Regras transversais a conciliar com PEND-098: crença não é troca automática de frase negativa por positiva; observação não prova pensamento; pedir somente o que muda orientação; memória real pode oferecer contraprova, jamais conquista inventada. Faixa “todas” continua proposta e idade ausente é incerta, não aprovação universal. Cabeçalho genérico de risco e formato de quatro frases/pergunta obrigatória precisam revisão: não substituem o mecanismo de segurança atual nem a condução adaptativa aprovada.

**Estado final:** auditoria editorial entregue; sem testes de produto, sem integração e sem produção comprovada. Nenhuma PEND foi editada; encaminhar achados ao responsável central para PEND-098/PEND-100 e G01/G03/G04.
