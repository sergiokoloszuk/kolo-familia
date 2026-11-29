/** Chaves de tela para novos eventos; o histórico conserva a chave original. */
const MAP: Record<string, string> = {
  painel: "home",
  "kolo-vivo": "perfil",
  estrategias: "plano_v51",
  conversar: "conversa_web",
  planos: "planos",
  evolucao: "evolucao",
  ludico: "ludico",
  historias: "ludico",
  galeria: "galeria",
  registrar: "registro",
  aprender: "aprender",
  apoio: "apoio",
  assinatura: "assinatura",
  configuracoes: "configuracoes",
  ajuda: "ajuda",
};

export function telaDeRota(path: string): string {
  if (path === "/" || path === "/painel") return "home";
  if (/^\/planos\/desenvolvimento(?:\/|$)/.test(path)) return "plano_v51";
  if (/^\/ludico\/timer(?:\/|$)/.test(path)) return "timer";
  if (/^\/configuracoes\/avatar(?:\/|$)/.test(path)) return "avatar";
  const seg = path.split("/").filter(Boolean)[0] ?? "home";
  return MAP[seg] ?? "outras";
}
