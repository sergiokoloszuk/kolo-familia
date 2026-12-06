import type { NextRequest } from "next/server";
import { after } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import {
  gerarConversacional,
  providerConversacionalParaFamilia,
  MODELO_CONVERSA,
} from "@/lib/ia/provider";
import { prepararRespostaStream } from "@/lib/ia/engine";
import { fronteiraAtravessada } from "@/lib/conducao/fronteiras";
import { logarUsoApi } from "@/lib/billing/logar";
import { logEvent } from "@/lib/log";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { resolveFamily } from "@/lib/auth/current-family";
import { extrairOpcoesAyla, temaAylaPorKey } from "@/lib/ayla/ayla-por-tema";
import { aprenderComTurnoEspecialista } from "@/lib/ayla/aprender-especialista";
import { pedidoQueroTudoV5 } from "@/lib/conducao/voz-formato-v5";
import {
  instrucaoReformularQualidadeV5,
  normalizarMarcacaoV5,
  problemasQualidadeRespostaV5,
} from "@/lib/conducao/qualidade-v5";

/**
 * Resposta da Kolo em STREAMING (texto token a token).
 * Body: { conversaId }. Responde a ÚLTIMA mensagem do usuário na conversa.
 * Persiste a mensagem do assistente quando o stream termina.
 */
