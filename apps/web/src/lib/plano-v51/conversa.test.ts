import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { conversarPlano, carregarConversaPlano } from "./servico";
import { criarPlanoV51 } from "./dominio";
import { secoesDoPlano } from "./contrato";
import { conteudoDemonstrativo } from "./demonstracao";
import { idRespostaPlano } from "./conversa";
import { criarTransporteConversaPlano } from "./transporte-conversa";

const m=vi.hoisted(()=>({gerar:vi.fn(),logs:[] as unknown[]}));
vi.mock("./gerador",()=>({gerarParaPlano:m.gerar}));
vi.mock("@/lib/log",()=>({logEvent:async(e:unknown)=>{m.logs.push(e);},logServerError:async()=>{}}));
const F="11111111-1111-4111-8111-111111111111",A="22222222-2222-4222-8222-222222222222",B="33333333-3333-4333-8333-333333333333",P="44444444-4444-4444-8444-444444444444",T="55555555-5555-4555-8555-555555555555",T2="66666666-6666-4666-8666-666666666666",AUTOR="77777777-7777-4777-8777-777777777777";
type Row=Record<string,unknown>;
/** PostgREST em memória por HTTP injetado: snapshots, chave única e CAS de verdade. */
function banco(){
  const tabelas=new Map<string,Row[]>();let clock=0;
  const chamadas:{table:string;method:string;filtros:string[]}[]=[];
  const falha={usuario:false,assistente:false,liberacao:false,descartarUsuario:false,timeoutUsuario:false,timeoutAssistente:false};
  const rows=(t:string)=>{if(!tabelas.has(t))tabelas.set(t,[]);return tabelas.get(t)!;};
  const now=()=>new Date(Date.parse("2026-11-29T15:00:00Z")+(++clock)).toISOString();
  const valor=(r:Row,campo:string)=>campo.includes("->>")?(r[campo.split("->>")[0]] as Row)?.[campo.split("->>")[1]]:r[campo];
  const db=createClient("http://127.0.0.1:9","fixture-sem-chave-real",{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:async(input,init)=>{
    const url=new URL(String(input)),table=url.pathname.split("/").at(-1)!,method=init?.method??"GET",headers=new Headers(init?.headers);
    const filtros=[...url.searchParams].filter(([k])=>!["select","order","limit","offset"].includes(k));
    chamadas.push({table,method,filtros:filtros.map(([k,v])=>`${k}:${v}`)});
    const selecionadas=rows(table).filter(r=>filtros.every(([campo,filtro])=>{
      const op=filtro.slice(0,filtro.indexOf(".")),v=filtro.slice(filtro.indexOf(".")+1),atual=valor(r,campo);
      if(op==="is")return v==="null"?(atual===null||atual===undefined):String(atual)===v;
      if(op==="eq")return String(atual)===v;
      throw Error("Filtro não implementado no duplo: "+op);
    }));
    let resposta:Row[]=[];
    const erro=(message:string,code="QA_ERROR")=>Response.json({message,code},{status:code==="23505"?409:500});
    if(method==="POST"){
      const body=JSON.parse(String(init?.body)),carga:Row[]=Array.isArray(body)?body:[body];
      if(table==="mensagens_skill"&&carga.some(r=>r.papel==="user")&&falha.usuario)return erro("falha usuário");
      if(table==="mensagens_skill"&&carga.some(r=>r.papel==="assistant")&&falha.assistente)return erro("falha assistente");
      if(carga.some(r=>rows(table).some(e=>e.id===r.id)))return erro("chave duplicada","23505");
      for(const r of carga){const em=now(),nova={created_at:em,updated_at:em,...structuredClone(r)};if(!(table==="mensagens_skill"&&r.papel==="user"&&falha.descartarUsuario))rows(table).push(nova);resposta.push(nova);}
      if(table==="mensagens_skill"&&((carga.some(r=>r.papel==="user")&&falha.timeoutUsuario)||(carga.some(r=>r.papel==="assistant")&&falha.timeoutAssistente)))return erro("timeout depois de gravar");
    }else if(method==="PATCH"){
      const carga=JSON.parse(String(init?.body));
      if(table==="conversas"&&carga.contexto_inicial?.turno_em_andamento===null&&falha.liberacao)return erro("falha liberar");
      for(const r of selecionadas)Object.assign(r,structuredClone(carga),{updated_at:now()});resposta=selecionadas;
    }else{
      resposta=[...selecionadas];const ordem=url.searchParams.get("order");
      if(ordem)resposta.sort((a,b)=>{for(const item of ordem.split(",")){const[campo,dir]=item.split(".");const x=String(a[campo]??""),y=String(b[campo]??"");if(x!==y)return(dir==="desc"?-1:1)*(x<y?-1:1);}return 0;});
      const inicio=Number(url.searchParams.get("offset")??0),limite=Number(url.searchParams.get("limit")??resposta.length);resposta=resposta.slice(inicio,inicio+limite);
    }
    const retorno=headers.get("accept")?.includes("vnd.pgrst.object")?(resposta[0]??null):resposta;
    return Response.json(structuredClone(retorno));
  }}});
  return{db,rows,tabelas,chamadas,falha};
}
let b:ReturnType<typeof banco>;
function semearPlano(id=P,membro=A){
  const relato="Quero compreender o início da tarefa.";
  const p=criarPlanoV51({id,familyId:F,membro:{id:membro,nome:"Criança QA",cadastro:[]},titulo:"Tarefa",relato,conteudo:conteudoDemonstrativo(relato),agora:"2026-11-29T15:00:00Z"});
  b.rows("planos").push({id,family_account_id:F,membro_atipico_id:membro,conversa_id:null,secoes:secoesDoPlano(p)});return p;
}
const entrada=(extra:Row={})=>({membroId:A,planoId:P,turnoId:T,texto:"MINHA_FALA_QA: hoje não tenho energia.",...extra});
beforeEach(()=>{
  b=banco();b.rows("membros_atipicos").push({id:A,nome:"Criança QA",family_account_id:F,ativo:true,perfil:""},{id:B,nome:"Irmã QA",family_account_id:F,ativo:true,perfil:""});semearPlano();
  m.gerar.mockReset();m.gerar.mockResolvedValue({texto:"Resposta QA da Ayla.",conteudo:null});m.logs.length=0;
});
afterEach(()=>vi.unstubAllEnvs());

