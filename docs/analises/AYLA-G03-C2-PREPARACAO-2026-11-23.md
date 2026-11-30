# G03 — preparação da nova comparação C2

23/11/2026. **Preparado offline, zero chamadas de modelo.** Execução aguarda
release central depois dos checks. Nenhum Core, arquivo funcional ou artefato
do A/B histórico foi modificado. Destino novo: outputs/ayla-g03-c2-20261123/.

Runner novo g03-c2-simular.mjs: v1 → v2-r2 sequenciais, mesmos oito turnos do
corpus congelado, 16 chamadas por braço/32 no total. v2-r2 só inicia depois
dos oito resultados/16 HTTP200 de v1. Saída existente impede sobrescrever
tentativa anterior. Históricos são próprios e cada resposta gerada entra
integralmente no próximo pedido. Isso representa o motor experimental de
WhatsApp/simulador, não o system distinto da Web.

Na liberação, os hashes informados precisam coincidir com os 667 arquivos
apps/web/src + packages/shared/src do freeze central e com o recuperador.
Conteúdos completos desses arquivos, dependências, script executado e hashes
são arquivados no novo pacote. Há verificação ao iniciar cada braço e ao final;
o integrador mantém a proibição de editar o funcional durante a comparação.
As quatro dependências/package-lock também têm hash separado e devem permanecer
iguais entre braços.

Fixtures são declarações inteiramente fictícias e explícitas: Ana, Mila,
nascimento declarado 10/06/2022 e quatro anos na referência de 23/11/2026.
Dois perfis representam duas famílias sintéticas independentes. A metadata
nasce com essas verdades de teste; não converte dados legados/produção em
autoria familiar. Interesses têm contribuições canônicas com fonte/data próprias,
sem confirmação por updated_at geral. Os históricos dos oito turnos conservam
trens atuais/animais antigos/dinossauros hipotéticos, recusa, não tentativa e
tentativa como no corpus anterior. Nenhum aprendizado dessa prévia é gravado
numa família real; o modo simulado não prova escrita de memória em produção.

g03-c2-validar-fixtures.mjs exercitou os leitores centrais offline: os dois
perfis apresentam quatro anos declarados e os interesses fictícios previstos.
IDs e datas são fixos para a comparabilidade, independentes de relógio/contadores
do modelo. O snapshot editorial e os recortes aprovados para teste permanecem
os mesmos; não há quarentena/override. Metadados de fonte usam bibliografia
cadastrada/curadoria; não rotulam automaticamente uma BP como original da pós.

Somente POST https://api.openai.com/v1/chat/completions é permitido. O runner
remove credenciais das outras integrações antes de importar o app, limita
chamadas e nunca captura cabeçalho Authorization. Guarda JSON dos pedidos,
resposta HTTP completa/hash, decisão e resposta completa pós-produção. A leitura
da credencial OpenAI só ocorrerá pelo arquivo local já autorizado, na execução
liberada. A preparação não carrega esse arquivo.

Depois da execução, entregar SIMULACOES.md com as 16 respostas completas e
revisão por turno: compreensão/hipóteses versus execução, prioridade viável,
alternativas, contexto real da fila, comunicação/idade/Perfil, recusa/tentativa,
utilidade natural e fonte efetivamente incluída/uso semântico. Não concluir
uso por ID, aprovação por texto longo ou P95 por oito casos. Candidata e G08
continuam sem aprovação da Karina; G05/G06 não bloqueiam essa prévia.

Verificação realizada: node --check do runner; dry-run dos dois braços;
validação offline das fixtures e igualdade do corpus. Manifesto preparado em
outputs/ayla-g03-c2-20261123/preparacao.json, com hashes/propriedades para a
revisão central. Nenhuma publicação ou configuração de produção alterada.
