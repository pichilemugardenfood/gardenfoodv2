import type { Viabilidad } from "./base-tipos";

/**
 * Veredicto de cada especie en cada comuna (fact_aptitud_comuna), compacto:
 * por comuna, una letra por especie (s = sí, r = riesgo, n = no) en el orden
 * de `especies`. Son 10 mil veredictos; así pesan 15 KB.
 *
 * Las razones no van acá: se leen de la base para la comuna que se está
 * mirando (ver aptitud-comuna.ts).
 */
export interface DatosAptitud {
  /** Claves de especie de la app (dim_especies.alias_riego), ordenadas. */
  especies: string[];
  /** [comuna, veredictos], ordenadas por nombre. */
  comunas: [string, string][];
}

export const LETRA_DE: Record<Viabilidad, string> = { si: "s", riesgo: "r", no: "n" };
export const VEREDICTO_DE: Record<string, Viabilidad> = { s: "si", r: "riesgo", n: "no" };

/** Clima medido de una comuna (fact_clima_comuna). */
export interface ClimaComuna {
  horasFrio: number;
  unidadesFrio: number;
  gradosDia: number;
  tmaxEnero: number;
  tminJulio: number;
  heladasAno: number;
  heladasPrimavera: number;
  tminTipica: number;
  tminPeor10: number;
  diasSobre30: number;
  altitud: number;
  influenciaMar: number;
  notaPrecision: string | null;
}
