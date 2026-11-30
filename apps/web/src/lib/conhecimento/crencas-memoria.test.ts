import { beforeEach, describe, expect, it, vi } from "vitest";
const fake=vi.hoisted(()=>({resposta:"",sistemas:[] as string[]}));
vi.mock("@/lib/ia/anthropic",()=>({MODELS:{principal:"modelo-falso",leve:"modelo-falso"},getAnthropicClient:()=>({messages:{stream:(p:{system:string})=>{fake.sistemas.push(p.system);return{finalMessage:async()=>({content:[{type:"text",text:fake.resposta}],usage:{input_tokens:0,output_tokens:0}})};}}})}));
vi.mock("@/lib/billing/logar",()=>({logarUsoApi:async()=>{}}));
import { extrairAtualizacoes } from "./extrair";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { aplicarItensNoMembro, montarKoloVivoResumo } from "@/lib/kolo-vivo/incorporar";

const em="2026-11-28T12:00:00.000Z";
const item=(p:Record<string,unknown>={})=>({camada:"camada1",campo:"comunicacao",subcampo:"outras",texto:"Acredita que não vai conseguir",operacao:"adicionar",citacao:"Apontou para o desenho",inferido:false,...p});
async function extrair(via:"web_conversa"|"whatsapp_texto",itens:unknown[],entrada="Apontou para o desenho"){
  fake.resposta=JSON.stringify({kolo_vivo:itens,conquista:null,desafio:null});
  return extrairAtualizacoes({transcript:`Responsável: ${entrada}`,entradaNormalizada:entrada,koloVivoResumo:"",membro:{nome:"Pessoa QA fictícia",idade:7,perfil:"não informado"},supabase:{} as never,familyId:"qa-familia-ficticia",via,em,modo:"estrito"});
}
beforeEach(()=>{fake.resposta="";fake.sistemas=[];vi.stubGlobal("fetch",vi.fn(()=>{throw Error("REDE_PROIBIDA_NESTE_TESTE");}));});

describe.each(["web_conversa","whatsapp_texto"] as const)("memória e crenças em %s, modelo falso",via=>{
  it("hipótese da Ayla não vira fato mesmo com citação válida e inferido false",async()=>{
    const r=await extrair(via,[item({natureza:"hipotese_ayla"})]);
    expect(r.fatos).toHaveLength(0);expect(r.koloVivo).toHaveLength(0);
  });
  it("concordância do adulto não promove hipótese sobre a criança",async()=>{
    const r=await extrair(via,[item({natureza:"hipotese_ayla",citacao:"Sim, pode ser"})],"Sim, pode ser");
    expect(r.fatos).toHaveLength(0);expect(r.koloVivo).toHaveLength(0);
  });
  it("relato sobre si não pode entrar no perfil da criança",async()=>{
    const r=await extrair(via,[item({natureza:"relato_sobre_si",citacao:"Eu acho difícil esperar"})],"Eu acho difícil esperar");
    expect(r.fatos).toHaveLength(0);
    expect(r.rejeitados[0].motivo).toBe("natureza_incompativel_com_sujeito");
  });
  it("relato do adulto sobre si mantém autoria e data na família",async()=>{
    const r=await extrair(via,[item({camada:"camada2",campo:"dinamica",subcampo:null,texto:"Acha difícil esperar",natureza:"relato_sobre_si",citacao:"Eu acho difícil esperar"})],"Eu acho difícil esperar");
    expect(r.fatos).toHaveLength(1);expect(r.fatos[0].natureza).toBe("relato_sobre_si");
    expect(r.fatos[0].procedencia).toEqual({por:"familia",via,em});
    expect(r.koloVivo[0].texto).toContain("Relato do adulto sobre si:");
  });
  it("observação familiar continua recuperável sem virar hipótese da Ayla",async()=>{
    const r=await extrair(via,[item({natureza:"observacao_familia",texto:"Apontou para o desenho"})]);
    expect(r.fatos).toHaveLength(1);expect(r.fatos[0].inferido).toBe(false);
    expect(r.fatos[0].natureza).toBe("observacao_familia");expect(r.koloVivo[0].texto).toBe("Apontou para o desenho");
  });
  it("interpretação familiar não sobrescreve fato anterior",async()=>{
    const r=await extrair(via,[item({natureza:"interpretacao_familia",operacao:"reescrever"})]);
    expect(r.fatos).toHaveLength(0);expect(r.rejeitados[0].motivo).toBe("interpretacao_nao_sobrescreve_fato");
  });
  it("uma citação da Ayla ausente da fala familiar é rejeitada",async()=>{
    const r=await extrair(via,[item({natureza:"interpretacao_familia",citacao:"Ele tem medo de errar"})]);
    expect(r.fatos).toHaveLength(0);expect(r.rejeitados[0].motivo).toBe("citacao_nao_comprovada");
  });
  it("interpretação atravessa escrita e leitura antigas com ressalva e sem alterar irmã",async()=>{
    const entrada="Acho que ele teme errar";
    const r=await extrair(via,[item({natureza:"interpretacao_familia",citacao:entrada})],entrada);
    expect(r.fatos[0].natureza).toBe("interpretacao_familia");
    const banco=new BancoMemoria();
    banco.semear("perfil_vivo_membro",[{membro_atipico_id:"qa-filho",family_account_id:"qa-familia",categorias_extras:{comunicacao:{texto:"Outras informações: Observação anterior preservada"}}},{membro_atipico_id:"qa-irma",family_account_id:"qa-familia",categorias_extras:{comunicacao:{texto:"Outras informações: Controle da irmã"}}}]);
    const irmaAntes=JSON.stringify(banco.tabelas.get("perfil_vivo_membro")?.[1]);
    expect(await aplicarItensNoMembro(banco.cliente(),"qa-familia","qa-filho",r.koloVivo)).toBe(1);
    const lido=await montarKoloVivoResumo(banco.cliente(),"qa-familia","qa-filho");
    expect(lido).toContain("Interpretação relatada pela família (não confirmada)");
    expect(lido).toContain("Observação anterior preservada");
    expect(JSON.stringify(banco.tabelas.get("perfil_vivo_membro")?.[1])).toBe(irmaAntes);
  });
  it("falha de escrita não produz confirmação falsa",async()=>{
    const r=await extrair(via,[item({natureza:"observacao_familia",texto:"Apontou para o desenho"})]);
    const banco=new BancoMemoria();banco.falhamAoEscrever.add("perfil_vivo_membro");
    await expect(aplicarItensNoMembro(banco.cliente(),"qa-familia","qa-filho",r.koloVivo)).rejects.toThrow("Falha ao salvar no Perfil");
  });
});
