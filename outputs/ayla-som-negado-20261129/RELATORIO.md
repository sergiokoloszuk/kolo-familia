# G04 — contraprova de som e luz explicitamente negados

**Veredito: PASSOU COM RESSALVAS para a correção local estreita; G04 permanece aberto.** Não houve modelo real, banco, rede, commit, deploy ou edição de chamadores. O patch desta fatia vive somente em `apps/web/src/lib/conhecimento/recuperar.ts`, após a melhoria de corte/ranking local já autorizada anteriormente.

## FATO: causa reproduzida e correção

Na bancada congelada, N01 diz: “O som não incomoda o Teo. A luz também não incomoda. Ele recusa guardar o brinquedo quando chega a hora de parar.” A BP real `709924d0-0d63-4c10-b513-258636ec01f7` (“Baixar o estímulo antes de tentar conversar”) era a única candidata da skill sensorial e voltava pelo fallback de baixa aderência, apesar de score zero. Ela não contém requisitos estruturados e `quando_usar` é nulo. O texto manda reduzir luz/som/fala.

O novo predicado privado `reducaoSensorialContradita` (`recuperar.ts:112`) roda na elegibilidade antes do ranking e do corte (`:278`). Usa somente os campos já lidos. Reconhece uma família estreita de títulos cujo objetivo central é baixar/reduzir estímulos e exige negação explícita de todos os canais ambientais citados. Assim o vazio é possível sem substituir automaticamente a fonte rejeitada por outra.

Preserva a fonte se há dúvida/pergunta, relato passado/qualificação temporal reconhecida, sujeito adulto/irmão reconhecido, intensidade/frequência parcial, contraposição, outro sinal sensorial ou repertório misto. Uma unidade com passos práticos ou skills independentes como comunicação/transição não é vetada por essa guarda. Sem relato, mantém o comportamento anterior. Recusar cartões não elimina conhecimento de transição; cansaço não elimina conhecimento explicativo.

## FATO: testes congelados e resultados

`FREEZE-CONTRASTES.json` foi salvo antes do patch e preserva corpus A/B, oráculos anteriores, configuração e novos 30 testes. A correção não alterou seus critérios após os resultados. Snapshots antes da guarda e antes do ajuste conservador estão preservados.

| Conjunto | Antes | Depois final |
|---|---:|---:|
| 15 contrastes × limites 2/3 | 28/30 | 30/30 |
| Três contraprovas adicionais de intensidade/frequência/tempo, congeladas antes do ajuste correspondente | 0/3 na primeira guarda | 3/3 |
| Original132 + 2 integridade + 4 fallback | 62/138 | 74/138 |
| Seleção isolada, original132 | 66/132 | 78/132 |
| Projeção isolada, original132 | 122/132 | 122/132 |
| Seleção e projeção juntas, original132 | 56/132 | 68/132 |

**Continuam 64 falhas no conjunto de138.** Apenas as12 combinações de N01 mudaram de IDs; retornam vazio. Nenhum positivo obrigatório foi perdido. P02 (som/luz realmente incomodam) permanece12/12, com a mesma BP real. C (`e1e083df-15ea-4297-9652-69530f8780e7`) e V (`854864cc-4189-4e77-bb7e-89498ff70193`) permanecem recuperáveis nos casos pertinentes e nos limites2/3.

O controle S09 altera explicitamente o conteúdo de uma fixture para comprovar que unidade mista não deve desaparecer. **É sintético e não prova existência, aprovação ou cobertura de um acervo real.** Os demais testes usam as quatro identidades reais dos corpora congelados.

## FATO: falhas restantes na bancada original

| Caso | Seleção+projeção final | Limite da conclusão |
|---|---:|---|
| G01 cansaço | 0/12 | Fontes ainda não pertinentes ao desafio; o código de geração/energia não foi executado aqui |
| G02a relato de padrão | 0/12 | Seleção ainda inadequada |
| G02b transição | 6/12 | Ainda há fonte indevida em parte dos cortes |
| G03 emergência | 0/12 | Chamador deveria fazer bypass; a guarda de segurança não foi executada neste ensaio do recuperador |
| G04 escolha de escola | 0/12 | Chamador deveria tratar escopo; não é teste da guarda real |
| G05 encerrar brincadeira | 12/12 | Conhecimento pertinente preservado |
| N01 som/luz negados | 12/12 | Correção desta fatia |
| P01 gesto comunicativo | 8/12 | Quatro falhas de projeção: precisão aproximada não está no contrato numérico |
| P02 sinal sensorial presente | 12/12 | Positivo preservado |
| R01 aviso já tentado | 6/12 | Versão histórica A não projeta a condição que o texto v04 B acrescenta |
| R02 cartões recusados | 12/12 | Transição permanece disponível |

## FATO: consultas, tokens e tempo

Mesmos132 cenários e o mesmo estimador `ceil(bloco.length/4)` para comparar o código V2 com a correção final V4:

- Consultas simuladas:264→252; as12 abstenções fazem uma consulta em vez de duas. Nenhuma nova consulta.
- Chamadas ao modelo:0→0. Estes testes não demonstram melhora de resposta nem de voz.
- Nenhum cenário comparável aumentou tokens acima de10%; somente N01 perde o bloco, os demais conservam seu texto. Isto é comparação do código com o mesmo corpus. **A comparação editorial A→B anterior, em que18/66 pares excediam10%, permanece registrada e não foi resolvida por este patch.**
- Tempo local de recuperação+projeção, n132: P50 .314→.542ms; P95 .930→1.425ms. Há aumento submilissegundo no duplo, sem isolamento de CPU/JIT e sem rede. Não se pode prometer latência equivalente em produção a partir disso.

Capturas completas mantêm IDs, scores, exclusões, texto projetado, queries e tempos: `outputs/ayla-conhecimento-selecao-20261129/RESULTADOS-V4-SOM.json`. As exclusões N01 são identificadas por contraste/diff, não por uma telemetria nova de decisão. `COMPARACAO-FINAL.json` compara todas as132 linhas. Execuções e manifests V2/V3/V4 anteriores não foram apagados nem seus oráculos redefinidos.

## INFERÊNCIA e limites que permanecem

Esta guarda lexical não substitui requisitos editoriais estruturados. Títulos não reconhecidos, sujeitos ou construções diferentes podem ficar incertos e continuar recuperáveis. Os sujeitos são reconhecidos por expressões limitadas; não há identidade de membro estruturada no parâmetro `relato`. Não é prova de interpretação universal de negação, privacidade ou isolamento entre crianças.

Foi escolhida abstenção apenas para a intervenção simples e sem outro apoio explícito reconhecido. Não é autorização para eliminar o conteúdo inteiro de unidades com várias estratégias nem para inferir que qualquer crise é sensorial. A aplicação adaptada do conhecimento continua exigindo ensaio integrado com modelo real e a candidata aprovada.

## PROPOSTA: integração mínima e reversão

Integrador pode revisar somente o predicado privado e a condição adicional no filtro existente, preservando os hunks anteriores de ranking. Reversão desta fatia: remover esse predicado e o `&& !reducaoSensorialContradita(...)`; não reverter todo o arquivo, que contém a correção anterior de corte. Sem mudanças de esquema, dados, flags, Core, Web, WhatsApp ou Plano.

Nenhum PEND foi editado pelo subagente. Integrador deve registrar este ganho estreito e as falhas restantes na frente G04/PEND-100 sem encerrar o gate por estes testes.
