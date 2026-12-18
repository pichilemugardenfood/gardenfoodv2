import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getEspeciePorDbKey } from "@/lib/agronomy";
import { leerAcceso, leerEspeciesElegidas } from "./lectura";
import { NOMBRE_PLAN, cabeOtro, puedeElegirEspecie, textoCupo } from "./logica";
import type { Acceso } from "./tipos";

export type MotivoCupo = "huertos" | "especie";
export interface RechazoCupo {
  error: string;
  motivo: MotivoCupo;
}

const mensaje = (motivo: MotivoCupo, acceso: Acceso, especie?: string): string => {
  const plan = NOMBRE_PLAN[acceso.plan];
  if (motivo === "especie") {
    const nombre = (especie && getEspeciePorDbKey(especie)?.nombre) || "Esa especie";
    return `Ya elegiste las ${acceso.limiteEspecies ?? ""} especies de tu plan ${plan}. ${nombre} se abre con un plan mayor; de las que ya tienes puedes plantar los árboles que quieras.`;
  }
  return `Tu plan ${plan} admite ${textoCupo(acceso.limiteHuertos, "huerto", "huertos")}. Con un plan mayor delimitas más.`;
};

/**
 * Revisa, antes de escribir, si el plan de la persona deja plantar esa especie
 * (o delimitar otro huerto). Es para dar un mensaje claro: la regla la hace
 * cumplir la base con sus triggers, pase lo que pase aquí.
 */
export async function rechazoPorPlan(
  supabase: SupabaseClient,
  userId: string,
  que: { tabla: "gf_arboles"; especie: string } | { tabla: "gf_huertos" },
): Promise<RechazoCupo | null> {
  const acceso = await leerAcceso(supabase);

  if (que.tabla === "gf_arboles") {
    if (acceso.limiteEspecies === null) return null;
    const elegidas = await leerEspeciesElegidas(supabase, userId);
    if (puedeElegirEspecie(que.especie, elegidas, acceso.limiteEspecies)) return null;
    return { error: mensaje("especie", acceso, que.especie), motivo: "especie" };
  }

  if (acceso.limiteHuertos === null) return null;
  const { count } = await supabase.from("gf_huertos").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (cabeOtro(count ?? 0, acceso.limiteHuertos)) return null;
  return { error: mensaje("huertos", acceso), motivo: "huertos" };
}

/** Traduce el rechazo de un trigger de cupo (GF001 huertos, GF002 especies) a un mensaje; null si el error es otro. */
export async function rechazoDeLaBase(
  supabase: SupabaseClient,
  error: { code?: string } | null,
  especie?: string,
): Promise<RechazoCupo | null> {
  if (error?.code !== "GF001" && error?.code !== "GF002") return null;
  const acceso = await leerAcceso(supabase);
  const motivo: MotivoCupo = error.code === "GF002" ? "especie" : "huertos";
  return { error: mensaje(motivo, acceso, especie), motivo };
}
