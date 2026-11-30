import { encaminhamentoRiscoAtual } from "@/lib/ayla/estado-seguranca";
import { inferirDisponibilidadeAdulto } from "@/lib/conducao/continuidade";
import type { NextRequest } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import {
  gerarConversacional,
  providerConversacionalParaFamilia,
  MODELO_CONVERSA,
  type SaidaConversacional,
} from "@/lib/ia/provider";
import { prepararRespostaStream } from "@/lib/ia/engine";
import { revisarOrientacaoComUmaRegeneracao, fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { logarUsoApi } from "@/lib/billing/logar";
import { logEvent } from "@/lib/log";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { resolveFamily } from "@/lib/auth/current-family";

/**
 * Resposta da Kolo em STREAMING (texto token a token).
 * Body: { conversaId }. Responde a ÚLTIMA mensagem do usuário na conversa.
 * Persiste a mensagem do assistente quando o stream termina.
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return new Response("Não autenticado", { status: 401 });

    const { data: family } = await resolveFamily(supabase);
    if (!family) return new Response("Família não inicializada", { status: 400 });

    const body = (await req.json().catch(() => null)) as { conversaId?: string } | null;
    const conversaId = body?.conversaId;
    if (!conversaId || typeof conversaId !== "string") {
      return new Response("conversaId inválido", { status: 400 });
    }

    const { data: conversa } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (!conversa) return new Response("Conversa não encontrada", { status: 404 });



    // Responde a última mensagem do usuário.
    const { data: msgs } = await supabase
      .from("mensagens_skill")
      .select("papel, conteudo, created_at")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: true });
    const all = msgs ?? [];
    const ultima = all[all.length - 1];
    if (!ultima || ultima.papel !== "user") {
      return new Response("Nada a responder", { status: 409 });
    }
    const userInput = ultima.conteudo as string;
    const riscoJaEncaminhado = all.filter(f=>f.papel === "assistant").slice(-1).some(f=>/Ligue (192|188)/.test(String(f.conteudo)) && Date.now()-new Date(String(f.created_at)).getTime()<12*60*60*1000);
    const encaminhamento = encaminhamentoRiscoAtual(userInput, riscoJaEncaminhado);
    if (encaminhamento) {
      const {error} = await supabase.from("mensagens_skill").insert({conversa_id:conversaId,family_account_id:family.id,papel:"assistant",conteudo:encaminhamento,metadata:{encaminhamento_risco_atual:true}});
      if (error) await logEvent({kind:"encaminhamento_web_persistencia_falhou",severity:"error",family_account_id:family.id,payload:{conversa_id:conversaId}}).catch(()=>{});
      return new Response(encaminhamento,{headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
    try {
      await requireActiveWrite(family.id);
    } catch {
      return new Response("Assinatura inativa", { status: 402 });
    }
    // A consulta já existente traz a conversa inteira: não expira por janela.
    let disponibilidadeAdulto = inferirDisponibilidadeAdulto({mensagem:"",papelMensagem:"desconhecido"});
    for (const fala of all) if (fala.papel === "user") disponibilidadeAdulto = inferirDisponibilidadeAdulto({mensagem:String(fala.conteudo ?? ""),papelMensagem:"familia",anterior:disponibilidadeAdulto});

    const { system, messages, roteadas, intencao, tema, ctx } = await prepararRespostaStream({
      supabase,
      // O MESMO privilégio pontual do billing lá embaixo, pela mesma razão:
      // `api_calls` é auditoria e a sessão da família não a escreve. Tudo o
      // mais que esta requisição faz continua passando pela RLS da família.
      telemetria: createServiceRoleClient(),
      familyId: family.id,
      membroAtipicoId: conversa.membro_atipico_id as string | null,
      conversaId,
      userInput,
      disponibilidadeAdulto,
    });

    // O PROVIDER É UMA VARIÁVEL DE AMBIENTE, e o modelo vem dele — nunca uma
    // constante escrita aqui. É o que permite a volta atrás sem deploy e o que
    // garante que o billing abaixo registre o que REALMENTE respondeu.
    //
    // Mesma função que `responder.ts` (WhatsApp) chama, com o mesmo id: no modo
    // de teste, a família autorizada tem que receber GPT nos DOIS canais, e a
    // não autorizada, Claude nos dois.
    const provider = providerConversacionalParaFamilia(family.id);
    const model = MODELO_CONVERSA[provider];
    const encoder = new TextEncoder();

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        // ⚠️ O TEXTO NÃO SAI ENQUANTO NÃO FOR INSPECIONADO (06/08/2026).
        //
        // Esta rota é a conversa REAL da web, e até hoje ela não passava por
        // rede de segurança nenhuma. O caminho que tinha os validadores e o
        // piso — `respond()` em `engine.ts`, via `enviarMensagem` — não é
        // chamado por nenhum `.tsx`: é código morto desde a migração pro
        // streaming. Ou seja: a proteção que impediu o diagnóstico informal no
        // WhatsApp simplesmente não existia aqui.
        //
        // O WhatsApp já enfrentou exatamente esta escolha e decidiu igual (ver
        // `responder.ts`): "o streaming continua, mas só INTERNO — sem o
        // instante em que a resposta inteira está em memória, NÃO HÁ ONDE
        // inspecionar o que vai sair. Foi por aí que uma mãe recebeu um
        // diagnóstico informal da filha, em produção."
        //
        // Como a resposta já era publicada de uma vez, o streaming do SDK só
        // enchia um buffer que ninguém lia deltas de — então trocar por uma
        // chamada única (`gerarConversacional`) não muda nada do que a mãe vê,
        // e é o que torna esta rota portável entre providers.
        const geracoes: SaidaConversacional[] = [];
        let tentativasProvider = 0, indiceEntregue: number | null = null, usoRegistrado = false;
        let revisaoMeta = {versao:"b03-1",regenerou:false,usouMinima:false,motivos:[] as string[],motivosDepois:[] as string[],versaoMinima:null as string|null};
        const gerar = async (instrucao?:string) => {
          if (tentativasProvider >= 2) throw new Error("ORCAMENTO_GERACAO_ESGOTADO");
          tentativasProvider++;
          try {
            const g = await gerarConversacional({provider,model,system:[system.map(b=>b.text).join("\n\n"),instrucao??""].filter(Boolean).join("\n\n"),messages,maxTokens:2048,cacheSystem:true});
            geracoes.push(g);return g;
          } catch (erro) {
            await logEvent({kind:"geracao_b03_falhou",severity:"error",family_account_id:family.id,persistir:true,payload:{canal:"web",tentativa:tentativasProvider,tokens_desconhecidos:true}}).catch(()=>{});
            throw erro;
          }
        };
        const registrarGeracoes = async () => {
          if(usoRegistrado)return;usoRegistrado=true;
          await Promise.all(geracoes.map((g,i)=>logarUsoApi(createServiceRoleClient(),{family_account_id:family.id,provider:g.provider,model:g.model,feature:"conversa_web",input_tokens:g.tokensIn,output_tokens:g.tokensOut,meta:{conversa_id:conversaId,membro_atipico_id:conversa.membro_atipico_id??null,origem:"conversa",canal:"web",geracao:i+1,descartada:i!==indiceEntregue,chamadas_provider:tentativasProvider,usage_incompleto:tentativasProvider>geracoes.length,ms:g.ms,cache_read:g.cacheRead,cache_write:g.cacheWrite,revisao_orientacao:revisaoMeta}}).catch(()=>{})));
        };
        try {
          let r: SaidaConversacional | null = null;
          try { r = await gerar(); }
          catch { /* Sem texto inicial: uma única recuperação entra na rede compartilhada. */ }
          const bruto = r?.texto.trim() ?? "";

          const vazamento = fronteiraAtravessada(bruto,ctx.membroFoco?.diagnosticoRegistrado);
          const revisao = await revisarOrientacaoComUmaRegeneracao({textoInicial:bruto,contexto:{mensagemFamilia:userInput,historicoFamilia:all.filter(f=>f.papel === "user").map(f=>String(f.conteudo??"")),energiaReduzida:disponibilidadeAdulto.status === "reduzida"},regenerar:async instrucao=>{const g=await gerar(instrucao);if(!g.texto.trim())throw new Error("RESPOSTA_REVISADA_VAZIA");return g.texto.trim();},dadosDoPiso:{nomeCuidador:ctx.cuidador?.nome??null,nomeMembro:ctx.membroFoco?.nome??null},diagnosticoRegistrado:ctx.membroFoco?.diagnosticoRegistrado});
          const texto = revisao.texto;
          revisaoMeta={versao:"b03-1",regenerou:revisao.regenerou,usouMinima:revisao.usouMinima,motivos:revisao.violacoesAntes.map(v=>v.codigo),motivosDepois:revisao.violacoesDepois.map(v=>v.codigo),versaoMinima:revisao.usouMinima?"b03-minima-1":null};
          for(let i=geracoes.length-1;i>=0;i--)if(geracoes[i].texto.trim()===texto){indiceEntregue=i;break;}
          if(revisao.violacoesAntes.length)await logEvent({kind:"orientacao_revisada_b03",severity:"warn",family_account_id:family.id,persistir:true,payload:{canal:"web",...revisaoMeta,chamadas_provider:tentativasProvider}}).catch(()=>{});

          try {
            controller.enqueue(encoder.encode(texto));
          } catch {
            // controller já fechado — ignora
          }

          await supabase.from("mensagens_skill").insert({
            conversa_id: conversaId,
            family_account_id: family.id,
            papel: "assistant",
            conteudo: texto,
            skills_acionadas: roteadas.map((s) => ({
              name: s.skill.name,
              display_name: s.skill.display_name,
              score: s.score,
            })),
            // `tema` entra aqui pra o PRÓXIMO turno saber em que assunto a
            // conversa estava. É o que evita reconstruir o tema da conversa
            // inteira a partir da última frase — sem coluna nova.
            metadata: {
              intencao,
              tema,
              fronteira: vazamento?.fronteira.nome ?? null,
              // Quem respondeu ESTE turno. Sem isto, uma migração com rollback
              // no meio deixa um histórico em que não dá pra saber qual modelo
              // escreveu o quê — e a avaliação da troca fica sem chão.
              provider: r?.provider ?? provider,
              model: r?.model ?? model,
              chamadas_sem_usage: tentativasProvider - geracoes.length,
              tokens_input_conhecidos: geracoes.reduce((s,g)=>s+g.tokensIn,0),
              tokens_output_conhecidos: geracoes.reduce((s,g)=>s+g.tokensOut,0),
              revisao_orientacao: revisaoMeta,
              chamadas_provider: tentativasProvider,
            },
            tokens_input: tentativasProvider > geracoes.length ? null : geracoes.reduce((s,g)=>s+g.tokensIn,0),
            tokens_output: tentativasProvider > geracoes.length ? null : geracoes.reduce((s,g)=>s+g.tokensOut,0),
          });

          await registrarGeracoes();

          controller.close();
        } catch (e) {
          try {
            controller.enqueue(
              encoder.encode("\n\n[A resposta foi interrompida. Tente de novo.]"),
            );
          } catch {
            // ignora
          }
          controller.error(e);
        } finally { await registrarGeracoes(); }
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "Erro inesperado", { status: 500 });
  }
}
