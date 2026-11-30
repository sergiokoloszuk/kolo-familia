import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { carregarApoios } from "./apoio-dados";

function ausente(codigo: string, tabelaQueFalha = "ambas") {
  const consultas: { tabela: string; filtros: [string, unknown][] }[] = [];
  const cliente = {
    from(tabela: string) {
      const consulta = { tabela, filtros: [] as [string, unknown][] };
      consultas.push(consulta);
      const retorno = {
        select: () => retorno,
        eq: (campo: string, valor: unknown) => { consulta.filtros.push([campo, valor]); return retorno; },
        order: () => retorno,
        limit: () => retorno,
        then: (resolver: (r: unknown) => unknown) => Promise.resolve({
          data: null,
          error: tabelaQueFalha === "ambas" || tabelaQueFalha === tabela ? { code: codigo, message: "fixture sem tabela" } : null,
        }).then(resolver),
      };
      return retorno;
    },
  } as unknown as SupabaseClient;
  return { cliente, consultas };
}

afterEach(() => vi.restoreAllMocks());

describe("apoios sem a migração 0102", () => {
  it.each(["42P01", "PGRST205"])("%s entrega padrões utilizáveis e não afirma persistência", async (codigo) => {
    const { cliente, consultas } = ausente(codigo);
    const resultado = await carregarApoios(cliente, "qa-crianca-a");
    expect(resultado).toMatchObject({
      persistencia: false,
      primeiroDepois: { primeiro: "Lição", depois: "Princesa" },
      kit: { lugar: "consultorio", minutos: 5 },
      espera: { minutos: 5, anterior: null },
      relatos: [],
    });
    expect(consultas).toHaveLength(2);
    for (const c of consultas) expect(c.filtros).toContainEqual(["membro_atipico_id", "qa-crianca-a"]);
  });

  it.each(["ludico_apoios", "ludico_esperas"])("aplicação parcial com %s ausente também não promete guardar", async (tabela) => {
    expect((await carregarApoios(ausente("42P01", tabela).cliente, "qa-a")).persistencia).toBe(false);
  });

  it("falha de consulta diferente de tabela ausente também não vira sucesso", async () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await carregarApoios(ausente("42501").cliente, "qa-a")).persistencia).toBe(false);
    expect(erro).toHaveBeenCalled();
  });

  it("controle positivo: com tabelas, recupera só as escolhas e relatos da criança ativa", async () => {
    const banco = new BancoMemoria();
    banco.semear("ludico_apoios", [
      { membro_atipico_id: "qa-a", tipo: "primeiro_depois", payload: { primeiro: "Banho", depois: "Dormir" } },
      { membro_atipico_id: "qa-b", tipo: "primeiro_depois", payload: { primeiro: "Lição", depois: "Princesa" } },
      { membro_atipico_id: "qa-a", tipo: "kit_espera", payload: { lugar: "fila", minutos: 10 } },
    ]);
    banco.semear("ludico_esperas", [
      { membro_atipico_id: "qa-a", duracao_min: 5, relato: "ajuda" },
      { membro_atipico_id: "qa-b", duracao_min: 10, relato: "bem" },
    ]);
    expect(await carregarApoios(banco.cliente(), "qa-a")).toMatchObject({
      persistencia: true,
      primeiroDepois: { primeiro: "Banho", depois: "Dormir" },
      kit: { lugar: "fila", minutos: 10 },
      relatos: [{ duracaoMin: 5, relato: "ajuda" }],
    });
    expect(banco.escritas).toEqual([]);
  });
});
