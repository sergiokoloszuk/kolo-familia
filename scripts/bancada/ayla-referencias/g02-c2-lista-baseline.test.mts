import { describe, it, expect, afterAll } from "vitest";
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
import { aplicarContribuicoesNoMembro } from "../../../apps/web/src/lib/kolo-vivo/incorporar";
import { planejarEdicaoPreferencias } from "../../../apps/web/src/lib/kolo-vivo/interesses";
import type { FatoAceito, FonteFato } from "../../../apps/web/src/lib/conhecimento/fato";
const alvo = { family_account_id: "familia-ficticia", membro_atipico_id: "mila-ficticia" }, antigo = "2026-05-01T12:00:00Z", agora = "2026-11-23T12:00:00Z";
const provas: unknown[] = [];
async function mundo() {
  const db = new BancoMemoria().semear("perfil_vivo_membro", [{ ...alvo, updated_at: agora, como_e: { interesses: ["trens", "dinossauros"] }, categorias_extras: { preferencias: { temas: ["trens", "dinossauros"] } } }]);
  const fonte: FonteFato = { id: "origem-antiga", alvo, papel: "familia", texto: "Gosta de trens e dinossauros", em: antigo };
  const fato: FatoAceito = { habilidade_id: "gostos.hiperfocos", camada: "camada1", campo: "gostos", subcampo: "hiperfocos", valor: "trens; dinossauros", operacao: "adicionar", citacao: fonte.texto, inferido: false, fonte, natureza: "relato", certeza: "afirmada", procedencia: { por: "familia", via: "web_conversa", em: antigo } };
  const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [{ camada: "camada1", campo: "gostos", subcampo: "hiperfocos", texto: fato.valor, operacao: "adicionar", fato }], { alvo, fontes: [fonte], instante: antigo, operacaoId: "origem-agrupada" });
  expect(r.status).toBe("aplicado"); return db;
}
describe("Antes da retirada parcial agrupada", () => {
  it.each([{ id: "parcial", temas: ["dinossauros"], status: "falhou" }, { id: "integral", temas: [] as string[], status: "aplicado" }, { id: "inalterado", temas: ["trens", "dinossauros"], status: "aplicado" }])("$id", async c => {
    const db = await mundo(), antes = structuredClone(db.linhas("perfil_vivo_membro")[0]), n = db.escritas.length;
    const fonte: FonteFato = { id: "edicao-humana", alvo, papel: "familia", texto: `temas: ${c.temas.join("; ")}`, em: agora };
    const contexto = { alvo, fontes: [fonte], instante: agora, operacaoId: c.id };
    const r = await aplicarContribuicoesNoMembro(db.cliente(), alvo, [], { ...contexto, planejarMutacao: perfil => planejarEdicaoPreferencias(perfil, { temas: c.temas, midia: [], materiais: [], musicas: [] }, { contexto, fonte }) });
    expect(r.status).toBe(c.status); if (c.id === "parcial") { expect(db.linhas("perfil_vivo_membro")[0]).toEqual(antes); expect(db.escritas.length).toBe(n); }
    provas.push({ caso: c.id, retorno: r, antes, depois: db.linhas("perfil_vivo_membro")[0], limite: "Banco/auth controlados, funções reais; não mede produção, RLS ou modelo real" });
  });
});
afterAll(() => { const path = fileURLToPath(new URL("../../../outputs/g02-c2-20261123/baseline-retirada-parcial.json", import.meta.url)); if (existsSync(path)) throw new Error("Antes de retirada parcial congelado"); writeFileSync(path, JSON.stringify({ tipo: "Antes: parcial falha com segurança; integral e inalterado controles", provas }, null, 2)); });
