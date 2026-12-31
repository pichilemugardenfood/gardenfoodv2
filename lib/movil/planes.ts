import { PLAN_FUNDADOR, cobroDe, precioAlMes, precioDe, precioFundador, textoDescuento } from "@/lib/planes/logica";
import type { Campana, CuposFundador, Fundador, Periodo, Plan } from "@/lib/planes/tipos";
import type { CobroMovil, PlanesMovil } from "./contrato";

/**
 * El descuento que recibiría en el plan Full: el suyo si ya es fundador; si no,
 * el de la campaña mientras queden cupos (al contratar se le guarda uno). Es la
 * misma regla de la página de planes y de `payments/subscribe`.
 */
export function descuentoFundador(
  fundador: Fundador | null,
  campana: Campana | null,
  cupos: CuposFundador | null,
): { descuentoPct: number; descuentoMeses: number | null } | null {
  if (fundador) return fundador;
  return campana && (cupos === null || cupos.quedan > 0) ? { descuentoPct: campana.descuentoPct, descuentoMeses: campana.descuentoMeses } : null;
}

/** Los planes que puede contratar, con lo que se le cobraría en cada uno. */
export function planesParaContratar(planes: Plan[], actual: string, descuento: { descuentoPct: number; descuentoMeses: number | null } | null, hoy: string): PlanesMovil["planes"] {
  if (actual === "admin") return [];
  const cobro = (p: Plan, periodo: Periodo): CobroMovil => {
    const suyo = p.clave === PLAN_FUNDADOR ? descuento : null;
    const c = cobroDe(precioDe(p, periodo), suyo, hoy);
    const alMes = precioAlMes(p, periodo);
    return { monto: c.monto, lista: c.precioLista, alMes: suyo ? precioFundador(alMes, suyo.descuentoPct) : alMes, descuento: suyo && c.descuentoPct ? textoDescuento(c.descuentoPct, suyo.descuentoMeses) : null };
  };
  return planes.filter((p) => p.dePago && p.clave !== actual).map((p) => ({ clave: p.clave, nombre: p.nombre, mensual: cobro(p, "monthly"), anual: cobro(p, "yearly") }));
}

type FilaSuscripcion = { plan: string; status: string; interval: string; checkout_amount_clp: number | null; current_period_end: string | null; cancel_at: string | null };

/** La suscripción que sigue vigente; null si no paga o si ya se acabó lo que pagó. */
export function suscripcionMovil(f: FilaSuscripcion | null, planes: Plan[], hoy: string): PlanesMovil["suscripcion"] {
  if (!f || (f.status !== "active" && f.status !== "canceled")) return null;
  const cancelada = f.status === "canceled";
  const hasta = (cancelada ? f.cancel_at : f.current_period_end)?.slice(0, 10) ?? null;
  if (cancelada && (!hasta || hasta < hoy)) return null;
  return {
    clave: f.plan,
    nombre: planes.find((p) => p.clave === f.plan)?.nombre ?? f.plan,
    estado: cancelada ? "cancelada" : "activa",
    periodo: f.interval === "yearly" ? "anual" : "mensual",
    monto: f.checkout_amount_clp,
    hasta,
  };
}
