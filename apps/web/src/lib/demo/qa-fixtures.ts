/** Identidades fictícias finitas; cada número continua tendo só uma demonstração. */
export const FIXTURES_DEMO_QA = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  nome: i ? `QA-GROK-20261130 Responsável ${String(i + 1).padStart(2, "0")}` : "QA-GROK-20261130 Responsável",
  email: i ? `qa-demo-${String(i + 1).padStart(2, "0")}@example.invalid` : "qa@example.invalid",
  whatsapp: `1190000${String(i).padStart(4, "0")}`,
}));