export async function POST(req: NextRequest) {
  const inicioRota = Date.now();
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

    const { data: conversa, error: conversaError } = await supabase
      .from("conversas")
      .select("id, membro_atipico_id, contexto_inicial")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    if (conversaError) return new Response("Erro ao carregar conversa", { status: 500 });
    if (!conversa) return new Response("Conversa não encontrada", { status: 404 });

    const contexto = conversa.contexto_inicial as {
      origem?: string;
      tema?: string;
      skill?: string;
    } | null;
    const temaEspecialista = contexto?.tema ? temaAylaPorKey(contexto.tema) : null;
    const especialista =
      contexto?.origem === "ayla_por_tema" &&
      temaEspecialista &&
      contexto.skill &&
      temaEspecialista.skillAliases.includes(contexto.skill)
        ? { skill: contexto.skill, tema: temaEspecialista.key }
        : null;
    if (contexto?.origem === "ayla_por_tema" && !especialista) {
      return new Response("Especialista temático inválido", { status: 409 });
    }

    try {
      await requireActiveWrite(family.id);
    } catch {
      return new Response("Assinatura inativa", { status: 402 });
    }

    // Responde a última mensagem do usuário.
    const { data: msgs, error: mensagensError } = await supabase
      .from("mensagens_skill")
      .select("id, papel, conteudo, metadata, created_at")
      .eq("conversa_id", conversaId)
      .order("created_at", { ascending: true });
    if (mensagensError) return new Response("Erro ao carregar mensagens", { status: 500 });
    const all = msgs ?? [];
    const ultima = all[all.length - 1];
    if (!ultima || ultima.papel !== "user") {
      return new Response("Nada a responder", { status: 409 });
    }
    const userInput = ultima.conteudo as string;
    const metadataUltima = ultima.metadata as {
      especialista_situacoes?: { selecionadas?: unknown };
      especialista_acao?: { tipo?: unknown };
      especialista_feedback?: unknown;
    } | null;
    const situacoesConfirmadas = Array.isArray(
      metadataUltima?.especialista_situacoes?.selecionadas,
    )
      ? metadataUltima.especialista_situacoes.selecionadas.filter(
          (valor): valor is string => typeof valor === "string" && Boolean(valor.trim()),
        )
      : [];
    const tipoAcao = metadataUltima?.especialista_acao?.tipo;
    const turnoEstruturado = Boolean(
      especialista &&
        (tipoAcao === "situacoes" ||
          tipoAcao === "atalho" ||
          (metadataUltima?.especialista_feedback &&
            typeof metadataUltima.especialista_feedback === "object")),
    );

    // O Perfil aprende ao longo da conversa, não quando a pessoa resolve
    // apertar um botão de encerramento. `after` mantém a extração fora do
    // tempo percebido; o extrator estrito só incorpora afirmação da família.
    if (especialista) {
      after(() =>
        aprenderComTurnoEspecialista({
          supabase: createServiceRoleClient(),
          familyId: family.id,
          conversaId,
          mensagemId: ultima.id as string,
          membroId: (conversa.membro_atipico_id as string | null) ?? null,
          entrada: userInput,
          tema: especialista.tema,
          situacoesConfirmadas,
        }),
      );
    }

    const inicioPreparacao = Date.now();
    const { system, messages, roteadas, intencao, tema, ctx, performance } = await prepararRespostaStream({
      supabase,
      // O MESMO privilégio pontual do billing lá embaixo, pela mesma razão:
      // `api_calls` é auditoria e a sessão da família não a escreve. Tudo o
      // mais que esta requisição faz continua passando pela RLS da família.
      telemetria: createServiceRoleClient(),
      familyId: family.id,
      membroAtipicoId: conversa.membro_atipico_id as string | null,
      conversaId,
      userInput,
      especialista,
      turnoEstruturado,
    });
    const antesDaPreparacaoMs = inicioPreparacao - inicioRota;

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
        try {
          const payloadGeracao = {
            provider,
            model,
            // `assemblePrompt` devolve o system em blocos da Anthropic (hoje um
            // só, já marcado pra cache). O provider recebe TEXTO e decide como
            // cada API quer receber isso — então o achatamento é aqui, e
            // `cacheSystem` preserva o desconto que esta rota já tinha.
            system: system.map((b) => b.text).join("\n\n"),
            messages,
            maxTokens: especialista && pedidoQueroTudoV5(userInput) ? 6000 : 2048,
            cacheSystem: true,
          } as const;
          const geracoes = [await gerarConversacional(payloadGeracao)];
          let r = geracoes[0];
          let bruto = r.texto.trim();

          // SÓ A REDE DE FRONTEIRAS. Os outros validadores de `engine.ts`
          // ficaram DE FORA de propósito — a classificação está em
          // `validators.ts`. Regra de estilo não pode jogar fora uma resposta
          // boa, e `validateAntiDiagnostico` (a palavra "diagnóstico" derruba
          // o texto) é o exemplo documentado de filtro que selecionava CONTRA
          // a segurança: ele punia a ressalva honesta e deixava passar a
          // conclusão.
          // Mesmo bloco de diagnóstico que `buildContext` já montou e que foi
          // pro system — detector e prompt precisam ler a mesma fonte, senão
          // o código volta a proibir o que o prompt manda fazer.
          let vazamento = fronteiraAtravessada(
            bruto,
            ctx.membroFoco?.diagnosticoRegistrado,
          );
          const vazamentoInicial = vazamento;
          let vazamentoDetectado = vazamentoInicial;
          if (vazamento) {
            const regenerada = await gerarConversacional({
              ...payloadGeracao,
              system: `${payloadGeracao.system}\n\n${vazamento.fronteira.instrucao(vazamento.achados)}`,
            });
            geracoes.push(regenerada);
            r = regenerada;
            bruto = r.texto.trim();
            vazamento = fronteiraAtravessada(
              bruto,
              ctx.membroFoco?.diagnosticoRegistrado,
            );
          }

          // O portão editorial v5 é o MESMO conceito usado na Demo. O que
          // varia é só a capacidade real da superfície: aqui o microfone
          // existe, e uma pergunta pode permanecer quando vier acompanhada de
          // 2–3 respostas guiadas em [[OPCAO: ...]].
          let reformuladaPorQualidade = false;
          let problemasQualidade = especialista && !vazamento
            ? problemasQualidadeRespostaV5({
                resposta: bruto,
                investigacao: false,
                sugestoes: extrairOpcoesAyla(bruto),
                audioDisponivel: true,
                permitirPerguntaComOpcoes: true,
              })
            : [];
          if (problemasQualidade.length) {
            reformuladaPorQualidade = true;
            const regenerada = await gerarConversacional({
              ...payloadGeracao,
              system: `${payloadGeracao.system}\n\n${instrucaoReformularQualidadeV5({
                problemas: problemasQualidade,
                superficie: "temas",
              })}`,
            });
            geracoes.push(regenerada);
            r = regenerada;
            bruto = r.texto.trim();
            vazamento = fronteiraAtravessada(
              bruto,
              ctx.membroFoco?.diagnosticoRegistrado,
            );
            vazamentoDetectado ??= vazamento;
            problemasQualidade = vazamento
              ? []
              : problemasQualidadeRespostaV5({
                  resposta: bruto,
                  investigacao: false,
                  sugestoes: extrairOpcoesAyla(bruto),
                  audioDisponivel: true,
                  permitirPerguntaComOpcoes: true,
                });
            if (problemasQualidade.length) {
              throw new Error(`Resposta temática rejeitada pelo portão v5: ${problemasQualidade.join(",")}`);
            }
          }

          let texto = especialista && !vazamento
            ? normalizarMarcacaoV5(bruto)
            : bruto;
          if (vazamentoDetectado) {
            await logEvent({
              kind: "fronteira_piso_web_stream",
              severity: "error",
              family_account_id: family.id,
              payload: {
                fronteira: vazamentoDetectado.fronteira.nome,
                codigos: vazamentoDetectado.achados.map((v) => v.codigo),
                conversa_id: conversaId,
                regenerada_com_sucesso: !vazamento,
              },
            }).catch(() => {});
          }
          if (vazamento) {
            texto = vazamento.fronteira.piso({
              nomeCuidador: ctx.cuidador?.nome ?? null,
              nomeMembro: ctx.membroFoco?.nome ?? null,
              canal: "web",
            });
          }

          const tokensInput = geracoes.reduce((total, geracao) => total + geracao.tokensIn, 0);
          const tokensOutput = geracoes.reduce((total, geracao) => total + geracao.tokensOut, 0);
          const geracaoMs = geracoes.reduce((total, geracao) => total + geracao.ms, 0);

          try {
            controller.enqueue(encoder.encode(texto));
          } catch {
            // controller já fechado — ignora
          }

          const ateExibicaoMs = Date.now() - inicioRota;
          const inicioPersistencia = Date.now();
          const { error: persistenciaError } = await supabase.from("mensagens_skill").insert({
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
              fronteira_descartada: vazamentoInicial?.fronteira.nome ?? null,
              // Quem respondeu ESTE turno. Sem isto, uma migração com rollback
              // no meio deixa um histórico em que não dá pra saber qual modelo
              // escreveu o quê — e a avaliação da troca fica sem chão.
              provider: r.provider,
              model: r.model,
              especialista_tema: especialista?.tema ?? null,
              especialista_skill: especialista?.skill ?? null,
              piloto_ayla_por_tema: Boolean(especialista),
              qualidade_v5: especialista
                ? {
                    versao: 1,
                    reformulada: reformuladaPorQualidade,
                  }
                : null,
              performance: {
                versao: 1,
                antes_preparacao_ms: antesDaPreparacaoMs,
                ...performance,
                geracao_ms: geracaoMs,
                tentativas_geracao: geracoes.length,
                ate_exibicao_ms: ateExibicaoMs,
                turno_estruturado: turnoEstruturado,
              },
            },
            tokens_input: tokensInput,
            tokens_output: tokensOutput,
          });
          if (persistenciaError) {
            throw new Error(`Falha ao salvar resposta: ${persistenciaError.message}`);
          }
          const persistenciaMs = Date.now() - inicioPersistencia;

          // BILLING — esta rota é a conversa da web. Provider e modelo saem do
          // RETORNO da chamada, nunca de uma constante local: é o único jeito
          // de o número continuar certo quando o env muda.
          //
          // ⚠️ SERVICE ROLE, E SÓ AQUI (11/08/2026). O `supabase` desta rota é o
          // da SESSÃO DA FAMÍLIA, e `api_calls` é tabela de auditoria: a RLS não
          // deixa um usuário comum inserir. Resultado medido: **zero registros
          // de `conversa_web` em todo o histórico**, enquanto o WhatsApp — que
          // roda em service role — tinha milhares. A chamada existia, os dados
          // estavam certos, e o INSERT era recusado em silêncio.
          //
          // O privilégio fica NESTA linha, não na rota: tudo o mais que esta
          // requisição faz continua passando pela RLS da família, que é onde o
          // isolamento entre famílias mora.
          await logarUsoApi(createServiceRoleClient(), {
            family_account_id: family.id,
            provider: r.provider,
            model: r.model,
            feature: "conversa_web",
            input_tokens: tokensInput,
            output_tokens: tokensOutput,
            meta: {
              canal: "web",
              conversa_id: conversaId,
              membro_atipico_id: (conversa.membro_atipico_id as string | null) ?? null,
              // PEND-041: canal e ORIGEM são coisas diferentes. "web" diz por
              // onde entrou; "conversa" diz o que era. Sem o segundo, uma
              // geração de Plano e um turno de conversa ficam indistinguíveis.
              origem: "conversa",
              ms: geracaoMs,
              cache_read: geracoes.reduce((total, geracao) => total + geracao.cacheRead, 0),
              especialista_tema: especialista?.tema ?? null,
              performance: {
                versao: 1,
                antes_preparacao_ms: antesDaPreparacaoMs,
                ...performance,
                geracao_ms: geracaoMs,
                tentativas_geracao: geracoes.length,
                ate_exibicao_ms: ateExibicaoMs,
                persistencia_ms: persistenciaMs,
                total_rota_ms: Date.now() - inicioRota,
                turno_estruturado: turnoEstruturado,
              },
            },
          });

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
        }
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "Erro inesperado", { status: 500 });
  }
}
