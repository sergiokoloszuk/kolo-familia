# Kit de espera

Estado em 02/12/2026: **PUBLICADA · AGUARDANDO AVALIAÇÃO DE KARINA NO APP**.

Referência visual: `C:/Users/karin/Downloads/ludico5.html`, SHA-256
`EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.
Karina aprovou o escopo e o visual antes da implementação.

## Nível

**CRÍTICA.** A atividade não persiste dado e não usa IA, mas exibe a criança
ativa e precisa provar que a troca entre irmãos limpa o estado local anterior.

## Contrato da atividade

- Rota canônica: `/ludico/kit-espera`.
- Entrada visível no hub do Lúdico e no mapa da Ajuda.
- Contextos locais: Consultório, Restaurante, Fila e Viagem de carro.
- Os contextos ajudam a família a situar o uso, mas não são salvos.
- Quatro atalhos, todos funcionais:
  1. Cronômetro abre o Timer com tema `lagarta`, duração de cinco minutos e
     retorno ao Kit.
  2. “Eu vejo com meus olhinhos” oferece uma rodada por cor, aceita apontar
     como resposta e permite trocar de papel.
  3. Cartões para pedir mostram Pausa, Água, Banheiro e Barulho demais; a
     tela mantém visível que são apoio para casa e não substituem CAA ou
     comunicação alternativa indicada por profissionais.
  4. Mini-história abre “A espera no zoológico”, com cinco páginas e as
     ilustrações do protótipo aprovado. O texto usa o nome da criança ativa,
     sem inferir gênero ou afirmar que ela “sabe esperar”.
- Cada subatividade tem retorno explícito ao Kit.
- A tela informa que o lugar escolhido e o ponto da atividade não ficam
  guardados ao sair. A migração `0102_ludico_apoios.sql` não é aplicada.

## Portões

| Portão | Estado | Prova/limite |
|---|---|---|
| P1 · Problema e dono | PASS | Quem cuida reúne apoios rápidos para uma espera; a criança usa as pistas visuais. A frase que deixa de dizer é “não tenho nada à mão para atravessar esta espera”. |
| P2 · Descoberta | PASS local | Cartão no Lúdico, rota canônica e mapa da Ajuda. A publicação ainda depende do aceite visual final. |
| P3 · Conversa e dados | PASS | Zero perguntas antes do primeiro valor; o único dado lido é a criança ativa já cadastrada. |
| P4 · Jornada e canais | PASS Web | Hub → Kit → apoio → Kit. WhatsApp e Plano não fazem parte desta fatia e não são prometidos na interface. |
| P5 · Identidade | PASS por desenho | Consulta restrita ao `family_account_id`; `ConteudoDaCrianca` bloqueia a troca e o cliente é remontado pela chave do membro. Falta a prova visual final. |
| P6 · Continuidade | NÃO SE APLICA | O Kit é deliberadamente efêmero nesta fatia. Não há artefato para reencontrar; a ausência de persistência é informada antes do uso. |
| P7 · Falha e medida | PASS por desenho | Não há chamada paga ou escrita. Eventos medem abertura, contexto, atalho e conclusão da história; falha das imagens preserva o texto pelo `alt`, mas a build precisa provar os arquivos. |
| P8 · Prova e entrega | PASS técnico | 187 testes do Lúdico e regressão completa com 4.965 aprovações e sete ignorados; TypeScript, lint focal e build das 114 páginas passaram. Comparação desktop e viewport 390 × 844 sem overflow horizontal. Karina dispensou a revisão prévia por urgência e autorizou publicar para avaliar depois. O health serviu `6a8abd9d` em `production`, com banco saudável; smoke autenticado com Mario comprovou os quatro apoios e o retorno do Timer. Falta somente a avaliação posterior de Karina. |

## Estados

`kit` → `olhinhos` · `cartoes` · `historia` → `kit`.

O Timer é uma rota existente, recebe parâmetros em allowlist e volta para o
Kit. Recarregar ou trocar de criança sempre volta ao estado inicial, sem
mostrar por instantes a tela do irmão anterior.

## Rollback

Remover a entrada do hub, a rota `/ludico/kit-espera`, os cinco assets sob
`public/ludico/kit-espera`, o mapa da Ajuda e os parâmetros adicionais do
Timer. Não há banco, migração, fila, cobrança ou dado para reparar.
