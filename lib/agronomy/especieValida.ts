import { z } from "zod";
import { ESPECIES } from "./index";

/**
 * Claves de especie que la app puede guardar: las del catálogo, que en la base
 * son `dim_especies.alias_riego` (la clave de la app). Las tablas de usuario
 * (árboles, cultivos, tareas, cosechas, aplicaciones) tienen una llave foránea
 * a esa columna, así que una especie fuera del catálogo la rechaza la base;
 * validar acá da un mensaje claro en vez de un error de base.
 */
const CLAVES = new Set(ESPECIES.map((e) => e.dbKey));

export function esEspecieDelCatalogo(clave: string): boolean {
  return CLAVES.has(clave);
}

export const especieDelCatalogo = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine(esEspecieDelCatalogo, { message: "Esa especie no está en el catálogo." });
