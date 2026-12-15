"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { PLANES_DE_PAGO } from "./logica";
import { ORIGENES } from "./origenes";

const ENTRADA = z.object({
  plan: z.enum(PLANES_DE_PAGO as [string, ...string[]]),
  aceptaAviso: z.literal(true),
  /** Pantalla desde la que se anota; solo se guarda la primera vez. */
  origen: z.enum(ORIGENES).default("planes"),
});

export type ResultadoFundador = { ok: true } | { ok: false; error: string };

/**
 * Anota a la persona en la lista fundador con el plan que le interesa. El
 * descuento no viaja desde el navegador: lo pone la base según la campaña
 * vigente. Si ya estaba anotada, solo cambia el plan de interés.
 */
export async function anotarseComoFundador(input: { plan: string; aceptaAviso: boolean; origen?: string }): Promise<ResultadoFundador> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Elige un plan y acepta que te avisemos por correo." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Entra a tu cuenta para anotarte." };

  const existente = await supabase.from("gf_lista_fundador").select("user_id").eq("user_id", user.id).maybeSingle();
  const { error } = existente.data
    ? await supabase.from("gf_lista_fundador").update({ plan_interes: parsed.data.plan }).eq("user_id", user.id)
    : await supabase.from("gf_lista_fundador").insert({ user_id: user.id, plan_interes: parsed.data.plan, acepta_aviso: true, origen: parsed.data.origen });

  if (error) {
    if (error.code === "GF003") return { ok: false, error: "La lista fundador ya cerró." };
    console.error("[planes] lista fundador:", error.message);
    return { ok: false, error: "No pudimos anotarte. Revisa tu conexión y vuelve a intentar." };
  }
  for (const ruta of ["/pricing", "/huerto", "/perfil", "/admin/campana"]) revalidatePath(ruta);
  return { ok: true };
}

/** Saca a la persona de la lista fundador (deja de recibir el aviso y pierde el descuento). */
export async function salirDeLaListaFundador(): Promise<ResultadoFundador> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Entra a tu cuenta." };
  const { error } = await supabase.from("gf_lista_fundador").delete().eq("user_id", user.id);
  if (error) return { ok: false, error: "No pudimos sacarte de la lista. Vuelve a intentar." };
  revalidatePath("/pricing");
  revalidatePath("/huerto");
  return { ok: true };
}
