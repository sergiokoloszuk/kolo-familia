import type { SupabaseClient } from "@supabase/supabase-js";
import { logarUsoApi } from "@/lib/billing/logar";
import { gerarConversacional, type EntradaConversacional } from "@/lib/ia/provider";

/** Só mede a chamada que já aconteceu. Texto e histórico ficam fora da telemetria. */
export function geradorDemoComMedicao(db: SupabaseClient, origem: "landing" | "simulador") {
  return async (entrada: EntradaConversacional) => {
    const r = await gerarConversacional(entrada);
    await logarUsoApi(db, {
      feature: origem === "simulador" ? "demo_simulador" : "demo_conversa",
      provider: r.provider, model: r.model, input_tokens: r.tokensIn, output_tokens: r.tokensOut,
      meta: { canal: "demo", origem, ambiente: process.env.VERCEL_ENV ?? "local" },
    });
    return r;
  };
}
