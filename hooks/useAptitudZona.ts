"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  comunaDeUbicacion,
  evaluarEspecieEnUbicacion,
  evaluarEspecieEnZona,
  type AptitudEspecie,
  type PuntoGeo,
} from "@/lib/agronomy/aptitud";
import { createClient } from "@/lib/supabase/client";
import { useRazonesComuna } from "@/hooks/useRazonesComuna";

/**
 * Comuna del perfil para decidir qué especies se pueden plantar.
 *
 * La leen varios componentes del lienzo a la vez (selector, diálogo de edición,
 * avisos del mapa), así que la consulta se comparte: una promesa por ventana de
 * 30 s en vez de una por componente. Pasado ese tiempo se relee, por si el
 * usuario cambió su comuna en otra pestaña.
 */
const TTL_MS = 30_000;
let cache: { promesa: Promise<string | null>; en: number } | null = null;

function leerComuna(): Promise<string | null> {
  if (cache && Date.now() - cache.en < TTL_MS) return cache.promesa;
  const promesa = (async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: fila } = await supabase
      .from("perfiles")
      .select("comuna")
      .eq("id", data.user.id)
      .maybeSingle();
    return (fila?.comuna as string | null | undefined) ?? null;
  })().catch(() => null);
  cache = { promesa, en: Date.now() };
  return promesa;
}

export interface AptitudZona {
  /** Comuna contra la que se evalúa: la del huerto si hay punto, si no la del perfil. */
  comuna: string | null;
  /** `huerto` cuando la comuna salió de la ubicación del huerto. */
  origen: "huerto" | "perfil";
  cargando: boolean;
  aptitud: (dbKey: string) => AptitudEspecie;
  /** Aptitud en un punto exacto (p. ej. donde se tocó el mapa). */
  aptitudEn: (dbKey: string, punto: PuntoGeo | null | undefined) => AptitudEspecie;
}

/**
 * `punto`: el centro del huerto activo. Un usuario puede tener huertos en
 * varias zonas; lo que se puede plantar depende de dónde está cada uno, no
 * de la comuna del perfil.
 */
export function useAptitudZona(punto?: PuntoGeo | null): AptitudZona {
  const [comuna, setComuna] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    void leerComuna().then((c) => {
      if (!activo) return;
      setComuna(c);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  const lat = punto?.lat;
  const lng = punto?.lng;
  // La comuna que el usuario fijó para el huerto manda sobre el centroide.
  const comunaFijada = punto?.comuna ?? null;
  const ubicacion = useMemo(
    () => comunaDeUbicacion(lat != null && lng != null ? { lat, lng, comuna: comunaFijada } : null, comuna),
    [lat, lng, comunaFijada, comuna],
  );
  // Las razones de la comuna llegan después; `razones` cambia cuando llegan
  // y rehace las funciones para que la interfaz muestre el porqué.
  const razones = useRazonesComuna(ubicacion.comuna);
  const aptitud = useCallback(
    (dbKey: string) => evaluarEspecieEnZona(dbKey, ubicacion.comuna),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ubicacion.comuna, razones],
  );
  const aptitudEn = useCallback(
    (dbKey: string, p: PuntoGeo | null | undefined) =>
      p
        ? evaluarEspecieEnUbicacion(dbKey, { ...p, comuna: p.comuna ?? comunaFijada }, comuna)
        : evaluarEspecieEnZona(dbKey, ubicacion.comuna),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [comuna, comunaFijada, ubicacion.comuna, razones],
  );
  return { comuna: ubicacion.comuna, origen: ubicacion.origen, cargando, aptitud, aptitudEn };
}
