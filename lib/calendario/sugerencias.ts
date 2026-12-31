import type { Sugerencia } from "@/components/calendario/CalendarioView";
import { comunaDeUbicacion } from "@/lib/agronomy/aptitud";
import { buscarComuna } from "@/lib/agronomy/comunas";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { armarSugerencias } from "@/lib/calendario/armar-sugerencias";
import { gruposPlantados } from "@/lib/calendario/especies-plantadas";
import { getArboles, getHuertos, getPerfil } from "@/lib/huerto/data";
import type { SueloId, ZonaRiegoId } from "@/lib/riego";
import { getRiegoBase } from "@/lib/riego/actions";
import { createClient } from "@/lib/supabase/server";

/** Zona de riego de cada comuna (`dim_comunas.zona_riego_id`), solo las pedidas. */
async function zonasDeRiego(comunas: string[]): Promise<Map<string, ZonaRiegoId>> {
  const zonas = new Map<string, ZonaRiegoId>();
  if (comunas.length === 0) return zonas;
  const supabase = await createClient();
  const { data } = await supabase.from("dim_comunas").select("comuna, zona_riego_id").in("comuna", comunas);
  for (const fila of data ?? []) {
    if (fila.zona_riego_id) zonas.set(fila.comuna as string, fila.zona_riego_id as ZonaRiegoId);
  }
  return zonas;
}

/**
 * Tareas que tocan este mes para lo que el usuario tiene plantado, por huerto.
 *
 * Cruza, para cada grupo de árboles (huerto + especie):
 * - los árboles del mapa (`gf_arboles`): cuántos son, su copa, edad y riego;
 * - el lugar del huerto: su comuna da la zona de riego y la macrozona;
 * - la base agronómica: litros y frecuencia (`fact_riego_mes` y factores),
 *   etapa del mes en esa macrozona (fenología) y el calendario de nutrición
 *   y sanidad de la especie.
 *
 * El calendario de nutrición y sanidad es uno por especie para todo el país:
 * la base no lo separa por zona, así que esas dos no cambian con el lugar.
 *
 * `mes` es 1..12.
 */
export async function sugerenciasDelMes(userId: string, mes: number): Promise<Sugerencia[]> {
  await asegurarBaseAgro();
  const [arboles, huertos, perfil] = await Promise.all([getArboles(userId), getHuertos(userId), getPerfil(userId)]);
  const grupos = gruposPlantados(arboles, huertos);
  if (grupos.length === 0) return [];

  const centroDe = new Map(huertos.map((h) => [h.id, h.centro]));
  const comunaDe = (huertoId: string | null) => {
    const { comuna } = comunaDeUbicacion(huertoId ? centroDe.get(huertoId) : null, perfil?.comuna);
    return comuna ? (buscarComuna(comuna) ?? null) : null;
  };

  const comunas = [...new Set(grupos.map((g) => comunaDe(g.huertoId)?.comuna).filter((c): c is string => !!c))];
  const especies = [...new Set(grupos.map((g) => g.especie))];
  const [zonasRiego, bases] = await Promise.all([
    zonasDeRiego(comunas),
    Promise.all(especies.map(async (e) => [e, await getRiegoBase(e)] as const)).then((pares) => new Map(pares)),
  ]);

  return armarSugerencias({
    grupos,
    mes,
    suelo: (perfil?.tipoSuelo as SueloId | null) ?? null,
    comunaDe,
    zonasRiego,
    bases,
  });
}
