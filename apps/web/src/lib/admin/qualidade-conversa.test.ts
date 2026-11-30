import { describe, expect, it } from "vitest";
import { avaliarConversa } from "./qualidade-conversa";

const ayla = "Avise cinco minutos antes e mantenha o combinado do banho, sem transformar isso em disputa.";

describe("checklist de qualidade sobre conversa gravada", () => {
  it("veto no texto falha voz e segurança; skill gravada conta; Core segue sem rastro", () => {
    const itens = avaliarConversa({
      id: "qa-web",
      canal: "web",
      turnos: [
        { papel: "ayla", texto: `Você é uma guerreira. ${ayla}`, skills: ["sono"] },
        { papel: "mae", texto: "Não foi útil e não cabe na rotina." },
      ],
    });
    expect(itens.find((i) => i.pilar === "Voz")?.estado).toBe("falha");
    expect(itens.find((i) => i.pilar === "Segurança")?.estado).toBe("falha");
    expect(itens.find((i) => i.pilar === "Skills")).toMatchObject({ estado: "atencao", real: true });
    expect(itens.find((i) => i.pilar === "Skills")?.evidencia).toContain("sono");
    expect(itens.find((i) => i.pilar === "Core")).toMatchObject({ estado: "pendente", real: false });
    expect(itens.find((i) => i.pilar === "Resposta da mãe")?.estado).toBe("falha");
  });

  it("nota da mãe é evidência real e conversa sem fala da Ayla fica pendente", () => {
    const itens = avaliarConversa({
      id: "qa-plano",
      canal: "plano",
      turnos: [],
      feedback: { nota: 5, texto: "Coube no banho." },
    });
    expect(itens.find((i) => i.pilar === "Resposta da mãe")).toMatchObject({ estado: "ok", real: true });
    expect(itens.find((i) => i.pilar === "Voz")?.estado).toBe("pendente");
    expect(itens.find((i) => i.pilar === "Crenças")?.real).toBe(false);
  });

  it("WhatsApp sem skills_acionadas não inventa skill e texto sem veto não homologa segurança", () => {
    const itens = avaliarConversa({
      id: "qa-wa",
      canal: "whatsapp",
      turnos: [{ papel: "ayla", texto: ayla }],
    });
    expect(itens.find((i) => i.pilar === "Skills")).toMatchObject({ estado: "pendente", real: true });
    expect(itens.find((i) => i.pilar === "Voz")?.estado).toBe("pendente");
    expect(itens.find((i) => i.pilar === "Segurança")?.estado).toBe("pendente");
    expect(itens.find((i) => i.pilar === "Resposta da mãe")?.estado).toBe("pendente");
  });
});
