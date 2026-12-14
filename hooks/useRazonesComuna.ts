"use client";

import { useEffect, useSyncExternalStore } from "react";

import { almacenRazones, comunaTieneAptitud, fijarRazonesDeComuna, razonesCargadas } from "@/lib/agronomy/aptitud-comuna";
import { leerRazonesDeComuna } from "@/lib/agronomy/aptitud-comuna-lectura";
import { buscarComuna } from "@/lib/agronomy/comunas";
import { createClient } from "@/lib/supabase/client";

const enCurso = new Map<string, Promise<void>>();

/**
 * Trae de la base el porqué de cada veredicto en una comuna («le faltan
 * horas frío: tu zona junta ~487 h y necesita 700+»). El veredicto ya está en
 * la app; esto solo agrega el texto, una vez por comuna.
 *
 * Devuelve un número que cambia cuando llegan razones: sirve de dependencia
 * para volver a evaluar con `evaluarEspecieEnZona`.
 */
export function useRazonesComuna(comuna: string | null | undefined): number {
  const version = useSyncExternalStore(almacenRazones.suscribir, almacenRazones.version, () => 0);
  const oficial = comuna?.trim() ? (buscarComuna(comuna)?.comuna ?? null) : null;

  useEffect(() => {
    if (!oficial || !comunaTieneAptitud(oficial) || razonesCargadas(oficial) || enCurso.has(oficial)) return;
    const pedido = leerRazonesDeComuna(createClient(), oficial)
      .then((r) => fijarRazonesDeComuna(oficial, r))
      // Sin razones la app sigue: el veredicto no depende de esta lectura.
      .catch(() => undefined)
      .finally(() => enCurso.delete(oficial));
    enCurso.set(oficial, pedido);
  }, [oficial]);

  return version;
}
