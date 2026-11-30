import { describe, expect, it } from "vitest";
import { laboratorioAylaPermitido } from "./laboratorio-preview";

describe("laboratório da voz fechado ao Preview e ao identificador QA", () => {
  const qa = "https://bufljbmabfknzynvgoti.supabase.co";
  it("aceita somente Preview com o projeto QA exato", () => {
    expect(laboratorioAylaPermitido({ VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: qa })).toBe(true);
    for (const ambiente of ["production", "development", undefined]) {
      expect(laboratorioAylaPermitido({ VERCEL_ENV: ambiente, NEXT_PUBLIC_SUPABASE_URL: qa })).toBe(false);
    }
  });
  it("recusa ausência, outro projeto e semelhanças enganosas", () => {
    for (const url of [undefined, "", "http://bufljbmabfknzynvgoti.supabase.co", "https://outro.supabase.co",
      `${qa}.example.invalid`, `${qa}/caminho`, `${qa}?alvo=preview`, "https://usuario@bufljbmabfknzynvgoti.supabase.co"]) {
      expect(laboratorioAylaPermitido({ VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: url })).toBe(false);
    }
  });
});
