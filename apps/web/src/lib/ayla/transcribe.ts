/**
 * STT (Speech-to-Text) de áudios do WhatsApp via OpenAI Whisper.
 *
 * Z-API entrega o áudio (PTT/voice note) como `audio.audioUrl` no payload do
 * webhook — URL pública temporária. Aqui baixamos esse arquivo e mandamos pro
 * Whisper (`whisper-1`), que devolve o texto. PT-BR como hint pra qualidade.
 *
 * Custo: ~US$ 0.006 por minuto de áudio. Voice notes típicas de mãe (10-60s)
 * custam frações de centavo. Roda em background dentro do `after()` do
 * webhook, então NÃO afeta latência percebida.
 *
 * Devolve null quando algo falha (download, key faltando, Whisper down) —
 * o caller deve cair num fallback (responder pedindo pra mandar de novo).
 */

import { logarUsoApi } from "@/lib/billing/logar";
import type { UsageTracking } from "./responder";

const OPENAI_TRANSCRIPTIONS_URL =
  "https://api.openai.com/v1/audio/transcriptions";

export async function transcreverAudio(
  audioUrl: string,
  tracking?: UsageTracking,
  idioma: "pt" | "es" | "en" = "pt",
): Promise<string | null> {
  try {
    // 1. Baixa o áudio (Z-API expõe URL pública temporária)
    const audioRes = await fetch(audioUrl, { signal: AbortSignal.timeout(30000) });
    if (!audioRes.ok) {
      console.warn(`[transcribe] falha ao baixar áudio: HTTP ${audioRes.status}`);
      return null;
    }
    const audioBuffer = await audioRes.arrayBuffer();
    const mime = audioRes.headers.get("content-type") ?? "audio/ogg";
    return transcreverArquivoAudio(audioBuffer, mime, tracking, idioma);
  } catch (e) {
    console.warn(
      "[transcribe] erro:",
      e instanceof Error ? e.message : String(e),
    );
    return null;
  }
}

/**
 * Mesma transcrição do WhatsApp, mas para um arquivo já recebido pelo servidor
 * (por exemplo, o microfone da conversa web). O arquivo nunca é persistido.
 */
export async function transcreverArquivoAudio(
  audioBuffer: ArrayBuffer,
  mime: string,
  tracking?: UsageTracking,
  idioma: "pt" | "es" | "en" = "pt",
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn("[transcribe] OPENAI_API_KEY não configurada");
    return null;
  }

  try {
    const ext = mime.includes("mpeg") || mime.includes("mp3")
      ? "mp3"
      : mime.includes("ogg")
        ? "ogg"
        : mime.includes("mp4")
          ? "mp4"
          : "webm";
    const form = new FormData();
    form.append("file", new Blob([audioBuffer], { type: mime }), `audio.${ext}`);
    form.append("model", "whisper-1");
    form.append("language", idioma);

    const transRes = await fetch(OPENAI_TRANSCRIPTIONS_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(60000),
    });

    if (!transRes.ok) {
      const errText = await transRes.text().catch(() => "");
      console.warn(
        `[transcribe] Whisper falhou ${transRes.status}:`,
        errText.slice(0, 200),
      );
      return null;
    }

    const json = (await transRes.json()) as { text?: string };
    const texto = (json.text ?? "").trim();

    // Voice notes em OPUS ficam perto de 1KB/s; a aproximação é só para o
    // painel agregado de custo, não para decisão de produto ou cobrança.
    if (tracking) {
      const segundos = Math.max(1, Math.round(audioBuffer.byteLength / 1024));
      await logarUsoApi(tracking.supabase, {
        family_account_id: tracking.family_account_id,
        provider: "openai",
        model: "whisper-1",
        feature: tracking.feature,
        quantidade: segundos / 60,
        meta: { duracao_aprox_seg: segundos, bytes: audioBuffer.byteLength },
      });
    }

    return texto || null;
  } catch (e) {
    console.warn(
      "[transcribe] erro:",
      e instanceof Error ? e.message : String(e),
    );
    return null;
  }
}
