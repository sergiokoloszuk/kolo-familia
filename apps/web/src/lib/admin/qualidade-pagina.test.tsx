import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const m = vi.hoisted(() => ({
  admin: vi.fn(), client: vi.fn(), fields: [] as string[],
  tables: {} as Record<string, Record<string, unknown>[]>,
  avaliadas: [] as { id: string; canal: string; turnos: { papel: string; texto: string }[] }[],
}));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.admin }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.client }));
vi.mock("@/lib/admin/qualidade-conversa", async importOriginal => {
  const real = await importOriginal<typeof import("./qualidade-conversa")>();
  return { ...real, avaliarConversa: (conversa: Parameters<typeof real.avaliarConversa>[0]) => {
    m.avaliadas.push(conversa);
    return real.avaliarConversa(conversa);
  } };
});
import Qualidade from "@/app/admin/qualidade/page";

beforeEach(() => {
  vi.clearAllMocks(); m.fields = []; m.tables = {}; m.avaliadas = [];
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
  it("mostra as oito conversas com atividade mais recente, incluindo antiga reaberta", async () => {
    const linhas: Record<string, unknown>[] = [];
    for (let i = 1; i <= 9; i++) {
      linhas.push({ conversa_id: `QA-GROK-20261130-c${i}`, papel: "user", conteudo: `Relato ${i}`, created_at: `2026-11-30T12:00:0${i}Z` });
      linhas.push({ conversa_id: `QA-GROK-20261130-c${i}`, papel: "assistant", conteudo: `Proposta ${i}`, created_at: `2026-11-30T12:01:0${i}Z` });
    }
    linhas.push({ conversa_id: "QA-GROK-20261130-c1", papel: "user", conteudo: "Não foi útil e não cabe na rotina.", created_at: "2026-11-30T12:02:00Z" });
    linhas.push({ conversa_id: "QA-GROK-20261130-c1", papel: "assistant", conteudo: "Outra proposta.", created_at: "2026-11-30T12:03:00Z" });
    linhas.push({ conversa_id: "QA-SYSTEM-NAO-E-CONVERSA", papel: "system", conteudo: "SISTEMA-SINTETICO", created_at: "2026-11-30T12:04:00Z" });
    m.tables.mensagens_skill = linhas.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const html = renderToStaticMarkup(await Qualidade());
    const web = m.avaliadas.filter(c => c.canal === "web");
    expect(web.map(c => c.id)).toEqual([1, 9, 8, 7, 6, 5, 4, 3].map(i => `QA-GROK-20261130-c${i}`));
    expect(web[0].turnos.map(t => t.texto)).toEqual(["Relato 1", "Proposta 1", "Não foi útil e não cabe na rotina.", "Outra proposta."]);
    expect(html).not.toContain("QA-GROK-20261130-c2");
    expect(html).not.toContain("SISTEMA-SINTETICO");
    expect(html).toContain("SEM RASTRO");
  });

  it("preserva conversas menores e a sequência das falas sem alterar os dados recebidos", async () => {
    const linhas = [
      { conversa_id: "QA-GROK-20261130-unica", papel: "assistant", conteudo: "Outra possibilidade.", created_at: "2026-11-30T12:03:00Z" },
      { conversa_id: "QA-GROK-20261130-unica", papel: "user", conteudo: "Não foi útil e não cabe na rotina.", created_at: "2026-11-30T12:02:00Z" },
      { conversa_id: "QA-GROK-20261130-unica", papel: "assistant", conteudo: "Uma possibilidade.", created_at: "2026-11-30T12:01:00Z" },
      { conversa_id: "QA-GROK-20261130-unica", papel: "user", conteudo: "Meu relato.", created_at: "2026-11-30T12:00:00Z" },
    ];
    const antes = JSON.stringify(linhas);
    m.tables.mensagens_skill = linhas;
    const html = renderToStaticMarkup(await Qualidade());
    const web = m.avaliadas.filter(c => c.canal === "web");
    expect(web).toHaveLength(1);
    expect(web[0].turnos.map(t => t.texto)).toEqual(["Meu relato.", "Uma possibilidade.", "Não foi útil e não cabe na rotina.", "Outra possibilidade."]);
    expect(html).toContain("Não foi útil e não cabe na rotina.");
    expect(JSON.stringify(linhas)).toBe(antes);
  });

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