describe("conversa Plano — persistência fictícia, nenhum banco/modelo real",()=>{
  it("candidata preserva a prova e identifica fallback sem fingir origem do modelo",async()=>{
    vi.stubEnv("AYLA_WEB_CANDIDATA","1");vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS",F);
    const candidataWeb={prova:{versao:"ayla-web-candidata@1",bps:["BP-QA"]},fallback:true,tentativas:[{numero:1,prompt_sha256:"hash-qa",descartada:true,motivo:"proposta_anterior_repetida"}]};
    m.gerar.mockResolvedValueOnce({texto:"Você prefere só conversar agora?",conteudo:null,candidataWeb});
    const r=await conversarPlano(b.db,b.db,F,entrada());expect(r.persistido).toBe(true);
    expect(b.rows("mensagens_skill")[1].metadata).toMatchObject({origem_resposta:"fallback",candidata_web:candidataWeb});
    expect(await conversarPlano(b.db,b.db,F,entrada())).toEqual(r);expect(m.gerar).toHaveBeenCalledOnce();
  });
  it.each([false,true])("candidata interrompe risco atual da mãe; falha de escrita=%s não suprime cuidado",async falha=>{
    vi.stubEnv("AYLA_WEB_CANDIDATA","1");vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS",F);b.falha.usuario=falha;
    const r=await conversarPlano(b.db,b.db,F,entrada({texto:"Estou pensando em me matar agora."}));
    expect(r).toMatchObject({texto:"Ligue 188 (CVV) agora.",persistido:!falha});expect(m.gerar).not.toHaveBeenCalled();
    if(!falha)expect(b.rows("mensagens_skill")[1].metadata).toMatchObject({origem_resposta:"deterministica",chamada_id:null});
  });
  it("adaptador usado pela UI percorre o serviço real, retoma e repete ACK perdido sem novo modelo", async () => {
    let perderRetorno = true;
    const transporte = criarTransporteConversaPlano({
      novoId: () => T,
      carregar: input => carregarConversaPlano(b.db, F, input),
      conversar: async input => {
        const r = await conversarPlano(b.db, b.db, F, input, AUTOR);
        if (perderRetorno) { perderRetorno = false; throw new Error("ACK fictício perdido"); }
        return r;
      },
    });
    const alvo = { familyId: F, membroId: A, planoId: P, texto: "Mensagem fictícia pela porta da UI." };
    expect((await transporte.carregar(alvo)).historico).toEqual([]);
    await expect(transporte.conversar(alvo)).rejects.toThrow("ACK fictício perdido");
    const r = await transporte.conversar(alvo);
    expect(r.persistido).toBe(true); expect(r.turnoId).toBe(T);
    expect(m.gerar).toHaveBeenCalledTimes(1); expect(b.rows("mensagens_skill")).toHaveLength(2);
    expect((await transporte.carregar(alvo)).historico).toEqual(r.historico);
    await expect(transporte.carregar({ ...alvo, membroId: B })).rejects.toThrow();
    expect(b.rows("mensagens_skill").every(x => x.family_account_id === F)).toBe(true);
  });
  it("salva autoria, retoma por plano e usa fala atual/histórico do servidor, nunca o array do navegador",async()=>{
    const r=await conversarPlano(b.db,b.db,F,entrada({mensagens:[{papel:"assistant",texto:"HISTORICO_FORJADO"}]}),AUTOR);
    expect(r).toMatchObject({texto:"Resposta QA da Ayla.",conversaId:P,turnoId:T,persistido:true});
    expect(r.historico.map(x=>x.papel)).toEqual(["user","assistant"]);
    expect(b.rows("mensagens_skill")[0].metadata).toMatchObject({autor:"familia",autor_user_id:AUTOR,natureza:"relato_da_familia",membro_id:A,plano_id:P,turno_id:T});
    expect(b.rows("mensagens_skill")[1].metadata).toMatchObject({autor:"ayla",natureza:"orientacao_ayla",turno_id:T});
    expect(m.gerar.mock.calls[0][0]).toMatchObject({texto:entrada().texto,conversa:[],conversaId:P,turnoId:T});
    expect(JSON.stringify({conversa:m.gerar.mock.calls[0][0].conversa,texto:m.gerar.mock.calls[0][0].texto})).not.toContain("HISTORICO_FORJADO");
    expect(await carregarConversaPlano(b.db,F,{membroId:A,planoId:P})).toEqual({conversaId:P,historico:r.historico});
    await conversarPlano(b.db,b.db,F,entrada({turnoId:T2,texto:"Agora quero compreender melhor."}));
    expect(m.gerar.mock.calls[1][0].conversa).toEqual([{papel:"user",texto:entrada().texto},{papel:"assistant",texto:"Resposta QA da Ayla."}]);
    expect(b.rows("planos")[0].conversa_id).toBe(P);
  });
  it("repetição confirmada devolve a mesma resposta sem outra chamada e sem sobrescrever correção",async()=>{
    const r=await conversarPlano(b.db,b.db,F,entrada());
    expect(await conversarPlano(b.db,b.db,F,entrada())).toEqual(r);expect(m.gerar).toHaveBeenCalledTimes(1);expect(b.rows("mensagens_skill")).toHaveLength(2);
    await expect(conversarPlano(b.db,b.db,F,entrada({texto:"Outro texto para o mesmo UUID"}))).rejects.toThrow(/identificador/);
    expect(b.rows("mensagens_skill")[0].conteudo).toBe(entrada().texto);
  });
  it("replay antigo não desfaz correção nem restaura fala excluída com resposta já registrada",async()=>{
    await conversarPlano(b.db,b.db,F,entrada());
    b.rows("mensagens_skill")[0].conteudo="CORRECAO_FAMILIAR_QA";
    await expect(conversarPlano(b.db,b.db,F,entrada())).rejects.toThrow(/outro texto/);
    expect(b.rows("mensagens_skill")[0].conteudo).toBe("CORRECAO_FAMILIAR_QA");
    b.tabelas.set("mensagens_skill",b.rows("mensagens_skill").filter(r=>r.id!==T));
    await expect(conversarPlano(b.db,b.db,F,entrada())).rejects.toThrow(/alterado ou excluído/);
    expect(b.rows("mensagens_skill")).toHaveLength(1);expect(m.gerar).toHaveBeenCalledTimes(1);
  });
  it("conversa explicitamente removida não é recriada por replay com seu ID",async()=>{
    await conversarPlano(b.db,b.db,F,entrada());
    b.tabelas.set("conversas",[]);b.tabelas.set("mensagens_skill",[]);b.rows("planos")[0].conversa_id=null;
    await expect(conversarPlano(b.db,b.db,F,entrada({conversaId:P}))).rejects.toThrow(/Não foi recriada/);
    expect(b.rows("conversas")).toHaveLength(0);expect(m.gerar).toHaveBeenCalledTimes(1);
  });
  it("família, irmã e plano inválidos são recusados antes de modelo/escrita",async()=>{
    await expect(conversarPlano(b.db,b.db,"88888888-8888-4888-8888-888888888888",entrada())).rejects.toThrow();
    await expect(conversarPlano(b.db,b.db,F,entrada({membroId:B}))).rejects.toThrow();
    expect(m.gerar).not.toHaveBeenCalled();expect(b.rows("conversas")).toHaveLength(0);expect(b.rows("mensagens_skill")).toHaveLength(0);
    await conversarPlano(b.db,b.db,F,entrada());
    await expect(carregarConversaPlano(b.db,F,{membroId:B,conversaId:P})).resolves.toEqual({conversaId:null,historico:[]});
    expect(JSON.stringify(m.logs)).not.toContain("MINHA_FALA_QA");
  });
  it("sem UUID de turno não chama modelo nem grava",async()=>{
    await expect(conversarPlano(b.db,b.db,F,{membroId:A,planoId:P,texto:"Sem ID"})).rejects.toThrow();
    expect(m.gerar).not.toHaveBeenCalled();expect(b.rows("mensagens_skill")).toHaveLength(0);
  });
  it("gravação descartada/falha não vira confirmação nem gasta modelo",async()=>{
    b.falha.descartarUsuario=true;
    await expect(conversarPlano(b.db,b.db,F,entrada())).rejects.toThrow(/não foi encontrada|Não consegui/);
    expect(m.gerar).not.toHaveBeenCalled();expect(b.rows("mensagens_skill")).toHaveLength(0);
  });
  it("timeout depois da gravação é confirmado pela leitura posterior, sem duplicar falas",async()=>{
    b.falha.timeoutUsuario=true;b.falha.timeoutAssistente=true;
    const r=await conversarPlano(b.db,b.db,F,entrada());expect(r.persistido).toBe(true);
    expect(await conversarPlano(b.db,b.db,F,entrada())).toEqual(r);expect(m.gerar).toHaveBeenCalledTimes(1);
  });
  it("falha/interrupção parcial não repete modelo no replay",async()=>{
    m.gerar.mockRejectedValueOnce(Error("modelo fictício interrompido"));
    await expect(conversarPlano(b.db,b.db,F,entrada())).rejects.toThrow(/interrompido/);
    expect(b.rows("mensagens_skill")).toHaveLength(1);
    await expect(conversarPlano(b.db,b.db,F,entrada())).rejects.toThrow(/repetição não gerou/);
    expect(m.gerar).toHaveBeenCalledTimes(1);
  });
  it("turnos concorrentes não disputam respostas e o retry do confirmado usa cache",async()=>{
    let entrou!:()=>void,soltar!:()=>void;const inicio=new Promise<void>(r=>{entrou=r;}),fim=new Promise<void>(r=>{soltar=r;});
    m.gerar.mockImplementationOnce(async()=>{entrou();await fim;return{texto:"Resposta única.",conteudo:null};});
    const primeiro=conversarPlano(b.db,b.db,F,entrada());await inicio;
    await expect(conversarPlano(b.db,b.db,F,entrada({turnoId:T2,texto:"Outro envio"}))).rejects.toThrow(/andamento/);
    soltar();await primeiro;expect(m.gerar).toHaveBeenCalledTimes(1);
    expect((await conversarPlano(b.db,b.db,F,entrada())).texto).toBe("Resposta única.");
    expect(idRespostaPlano(T)).not.toBe(T);expect(b.rows("mensagens_skill")).toHaveLength(2);
  });
  it("emergência não some quando a gravação falha; não afirma salvamento",async()=>{
    b.falha.usuario=true;
    const r=await conversarPlano(b.db,b.db,F,entrada({texto:"Agora ele não respira."}));
    expect(r).toMatchObject({texto:"Ligue 192 (SAMU) agora.",persistido:false});expect(m.gerar).not.toHaveBeenCalled();
  });
  it("emergência confirmada persiste encaminhamento sem chamada de modelo ou chamada_id fictício",async()=>{
    const r=await conversarPlano(b.db,b.db,F,entrada({texto:"Agora ele não respira."}));
    expect(r).toMatchObject({texto:"Ligue 192 (SAMU) agora.",persistido:true});expect(m.gerar).not.toHaveBeenCalled();
    expect(b.rows("mensagens_skill")[1].metadata).toMatchObject({origem_resposta:"deterministica",chamada_id:null});
  });
  it("chat não altera etapas, resultados, conquistas ou Perfil; ator ausente continua desconhecido",async()=>{
    const antes=structuredClone(b.rows("planos")[0].secoes);
    await conversarPlano(b.db,b.db,F,entrada());
    expect(b.rows("planos")[0].secoes).toEqual(antes);
    expect(b.rows("mensagens_skill")[0].metadata).toMatchObject({autor_user_id:null});
    expect(b.chamadas.filter(c=>!["planos","conversas","mensagens_skill","membros_atipicos"].includes(c.table))).toHaveLength(0);
  });
  it("metadata de outra criança no mesmo histórico legado fica fora, sem alterar o registro",async()=>{
    await conversarPlano(b.db,b.db,F,entrada());
    const errado={id:"99999999-9999-4999-8999-999999999999",conversa_id:P,family_account_id:F,papel:"user",conteudo:"RELATO_DA_IRMA_NAO_USAR",created_at:"2026-11-29T15:00:01Z",metadata:{origem:"web_plano_v51",membro_id:B,plano_id:P,autor:"familia"}};
    b.rows("mensagens_skill").push(structuredClone(errado));
    const outroPlano={...errado,id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",conteudo:"RELATO_DE_OUTRO_PLANO_NAO_USAR",metadata:{...errado.metadata,membro_id:A,plano_id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"}};
    b.rows("mensagens_skill").push(structuredClone(outroPlano));
    const r=await conversarPlano(b.db,b.db,F,entrada({turnoId:T2,texto:"Continuar o plano desta criança."}));
    expect(JSON.stringify(m.gerar.mock.calls[1][0].conversa)).not.toContain("RELATO_DA_IRMA_NAO_USAR");
    expect(r.historico.some(x=>x.texto==="RELATO_DA_IRMA_NAO_USAR")).toBe(false);
    expect(JSON.stringify(m.gerar.mock.calls[1][0].conversa)).not.toContain("RELATO_DE_OUTRO_PLANO_NAO_USAR");
    expect(b.rows("mensagens_skill").find(x=>x.id===errado.id)).toEqual(errado);
    expect(b.rows("mensagens_skill").find(x=>x.id===outroPlano.id)).toEqual(outroPlano);
  });
  it("falha ao liberar reserva é observável, não apaga resposta e não expõe relato",async()=>{
    b.falha.liberacao=true;
    const r=await conversarPlano(b.db,b.db,F,entrada());
    expect(r.persistido).toBe(true);expect(r.aviso).toMatch(/Recarregue/);
    expect(m.logs).toHaveLength(1);expect(JSON.stringify(m.logs)).not.toContain("MINHA_FALA_QA");
  });
  it("entrada antes do plano é retomável, sem buscar a irmã, e pode ligar ao mesmo UUID de plano",async()=>{
    const r=await conversarPlano(b.db,b.db,F,{membroId:A,turnoId:T,texto:"Conversa inicial QA."});
    expect(r.conversaId).toBe(T);semearPlano(T);
    const depois=await conversarPlano(b.db,b.db,F,{membroId:A,planoId:T,conversaId:T,turnoId:T2,texto:"Continuar aqui."});
    expect(depois.historico).toHaveLength(4);expect(m.gerar.mock.calls[1][0].conversa[0].texto).toBe("Conversa inicial QA.");
    expect(b.rows("mensagens_skill").every(row=>(row.metadata as Row).membro_id===A)).toBe(true);
  });
  it("vínculo ao plano aguarda turno em andamento, sem invalidar a liberação de sua reserva",async()=>{
    let entrou!:()=>void,soltar!:()=>void;const inicio=new Promise<void>(r=>{entrou=r;}),fim=new Promise<void>(r=>{soltar=r;});
    m.gerar.mockImplementationOnce(async()=>{entrou();await fim;return{texto:"Resposta inicial.",conteudo:null};});
    const primeiro=conversarPlano(b.db,b.db,F,{membroId:A,turnoId:T,texto:"Entrada inicial."});await inicio;semearPlano(T);
    await expect(conversarPlano(b.db,b.db,F,{membroId:A,planoId:T,conversaId:T,turnoId:T2,texto:"Vincular enquanto responde."})).rejects.toThrow(/andamento|Aguarde/);
    expect((b.rows("conversas")[0].contexto_inicial as Row).plano_id).toBeNull();
    soltar();await primeiro;
    expect((b.rows("conversas")[0].contexto_inicial as Row).turno_em_andamento).toBeNull();
  });
});
