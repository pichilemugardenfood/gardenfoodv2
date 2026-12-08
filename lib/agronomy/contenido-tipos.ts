/**
 * Contenido editorial de cada especie que muestra la app: la ficha, la
 * fenología por macrozona y los consejos. La fuente es la base (ver
 * contenido-lectura.ts para las tablas y columnas).
 */
export interface RiegoEtapa { etapa: string; meses: string; freq: string; vol: string; senal: string; tip: string }
export interface FertMes { mes: string; fase: string; prod: string; dosis: string; donde: string; porque: string }
export interface SanFicha { nombre: string; sintoma: string; epoca: string; org: string; quim: string; fisiologia: string }
export interface PodaFicha { tipo: string; cuando: string; que: string; herr: string; porque: string; error: string }
export interface CalMes { mes: string; etapa: string; riego: string; nutr: string; san: string; alerta: string; fase?: string }
export interface CosechaFicha { [k: string]: string }

export interface FichaEspecie {
  /** Nombre científico (dim_especies.nombre_cientifico). */
  nc: string;
  /** Grupo para la distancia de plantación (especies_bc.grupo_plantacion). */
  gr: string;
  desc: Record<string, string>;
  riego: RiegoEtapa[];
  fert: FertMes[];
  san: SanFicha[];
  poda: PodaFicha[];
  cal: CalMes[];
  cos: CosechaFicha;
}

export interface FenologiaEntrada {
  brotacion: string;
  floracion: string;
  cuaja: string;
  cos_ini: string;
  cos_fin: string;
  notas: string;
}

export interface ContenidoEspecie {
  ficha: FichaEspecie;
  /** Macrozona (nombre corto) → fenología, o null si la especie no prospera ahí. */
  fenologia: Record<string, FenologiaEntrada | null>;
  consejos: string[];
}

/** clave de especie en la app (dim_especies.alias_riego) → contenido */
export type DatosContenido = Record<string, ContenidoEspecie>;

/** Campos de la descripción, en el orden en que se muestran, y su columna. */
export const CAMPOS_DESC: [string, "bc" | "bd20" | "zonas", string][] = [
  ["Requerimiento hídrico", "bc", "requerimiento_hidrico"],
  ["Suelo", "bc", "tipo_suelo"],
  ["pH del suelo", "bc", "ph"],
  ["Exposición solar", "bc", "exposicion_solar"],
  ["Época de plantación", "bc", "epoca_plantacion"],
  ["Distancia de plantación", "bc", "distancia_plantacion"],
  ["Nivel de mantenimiento", "bc", "nivel_mantenimiento"],
  ["Tiempo hasta producción", "bc", "tiempo_hasta_produccion"],
  ["Vida productiva", "bd20", "vida_productiva"],
  ["Compatibilidad en patio", "bc", "compatible_patio"],
  ["Compatibilidad en maceta", "bc", "compatible_maceta"],
  ["Horas de frío necesarias", "bc", "horas_frio"],
  ["Temperatura mínima", "bc", "temp_minima"],
  ["Temperatura máxima", "bc", "temp_maxima"],
  ["Polinización", "bd20", "polinizacion"],
  ["Variedades recomendadas", "bd20", "variedades"],
  ["Tamaño adulto", "bd20", "tamano_adulto"],
  // Se arma desde la matriz de viabilidad al leer la ficha (getFicha).
  ["Zonas recomendadas", "zonas", ""],
  ["Observaciones", "bc", "observaciones"],
];

/** Campos de cosecha y su columna en especies_bc. */
export const CAMPOS_COSECHA: [string, string][] = [
  ["Cuándo", "ficha_cosecha_cuando"],
  ["Cómo saber", "ficha_cosecha_senal"],
  ["Técnica", "ficha_cosecha_tecnica"],
  ["Postcosecha", "ficha_postcosecha"],
  ["Rendimiento esperado", "ficha_rendimiento"],
];

/** Macrozonas en el orden de la app: id en la base → nombre corto. */
export const MACROZONAS: [string, string][] = [
  ["NOR", "Norte"],
  ["VAL", "Valparaíso-Aconcagua"],
  ["RM", "Santiago-RM"],
  ["CSU", "Centro-Sur"],
  ["TRA", "Transición"],
  ["SUR", "Sur"],
];
