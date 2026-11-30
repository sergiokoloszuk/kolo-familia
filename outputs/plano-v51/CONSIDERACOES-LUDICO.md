# Lúdico5 — considerações, sem implementação

Concordância com a direção: entrada pela necessidade, visual aprovado, reaproveitamento
antes do código, resultados diferentes de conquistas, cuidado com fotos e uma ponte real
Ayla → ferramenta → Plano. O protótipo local tem o hash indicado no parecer:
`ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`.
O veredito e os testes do auditor são evidência RELATADA no anexo. Não repeti seu percurso
de 59 estados nem confirmei seu inventário de 18/22 telas pelo navegador nesta rodada.

## Ajustes sugeridos ao prompt

1. **Expressão da criança.** Trocar “primeiro a criança fala” por “primeiro ouvir como a
   criança se expressa: fala, gesto, apontar, CAA ou outra comunicação disponível”. Sem
   expressão dela, limitar-se a elementos observáveis e ao relato do adulto identificado
   como tal. Não preencher a lacuna com interpretação psicológica nem excluir quem fala pouco.
2. **Fotos.** “Não fica guardada” é critério a comprovar, não propriedade herdada do HTML.
   Conferir cliente, Storage, fila/provider, URLs/cache, prazo e exclusão. No código atual
   de desenhos, o upload chama `getPublicUrl`; `excluirDesenho` exclui a linha, sem remoção
   do objeto nessa função. Não houve inspeção de imagens, configurações ou dados reais.
3. **Contrato de ida e volta.** Reusar identidade da sessão, criança, plano quando houver,
   capacidade disponível, parâmetros da ferramenta, origem do evento e retorno interno
   permitido. Não confiar em `familyId` ou origem WhatsApp enviados pelo browser; não
   aceitar retorno arbitrário para URL externa. Não criar outra memória de resultados.
4. **Sem internet e falha parcial.** Explicitar o que funciona localmente, o que não foi
   salvo e como tentar novamente sem duplicar. Não adicionar fila offline implicitamente
   nem persistir foto sensível no navegador para fazer parecer que funcionou.
5. **Módulos.** Usar branches por entrega independente, com dependências e dono de arquivos
   comuns. A lista A–Q é inventário funcional, não precisa virar 17 branches simultâneas.
   Validar cada módulo Web por si e reservar o aceite completo Web–WhatsApp para integração.
6. **Tempo.** Resultado de espera é relato daquele contexto. Qualquer aumento continua
   opcional e reversível, sem automatizar um salto obrigatório 5→10. Usar unidade de tempo
   explícita no contrato e relógio real; investigar `timer-client.tsx` existente antes de copiar.
7. **Legado.** r1/r2/rw são nomes do protótipo. Não deduzir que o fluxo real do produto está
   obsoleto; PEND-004 já registra trabalho do assistente e confirmação de cartões a preservar.

## O que já foi visto no repositório

- Há rotas reais `ludico/timer`, `ludico/rotinas`, `ludico/desenhos`, meditação e suas actions.
- O timer atual utiliza `Date.now()`. Isso é reaproveitamento potencial, não teste do relógio.
- Há serviços `lib/ludico/rotina-servico`, `rotina-ia`, `rotina-resultado`, `gerar` e `desenho`.
  A matriz recurso a recurso ainda precisa rastrear os chamadores e os percursos reais.
- PEND-218/PEND-220 já são donas da ponte/capacidades; PEND-221 trata foto/consentimento;
  PEND-248 continua aberta para interrupção de mensagens. Não duplicar essas decisões.

Dependência documental: documento do Claude com as 15 perguntas/checklists ainda não
localizado. Não inventar seu conteúdo. O HTML está disponível, não precisa ser reenviado.

Nenhum código funcional do Lúdico alterado, nenhuma branch/migração/publicação criada.
