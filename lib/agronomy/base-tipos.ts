/**
 * Datos agronómicos que la app cruza en cada pantalla: la matriz de viabilidad
 * especie × zona y el catálogo de comunas (región, zona y coordenadas).
 *
 * La fuente es la base (fact_viabilidad_zona, dim_comunas). Este formato es
 * compacto a propósito: viaja al navegador cuando la base cambia respecto de
 * la copia generada (ver base.ts).
 */
export type Viabilidad = "si" | "riesgo" | "no";

export interface DatosBase {
  /** clave de especie en la app (dim_especies.alias_riego) → zona → [veredicto, razón] */
  viabilidad: Record<string, Record<number, [Viabilidad, string]>>;
  /** [comuna, región, zona agroclimática, lat, lng], ordenadas por nombre */
  comunas: [string, string, number, number, number][];
}
