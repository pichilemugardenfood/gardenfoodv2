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
 * Desde el 2026-12-22 todas son recortes transparentes del mismo estudio, así
 * que las dos listas están vacías; se conservan para una foto futura distinta.
 */
const FOTO_CAMPO = new Set<string>();
const SIN_FOTO = new Set<string>();

export type TipoFoto = "recorte" | "campo" | "ninguna";

/** «/frutas/chirimoya-v3.webp» → «chirimoya»: sin carpeta, extensión ni el sufijo de
    versión, que solo obliga a la caché a pedir la foto nueva. */
const baseDe = (imagen: string) => imagen.split("/").pop()?.replace(/\.\w+$/, "").replace(/-v\d+$/, "") ?? "";

/**
 * La misma foto sobre fondo claro, para la tarjeta al compartir el enlace: las
 * redes pintan de negro lo transparente.
 */
export function fotoParaRedes(imagen: string | null | undefined): string | undefined {
  return imagen ? `/frutas/og/${baseDe(imagen)}.jpg` : undefined;
}

export function tipoFoto(imagen: string | null | undefined): TipoFoto {
  if (!imagen) return "ninguna";
  const base = baseDe(imagen);
  if (SIN_FOTO.has(base)) return "ninguna";
  return FOTO_CAMPO.has(base) ? "campo" : "recorte";
}
