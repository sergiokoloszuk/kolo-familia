import type { NextRequest } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { resolveFamily } from "@/lib/auth/current-family";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { transcreverArquivoAudio } from "@/lib/ayla/transcribe";

const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const TIPOS_ACEITOS = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
]);

/** Transcreve o microfone da conversa web; o arquivo não é armazenado. */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "Não autenticado." }, { status: 401 });

    const { data: family } = await resolveFamily(supabase);
    if (!family) return Response.json({ error: "Família não inicializada." }, { status: 400 });
    try {
      await requireActiveWrite(family.id);
    } catch {
      return Response.json({ error: "Assinatura inativa." }, { status: 402 });
    }

    const form = await req.formData();
    const audio = form.get("audio");
    const conversaId = form.get("conversaId");
    if (typeof conversaId !== "string" || !/^[0-9a-f-]{36}$/i.test(conversaId)) {
      return Response.json({ error: "Conversa inválida." }, { status: 400 });
    }
    const { data: conversa, error: conversaError } = await supabase
      .from("conversas")
      .select("id, contexto_inicial")
      .eq("id", conversaId)
      .eq("family_account_id", family.id)
      .maybeSingle();
    const contexto = conversa?.contexto_inicial as { origem?: string } | null;
    if (conversaError || !conversa || contexto?.origem !== "ayla_por_tema") {
      return Response.json({ error: "Conversa de especialista não encontrada." }, { status: 404 });
    }
    if (!(audio instanceof File)) {
      return Response.json({ error: "Envie uma gravação de áudio." }, { status: 400 });
    }
    if (audio.size <= 0 || audio.size > MAX_AUDIO_BYTES) {
      return Response.json(
        { error: "O áudio deve ter até 8 MB. Grave uma mensagem mais curta." },
        { status: 413 },
      );
    }
    const mime = audio.type.split(";")[0].toLowerCase();
    if (!TIPOS_ACEITOS.has(mime)) {
      return Response.json({ error: "Este formato de áudio não é compatível." }, { status: 415 });
    }

    const texto = await transcreverArquivoAudio(
      await audio.arrayBuffer(),
      mime,
      {
        supabase: createServiceRoleClient(),
        family_account_id: family.id,
        feature: "conversa_web_audio",
      },
      "pt",
    );
    if (!texto) {
      return Response.json(
        { error: "Não consegui entender o áudio. Tente novamente ou digite." },
        { status: 502 },
      );
    }
    return Response.json({ texto });
  } catch {
    return Response.json(
      { error: "Não consegui transcrever agora. Tente novamente." },
      { status: 500 },
    );
  }
}
