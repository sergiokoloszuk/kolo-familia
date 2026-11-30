/** Renderiza respostas integrais e parecer manual já registrado; zero modelo/rede. */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-c2-20261123"),ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8"));
const hash=s=>createHash("sha256").update(s).digest("hex"),esc=s=>String(s??"—").replaceAll("|","/").replaceAll("\n"," ");
const arms=[ler("v1/simulacoes.json"),ler("v2-r2/simulacoes.json")],revisao=ler("revisao-semantica.json"),prova=ler(process.argv.includes("--fontes-arquivadas")?"verificacao-comparativa-arquivada.json":"verificacao-comparativa.json");
assert.equal(prova.veredito,"PASSOU");assert.equal(prova.codigoSha256,arms[0].codigoSha256);
assert.ok(revisao.resumo&&revisao.limitacoes?.length&&revisao.proximosPassos?.length);
const aviso=`As conversas e Perfis são fictícios. Nome, idade de quatro anos e interesses iniciais são verdades explicitamente declaradas na fixture, com fontes sintéticas; não são inferências sobre dados legados nem prova de captura real. Cada cenário usa um membro isolado, embora ambos se chamem Mila. O Perfil não é gravado com novidades durante esta bancada.

Representação: motor experimental WhatsApp/simulador. O system separado da Web, transporte, identificação e persistência reais não foram homologados. Nenhuma produção foi modificada ou mensagem externa enviada. A resposta anterior efetivamente gerada entrou integralmente no próximo turno.

Fontes são relacionadas ao pedido por consulta, conteúdo integral detectado e revisão devolvida pelo produtor. Inclusão não comprova uso semântico. Bibliografia cadastrada e associação à matriz não provam leitura dos originais da pós. Versão/revisão desconhecida permanece desconhecida; recorte de livro não significa obra integral. Não houve quarentena ou override editorial.

Os pareceres são revisão local do agente, sem aprovação de Karina, validação clínica ou nota dada por famílias. Esta bancada não fecha G00, G03 ou G08 e não autoriza publicação.
`;
let texto=`# Simulações completas — A/B após C2\n\n23/11/2026. Dezesseis respostas completas; oito turnos em cada braço.\n\n${revisao.resumo}\n\n${aviso}\n`;
const integridade=[];
for(const a of arms){
  assert.equal(a.resultados.length,8);
  texto+=`## Braço ${a.braco} — Core ${a.coreSha256}\n\n`;
  for(const c of a.conversas){
    texto+=`### ${c.titulo}\n\n`;
    for(const r of a.resultados.filter(r=>r.conversa===c.id)){
      const q=revisao[a.braco]?.[r.id];assert.ok(q?.veredito&&q?.motivos&&q?.fontes&&q?.feedback,`Parecer incompleto: ${a.braco}/${r.id}`);
      texto+=`#### ${r.id}\n\n**Mãe:** ${r.mensagem}\n\n**Ayla — resposta completa:**\n\n${r.texto}\n\n**Parecer local: ${q.veredito}.**\n\n${q.motivos}\n\n**Referências e uso semântico:** ${q.fontes}\n\n**Retorno e viabilidade:** ${q.feedback}\n\nCritérios preparados:\n\n${r.criterios.map(x=>`- ${x}`).join("\n")}\n\n`;
      if(r.fontesNoPedido.length){
        texto+="Rastro técnico das unidades incluídas no pedido:\n\n";
        for(const f of r.fontesNoPedido){const rev=f.revisaoRetornadaPeloProdutor;
          texto+=`- **${f.titulo}**, ID \`${f.unidadeId}\`. Fonte cadastrada: ${typeof f.fonte==="string"?f.fonte:JSON.stringify(f.fonte)}. Páginas do recorte: ${JSON.stringify(f.paginasPdf??null)}. Hash original do recorte: \`${f.hashFonte??"não conferido"}\`. Revisão retornada: versão ${rev?.versao??"desconhecida"}; conferida: ${rev?.revisao_conferida?"sim":"não"}; hash canônico \`${rev?.hash_conteudo??"não observado"}\`.\n`;
        }
        texto+="\nO hash é rastreio técnico; sua presença literal no pedido pode variar e não equivale a aprovação ou aplicação correta.\n\n";
      }else texto+=`Nenhuma BP detectada integralmente no pedido. Motivo técnico registrado: \`${r.metrica?.bpMotivoVazio??"não observado"}\`.\n\n`;
      integridade.push({braco:a.braco,id:r.id,decisaoSha256:hash(JSON.stringify(r.decisao)),textoIntegralSha256:hash(r.texto),respostaCompletaSha256:hash(JSON.stringify(r.respostaCompleta)),chamadas:a.chamadas.filter(x=>x.turno===r.id).map(x=>({ordem:x.ordem,pedidoSha256:x.pedidoSha256,respostaHttpSha256:x.respostaHttpSha256,http:x.http}))});
    }
  }
}
writeFileSync(resolve(pasta,"SIMULACOES.md"),texto);writeFileSync(resolve(pasta,"integridade-respostas.json"),JSON.stringify(integridade,null,2));
let comparativo=`# Comparação semântica — v1 × v2-r2 após C2\n\n23/11/2026. ${revisao.resumo}\n\n${aviso}\n## Condições e evidências\n\n- Código funcional: \`${prova.codigoSha256}\` (${arms[0].fixtures.length} Perfis de cenário por braço).\n- Recuperador: \`${prova.recuperadorSha256}\`.\n- Core v1: \`${arms[0].coreSha256}\`.\n- Core v2-r2: \`${arms[1].coreSha256}\`.\n- Corpus, fixtures, recuperador, DNA, código, dependências e configuração iguais entre braços.\n- Respostas anteriores e decisões posteriores diferem como consequência da geração; uma passagem pareada não isola causalidade ou variância.\n\n## Parecer por turno\n\n| Turno | V1 | V2-r2 | Leitura comparada |\n|---|---|---|---|\n`;
for(const r of arms[0].resultados){assert.ok(revisao.parecerComparado?.[r.id]);comparativo+=`| ${r.id} | ${revisao.v1[r.id].veredito} | ${revisao["v2-r2"][r.id].veredito} | ${esc(revisao.parecerComparado[r.id])} |\n`;}
comparativo+=`\nTodos os textos completos, critérios e motivos individuais estão em [SIMULACOES.md](SIMULACOES.md). Pedidos e payloads HTTP brutos estão nos JSONs de cada braço; hashes em \`integridade-respostas.json\`.\n\n## Observações de bancada\n\n| Braço | Turnos | HTTP200 | Transições reais | Inclusões de BP | Revisões conferidas / desconhecidas | Tokens entrada produtor | Tokens saída produtor | Soma dos turnos (ms) |\n|---|---:|---:|---:|---:|---|---:|---:|---:|\n`;
for(const r of prova.resumo)comparativo+=`| ${r.braco} | ${r.turnos} | ${r.chamadasHTTP200} | ${r.transicoesReais} | ${r.inclusoesNoPedido} | ${r.revisoesConferidas} / ${r.revisoesDesconhecidas} | ${r.tokensEntrada} | ${r.tokensSaida} | ${r.duracaoBancadaMs} |\n`;
comparativo+="\nTokens são do produtor; não incluem o decisor. Tempos incluem decisor/produtor e banco em memória; n8 não estima P95 operacional, primeira resposta útil, resposta completa em aparelho, eficácia ou baseline de canais.\n\n## Limitações\n\n"+revisao.limitacoes.map(x=>`- ${x}`).join("\n")+"\n\n## Próximos passos e passagem de fase\n\n"+revisao.proximosPassos.map(x=>`- ${x}`).join("\n")+"\n\n**Confirmado em produção:** nada novo. **Somente local:** integridade/comparabilidade e as observações descritas acima. **Pendente:** avaliação de Karina e demais provas dos gates. Publicação não liberada.\n";
writeFileSync(resolve(pasta,"COMPARATIVO.md"),comparativo);console.log(JSON.stringify({respostasIntegrais:integridade.length,pareceres:integridade.length,pasta,producaoAlterada:false}));
