import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const m = vi.hoisted(() => ({
  admin: vi.fn(), client: vi.fn(), fields: [] as string[],
  tables: {} as Record<string, Record<string, unknown>[]>,
}));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.admin }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.client }));
import Qualidade from "@/app/admin/qualidade/page";

beforeEach(() => {
  vi.clearAllMocks(); m.fields = []; m.tables = {};
  m.admin.mockResolvedValue({});
  m.client.mockReturnValue({ from(table: string) {
    const query = {
      select(fields: string) { m.fields.push(fields); return query; },
      order() { return query; },
      limit() { return Promise.resolve({ data: m.tables[table] ?? [], error: null }); },
    };
    return query;
  } });
});

describe("Qualidade v1 · amostras QA", () => {
  it("mostra identificadores reais, sem serializar objetos", async () => {
    m.tables.mensagens_skill = [{ conversa_id: "QA-GROK-20261130-ids", papel: "assistant", conteudo: "Uma proposta curta.", skills_acionadas: [{ name: "comunicacao", display_name: "Comunicação", score: 0.9 }, { id: "qa-skill-id", name: "emocional" }, "rotina", { display_name: "RÓTULO SEM ID" }, null] }];
    const html = renderToStaticMarkup(await Qualidade());
    expect(html).toContain("comunicacao"); expect(html).toContain("qa-skill-id"); expect(html).toContain("rotina");
    expect(html).not.toContain("[object Object]"); expect(html).not.toContain("RÓTULO SEM ID");
  });

  it("metadado ilegível não vira consulta vazia", async () => {
    m.tables.mensagens_skill = [{ conversa_id: "qa-sem-id", papel: "assistant", conteudo: "Uma pergunta.", skills_acionadas: [{ display_name: "SEM-ID" }, null, 42, "[object Object]"] }];
    const html = renderToStaticMarkup(await Qualidade()); expect(html).toContain("SEM RASTRO para metadados de skill não reconhecidos"); expect(html).not.toContain("skills_acionadas veio vazio"); expect(html).not.toContain("[object Object]");
  });
  it("nega o acesso antes de consultar conversas", async () => {
    m.admin.mockRejectedValue(new Error("sem permissão"));
    await expect(Qualidade()).rejects.toThrow("sem permissão");
    expect(m.client).not.toHaveBeenCalled();
  });

  it("separa duas crianças da mesma família e declara o limite da prova", async () => {
    m.tables.ayla_messages = [
      { family_account_id: "QA-GROK-20261130", membro_atipico_id: "qa-lia", direcao: "outbound", texto: "Uma proposta para a Lia." },
      { family_account_id: "QA-GROK-20261130", membro_atipico_id: "qa-teo", direcao: "outbound", texto: "Uma proposta para o Teo." },
    ];
    const html = renderToStaticMarkup(await Qualidade());
    expect(html).toContain("QA-GROK-20261130/qa-lia");
    expect(html).toContain("QA-GROK-20261130/qa-teo");
    expect(html).toContain("SEM RASTRO");
    expect(html).toContain("pode conter apenas parte");
    expect(m.fields).toContain("family_account_id, membro_atipico_id, direcao, texto, created_at");
  });

  it("não atribui instrução de sistema à mãe e usa a última fala dela na ordem temporal", async () => {
    m.tables.mensagens_skill = [
      { conversa_id: "qa-conversa", papel: "user", conteudo: "Não foi útil e não cabe na rotina.", skills_acionadas: [] },
      { conversa_id: "qa-conversa", papel: "system", conteudo: "SEGREDO-SINTETICO-DO-SYSTEM", skills_acionadas: [] },
      { conversa_id: "qa-conversa", papel: "user", conteudo: "Foi útil e cabe na rotina.", skills_acionadas: [] },
    ];
    const html = renderToStaticMarkup(await Qualidade());
    expect(html).toContain("Não foi útil e não cabe na rotina.");
    expect(html).not.toContain("SEGREDO-SINTETICO-DO-SYSTEM");
    expect(html).not.toContain(">Foi útil e cabe na rotina.");
  });
});
