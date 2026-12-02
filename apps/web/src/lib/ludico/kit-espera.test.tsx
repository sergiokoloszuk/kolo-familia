import React from "react";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ slots: [] as unknown[], cursor: 0 }));

vi.mock("react", async () => {
  const real = await vi.importActual<typeof import("react")>("react");
  return {
    ...real,
    useState: (initial: unknown) => {
      const indice = h.cursor++;
      if (!(indice in h.slots)) h.slots[indice] = typeof initial === "function" ? (initial as () => unknown)() : initial;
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
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => <a href={String(href)} {...props}>{children}</a>,
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span data-src={src} aria-label={alt} />,
}));
vi.mock("@/lib/analytics/track-client", () => ({ track: vi.fn() }));

import { KitEsperaClient } from "@/app/(app)/ludico/kit-espera/kit-espera-client";
import { TimerClient } from "@/app/(app)/ludico/timer/timer-client";

type No = { type?: unknown; props?: Record<string, unknown> };

function todos(valor: unknown): No[] {
  if (!valor || typeof valor !== "object") return [];
  if (Array.isArray(valor)) return valor.flatMap(todos);
  const no = valor as No;
  return [no, ...todos(no.props?.children)];
}

function tela() {
  h.cursor = 0;
  return KitEsperaClient({ nomeCrianca: "Mario" });
}

function html() {
  return renderToStaticMarkup(tela());
}

function texto(no: No) {
  return renderToStaticMarkup(no as React.ReactElement).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function botao(rotulo: string) {
  return todos(tela()).find((no) => no.type === "button" && texto(no).includes(rotulo))!;
}

function abrirAtalho(titulo: string) {
  const no = todos(tela()).find((item) => typeof item.type === "function" && item.props?.titulo === titulo)!;
  (no.props?.onClick as (() => void) | undefined)?.();
}

function clicar(no: No) {
  (no.props?.onClick as (() => void) | undefined)?.();
}

beforeEach(() => {
  h.slots = [];
  h.cursor = 0;
});

describe("Kit de espera", () => {
  it("abre no visual aprovado com os quatro contextos e quatro apoios", () => {
    const markup = html();
    for (const textoEsperado of [
      "Consultório",
      "Restaurante",
      "Fila",
      "Viagem de carro",
      "Cronômetro de espera",
      "Eu vejo com meus olhinhos",
      "Cartões para pedir",
      "Mini-história",
    ]) expect(markup).toContain(textoEsperado);
    expect(markup).toContain("/ludico/timer?tema=lagarta&amp;duracao=5&amp;origem=kit-espera");
    expect(markup).toContain("não são guardados ao sair");
  });

  it("entrega a brincadeira dos olhinhos e permite uma nova rodada", () => {
    abrirAtalho("Eu vejo com meus olhinhos");
    expect(html()).toContain("A criança pode apontar ou falar. Apontar já vale.");
    expect(html()).toContain("amarelo");
    clicar(botao("Outra cor"));
    expect(html()).toContain("roxo");
    expect(html()).toContain("Voltar ao Kit de espera");
  });

  it("entrega os quatro cartões e mantém o limite de CAA visível", () => {
    abrirAtalho("Cartões para pedir");
    let markup = html();
    expect(markup).toContain(">Pausa<");
    expect(markup).toContain(">Água<");
    expect(markup).toContain(">Banheiro<");
    expect(markup).toContain(">Barulho demais<");
    expect(markup).toContain("não substituem a comunicação alternativa ou a CAA");
    clicar(botao("Água"));
    markup = html();
    expect(markup).toContain("Quero água");
    expect(markup).toContain("Ver os cartões");
  });

  it("abre a história real do protótipo, com nome ativo e navegação", () => {
    clicar(botao("Mini-história"));
    expect(html()).toContain("Uma mini-história para Mario");
    expect(html()).toContain("Página 1 de 5");
    expect(html()).toContain("uma criança chamada Mario");
    clicar(botao("Próxima"));
    expect(html()).toContain("Página 2 de 5");
    expect(html()).toContain("Havia uma fila na entrada");
    expect(html()).not.toContain("Mario sabe esperar");
  });

  it("pré-configura o Timer com lagarta e cinco minutos", () => {
    h.cursor = 0;
    const arvore = TimerClient({ temaInicial: "lagarta", duracaoInicial: 5 });
    const setup = todos(arvore).find((no) => typeof no.type === "function" && (no.type as { name?: string }).name === "Setup")!;
    const setupArvore = (setup.type as (props: Record<string, unknown>) => unknown)(setup.props!);
    const botoes = todos(setupArvore).filter((no) => no.type === "button");
    const lagarta = botoes.find((no) => texto(no).includes("Lagarta vira borboleta"))!;
    const cinco = botoes.find((no) => texto(no) === "5 min")!;
    expect(String(lagarta.props?.className)).toContain("bg-brand-purple");
    expect(String(cinco.props?.className)).toContain("bg-brand-purple");
  });

  it("fica descobrível, isolado por família e remontado na troca de criança", () => {
    const hub = readFileSync(new URL("../../app/(app)/ludico/page.tsx", import.meta.url), "utf8");
    const ajuda = readFileSync(new URL("../../app/(app)/ajuda/actions.ts", import.meta.url), "utf8");
    const pagina = readFileSync(new URL("../../app/(app)/ludico/kit-espera/page.tsx", import.meta.url), "utf8");
    expect(hub).toContain('href: "/ludico/kit-espera"');
    expect(hub).toContain('ferramenta: "Kit de espera"');
    expect(ajuda).toContain('{ rota: "/ludico/kit-espera", label: "Kit de espera" }');
    expect(pagina).toContain('.eq("family_account_id", family!.id)');
    expect(pagina).toContain("<ConteudoDaCrianca");
    expect(pagina).toContain("<KitEsperaClient key={ativaId}");
  });

  it("inclui as cinco ilustrações aprovadas do protótipo", () => {
    for (let pagina = 1; pagina <= 5; pagina += 1) {
      expect(existsSync(new URL(`../../../public/ludico/kit-espera/zoologico-${pagina}.jpg`, import.meta.url))).toBe(true);
    }
  });
});
