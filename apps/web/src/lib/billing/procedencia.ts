/**
 * Canal da chamada de API. A feature identifica o produto; o meta.canal, quando
 * a chamada o gravou, vence a feature. Não afirma que a família é real.
 */
export type CanalChamada = "web" | "whatsapp" | "demo" | "ludico" | "plano";

export type ProcedenciaFeature = {
  canal: CanalChamada;
  origem: string;
  rotulo: string;
};

const WHATSAPP = new Set([
  "ayla_experimental",
  "ayla_responder",
  "ayla_audio",
  "ayla_espontanea",
  "ayla_parser_pos",
  "ayla_parser",
]);

const ROTULO: Record<string, string> = {
  web: "Web",
  whatsapp: "WhatsApp",
  demo: "Demonstração",
  ludico: "Lúdico",
  plano: "Plano V5.1",
};

export function procedenciaDaFeature(feature: string): ProcedenciaFeature | null {
  if (feature === "prova_voz") return { canal: "demo", origem: "prova-voz-preview", rotulo: "Prova de voz" };
  if (feature.includes("simulador")) return { canal: "demo", origem: "simulador", rotulo: "Simulador" };
  if (feature.startsWith("plano_v51")) return { canal: "plano", origem: feature, rotulo: "Plano V5.1" };
  if (feature.startsWith("demo_")) return { canal: "demo", origem: feature, rotulo: "Demonstração" };
  if (feature === "conversa_web") return { canal: "web", origem: "conversa_web", rotulo: "Web" };
  if (/^(historias?|rotina|meditacao|desenho|avatar)_/.test(feature) || feature === "ludico_rotina_ia") {
    return { canal: "ludico", origem: feature, rotulo: "Lúdico" };
  }
  if (WHATSAPP.has(feature) || feature.startsWith("ayla_")) {
    return { canal: "whatsapp", origem: feature, rotulo: "WhatsApp" };
  }
  return null;
}

export function rotuloCanal(canal: string | null | undefined): string | null {
  if (!canal) return null;
  return ROTULO[canal] ?? canal;
}
