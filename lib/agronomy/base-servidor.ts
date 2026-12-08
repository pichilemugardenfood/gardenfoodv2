import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { leerBaseAgro } from "./base-lectura";
import { firmaDe, usarBaseAgro, type DatosBase } from "./base";

/**
 * Viabilidad y comunas leídas de la base, con caché de una hora (o hasta
 * revalidar la etiqueta "base-agro" tras editar la base).
 *
 * Cliente sin cookies: dentro de `unstable_cache` no se pueden leer headers, y
 * las tablas tienen lectura pública.
 */
const leer = unstable_cache(
  async (): Promise<{ datos: DatosBase; firma: string }> => {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const datos = await leerBaseAgro(supabase);
    return { datos, firma: firmaDe(datos) };
  },
  ["base-agro-v1"],
  { revalidate: 3600, tags: ["base-agro"] },
);

/**
 * Deja vigentes en este proceso los datos de la base y los devuelve.
 *
 * Llamarla antes de usar las consultas síncronas (buscarComuna,
 * getZonaIdDeComuna, viabilidades, evaluarEspecieEnZona…) en páginas, server
 * actions y rutas. Si la base falla, sigue la copia generada y devuelve null:
 * la app no se cae por eso.
 */
export async function asegurarBaseAgro(): Promise<{ datos: DatosBase; firma: string } | null> {
  try {
    const r = await leer();
    usarBaseAgro(r.datos, r.firma);
    return r;
  } catch (e) {
    console.error("[base-agro] se usa la copia generada:", e instanceof Error ? e.message : e);
    return null;
  }
}
