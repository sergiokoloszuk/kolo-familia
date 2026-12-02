import React from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ slots: [] as unknown[], cursor: 0 }));

vi.mock("react", async () => {
  const real = await vi.importActual<typeof import("react")>("react");
  return {
    ...real,
    useState: (initial: unknown) => {
      const indice = h.cursor++;
      if (!(indice in h.slots)) {
        h.slots[indice] = typeof initial === "function" ? (initial as () => unknown)() : initial;
      }
      return [h.slots[indice], (valor: unknown) => {
        h.slots[indice] = typeof valor === "function"
          ? (valor as (atual: unknown) => unknown)(h.slots[indice])
          : valor;
      }];
    },
    useEffect: () => {},
    useRef: () => ({ current: null }),
  };
});

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={String(href)} {...props}>{children}</a>
  ),
}));
vi.mock("@/lib/analytics/track-client", () => ({ track: vi.fn() }));

import { PrimeiroDepoisClient } from "@/app/(app)/ludico/primeiro-depois/primeiro-depois-client";
import { TimerClient } from "@/app/(app)/ludico/timer/timer-client";
import { ATIVIDADES_PRIMEIRO_DEPOIS } from "./atividades-ludico";

type No = { type?: unknown; props?: Record<string, unknown> };

function todos(valor: unknown): No[] {
  if (!valor || typeof valor !== "object") return [];
  if (Array.isArray(valor)) return valor.flatMap(todos);
  const no = valor as No;
  return [no, ...todos(no.props?.children)];
}

function tela() {
  h.cursor = 0;
  return PrimeiroDepoisClient({ nomeCrianca: "Manu" });
}

function texto(no: No) {
  return renderToStaticMarkup(no as React.ReactElement).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function botao(rotulo: string, ocorrencia = 0) {
  const encontrados = todos(tela()).filter((no) => no.type === "button" && texto(no).includes(rotulo));
  return encontrados[ocorrencia]!;
}

function clicar(no: No) {
  (no.props?.onClick as (() => void) | undefined)?.();
}

beforeEach(() => {
  h.slots = [];
  h.cursor = 0;
});

describe("Primeiro e depois", () => {
  it("abre no estado aprovado, com a próxima atividade entregue ao cronômetro", () => {
    const html = renderToStaticMarkup(tela());
    expect(html).toContain("Para Manu ver o que vem agora");
    expect(html).toContain("Lição");
    expect(html).toContain("Princesa");
    expect(html).toContain("As escolhas ficam nesta tela e não são guardadas ao sair.");
    expect(html).toContain("/ludico/timer?depois=princesa&amp;origem=primeiro-depois");
  });

  it("o cronômetro recebe a atividade seguinte já preenchida", () => {
    h.cursor = 0;
    const html = renderToStaticMarkup(TimerClient({ depoisInicial: "princesa" }));
    expect(html).toContain("Depois");
    expect(html).toContain("princesa");
  });

  it("ao concluir o primeiro cartão, destaca o segundo como Agora e permite recomeçar", () => {
    clicar(botao("Lição: feito!"));
    let html = renderToStaticMarkup(tela());
    expect(html).toContain("Agora");
    expect(html).toContain("Recomeçar");
    expect(html).not.toContain("Usar o cronômetro");

    clicar(botao("Recomeçar"));
    html = renderToStaticMarkup(tela());
    expect(html).toContain("Lição: feito!");
    expect(html).toContain("Usar o cronômetro");
  });

  it("oferece as 16 figuras nos dois lados e aplica as trocas localmente", () => {
    clicar(botao("Trocar"));
    const arvore = tela();
    const htmlModal = renderToStaticMarkup(arvore);
    expect(htmlModal.match(/aria-pressed=/g)).toHaveLength(ATIVIDADES_PRIMEIRO_DEPOIS.length * 2);
    expect(htmlModal).toContain("Imprimir os cartões");

    const grades = todos(arvore).filter((no) => typeof no.type === "function" && (no.type as { name?: string }).name === "Grade");
    const primeiraGrade = (grades[0]!.type as (props: Record<string, unknown>) => unknown)(grades[0]!.props!);
    const segundaGrade = (grades[1]!.type as (props: Record<string, unknown>) => unknown)(grades[1]!.props!);
    clicar(todos(primeiraGrade).find((no) => no.type === "button" && texto(no).includes("Banho"))!);
    clicar(todos(segundaGrade).find((no) => no.type === "button" && texto(no).includes("Dormir"))!);
    const html = renderToStaticMarkup(tela());
    expect(html).toContain("Banho: feito!");
    expect(html).toContain("depois=dormir");
  });

  it("abre a impressão pelo botão aprovado", () => {
    const imprimir = vi.fn();
    vi.stubGlobal("window", { print: imprimir });
    clicar(botao("Trocar"));
    clicar(botao("Imprimir os cartões"));
    expect(imprimir).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it("fica descobrível no Lúdico e na Ajuda pela rota canônica", () => {
    const hub = readFileSync(new URL("../../app/(app)/ludico/page.tsx", import.meta.url), "utf8");
    const ajuda = readFileSync(new URL("../../app/(app)/ajuda/actions.ts", import.meta.url), "utf8");
    const pagina = readFileSync(new URL("../../app/(app)/ludico/primeiro-depois/page.tsx", import.meta.url), "utf8");
    expect(hub).toContain('href: "/ludico/primeiro-depois"');
    expect(hub).toContain('ferramenta: "Primeiro e depois"');
    expect(ajuda).toContain('{ rota: "/ludico/primeiro-depois", label: "Primeiro e depois" }');
    expect(ajuda).toContain("As escolhas desta atividade não ficam salvas ao sair.");
    expect(pagina).toContain('.eq("family_account_id", family!.id)');
    expect(pagina).toContain("<ConteudoDaCrianca");
    expect(pagina).toContain("<PrimeiroDepoisClient key={ativaId}");
  });
});
