import {describe,expect,it} from "vitest";
import {encaminhamentoRiscoAtual} from "@/lib/conducao/risco-atual";
describe("fragmento de cor atual no encadeamento de risco, sem ampliar para padrões",()=>{
  it.each(["Está roxo agora","Está roxo neste momento","Agora está roxo"])("encaminha %s com contexto confirmado",texto=>expect(encaminhamentoRiscoAtual(texto,true)).toBe("Ligue 192 (SAMU) agora."));
  it.each(["Está roxo agora","Roxo de rir agora","Está roxo de frio agora","Quando fica frustrado, está roxo agora. Não está acontecendo agora. É um padrão.","Ontem estava roxo. Agora está bem."])("não inventa risco atual para %s",texto=>expect(encaminhamentoRiscoAtual(texto,false)).toBeNull());
  it("padrão negado e cor não vital não viram emergência mesmo com encaminhamento anterior",()=>{
    expect(encaminhamentoRiscoAtual("Às vezes fica roxo de rir. Não está acontecendo agora.",true)).toBeNull();
    expect(encaminhamentoRiscoAtual("Está roxo de frio agora",true)).toBeNull();
  });
});
