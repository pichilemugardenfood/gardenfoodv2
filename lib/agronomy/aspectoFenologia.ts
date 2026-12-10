/**
 * Cómo se DIBUJA cada especie en la línea de vida: la forma y el color de su
 * flor y de su fruto. Es presentación, igual que `imagen` en
 * `especies.editorial.ts`: no hay dato agronómico acá, y por eso no vive en la
 * base. La llave es el `slug` de la especie.
 *
 * Antes había un solo dibujo (flor rosada de cinco pétalos y un durazno) para
 * las 30 especies: el limonero «maduraba» un durazno. `tests/aspecto-fenologia.test.ts`
 * exige una entrada por cada especie del catálogo, para que no vuelva a pasar
 * al agregar una especie.
 */

export type FormaFlor =
  /** Flor abierta de pétalos separados (rosáceas, cítricos, kiwi, chirimoyo). */
  | "petalos"
  /** Campanita colgante (arándano, caqui). */
  | "campana"
  /** Muchas flores diminutas en racimo (olivo, palto, vid, lúcumo). */
  | "racimo"
  /** Amento colgante (nogal, avellano). */
  | "amento"
  /** Flor en tubo o trompeta (granado, papayo). */
  | "tubo"
  /** La flor no se ve: va dentro del higo. */
  | "oculta";

export type FormaFruto =
  | "redonda"
  | "achatada"
  | "pera"
  | "higo"
  | "ovalada"
  | "limon"
  | "cerezas"
  | "racimo"
  | "bayas"
  | "agregado"
  | "frutilla"
  | "nuez"
  | "escamosa"
  | "granada"
  | "caqui"
  | "aceitunas";

export interface AspectoFlor {
  forma: FormaFlor;
  /** Solo para `petalos`. */
  petalos?: number;
  color: string;
  borde: string;
  centro?: string;
}

export interface AspectoFruto {
  forma: FormaFruto;
  /** Color del fruto maduro. En `nuez`, el de la cáscara dura. */
  piel: string;
  /** Segundo color del fruto maduro (chapa, rubor). */
  rubor?: string;
  /** Color antes de madurar; por defecto, verde. En `nuez`, el pelón. */
  inmaduro?: string;
}

export interface AspectoEspecie {
  flor: AspectoFlor;
  fruto: AspectoFruto;
}

const AMARILLO = "#f2c14e";
const blanca = (petalos = 5, centro = AMARILLO): AspectoFlor => ({ forma: "petalos", petalos, color: "#ffffff", borde: "#b9c2ae", centro });
const rosada = (color: string, borde: string, centro = AMARILLO): AspectoFlor => ({ forma: "petalos", petalos: 5, color, borde, centro });

