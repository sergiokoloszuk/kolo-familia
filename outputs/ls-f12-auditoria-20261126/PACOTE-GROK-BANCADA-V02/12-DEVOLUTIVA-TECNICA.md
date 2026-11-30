# Complemento ao parecer de organização por skill

Li o `PARECER_AYLA_ORGANIZACAO_POR_SKILL_v01.docx`. Quero preservar a direção principal: fontes íntegras, unidades por decisão, relações com várias skills e visão de cobertura por skill/função. Ainda não autorizei implementação. Seguem correções e evidências para você revisar somente os pontos que mudam sua recomendação.

## Evidências que agora estão disponíveis

Em 26/11/2026 às 09:36 BRT, os dois healths de produção confirmaram `8a18707de242ca877842bf102b7dba08e47d1eaa`, main, production, dbOk true. Os arquivos auditados do recuperador coincidem com esse SHA. Isso supera a primeira falha de leitura/DNS, mas não prova configuração de cada turno ou consulta real em cada canal.

A BP `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` está ativa, versão 2, confirmada em GET de metadados editoriais. Não há vínculo canônico comprovado com LS-F12. Não a chame de publicação da LS-F12.

O Codex leu a V0.3 inteira, a matriz e os blocos reais das quatro fichas. M11-F06 declara DRV128; não deve herdar por inferência a limitação da DRV045 de LS-F13. As quatro fichas continuam propostas para revisão humana e com Ativação Ayla: Não nos arquivos originais.

### Tipos reais que faltavam ao seu parecer

```ts
type PlataformaAlvo =
  | { tipo: 'kolo'; id: 'familia' | 'escola' | 'terapeuta' }
  | { tipo: 'externa'; id: string };

type EstadoEditorial =
  | 'recebido' | 'em_leitura' | 'em_revisao' | 'aprovado_para_teste'
  | 'testado' | 'publicado' | 'validado_no_produto' | 'retirado';

type PublicacaoProduto = {
  plataforma: PlataformaAlvo;
  estado: 'nao_publicado' | 'aprovado_para_publicar' | 'publicado' | 'retirado';
  versao: string;
  aprovadoPor?: string;
  aprovadoEm?: string;
};
```

`PublicacaoProduto` ainda não traz UUID da projeção nem hash/revisão do conteúdo projetado. `avaliarPublicacao` exige estado **testado**, e não somente aprovado. O enum de destino contém `rejeitar`, mas isso não está sendo vetado pelo avaliador puro quando as outras condições passam.

O contrato foi exercitado com 11 testes: 8 conforme as expectativas e 3 lacunas: tipo etário desconhecido com rótulo aceito; skill inexistente aceita; destino rejeitar permitido pelo avaliador. É ferramenta interna isolada, sem publicador demonstrado. Não houve publicação indevida observada em produção.

### Campos e portas reais

Campos pontuados: `titulo` (peso 5), `quando_usar` (4), `tags` (3), `versao_conversa` com fallback `versao_curta` e `passos_praticos` (2), mais bônus de convergência. `texto_original` não entra nesse ranking nem no bloco de repertório. `erros_comuns`, `atividades_praticas` e `crencas_adulto` são colunas da **mesma tabela**, lidas numa segunda consulta após o corte.

`versao_conversa` aparece como corpo, sem rótulo, no bloco. `passos_praticos` aparece em DÁ PRA FAZER; não são o mesmo campo. `quando_usar` existe no banco e é lido pelo recuperador, mas não é editado pelo contrato atual de `saveBoaPratica`. A ação também não edita os campos de detalhe. Limites da ação: curta 500 caracteres, conversa 2.000, original 10.000.

```ts
// Trecho real da projeção:
if (b.versao_conversa) linhas.push(`   ${b.versao_conversa}`);
if (b.quando_usar) linhas.push(`   QUANDO SERVE: ${b.quando_usar}`);
if (b.erros_comuns.length) linhas.push(`   EVITE: ${b.erros_comuns.join(' · ')}`);
if (b.passos_praticos.length)
  linhas.push(`   DÁ PRA FAZER: ${b.passos_praticos.join(' · ')}`);
if (b.atividades_praticas.length)
  linhas.push(`   ATIVIDADES: ${b.atividades_praticas.join(' · ')}`);
if (b.crenca_adulto) linhas.push(`   CRENÇA A DESFAZER: ${b.crenca_adulto}`);
```

Web e Legacy em seus modos piloto passam relato, aceitam ativo/rascunho e limitam a 2. Fora desses pilotos omitem relato, usam ativo e limite padrão 3. WhatsApp experimental passa mensagem atual, usa ativo por padrão e limita a 2. São fatos do código, não comprovação do modo efetivamente escolhido em cada conversa de produção.

