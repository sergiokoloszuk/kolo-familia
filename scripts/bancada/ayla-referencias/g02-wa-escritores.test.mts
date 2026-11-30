import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
import { avaliarFatos, type FonteFato } from "../../../apps/web/src/lib/conhecimento/fato";
const e = vi.hoisted(() => ({ proposta: null as any }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
vi.mock("@/lib/ayla/extrator-sombra", async original => ({ ...await original<any>(), extrairDoTurno: async () => e.proposta }));
const { escreverKoloVivoComExtrator, aplicarSugestaoNoMembro } = await import("../../../apps/web/src/lib/ayla/orchestrator") as any;
const alvo = { family_account_id: "f", membro_atipico_id: "m" }, em = "2026-11-23T12:00:00Z";
beforeEach(() => vi.stubGlobal("fetch", async () => { throw Error("Rede/envios proibidos"); }));
afterEach(() => vi.unstubAllGlobals());
it("WA preserva fonte/natureza da hipótese até a próxima leitura", async () => {
  const b = new BancoMemoria().semear("membros_atipicos", [{ id: "m", family_account_id: "f", nome: "Mila", ativo: true }])
    .semear("perfil_vivo_membro", [{ ...alvo, updated_at: em, como_e: { texto: "Gosta de trens" } }]);
  const fonte: FonteFato = { id: "ayla_messages:origem", alvo, papel: "familia", texto: "Talvez ela goste de dinossauros", em };
  const fato = avaliarFatos({ candidatos: [{ camada: "camada1", campo: "gostos", subcampo: "hiperfocos", valor: "dinossauros", citacao: fonte.texto, operacao: "adicionar" }], temMembro: true, entradaNormalizada: fonte.texto, fontes: [fonte], modo: "estrito", procedenciaBase: { via: "whatsapp_texto", em } }).aceitos[0];
  expect(fato.natureza).toBe("hipotese");
  e.proposta = { koloVivo: [{ camada: fato.camada, campo: fato.campo, subcampo: fato.subcampo, texto: fato.valor, operacao: fato.operacao, fato }], rejeitados: [], fontesConsultadas: [fonte] };
  await escreverKoloVivoComExtrator(b, { supabase: b, ...{ familyId: "f", membroId: "m", membro: { nome: "Mila", idade: 4, perfil: "" }, turnoId: "t1", entrada: fonte.texto, via: "whatsapp_texto", historico: [], koloVivoResumo: "", fontes: [fonte] } }, { campo: null, tinhaFato: false });
  const gostos = (b.linhas("perfil_vivo_membro")[0] as any).categorias_extras.gostos;
  expect(gostos.texto).toContain("dinossauros");
  expect(gostos.conhecimento.contribuicoes[0]).toMatchObject({ natureza: "hipotese", certeza: "incerta", confirmado_em: null, fonte: { id: fonte.id, em }, alvo });
  expect(gostos.texto).toContain("Hipótese");
  const antes = structuredClone(b.linhas("perfil_vivo_membro"));
  await escreverKoloVivoComExtrator(b, { supabase: b, familyId: "f", membroId: "m", membro: { nome: "Mila", idade: 4, perfil: "" }, turnoId: "novo-rastro", entrada: fonte.texto }, { campo: null, tinhaFato: false });
  expect(b.linhas("perfil_vivo_membro")).toEqual(antes);
});
it("WA rejeita alvo de outra família independentemente de RLS", async () => {
  const b = new BancoMemoria().semear("membros_atipicos", [{ id: "m", family_account_id: "outra", nome: "Lia" }])
    .semear("perfil_vivo_membro", [{ membro_atipico_id: "m", family_account_id: "outra", updated_at: em, como_e: { texto: "Gosta de desenho" } }]);
  expect(await aplicarSugestaoNoMembro(b, "f", "m", "como_e", "Gosta de trens")).toBe(false);
  expect((b.linhas("perfil_vivo_membro")[0] as any).family_account_id).toBe("outra");
});
