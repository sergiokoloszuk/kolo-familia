import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VIRADA } from "./demo-conversao";

const { acesso, from } = vi.hoisted(() => ({ acesso: vi.fn(), from: vi.fn() }));
vi.mock("@/lib/auth/require-dashboard", () => ({ requireDashboard: acesso }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: () => ({ from }) }));
import Pagina from "@/app/(app)/dashboards/crm/page";

function banco(respostas = [3, 2, 1].map(count => ({ count, error: null as unknown }))) {
  const consultas: unknown[][] = [];
  from.mockImplementation((tabela: string) => {
    const passos: unknown[] = [tabela];
    consultas.push(passos);
    const resposta = respostas.shift();
    const q = {
      select(...args: unknown[]) { passos.push(["select", ...args]); return q; },
      eq(...args: unknown[]) { passos.push(["eq", ...args]); return q; },
      gte(...args: unknown[]) { passos.push(["gte", ...args]); return q; },
      lt(...args: unknown[]) { passos.push(["lt", ...args]); return q; },
      then(resolve: (r: typeof resposta) => unknown) { return Promise.resolve(resposta).then(resolve); },
    };
    return q;
  });
  return consultas;
}

beforeEach(() => { vi.clearAllMocks(); acesso.mockResolvedValue({ isAdmin: false }); });

describe("CRM somente agregado", () => {
  it("recusa antes de consultar crm_leads", async () => {
    acesso.mockRejectedValue(new Error("sem acesso"));
    await expect(Pagina({ searchParams: Promise.resolve({}) })).rejects.toThrow("sem acesso");
    expect(from).not.toHaveBeenCalled();
  });
  it.each(["nova", "historico", "tudo"])("consulta apenas contagens na coorte %s", async coorte => {
    const consultas = banco();
    const html = renderToStaticMarkup(await Pagina({ searchParams: Promise.resolve({ coorte }) }));
    expect(consultas).toHaveLength(3);
    for (const q of consultas) {
      expect(q[0]).toBe("crm_leads");
      expect(q).toContainEqual(["select", "family_account_id,family_accounts!inner(id)", { count: "exact", head: true }]);
      expect(q).toContainEqual(["eq", "excluido", false]);
      if (coorte !== "tudo") expect(q).toContainEqual([coorte === "nova" ? "gte" : "lt", "family_accounts.created_at", VIRADA]);
      else expect(q.some(p => Array.isArray(p) && ["gte", "lt"].includes(String(p[0])))).toBe(false);
    }
    expect(consultas[0]).toContainEqual(["eq", "aguardando_resposta", true]);
    expect(consultas[1]).toContainEqual(["eq", "em_abordagem", true]);
    expect(consultas[2]).toContainEqual(["eq", "em_abordagem", false]);
    expect(html).not.toContain("/admin/crm");
    expect(html).not.toContain("<table");
  });
  it("erro e contagem ausente aparecem como erro; Admin tem link próprio", async () => {
    acesso.mockResolvedValue({ isAdmin: true });
    banco([{ count: 0, error: {} }, { count: null as unknown as number, error: null }, { count: 0, error: null }]);
    const html = renderToStaticMarkup(await Pagina({ searchParams: Promise.resolve({}) }));
    expect(html.match(/Erro na consulta/g)).toHaveLength(2);
    expect(html).toContain('/admin/crm');
  });
});
