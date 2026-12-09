// Catálogo de comunas: sale de la base (dim_comunas) a través de base.ts.
// Acá quedan las búsquedas por nombre; la lista ya no se escribe a mano.

import { comunasCatalogo, regionesCatalogo, type ComunaEntry } from "./base";

export type { ComunaEntry } from "./base";

function normalizar(texto: string): string {
  return texto.trim().toLowerCase();
}

/**
 * Nombres antiguos → nombre oficial (INE/SUBDERE, el mismo de `dim_comunas`).
 * El catálogo usaba "Llay-Llay", "Til Til" y "Puerto Natales"; los perfiles o
 * huertos guardados con esos nombres siguen resolviendo su zona.
 */
const ALIAS_COMUNA: Record<string, string> = {
  "llay-llay": "Llaillay",
  "llay llay": "Llaillay",
  "til til": "Tiltil",
  "til-til": "Tiltil",
  "puerto natales": "Natales",
  "los angeles": "Los Ángeles",
};

/** Nombre oficial de una comuna escrita con un nombre antiguo; si no, la misma. */
export function nombreOficialComuna(comuna: string): string {
  return ALIAS_COMUNA[normalizar(comuna)] ?? comuna.trim();
}

// Índice por nombre, rehecho cuando cambian los datos (comunasCatalogo()
// devuelve otra lista si la base trajo algo distinto de la copia generada).
let indice: { lista: ComunaEntry[]; porNombre: Map<string, ComunaEntry> } | null = null;

function porNombre(): Map<string, ComunaEntry> {
  const lista = comunasCatalogo();
  if (indice?.lista !== lista) indice = { lista, porNombre: new Map(lista.map((c) => [normalizar(c.comuna), c])) };
  return indice.porNombre;
}

export function buscarComuna(comuna: string): ComunaEntry | null {
  return porNombre().get(normalizar(nombreOficialComuna(comuna))) ?? null;
}

/**
 * Zona agroclimática de una comuna, o `null` si no está en el catálogo.
 *
 * Devuelve `null` y no la zona neutra a propósito: quien llama necesita poder
 * distinguir «no tienes comuna» de «tu comuna es la zona 7». Eso lo hace
 * `resolverZonaDeComuna`, que le pone nombre al `esDefault`.
 */
export function getZonaIdDeComuna(comuna?: string | null): number | null {
  if (!comuna) return null;
  return buscarComuna(comuna)?.zonaId ?? null;
}

/**
 * Región y zona de una comuna, deducidas del catálogo. Reemplaza las copias
 * que guardaba `perfiles` (region, zona_agroclimatica), que se desalineaban:
 * había perfiles con zona "central" o "costera" en vez del número de zona.
 */
export function ubicacionDeComuna(
  comuna: string | null | undefined,
): { comuna: string; region: string; zonaId: number } | null {
  if (!comuna) return null;
  const c = buscarComuna(comuna);
  return c ? { comuna: c.comuna, region: c.region, zonaId: c.zonaId } : null;
}

/**
 * Clave para comparar regiones escritas de distinta forma: el catálogo del
 * código dice «Metropolitana» y «Araucanía»; la base, «Metropolitana de
 * Santiago» y «La Araucanía». Ambas dan la misma clave.
 */
export function claveRegion(region: string | null | undefined): string {
  return (region ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/^region\s+(de\s+|del\s+)?/, "")
    .replace(/^la\s+/, "")
    .replace(/\s+de\s+santiago$/, "")
    .replace(/^libertador\s+.*o'?higgins$/, "o'higgins")
    .replace(/^bio\s+bio$/, "biobio")
    .trim();
}

/** Posición de la región de norte a sur (dim_regiones.orden), para ordenar selectores (99 si no se reconoce). */
export function ordenRegion(region: string | null | undefined): number {
  const clave = claveRegion(region);
  const i = regionesCatalogo().findIndex((r) => claveRegion(r.region) === clave);
  return i < 0 ? 99 : i;
}

/** Nombre corto de la región («Metropolitana de Santiago» → «Metropolitana»); el mismo texto si no se reconoce. */
export function nombreCortoRegion(region: string): string {
  const clave = claveRegion(region);
  return regionesCatalogo().find((r) => claveRegion(r.region) === clave)?.corto ?? region;
}
