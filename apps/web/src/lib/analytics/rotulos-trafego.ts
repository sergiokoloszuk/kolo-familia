const rotulos: Record<string, string> = {
  home: "Home", perfil: "Perfil", ludico: "Lúdico", evolucao: "Evolução",
  plano_v51: "Plano de Desenvolvimento", planos: "Planos", estrategias: "Estratégias e conversa (histórico)",
  conversa_web: "Conversa com a Ayla", assinatura: "Assinatura", configuracoes: "Configurações",
  ajuda: "Ajuda", registro: "Registro", timer: "Timer", avatar: "Avatar", galeria: "Galeria",
  aprender: "Aprender", apoio: "Apoio", registro_dia: "Registro do Diário (histórico)",
  clicou_assinar: "Clique em Assinar", checkout_iniciado: "Sessão de checkout criada",
  conversa_mensagem: "Mensagem na conversa", plano_solicitado: "Pedido de plano (fluxo anterior)",
  timer_iniciado: "Timer iniciado", ludico_gerado: "Criação no Lúdico", relatorio_gerado: "Relatório gerado",
};

/** O endpoint de tracking aceita texto livre. Só os rótulos do produto saem para o tráfego. */
export function rotulosTrafego(itens: { label: string; n: number }[]) {
  const totais = new Map<string, number>();
  for (const item of itens) {
    const label = Object.hasOwn(rotulos, item.label) ? rotulos[item.label] : "Outros";
    totais.set(label, (totais.get(label) ?? 0) + item.n);
  }
  return Array.from(totais, ([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n);
}
