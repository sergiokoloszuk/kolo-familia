/** Prévia local: não herda sessão, banco, convites ou rotas do produto. */
export function ambienteLandingPreview(): boolean {
  return process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "codex/landing-previa-otp-20261127";
}

export function previaIsolada(): boolean {
  return process.env.DEMO_PREVIA_ISOLADA === "1" || ambienteLandingPreview();
}

export function hostLocal(hostname: string): boolean {
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "[::1]";
}

/** A branch isolada só atende no host do próprio deployment ou no localhost. */
export function hostDaPreviaPermitido(hostname: string): boolean {
  if (hostLocal(hostname)) return true;
  return ambienteLandingPreview() && hostname.endsWith(".vercel.app") && hostname === process.env.VERCEL_URL;
}

export const CABECALHOS_PREVIA = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};
