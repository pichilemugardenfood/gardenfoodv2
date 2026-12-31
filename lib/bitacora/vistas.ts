import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Sugerencia } from "@/components/calendario/CalendarioView";
import { huertoDeOrigen, primerDia } from "./logica";

/**
 * Anota las sugerencias que se le mostraron a la persona en el mes de `hoy`.
 * Si ya estaban, se conserva la primera vez. La usan la agenda web y la app.
 */
export async function anotarSugerenciasVistas(
  supabase: SupabaseClient,
  userId: string,
  hoy: string,
  sugerencias: Sugerencia[],
): Promise<boolean> {
  const filas = sugerencias
    .filter((s) => s.tipo !== "personalizada")
    .map((s) => ({
      user_id: userId,
      mes: primerDia(hoy),
      origen_id: s.origenId,
      especie: s.dbKey,
      tipo: s.tipo,
      huerto_id: huertoDeOrigen(s.origenId),
      texto: s.descripcion,
    }));
  if (filas.length === 0) return true;
  const { error } = await supabase
    .from("gf_sugerencias_vistas")
    .upsert(filas, { onConflict: "user_id,mes,origen_id", ignoreDuplicates: true });
  if (error) console.error("[bitacora] sugerencias vistas:", error.message);
  return !error;
}
