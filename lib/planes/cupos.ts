import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getEspeciePorDbKey } from "@/lib/agronomy";
import { cupoDeEspecies, leerAcceso, leerEspeciesElegidas } from "./lectura";
import { NOMBRE_PLAN, bloqueoDeEspecie, cabeOtro, textoCupo } from "./logica";
import type { Acceso } from "./tipos";

export type MotivoCupo = "huertos" | "especie" | "dificultad";
export interface RechazoCupo {
  error: string;
  motivo: MotivoCupo;
}

const mensaje = (motivo: MotivoCupo, acceso: Acceso, especie?: string): string => {
  const plan = NOMBRE_PLAN[acceso.plan];
  const nombre = (especie && getEspeciePorDbKey(especie)?.nombre) || "Esa especie";
  if (motivo === "dificultad") {
    return `${nombre} es una especie de cuidado ${getEspeciePorDbKey(especie ?? "")?.dificultad.toLowerCase() ?? "mayor"}: se abre desde el plan Intermedio. Tu plan ${plan} incluye las especies fáciles.`;
  }
  if (motivo === "especie") {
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
    if (acceso.limiteEspecies === null && acceso.especies === "todas") return null;
    const elegidas = await leerEspeciesElegidas(supabase, userId);
    const bloqueo = bloqueoDeEspecie(que.especie, cupoDeEspecies(acceso, elegidas));
    if (bloqueo === null) return null;
    const motivo: MotivoCupo = bloqueo === "dificultad" ? "dificultad" : "especie";
    return { error: mensaje(motivo, acceso, que.especie), motivo };
  }

  if (acceso.limiteHuertos === null) return null;
  const { count } = await supabase.from("gf_huertos").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (cabeOtro(count ?? 0, acceso.limiteHuertos)) return null;
  return { error: mensaje("huertos", acceso), motivo: "huertos" };
}

const MOTIVO_DE_LA_BASE: Record<string, MotivoCupo> = { GF001: "huertos", GF002: "especie", GF005: "dificultad" };

/** Traduce el rechazo de un trigger de cupo (GF001 huertos, GF002 especies, GF005 dificultad) a un mensaje; null si el error es otro. */
export async function rechazoDeLaBase(
  supabase: SupabaseClient,
  error: { code?: string } | null,
  especie?: string,
): Promise<RechazoCupo | null> {
  const motivo = error?.code ? MOTIVO_DE_LA_BASE[error.code] : undefined;
  if (!motivo) return null;
  const acceso = await leerAcceso(supabase);
  return { error: mensaje(motivo, acceso, especie), motivo };
}
