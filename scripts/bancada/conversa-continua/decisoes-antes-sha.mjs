/** Leitura determinística das decisões puras do menu servido. Sem rede ou escrita. */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";

const root = process.env.AYLA_BASELINE_SOURCE;
const sha = process.env.AYLA_BASELINE_SHA;
if (!root || !sha) throw new Error("Defina AYLA_BASELINE_SOURCE e AYLA_BASELINE_SHA");
const actual = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (actual !== sha) throw new Error(`SHA diferente: ${actual}`);
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(pathToFileURL(resolve(root, "apps/web/src", `${specifier.slice(2)}.ts`)).href, context);
    }
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)
      && context.parentURL?.includes("/apps/web/src/")) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { montarMenuTemas, textoDoMenu, lerMenuDoTexto, interpretarEscolha, ehEntradaVaga } =
  await import(pathToFileURL(resolve(root, "apps/web/src/lib/conducao/entrada-guiada.ts")).href);
const { escolhaDoMenu } = await import(
  pathToFileURL(resolve(root, "apps/web/src/lib/ayla/entrada-guiada-estado.ts")).href
);
const { BancoMemoria } = await import(
  pathToFileURL(resolve(root, "apps/web/src/lib/ayla/__harness/banco-memoria.ts")).href
);

const comOnboarding = lerMenuDoTexto(textoDoMenu({
  menu: montarMenuTemas(["comunicacao", "rotina", "socializacao"]),
  nomeCrianca: "Lia",
}));
const semOnboarding = lerMenuDoTexto(textoDoMenu({ menu: montarMenuTemas([]) }));
const casos = [
  ["numero-1-com-onboarding", "1", comOnboarding],
  ["numero-1-sem-onboarding", "1", semOnboarding],
  ["dois-numeros", "1 e 3", comOnboarding],
  ["numero-repetido", "1 e 1", comOnboarding],
  ["fala-livre-com-numero", "quero a 2, mas o problema é outro", comOnboarding],
  ["idade-nao-e-escolha", "ela tem 2 anos", comOnboarding],
  ["numero-fora-do-menu", "42", comOnboarding],
  ["pedido-concreto", "Ela chorou na escola", comOnboarding],
  ["menu-explicito", "menu", comOnboarding],
  ["abertura-vaga", "oi", comOnboarding],
];
const horario = new Date();
async function escolhaNaOrdemDoTurno({ inserirAtual = false, outroAnterior = false, menuHorasAtras = 0 } = {}) {
  const db = new BancoMemoria();
  const menuEm = new Date(horario.getTime() - (menuHorasAtras * 60 + 2) * 60_000).toISOString();
  db.semear("ayla_messages", [{
    family_account_id: "familia-ficticia", tipo: "entrada_guiada", direcao: "outbound",
    texto: textoDoMenu({ menu: montarMenuTemas(["comunicacao"]) }), created_at: menuEm,
  }]);
  if (outroAnterior) db.semear("ayla_messages", [{
    family_account_id: "familia-ficticia", direcao: "inbound", texto: "outro assunto",
    created_at: new Date(horario.getTime() - 60_000).toISOString(),
  }]);
  if (inserirAtual) {
    const { error } = await db.from("ayla_messages").insert({
      family_account_id: "familia-ficticia", direcao: "inbound", texto: "1",
    }).select("id").single();
    if (error) throw new Error(`Falha no insert em memória: ${error.message}`);
  }
  return {
    resultado: await escolhaDoMenu(db.cliente(), "familia-ficticia", "1", horario),
    inboundPersistidos: db.linhas("ayla_messages").filter((m) => m.direcao === "inbound").length,
  };
}
const pendencia = {
  semInboundAtual: await escolhaNaOrdemDoTurno(),
  comInboundAtualJaPersistido: await escolhaNaOrdemDoTurno({ inserirAtual: true }),
  comOutroInboundAnterior: await escolhaNaOrdemDoTurno({ outroAnterior: true }),
  menuVencido: await escolhaNaOrdemDoTurno({ menuHorasAtras: 25 }),
};
process.stdout.write(`${JSON.stringify({ casos: casos.map(([id, texto, opcoes]) => ({
  id,
  entrada: texto,
  entradaVaga: ehEntradaVaga(texto),
  escolha: interpretarEscolha(texto, opcoes),
  primeiraOpcao: opcoes[0]?.rotulo ?? null,
})), pendencia }, null, 2)}\n`);
