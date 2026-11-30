import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  slots: [] as unknown[], cursor: 0, pendentes: [] as Promise<unknown>[],
  salvarKit: vi.fn(), salvarPd: vi.fn(),
}));
vi.mock("react", async () => ({
  ...await vi.importActual<typeof import("react")>("react"),
  useState(initial: unknown) {
    const i = h.cursor++;
    if (!(i in h.slots)) h.slots[i] = typeof initial === "function" ? (initial as () => unknown)() : initial;
    return [h.slots[i], (v: unknown) => { h.slots[i] = typeof v === "function" ? (v as (x: unknown) => unknown)(h.slots[i]) : v; }];
  },
  useTransition: () => [false, (fn: () => Promise<unknown>) => { h.pendentes.push(fn()); }],
}));
vi.mock("@/app/(app)/ludico/apoio-actions", () => ({ salvarKitEspera: h.salvarKit, salvarPrimeiroDepois: h.salvarPd }));
import { PrimeiroDepoisClient } from "@/app/(app)/ludico/primeiro-depois/primeiro-depois-client";
import { KitEsperaClient } from "@/app/(app)/ludico/kit-espera/kit-espera-client";

type Elemento = { type?: unknown; props?: Record<string, unknown> };
function todos(no: unknown): Elemento[] {
  if (!no || typeof no !== "object") return [];
  if (Array.isArray(no)) return no.flatMap(todos);
  const n = no as Elemento;
  if (typeof n.type === "function" && n.type.name === "Grade") {
    return [n, ...todos((n.type as (props: unknown) => unknown)(n.props))];
  }
  return [n, ...todos(n.props?.children), ...todos(n.props?.acao), ...todos(n.props?.rodape)];
}
function clicar(no: unknown, texto: string) {
  const alvo = todos(no).find(n => n.type === "button" && renderToStaticMarkup(n as React.ReactElement).includes(texto));
  expect(alvo, texto).toBeDefined();
  (alvo!.props!.onClick as () => void)();
}
function pd(persistencia = false) {
  h.cursor = 0;
  return PrimeiroDepoisClient({ membroId: "qa-a", nomeCrianca: "QA-GROK-20261130 A", primeiroInicial: "Lição", depoisInicial: "Princesa", persistencia });
}
function kit(persistencia = false) {
  h.cursor = 0;
  return KitEsperaClient({ membroId: "qa-a", nomeCrianca: "QA-GROK-20261130 A", lugarInicial: "consultorio", minutos: 5, persistencia });
}
beforeEach(() => {
  h.slots = []; h.cursor = 0; h.pendentes = [];
  h.salvarKit.mockReset().mockResolvedValue({ ok: true });
  h.salvarPd.mockReset().mockResolvedValue({ ok: true });
});

describe("uso local sem a 0102 e sem falso salvo", () => {
  it("Primeiro e depois abre, troca a figura e conclui sem pedir gravação indisponível", async () => {
    expect(renderToStaticMarkup(pd())).toContain("Ainda não consigo guardar entre visitas.");
    clicar(pd(), "Trocar");
    clicar(pd(), "Banho");
    await Promise.all(h.pendentes);
    expect(h.salvarPd).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(pd())).toContain("Ainda não consigo guardar entre visitas.");
    clicar(pd(), "Pronto");
    clicar(pd(), "Banho: feito!");
    expect(renderToStaticMarkup(pd())).toContain("Agora");
  });
  it("Kit muda o lugar, mantém aviso e abre os cartões com CAA sem gravar", async () => {
    expect(renderToStaticMarkup(kit())).toContain("Ainda não consigo guardar entre visitas.");
    clicar(kit(), "Restaurante");
    await Promise.all(h.pendentes);
    expect(h.salvarKit).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(kit())).toContain("Ainda não consigo guardar entre visitas.");
    clicar(kit(), "Cartões para pedir");
    expect(renderToStaticMarkup(kit())).toMatch(/não substitu/i);
  });
  it("controle positivo: persistência disponível mantém a gravação da escolha da criança", async () => {
    clicar(kit(true), "Restaurante");
    await Promise.all(h.pendentes);
    expect(h.salvarKit).toHaveBeenCalledWith({ membroId: "qa-a", lugar: "restaurante", minutos: 5 });
    expect(renderToStaticMarkup(kit(true))).not.toContain("Ainda não consigo guardar");
  });
  it("falha real ao guardar não desaparece atrás de um sucesso", async () => {
    h.salvarKit.mockResolvedValue({ ok: false, error: "QA: não guardou" });
    clicar(kit(true), "Restaurante");
    await Promise.all(h.pendentes);
    expect(renderToStaticMarkup(kit(true))).toContain("QA: não guardou");
  });
});
