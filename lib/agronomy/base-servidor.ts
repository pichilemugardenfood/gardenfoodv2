import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { leerBaseAgro } from "./base-lectura";
import { leerContenido } from "./contenido-lectura";
import { leerFertilizacion } from "./fertilizacion-lectura";
import { FIRMA_FERTILIZACION_GENERADA, firmaFertilizacion, usarFertilizacion } from "./fertilizacion";
import type { DatosFertilizacion } from "./fertilizacion-tipos";
import { firmaDe, usarBaseAgro, type DatosBase } from "./base";
import { distintasDeLaCopia, usarContenido } from "./contenido";
import type { DatosContenido } from "./contenido-tipos";

/**
 * Datos de la base que la app cruza en cada pantalla, con caché de una hora
 * (o hasta revalidar la etiqueta "base-agro" tras editar la base):
 *  - viabilidad y comunas (base.ts)
 *  - fichas, fenología y consejos (contenido.ts)
 *  - guía de fertilización (fertilizacion.ts)
 *
 * Cliente sin cookies: dentro de `unstable_cache` no se pueden leer headers, y
 * las tablas tienen lectura pública.
 */
function cliente() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

const leerBase = unstable_cache(
  async (): Promise<{ datos: DatosBase; firma: string }> => {
    const datos = await leerBaseAgro(cliente());
    return { datos, firma: firmaDe(datos) };
  },
  // La versión va en la llave: si cambia la forma de DatosBase, se sube, y la
  // caché de datos (que sobrevive entre deploys) no entrega el formato viejo.
  ["base-agro-v3"],
  { revalidate: 3600, tags: ["base-agro"] },
);

const leerFichas = unstable_cache(
  async (): Promise<{ contenido: DatosContenido; distinto: DatosContenido }> => {
    const contenido = await leerContenido(cliente());
    return { contenido, distinto: distintasDeLaCopia(contenido) };
  },
  ["contenido-agro-v1"],
  { revalidate: 3600, tags: ["base-agro"] },
);

const leerGuia = unstable_cache(
  async (): Promise<{ datos: DatosFertilizacion; firma: string }> => {
    const datos = await leerFertilizacion(cliente());
    return { datos, firma: firmaFertilizacion(datos) };
  },
  ["fertilizacion-agro-v1"],
  { revalidate: 3600, tags: ["base-agro"] },
);

export interface BaseVigente {
  /** Viabilidad y comunas, solo si difieren de la copia generada. */
  base: { datos: DatosBase; firma: string } | null;
  /** Especies cuyo contenido difiere de la copia generada (vacío si ninguna). */
  contenido: DatosContenido;
  /** Guía de fertilización, solo si difiere de la copia generada. */
  fertilizacion: { datos: DatosFertilizacion; firma: string } | null;
}

/**
 * Deja vigentes en este proceso los datos de la base.
 *
 * Llamarla antes de usar las consultas síncronas (buscarComuna,
 * getZonaIdDeComuna, viabilidades, getFicha, getFenologia…) en páginas, server
 * actions y rutas. Si la base falla, sigue la copia generada: la app no se cae
 * por eso. Devuelve lo que el navegador necesita para quedar igual.
 */
export async function asegurarBaseAgro(): Promise<{ datos: DatosBase; firma: string } | null> {
  return (await cargar()).baseCompleta;
}

export async function baseParaNavegador(firmaGenerada: string): Promise<BaseVigente> {
  const r = await cargar();
  return {
    base: r.baseCompleta && r.baseCompleta.firma !== firmaGenerada ? r.baseCompleta : null,
    contenido: r.contenidoDistinto,
    fertilizacion: r.guia && r.guia.firma !== FIRMA_FERTILIZACION_GENERADA ? r.guia : null,
  };
}

async function cargar(): Promise<{
  baseCompleta: { datos: DatosBase; firma: string } | null;
  contenidoDistinto: DatosContenido;
  guia: { datos: DatosFertilizacion; firma: string } | null;
}> {
  const [base, fichas, fert] = await Promise.allSettled([leerBase(), leerFichas(), leerGuia()]);
  let baseCompleta = null;
  if (base.status === "fulfilled") {
    usarBaseAgro(base.value.datos, base.value.firma);
    baseCompleta = base.value;
  } else console.error("[base-agro] viabilidad y comunas: se usa la copia generada:", motivo(base.reason));
  let contenidoDistinto: DatosContenido = {};
  if (fichas.status === "fulfilled") {
    usarContenido(fichas.value.contenido, true);
    contenidoDistinto = fichas.value.distinto;
  } else console.error("[base-agro] fichas: se usa la copia generada:", motivo(fichas.reason));
  let guia = null;
  if (fert.status === "fulfilled") {
    usarFertilizacion(fert.value.datos, fert.value.firma);
    guia = fert.value;
  } else console.error("[base-agro] fertilización: se usa la copia generada:", motivo(fert.reason));
  return { baseCompleta, contenidoDistinto, guia };
}

const motivo = (e: unknown) => (e instanceof Error ? e.message : String(e));
