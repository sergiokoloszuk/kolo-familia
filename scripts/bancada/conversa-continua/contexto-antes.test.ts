/** Produtor real até a fronteira do gerador, substituído por captura + parada. */
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
const probe = vi.hoisted(() => ({ payloads: [] as any[] }));
vi.mock("@/lib/ia/provider", () => ({ MODELO_CONVERSA: "modelo-nao-executado", gerarConversacional: async (p: any) => { probe.payloads.push(p); throw Error("PARADA_NO_PAYLOAD"); } }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {} }));
import { responderExperimental } from "@/lib/ayla/experimental";

beforeEach(() => {
  probe.payloads.length = 0;
  vi.stubGlobal("fetch", vi.fn(() => { throw Error("Rede proibida"); }));
});
afterEach(() => { expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals(); });

for (const caso of ["troca-explicita", "preferencia-fora-da-familia", "foco-compartilhado", "alvo-ambiguo"]) {
  test(`ANTES payload: ${caso}`, async () => {
    const world = montarMundo({ criancas: [
      { nome: "Lia", nascimento: "2021-05-01", genero: "feminino", sabe: { como_e: "Lia gosta de cuidar de panelinhas. MARCADOR_LIA_731." } },
      { nome: "Gabriel", nascimento: "2019-04-01", genero: "masculino", sabe: { como_e: "Gabriel gosta de montar pontes. MARCADOR_GABRIEL_942." } },
    ] });
    world.db.semear("membros_atipicos", [{ id: "membro-fora", family_account_id: "familia-fora", nome: "Outra", ativo: true }]);
    world.db.semear("perfil_vivo_membro", [{ membro_atipico_id: "membro-fora", family_account_id: "familia-fora", como_e: { texto: "MARCADOR_FORA_583" } }]);
    if (caso === "troca-explicita") world.db.semear("ayla_messages", [{ family_account_id: world.familyId, membro_atipico_id: world.membros.Gabriel, direcao: "inbound", texto: "Gabriel montou uma ponte. HISTORICO_IRMAO_814", created_at: new Date(Date.now() - 60000).toISOString() }]);
    const falhas: string[] = [];
    const result = await responderExperimental(world.db.cliente(), {
      familyId: world.familyId,
      mensagem: caso === "foco-compartilhado" ? "Quero uma brincadeira para os dois" : caso === "alvo-ambiguo" ? "Quero ajuda" : "Agora quero falar de Lia",
      origem: "simulador", rascunhoCore: { conteudo: "CORE_SINTETICO_PARA_TESTAR_CONTEXTO", versao: 1 },
      membroPreferidoId: caso === "preferencia-fora-da-familia" ? "membro-fora" : undefined,
      onFalha: (_motivo, detalhe) => falhas.push(detalhe),
    });
    expect(result).toBeNull();
    // O produtor retenta uma vez a falha injetada; conferir as duas capturas.
    expect(probe.payloads).toHaveLength(2);
    expect(probe.payloads[1].system).toBe(probe.payloads[0].system);
    expect(falhas.some((f) => f.includes("PARADA_NO_PAYLOAD"))).toBe(true);
    const system = probe.payloads[0].system as string;
    const perfil = system.match(/<o_que_ja_sabemos>([\s\S]*?)<\/o_que_ja_sabemos>/)?.[1] ?? "";
    const foco = system.match(/<sobre_quem>([\s\S]*?)<\/sobre_quem>/)?.[1] ?? "";
    expect(perfil).toContain("MARCADOR_LIA_731");
    expect(system).not.toContain("MARCADOR_FORA_583");
    if (["troca-explicita", "preferencia-fora-da-familia"].includes(caso)) {
      expect(perfil).not.toContain("MARCADOR_GABRIEL_942");
      expect(foco).toContain("sobre Lia");
    } else {
      expect(perfil).toContain("MARCADOR_GABRIEL_942");
      expect(foco).toContain(caso === "alvo-ambiguo" ? "NÃO se sabe" : "as duas crianças");
    }
    if (caso === "troca-explicita") expect(system).toContain("Responsável (sobre Gabriel): Gabriel montou uma ponte. HISTORICO_IRMAO_814");
    expect(world.db.escritas).toHaveLength(0);
    console.log(JSON.stringify({ caso, perfilLia: perfil.includes("MARCADOR_LIA_731"), perfilGabriel: perfil.includes("MARCADOR_GABRIEL_942"), perfilExterno: system.includes("MARCADOR_FORA_583"), foco, alcance: "payload-do-gerador-substituido-sem-resposta-ou-fontes-ativas" }));
  });
}
