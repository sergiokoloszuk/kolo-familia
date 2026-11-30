import { describe, it, expect, afterAll } from "vitest";
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { avaliarFatos, resolverRegistroAncorado } from "../../../apps/web/src/lib/conhecimento/fato";
import { lerDominioConhecimento, reduzirContribuicoes, projetarDominioConhecimento } from "../../../apps/web/src/lib/kolo-vivo/conhecimento";
import { aplicarTextoCampo } from "../../../apps/web/src/lib/kolo-vivo/incorporar";
const alvo = { family_account_id: "ficticia", membro_atipico_id: "mila-ficticia" }, em = "2026-11-23T12:00:00Z";
const casos = [
  { id: "hipotese_fragmentada", texto: "Talvez ela goste de dinossauros", citacao: "dinossauros", naturezaAntes: "relato" },
  { id: "atribuicao_ayla_fragmentada", texto: "A Ayla disse que ela gosta de trens", citacao: "ela gosta de trens", naturezaAntes: "relato" },
  { id: "nao_tentou_fragmentado", texto: "Ainda não testei os cartões", citacao: "testei os cartões", naturezaAntes: "tentativa" },
  { id: "pergunta_fragmentada", texto: "Será que ela gosta de trens?", citacao: "ela gosta de trens", naturezaAntes: "relato" },
  { id: "controle_relato_atual", texto: "Hoje ela gosta de trens", citacao: "ela gosta de trens", naturezaAntes: "relato" },
  { id: "controle_clausulas_atuais", texto: "Antes gostava de animais; agora ela gosta de trens", citacao: "ela gosta de trens", naturezaAntes: "relato" },
];
const provas: unknown[] = [];
describe("Antes da correção de fragmentos de citação", () => {
  it.each(casos)("$id", c => {
    const fonte = { id: "msg-ficticia", alvo, papel: "familia" as const, texto: c.texto, em };
    const r = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "como_e", valor: c.citacao, operacao: "adicionar", citacao: c.citacao, inferido: false }], temMembro: true, entradaNormalizada: c.texto, fontes: [fonte], modo: "estrito", procedenciaBase: { via: "web_conversa", em } });
    expect(r.aceitos).toHaveLength(1); expect(r.aceitos[0].natureza).toBe(c.naturezaAntes); expect(r.aceitos[0].certeza).toBe("afirmada");
    const dominio = lerDominioConhecimento({}, alvo, "como_e").conhecimento;
    const gravado = reduzirContribuicoes(dominio, [{ tipo: "registrar", fato: r.aceitos[0] }], { alvo, fontes: [fonte], instante: em, operacaoId: c.id, confirmacao: { fonteId: fonte.id, em } });
    const nota = resolverRegistroAncorado(c.citacao, c.citacao, [fonte]);
    provas.push({ caso: c.id, fonte: c.texto, citacao: c.citacao, aceito: r.aceitos[0], gravado: gravado.contribuicoes[0], projecao: projetarDominioConhecimento(gravado, aplicarTextoCampo), nota, limite: "Fixture fictícia; prova funções locais, não incidência/modelo real/produção" });
  });
});
afterAll(() => {
  const path = fileURLToPath(new URL("../../../outputs/g02-c2-20261123/baseline-citacao-parcial.json", import.meta.url));
  if (existsSync(path)) throw new Error("Baseline de fragmentos congelado");
  writeFileSync(path, JSON.stringify({ tipo: "Antes: qualificador aplicado só ao fragmento; nenhuma rede/env/produção", provas }, null, 2));
});
