import "server-only";

import type { createClient } from "@/lib/supabase/server";
import {
  comunaDeUbicacion,
  evaluarEspecieEnUbicacion,
  mensajeEspecieNoApta,
  type PuntoGeo,
} from "@/lib/agronomy/aptitud";
import { parseTerrenoFeature, terrenoCentro } from "@/lib/huerto/terreno";
import { asegurarBaseAgro, asegurarComuna } from "@/lib/agronomy/base-servidor";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Centro del huerto con la comuna que el usuario fijó (si la fijó), para saber
 * en qué comuna y zona está. `null` si el huerto no es del usuario o no tiene
 * un polígono válido.
 */
export async function centroDeHuerto(
  supabase: Supabase,
  userId: string,
  huertoId: string,
): Promise<PuntoGeo | null> {
  const { data } = await supabase
    .from("gf_huertos")
    .select("terreno_geojson, comuna")
    .eq("id", huertoId)
    .eq("user_id", userId)
    .maybeSingle();
  const feature = parseTerrenoFeature(data?.terreno_geojson);
  if (!feature) return null;
  return { ...terrenoCentro(feature.geometry.coordinates), comuna: (data?.comuna as string | null) ?? null };
}

/**
 * Devuelve el mensaje de rechazo si la especie no es apta DONDE se planta, o
 * `null` si se puede. Lo usan todas las acciones que crean un árbol o cultivo
 * o cambian su especie o su huerto: la interfaz ya deshabilita las especies no
 * aptas, pero la regla vale aunque alguien llame la acción directo.
 *
 * Dónde se planta, en orden: el punto exacto (toque en el mapa), el centro del
 * huerto destino, y si no hay ninguno (cultivo sin huerto) la comuna del
 * perfil. Así un usuario con huertos en varias zonas no puede plantar en
 * Pichilemu algo que solo se da en la comuna de su perfil.
 */
export async function rechazoPorZona(
  supabase: Supabase,
  userId: string,
  especie: string,
  donde: { punto?: PuntoGeo | null; huertoId?: string | null } = {},
): Promise<string | null> {
  await asegurarBaseAgro();
  let punto = donde.punto ?? null;
  if (!punto && donde.huertoId) punto = await centroDeHuerto(supabase, userId, donde.huertoId);

  const { data } = await supabase
    .from("perfiles")
    .select("comuna")
    .eq("id", userId)
    .maybeSingle();
  const comunaPerfil = (data?.comuna as string | null | undefined) ?? null;

  // Las razones de la comuna, para que el rechazo diga por qué.
  await asegurarComuna(comunaDeUbicacion(punto, comunaPerfil).comuna);
  const aptitud = evaluarEspecieEnUbicacion(especie, punto, comunaPerfil);
  return aptitud.bloqueada ? mensajeEspecieNoApta(especie, aptitud.comuna, aptitud) : null;
}
