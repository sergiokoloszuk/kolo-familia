# Candidata de Preview — 12 templates canônicos e quatro BPs

Preparação local em 29/11/2026. **Nenhum SQL foi executado** e nenhum registro/flag foi alterado. Os payloads são importáveis no formato nativo, mas sua compatibilidade PostgreSQL e execução no projeto isolado ainda precisam de conferência do integrador. Sete verificações locais de estrutura/valores passaram (`VERIFICACAO-IMPORT-ESTATICA.json`); isso não é teste em banco.

## Arquivos concretos

- `SKILLS-12-PREVIEW-PROPOSTA-UPSERT.json`: 12 templates nativos, extraídos dos YAMLs canônicos de `docs/skills/*.md`; sem criar texto de especialista nem carregar os documentos completos no prompt.
- `SKILLS-12-PROVENIENCIA-POR-CAMPO.json`: fonte/hash de cada campo. Objective/tone/scope/limits/priority são do YAML editorial; campos Kolo Vivo vêm do mapeamento de código; keywords do snapshot real13; tags operacionais do mapeamento/seed anterior, explicitamente históricas. O texto placeholder dos sete especialistas não é usado. Fallback questions ficam vazias onde a fonte completa não foi encontrada.
- `PREVIEW-SKILLS12-TRANSACIONAL.sql`: renomeia aliases sem trocar UUID, aborta se houver duas identidades para conciliar, faz upsert por nome e confere o ID retornado. Mantém linhas históricas, sem apagar referências.
- `BPS-4-PREVIEW-PROPOSTA-INSERT.json`: IDs reais C/L/V/S já discriminados no relatório; deltas v04, pesos e faixas preservados. Arrays nativos e nomes de skills normalizados somente pelos dois aliases documentados pela devolutiva da Karina de17/05.
- `PREVIEW-BPS4-TRANSACIONAL.sql`: transação com conflitos explícitos, conferência da versão/textos de origem e retorno. Na linha já existente, preserva os campos que não pertencem ao delta, normalizando aliases da lista atual sem apagar outras skills acrescentadas. Repetir não incrementa versão outra vez. Registro existente não ativo exige conciliação, em vez de ativação silenciosa.
- `MANIFESTO-IMPORT-PREVIEW.json`: hashes e limites do pacote.

## Precondição de isolamento e execução

Destino único: **bufljbmabfknzynvgoti**, banco exclusivo de Preview já autorizado. O responsável verifica externamente o identificador/host da conexão, sem mostrar chaves. Depois dessa verificação, a mesma sessão SQL precisa declarar `kolo.preview_project_ref` com esse identificador antes da execução; sem isso os scripts abortam. Essa declaração é uma barreira operacional, **não prova sozinha** que o host é o banco correto. Não executar em Production nem no Supabase EasyPanel de produção.

Os scripts começam com BEGIN e terminam com COMMIT; para o primeiro ensaio de compatibilidade no Preview, o integrador pode executar a mesma transação terminando em ROLLBACK, verificar os SELECTs e só depois aplicar a versão de importação autorizada. Não fazer mudanças de esquema ou registrar dados de famílias. A validação real/compatibilidade de migrações permanece com o integrador.

## Limites que não podem sumir na entrega

1. **12 ≠ 13.** Não foi encontrado o documento completo atual de `meu_bem_estar`. O SQL propõe deixá-lo inativo no Preview para não apresentar o tom legado como especialista atual. O campo de prioridade zero não impede sozinho o roteador LLM de vê-lo (`loadActiveSkills` seleciona por ativo). A restauração desse13º exige fonte completa, não invenção. Isso deve ser uma decisão visível no pacote, não alteração silenciosa.
2. UUIDs de templates modernos do runtime não foram localizados: os nomes reais e únicos são preservados; os IDs que já existem no Preview são mantidos, e novos registros desse mesmo catálogo recebem UUID do próprio banco. Nenhum UUID foi fabricado em um relatório.
3. A versão2 das quatro BPs é **versão candidata planejada** para a cópia do Preview, derivada da origem v1 e da revisão editorial v04; não é versão publicada confirmada. O campo texto_original de nova cópia recebe a própria entrada curatorial v04, não uma reconstrução fictícia do texto original histórico nem texto integral de livro. Linhas existentes mantêm seu texto_original.
4. O ensaio132 mostrou seleção insuficiente e18pares acima do orçamento de+10%; os deltas não ganham homologação automática por serem importáveis. O integrador precisa repetir a seleção/projeção e os percursos reais com as correções autorizadas. Nenhuma das fontes é prova de produção.
5. As quatro BPs têm atividades_praticas vazias; não representam acervo completo de brincadeiras. Elas contêm uma crença adulta no campo nativo apropriado (C), não as141crenças infantis/adolescentes.
6. As141entradas de crenças estão disponíveis localmente na auditoria anterior, mas essa auditoria registrou colisões de K-IDs,46curtas a revisar e incorporação não aprovada. Não colocar crenças de criança em crencas_adulto nem afirmar que todas já estão no contexto. A regra transversal aprovada e a crença da BP C podem ser testadas sem duplicar esse acervo.
7. As18BPs novas do candidato anterior continuam com peso100 incompatível e N17/N18/K-SEG1–7/K-EVO03 continuam retidos. Este pacote não normaliza pesos, inventa faixas ou ativa essas unidades.

A busca do Drive por documentos curados foi tentada após ler a skill, mas falhou no início do servidor MCP (handshake/HTTP), sem retornar arquivos. O Drive mapeado não estava acessível no caminho legado tentado. O material de crenças já recebido foi localizado em `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/fontes-originais/`; não é necessário solicitá-lo novamente.

Sem alterações em código funcional nesta preparação, Core do banco, família real, Stripe, produção ou PEND. Não publicar como candidata completa13 nem declarar G01/G04 encerrados com este pacote.
