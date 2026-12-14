import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Actividad, Resultado } from "./logica";
import type { TipoTarea } from "@/types";

type Fila = {
  mes: string | null; fecha: string | null; origen_id: string | null; especie: string | null;
  tipo: string | null; texto: string | null; sugerida: boolean | null; resultado: string | null;
};

const COLUMNAS = "mes, fecha, origen_id, especie, tipo, texto, sugerida, resultado";

const aActividad = (f: Fila): Actividad => ({
  mes: f.mes ?? "",
  fecha: f.fecha,
  origenId: f.origen_id,
  especie: f.especie,
  tipo: (f.tipo ?? "personalizada") as TipoTarea,
  texto: f.texto ?? "",
  sugerida: !!f.sugerida,
  resultado: (f.resultado ?? "por_hacer") as Resultado,
});

/**
 * La bitácora de una persona entre dos meses (`AAAA-MM-01`, ambos incluidos).
 *
 * Con el cliente de la sesión, RLS deja ver solo lo propio. El administrador
 * la lee con el cliente de servicio. `null` si la base falla.
 */
export async function leerBitacora(
  supabase: SupabaseClient,
  userId: string,
  desde: string,
  hasta: string = desde,
): Promise<Actividad[] | null> {
  const { data, error } = await supabase
    .from("v_bitacora_actividades")
    .select(COLUMNAS)
    .eq("user_id", userId)
    .gte("mes", desde)
    .lte("mes", hasta)
    .range(0, 1999);
  if (error) {
    console.error("[bitacora]", error.message);
    return null;
  }
  return ((data ?? []) as Fila[]).map(aActividad);
}

/** Cuántas tareas tiene agendadas entre dos días (ambos incluidos). */
export async function contarTareasEntre(supabase: SupabaseClient, userId: string, desde: string, hasta: string): Promise<number | null> {
  const { count, error } = await supabase
    .from("gf_tareas")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("fecha", desde)
    .lte("fecha", hasta);
  if (error) {
    console.error("[bitacora] tareas de la semana:", error.message);
    return null;
  }
  return count ?? 0;
}
