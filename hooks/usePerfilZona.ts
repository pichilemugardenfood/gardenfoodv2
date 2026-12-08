"use client";

import { useEffect, useMemo, useState } from "react";

import { resolverZonaDeComuna } from "@/lib/agronomy";
import { indicePorComuna, normalizar, type ComunaCatalogo } from "@/lib/agronomy/catalogo";
import { comunaDeHuerto } from "@/lib/agronomy/aptitud";
import { nombreOficialComuna } from "@/lib/agronomy/comunas";
import { parseTerrenoFeature, terrenoCentro } from "@/lib/huerto/terreno";
import type { SueloId, ZonaRiegoId } from "@/lib/riego/datos";
import { createClient } from "@/lib/supabase/client";

/** Un huerto del usuario con la comuna donde está dibujado. */
export interface HuertoUbicado {
  id: string;
  nombre: string;
  comuna: string;
}

/**
 * Zona agroclimática y de riego de una comuna cualquiera (la del perfil o la
 * de un huerto), con el mismo criterio para las dos.
 */
export function zonaDeComuna(
  comuna: string | null,
  indice: Map<string, ComunaCatalogo>,
): { zonaId: number; zonaRiegoId: ZonaRiegoId; esDefault: boolean; comuna: string | null } {
  const deCatalogo = comuna ? indice.get(normalizar(nombreOficialComuna(comuna))) : undefined;
  return {
    ...resolverZonaDeComuna(comuna),
    zonaRiegoId: (deCatalogo?.zonaRiegoId as ZonaRiegoId) ?? "C1",
  };
}

/**
 * Comuna y suelo del perfil, resueltos UNA vez para toda la ficha de especie.
 *
 * Va en `hooks/` y no en `lib/huerto/data.ts` porque ese módulo es server-only
 * (usa el cliente de servidor de Supabase) y esto corre en el navegador.
 *
 * Antes de este hook la ficha leía el perfil en tres lugares: un `useEffect`
 * acá mismo, otro dentro de `TabFenologia`, y un `useState` inicializado con el
 * valor recibido en `NutricionGuia` — que congela lo que le llegó en el
 * montaje, antes de que la query llegara. Con una sola lectura y props hacia
 * abajo, las tres quedan mirando lo mismo.
 */

export interface PerfilZona {
  /** Zona agroclimática, con fallback a la zona neutra si no hay comuna. */
  zonaId: number;
  /**
   * Zona de riego de la comuna, tal como la guarda `dim_comunas`.
   *
   * Antes venía de `zonaRiegoDeZonaId()`, que traducía el número de zona con
   * `if` anidados y por eso estimaba mal en las comunas de borde: dentro de
   * una misma zona hay comunas con clima de riego distinto. Ver
   * `tests/zona-riego-catalogo.test.ts`.
   */
  zonaRiegoId: ZonaRiegoId;
  /** Tipo de suelo del perfil, o null si no lo tiene definido. */
  sueloId: SueloId | null;
  comuna: string | null;
  /** `true` mientras no se ha resuelto la consulta todavía. */
  cargando: boolean;
  /**
   * `true` cuando la zona no salió de la comuna del usuario. Permite decir
   * «no tienes comuna configurada» en vez de mostrar datos de la zona neutra
   * como si fueran de esa persona.
   */
  esDefault: boolean;
  /** Hay usuario con sesión: solo entonces se puede guardar el suelo. */
  conSesion: boolean;
  /**
   * Huertos del usuario con su comuna. Quien tiene huertos en zonas distintas
   * necesita ver la ficha evaluada en cada una, no solo en la del perfil.
   */
  huertos: HuertoUbicado[];
}

const SUELO_VALIDOS: readonly string[] = ["G", "MG", "M", "F"];

/** El perfil guarda el tipo de suelo como string suelto en la DB. */
export function sueloDesdeValor(valor: string | null | undefined): SueloId | null {
  if (!valor) return null;
  return SUELO_VALIDOS.includes(valor) ? (valor as SueloId) : null;
}

/** Zona neutra mientras la consulta no ha resuelto, para no romper el render. */
const INICIAL: PerfilZona = {
  zonaId: resolverZonaDeComuna(null).zonaId,
  zonaRiegoId: "C1",
  sueloId: null,
  comuna: null,
  cargando: true,
  esDefault: true,
  conSesion: false,
  huertos: [],
};

/**
 * `comunas` lo carga el servidor (`getComunas()`) y llega por props: son 346
 * filas con lectura pública, pero bajarlas desde el navegador en cada ficha es
 * un roundtrip y ~40 KB de payload que el servidor ya tenía.
 */
export function usePerfilZona(comunas: ComunaCatalogo[]): PerfilZona {
  const [estado, setEstado] = useState<PerfilZona>(INICIAL);
  const indice = useMemo(() => indicePorComuna(comunas), [comunas]);

  useEffect(() => {
    let active = true;
    const cargar = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user || !active) {
        // Sin sesión no hay perfil que leer. La ficha es pública, así que esto
        // es el caso normal de un visitante, no un error.
        if (active) setEstado({ ...INICIAL, cargando: false });
        return;
      }
      const [{ data: fila }, { data: filasHuertos }] = await Promise.all([
        supabase.from("perfiles").select("comuna, tipo_suelo").eq("id", data.user.id).maybeSingle(),
        supabase
          .from("gf_huertos")
          .select("id, nombre, terreno_geojson, comuna")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: true }),
      ]);
      if (!active) return;
      const comuna = (fila?.comuna as string | null) ?? null;
      const huertos: HuertoUbicado[] = [];
      for (const h of (filasHuertos ?? []) as Array<Record<string, unknown>>) {
        const feature = parseTerrenoFeature(h.terreno_geojson);
        const comunaHuerto = feature
          ? comunaDeHuerto({ ...terrenoCentro(feature.geometry.coordinates), comuna: (h.comuna as string | null) ?? null })
          : null;
        if (comunaHuerto) huertos.push({ id: h.id as string, nombre: (h.nombre as string) ?? "Mi huerto", comuna: comunaHuerto });
      }
      setEstado({
        ...zonaDeComuna(comuna, indice),
        sueloId: sueloDesdeValor(fila?.tipo_suelo as string | null),
        cargando: false,
        conSesion: true,
        huertos,
      });
    };

    void cargar();

    // Se relee al volver a la pestaña o a la ventana: si el usuario cambió su
    // comuna o su suelo en /perfil y regresa con "atrás", el componente sigue
    // montado y el dato viejo quedaría pegado.
    const alVolverVisible = () => {
      if (document.visibilityState === "visible") void cargar();
    };
    window.addEventListener("focus", cargar);
    document.addEventListener("visibilitychange", alVolverVisible);
    return () => {
      active = false;
      window.removeEventListener("focus", cargar);
      document.removeEventListener("visibilitychange", alVolverVisible);
    };
  }, [indice]);

  return estado;
}