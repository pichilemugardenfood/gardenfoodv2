"use client";

import { getRiegoBase, getRiegoTablas, type RiegoBasePayload } from "./actions";

type Tablas = Awaited<ReturnType<typeof getRiegoTablas>>;
let tablasPedido: Promise<Tablas> | null = null;

/** Tablas compartidas (suelos, zonas, edades, niveles) una sola vez por sesión. */
export function obtenerRiegoTablas(): Promise<Tablas> {
  if (!tablasPedido) tablasPedido = getRiegoTablas();
  return tablasPedido;
}

/**
 * Memo de sesión para la base de riego: la primera ficha/diálogo del día
 * hace el roundtrip al server action (que a su vez lee de unstable_cache),
 * el resto se sirve de memoria sin tocar la red. Dedup de peticiones en
 * vuelo: 3 componentes pidiendo la misma especie a la vez = 1 request.
 * El dato es de referencia casi estático; un deploy nuevo limpia la memoria.
 */
const porEspecie = new Map<string, Promise<RiegoBasePayload | null>>();
/** Bases ya resueltas, legibles de forma síncrona en el primer render. */
const resueltas = new Map<string, RiegoBasePayload>();

/**
 * La base ya cargada, sin esperar. Una promesa resuelta igual se lee un tick
 * después: al volver a la pestaña Riego se pintaba "Cargando…" un frame y
 * luego el contenido completo, y el modal saltaba. Con esto el primer render
 * ya trae los datos.
 */
export function riegoBaseEnMemoria(dbKey: string): RiegoBasePayload | null {
  return resueltas.get(dbKey) ?? null;
}

export function obtenerRiegoBase(dbKey: string): Promise<RiegoBasePayload | null> {
  const cached = porEspecie.get(dbKey);
  if (cached) return cached;
  const pedido = getRiegoBase(dbKey).catch(() => null);
  porEspecie.set(dbKey, pedido);
  // Si falla, no se deja el null cacheado para siempre: se reintenta next.
  pedido.then((b) => {
    if (b) resueltas.set(dbKey, b);
    else porEspecie.delete(dbKey);
  });
  return pedido;
}
