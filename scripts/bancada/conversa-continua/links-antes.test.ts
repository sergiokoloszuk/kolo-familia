/** Token -> /auth/wa -> Location/HTML, sem GoTrue, navegador, cookies reais ou rede. */
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
import { criarLinkAcesso } from "@/lib/auth/acesso-link";
import { destinoDoConvite } from "@/lib/ayla/convite-perfil";
import { normalizarDestino } from "@/lib/auth/destino-link";
import { resolverCriancaAtiva } from "@/lib/crianca-ativa";

const probe = vi.hoisted(() => ({ admin: null as any, user: null as any, verified: 0, minted: 0, creates: 0, network: [] as string[] }));
vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: () => { probe.creates++; return probe.admin; },
  createClient: async () => ({ auth: {
    getUser: async () => ({ data: { user: probe.user } }),
    verifyOtp: async () => { probe.verified++; return { error: null }; },
  } }),
}));
vi.mock("next/headers", () => ({ cookies: async () => { throw Error("Cookie real proibido"); } }));
import { GET } from "@/app/auth/wa/route";
const NOW = new Date("2026-10-10T02:00:00.000Z");
const ROTINA = "00000000-0000-4000-8000-000000000001";
const FOREIGN = "00000000-0000-4000-8000-000000000002";

beforeEach(() => {
  probe.user = null; probe.verified = 0; probe.minted = 0; probe.creates = 0; probe.network.length = 0;
  vi.useFakeTimers(); vi.setSystemTime(NOW);
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.kolofamilia.com.br");
  vi.stubGlobal("fetch", async (input: unknown) => { probe.network.push(String(input)); throw Error("Rede proibida"); });
});
afterEach(() => {
  const network = [...probe.network];
  vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs();
  expect(network).toEqual([]);
});
function mundo() {
  const m = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }, { nome: "Gabriel", nascimento: "2019-04-01" }] });
  Object.assign(m.db.linhas("family_accounts")[0], { user_id: "usuario-ficticio" });
  m.db.semear("rotinas", [{ id: ROTINA, family_account_id: m.familyId, membro_atipico_id: m.membros.Lia }]);
  probe.admin = { ...m.db.cliente(), auth: { admin: {
    getUserById: async () => ({ data: { user: { email: "ana@example.invalid" } } }),
    generateLink: async () => { probe.minted++; return { data: { properties: { hashed_token: "somente-bancada" } } }; },
  } } };
  return m;
}
async function link(m: ReturnType<typeof mundo>, destino: string) {
  const value = await criarLinkAcesso(m.db.cliente(), { familyId: m.familyId, next: destino });
  expect(value).toBeTruthy(); return value!;
}
function abrir(url: string, agent = "NavegadorSintetico") {
  return GET(new Request(url, { headers: { "user-agent": agent } }) as any);
}
const destinos = {
  perfil: (m: ReturnType<typeof mundo>) => destinoDoConvite("comunicacao"),
  evolucao: () => "/evolucao/registros",
  assinatura: () => "/assinatura",
  precos: () => "/precos",
  conta: () => "/configuracoes/conta",
  historia: (m: ReturnType<typeof mundo>) => `/historias/criar?membro=${m.membros.Lia}`,
  avatar: (m: ReturnType<typeof mundo>) => `/configuracoes/avatar/${m.membros.Lia}?origem=whatsapp`,
  rotina: () => `/ludico/rotinas/${ROTINA}`,
  rotina_semana: () => "/ludico/rotinas/semana",
};
for (const [nome, destino] of Object.entries(destinos)) for (const sessao of [false, true]) {
  test(`ANTES ${nome}: destino preservado com sessão ${sessao}`, async () => {
    const m = mundo(); probe.user = sessao ? { id: "usuario-ficticio" } : null;
    const next = destino(m); const response = await abrir(await link(m, next));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`https://app.kolofamilia.com.br${next}`);
    expect(probe.verified).toBe(sessao ? 0 : 1); expect(probe.minted).toBe(sessao ? 0 : 1);
    expect(m.db.linhas("acessos_app")[0].usos).toBe(1);
  });
}
test("ANTES expirado sem sessão: HTML orienta pedir outro, sem autenticar", async () => {
  const m = mundo(); const url = await link(m, "/assinatura");
  vi.setSystemTime(new Date(NOW.getTime() + 30 * 86400000));
  const response = await abrir(url); const html = await response.text();
  expect(response.status).toBe(200); expect(response.headers.get("location")).toBeNull();
  expect(html).toContain("Esse link já expirou"); expect(html).toContain("quero entrar");
  expect(probe.verified).toBe(0); expect(probe.minted).toBe(0);
});
test("ANTES expirado com sessão: perde destino do token e cai em estratégias", async () => {
  const m = mundo(); const url = await link(m, "/assinatura"); probe.user = { id: "usuario-ficticio" };
  vi.setSystemTime(new Date(NOW.getTime() + 30 * 86400000));
  expect((await abrir(url)).headers.get("location")).toBe("https://app.kolofamilia.com.br/estrategias");
  expect(probe.verified).toBe(0);
});
test("ANTES preview: não consulta cliente nem consome token", async () => {
  const m = mundo(); const url = await link(m, "/assinatura");
  const response = await abrir(url, "WhatsApp/2");
  expect(response.headers.get("location")).toBeNull(); expect(await response.text()).toContain("Abrindo o Kolo");
  expect(probe.creates).toBe(0); expect(m.db.linhas("acessos_app")[0].usos ?? 0).toBe(0);
});
test("ANTES query next interna pode substituir destino salvo no token", async () => {
  const m = mundo(); const url = await link(m, "/kolo-vivo?dominio=sono");
  expect((await abrir(url + "&next=%2Fassinatura")).headers.get("location")).toBe("https://app.kolofamilia.com.br/assinatura");
});
test("ANTES sessão de outra conta também redireciona e incrementa uso antes de conferir titular", async () => {
  const m = mundo(); const url = await link(m, "/kolo-vivo?dominio=comunicacao");
  probe.user = { id: "outra-conta-ficticia" };
  const response = await abrir(url);
  expect(response.headers.get("location")).toBe("https://app.kolofamilia.com.br/kolo-vivo?dominio=comunicacao");
  expect(m.db.linhas("acessos_app")[0].usos).toBe(1);
  expect(probe.verified).toBe(0);
  // O destino final é solicitado, mas esta bancada não renderiza a página.
});
test("ANTES falha ao persistir contador não impede redirecionamento", async () => {
  const m = mundo(); const url = await link(m, "/assinatura");
  probe.user = { id: "usuario-ficticio" };
  m.db.falhamAoEscrever.add("acessos_app");
  const response = await abrir(url);
  expect(response.headers.get("location")).toBe("https://app.kolofamilia.com.br/assinatura");
  expect(m.db.linhas("acessos_app")[0].usos ?? 0).toBe(0);
});
test("ANTES ajuda não está na allowlist de token, apesar de a página existir", async () => {
  const m = mundo(); const url = await link(m, "/ajuda");
  expect(m.db.linhas("acessos_app")[0].next).toBe("/painel");
  expect((await abrir(url)).headers.get("location")).toBe("https://app.kolofamilia.com.br/painel");
});
test("ANTES registrar o dia não está na allowlist de token e cai no Painel", async () => {
  const m = mundo(); const url = await link(m, "/registrar/diario");
  expect(m.db.linhas("acessos_app")[0].next).toBe("/painel");
  expect((await abrir(url)).headers.get("location")).toBe("https://app.kolofamilia.com.br/painel");
});
for (const [nome, destino, volta] of [
  ["rotina", `/ludico/rotinas/${FOREIGN}`, "/ludico/rotinas"],
  ["avatar", `/configuracoes/avatar/${FOREIGN}`, "/configuracoes/avatar"],
]) test(`ANTES ${nome} externo: destino recusa artefato de outra família`, async () => {
  const m = mundo(); m.db.semear(nome === "rotina" ? "rotinas" : "membros_atipicos", [{ id: FOREIGN, family_account_id: "outra-familia" }]);
  expect((await abrir(await link(m, destino))).headers.get("location")).toBe(`https://app.kolofamilia.com.br${volta}`);
});
test("ANTES falha de gravação: não fabrica link utilizável", async () => {
  const m = mundo(); m.db.falhamAoEscrever.add("acessos_app");
  expect(await criarLinkAcesso(m.db.cliente(), { familyId: m.familyId, next: "/assinatura" })).toBeNull();
});
test("ANTES Perfil: destino leva domínio, mas criança vem do cookie ou primeiro membro", () => {
  const membros = [{ id: "lia" }, { id: "gabriel" }];
  expect(normalizarDestino(destinoDoConvite("comunicacao"))).toBe("/kolo-vivo?dominio=comunicacao");
  expect(resolverCriancaAtiva(membros, "gabriel")?.id).toBe("gabriel");
  expect(resolverCriancaAtiva(membros, null)?.id).toBe("lia");
});
