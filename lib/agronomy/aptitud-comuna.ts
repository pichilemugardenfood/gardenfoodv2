import { APTITUD_GENERADA } from "./aptitud-comuna.generado";
import { VEREDICTO_DE, type DatosAptitud } from "./aptitud-comuna-tipos";
import type { Viabilidad } from "./base-tipos";
import { vigente } from "./vigente";

/**
 * Veredicto de una especie en una comuna, calculado con el clima de esa
 * comuna (grados día, horas frío, heladas). Manda sobre la matriz por zona,
 * que solo queda para las comunas sin dato.
 *
 * Arranca con la copia generada y pasa a lo que haya en la base igual que
 * base.ts: en el servidor con `asegurarBaseAgro()`, en el navegador con
 * `<BaseAgro>` cuando la base difiere de la copia.
 */
export function firmaAptitud(d: DatosAptitud): string {
  const s = JSON.stringify(d);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16)}-${s.length}`;
}

export const FIRMA_APTITUD_GENERADA = firmaAptitud(APTITUD_GENERADA);

let indice: { de: DatosAptitud; especie: Map<string, number>; comuna: Map<string, string> } | null = null;

function actual() {
  const de = vigente.aptitud()?.datos ?? APTITUD_GENERADA;
  if (indice?.de !== de) indice = { de, especie: new Map(de.especies.map((e, i) => [e, i])), comuna: new Map(de.comunas) };
  return indice;
}

/** `comuna` con su nombre oficial (el de dim_comunas). `null` = sin dato para esa comuna o especie. */
export function veredictoEnComuna(dbKey: string, comuna: string): Viabilidad | null {
  const { especie, comuna: porComuna } = actual();
  const i = especie.get(dbKey);
  const letras = porComuna.get(comuna);
  if (i == null || !letras) return null;
  return VEREDICTO_DE[letras[i]] ?? null;
}

/** ¿Hay veredictos propios de esta comuna? */
export function comunaTieneAptitud(comuna: string): boolean {
  return actual().comuna.has(comuna);
}

// Razones: se leen de la base por comuna, a medida que se necesitan (son 1.300
// textos distintos; cargarlos todos en cada página no se justifica).
const razones = new Map<string, Record<string, string>>();
const oyentes = new Set<() => void>();
let version = 0;

export function fijarRazonesDeComuna(comuna: string, r: Record<string, string>): void {
  if (razones.get(comuna) === r) return;
  razones.set(comuna, r);
  version++;
  for (const o of oyentes) o();
}

export function razonesCargadas(comuna: string): boolean {
  return razones.has(comuna);
}

/** Razón del veredicto, si ya se leyó la comuna. */
export function razonEnComuna(dbKey: string, comuna: string): string | null {
  return razones.get(comuna)?.[dbKey] ?? null;
}

/** Para `useSyncExternalStore`: avisa cuando llegan razones nuevas. */
export const almacenRazones = {
  suscribir(o: () => void): () => void {
    oyentes.add(o);
    return () => oyentes.delete(o);
  },
  version: () => version,
};
