# G02 — adendo RAW completo na extração WhatsApp

23/11/2026. Correção pontual da fronteira já aberta; sem nova frente,
infraestrutura, modelo, consulta serial, biblioteca ou mudança de produção.

O freeze `8fff4830e9a8002fa95102b339e93cfcdcb54a0fe1a2a8e991d24377548eafb8`
preservava a cauda de até 8000 caracteres como texto da fonte. Isso podia
retirar um “Talvez” ou nome de irmão no início de uma cláusula longa. ID/data
reais, sozinhos, não tornavam o fragmento uma fonte completa de sentido.

**Contraprova antes da correção:** 24 casos próprios, 22 passaram e dois
falharam como esperado. Na fonte com “Talvez” + 10k + fato final, o candidato
ficava afirmado; na fonte com irmã no início + 10k + citação sem nome no fim,
o fato podia herdar o alvo. O controle afirmado em cláusula separada já
passava. Saída `raw-context/antes.json` preservada, junto do módulo e do
freeze anterior de 123 casos, em `raw-context/anterior/`.

Agora o pedido ao modelo continua na janela 8k; fontesConsultadas.texto vem
do **row original completo já consultado**, com o mesmo ID/data. Não há
releitura nem envio do RAW completo ao provider. As guardas compartilhadas
classificam contra o original completo; citacao_contexto continua limitada
pela política central. Para conferir o membro quando esse contexto é null,
o helper compartilhado citacaoCompativelComMembro recebe o quarto argumento
textoFonte: a resolução de cláusula é única, de C, sem parser paralelo.

**Depois: 126/126 integrados, zero falhas**, incluindo os 24 próprios e os
102 controles existentes. O caso 12 de perfil-marcos foi ajustado com aprovação:
DOB legado preserva nome/data cadastral e precisão desconhecida, sem fabricar
“6 anos”. Os quatro testes reais de detecção de marcos permaneceram iguais.

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-wa-fontes-integracao.config.mts --reporter=json --outputFile=outputs/ayla-g02-wa-fontes-20261123/raw-context/depois.json
```

Os controles fortes comprovam incerteza conservada, irmão rejeitado, fato
novo em cláusula independente aceito, um read, uma chamada de provider
controlado e o mesmo orçamento do pedido. Não significam modelo real ou
RLS/Postgres validados. Os resultados de typecheck/lint/diff-check e hashes
finais ficam em `raw-context/validacao.json`.

**PASSOU COM RESSALVAS somente localmente.** G02 e o teste integrado final
continuam sob o integrador. Nenhuma chamada paga, env real, envio, SQL ou
publicação foi realizada. O helper comum recibo-conhecimento.ts passou ao
ownership do integrador; não foi alterado nesta correção.
