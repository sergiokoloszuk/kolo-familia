import React from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  slots: [] as unknown[],
  cursor: 0,
  refs: [] as Array<{ current: unknown }>,
  refCursor: 0,
}));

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
    useRef: (initial: unknown) => {
      const indice = h.refCursor++;
      if (!(indice in h.refs)) h.refs[indice] = { current: initial };
      return h.refs[indice];
    },
  };
});

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => <a href={String(href)} {...props}>{children}</a>,
}));
vi.mock("@/lib/analytics/track-client", () => ({ track: vi.fn() }));

import { TimerClient } from "@/app/(app)/ludico/timer/timer-client";
import { TIMER_THEMES, TimerScene } from "@/app/(app)/ludico/timer/timer-scenes";

type No = { type?: unknown; props?: Record<string, unknown> };

function todos(valor: unknown): No[] {
  if (!valor || typeof valor !== "object") return [];
  if (Array.isArray(valor)) return valor.flatMap(todos);
  const no = valor as No;
  return [no, ...todos(no.props?.children)];
}

function tela(props: React.ComponentProps<typeof TimerClient> = {}) {
  h.cursor = 0;
  h.refCursor = 0;
  return TimerClient({ nomeCrianca: "Manu", storageScope: "familia:manu", ...props });
}

function html(props: React.ComponentProps<typeof TimerClient> = {}) {
  return renderToStaticMarkup(tela(props));
}

