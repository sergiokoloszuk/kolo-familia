import { describe, expect, it } from "vitest";
import { lerTurnoDemo } from "./sugestoes";
const ler = (tipo: string, sugestoes: unknown[]) => lerTurnoDemo(JSON.stringify({ resposta: "Em qual momento?", tipo, sugestoes }));

describe("escolhas opcionais da demo", () => {
  it("preserva até três alternativas distintas da pergunta", () => {
    expect(ler("investigacao", ["Na saída", "na saída", "Na volta", "Antes", "Depois"]).sugestoes).toEqual(["Na saída", "Na volta", "Antes"]);
  });
  it("aceita duas, omite uma isolada ou inválida", () => {
    expect(ler("investigacao", [" Hoje ", "Ontem"]).sugestoes).toEqual(["Hoje", "Ontem"]);
    expect(ler("investigacao", [12, "Hoje", "A".repeat(61), "Ontem\nHoje"]).sugestoes).toEqual([]);
  });
  it("deixa orientação, recusa e fechamento sem menu", () => {
    expect(ler("outra", ["a", "b"]).sugestoes).toEqual([]);
  });
  it("preserva resposta simples e rejeita envelope incompleto", () => {
    expect(lerTurnoDemo("Pode contar.")).toEqual({resposta:"Pode contar.",sugestoes:[]});
    expect(() => lerTurnoDemo('{"tipo":"outra"}')).toThrow();
  });
});
