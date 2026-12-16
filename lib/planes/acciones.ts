"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { PLAN_FUNDADOR, PLANES_DE_PAGO } from "./logica";
import { ORIGENES } from "./origenes";

const ENTRADA = z.object({
  /** Se acepta cualquier plan de pago por compatibilidad, pero la lista es solo de Full. */
  plan: z.enum(PLANES_DE_PAGO as [string, ...string[]]).default(PLAN_FUNDADOR),
  aceptaAviso: z.literal(true),
  /** Pantalla desde la que se anota; solo se guarda la primera vez. */
  origen: z.enum(ORIGENES).default("planes"),
});

export type ResultadoFundador = { ok: true } | { ok: false; error: string };

/**
 * Anota a la persona en la lista fundador del plan Full. El descuento y el
 * cupo no viajan desde el navegador: los pone y controla la base según la
 * campaña vigente (GF004 si ya no quedan cupos). Si ya estaba anotada, no hace nada.
 */
export async function anotarseComoFundador(input: { plan?: string; aceptaAviso: boolean; origen?: string }): Promise<ResultadoFundador> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Acepta que te avisemos por correo para anotarte." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Entra a tu cuenta para anotarte." };

  const existente = await supabase.from("gf_lista_fundador").select("user_id").eq("user_id", user.id).maybeSingle();
  const { error } = existente.data
    ? { error: null }
    : await supabase.from("gf_lista_fundador").insert({ user_id: user.id, plan_interes: PLAN_FUNDADOR, acepta_aviso: true, origen: parsed.data.origen });

  if (error) {
    if (error.code === "GF003") return { ok: false, error: "La lista fundador ya cerró." };
    if (error.code === "GF004") {
      updateTag("cupos-fundador");
      return { ok: false, error: "Se acabaron los cupos fundador: ya se anotaron todas las personas que admitía." };
    }
    console.error("[planes] lista fundador:", error.message);
    return { ok: false, error: "No pudimos anotarte. Revisa tu conexión y vuelve a intentar." };
  }
  updateTag("cupos-fundador");
  for (const ruta of ["/pricing", "/huerto", "/perfil", "/admin/campana"]) revalidatePath(ruta);
  return { ok: true };
}

/** Saca a la persona de la lista fundador (deja de recibir el aviso, pierde el descuento y libera su cupo). */
export async function salirDeLaListaFundador(): Promise<ResultadoFundador> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Entra a tu cuenta." };
  const { error } = await supabase.from("gf_lista_fundador").delete().eq("user_id", user.id);
  if (error) return { ok: false, error: "No pudimos sacarte de la lista. Vuelve a intentar." };
  updateTag("cupos-fundador");
  revalidatePath("/pricing");
  revalidatePath("/huerto");
  return { ok: true };
}