export const ASPECTO_FENOLOGIA: Record<string, AspectoEspecie> = {
  // Carozos
  duraznero: { flor: rosada("#f7b6d2", "#d94f8c"), fruto: { forma: "redonda", piel: "#f4a63a", rubor: "#e8618c" } },
  nectarino: { flor: rosada("#f7b6d2", "#d94f8c"), fruto: { forma: "redonda", piel: "#e2483a", rubor: "#f2b23a" } },
  ciruelo: { flor: blanca(), fruto: { forma: "ovalada", piel: "#6b3a7a", rubor: "#8e55a0" } },
  cerezo: { flor: blanca(), fruto: { forma: "cerezas", piel: "#c2183a" } },
  damasco: { flor: rosada("#fde7ee", "#e3a0b8"), fruto: { forma: "redonda", piel: "#f5a742", rubor: "#ec7b3a" } },
  almendro: { flor: rosada("#fdeef3", "#e8a3bd", "#d9507a"), fruto: { forma: "nuez", piel: "#d9b07a", inmaduro: "#a9b97c" } },
  // Pomáceas
  manzano: { flor: rosada("#fdeaf0", "#e79ab5"), fruto: { forma: "redonda", piel: "#d8343a", rubor: "#f0c23a" } },
  peral: { flor: blanca(5, "#c2577a"), fruto: { forma: "pera", piel: "#c9d24a", rubor: "#e0a04a" } },
  membrillo: { flor: rosada("#fde7ee", "#e3a0b8"), fruto: { forma: "pera", piel: "#f0cf3a" } },
  "nispero-japones": { flor: blanca(), fruto: { forma: "ovalada", piel: "#f2a03a" } },
  // Cítricos
  limonero: { flor: blanca(), fruto: { forma: "limon", piel: "#f4d93a", inmaduro: "#7fae3a" } },
  naranjo: { flor: blanca(), fruto: { forma: "redonda", piel: "#f58a1f", inmaduro: "#6f9f3a" } },
  mandarino: { flor: blanca(), fruto: { forma: "achatada", piel: "#f5761a", inmaduro: "#6f9f3a" } },
  pomelo: { flor: blanca(), fruto: { forma: "redonda", piel: "#f6d55c", rubor: "#f2a08a", inmaduro: "#7fae3a" } },
  // Frutos secos
  nogal: { flor: { forma: "amento", color: "#b5c45a", borde: "#7f8f3a" }, fruto: { forma: "nuez", piel: "#c9a06a", inmaduro: "#7fae4a" } },
  "avellano-europeo": { flor: { forma: "amento", color: "#dcc85a", borde: "#a3923a" }, fruto: { forma: "nuez", piel: "#b5793a", inmaduro: "#8fb84f" } },
  // Otros
  higuera: { flor: { forma: "oculta", color: "#8fb84f", borde: "#5f8f2f" }, fruto: { forma: "higo", piel: "#6a3d6e", rubor: "#8a5590" } },
  granado: { flor: { forma: "tubo", color: "#ee5a33", borde: "#b83a1c", centro: AMARILLO }, fruto: { forma: "granada", piel: "#c9302c", rubor: "#e0603a" } },
  caqui: { flor: { forma: "campana", color: "#f6e7a8", borde: "#c9b060" }, fruto: { forma: "caqui", piel: "#f2711c" } },
  vid: { flor: { forma: "racimo", color: "#c5d86a", borde: "#8fa63a" }, fruto: { forma: "racimo", piel: "#6b3a8a" } },
  olivo: { flor: { forma: "racimo", color: "#fbf6d8", borde: "#c9c08a" }, fruto: { forma: "aceitunas", piel: "#4d3552", inmaduro: "#8aa83a" } },
  kiwi: { flor: { forma: "petalos", petalos: 6, color: "#fbf3d0", borde: "#d8c070", centro: "#e0b030" }, fruto: { forma: "ovalada", piel: "#8a6a3a", inmaduro: "#9a8850" } },
  // Berries
  arandano: { flor: { forma: "campana", color: "#ffffff", borde: "#e0b8c8" }, fruto: { forma: "bayas", piel: "#3f5fa8", inmaduro: "#a9cf8a" } },
  frutilla: { flor: blanca(), fruto: { forma: "frutilla", piel: "#e0263a", inmaduro: "#dfe8b0" } },
  frambuesa: { flor: blanca(), fruto: { forma: "agregado", piel: "#d6336c", inmaduro: "#b9d07a" } },
  mora: { flor: rosada("#fdeef3", "#e8a3bd"), fruto: { forma: "agregado", piel: "#3a2452", inmaduro: "#c2183a" } },
  // Subtropicales
  chirimoya: { flor: { forma: "petalos", petalos: 3, color: "#dcdc98", borde: "#9aa850", centro: "#7a5a3a" }, fruto: { forma: "escamosa", piel: "#8fb86a", inmaduro: "#a5cf6b" } },
  lucuma: { flor: { forma: "racimo", color: "#d2dc92", borde: "#9aa850" }, fruto: { forma: "redonda", piel: "#9aa83a", rubor: "#d9a83a" } },
  "papayo-chileno": { flor: { forma: "tubo", color: "#f4e68e", borde: "#c2ae4a" }, fruto: { forma: "ovalada", piel: "#f2c83a" } },
  palto: { flor: { forma: "racimo", color: "#d8e07e", borde: "#9aa63a" }, fruto: { forma: "pera", piel: "#4a5c30", rubor: "#394a26", inmaduro: "#6f9a3a" } },
};

/** El dibujo de siempre, para una especie que aún no tiene el suyo. */
export const ASPECTO_GENERICO: AspectoEspecie = ASPECTO_FENOLOGIA.duraznero;

export function aspectoFenologia(slug: string | null | undefined): AspectoEspecie {
  return (slug && ASPECTO_FENOLOGIA[slug]) || ASPECTO_GENERICO;
}
