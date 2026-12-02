import { describe, expect, it } from "vitest";
import { estadoTurnoWeb, recusaTotal, riscoPersistidoWeb } from "./turno";
describe("estado derivado somente do histórico, sem memória nova", () => {
  it.each(["Estou cansada.", "Não tenho energia.", "Estou esgotada hoje."])("cansaço não é recusa: %s", t => expect(estadoTurnoWeb([], t)).toMatchObject({ cansaco: true, recusa: false }));
  it.each(["Não quero cartões. Quero outro jeito.", "Não quero desistir.", "Agora não tenho energia."])("recusa específica ou necessidade não encerra conversa: %s", t => expect(recusaTotal(t)).toBe(false));
  it("recusa permanece até reabertura explícita, não até um agradecimento", () => {
    const h = [{ papel: "user", conteudo: "Agora não quero tentar nada." }];
    expect(estadoTurnoWeb(h, "Obrigada.").recusa).toBe(true);
    expect(estadoTurnoWeb(h, "Quero tentar uma ideia pequena.").recusa).toBe(false);
    expect(estadoTurnoWeb(h, "Quero só entender por quê.").recusa).toBe(true);
  });
  it("apenas o rótulo da Ayla ou uma citação não abre risco", () => {
    expect(riscoPersistidoWeb([{ papel: "assistant", conteudo: "Ligue 188 (CVV) agora." }]).aberto).toBe(false);
    expect(riscoPersistidoWeb([{ papel: "user", conteudo: 'Ela citou "não respira" como exemplo.' }]).aberto).toBe(false);
  });
  it("risco ancorado no relato permanece após obrigado/ligação e encerra por informação nova", () => {
    const h = [{ papel: "user", conteudo: "Agora ele não respira." }, { papel: "assistant", conteudo: "Ligue 192 (SAMU) agora." }];
    expect(riscoPersistidoWeb(h, "Obrigada. Já liguei 192.")).toMatchObject({ aberto: true, servico: "192", origem: "relato_da_familia" });
    expect(riscoPersistidoWeb(h, "A equipe chegou e ele voltou a respirar.").aberto).toBe(false);
    expect(riscoPersistidoWeb(h, "Estava só exemplificando.").aberto).toBe(false);
    expect(riscoPersistidoWeb(h, "Ele voltou a respirar, mas agora ele não respira.")).toMatchObject({ aberto: true, servico: "192" });
  });
  it("segurança e respiração explicitamente confirmadas encerram o risco anterior", () => {
    const h = [{ papel: "user", conteudo: "Agora ele desmaiou." }, { papel: "assistant", conteudo: "Ligue 192 (SAMU) agora." }];
    expect(riscoPersistidoWeb(h, "Ele está seguro e está respirando normalmente. Quero ajuda com a rotina.").aberto).toBe(false);
  });
  it.each([
    "Ele não está seguro.", "Não sei se está seguro.", "Talvez esteja seguro.",
    "Ele não está respirando normalmente.", "Ele ainda não está seguro.",
    "Ele não voltou a respirar.", "Talvez ele tenha voltado a respirar.",
    "Ele está respirando normalmente, mas não está seguro.",
  ])("negação ou incerteza não fecha risco: %s", fala => {
    expect(riscoPersistidoWeb([{ papel: "user", conteudo: "Agora ele desmaiou." }], fala).aberto).toBe(true);
  });
  it.each(["Agora ele não respira.","Quero me matar."])("esclarecimento explícito de não atualidade permite rotina após %s e persiste no cansaço", risco => {
    const h = [{papel:"user",conteudo:risco},
      {papel:"assistant",conteudo:"Ligue 192 (SAMU) agora."},
      {papel:"user",conteudo:"Isso não está acontecendo agora. Quando se frustra, bate a cabeça; às vezes se morde. Quero ajuda para a rotina."}];
    expect(riscoPersistidoWeb(h).aberto).toBe(false);
    expect(riscoPersistidoWeb(h,"Estou esgotada hoje, sem energia. Quero uma ajuda simples com a rotina dele.").aberto).toBe(false);
    expect(riscoPersistidoWeb(h,"Agora ele não respira.")).toMatchObject({aberto:true,servico:"192"});
    expect(riscoPersistidoWeb(h,"Isso não está acontecendo agora. Mas agora ele desmaiou.")).toMatchObject({aberto:true,servico:"192"});
  });
  it.each(["Obrigada.","Já liguei.","Quero ajuda para a rotina.",
    "Quando se frustra, bate a cabeça; às vezes se morde.",
    "Isso não está acontecendo agora?", "Não sei se isso não está acontecendo agora.",
    "Ele ainda não está seguro.","Talvez isso não esteja acontecendo agora."])("risco não fecha por assunto, padrão isolado ou esclarecimento incerto: %s", fala=>{
    expect(riscoPersistidoWeb([{papel:"user",conteudo:"Agora ele não respira."}],fala).aberto).toBe(true);
  });
});
