/** Regras reais de alvo/foco no SHA: não é execução do produtor nem do canal. */
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { resolverMembroAlvo, textoDoTurnoSemResposta } from "@/lib/ayla/membro-alvo";
import { resolverFoco } from "@/lib/ayla/experimental-foco";
import { montarMundo } from "@/lib/ayla/__harness/cenario";

beforeEach(() => { vi.stubGlobal("fetch", vi.fn(() => { throw Error("Rede proibida no baseline de identidade"); })); });
afterEach(() => { expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals(); });
const membros = [{ id: "lia", nome: "Lia", genero: "feminino" as const }, { id: "gabriel", nome: "Gabriel", genero: "masculino" as const }];

for (const [caso, texto, contexto, esperado] of [
  ["troca explícita vence histórico", "Agora quero falar de Lia", "gabriel", { tipo: "resolvido", membroId: "lia", motivo: "nome" }],
  ["referência à filha vence histórico do irmão", "Minha filha chorou", "gabriel", { tipo: "resolvido", membroId: "lia", motivo: "genero" }],
  ["sem referência e sem histórico não escolhe primeiro filho", "Não deu certo", null, { tipo: "ambiguo" }],
  ["contexto que não pertence à lista não resolve", "Não deu certo", "outra-familia", { tipo: "ambiguo" }],
] as const) test(`ANTES identidade: ${caso}`, () => {
  const result = resolverMembroAlvo({ texto, membros, membroContexto: contexto });
  expect(result).toMatchObject(esperado);
  console.log(JSON.stringify({ caso, entrada: texto, result, alcance: "regra-de-alvo-nao-turno-integrado" }));
});

test("ANTES identidade: duas filhas e referência genérica não herdam foco anterior", () => {
  const result = resolverMembroAlvo({ texto: "Minha filha chorou", membros: [membros[0], { id: "joana", nome: "Joana", genero: "feminino" }], membroContexto: "lia" });
  expect(result).toMatchObject({ tipo: "ambiguo", motivo: "genero" });
});

test("ANTES identidade: nome no primeiro balão sem resposta sobrevive à continuação", () => {
  const texto = textoDoTurnoSemResposta([{ direcao: "inbound", texto: "Hoje chorou muito" }, { direcao: "inbound", texto: "Agora é sobre a Lia" }, { direcao: "outbound", texto: "Falávamos de Gabriel" }], "Hoje chorou muito");
  expect(texto).toBe("Agora é sobre a Lia\nHoje chorou muito");
  expect(resolverMembroAlvo({ texto, membros, membroContexto: "gabriel" })).toMatchObject({ tipo: "resolvido", membroId: "lia" });
});

test("ANTES identidade: brincadeira conjunta mantém foco compartilhado no resolver do produtor", async () => {
  const world = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2021-05-01" }, { nome: "Gabriel", nascimento: "2019-04-01" }] });
  const lista = Object.entries(world.membros).map(([nome, id]) => ({ id, nome }));
  const result = await resolverFoco(world.db.cliente(), world.familyId, "Quero uma brincadeira para os dois", lista);
  expect(result.tipo).toBe("compartilhado"); expect(result.membros).toEqual(lista);
  expect(world.db.escritas).toHaveLength(0);
  console.log(JSON.stringify({ caso: "brincadeira-para-os-dois", foco: result.tipo, membros: result.membros.map((m) => m.nome), alcance: "resolverFoco-isolado-nao-prova-injecao-ou-fala" }));
});
