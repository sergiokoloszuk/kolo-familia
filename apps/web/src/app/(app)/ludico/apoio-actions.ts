"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resolveFamily } from "@/lib/auth/current-family";
import { requireActiveWrite } from "@/lib/auth/require-active-write";
import { ATIVIDADES, LUGARES_KIT, minutosAnunciados } from "@/lib/ludico/atividades-ludico";

type Ok = { ok: true };
type Fail = { ok: false; error: string };

const nomes = ATIVIDADES.map((a) => a.nome) as [string, ...string[]];
const lugares = LUGARES_KIT.map((l) => l.id) as [string, ...string[]];

async function contexto() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não inicializada");
  await requireActiveWrite(family.id);
  return { supabase, family };
}

/** O membro tem de ser desta família. Sem isso o apoio da irmã cairia no irmão. */
async function membroDaFamilia(
  supabase: Awaited<ReturnType<typeof contexto>>["supabase"],
  familyId: string,
  membroId: string,
) {
  const { data, error } = await supabase
    .from("membros_atipicos")
    .select("id")
    .eq("id", membroId)
    .eq("family_account_id", familyId)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

async function gravarApoio(
  supabase: Awaited<ReturnType<typeof contexto>>["supabase"],
  familyId: string,
  membroId: string,
  tipo: "primeiro_depois" | "kit_espera" | "espera",
  payload: Record<string, unknown>,
): Promise<Ok | Fail> {
  const { error } = await supabase.from("ludico_apoios").upsert(
    {
      family_account_id: familyId,
      membro_atipico_id: membroId,
      tipo,
      payload,
    },
    { onConflict: "membro_atipico_id,tipo" },
  );
  if (error) {
    console.error("[ludico] gravar apoio:", error.message);
    return { ok: false, error: "Não consegui guardar agora. O que está na tela continua valendo nesta visita." };
  }
  return { ok: true };
}

const pdSchema = z.object({
  membroId: z.string().uuid(),
  primeiro: z.enum(nomes),
  depois: z.enum(nomes),
});

export async function salvarPrimeiroDepois(input: z.infer<typeof pdSchema>): Promise<Ok | Fail> {
  try {
    const pedido = pdSchema.parse(input);
    const { supabase, family } = await contexto();
    if (!(await membroDaFamilia(supabase, family.id, pedido.membroId))) {
      return { ok: false, error: "Não encontrei essa criança na sua conta." };
    }
    const r = await gravarApoio(supabase, family.id, pedido.membroId, "primeiro_depois", {
      primeiro: pedido.primeiro,
      depois: pedido.depois,
    });
    if (r.ok) revalidatePath("/ludico/primeiro-depois");
    return r;
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const kitSchema = z.object({
  membroId: z.string().uuid(),
  lugar: z.enum(lugares),
  minutos: z.number().int(),
});

export async function salvarKitEspera(input: z.infer<typeof kitSchema>): Promise<Ok | Fail> {
  try {
    const pedido = kitSchema.parse(input);
    const { supabase, family } = await contexto();
    if (!(await membroDaFamilia(supabase, family.id, pedido.membroId))) {
      return { ok: false, error: "Não encontrei essa criança na sua conta." };
    }
    const r = await gravarApoio(supabase, family.id, pedido.membroId, "kit_espera", {
      lugar: pedido.lugar,
      minutos: minutosAnunciados(pedido.minutos),
    });
    if (r.ok) revalidatePath("/ludico/kit-espera");
    return r;
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const esperaSchema = z.object({
  membroId: z.string().uuid(),
  minutos: z.number().int(),
  anterior: z.number().int().nullable(),
});

export async function definirTempoDaEspera(input: z.infer<typeof esperaSchema>): Promise<Ok | Fail> {
  try {
    const pedido = esperaSchema.parse(input);
    const { supabase, family } = await contexto();
    if (!(await membroDaFamilia(supabase, family.id, pedido.membroId))) {
      return { ok: false, error: "Não encontrei essa criança na sua conta." };
    }
    const r = await gravarApoio(supabase, family.id, pedido.membroId, "espera", {
      minutos: minutosAnunciados(pedido.minutos),
      anterior: pedido.anterior == null ? null : minutosAnunciados(pedido.anterior),
    });
    if (r.ok) {
      revalidatePath("/ludico/timer");
      revalidatePath("/ludico/kit-espera");
    }
    return r;
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}

const relatoSchema = z.object({
  membroId: z.string().uuid(),
  duracaoMin: z.number().int().min(1).max(180),
  relato: z.enum(["bem", "ajuda", "dificil"]),
});

export async function registrarEspera(input: z.infer<typeof relatoSchema>): Promise<Ok | Fail> {
  try {
    const pedido = relatoSchema.parse(input);
    const { supabase, family } = await contexto();
    if (!(await membroDaFamilia(supabase, family.id, pedido.membroId))) {
      return { ok: false, error: "Não encontrei essa criança na sua conta." };
    }
    const { error } = await supabase.from("ludico_esperas").insert({
      family_account_id: family.id,
      membro_atipico_id: pedido.membroId,
      duracao_min: pedido.duracaoMin,
      relato: pedido.relato,
    });
    if (error) {
      console.error("[ludico] registrar espera:", error.message);
      return { ok: false, error: "Não consegui guardar o relato da espera." };
    }
    revalidatePath("/ludico/timer");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro inesperado" };
  }
}
