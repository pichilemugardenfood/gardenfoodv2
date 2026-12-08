import { BASE_GENERADA } from "./base.generado";
import type { DatosBase, Viabilidad } from "./base-tipos";

export type { DatosBase, Viabilidad } from "./base-tipos";

export interface ViabilidadEntry {
  v: Viabilidad;
  razon: string;
}

export interface ComunaEntry {
  comuna: string;
  zonaId: number;
  region: string;
  lat: number;
  lng: number;
}

/**
 * La viabilidad y las comunas que usa la app, leídas de la base.
 *
 * Arranca con `BASE_GENERADA`, una copia que genera
 * `scripts/generar_base_agro.mts` desde la base (no se edita a mano). Luego:
 *  - en el servidor, `asegurarBaseAgro()` (base-servidor.ts) la reemplaza por
 *    lo que hay en la base, con caché;
 *  - en el navegador, `<BaseAgro>` (layout raíz) la reemplaza si el servidor
 *    vio datos distintos de la copia.
 * Si la base no responde, sigue la copia. Las funciones de consulta son
 * síncronas a propósito: las usan componentes de cliente al renderizar.
 */
let datos: DatosBase = BASE_GENERADA;
let firma = firmaDe(BASE_GENERADA);
let derivados: { viabilidad: Record<string, Record<number, ViabilidadEntry>>; comunas: ComunaEntry[] } | null = null;

/** Huella de los datos (FNV-1a), para saber si cambiaron sin compararlos enteros. */
export function firmaDe(d: DatosBase): string {
  const s = JSON.stringify(d);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16)}-${s.length}`;
}

export const FIRMA_GENERADA = firma;

export function firmaBaseAgro(): string {
  return firma;
}

/** Reemplaza los datos vigentes. Idempotente: con la misma firma no hace nada. */
export function usarBaseAgro(nuevos: DatosBase | null | undefined, firmaNueva?: string): void {
  if (!nuevos) return;
  const f = firmaNueva ?? firmaDe(nuevos);
  if (f === firma) return;
  datos = nuevos;
  firma = f;
  derivados = null;
}

function derivar() {
  if (derivados) return derivados;
  const viabilidad: Record<string, Record<number, ViabilidadEntry>> = {};
  for (const [k, zonas] of Object.entries(datos.viabilidad)) {
    const porZona: Record<number, ViabilidadEntry> = {};
    for (const [z, [v, razon]] of Object.entries(zonas)) porZona[Number(z)] = { v, razon };
    viabilidad[k] = porZona;
  }
  const comunas = datos.comunas.map(([comuna, region, zonaId, lat, lng]) => ({ comuna, region, zonaId, lat, lng }));
  derivados = { viabilidad, comunas };
  return derivados;
}

/** Matriz especie (dbKey) → zona → veredicto y razón. */
export function viabilidades(): Record<string, Record<number, ViabilidadEntry>> {
  return derivar().viabilidad;
}

/** Las comunas del catálogo, ordenadas por nombre. */
export function comunasCatalogo(): ComunaEntry[] {
  return derivar().comunas;
}
