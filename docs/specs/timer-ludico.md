# Cronômetro com bichinhos

## Objetivo

Transformar tempo abstrato em uma história visual com começo, meio e fim. A
criança não precisa saber ler horas: acompanha objetos que desaparecem, mudam
ou chegam ao destino e vê, desde o começo, o que acontecerá depois.

Referência visual e funcional: `ludico5.html`, SHA-256
`EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.

## Rota e entradas

- Rota canônica: `/ludico/timer`.
- O hub Lúdico abre a cena padrão Sapinho, cinco minutos.
- `?depois=` preenche o próximo passo, limitado a 80 caracteres.
- `?tema=` aceita `sapinho`, `hipopotamo`, `lagarta`, `ninho`, `tartarugas`,
  `caleidoscopio`, `jardim`, `elevador` e `bananas`.
- Links antigos com `arco_iris` caem em Sapinho; `piscina`, em Tartaruguinhas.
- O Kit usa `tema=lagarta&duracao=5&origem=kit-espera`; a seta volta ao Kit.

## Cenas obrigatórias

1. O sapinho do lago — moscas e cinco vitórias-régias.
2. O hipopótamo guloso — uma melancia por etapa.
3. Da lagarta à borboleta — folhas, casulo e voo.
4. O ovo do ninho — cinco toques até o nascimento.
5. As tartaruguinhas — travessia da areia até o mar.
6. Caleidoscópio mágico — formas e anéis luminosos.
7. O jardim do regador — flor por flor.
8. O elevador — andar por andar.
9. O macaco das bananas — dez bananas comidas da esquerda para a direita; a
   casca de cada banana terminada vai para o cesto.

Cada cena é vetorial e seu estado deriva do progresso real do cronômetro. Não
há vídeo em loop fingindo marcar o tempo nem fallback com emoji.

Na cena das bananas, a própria ilustração é a contagem principal: bananas no
galho mostram o que falta e cascas no cesto mostram o que já terminou. O bloco
textual e a barra segmentada das outras cenas ficam ocultos, mantendo apenas o
tempo numérico discreto para o adulto e uma descrição acessível para leitor de
tela. Cada banana passa por quatro mordidas previsíveis; o filhote observa,
imita e brinca em microações determinísticas durante esperas longas.

A cena das bananas roda em um iframe local isolado com `sandbox="allow-scripts"`
e sem `allow-same-origin`. Ela recebe somente duração, progresso e preferência
de movimento reduzido por `postMessage`, valida esses valores e não carrega
recursos externos.

Além da transformação ligada ao relógio, todas as cenas têm movimento ambiente
contínuo para a experiência não parecer congelada. O caleidoscópio gira durante
toda a espera. A preferência do sistema por movimento reduzido é respeitada.

O avatar selecionado da criança ativa acompanha a cena. Se ainda não houver um
avatar, aparece o robô neutro da Kolo — nunca o avatar de outra criança ou
família. Nesse caso, um convite não bloqueante leva à criação do avatar e volta
ao Timer. Rotina Visual e Histórias oferecem o mesmo convite nos seus fluxos.
A descrição usada para criar avatares inclui também a cor dos olhos.

## Fluxo

1. A cena abre pronta com Sapinho, cinco minutos e “ir para a mesa”.
2. “Ajustar” permite escolher uma das nove cenas, 3/5/10/15 minutos e o próximo
   passo por sugestão ou texto livre.
3. Começar, pausar, continuar e recomeçar preservam um único relógio real.
4. O HUD informa quantos elementos faltam, a parte atual em tempos longos, o
   tempo numérico e “Falta pouquinho” no trecho final.
5. Ao terminar: “Acabou! Agora: …” e três respostas opcionais — “Esperou bem”,
   “Esperou com ajuda” e “Foi difícil hoje”.
6. Três respostas “Esperou bem” no mesmo tempo oferecem o próximo degrau; a
   família decide se aceita ou permanece no tempo atual.

## Dados e privacidade

- Não usa IA, API de geração nem migration.
- A configuração em andamento é efêmera.
- Somente a contagem local de esperas tranquilas persiste no aparelho, em chave
  separada por família e criança. A tela informa esse limite.
- Trocar a criança ativa remonta o cliente por `key`, sem exibir o estado da
  criança anterior.

## Acessibilidade e responsividade

- Alvos interativos têm no mínimo 44 px.
- Todos os SVGs têm nome acessível que descreve a transformação.
- A cena é enquadrada inteira em celular e desktop, sem overflow horizontal.
- O significado não depende apenas de cor; número, texto e posição também
  comunicam o progresso.
- Tela cheia é opcional e falha com mensagem honesta quando o aparelho não a
  oferece.

## Critérios de aceite

- As nove cenas aparecem na galeria e funcionam do início ao fim.
- Nas bananas, a retirada, as quatro mordidas, a casca no cesto e o avanço para
  a próxima fruta acompanham o relógio real; pausa e retomada congelam e
  preservam exatamente esse estado.
- Pausa e retomada não reiniciam nem adiantam o relógio.
- O final mostra o próximo passo escolhido.
- O atalho do Kit abre Lagarta/5 minutos e volta ao Kit.
- Histórico local não cruza família ou criança.
- Desktop 1440×1000 e celular 390×844 não têm corte do personagem ou overflow.
- Typecheck, lint focal, testes do Lúdico e build Next/webpack passam; falhas de
  regressão fora da frente são relatadas, não ocultadas.
