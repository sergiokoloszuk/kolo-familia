# Diagnóstico CI/build — next/font, somente leitura

27/11/2026. Revisor Codex do mesmo sistema. Não foi iniciado build, feito request, alterada dependência, fonte, layout, configuração ou cache. Escrita limitada a esta pasta de diagnóstico.

**Veredito: BLOQUEADO para identificar a URL exata do arquivo que falhou; PASSOU COM RESSALVAS como diagnóstico do ponto de falha.** A causa imediata no loader está demonstrada. A origem da string incompatível ainda não está comprovada. Não há correção implementada ou melhoria de build declarada nesta entrega.

## FATO — versão, entrada e falha

- O log `outputs/missao-e0-20261126/E1-BUILD-REDE-AUTORIZADA.log:1` informa Next.js **16.2.5 (webpack)**. `apps/web/package.json` e o pacote instalado têm essa versão. O comando de build do app continua `next build --webpack`.
- O erro no log, linhas 11–17 e 42–48, é `TypeError: Cannot read properties of null (reading '1')`, em `node_modules/next/dist/compiled/@next/font/dist/google/loader.js:122:78`.
- O módulo de erro aponta **Plus_Jakarta_Sans** e seus argumentos, no log linhas 50 e 61: pesos 400/500/600/700, subset latin, display swap, variável `--font-jakarta`. O layout importa também Geist Mono e Fraunces, mas isso não os identifica como causadores deste stack.
- `apps/web/src/app/layout.tsx:27` declara Jakarta com esses argumentos. As funções instaladas `validateGoogleFontFunctionCall`, `getFontAxes` e `getGoogleFontsUrl` foram executadas **sem fetch** para reconstruir a consulta abaixo.

**URL CSS exata derivada do layout e do gerador instalado:**

`https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap`

Esta é a consulta de CSS de entrada. **Não é a URL do arquivo de fonte que provocou o acesso a null**. Confundir essas duas URLs daria uma falsa precisão ao relatório.

## FATO — mecanismo confirmado da exceção

O código instalado, `google/loader.js:100–124`, faz:

1. Recebe CSS e o corta antes de `body {`.
2. Extrai fontes por `findFontFilesInCss`.
3. Obtém buffer pelo cache em memória ou por `fetchFontFile`; se for null, emite outro erro na linha 120.
4. Na linha 122, executa ` /\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1] ` sem conferir o resultado da regex.

**Causa imediata confirmada pelo código + stack:** a regex devolveu null e a leitura `[1]` falhou. A string examinada não correspondia ao formato de extensão terminal esperado pelo loader. Isso não identifica seu conteúdo nem prova falha de rede: a checagem de buffer nulo fica antes dessa linha. Buffer pode vir do cache/mock ou do download; não é correto concluir HTTP 200 da chamada que falhou só a partir do stack.

`google/find-font-files-in-css.js:17–29` extrai `src: url(...)` e não normaliza aspas nem consulta/query. Exemplos **sintéticos**, não causas demonstradas neste incidente, que violariam a regex: URL com query após `.woff2`, aspas no valor capturado, endpoint sem extensão. Não remover queries nem aspas automaticamente sem capturar a entrada real: uma query pode ser parte necessária da identificação do recurso.

`google/fetch-resource.js` usa um User-Agent Chrome e agente de proxy, rejeita status diferente de 200 e não valida Content-Type de CSS/font. Esses fatos indicam pontos a observar, não provam interceptação por proxy, resposta inadequada do Google ou alteração do User-Agent nesta execução.

## FATO — comparação com diagnóstico anterior #168

Foi lido diretamente do commit `9b3339848b82427c8e1fa5732652057c253fbd0e`:

- `outputs/comunicacao-minima-20261126/fontes-diagnostico.json`;
- `scripts/bancada/comunicacao-minima/build-diagnostico.cjs`;
- trecho de build do `RELATORIO.md`.

O JSON anterior identifica a mesma URL CSS para Jakarta e **quatro arquivos `.woff2` sem inválidas**:

```
https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko70yygg_vbd-E.woff2
https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko50yygg_vbd-E.woff2
https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko40yygg_vbd-E.woff2
https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yygg_vb.woff2
```

O relatório desse commit registra build local aprovado com 108 páginas e diz explicitamente que a URL que falhou no CI anterior **não foi comprovada**. O script anterior instrumentava o loader somente em memória para imprimir `[FONT_URL_SEM_EXTENSAO]`, sem corrigir a regex. O log E1 fornecido não contém essa marca nem a URL gstatic causadora. O resultado anterior continua histórico; não prova a resposta CSS ou o sucesso do build E1 atual.

## FATO e INFERÊNCIA — cache

**FATO:** `loader.js:46–47` cria `cssCache` e `fontCache` como `Map` do processo. Linhas 82–95 e 105–118 usam esses mapas e apagam a entrada no segundo consumo. Não há leitura de arquivo de cache Google nesse loader. Um processo anterior encerrado não deixa esse Map vivo por si só.