Skill principal operacional vem de `skills[0]` do **chamador**. A BP é priorizada por conter essa skill; a primeira posição no array da unidade não define formalmente sua principal no contrato. O ranking subsequente pode mudar a ordem. Portanto preservar a ordem das skills editoriais não garante prioridade correta.

## Bancada já executada

Mesmo recuperador, sem alteração funcional. A/B em memória: quatro fichas documentais projetadas explicitamente, dois controles fictícios, 16 casos × 2 limites × 2 braços = 64 condições, repetidas com mesmas seleções/tokens. Três aquecimentos descartados e 30 medições alternadas por condição. Sem rede durante o ensaio, sem modelo, sem dados familiares ou publicação.

| Medida | A/2 | B/2 | A/3 | B/3 |
|---|---:|---:|---:|---:|
| Primeira fonte correta pelo oráculo editorial | 7/16 | 7/16 | 7/16 | 7/16 |
| Alguma fonte requerida ou abstenção correta | 12/16 | 13/16 | 14/16 | 14/16 |
| Casos com item inadequado | 10/16 | 9/16 | 13/16 | 13/16 |
| Precisão micro | 59,38% | 62,50% | 56,25% | 56,25% |
| Mediana de tokens preparados | 837 | 1.647 | 1.162 | 1.972 |

Cartões negados e aceitos ainda selecionam a fonte que exige cartões. Visual que já piorou também. “Cerca de 14 anos”, sem idade numérica representada, seleciona controle 3–6 em primeiro. Casos sem conhecimento pertinente retornam itens. No corte 2, B desloca LS-F13 em dois casos e M11-F07 em um; no corte 3 não ocorre essa perda nesse corpus, mas aumenta o conteúdo inadequado. A BP ativa 4f7 ainda não faz parte desse corpus focal: não alegamos ensaio integral do acervo.

B inclui núcleo, todos os ramos e experiências; é uma projeção explícita de laboratório, não sua futura projeção compacta nem um importador implementado. Tokens offline `o200k_base`, não cobrança/provider. Latência de recuperação em memória: P50 por caso A/2 0,128–0,361 ms, B/2 0,163–0,457 ms; P95 por caso 0,175–0,824 e 0,179–0,892 ms. Não são percentis agregados ou latência dos canais. Qualidade da resposta não foi testada.

## Pontos em que peço revisão

1. **Separar exclusões do texto pontuado é uma candidata editorial, mas não resolve sozinho a negação da consulta.** Se a família diz “não queremos preparar cartões”, uma fonte cujo núcleo positivo exige cartões continua atraída; além disso, o fallback seleciona itens sem aderência. O menor ajuste suficiente precisa atender essas contraprovas no recuperador existente. Como você revê a ordem da sua seção 9 diante dessa evidência?

2. **Não adotar limite rígido de uma forma principal e no máximo uma complementar.** Nossa régua pede profundidade e seleção pertinente, sem uma quota de blocos. A limitação deve recair sobre obrigações simultâneas, não explicação útil. Na crise, podemos reduzir perguntas e exposição; contraprovas e limites relevantes continuam disponíveis ao raciocínio.

3. **Idade:** 18–30 meses → 2–2 anos não preserva necessariamente a faixa se “2 anos” representa anos completos; e sobreposição parcial de uma faixa aproximada com uma unidade não demonstra compatibilidade de todo intervalo possível. Proponha política de compatível/incompatível/incerto, sem nascimento inventado, com testes de fronteira. Não proponha nova skill para jovem adulto; a lacuna de tipo precisa ser conciliada com o contrato existente.

4. **Cobertura:** sua análise examinou A01 e inventário parcial; não é veredito sobre toda a pós, todos os livros ou a base ativa. Não exigir que cada fonte preencha as oito funções. Precisamos separar: material não preparado, trecho localizado, unidade revisada, publicada, recuperada e aplicada corretamente. Também precisamos separar título de livro que sugere um tema de conteúdo realmente lido.

5. **Rascunho não é quarentena universal.** Proponha o menor percurso de publicação revisada que não exponha conteúdo ao piloto, respeite a escrita confirmada e a retirada reversível. Não gere implementação ou migration nesta etapa.

Peço uma resposta focada nessas cinco revisões: recomendação, evidência que a sustenta, limite e teste que a derrubaria. Distinga o que cabe nos campos atuais, o que é só anexo editorial e o que exige evolução pontual de contrato. Não acrescente materiais públicos ou desenvolva outros pilotos agora. A validação clínica e de licenças continua separada.

Use como anexos o relatório completo e os dois JSONs de resultado. Se for rever granularidade ou fidelidade, leia também a V0.3 completa e os recortes originais antes de concluir. Não declare melhoria da conversa sem executar e avaliar respostas. Pare após o parecer, sem alterações de código ou produção.