function texto(no: No) {
  return renderToStaticMarkup(no as React.ReactElement).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function botao(rotulo: string) {
  return todos(tela()).find((no) => no.type === "button" && texto(no).includes(rotulo))!;
}

function clicar(no: No) {
  (no.props?.onClick as (() => void) | undefined)?.();
}

beforeEach(() => {
  h.slots = [];
  h.cursor = 0;
  h.refs = [];
  h.refCursor = 0;
  vi.unstubAllGlobals();
});

describe("Cronômetro com bichinhos", () => {
  it("abre na experiência imersiva aprovada e entrega o combinado", () => {
    const markup = html({ depoisInicial: "tomar banho" });
    expect(markup).toContain("O sapinho do lago");
    expect(markup).toContain("5 minutos");
    expect(markup).toContain("tomar banho");
    expect(markup).toContain("5:00");
    expect(markup).toContain("Começar");
    expect(markup).toContain("Esperando junto");
    expect(markup).toContain("Robô neutro da Kolo");
  });

  it("mostra o avatar selecionado da criança quando ele existe", () => {
    const markup = html({ avatarUrl: "https://cdn.exemplo.test/avatar-assinado.webp" });
    expect(markup).toContain("https://cdn.exemplo.test/avatar-assinado.webp");
    expect(markup).toContain("Avatar de Manu");
    expect(markup).not.toContain("Robô neutro da Kolo");
  });

  it("convida a criar avatar sem bloquear o cronômetro", () => {
    const markup = html({ avatarHref: "/configuracoes/avatar/crianca-1?retomar=%2Fludico%2Ftimer" });
    expect(markup).toContain("Criar avatar de Manu");
    expect(markup).toContain("nas Rotinas e nas Histórias");
    expect(markup).toContain('href="/configuracoes/avatar/crianca-1?retomar=%2Fludico%2Ftimer"');
    expect(markup).toContain("Começar");
  });

  it("mostra as nove cenas com ilustração e descrição", () => {
    clicar(botao("Ajustar"));
    const markup = html();
    expect(TIMER_THEMES).toHaveLength(9);
    for (const tema of TIMER_THEMES) {
      expect(markup).toContain(tema.label);
      expect(markup).toContain(tema.descricao);
      expect(renderToStaticMarkup(<TimerScene tema={tema.key} progresso={.4} />)).toMatch(/<(svg|iframe)/);
    }
    expect(markup).toContain("3 min");
    expect(markup).toContain("15 min");
    expect(markup).not.toContain("Velocidade");
  });

  it("integra as bananas como contagem visual isolada e sem origem privilegiada", () => {
    const markup = html({ temaInicial: "bananas", duracaoInicial: 5 });
    const asset = readFileSync(new URL("../../../public/ludico/timer-bananas.html", import.meta.url), "utf8");

    expect(markup).toContain("O macaco das bananas");
    expect(markup).toContain('src="/ludico/timer-bananas.html"');
    expect(markup).toContain('sandbox="allow-scripts"');
    expect(markup).not.toContain("allow-same-origin");
    expect(markup).toContain('data-visual-countdown="bananas"');
    expect(asset).toContain("#dur [data-s]");
    expect(asset).toContain("kolo-timer-render");
    expect(asset).toContain("window.renderAt");
    expect(asset).not.toMatch(/<(?:script|img)[^>]+src=["']https?:\/\//i);
    expect(asset).not.toMatch(/<link[^>]+href=["']https?:\/\//i);
  });

  it("substitui o caleidoscópio pelo Jardim de Cristais com avatar e progresso visual", () => {
    const markup = html({
      temaInicial: "caleidoscopio",
      duracaoInicial: 5,
      avatarUrl: "https://cdn.exemplo.test/avatar-assinado.webp",
    });
    const asset = readFileSync(new URL("../../../public/ludico/timer-cristais.html", import.meta.url), "utf8");

    expect(markup).toContain("Jardim de Cristais");
    expect(markup).toContain('src="/ludico/timer-cristais.html"');
    expect(markup).toContain('sandbox="allow-scripts"');
    expect(markup).not.toContain("allow-same-origin");
    expect(markup).toContain('data-visual-countdown="caleidoscopio"');
    expect(markup).not.toContain("Esperando junto");
    expect(asset).toContain('id="avatar-foto"');
    expect(asset).toContain('id="mapa-avatar-foto"');
    expect(asset).toContain("tokenScale");
    expect(asset).toContain("kolo-timer-render");
    expect(asset).toContain("window.renderAt");
    expect(asset).not.toMatch(/<(?:script|img)[^>]+src=["']https?:\/\//i);
    expect(asset).not.toMatch(/<link[^>]+href=["']https?:\/\//i);
  });

  it("mantém a configuração do Kit: lagarta, cinco minutos e volta correta", () => {
    const markup = html({ temaInicial: "lagarta", duracaoInicial: 5, retornoHref: "/ludico/kit-espera", retornoLabel: "Kit de espera" });
    expect(markup).toContain("Da lagarta à borboleta");
    expect(markup).toContain("5 minutos");
    expect(markup).toContain('href="/ludico/kit-espera"');
    expect(markup).toContain("Folhas → casulo → voo");
  });

  it("conclui com o próximo passo e as três avaliações honestas", () => {
    tela();
    h.slots[0] = "fim";
    h.slots[4] = 5 * 60 * 1000;
    const markup = html({ depoisInicial: "ir para a mesa" });
    expect(markup).toContain("Acabou!");
    expect(markup).toContain("Agora:");
    expect(markup).toContain("Esperou bem");
    expect(markup).toContain("Esperou com ajuda");
    expect(markup).toContain("Foi difícil hoje");
    expect(markup).toContain("fica somente neste aparelho");
  });

  it("separa o histórico por família e criança na rota autenticada", () => {
    const pagina = readFileSync(new URL("../../app/(app)/ludico/timer/page.tsx", import.meta.url), "utf8");
    expect(pagina).toContain('.eq("family_account_id", family!.id)');
    expect(pagina).toContain('.eq("membro_atipico_id", ativaId)');
    expect(pagina).toContain('from("avatares_membros_atipicos")');
    expect(pagina).toContain("assinarImagem");
    expect(pagina).toContain("avatarUrl={avatarUrl}");
    expect(pagina).toContain("avatarHref=");
    expect(pagina).toContain("key={ativaId}");
    expect(pagina).toContain('storageScope={`${family!.id}:${ativaId}`}');
    expect(pagina).toContain('origem === "kit-espera"');
  });

  it("mantém movimento contínuo e respeita redução de movimento", () => {
    const css = readFileSync(new URL("../../app/(app)/ludico/timer/timer-animations.module.css", import.meta.url), "utf8");
    const cenas = readFileSync(new URL("../../app/(app)/ludico/timer/timer-scenes.tsx", import.meta.url), "utf8");
    const cristais = readFileSync(new URL("../../../public/ludico/timer-cristais.html", import.meta.url), "utf8");
    expect(css).toContain("animation: spin 7s linear infinite");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(cenas).toContain("className={motion.fly}");
    expect(cenas).toContain("className={motion.swim}");
    expect(cristais).toContain("const rot=RM?0:(T*3)%360");
    expect(cristais).toContain("prefers-reduced-motion: reduce");
  });
});