**FATO:** existe cache persistente Webpack em `apps/web/.next/cache/webpack`. A inspeção foi somente leitura: **13 arquivos `.pack`, 733.843.367 bytes**, nenhum alterado durante a leitura (size/mtime conferidos). Uma busca restrita a literais de URLs públicas Google Fonts encontrou zero URLs. O formato pode estar comprimido/serializado; ausência de literal não prova ausência de CSS/módulo/erro armazenado. Nenhum conteúdo arbitrário do cache foi exportado.

**INFERÊNCIA não confirmada:** um artefato persistente de módulo/erro de build pode participar da repetição. Não há evidência suficiente para chamar isso de “cache Google CSS corrompido”. Tampouco o nome “rede autorizada” demonstra quais respostas foram recebidas. Cache, proxy, mock, resposta transitória e conteúdo CSS atual continuam hipóteses separadas.

Não foi lido valor de variável de ambiente nem executado mock indicado por ambiente. A presença/uso no processo de build de `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`, proxy ou hooks de `NODE_OPTIONS` continua sem comprovação nesta inspeção. Não usar os valores do shell atual como substituto do ambiente do build anterior.

## PROPOSTA — menor teste diagnóstico, reversível e ainda não aplicado

1. Confirmar que não há build/dev usando os mesmos diretórios e fixar SHA + arquivos locais pertinentes, Next, lockfile e layout. Nunca concorrer builds na mesma `.next`.
2. Em ambiente descartável sem `.env` real nem serviços externos de produto, conservar a mesma entrada e o mesmo loader. Fazer **um único build instrumentado**, observando em memória a variável `googleFontFileUrl` imediatamente antes da linha 122, o tipo de cache hit (sem buffers), a URL CSS e um hash do CSS recebido. Não modificar o retorno do loader ou normalizar a fonte. Registrar somente URLs públicas de fonte; não imprimir env, headers com credenciais, cookies, CSS arbitrário ou dados do produto.
3. Para o contraste de cache, usar uma cópia isolada da mesma fonte/configuração e diretório de saída próprio, ou preservação local com renomeação reversível de `.next/cache` depois de verificar o caminho absoluto e ausência de processos. **Não apagar cache** e não mudar produto para executar esse contraste. Esta etapa requer plano operacional do responsável; nenhuma renomeação/cópia de cache foi aplicada aqui.
4. Executar serialmente A (cache preservado) e B (saída/cache limpos), sem alteração de fonte/dep/config funcional e sem concorrência. Salvar resultado completo. Se ambos passarem, registrar **não reproduzido**; isso não identifica a URL antiga. Se A falhar e B passar, registrar correlação com artefato local, não afirmar causa exata sem inspeção adicional.
5. Se a captura expuser URL incompatível, reproduzir o parser com o CSS capturado apenas em laboratório; comparar resposta original e resultado de extração antes de propor patch. O teste precisa preservar fontes válidas e não trocar design para esconder o erro.
6. Ao terminar, restaurar o estado local anterior do cache, quando tiver sido movido, verificar inventário/hashes e descartar apenas saídas isoladas pelo procedimento autorizado. Nenhum arquivo de produto deve mudar por causa do diagnóstico.

O teste instrumentado acima está **proposto, não executado**. O script histórico pode orientar a observação, mas não deve ser rodado automaticamente: ele inicia build e herda configuração do processo. O relatório de sucesso do #168 não autoriza patch em `node_modules`, troca para fontes locais, upgrade de Next, `preload:false` ou alteração visual da Home.

## Pendências e recomendação

**Confirmado:** versão 16.2.5, fonte/argumentos, URL CSS reconstruída, linha e mecanismo imediato da exceção, insuficiência do log para arquivo causador, diferença entre Map em memória e cache Webpack.

**Não comprovado:** URL gstatic causadora, resposta CSS que a produziu, cache como causa, proxy/mock em uso, reprodução com cache limpo, resultado de CI remoto atual.

**Recomendação mínima:** capturar a URL causadora num único build local isolado e serial, com observação em memória, antes de corrigir. Até lá, manter build como **FALHOU** e sua investigação como **BLOQUEADA quanto à causa de origem**. Não atribuir essa falha ao código de segurança E1 nem declarar que é independente dele apenas porque a exceção está no layout: o que se sabe é que o bloqueio observado ocorreu em next/font, sem prova causal da alteração E1.

Não alterei PEND, produção, flags, banco, fontes ou dependências. Cabe ao responsável central registrar o limite nas fichas CI existentes; esta entrega não encerra G07 nem libera publicação.


## Complemento do integrador — captura serial e build sintético

27/11/2026. Loader instrumentado somente em memória via font-audit.cjs, sem edição da dependência instalada. A captura desta tentativa registrou4 URLs Jakarta com extensão válida e não reproduziu a URL problemática. A compilação avançou além das fontes e falhou por Supabase não configurado. Tentativa serial seguinte, com endpoint127.0.0.1:9 sem serviço e chave fictícia, sem chaves de serviços, concluiu build exit0/108 páginas. Log: E1-BUILD-SINTETICO.log. Não houve correção funcional ou troca de fonte. A URL exata que causou o null anterior continua não comprovada; não confundir repetição bem-sucedida com causa raiz resolvida, nem configuração sintética com runtime de produção. Hash do loader instalado após:45e38a6da7efde1a8f53c29619af2eb8f202d352119dbc91c7714db07db385f4. Nenhum cache foi removido manualmente.
