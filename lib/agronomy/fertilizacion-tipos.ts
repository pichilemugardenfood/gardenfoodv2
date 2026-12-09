/**
 * Guía de fertilización casera tal como la usa la app.
 *
 * Fuente: la base (fact_fert_programa, fact_fenologia, cat_fert_casero,
 * dim_edad_nutricion, dim_macrozonas, dim_especies). Trazada a INIA (Hirzel y
 * Hepp, Boletín INIA N° 426, cuadros 3.5–3.8; INIA 2013 olivo; INIA 2014,
 * Libros INIA N° 31). Las dosis son para PLANTA ADULTA.
 */

export interface DetallePrograma {
  nutriente: string;
  producto: string | null;
  gramos_cada_vez: number | null;
  veces: number;
  gramos_periodo: number | null;
}

export interface ProgramaFertilizacion {
  /** dbKey de la especie (dim_especies.alias_riego) */
  especie: string;
  /** nombre de la macrozona (dim_macrozonas.macrozona) */
  region_guia: string;
  metodo: "suelo" | "goteo";
  /** 0, 1 o 2: despierta, engorda, se recupera */
  orden: number;
  momento: string;
  meses: string;
  veces: number;
  cada_dias: number;
  detalle: DetallePrograma[];
}

export interface FenologiaFertilizacion {
  especie: string;
  region_guia: string;
  se_cultiva: boolean | null;
  brota: string | null;
  florece: string | null;
  cosecha: string | null;
  m_despierta: string | null;
  m_engorda: string | null;
  m_recupera: string | null;
  veces_suelo: number | null;
  veces_goteo: number | null;
  nota: string | null;
}

export interface Fertilizante {
  producto: string;
  etiqueta: string | null;
  n_pct: number | null;
  p_pct: number | null;
  k_pct: number | null;
  ca_pct: number | null;
  mg_pct: number | null;
  gramos_cucharada: number | null;
  se_reparte: string | null;
  consejo: string | null;
}

export type RangoEdad = "recien" | "formacion" | "adulto";

/** Rango de edad de la guía → dim_edad_nutricion.edad_nutricion_id */
export const EDAD_NUTRICION_ID: Record<RangoEdad, string> = { recien: "PLA", formacion: "FOR", adulto: "ADU" };

export interface FertilizacionEspecie {
  /** Cosecha típica de un árbol adulto, en kg (dim_especies.rendimiento_ref_kg_pl) */
  cosecha: number | null;
  /** Una fila por macrozona, en el orden de dim_macrozonas */
  fenologia: FenologiaFertilizacion[];
  /** Por macrozona, método y momento */
  programas: ProgramaFertilizacion[];
}

export interface DatosFertilizacion {
  /** [macrozona_id, nombre], de norte a sur */
  macrozonas: [string, string][];
  factoresEdad: Record<RangoEdad, number>;
  /** Ordenados por producto */
  fertilizantes: Fertilizante[];
  /** dbKey → datos de la especie (solo las que tienen programa) */
  especies: Record<string, FertilizacionEspecie>;
}
