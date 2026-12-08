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
 * - "ninguna": la foto actual no muestra la fruta (lúcuma es un postre, mora
 *   un tallo sin fruto) → escenario vacío hasta tener la foto correcta.
 * Clasificado midiendo las esquinas de cada webp de /public/frutas.
 */
const FOTO_CAMPO = new Set([
  "avellano-europeo",
  "chirimoya",
  "frambuesa",
  "frutilla",
  "nispero-japones",
  "palto",
  "papayo-chileno",
]);
const SIN_FOTO = new Set(["lucuma", "mora"]);

export type TipoFoto = "recorte" | "campo" | "ninguna";

export function tipoFoto(imagen: string | null | undefined): TipoFoto {
  if (!imagen) return "ninguna";
  const base = imagen.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
  if (SIN_FOTO.has(base)) return "ninguna";
  return FOTO_CAMPO.has(base) ? "campo" : "recorte";
}
