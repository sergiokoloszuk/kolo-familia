/** Liberação exclusiva da candidata QA; não altera a sessão global do app. */
export function ambienteLandingPreview(): boolean {
  if (process.env.VERCEL_ENV !== "preview" || process.env.VERCEL_GIT_COMMIT_REF !== "codex/plano-v51-isolado-20261130") return false;
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    return u.href === "https://bufljbmabfknzynvgoti.supabase.co/";
  } catch { return false; }
}

export function hostDaPreviaPermitido(hostname: string): boolean {
  return ambienteLandingPreview() && hostname.endsWith(".vercel.app") && hostname === process.env.VERCEL_URL;
}

export const CABECALHOS_PREVIA = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};
