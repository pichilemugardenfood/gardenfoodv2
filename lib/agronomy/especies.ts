/**
 * Las 30 especies, con los datos agronómicos de la base y el contenido
 * editorial del código.
 *
 * ANTES ERA UN ARRAY DE 565 LÍNEAS
 * --------------------------------
 *
 * Vivía entero en este archivo, autogenerado por el legacy. Ahora se compone de
 * dos partes:
 *
 *   `especies.generado.ts`  lo produce `pnpm datos:generar` desde
 *                           `dim_especies`, `especies_bc` y
 *                           `especies_ficha_bd20`: id, nombre, grupo,
 *                           dificultad, categoría y clima.
 *
 *   `especies.editorial.ts`  `imagen` y `descripcion`. No estan en ninguna de
 *                           las 47 hojas del Excel, asi que no hay de donde
 *                           sacarlos.
 *
 * Lo que se perdio: el bloque `ficha` (riego, suelo, cosecha, plagas, cuidados).
 * Nadie lo leia — `.ficha` no aparecia en ningun archivo fuera de este — y su
 * contenido vive ahora en `fact_ficha_riego`, `fact_sanidad` y
 * `fact_labores_mes`. Queda volcado en `data/especies_ficha_legacy.csv` por si
 * acaso.
 *
 * POR QUÉ SE GENERA Y NO SE LEE DE LA BASE EN RUNTIME
 * ---------------------------------------------------
 *
 * Se probó la otra vía: hacer `getEspecies()` async y pasar por props, como se
 * hizo con las zonas. No funciona acá sin tocar 14 archivos, y uno de ellos hace
 * `useState(ESPECIES[0].dbKey)`, que no se puede await. El modo de fallo de eso
 * es un selector de especie vacío en producción, no un error de tipos.
 *
 * Generar deja los 14 consumidores intactos y la base igual de autoritativa:
 * se regenera cuando cambia la base, y el CI (`pnpm datos:comprobar`) falla si
 * el archivo quedó distinto de la base.
 */
import { ESPECIES_GENERADAS } from "./especies.generado";
import { EDITORIAL } from "./especies.editorial";

export type Dificultad = "Fácil" | "Moderado" | "Avanzado" | "Difícil" | "Alto";

export type GrupoFruta =
  | "Carozo" | "Pomácea" | "Cítrico" | "Baya" | "Fruto seco" | "Subtropical" | "Otros";

export interface Especie {
  id: number;
  slug: string;
  dbKey: string;
  nombre: string;
  imagen: string;
  descripcion: string;
  clima: string;
  dificultad: Dificultad;
  grupo: string;
}

const txt = (v: string | null | undefined) => (v == null ? "" : String(v).trim());

/**
 * Slugs de URL distintos del especie_id de la base. Están en enlaces y en el
 * sitemap (/especies/<slug>), así que se respetan; el resto usa el id tal cual.
 */
const SLUG_DE_ID: Record<string, string> = {
  avellano: "avellano-europeo",
  nispero: "nispero-japones",
  papayo_chileno: "papayo-chileno",
};

export const ESPECIES: Especie[] = ESPECIES_GENERADAS.map((e) => {
  const slug = SLUG_DE_ID[e.especie_id] ?? txt(e.especie_id);
  const ed = EDITORIAL[slug];
  return {
    // El id no existe en la base: `especie_id` es texto. Se conserva la
    // posición curada del array original, que vive en el overlay.
    id: ed?.orden ?? 0,
    slug,
    dbKey: txt(ed?.dbKey ?? e.especie),
    nombre: txt(ed?.nombre ?? e.especie),
    imagen: txt(ed?.imagen),
    descripcion: txt(ed?.descripcion),
    // El editorial pisa al de la base a propósito: `clima_ideal` viene vacío
    // para 10 especies y el texto del código es el único que hay. Cuando se
    // llene la hoja, la entrada del overlay pasa a `clima: null` y empieza a
    // mandar la base.
    clima: ed?.clima ?? txt(e.clima_ideal),
    // La escala del código tiene 5 valores y la del Excel es texto libre con
    // "Media", "Muy fácil" y "Fácil-Media", que no entran en `Dificultad`.
    // El detalle está en el bloque de EDITORIAL.
    dificultad: txt(ed?.dificultad ?? e.dificultad) as Dificultad,
    grupo: txt(ed?.grupo ?? e.grupo ?? e.categoria),
  };
}).sort((a, b) => a.id - b.id);
