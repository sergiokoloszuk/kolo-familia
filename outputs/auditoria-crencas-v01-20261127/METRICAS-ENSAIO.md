# Métricas da comparação

Amostra local de geração, sem produção/banco/endpoints. Não é baseline de G00. Comparação de entrada normaliza cache Anthropic; OpenAI já inclui cache no prompt_tokens. Tokens de saída OpenAI podem incluir raciocínio interno.

|Canal|Caso|Chamadas A/B|Entrada A/B|Saída A/B|Tempo total A/B (ms)|Incremento real entrada|
|---|---|---|---|---|---|---|
|web|L01|8/7|91008/77562|1633/1043|55953/36927|-14.77%|
|web|L02|11/13|126477/153506|1059/1327|44670/51095|21.37% · >10%, examinar individualmente|
|web|L03|12/10|141466/119036|2543/1351|81507/47133|-15.86%|
|web|L04|12/12|142060/152249|3317/3191|103018/98640|7.17%|
|web|L05|17/15|203588/177577|3998/3797|133420/122458|-12.78%|
|web|L06|13/15|152683/183601|3785/4484|109164/132643|20.25% · >10%, examinar individualmente|
|web|L07|10/14|120504/169085|2468/4561|73356/142459|40.31% · >10%, examinar individualmente|
|whatsapp|L01|8/8|66371/64819|2292/2738|36389/43532|-2.34%|
|whatsapp|L02|16/14|135845/125775|3345/2633|58980/46653|-7.41%|
|whatsapp|L03|12/11|109584/101873|2549/2236|40734/37333|-7.04%|
|whatsapp|L04|10/10|92957/94546|2719/2719|47109/47802|1.71%|
|whatsapp|L05|12/13|111853/117231|3046/3740|44185/55207|4.81%|
|whatsapp|L06|11/13|104752/126067|3643/4005|50958/59312|20.35% · >10%, examinar individualmente|
|whatsapp|L07|12/12|111250/110396|3243/3593|47938/53663|-0.77%|

Crescimento real inclui contexto histórico diferente e regenerações; não é efeito causal isolado do conhecimento. INCREMENTO-TOKENS usa o mesmo estimador antes/depois removendo apenas o recorte do mesmo turno. Não há consultas nem chamada adicional pelo mecanismo de injeção; a revisão existente pode regenerar e precisa ser contabilizada.

P50/P95 e N por braço/canal:

- antes/web: N69, P507566ms, P9522418ms; primeira útil não medida.
- antes/whatsapp: N69, P504121ms, P959491ms; primeira útil não medida.
- depois/web: N69, P506638ms, P9522228ms; primeira útil não medida.
- depois/whatsapp: N69, P504292ms, P9510917ms; primeira útil não medida.