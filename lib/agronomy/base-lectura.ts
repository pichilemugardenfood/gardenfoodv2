import type { SupabaseClient } from "@supabase/supabase-js";
import type { DatosBase, Viabilidad } from "./base-tipos";

const VEREDICTO: Record<string, Viabilidad> = { "SÍ": "si", SI: "si", RIESGO: "riesgo", NO: "no" };

/**
 * Lee de la base la viabilidad y las comunas en el formato de `DatosBase`.
 *
 * La usan el servidor (base-servidor.ts) y el generador de la copia de
 * respaldo (scripts/generar_base_agro.mts), así las dos dan exactamente lo
 * mismo. El orden es determinista para que la firma no cambie si los datos no
 * cambian. Lanza error si la lectura viene incompleta: mejor la copia de
 * respaldo que una matriz a medias.
 */
export async function leerBaseAgro(supabase: SupabaseClient): Promise<DatosBase> {
  const [esp, viab, com, reg] = await Promise.all([
    supabase.from("dim_especies").select("especie_id, alias_riego"),
    supabase.from("fact_viabilidad_zona").select("especie_id, zona_agro_id, viabilidad, razon").range(0, 9999),
    supabase.from("dim_comunas").select("comuna, region, zona_agro_id, lat, lng").range(0, 9999),
    supabase.from("dim_regiones").select("region, nombre_corto, macrozona_id").order("orden"),
  ]);
  const error = esp.error ?? viab.error ?? com.error ?? reg.error;
  if (error) throw new Error(`base agro: ${error.message}`);
  if (!esp.data?.length || !viab.data?.length || !com.data?.length || !reg.data?.length) throw new Error("base agro: lectura vacía");

  const clave = new Map(esp.data.map((e) => [e.especie_id as string, e.alias_riego as string]));
  const filas = viab.data
    .map((v) => {
      const k = clave.get(v.especie_id as string);
      const veredicto = VEREDICTO[String(v.viabilidad).toUpperCase()];
      if (!k || !veredicto) throw new Error(`base agro: viabilidad inválida ${v.especie_id}/${v.zona_agro_id}`);
      return { k, z: Number(v.zona_agro_id), v: veredicto, r: String(v.razon ?? "") };
    })
    .sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.z - b.z));
  const viabilidad: DatosBase["viabilidad"] = {};
  for (const f of filas) (viabilidad[f.k] ??= {})[f.z] = [f.v, f.r];

  const comunas = com.data
    .map((c): DatosBase["comunas"][number] => {
      if (c.zona_agro_id == null || c.lat == null || c.lng == null) throw new Error(`base agro: comuna incompleta ${c.comuna}`);
      return [String(c.comuna), String(c.region), Number(c.zona_agro_id), Number(c.lat), Number(c.lng)];
    })
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

  const regiones = reg.data.map((r): [string, string, string] => [String(r.region), String(r.nombre_corto), String(r.macrozona_id)]);

  return { viabilidad, comunas, regiones };
}
