# Lúdico aprovado versus implementação — sete ferramentas

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`, com WIP de voz/memória/segurança separado e fora desta auditoria. Raiz dos caminhos abaixo: `C:/Users/karin/.codex/worktrees/dashboard-demo-20261201/Kolo Família/`.

**FATO: o pacote publicado no Preview não contém o Lúdico5 completo.** O hub em `apps/web/src/app/(app)/ludico/page.tsx:33` apresenta Rotina Visual, Histórias, Avatar e Desenhos. O comentário depois dos cartões preserva Timer e Meditação sem oferta. Há implementação dessas duas rotas antigas, mas isso não equivale a entregar as sete ferramentas aprovadas. Não há percentual verificável de conclusão.

Veredito desta auditoria: **PASSOU COM RESSALVAS** como inventário de código. Veredito do conjunto das sete ferramentas: **BLOQUEADO**, pois existem ferramentas sem implementação dedicada e capacidades sem validação operacional. Não aprova Preview, experiência, segurança ou produção.

## Ferramentas: o que existe e o que falta

| Ferramenta aprovada | Estado | Entrada, geração e persistência encontradas | Identidade e continuidade encontradas | O que falta para entregar de verdade |
|---|---|---|---|---|
| Timer | **PARCIAL** | Rota `app/(app)/ludico/timer/page.tsx:6`; cliente `timer-client.tsx:99` tem setup, antecipação, rodando, pausado, fim; relógio por `Date.now` e intervalo de 200ms, pausa/retomada/recomeço. Temas arco-íris, lagarta/borboleta e piscina, 5/10/15/20/30min. Não gera imagem por IA nem salva sessão. Os três MP4 apontados em `timer-client.tsx:33`, `:49`, `:71` não existem em `public/video` (só `.gitkeep`); `Visual` tem fallback de anel. | Autenticação vem do layout (`app/(app)/layout.tsx:21`), mas `TimerClient` não recebe família, criança, plano ou ID de sessão e guarda tudo em React state. Reload perde configuração/contagem. Não localizado handoff específico pelo WhatsApp/Kit. | Expor a ferramenta no hub aprovado; adequar a apresentação aos temas reais; definir parâmetros de entrada tema/duração/“depois”; provar tempo real, background, pause/resume e retoma; decidir conscientemente se a sessão deve persistir e por qual contrato existente. Não afirmar que a lagarta do protótipo já funciona nem prometer retomada entre canais. |
| Kit de espera | **FALTA ferramenta integrada** | Não localizada rota/componente/serviço dedicado. Timer, histórias e rotina são peças existentes, não um Kit salvo. | `lib/ludico/intencao.ts:3` possui intenção para avatar/história/rotina; não representa Kit com composição, tema e estado próprios. | Compor ferramentas existentes com parâmetros e links corretos, sem duplicar geradores. Criar percurso para escolher kit e voltar ao desafio; os atalhos devem abrir o artefato anunciado. Provar tema/tempo corretos e ausência de criação extra ao simplesmente reabrir. |
| Sons | **FALTA ferramenta dedicada** | Nenhum player, catálogo ou geração de sons encontrado nas rotas do app e `lib/ludico`. Busca técnica por `AudioContext`, `new Audio(` e `<audio` não encontrou player nessas áreas. `public/video` não contém mídia de áudio/vídeo utilizável. Preferência por músicas/sons no Perfil não é uma ferramenta de som. | Não localizado estado de escolha/volume por criança, recusa, sessão ou retorno de WhatsApp. | Definir repertório com origem/licença e disponibilidade real, reprodução/parada/volume e respeito a sensibilidades; não autoplay; testar interrupção/recusa, background e acessibilidade. Não há base para anunciar sons prontos apenas por existirem preferências no Perfil. |
| Respirar | **PARCIAL como reaproveitamento; ferramenta interativa FALTA** | `/ludico/meditacao` existe: `meditacao/page.tsx:30`, `actions.ts:166`, `lib/ludico/meditacao.ts:74`. Gera roteiro textual para adulto ler em voz alta e salva `meditacoes` com `family_account_id`, `membro_atipico_id`, título e roteiro (`actions.ts:186`). Não é animação de respiração, detecção de sopro ou áudio. | Carregamento valida membro/família (`actions.ts:59–64`); diário e desenhos são filtrados por membro; insert verifica erro e ID (`:195–198`); detalhe lê ID+família (`[id]/page.tsx:29–32`). A lista reúne a família com nomes, não segue a criança ativa do hub. Nenhuma prova de RLS/WhatsApp real nesta leitura. | Implementar a experiência aprovada de respirar usando só capacidades reais, com parar/recusar e linguagem não clínica; não tratar roteiro de meditação como ferramenta pronta nem exigir respiração da mãe cansada. Decidir reaproveitamento do roteiro sem forçar geração nova. Provar vínculo à criança certa, retorno e ausência de alegação de sopro captado. |
| Colorir | **FALTA ferramenta dedicada** | Existe gerador genérico de imagens `lib/imagem/generate.ts`; rotina usa ilustração (`lib/ludico/gerar.ts:155`). Não localizada cadeia de desenho de contorno, áreas pintáveis, paleta/fill/undo ou salvamento de pintura. `rotina-pdf.ts:25` usa comentário “pra colorir” para cores de atividade no PDF, não uma ferramenta de pintura. | A infraestrutura de imagens tem contexto familiar, mas não há artefato de colorir com membro/resultado confirmado. | Produzir contorno adequado e experiência real de colorir ou impressão conforme referência; persistir apenas o que a família optar, com retomada/exclusão/isolamento; não modificar o prompt do avatar nem fingir que imagem comum é pintura digital. |
| Livro de memórias | **FALTA ferramenta dedicada** | Há diário (`app/(app)/registrar/diario/actions.ts:59`) e leitor/galeria de histórias. Não localizada composição de livro factual a partir de episódios/fotos escolhidos, consentimento e exclusão. Histórias geradas são ficção; desenhos têm outro propósito. | Diário tem família/criança/data e check-in, mas isso não prova autoria/seleção de fotos/livro factual. Intenções de história existentes não autorizam transformar ficção em lembrança familiar. | Selecionar exclusivamente episódios reais confirmados, datas e fotos autorizadas; definir composição/leitura/reabertura e exclusão de original/derivados com contratos existentes; não criar outra memória nem inventar semana/conquista. Provar isolamento e procedência de cada página. |
| Cartões para pedir/escolher | **PARCIAL infraestrutura; ferramenta FALTA** | Rotina Visual possui geração, persistência por tarefa e recuperação de cartões: `lib/ludico/rotina-cards.ts:112`, `:260`, `:269`; `lib/ludico/gerar.ts:155`; imagens no bucket `imagens` via gerador compartilhado. São cartões de sequência de rotina, não uma ferramenta autônoma de escolha/pedido ou um sistema CAA. | O gerador valida rotina+família e membro (`rotina-cards.ts:122–138`), reconfere identidade/tema/versão e CAS antes de salvar (`:148–160`, `:236`). Esse isolamento da rotina é reaproveitável; não prova isolamento de um novo conjunto de cartões. | Construir a composição e o uso aprovados, com vocabulário funcional, escolhas/recusa e aviso visível de que não substitui CAA profissional; não exigir fala/olhar nem reter objeto para induzir pedido. Provar seleção, salvamento/reabertura e identidade sem confundir cartão de rotina com CAA. |

## Plano anterior: conciliação dos 17 módulos

Fonte histórica localizada e lida: `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/p2-ludico/MATRIZ-REAPROVEITAMENTO-LUDICO.md`, tabela A–Q, linhas 34–50. É planejamento anterior, não execução. Não localizei nesta pasta um checklist autônomo identificável de 36 itens; não inventei sua reconstrução nem novos resultados.

| Módulo anterior | Conciliação com código atual |
|---|---|
| A Entrada e grupos | **PARCIAL**: entrada por necessidade e quatro destinos reais; não os grupos/repertório completo aprovado. |
| B Cronômetro | **PARCIAL**, conforme inventário do Timer. |
| C Primeiro e depois | **PARCIAL infraestrutura** de rotina/cartões; composição autônoma de dois cartões não localizada. |
| D Kit de espera | **FALTA** composição integrada. |
| E Respirar juntas | **PARCIAL reaproveitamento**, falta experiência interativa. |
| F Como ela está | **PARCIAL infraestrutura** de diário/check-in; experiência específica e distinção de autoexpressão/observação não comprovadas. |
| G Rotina em cartões | **EXISTE implementação** com gera/salva/reabre/edita e guardas; homologação do percurso no Preview e auditoria do Grok são provas separadas. |
| H Quantos sonos | **FALTA** ferramenta dedicada localizada. |
| I Pedir e escolher | **PARCIAL infraestrutura**, falta composição/semântica específica. |
| J Personagem | **EXISTE implementação** de avatar/seleção; fluxo do protótipo e regras de fotos ainda exigem revisão específica. |
| K Colorir | **FALTA** ferramenta dedicada localizada. |
| L Histórias | **EXISTE implementação** de geração/leitor/galeria; Kit/retorno ao Plano e prova integrada não decorrem disso automaticamente. |
| M Brincadeiras | **PARCIAL**: orientação textual e conhecimento da Ayla; biblioteca visual funcional do protótipo não comprovada. |
| N Pausas movimento | **FALTA** ferramenta dedicada localizada. |
| O Livro de memórias | **FALTA** composição factual localizada. |
| P Entender desenho | **EXISTE implementação** de upload, análise e resposta da criança; texto editorial, consentimento, retenção/exclusão de objetos e visual contínuo não ficam aprovados por esse fato. |
| Q Integração entre canais/Plano | **PARCIAL**: intenções e serviços de avatar/história/rotina; não cobre automaticamente as ferramentas novas nem retorno ao Plano. |

O HTML `C:/Users/karin/Downloads/ludico5.html` não está presente nesta leitura. O relatório histórico registra SHA256 `ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`, mas o arquivo não foi revalidado agora. Não executei HTML nem tratei seus sucessos simulados como implementação.

## Limites de storage, isolamento e continuidade

FATO de código: `storage/imagens.ts:41` assina URLs; comentários de bucket privado não provam configuração/RLS atuais. A action de desenhos sobe imagem e salva path (`desenhos/actions.ts:89–108`), mas exclusão nessa action apaga linha (`:226–234`), sem `storage.remove` no mesmo fluxo. Isso não prova limpeza de objeto nem retenção temporária. Não reutilizar esse fluxo para memórias/colorir prometendo consentimento/exclusão já resolvidos.

FATO de código: intenção lúdica existente identifica família/membro e reconsulta conflitos; seus tipos são limitados a avatar/história/rotina. Não foi feita chamada a WhatsApp, navegador, banco, storage, modelo, produção ou `.env` nesta auditoria. Nenhum teste de tempo, áudio, interação, RLS ou ponta a ponta foi executado. Fonte observável nesta rodada: arquivos e buscas de 380 arquivos não teste sob `src/app` e `src/lib/ludico`, além de arquivos específicos de geração/storage e plano histórico.

## PROPOSTA: menor sequência sem fingir conclusão

1. Publicar para revisão apenas o subconjunto real já preparado, claramente chamado **Rotina/entrada do Lúdico**, preservando a revisão do Grok e o “sim” final da Karina. Não chamá-lo de Lúdico5 completo.
2. Próximo pacote independente: Timer reaproveitado e acessível, com parâmetros reais e provas de relógio; preparar Kit usando os serviços existentes, sem duplicá-los.
3. Separar os pacotes de respirar/sons, pedir-escolher, colorir e memórias. Cada um precisa de capacidade concreta, identidade, falha/recusa, salvamento quando necessário, retomada e revisão editorial. O desenho está aprovado; as decisões de infraestrutura devem reaproveitar os contratos atuais.
4. Conectar ao Plano/WhatsApp apenas com capacidades reais e a mesma identidade. Não criar nova memória, Biblioteca, recuperador ou migração nesta auditoria.

Não houve implementação, commit, push ou alteração de PEND. Pendências relacionadas para conciliação pelo integrador: PEND-004, PEND-018, PEND-218–223 e PEND-100, sem baixa por este inventário.
