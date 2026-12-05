import type { SupabaseClient } from "@supabase/supabase-js";
import { protegerTelefone as protegerTelefoneReal } from "./dados-protegidos";
import { telefoneQaIlimitado } from "./qa";

const TABELA = "demonstracoes_ayla";
const MENSAGENS = "demonstracao_mensagens";
const BUCKET = "demonstracao-audios";

type Protetor = (telefone: string) => { hash: string; cifrado: string };

/** Migra sem apagar: cada linha só deixa o lote depois de confirmar a escrita. */
export async function protegerTelefonesLegados(
  admin: SupabaseClient,
  proteger: Protetor = protegerTelefoneReal,
  isQa: (telefone: string) => boolean = telefoneQaIlimitado,
): Promise<{ encontrados: number; protegidos: number; ignorados: number }> {
  const { data, error } = await admin
    .from(TABELA)
    .select("id, telefone_e164, verificado_em")
    .is("telefone_cifrado", null)
    .limit(100);
  if (error) throw error;

  let protegidos = 0;
  let ignorados = 0;
  for (const linha of data ?? []) {
    const telefone = String(linha.telefone_e164 ?? "");
    if (!/^\+55\d{11}$/.test(telefone)) {
      ignorados++;
      continue;
    }
    const valor = proteger(telefone);
    const { data: atualizadas, error: erroAtualizacao } = await admin
      .from(TABELA)
      .update({
        telefone_e164: valor.cifrado,
        telefone_cifrado: valor.cifrado,
        telefone_hash: valor.hash,
        telefone_chave: valor.hash,
        whatsapp_verificado_em: linha.verificado_em ?? null,
        is_qa: isQa(telefone),
      })
      .eq("id", linha.id)
      .is("telefone_cifrado", null)
      .select("id");
    if (erroAtualizacao) throw erroAtualizacao;
    if (!Array.isArray(atualizadas) || atualizadas.length !== 1) {
      throw new Error("telefone legado não foi protegido de forma confirmada");
    }
    protegidos++;
  }
  return { encontrados: data?.length ?? 0, protegidos, ignorados };
}

export async function limparMidiasDemoExpiradas(
  admin: SupabaseClient,
  agora = new Date(),
): Promise<{ encontradas: number; apagadas: number }> {
  const { data, error } = await admin
    .from(MENSAGENS)
    .select("id, audio_storage_path")
    .lte("midia_expira_em", agora.toISOString())
    .is("audio_apagado_em", null)
    .limit(100);
  if (error) throw error;

  let apagadas = 0;
  for (const linha of data ?? []) {
    const caminho = typeof linha.audio_storage_path === "string" ? linha.audio_storage_path : null;
    if (caminho) {
      const { error: erroStorage } = await admin.storage.from(BUCKET).remove([caminho]);
      if (erroStorage) throw erroStorage;
    }
    const { data: atualizadas, error: erroAtualizacao } = await admin
      .from(MENSAGENS)
      .update({
        transcricao: null,
        audio_storage_path: null,
        audio_apagado_em: agora.toISOString(),
      })
      .eq("id", linha.id)
      .is("audio_apagado_em", null)
      .select("id");
    if (erroAtualizacao) throw erroAtualizacao;
    if (!Array.isArray(atualizadas) || atualizadas.length !== 1) {
      throw new Error("limpeza de mídia não foi confirmada");
    }
    apagadas++;
  }
  return { encontradas: data?.length ?? 0, apagadas };
}
