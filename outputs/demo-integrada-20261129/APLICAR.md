# Aplicação pelo integrador

**Atualização:** a conciliação local foi aplicada sob autorização de filesystem. A fonte atual de paths/hashes é `LANDING-APLICADA.json` (21 paths), e o estado atualizado é `CONCILIACAO-LANDING-QA.md`. Não reaplicar automaticamente o pacote inicial. Nenhum deploy foi executado. A liberação agora é conjunta com a Web correspondente.

Não aplicar automaticamente. O destino da landing está fora das raízes graváveis deste agente. Parent/integrador concilia diff e usa ferramenta de filesystem autorizada.

| Origem | Destino relativo à worktree landing | Decisão |
|---|---|---|
| `landing-patch/apps/web/src/app/(preview)/nova-home/demonstracao/page.tsx` | mesmo caminho | novo |
| `landing-patch/apps/web/src/app/(preview)/nova-home/demonstracao/demonstracao.tsx` | mesmo caminho | novo |
| `landing-patch/apps/web/src/lib/demo/servico.ts` | mesmo caminho | conciliar hunks da candidata com a landing |
| `landing-patch/apps/web/src/lib/demo/regras.ts` | mesmo caminho | conciliar wrapper/3tentativas; preservar demais trabalho |
| `landing-patch/apps/web/src/lib/demo/http.ts` | mesmo caminho | versão da landing preservada + cabeçalhos de prévia |
| `landing-patch/apps/web/src/lib/demo/{servico,conhecimento,otp-concorrencia}.test.ts` | mesmos caminhos | regressões fictícias, sem rede/modelo/banco real |
| checkout atual `apps/web/src/app/admin/demonstracao/simulador-demo.tsx` | mesmo caminho | retirar rascunho e mostrar origem integrada, preservando rastro |

Não copiar `http.ts` do checkout dashboard por cima da versão da landing. Não copiar `previa.ts`: ele já existe na landing e não foi modificado.

Dependências da candidata coordenadas pelo root, sem duplicar implementações:

- `lib/conducao/diretrizes.ts`: `nucleoConducao`, `ABERTURA_CONVERSA`, regra de crenças;
- `lib/conducao/continuidade.ts`: energia e restrição canônicas;
- `lib/ayla/estado-seguranca.ts`: `encaminhamentoRiscoAtual`, `perguntaSobreEmergenciaAtual`;
- recuperador/rastro já existentes, catálogo ativo, modelos/provider existentes;
- `lib/ia/router.ts`: `blocoIdentidadeSkills` compartilhado da candidata, sem duplicar seu corpo na demo;
- `nova-home/constants.ts` já existente: preço aprovado;
- `Logo`, rotas `/api/demo/*`, `previa.ts` e tabelas já previstas pela demonstração.

Comando local executado (cwd `apps/web`; usar o executável Node instalado):

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/demo/servico.test.ts src/lib/demo/conhecimento.test.ts src/lib/demo/http.test.ts src/lib/demo/otp-concorrencia.test.ts --reporter=json --outputFile=../../outputs/demo-integrada-20261129/RESULTADOS-FINAIS.json
node ../../node_modules/eslint/bin/eslint.js src/lib/demo/servico.ts src/lib/demo/regras.ts src/lib/demo/servico.test.ts src/lib/demo/otp-concorrencia.test.ts src/app/admin/demonstracao/simulador-demo.tsx
```

Root centraliza build/typecheck; este agente não os repetiu. A sintaxe dos arquivos preparados foi verificada separadamente por `verificar-patch.cjs`; nenhuma prova de navegador/OTP físico/Preview está sendo afirmada.

Antes de Preview: confirmar isolamento efetivo do banco, tabelas, catálogo e configuração desta branch; conferir transporte de OTP e validar o CAS no banco de teste; manter Preview protegido. Não escrever teste em produção. Nenhum Stripe, webhook, pagamento, Home existente ou banco foi alterado por esta frente.
