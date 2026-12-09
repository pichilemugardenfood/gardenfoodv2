import { CONTENIDO_GENERADO } from "./contenido.generado";
import type { ContenidoEspecie, DatosContenido } from "./contenido-tipos";
import { firmaDe } from "./base";
import { vigente } from "./vigente";

export type * from "./contenido-tipos";

/**
 * Fichas, fenología y consejos vigentes.
 *
 * Igual que base.ts: arranca con la copia generada desde la base y la
 * reemplaza por lo que lee el servidor (`asegurarBaseAgro`). Al navegador
 * solo viajan las especies cuyo contenido difiere de la copia, no las 30
 * (las guarda vigente.ts, que no carga la copia).
 */
let firmasGeneradas: Map<string, string> | null = null;
let mezcla: { completo: DatosContenido | null; parcial: DatosContenido; datos: DatosContenido } | null = null;

const firma = (c: ContenidoEspecie) => firmaDe(c as never);

/** Especies de `d` cuyo contenido difiere de la copia generada. */
export function distintasDeLaCopia(d: DatosContenido): DatosContenido {
  firmasGeneradas ??= new Map(Object.entries(CONTENIDO_GENERADO).map(([k, c]) => [k, firma(c)]));
  const out: DatosContenido = {};
  for (const [k, c] of Object.entries(d)) if (firmasGeneradas.get(k) !== firma(c)) out[k] = c;
  return out;
}

/** Aplica contenido de la base: completo (servidor) o solo lo distinto (navegador). */
export function usarContenido(nuevo: DatosContenido | null | undefined, completo = false): void {
  if (!nuevo) return;
  if (completo) vigente.fijarContenido(nuevo);
  else vigente.agregarContenido(nuevo);
}

export function contenidoVigente(): DatosContenido {
  const { completo, parcial } = vigente.contenido();
  if (completo) return completo;
  if (mezcla?.parcial !== parcial) {
    mezcla = { completo, parcial, datos: Object.keys(parcial).length ? { ...CONTENIDO_GENERADO, ...parcial } : CONTENIDO_GENERADO };
  }
  return mezcla.datos;
}

export function contenidoDe(dbKey: string): ContenidoEspecie | null {
  return contenidoVigente()[dbKey] ?? null;
}
