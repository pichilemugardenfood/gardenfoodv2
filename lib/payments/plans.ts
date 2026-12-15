import { claveRegion } from "@/lib/agronomy/comunas";

// Suscripciones con Mercado Pago (preapproval, checkout alojado).
// Anual = un cobro al año: frequency:12, frequency_type:"months". Mensual =
// frequency:1, months. No usar years: el sandbox de MP lo rechaza.
//
// Los planes, sus precios y sus límites están en la base (`gf_planes`) y se
// leen con `lib/planes`. Aquí solo queda lo propio del cobro.

import { esPlanDePago } from "@/lib/planes/logica";
import type { ClavePlan, Periodo, PlanDePago } from "@/lib/planes/tipos";

export type PlanTier = PlanDePago;
export type BillingInterval = Periodo;
export type PlanAcceso = ClavePlan;

/**
 * Los pagos con Mercado Pago todavía no están listos para producción. Mientras
 * esté apagado, /pricing muestra los planes con un aviso de «Muy pronto» y la
 * API de suscripción no crea cobros. Se enciende con
 * `NEXT_PUBLIC_PAGOS_HABILITADOS=true` (es pública porque la lee la página).
 */
export const PAGOS_HABILITADOS = process.env.NEXT_PUBLIC_PAGOS_HABILITADOS === "true";

export const isPaidTier = esPlanDePago;

const BILLING_INTERVALS: BillingInterval[] = ["monthly", "yearly"];

/**
 * `gf_subscriptions.interval` es texto, no un enum: puede traer cualquier cosa.
 * Sin esto, un valor sujo llega a `planAmount` y devuelve el precio mensual
 * (porque `interval === "yearly"` es false), o sea que el endpoint cobra bien y
 * muestra el monto del otro periodo.
 *
 * El enum de `interval` seria la solucion de raiz, pero esa migration espera a
 * Flow, igual que la de `tier`.
 */
export function isBillingInterval(value: string | null | undefined): value is BillingInterval {
  return !!value && (BILLING_INTERVALS as string[]).includes(value);
}

// Exploración libre anónima del widget del landing (`/`): solo estas 3
// regiones muestran tareas sin sesión. El resto invita a login/registro.
// Usuarios logueados (cualquier plan) ven las 16 desbloqueadas.
export const REGIONES_EXPLORACION_LIBRE = ["Metropolitana", "O'Higgins", "Ñuble"] as const;

export function esRegionExploracionLibre(region: string | null | undefined): boolean {
  if (!region) return false;
  const clave = claveRegion(region);
  return REGIONES_EXPLORACION_LIBRE.some((r) => claveRegion(r) === clave);
}

export function puedeExplorarRegion(
  region: string | null | undefined,
  opts: { isAuthenticated: boolean },
): boolean {
  if (opts.isAuthenticated) return true;
  return esRegionExploracionLibre(region);
}
