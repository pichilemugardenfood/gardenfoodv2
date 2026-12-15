import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getEspeciePorDbKey } from "@/lib/agronomy";
import { leerAcceso } from "./lectura";
import { NOMBRE_PLAN, cabeOtro, textoCupo } from "./logica";
import type { Acceso } from "./tipos";

export type MotivoCupo = "arboles" | "huertos" | "especie";
export interface RechazoCupo {
  error: string;
  motivo: MotivoCupo;
}

const mensaje = (motivo: MotivoCupo, acceso: Acceso, especie?: string): string => {
  const plan = NOMBRE_PLAN[acceso.plan];
  if (motivo === "especie") {
    const nombre = (especie && getEspeciePorDbKey(especie)?.nombre) || "Esa especie";
    return `${nombre} no entra en el plan ${plan}, que incluye solo especies fáciles. Las 30 especies están desde el plan Intermedio.`;
  }
  return motivo === "arboles"
    ? `Tu plan ${plan} admite ${textoCupo(acceso.limiteArboles, "árbol", "árboles")}. Con un plan mayor agregas más.`
    : `Tu plan ${plan} admite ${textoCupo(acceso.limiteHuertos, "huerto", "huertos")}. Con un plan mayor delimitas más.`;
};

/**
 * Revisa, antes de escribir, si el plan de la persona deja agregar un árbol
 * (o un huerto). Es para dar un mensaje claro: la regla la hace cumplir la
 * base con sus triggers, pase lo que pase aquí.
 */
export async function rechazoPorPlan(
  supabase: SupabaseClient,
  userId: string,
  que: { tabla: "gf_arboles"; especie?: string } | { tabla: "gf_huertos" },
): Promise<RechazoCupo | null> {
  const acceso = await leerAcceso(supabase);

  if (que.tabla === "gf_arboles" && que.especie && acceso.especies === "faciles") {
    if (getEspeciePorDbKey(que.especie)?.dificultad !== "Fácil") {
      return { error: mensaje("especie", acceso, que.especie), motivo: "especie" };
    }
  }

  const limite = que.tabla === "gf_arboles" ? acceso.limiteArboles : acceso.limiteHuertos;
  if (limite === null) return null;
  const { count } = await supabase.from(que.tabla).select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (cabeOtro(count ?? 0, limite)) return null;
  const motivo = que.tabla === "gf_arboles" ? "arboles" : "huertos";
  return { error: mensaje(motivo, acceso), motivo };
}

/** Traduce el rechazo de un trigger de cupo (GF001, GF002) a un mensaje; null si el error es otro. */
export async function rechazoDeLaBase(
  supabase: SupabaseClient,
  error: { code?: string } | null,
  tabla: "gf_arboles" | "gf_huertos",
  especie?: string,
): Promise<RechazoCupo | null> {
  if (error?.code !== "GF001" && error?.code !== "GF002") return null;
  const acceso = await leerAcceso(supabase);
  const motivo: MotivoCupo = error.code === "GF002" ? "especie" : tabla === "gf_arboles" ? "arboles" : "huertos";
  return { error: mensaje(motivo, acceso, especie), motivo };
}
