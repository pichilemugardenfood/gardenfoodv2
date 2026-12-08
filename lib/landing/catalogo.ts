import { ESPECIES, type Especie } from "@/lib/agronomy/especies";

/**
 * Orden único del catálogo (la "alineación" de sobres 01–30): por grupo, y
 * dentro del grupo en el orden curado. La portada, /explorar y la ficha usan
 * este mismo número, así nunca aparecen láminas con huecos.
 */
export const GRUPO_ORDEN = [
  "Carozo",
  "Pomácea",
  "Cítrico",
  "Baya",
  "Fruto seco",
  "Subtropical",
  "Otros",
] as const;

export const CATALOGO: Especie[] = [
  ...GRUPO_ORDEN.flatMap((g) => ESPECIES.filter((e) => e.grupo === g)),
  ...ESPECIES.filter((e) => !(GRUPO_ORDEN as readonly string[]).includes(e.grupo)),
];

const NUMERO = new Map(CATALOGO.map((e, i) => [e.slug, i + 1]));

export function numeroDe(slug: string): number {
  return NUMERO.get(slug) ?? 0;
}

/**
 * Cómo se monta cada foto en el escenario gris:
 * - "recorte": fruta aislada sobre blanco o transparente → centrada con aire.
 * - "campo": foto con fondo (árbol, mata) → a sangre completa, object-cover.
 * - "ninguna": la foto no muestra la fruta → escenario vacío con una hoja.
 * Clasificado midiendo las esquinas de cada webp de /public/frutas.
 */
const FOTO_CAMPO = new Set([
  "caqui",
  "chirimoya",
  "granado",
  "higuera",
  "lucuma",
  "nectarino",
  "olivo",
  "papayo-chileno",
  "peral",
]);
// Vacío desde que se reemplazaron las fotos (2026-12-08). Se conserva para
// cuando una foto nueva no muestre la fruta.
const SIN_FOTO = new Set<string>();

export type TipoFoto = "recorte" | "campo" | "ninguna";

export function tipoFoto(imagen: string | null | undefined): TipoFoto {
  if (!imagen) return "ninguna";
  // "chirimoya-v2.webp" → "chirimoya": el sufijo de versión fuerza a la
  // caché de imágenes a pedir la foto nueva y no cambia el tipo.
  const base = imagen.split("/").pop()?.replace(/\.\w+$/, "").replace(/-v\d+$/, "") ?? "";
  if (SIN_FOTO.has(base)) return "ninguna";
  return FOTO_CAMPO.has(base) ? "campo" : "recorte";
}
